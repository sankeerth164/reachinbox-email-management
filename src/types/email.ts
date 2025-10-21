export interface EmailAccount {
  id: string;
  host: string;
  port: number;
  user: string;
  password: string;
  secure: boolean;
  isActive: boolean;
  lastSync?: Date;
}

export interface EmailMessage {
  id: string;
  messageId: string;
  accountId: string;
  folder: string;
  from: EmailAddress;
  to: EmailAddress[];
  cc?: EmailAddress[];
  bcc?: EmailAddress[];
  subject: string;
  body: string;
  htmlBody?: string;
  textBody?: string;
  date: Date;
  receivedDate: Date;
  size: number;
  flags: string[];
  attachments: EmailAttachment[];
  threadId?: string;
  inReplyTo?: string;
  references?: string[];
  aiCategory?: AICategory;
  aiConfidence?: number;
  isRead: boolean;
  isStarred: boolean;
  isImportant: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailAddress {
  name?: string;
  address: string;
}

export interface EmailAttachment {
  filename: string;
  contentType: string;
  size: number;
  contentId?: string;
  contentDisposition?: string;
}

export type AICategory = 'Interested' | 'Meeting Booked' | 'Not Interested' | 'Spam' | 'Out of Office';

export interface EmailSearchQuery {
  query?: string;
  accountId?: string;
  folder?: string;
  category?: AICategory;
  from?: string;
  to?: string;
  subject?: string;
  dateFrom?: Date;
  dateTo?: Date;
  isRead?: boolean;
  isStarred?: boolean;
  isImportant?: boolean;
  size?: number;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface EmailSearchResult {
  emails: EmailMessage[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SyncStatus {
  accountId: string;
  isRunning: boolean;
  lastSync?: Date;
  lastError?: string;
  emailsProcessed: number;
  emailsNew: number;
  emailsUpdated: number;
}

export interface WebSocketMessage {
  type: 'email_received' | 'email_updated' | 'sync_status' | 'error';
  data: any;
  timestamp: Date;
}
