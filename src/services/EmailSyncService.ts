import Imap from 'imap';
import { simpleParser } from 'mailparser';
import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';

import { EmailAccount, EmailMessage, AICategory, SyncStatus } from '../types/email';
import { ElasticsearchService } from './ElasticsearchService';
import { AIService } from './AIService';
import { NotificationService } from './NotificationService';
import { logger } from '../utils/logger';
import { wsConnections } from '../index';

export class EmailSyncService extends EventEmitter {
  private imapConnections: Map<string, Imap> = new Map();
  private syncStatus: Map<string, SyncStatus> = new Map();
  private elasticsearchService: ElasticsearchService;
  private aiService: AIService;
  private notificationService: NotificationService;
  private isRunning = false;

  constructor() {
    super();
    this.elasticsearchService = new ElasticsearchService();
    this.aiService = new AIService();
    this.notificationService = new NotificationService();
  }

  async startSync(): Promise<void> {
    if (this.isRunning) {
      logger.warn('Email sync is already running');
      return;
    }

    this.isRunning = true;
    logger.info('Starting email synchronization service');

    // Initialize Elasticsearch (optional)
    try {
      await this.elasticsearchService.initialize();
      logger.info('Elasticsearch initialized successfully');
    } catch (error) {
      logger.warn('Elasticsearch not available, running in limited mode:', error.message);
    }

    // Get email accounts from environment
    const accounts = this.getEmailAccounts();
    
    if (accounts.length === 0) {
      logger.warn('No email accounts configured. Please set up IMAP credentials in .env file');
      return;
    }
    
    for (const account of accounts) {
      await this.syncAccount(account);
    }

    // Set up periodic sync for accounts that don't support IDLE
    setInterval(() => {
      this.syncAllAccounts();
    }, 5 * 60 * 1000); // Every 5 minutes
  }

  private getEmailAccounts(): EmailAccount[] {
    const accounts: EmailAccount[] = [];

    // Account 1
    if (process.env.IMAP_HOST_1 && process.env.IMAP_USER_1 && process.env.IMAP_PASS_1) {
      accounts.push({
        id: 'account_1',
        host: process.env.IMAP_HOST_1,
        port: parseInt(process.env.IMAP_PORT_1 || '993'),
        user: process.env.IMAP_USER_1,
        password: process.env.IMAP_PASS_1,
        secure: true,
        isActive: true
      });
    }

    // Account 2
    if (process.env.IMAP_HOST_2 && process.env.IMAP_USER_2 && process.env.IMAP_PASS_2) {
      accounts.push({
        id: 'account_2',
        host: process.env.IMAP_HOST_2,
        port: parseInt(process.env.IMAP_PORT_2 || '993'),
        user: process.env.IMAP_USER_2,
        password: process.env.IMAP_PASS_2,
        secure: true,
        isActive: true
      });
    }

    return accounts;
  }

  private async syncAccount(account: EmailAccount): Promise<void> {
    try {
      logger.info(`Starting sync for account: ${account.user}`);

      const imap = new Imap({
        user: account.user,
        password: account.password,
        host: account.host,
        port: account.port,
        tls: account.secure,
        tlsOptions: { rejectUnauthorized: false },
        keepalive: {
          interval: 10000,
          idleInterval: 300000,
          forceNoop: true
        }
      });

      this.imapConnections.set(account.id, imap);

      imap.once('ready', async () => {
        logger.info(`Connected to IMAP server for ${account.user}`);
        
        // Initial sync
        await this.performSync(account, imap);
        
        // Set up IDLE for real-time updates
        this.setupIdleMode(account, imap);
      });

      imap.once('error', (err) => {
        logger.error(`IMAP error for ${account.user}:`, err);
        this.updateSyncStatus(account.id, { isRunning: false, lastError: err.message });
      });

      imap.once('end', () => {
        logger.info(`IMAP connection ended for ${account.user}`);
        this.updateSyncStatus(account.id, { isRunning: false });
      });

      imap.connect();

    } catch (error) {
      logger.error(`Failed to sync account ${account.user}:`, error);
      this.updateSyncStatus(account.id, { isRunning: false, lastError: error.message });
    }
  }

  private async performSync(account: EmailAccount, imap: Imap): Promise<void> {
    return new Promise((resolve, reject) => {
      imap.openBox('INBOX', true, async (err, box) => {
        if (err) {
          logger.error(`Failed to open INBOX for ${account.user}:`, err);
          reject(err);
          return;
        }

        logger.info(`Opened INBOX for ${account.user}, ${box.messages.total} messages`);

        // Fetch last 30 days of emails
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const searchCriteria = ['SINCE', thirtyDaysAgo];
        imap.search(searchCriteria, async (err, results) => {
          if (err) {
            logger.error(`Search failed for ${account.user}:`, err);
            reject(err);
            return;
          }

          if (!results || results.length === 0) {
            logger.info(`No new emails found for ${account.user}`);
            resolve();
            return;
          }

          logger.info(`Found ${results.length} emails to process for ${account.user}`);

          // Fetch emails in batches
          const batchSize = 50;
          for (let i = 0; i < results.length; i += batchSize) {
            const batch = results.slice(i, i + batchSize);
            await this.fetchEmailBatch(account, imap, batch);
          }

          this.updateSyncStatus(account.id, {
            isRunning: true,
            lastSync: new Date(),
            emailsProcessed: results.length
          });

          resolve();
        });
      });
    });
  }

  private async fetchEmailBatch(account: EmailAccount, imap: Imap, messageIds: number[]): Promise<void> {
    return new Promise((resolve, reject) => {
      const fetch = imap.fetch(messageIds, {
        bodies: '',
        struct: true
      });

      fetch.on('message', async (msg, seqno) => {
        try {
          const email = await this.parseEmailMessage(msg, account.id, 'INBOX');
          if (email) {
            await this.processEmail(email);
          }
        } catch (error) {
          logger.error(`Error processing email ${seqno}:`, error);
        }
      });

      fetch.once('error', (err) => {
        logger.error(`Fetch error for ${account.user}:`, err);
        reject(err);
      });

      fetch.once('end', () => {
        resolve();
      });
    });
  }

  private async parseEmailMessage(msg: any, accountId: string, folder: string): Promise<EmailMessage | null> {
    return new Promise((resolve) => {
      let buffer = '';

      msg.on('body', (stream: any) => {
        stream.on('data', (chunk: Buffer) => {
          buffer += chunk.toString('utf8');
        });
      });

      msg.once('end', async () => {
        try {
          const parsed = await simpleParser(buffer);
          
          const email: EmailMessage = {
            id: uuidv4(),
            messageId: parsed.messageId || '',
            accountId,
            folder,
            from: {
              name: parsed.from?.text || '',
              address: parsed.from?.value?.[0]?.address || ''
            },
            to: parsed.to?.value?.map((addr: any) => ({
              name: addr.name || '',
              address: addr.address
            })) || [],
            cc: parsed.cc?.value?.map((addr: any) => ({
              name: addr.name || '',
              address: addr.address
            })) || [],
            bcc: parsed.bcc?.value?.map((addr: any) => ({
              name: addr.name || '',
              address: addr.address
            })) || [],
            subject: parsed.subject || '',
            body: parsed.text || '',
            htmlBody: parsed.html || '',
            textBody: parsed.text || '',
            date: parsed.date || new Date(),
            receivedDate: parsed.receivedDate || new Date(),
            size: parsed.text?.length || 0,
            flags: parsed.flags || [],
            attachments: parsed.attachments?.map((att: any) => ({
              filename: att.filename || 'unknown',
              contentType: att.contentType || 'application/octet-stream',
              size: att.size || 0,
              contentId: att.cid,
              contentDisposition: att.contentDisposition
            })) || [],
            threadId: parsed.messageId,
            inReplyTo: parsed.inReplyTo,
            references: parsed.references,
            isRead: false,
            isStarred: false,
            isImportant: false,
            createdAt: new Date(),
            updatedAt: new Date()
          };

          resolve(email);
        } catch (error) {
          logger.error('Error parsing email:', error);
          resolve(null);
        }
      });
    });
  }

  private async processEmail(email: EmailMessage): Promise<void> {
    try {
      let existingEmail = null;
      
      // Check if email already exists (only if Elasticsearch is available)
      try {
        existingEmail = await this.elasticsearchService.getEmailByMessageId(email.messageId);
      } catch (error) {
        logger.debug('Elasticsearch not available for email lookup:', error.message);
      }
      
      if (existingEmail) {
        // Update existing email
        email.id = existingEmail.id;
        email.createdAt = existingEmail.createdAt;
        email.updatedAt = new Date();
        
        // Preserve AI categorization if it exists
        if (existingEmail.aiCategory) {
          email.aiCategory = existingEmail.aiCategory;
          email.aiConfidence = existingEmail.aiConfidence;
        }
      }

      // Categorize email with AI if not already categorized
      if (!email.aiCategory) {
        try {
          const aiResult = await this.aiService.categorizeEmail(email);
          email.aiCategory = aiResult.category;
          email.aiConfidence = aiResult.confidence;
        } catch (error) {
          logger.error('AI categorization failed:', error);
        }
      }

      // Store in Elasticsearch (only if available)
      try {
        await this.elasticsearchService.indexEmail(email);
      } catch (error) {
        logger.debug('Elasticsearch not available for email storage:', error.message);
      }

      // Send notifications for interested emails
      if (email.aiCategory === 'Interested') {
        try {
          await this.notificationService.sendSlackNotification(email);
          await this.notificationService.sendWebhookNotification(email);
        } catch (error) {
          logger.debug('Notification services not configured:', error.message);
        }
      }

      // Broadcast to WebSocket clients
      this.broadcastToClients({
        type: existingEmail ? 'email_updated' : 'email_received',
        data: email,
        timestamp: new Date()
      });

      logger.info(`Processed email: ${email.subject} (${email.aiCategory})`);

    } catch (error) {
      logger.error('Error processing email:', error);
    }
  }

  private setupIdleMode(account: EmailAccount, imap: Imap): void {
    // Set up IDLE mode for real-time updates
    imap.on('mail', async () => {
      logger.info(`New mail detected for ${account.user}`);
      await this.performSync(account, imap);
    });

    // Start IDLE mode
    imap.idle();
  }

  private async syncAllAccounts(): Promise<void> {
    const accounts = this.getEmailAccounts();
    for (const account of accounts) {
      if (account.isActive) {
        const imap = this.imapConnections.get(account.id);
        if (imap && imap.state === 'authenticated') {
          await this.performSync(account, imap);
        }
      }
    }
  }

  private updateSyncStatus(accountId: string, status: Partial<SyncStatus>): void {
    const currentStatus = this.syncStatus.get(accountId) || {
      accountId,
      isRunning: false,
      emailsProcessed: 0,
      emailsNew: 0,
      emailsUpdated: 0
    };

    const newStatus = { ...currentStatus, ...status };
    this.syncStatus.set(accountId, newStatus);

    // Broadcast status update
    this.broadcastToClients({
      type: 'sync_status',
      data: newStatus,
      timestamp: new Date()
    });
  }

  private broadcastToClients(message: any): void {
    const messageStr = JSON.stringify(message);
    wsConnections.forEach((ws) => {
      if (ws.readyState === 1) { // WebSocket.OPEN
        ws.send(messageStr);
      }
    });
  }

  getSyncStatus(): SyncStatus[] {
    return Array.from(this.syncStatus.values());
  }

  stopSync(): void {
    this.isRunning = false;
    this.imapConnections.forEach((imap) => {
      imap.end();
    });
    this.imapConnections.clear();
    logger.info('Email sync service stopped');
  }
}
