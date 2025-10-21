import { Router, Request, Response } from 'express';
import { AIService } from '../services/AIService';
import { ElasticsearchService } from '../services/ElasticsearchService';
import { logger } from '../utils/logger';

const router = Router();
const aiService = new AIService();
const elasticsearchService = new ElasticsearchService();

// Categorize email
router.post('/categorize/:emailId', async (req: Request, res: Response) => {
  try {
    const emailId = req.params.emailId;
    const email = await elasticsearchService.getEmailById(emailId);
    
    if (!email) {
      return res.status(404).json({ error: 'Email not found' });
    }

    const result = await aiService.categorizeEmail(email);
    
    // Update the email with the new category
    await elasticsearchService.updateEmail(emailId, {
      aiCategory: result.category,
      aiConfidence: result.confidence
    });

    res.json(result);
  } catch (error) {
    logger.error('Error categorizing email:', error);
    res.status(500).json({ error: 'Failed to categorize email' });
  }
});

// Generate suggested reply
router.post('/reply/:emailId', async (req: Request, res: Response) => {
  try {
    const emailId = req.params.emailId;
    const { context } = req.body;
    
    const email = await elasticsearchService.getEmailById(emailId);
    
    if (!email) {
      return res.status(404).json({ error: 'Email not found' });
    }

    if (!context) {
      return res.status(400).json({ error: 'Context is required for reply generation' });
    }

    const result = await aiService.generateSuggestedReply(email, context);
    res.json(result);
  } catch (error) {
    logger.error('Error generating reply:', error);
    res.status(500).json({ error: 'Failed to generate reply' });
  }
});

// Analyze email sentiment
router.post('/sentiment/:emailId', async (req: Request, res: Response) => {
  try {
    const emailId = req.params.emailId;
    const email = await elasticsearchService.getEmailById(emailId);
    
    if (!email) {
      return res.status(404).json({ error: 'Email not found' });
    }

    const result = await aiService.analyzeEmailSentiment(email);
    res.json(result);
  } catch (error) {
    logger.error('Error analyzing sentiment:', error);
    res.status(500).json({ error: 'Failed to analyze sentiment' });
  }
});

// Bulk categorize emails
router.post('/categorize/bulk', async (req: Request, res: Response) => {
  try {
    const { emailIds } = req.body;
    
    if (!Array.isArray(emailIds) || emailIds.length === 0) {
      return res.status(400).json({ error: 'emailIds must be a non-empty array' });
    }

    const results = [];
    for (const emailId of emailIds) {
      try {
        const email = await elasticsearchService.getEmailById(emailId);
        if (email) {
          const result = await aiService.categorizeEmail(email);
          
          // Update the email with the new category
          await elasticsearchService.updateEmail(emailId, {
            aiCategory: result.category,
            aiConfidence: result.confidence
          });

          results.push({ emailId, success: true, result });
        } else {
          results.push({ emailId, success: false, error: 'Email not found' });
        }
      } catch (error) {
        results.push({ emailId, success: false, error: error.message });
      }
    }

    res.json({ results });
  } catch (error) {
    logger.error('Error bulk categorizing emails:', error);
    res.status(500).json({ error: 'Failed to bulk categorize emails' });
  }
});

// Get AI model status
router.get('/status', async (req: Request, res: Response) => {
  try {
    const status = {
      openai: !!process.env.OPENAI_API_KEY,
      anthropic: !!process.env.ANTHROPIC_API_KEY,
      activeProvider: process.env.OPENAI_API_KEY ? 'openai' : 'anthropic',
      timestamp: new Date().toISOString()
    };

    res.json(status);
  } catch (error) {
    logger.error('Error getting AI status:', error);
    res.status(500).json({ error: 'Failed to get AI status' });
  }
});

// Test AI connection
router.post('/test', async (req: Request, res: Response) => {
  try {
    const testEmail = {
      id: 'test',
      messageId: 'test@example.com',
      accountId: 'test',
      folder: 'INBOX',
      from: { name: 'Test User', address: 'test@example.com' },
      to: [{ name: 'You', address: 'you@example.com' }],
      subject: 'Test Email for AI',
      body: 'This is a test email to verify AI functionality.',
      date: new Date(),
      receivedDate: new Date(),
      size: 100,
      flags: [],
      attachments: [],
      isRead: false,
      isStarred: false,
      isImportant: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const categorization = await aiService.categorizeEmail(testEmail);
    const sentiment = await aiService.analyzeEmailSentiment(testEmail);
    const reply = await aiService.generateSuggestedReply(testEmail, 'Test product description');

    res.json({
      success: true,
      categorization,
      sentiment,
      reply,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Error testing AI:', error);
    res.status(500).json({ 
      success: false, 
      error: 'AI test failed',
      details: error.message 
    });
  }
});

// Get categorization statistics
router.get('/stats/categorization', async (req: Request, res: Response) => {
  try {
    const stats = await elasticsearchService.getEmailStats();
    
    const categorizationStats = {
      total: stats.totalEmails,
      byCategory: stats.byCategory.reduce((acc: any, item: any) => {
        acc[item.key] = item.doc_count;
        return acc;
      }, {}),
      uncategorized: stats.totalEmails - stats.byCategory.reduce((sum: number, item: any) => sum + item.doc_count, 0)
    };

    res.json(categorizationStats);
  } catch (error) {
    logger.error('Error getting categorization stats:', error);
    res.status(500).json({ error: 'Failed to get categorization statistics' });
  }
});

// Update AI model configuration
router.put('/config', async (req: Request, res: Response) => {
  try {
    const { provider, model, temperature, maxTokens } = req.body;
    
    // This would typically update configuration in a database
    // For now, we'll return a success response
    res.json({
      message: 'AI configuration updated successfully',
      config: {
        provider,
        model,
        temperature,
        maxTokens,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Error updating AI config:', error);
    res.status(500).json({ error: 'Failed to update AI configuration' });
  }
});

// Get AI model configuration
router.get('/config', async (req: Request, res: Response) => {
  try {
    // This would typically retrieve configuration from a database
    // For now, we'll return a default configuration
    const config = {
      provider: process.env.OPENAI_API_KEY ? 'openai' : 'anthropic',
      model: process.env.OPENAI_API_KEY ? 'gpt-4' : 'claude-3-sonnet-20240229',
      temperature: 0.1,
      maxTokens: 500,
      timestamp: new Date().toISOString()
    };

    res.json(config);
  } catch (error) {
    logger.error('Error getting AI config:', error);
    res.status(500).json({ error: 'Failed to get AI configuration' });
  }
});

export { router as aiRoutes };
