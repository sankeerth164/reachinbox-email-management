import { ElasticsearchService } from './ElasticsearchService';
import { MemoryEmailService } from './MemoryEmailService';
import { EmailSearchQuery } from '../types/email';
import { logger } from '../utils/logger';

export class EmailServiceManager {
  private static instance: EmailServiceManager;
  private elasticsearchService: ElasticsearchService;
  private memoryEmailService: MemoryEmailService;
  private useElasticsearch: boolean = false;
  private initialized: boolean = false;

  private constructor() {
    this.elasticsearchService = new ElasticsearchService();
    this.memoryEmailService = new MemoryEmailService();
  }

  static getInstance(): EmailServiceManager {
    if (!EmailServiceManager.instance) {
      EmailServiceManager.instance = new EmailServiceManager();
    }
    return EmailServiceManager.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      await this.elasticsearchService.initialize();
      this.useElasticsearch = true;
      logger.info('Using Elasticsearch for email storage');
    } catch (error) {
      logger.warn('Elasticsearch not available, using memory storage');
      await this.memoryEmailService.initialize();
      this.useElasticsearch = false;
    }

    this.initialized = true;
  }

  async searchEmails(query: EmailSearchQuery): Promise<any> {
    await this.initialize();
    
    if (this.useElasticsearch) {
      return await this.elasticsearchService.searchEmails(query);
    } else {
      return await this.memoryEmailService.search(query);
    }
  }

  async getEmailById(id: string): Promise<any> {
    await this.initialize();
    
    if (this.useElasticsearch) {
      return await this.elasticsearchService.getEmailById(id);
    } else {
      return await this.memoryEmailService.getById(id);
    }
  }

  async updateEmail(id: string, updates: any): Promise<any> {
    await this.initialize();
    
    if (this.useElasticsearch) {
      return await this.elasticsearchService.updateEmail(id, updates);
    } else {
      return await this.memoryEmailService.update(id, updates);
    }
  }

  async deleteEmail(id: string): Promise<boolean> {
    await this.initialize();
    
    if (this.useElasticsearch) {
      return await this.elasticsearchService.deleteEmail(id);
    } else {
      return await this.memoryEmailService.delete(id);
    }
  }

  async bulkIndex(emails: any[]): Promise<void> {
    await this.initialize();
    
    if (this.useElasticsearch) {
      return await this.elasticsearchService.bulkIndex(emails);
    } else {
      return await this.memoryEmailService.bulkIndex(emails);
    }
  }

  async getStats(): Promise<any> {
    await this.initialize();
    
    if (this.useElasticsearch) {
      return await this.elasticsearchService.getEmailStats();
    } else {
      return await this.memoryEmailService.getStats();
    }
  }

  getStorageType(): string {
    return this.useElasticsearch ? 'elasticsearch' : 'memory';
  }
}
