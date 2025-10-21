import { Router, Request, Response } from 'express';
import { GoogleAuthService } from '../auth/googleAuth';
import { EmailServiceManager } from '../services/EmailServiceManager';
import { logger } from '../utils/logger';

const router = Router();
const emailService = EmailServiceManager.getInstance();

// Lazy load GoogleAuthService to ensure environment variables are loaded
let googleAuth: GoogleAuthService | null = null;

const getGoogleAuth = () => {
  if (!googleAuth) {
    googleAuth = new GoogleAuthService();
  }
  return googleAuth;
};

// Google OAuth routes
router.get('/google', (req: Request, res: Response) => {
  try {
    // Check if Google OAuth is configured
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      return res.status(500).json({ 
        error: 'Google OAuth not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env file',
        setupRequired: true
      });
    }

    const authUrl = getGoogleAuth().getAuthUrl();
    res.json({ authUrl });
  } catch (error) {
    logger.error('Error generating auth URL:', error);
    res.status(500).json({ error: 'Failed to generate auth URL' });
  }
});

router.post('/google/callback', async (req: Request, res: Response) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: 'Authorization code is required' });
    }

    const tokens = await getGoogleAuth().getTokens(code);
    const userInfo = await getGoogleAuth().getUserInfo();
    
    // Store tokens in session or database
    req.session = req.session || {};
    req.session.googleTokens = tokens;
    req.session.user = userInfo;

    res.json({
      success: true,
      user: userInfo,
      message: 'Successfully authenticated with Google'
    });
  } catch (error) {
    logger.error('Error in Google callback:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

router.get('/status', (req: Request, res: Response) => {
  try {
    if (!req.session?.user) {
      return res.json({ 
        isAuthenticated: false,
        user: null 
      });
    }

    res.json({
      isAuthenticated: true,
      user: req.session.user
    });
  } catch (error) {
    logger.error('Error checking auth status:', error);
    res.status(500).json({ error: 'Failed to check auth status' });
  }
});

router.get('/user', (req: Request, res: Response) => {
  try {
    if (!req.session?.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    res.json({
      user: req.session.user,
      authenticated: true
    });
  } catch (error) {
    logger.error('Error getting user info:', error);
    res.status(500).json({ error: 'Failed to get user info' });
  }
});

router.post('/sync-emails', async (req: Request, res: Response) => {
  try {
    if (!req.session?.googleTokens) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    getGoogleAuth().setCredentials(req.session.googleTokens);
    const messages = await getGoogleAuth().getGmailMessages(50); // Get 50 recent emails
    
    // Store emails in Elasticsearch
    await emailService.initialize();
    await emailService.bulkIndex(messages);

    res.json({
      success: true,
      message: `Successfully synced ${messages.length} emails`,
      count: messages.length
    });
  } catch (error) {
    logger.error('Error syncing emails:', error);
    res.status(500).json({ error: 'Failed to sync emails' });
  }
});

router.post('/logout', (req: Request, res: Response) => {
  try {
    req.session = null;
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    logger.error('Error logging out:', error);
    res.status(500).json({ error: 'Failed to logout' });
  }
});

export { router as authRoutes };
