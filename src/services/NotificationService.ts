import axios from 'axios';
import { EmailMessage } from '../types/email';
import { logger } from '../utils/logger';

export class NotificationService {
  private slackWebhookUrl: string;
  private webhookUrl: string;

  constructor() {
    this.slackWebhookUrl = process.env.SLACK_WEBHOOK_URL || '';
    this.webhookUrl = process.env.WEBHOOK_URL || '';
  }

  async sendSlackNotification(email: EmailMessage): Promise<void> {
    if (!this.slackWebhookUrl) {
      logger.warn('Slack webhook URL not configured');
      return;
    }

    try {
      const message = this.formatSlackMessage(email);
      
      await axios.post(this.slackWebhookUrl, {
        text: 'New Interested Email Received! 📧',
        blocks: message.blocks
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      logger.info(`Slack notification sent for email: ${email.subject}`);
    } catch (error) {
      logger.error('Failed to send Slack notification:', error);
    }
  }

  private formatSlackMessage(email: EmailMessage): { blocks: any[] } {
    const fromName = email.from.name || email.from.address;
    const fromAddress = email.from.address;
    const subject = email.subject || 'No Subject';
    const body = email.body.substring(0, 500) + (email.body.length > 500 ? '...' : '');
    const date = new Date(email.date).toLocaleString();
    const confidence = email.aiConfidence ? `${Math.round(email.aiConfidence * 100)}%` : 'N/A';

    return {
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: '🎯 New Interested Email'
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*From:*\n${fromName}\n<${fromAddress}>`
            },
            {
              type: 'mrkdwn',
              text: `*Date:*\n${date}`
            },
            {
              type: 'mrkdwn',
              text: `*Account:*\n${email.accountId}`
            },
            {
              type: 'mrkdwn',
              text: `*Confidence:*\n${confidence}`
            }
          ]
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Subject:* ${subject}`
          }
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Preview:*\n${body}`
          }
        },
        {
          type: 'divider'
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `Email ID: ${email.id} | Category: ${email.aiCategory}`
            }
          ]
        }
      ]
    };
  }

  async sendWebhookNotification(email: EmailMessage): Promise<void> {
    if (!this.webhookUrl) {
      logger.warn('Webhook URL not configured');
      return;
    }

    try {
      const payload = {
        event: 'email.interested',
        timestamp: new Date().toISOString(),
        data: {
          emailId: email.id,
          messageId: email.messageId,
          accountId: email.accountId,
          from: email.from,
          to: email.to,
          subject: email.subject,
          body: email.body,
          date: email.date,
          aiCategory: email.aiCategory,
          aiConfidence: email.aiConfidence,
          folder: email.folder,
          isRead: email.isRead,
          isStarred: email.isStarred,
          isImportant: email.isImportant
        }
      };

      await axios.post(this.webhookUrl, payload, {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Reachinbox-Clone/1.0'
        },
        timeout: 10000 // 10 second timeout
      });

      logger.info(`Webhook notification sent for email: ${email.subject}`);
    } catch (error) {
      logger.error('Failed to send webhook notification:', error);
    }
  }

  async sendCustomSlackMessage(message: string, channel?: string): Promise<void> {
    if (!this.slackWebhookUrl) {
      logger.warn('Slack webhook URL not configured');
      return;
    }

    try {
      const payload: any = {
        text: message
      };

      if (channel) {
        payload.channel = channel;
      }

      await axios.post(this.slackWebhookUrl, payload, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      logger.info('Custom Slack message sent');
    } catch (error) {
      logger.error('Failed to send custom Slack message:', error);
    }
  }

  async sendCustomWebhook(payload: any, url?: string): Promise<void> {
    const targetUrl = url || this.webhookUrl;
    
    if (!targetUrl) {
      logger.warn('No webhook URL configured');
      return;
    }

    try {
      await axios.post(targetUrl, payload, {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Reachinbox-Clone/1.0'
        },
        timeout: 10000
      });

      logger.info('Custom webhook sent');
    } catch (error) {
      logger.error('Failed to send custom webhook:', error);
    }
  }

  async testSlackConnection(): Promise<boolean> {
    if (!this.slackWebhookUrl) {
      return false;
    }

    try {
      await this.sendCustomSlackMessage('🧪 Test message from Reachinbox Clone');
      return true;
    } catch (error) {
      logger.error('Slack connection test failed:', error);
      return false;
    }
  }

  async testWebhookConnection(): Promise<boolean> {
    if (!this.webhookUrl) {
      return false;
    }

    try {
      await this.sendCustomWebhook({
        event: 'test',
        timestamp: new Date().toISOString(),
        message: 'Test webhook from Reachinbox Clone'
      });
      return true;
    } catch (error) {
      logger.error('Webhook connection test failed:', error);
      return false;
    }
  }

  async sendBulkSlackNotification(emails: EmailMessage[]): Promise<void> {
    if (!this.slackWebhookUrl || emails.length === 0) {
      return;
    }

    try {
      const message = this.formatBulkSlackMessage(emails);
      
      await axios.post(this.slackWebhookUrl, {
        text: `📧 ${emails.length} New Interested Emails Received!`,
        blocks: message.blocks
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      logger.info(`Bulk Slack notification sent for ${emails.length} emails`);
    } catch (error) {
      logger.error('Failed to send bulk Slack notification:', error);
    }
  }

  private formatBulkSlackMessage(emails: EmailMessage[]): { blocks: any[] } {
    const emailList = emails.slice(0, 10).map((email, index) => {
      const fromName = email.from.name || email.from.address;
      const subject = email.subject || 'No Subject';
      return `${index + 1}. *${subject}* - ${fromName}`;
    }).join('\n');

    const moreCount = emails.length > 10 ? `\n... and ${emails.length - 10} more` : '';

    return {
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `🎯 ${emails.length} New Interested Emails`
          }
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Recent emails:*\n${emailList}${moreCount}`
          }
        },
        {
          type: 'divider'
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `Total: ${emails.length} emails | Generated at ${new Date().toLocaleString()}`
            }
          ]
        }
      ]
    };
  }
}
