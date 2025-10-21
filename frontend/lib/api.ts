import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add any auth headers here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export interface EmailSearchQuery {
  query?: string;
  accountId?: string;
  folder?: string;
  category?: string;
  from?: string;
  to?: string;
  subject?: string;
  dateFrom?: Date;
  dateTo?: Date;
  isRead?: boolean;
  isStarred?: boolean;
  isImportant?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface EmailSearchResult {
  emails: Email[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Email {
  id: string;
  messageId: string;
  accountId: string;
  folder: string;
  from: {
    name: string;
    address: string;
  };
  to: Array<{
    name: string;
    address: string;
  }>;
  cc?: Array<{
    name: string;
    address: string;
  }>;
  bcc?: Array<{
    name: string;
    address: string;
  }>;
  subject: string;
  body: string;
  htmlBody?: string;
  textBody?: string;
  date: string;
  receivedDate: string;
  size: number;
  flags: string[];
  attachments: Array<{
    filename: string;
    contentType: string;
    size: number;
    contentId?: string;
    contentDisposition?: string;
  }>;
  threadId?: string;
  inReplyTo?: string;
  references?: string[];
  aiCategory?: string;
  aiConfidence?: number;
  isRead: boolean;
  isStarred: boolean;
  isImportant: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmailStats {
  totalEmails: number;
  byCategory: Array<{
    key: string;
    doc_count: number;
  }>;
  byAccount: Array<{
    key: string;
    doc_count: number;
  }>;
  byFolder: Array<{
    key: string;
    doc_count: number;
  }>;
  dateHistogram: Array<{
    key_as_string: string;
    key: number;
    doc_count: number;
  }>;
}

export const apiClient = {
  // Email endpoints
  searchEmails: async (query: EmailSearchQuery): Promise<EmailSearchResult> => {
    const response = await api.get('/emails', { params: query });
    return response.data;
  },

  getEmail: async (id: string): Promise<Email> => {
    const response = await api.get(`/emails/${id}`);
    return response.data;
  },

  updateEmail: async (id: string, updates: Partial<Email>): Promise<Email> => {
    const response = await api.patch(`/emails/${id}`, updates);
    return response.data;
  },

  deleteEmail: async (id: string): Promise<void> => {
    await api.delete(`/emails/${id}`);
  },

  getEmailStats: async (): Promise<EmailStats> => {
    const response = await api.get('/emails/stats/overview');
    return response.data;
  },

  getEmailsByCategory: async (category: string, page = 1, limit = 20): Promise<EmailSearchResult> => {
    const response = await api.get(`/emails/category/${category}`, {
      params: { page, limit }
    });
    return response.data;
  },

  getEmailsByAccount: async (accountId: string, page = 1, limit = 20): Promise<EmailSearchResult> => {
    const response = await api.get(`/emails/account/${accountId}`, {
      params: { page, limit }
    });
    return response.data;
  },

  getEmailsByFolder: async (folder: string, page = 1, limit = 20): Promise<EmailSearchResult> => {
    const response = await api.get(`/emails/folder/${folder}`, {
      params: { page, limit }
    });
    return response.data;
  },

  bulkUpdateEmails: async (emailIds: string[], updates: Partial<Email>): Promise<any> => {
    const response = await api.patch('/emails/bulk/update', {
      emailIds,
      updates
    });
    return response.data;
  },

  bulkDeleteEmails: async (emailIds: string[]): Promise<any> => {
    const response = await api.delete('/emails/bulk/delete', {
      data: { emailIds }
    });
    return response.data;
  },

  // Search endpoints
  advancedSearch: async (query: EmailSearchQuery): Promise<EmailSearchResult> => {
    const response = await api.post('/search/advanced', query);
    return response.data;
  },

  quickSearch: async (query: string, page = 1, limit = 10): Promise<EmailSearchResult> => {
    const response = await api.get('/search/quick', {
      params: { q: query, page, limit }
    });
    return response.data;
  },

  searchBySender: async (email: string, page = 1, limit = 20): Promise<EmailSearchResult> => {
    const response = await api.get(`/search/sender/${email}`, {
      params: { page, limit }
    });
    return response.data;
  },

  searchByRecipient: async (email: string, page = 1, limit = 20): Promise<EmailSearchResult> => {
    const response = await api.get(`/search/recipient/${email}`, {
      params: { page, limit }
    });
    return response.data;
  },

  searchByDateRange: async (from: Date, to: Date, page = 1, limit = 20): Promise<EmailSearchResult> => {
    const response = await api.get('/search/date-range', {
      params: { from: from.toISOString(), to: to.toISOString(), page, limit }
    });
    return response.data;
  },

  // AI endpoints
  categorizeEmail: async (emailId: string): Promise<any> => {
    const response = await api.post(`/ai/categorize/${emailId}`);
    return response.data;
  },

  generateReply: async (emailId: string, context: string): Promise<any> => {
    const response = await api.post(`/ai/reply/${emailId}`, { context });
    return response.data;
  },

  analyzeSentiment: async (emailId: string): Promise<any> => {
    const response = await api.post(`/ai/sentiment/${emailId}`);
    return response.data;
  },

  bulkCategorize: async (emailIds: string[]): Promise<any> => {
    const response = await api.post('/ai/categorize/bulk', { emailIds });
    return response.data;
  },

  getAIStatus: async (): Promise<any> => {
    const response = await api.get('/ai/status');
    return response.data;
  },

  testAI: async (): Promise<any> => {
    const response = await api.post('/ai/test');
    return response.data;
  },

  // Webhook endpoints
  testSlackConnection: async (): Promise<any> => {
    const response = await api.post('/webhooks/test/slack');
    return response.data;
  },

  testWebhookConnection: async (): Promise<any> => {
    const response = await api.post('/webhooks/test/webhook');
    return response.data;
  },

  sendSlackMessage: async (message: string, channel?: string): Promise<any> => {
    const response = await api.post('/webhooks/slack/message', { message, channel });
    return response.data;
  },

  sendWebhook: async (payload: any, url?: string): Promise<any> => {
    const response = await api.post('/webhooks/webhook/send', { payload, url });
    return response.data;
  },

  getWebhookConfig: async (): Promise<any> => {
    const response = await api.get('/webhooks/config');
    return response.data;
  },

  getWebhookLogs: async (limit = 50, offset = 0): Promise<any> => {
    const response = await api.get('/webhooks/logs', {
      params: { limit, offset }
    });
    return response.data;
  },

  getWebhookStats: async (): Promise<any> => {
    const response = await api.get('/webhooks/stats');
    return response.data;
  },
};

export { api };
