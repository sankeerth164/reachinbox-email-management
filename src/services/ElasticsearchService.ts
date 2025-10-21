import { Client } from 'elasticsearch';
import { EmailMessage, EmailSearchQuery, EmailSearchResult } from '../types/email';
import { logger } from '../utils/logger';

export class ElasticsearchService {
  private client: Client;
  private indexName: string;

  constructor() {
    this.client = new Client({
      host: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
      log: 'error'
    });
    this.indexName = process.env.ELASTICSEARCH_INDEX || 'emails';
  }

  async initialize(): Promise<void> {
    try {
      // Check if Elasticsearch is running
      await this.client.ping();
      logger.info('Connected to Elasticsearch');

      // Create index if it doesn't exist
      const indexExists = await this.client.indices.exists({ index: this.indexName });
      
      if (!indexExists) {
        await this.createIndex();
        logger.info(`Created Elasticsearch index: ${this.indexName}`);
      } else {
        logger.info(`Using existing Elasticsearch index: ${this.indexName}`);
      }
    } catch (error) {
      logger.error('Failed to initialize Elasticsearch:', error);
      throw error;
    }
  }

  private async createIndex(): Promise<void> {
    const indexMapping = {
      mappings: {
        properties: {
          id: { type: 'keyword' },
          messageId: { type: 'keyword' },
          accountId: { type: 'keyword' },
          folder: { type: 'keyword' },
          from: {
            properties: {
              name: { type: 'text', analyzer: 'standard' },
              address: { type: 'keyword' }
            }
          },
          to: {
            type: 'nested',
            properties: {
              name: { type: 'text', analyzer: 'standard' },
              address: { type: 'keyword' }
            }
          },
          cc: {
            type: 'nested',
            properties: {
              name: { type: 'text', analyzer: 'standard' },
              address: { type: 'keyword' }
            }
          },
          bcc: {
            type: 'nested',
            properties: {
              name: { type: 'text', analyzer: 'standard' },
              address: { type: 'keyword' }
            }
          },
          subject: { 
            type: 'text', 
            analyzer: 'standard',
            fields: {
              keyword: { type: 'keyword' }
            }
          },
          body: { type: 'text', analyzer: 'standard' },
          htmlBody: { type: 'text', analyzer: 'standard' },
          textBody: { type: 'text', analyzer: 'standard' },
          date: { type: 'date' },
          receivedDate: { type: 'date' },
          size: { type: 'integer' },
          flags: { type: 'keyword' },
          attachments: {
            type: 'nested',
            properties: {
              filename: { type: 'text', analyzer: 'standard' },
              contentType: { type: 'keyword' },
              size: { type: 'integer' },
              contentId: { type: 'keyword' },
              contentDisposition: { type: 'keyword' }
            }
          },
          threadId: { type: 'keyword' },
          inReplyTo: { type: 'keyword' },
          references: { type: 'keyword' },
          aiCategory: { type: 'keyword' },
          aiConfidence: { type: 'float' },
          isRead: { type: 'boolean' },
          isStarred: { type: 'boolean' },
          isImportant: { type: 'boolean' },
          createdAt: { type: 'date' },
          updatedAt: { type: 'date' }
        }
      },
      settings: {
        number_of_shards: 1,
        number_of_replicas: 0,
        analysis: {
          analyzer: {
            email_analyzer: {
              type: 'custom',
              tokenizer: 'standard',
              filter: ['lowercase', 'stop', 'snowball']
            }
          }
        }
      }
    };

    await this.client.indices.create({
      index: this.indexName,
      body: indexMapping
    });
  }

  async indexEmail(email: EmailMessage): Promise<void> {
    try {
      await this.client.index({
        index: this.indexName,
        id: email.id,
        body: email
      });
      logger.debug(`Indexed email: ${email.subject}`);
    } catch (error) {
      logger.error('Failed to index email:', error);
      throw error;
    }
  }

  async getEmailById(id: string): Promise<EmailMessage | null> {
    try {
      const response = await this.client.get({
        index: this.indexName,
        id
      });
      return response._source as EmailMessage;
    } catch (error) {
      if (error.status === 404) {
        return null;
      }
      logger.error('Failed to get email by ID:', error);
      throw error;
    }
  }

  async getEmailByMessageId(messageId: string): Promise<EmailMessage | null> {
    try {
      const response = await this.client.search({
        index: this.indexName,
        body: {
          query: {
            term: {
              messageId: messageId
            }
          }
        }
      });

      if (response.hits.total === 0) {
        return null;
      }

      return response.hits.hits[0]._source as EmailMessage;
    } catch (error) {
      logger.error('Failed to get email by message ID:', error);
      throw error;
    }
  }

  async searchEmails(query: EmailSearchQuery): Promise<EmailSearchResult> {
    try {
      const page = query.page || 1;
      const limit = query.limit || 20;
      const from = (page - 1) * limit;

      const searchBody: any = {
        query: {
          bool: {
            must: []
          }
        },
        sort: [
          { [query.sortBy || 'date']: { order: query.sortOrder || 'desc' } }
        ],
        from,
        size: limit
      };

      // Text search
      if (query.query) {
        searchBody.query.bool.must.push({
          multi_match: {
            query: query.query,
            fields: ['subject^2', 'body', 'from.name^1.5', 'from.address', 'to.name', 'to.address'],
            type: 'best_fields',
            fuzziness: 'AUTO'
          }
        });
      }

      // Filter by account
      if (query.accountId) {
        searchBody.query.bool.must.push({
          term: { accountId: query.accountId }
        });
      }

      // Filter by folder
      if (query.folder) {
        searchBody.query.bool.must.push({
          term: { folder: query.folder }
        });
      }

      // Filter by AI category
      if (query.category) {
        searchBody.query.bool.must.push({
          term: { aiCategory: query.category }
        });
      }

      // Filter by sender
      if (query.from) {
        searchBody.query.bool.must.push({
          bool: {
            should: [
              { wildcard: { 'from.address': `*${query.from}*` } },
              { wildcard: { 'from.name': `*${query.from}*` } }
            ]
          }
        });
      }

      // Filter by recipient
      if (query.to) {
        searchBody.query.bool.must.push({
          nested: {
            path: 'to',
            query: {
              bool: {
                should: [
                  { wildcard: { 'to.address': `*${query.to}*` } },
                  { wildcard: { 'to.name': `*${query.to}*` } }
                ]
              }
            }
          }
        });
      }

      // Filter by subject
      if (query.subject) {
        searchBody.query.bool.must.push({
          wildcard: { 'subject.keyword': `*${query.subject}*` }
        });
      }

      // Date range filter
      if (query.dateFrom || query.dateTo) {
        const dateRange: any = {};
        if (query.dateFrom) {
          dateRange.gte = query.dateFrom.toISOString();
        }
        if (query.dateTo) {
          dateRange.lte = query.dateTo.toISOString();
        }
        searchBody.query.bool.must.push({
          range: { date: dateRange }
        });
      }

      // Boolean filters
      if (query.isRead !== undefined) {
        searchBody.query.bool.must.push({
          term: { isRead: query.isRead }
        });
      }

      if (query.isStarred !== undefined) {
        searchBody.query.bool.must.push({
          term: { isStarred: query.isStarred }
        });
      }

      if (query.isImportant !== undefined) {
        searchBody.query.bool.must.push({
          term: { isImportant: query.isImportant }
        });
      }

      // Size filter
      if (query.size) {
        searchBody.query.bool.must.push({
          range: { size: { gte: query.size } }
        });
      }

      const response = await this.client.search({
        index: this.indexName,
        body: searchBody
      });

      const emails = response.hits.hits.map((hit: any) => hit._source as EmailMessage);
      const total = response.hits.total.value || response.hits.total;
      const totalPages = Math.ceil(total / limit);

      return {
        emails,
        total,
        page,
        limit,
        totalPages
      };

    } catch (error) {
      logger.error('Failed to search emails:', error);
      throw error;
    }
  }

  async updateEmail(id: string, updates: Partial<EmailMessage>): Promise<void> {
    try {
      await this.client.update({
        index: this.indexName,
        id,
        body: {
          doc: {
            ...updates,
            updatedAt: new Date()
          }
        }
      });
      logger.debug(`Updated email: ${id}`);
    } catch (error) {
      logger.error('Failed to update email:', error);
      throw error;
    }
  }

  async deleteEmail(id: string): Promise<void> {
    try {
      await this.client.delete({
        index: this.indexName,
        id
      });
      logger.debug(`Deleted email: ${id}`);
    } catch (error) {
      logger.error('Failed to delete email:', error);
      throw error;
    }
  }

  async getEmailStats(): Promise<any> {
    try {
      const response = await this.client.search({
        index: this.indexName,
        body: {
          aggs: {
            total_emails: {
              value_count: {
                field: 'id'
              }
            },
            by_category: {
              terms: {
                field: 'aiCategory',
                size: 10
              }
            },
            by_account: {
              terms: {
                field: 'accountId',
                size: 10
              }
            },
            by_folder: {
              terms: {
                field: 'folder',
                size: 10
              }
            },
            date_histogram: {
              date_histogram: {
                field: 'date',
                calendar_interval: 'day',
                min_doc_count: 0
              }
            }
          },
          size: 0
        }
      });

      return {
        totalEmails: response.aggregations.total_emails.value,
        byCategory: response.aggregations.by_category.buckets,
        byAccount: response.aggregations.by_account.buckets,
        byFolder: response.aggregations.by_folder.buckets,
        dateHistogram: response.aggregations.date_histogram.buckets
      };
    } catch (error) {
      logger.error('Failed to get email stats:', error);
      throw error;
    }
  }

  async bulkIndex(emails: EmailMessage[]): Promise<void> {
    try {
      const body = emails.flatMap(email => [
        { index: { _index: this.indexName, _id: email.id } },
        email
      ]);

      await this.client.bulk({ body });
      logger.info(`Bulk indexed ${emails.length} emails`);
    } catch (error) {
      logger.error('Failed to bulk index emails:', error);
      throw error;
    }
  }
}
