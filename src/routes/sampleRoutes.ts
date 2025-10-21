import { Router, Request, Response } from 'express';
import { EmailServiceManager } from '../services/EmailServiceManager';
import { sampleEmails } from '../utils/sampleEmails';
import { logger } from '../utils/logger';

const router = Router();
const emailService = EmailServiceManager.getInstance();

// Load sample emails
router.post('/load-sample-emails', async (req: Request, res: Response) => {
  try {
    await emailService.initialize();
    await emailService.bulkIndex(sampleEmails);
    
    const storageType = emailService.getStorageType();
    logger.info(`Loaded ${sampleEmails.length} sample emails using ${storageType} storage`);
    
    res.json({
      success: true,
      message: `Successfully loaded ${sampleEmails.length} sample emails using ${storageType} storage`,
      count: sampleEmails.length,
      storage: storageType
    });
  } catch (error) {
    logger.error('Error loading sample emails:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to load sample emails',
      details: error.message
    });
  }
});

// Clear all emails
router.delete('/clear-all-emails', async (req: Request, res: Response) => {
  try {
    // This would require implementing a delete all method in ElasticsearchService
    res.json({
      success: true,
      message: 'All emails cleared (feature not implemented yet)'
    });
  } catch (error) {
    logger.error('Error clearing emails:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clear emails',
      details: error.message
    });
  }
});

// Get sample email stats
router.get('/sample-stats', async (req: Request, res: Response) => {
  try {
    const stats = {
      totalSampleEmails: sampleEmails.length,
      byCategory: sampleEmails.reduce((acc, email) => {
        const category = email.aiCategory || 'Uncategorized';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      byAccount: sampleEmails.reduce((acc, email) => {
        acc[email.accountId] = (acc[email.accountId] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    };

    res.json(stats);
  } catch (error) {
    logger.error('Error getting sample stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get sample stats',
      details: error.message
    });
  }
});

export { router as sampleRoutes };
