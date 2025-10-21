import { EmailMessage } from '../types/email';
import { logger } from '../utils/logger';

export class MemoryEmailService {
  private emails: EmailMessage[] = [];
  private isInitialized = false;

  async initialize(): Promise<void> {
    this.isInitialized = true;
    logger.info('Memory email service initialized');
  }

  async bulkIndex(emails: EmailMessage[]): Promise<void> {
    this.emails = [...this.emails, ...emails];
    logger.info(`Indexed ${emails.length} emails in memory. Total: ${this.emails.length}`);
  }

  async search(query: any): Promise<{ emails: EmailMessage[]; total: number }> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    let filteredEmails = [...this.emails];

    // Apply filters
    if (query.query) {
      const searchTerm = query.query.toLowerCase();
      filteredEmails = filteredEmails.filter(email => 
        email.subject.toLowerCase().includes(searchTerm) ||
        email.body.toLowerCase().includes(searchTerm) ||
        email.from.name.toLowerCase().includes(searchTerm) ||
        email.from.address.toLowerCase().includes(searchTerm)
      );
    }

    if (query.category) {
      filteredEmails = filteredEmails.filter(email => email.aiCategory === query.category);
    }

    if (query.accountId) {
      filteredEmails = filteredEmails.filter(email => email.accountId === query.accountId);
    }

    if (query.folder) {
      filteredEmails = filteredEmails.filter(email => email.folder === query.folder);
    }

    if (query.isRead !== undefined) {
      filteredEmails = filteredEmails.filter(email => email.isRead === query.isRead);
    }

    if (query.isStarred !== undefined) {
      filteredEmails = filteredEmails.filter(email => email.isStarred === query.isStarred);
    }

    if (query.isImportant !== undefined) {
      filteredEmails = filteredEmails.filter(email => email.isImportant === query.isImportant);
    }

    // Apply sorting
    const sortBy = query.sortBy || 'date';
    const sortOrder = query.sortOrder || 'desc';
    
    filteredEmails.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'date':
          aValue = new Date(a.date).getTime();
          bValue = new Date(b.date).getTime();
          break;
        case 'subject':
          aValue = a.subject.toLowerCase();
          bValue = b.subject.toLowerCase();
          break;
        case 'from':
          aValue = a.from.name.toLowerCase();
          bValue = b.from.name.toLowerCase();
          break;
        default:
          aValue = new Date(a.date).getTime();
          bValue = new Date(b.date).getTime();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    // Apply pagination
    const page = query.page || 1;
    const limit = query.limit || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedEmails = filteredEmails.slice(startIndex, endIndex);

    return {
      emails: paginatedEmails,
      total: filteredEmails.length
    };
  }

  async getById(id: string): Promise<EmailMessage | null> {
    return this.emails.find(email => email.id === id) || null;
  }

  async update(id: string, updates: Partial<EmailMessage>): Promise<EmailMessage | null> {
    const index = this.emails.findIndex(email => email.id === id);
    if (index === -1) return null;

    this.emails[index] = { ...this.emails[index], ...updates, updatedAt: new Date() };
    return this.emails[index];
  }

  async delete(id: string): Promise<boolean> {
    const index = this.emails.findIndex(email => email.id === id);
    if (index === -1) return false;

    this.emails.splice(index, 1);
    return true;
  }

  async getStats(): Promise<any> {
    const stats = {
      totalEmails: this.emails.length,
      byCategory: this.emails.reduce((acc, email) => {
        const category = email.aiCategory || 'Uncategorized';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      byAccount: this.emails.reduce((acc, email) => {
        acc[email.accountId] = (acc[email.accountId] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      byFolder: this.emails.reduce((acc, email) => {
        acc[email.folder] = (acc[email.folder] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    };

    return stats;
  }

  async clear(): Promise<void> {
    this.emails = [];
    logger.info('All emails cleared from memory');
  }
}
