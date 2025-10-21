import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { logger } from '../utils/logger';

export class GoogleAuthService {
  private oauth2Client: OAuth2Client;
  private gmail: any;

  constructor() {
    console.log('Google OAuth Environment Variables:');
    console.log('GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID);
    console.log('GOOGLE_CLIENT_SECRET:', process.env.GOOGLE_CLIENT_SECRET);
    console.log('GOOGLE_REDIRECT_URI:', process.env.GOOGLE_REDIRECT_URI);
    
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/auth/google/callback'
    );

    this.gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
  }

  getAuthUrl(): string {
    const scopes = [
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile'
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
  }

  async getTokens(code: string) {
    try {
      const { tokens } = await this.oauth2Client.getToken(code);
      this.oauth2Client.setCredentials(tokens);
      return tokens;
    } catch (error) {
      logger.error('Error getting tokens:', error);
      throw error;
    }
  }

  setCredentials(tokens: any) {
    this.oauth2Client.setCredentials(tokens);
  }

  async getUserInfo() {
    try {
      const oauth2 = google.oauth2({ version: 'v2', auth: this.oauth2Client });
      const userInfo = await oauth2.userinfo.get();
      return userInfo.data;
    } catch (error) {
      logger.error('Error getting user info:', error);
      throw error;
    }
  }

  async getGmailMessages(maxResults: number = 10) {
    try {
      const response = await this.gmail.users.messages.list({
        userId: 'me',
        maxResults: maxResults
      });

      const messages = response.data.messages || [];
      const detailedMessages = [];

      for (const message of messages) {
        try {
          const messageDetail = await this.gmail.users.messages.get({
            userId: 'me',
            id: message.id,
            format: 'full'
          });
          detailedMessages.push(this.parseGmailMessage(messageDetail.data));
        } catch (error) {
          logger.error(`Error fetching message ${message.id}:`, error);
        }
      }

      return detailedMessages;
    } catch (error) {
      logger.error('Error fetching Gmail messages:', error);
      throw error;
    }
  }

  private parseGmailMessage(message: any) {
    const headers = message.payload.headers;
    const getHeader = (name: string) => 
      headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

    const subject = getHeader('Subject');
    const from = getHeader('From');
    const to = getHeader('To');
    const date = getHeader('Date');
    const messageId = getHeader('Message-ID');

    // Extract body content
    let body = '';
    let htmlBody = '';
    
    if (message.payload.body && message.payload.body.data) {
      body = Buffer.from(message.payload.body.data, 'base64').toString();
    } else if (message.payload.parts) {
      for (const part of message.payload.parts) {
        if (part.mimeType === 'text/plain' && part.body && part.body.data) {
          body = Buffer.from(part.body.data, 'base64').toString();
        } else if (part.mimeType === 'text/html' && part.body && part.body.data) {
          htmlBody = Buffer.from(part.body.data, 'base64').toString();
        }
      }
    }

    return {
      id: message.id,
      messageId: messageId,
      accountId: 'gmail',
      folder: 'INBOX',
      from: {
        name: from.split('<')[0].trim() || from,
        address: from.match(/<(.+)>/)?.[1] || from
      },
      to: [{
        name: to.split('<')[0].trim() || to,
        address: to.match(/<(.+)>/)?.[1] || to
      }],
      subject: subject,
      body: body,
      htmlBody: htmlBody,
      textBody: body,
      date: new Date(date),
      receivedDate: new Date(date),
      size: message.sizeEstimate || 0,
      flags: message.labelIds || [],
      attachments: [],
      threadId: message.threadId,
      isRead: !message.labelIds?.includes('UNREAD'),
      isStarred: message.labelIds?.includes('STARRED') || false,
      isImportant: message.labelIds?.includes('IMPORTANT') || false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }
}
