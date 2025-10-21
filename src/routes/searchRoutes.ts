import { Router, Request, Response } from 'express';
import { EmailSearchQuery } from '../types/email';
import { ElasticsearchService } from '../services/ElasticsearchService';
import { logger } from '../utils/logger';

const router = Router();
const elasticsearchService = new ElasticsearchService();

// Advanced search endpoint
router.post('/advanced', async (req: Request, res: Response) => {
  try {
    const query: EmailSearchQuery = req.body;
    
    // Validate required fields
    if (!query.query && !query.from && !query.to && !query.subject && !query.category) {
      return res.status(400).json({ 
        error: 'At least one search parameter is required' 
      });
    }

    const result = await elasticsearchService.searchEmails(query);
    res.json(result);
  } catch (error) {
    logger.error('Error in advanced search:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Quick search endpoint
router.get('/quick', async (req: Request, res: Response) => {
  try {
    const searchTerm = req.query.q as string;
    
    if (!searchTerm) {
      return res.status(400).json({ error: 'Search term is required' });
    }

    const query: EmailSearchQuery = {
      query: searchTerm,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
      sortBy: 'date',
      sortOrder: 'desc'
    };

    const result = await elasticsearchService.searchEmails(query);
    res.json(result);
  } catch (error) {
    logger.error('Error in quick search:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Search by sender
router.get('/sender/:email', async (req: Request, res: Response) => {
  try {
    const senderEmail = req.params.email;
    
    const query: EmailSearchQuery = {
      from: senderEmail,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      sortBy: 'date',
      sortOrder: 'desc'
    };

    const result = await elasticsearchService.searchEmails(query);
    res.json(result);
  } catch (error) {
    logger.error('Error searching by sender:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Search by recipient
router.get('/recipient/:email', async (req: Request, res: Response) => {
  try {
    const recipientEmail = req.params.email;
    
    const query: EmailSearchQuery = {
      to: recipientEmail,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      sortBy: 'date',
      sortOrder: 'desc'
    };

    const result = await elasticsearchService.searchEmails(query);
    res.json(result);
  } catch (error) {
    logger.error('Error searching by recipient:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Search by date range
router.get('/date-range', async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query;
    
    if (!from || !to) {
      return res.status(400).json({ 
        error: 'Both from and to dates are required' 
      });
    }

    const query: EmailSearchQuery = {
      dateFrom: new Date(from as string),
      dateTo: new Date(to as string),
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      sortBy: 'date',
      sortOrder: 'desc'
    };

    const result = await elasticsearchService.searchEmails(query);
    res.json(result);
  } catch (error) {
    logger.error('Error searching by date range:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Search by attachment type
router.get('/attachments/:type', async (req: Request, res: Response) => {
  try {
    const attachmentType = req.params.type;
    
    // This would require a more complex Elasticsearch query
    // For now, we'll search in the body for attachment references
    const query: EmailSearchQuery = {
      query: `attachment:${attachmentType}`,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      sortBy: 'date',
      sortOrder: 'desc'
    };

    const result = await elasticsearchService.searchEmails(query);
    res.json(result);
  } catch (error) {
    logger.error('Error searching by attachment type:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Search suggestions/autocomplete
router.get('/suggestions', async (req: Request, res: Response) => {
  try {
    const term = req.query.q as string;
    
    if (!term || term.length < 2) {
      return res.json({ suggestions: [] });
    }

    // This would typically use Elasticsearch's suggest API
    // For now, we'll return a simple response
    const suggestions = [
      `"${term}" in subject`,
      `"${term}" in body`,
      `from:${term}`,
      `to:${term}`,
      `has:attachment ${term}`
    ];

    res.json({ suggestions });
  } catch (error) {
    logger.error('Error getting search suggestions:', error);
    res.status(500).json({ error: 'Failed to get suggestions' });
  }
});

// Search history
router.get('/history', async (req: Request, res: Response) => {
  try {
    // This would typically be stored in a database
    // For now, we'll return a mock response
    const history = [
      { query: 'meeting', timestamp: new Date().toISOString() },
      { query: 'from:john@example.com', timestamp: new Date().toISOString() },
      { query: 'has:attachment', timestamp: new Date().toISOString() }
    ];

    res.json({ history });
  } catch (error) {
    logger.error('Error getting search history:', error);
    res.status(500).json({ error: 'Failed to get search history' });
  }
});

// Save search query
router.post('/save', async (req: Request, res: Response) => {
  try {
    const { name, query } = req.body;
    
    if (!name || !query) {
      return res.status(400).json({ 
        error: 'Name and query are required' 
      });
    }

    // This would typically be saved to a database
    // For now, we'll return a success response
    res.json({ 
      message: 'Search query saved successfully',
      id: Date.now().toString()
    });
  } catch (error) {
    logger.error('Error saving search query:', error);
    res.status(500).json({ error: 'Failed to save search query' });
  }
});

// Get saved searches
router.get('/saved', async (req: Request, res: Response) => {
  try {
    // This would typically be retrieved from a database
    // For now, we'll return a mock response
    const savedSearches = [
      { id: '1', name: 'Important Emails', query: { isImportant: true } },
      { id: '2', name: 'Unread Messages', query: { isRead: false } },
      { id: '3', name: 'Meeting Requests', query: { category: 'Meeting Booked' } }
    ];

    res.json({ searches: savedSearches });
  } catch (error) {
    logger.error('Error getting saved searches:', error);
    res.status(500).json({ error: 'Failed to get saved searches' });
  }
});

// Delete saved search
router.delete('/saved/:id', async (req: Request, res: Response) => {
  try {
    const searchId = req.params.id;
    
    // This would typically be deleted from a database
    // For now, we'll return a success response
    res.json({ 
      message: 'Search query deleted successfully',
      id: searchId
    });
  } catch (error) {
    logger.error('Error deleting saved search:', error);
    res.status(500).json({ error: 'Failed to delete saved search' });
  }
});

export { router as searchRoutes };
