import { Router, Request, Response } from 'express';
import { NotificationService } from '../services/NotificationService';
import { logger } from '../utils/logger';

const router = Router();
const notificationService = new NotificationService();

// Test Slack connection
router.post('/test/slack', async (req: Request, res: Response) => {
  try {
    const success = await notificationService.testSlackConnection();
    
    if (success) {
      res.json({ 
        success: true, 
        message: 'Slack connection test successful' 
      });
    } else {
      res.status(400).json({ 
        success: false, 
        message: 'Slack connection test failed' 
      });
    }
  } catch (error) {
    logger.error('Error testing Slack connection:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to test Slack connection' 
    });
  }
});

// Test webhook connection
router.post('/test/webhook', async (req: Request, res: Response) => {
  try {
    const success = await notificationService.testWebhookConnection();
    
    if (success) {
      res.json({ 
        success: true, 
        message: 'Webhook connection test successful' 
      });
    } else {
      res.status(400).json({ 
        success: false, 
        message: 'Webhook connection test failed' 
      });
    }
  } catch (error) {
    logger.error('Error testing webhook connection:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to test webhook connection' 
    });
  }
});

// Send custom Slack message
router.post('/slack/message', async (req: Request, res: Response) => {
  try {
    const { message, channel } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    await notificationService.sendCustomSlackMessage(message, channel);
    res.json({ 
      success: true, 
      message: 'Slack message sent successfully' 
    });
  } catch (error) {
    logger.error('Error sending Slack message:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to send Slack message' 
    });
  }
});

// Send custom webhook
router.post('/webhook/send', async (req: Request, res: Response) => {
  try {
    const { payload, url } = req.body;
    
    if (!payload) {
      return res.status(400).json({ error: 'Payload is required' });
    }

    await notificationService.sendCustomWebhook(payload, url);
    res.json({ 
      success: true, 
      message: 'Webhook sent successfully' 
    });
  } catch (error) {
    logger.error('Error sending webhook:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to send webhook' 
    });
  }
});

// Get webhook configuration
router.get('/config', async (req: Request, res: Response) => {
  try {
    const config = {
      slack: {
        enabled: !!process.env.SLACK_WEBHOOK_URL,
        url: process.env.SLACK_WEBHOOK_URL ? 'configured' : 'not configured'
      },
      webhook: {
        enabled: !!process.env.WEBHOOK_URL,
        url: process.env.WEBHOOK_URL ? 'configured' : 'not configured'
      },
      timestamp: new Date().toISOString()
    };

    res.json(config);
  } catch (error) {
    logger.error('Error getting webhook config:', error);
    res.status(500).json({ error: 'Failed to get webhook configuration' });
  }
});

// Update webhook configuration
router.put('/config', async (req: Request, res: Response) => {
  try {
    const { slackWebhookUrl, webhookUrl } = req.body;
    
    // This would typically update configuration in a database
    // For now, we'll return a success response
    res.json({
      message: 'Webhook configuration updated successfully',
      config: {
        slack: {
          enabled: !!slackWebhookUrl,
          url: slackWebhookUrl ? 'configured' : 'not configured'
        },
        webhook: {
          enabled: !!webhookUrl,
          url: webhookUrl ? 'configured' : 'not configured'
        },
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Error updating webhook config:', error);
    res.status(500).json({ error: 'Failed to update webhook configuration' });
  }
});

// Get webhook logs
router.get('/logs', async (req: Request, res: Response) => {
  try {
    const { limit = 50, offset = 0 } = req.query;
    
    // This would typically retrieve logs from a database
    // For now, we'll return a mock response
    const logs = [
      {
        id: '1',
        type: 'slack',
        status: 'success',
        message: 'Test message sent',
        timestamp: new Date().toISOString()
      },
      {
        id: '2',
        type: 'webhook',
        status: 'success',
        message: 'Email notification sent',
        timestamp: new Date().toISOString()
      }
    ];

    res.json({ 
      logs: logs.slice(Number(offset), Number(offset) + Number(limit)),
      total: logs.length,
      limit: Number(limit),
      offset: Number(offset)
    });
  } catch (error) {
    logger.error('Error getting webhook logs:', error);
    res.status(500).json({ error: 'Failed to get webhook logs' });
  }
});

// Webhook endpoint for receiving external notifications
router.post('/receive', async (req: Request, res: Response) => {
  try {
    const payload = req.body;
    
    logger.info('Received webhook:', {
      headers: req.headers,
      body: payload,
      timestamp: new Date().toISOString()
    });

    // Process the webhook payload
    // This could trigger various actions based on the payload
    
    res.json({ 
      success: true, 
      message: 'Webhook received successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Error processing webhook:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to process webhook' 
    });
  }
});

// Get webhook statistics
router.get('/stats', async (req: Request, res: Response) => {
  try {
    // This would typically retrieve statistics from a database
    // For now, we'll return a mock response
    const stats = {
      totalWebhooks: 150,
      successfulWebhooks: 145,
      failedWebhooks: 5,
      totalSlackMessages: 75,
      successfulSlackMessages: 73,
      failedSlackMessages: 2,
      last24Hours: {
        webhooks: 25,
        slackMessages: 12
      },
      timestamp: new Date().toISOString()
    };

    res.json(stats);
  } catch (error) {
    logger.error('Error getting webhook stats:', error);
    res.status(500).json({ error: 'Failed to get webhook statistics' });
  }
});

export { router as webhookRoutes };
