# Google OAuth Setup Guide

## 1. Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Gmail API:
   - Go to "APIs & Services" > "Library"
   - Search for "Gmail API" and enable it
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Application type: "Web application"
   - Authorized redirect URIs: `http://localhost:3000/api/auth/google/callback`

## 2. Update Environment Variables

Add these to your `.env` file:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback

# Session Secret
SESSION_SECRET=your-session-secret-key-here
```

## 3. Features Implemented

✅ **Google OAuth Login**
- Secure authentication with Google
- Access to user's Gmail account
- Session management

✅ **Real Email Fetching**
- Fetch real emails from Gmail
- Parse email content and metadata
- Store in Elasticsearch

✅ **AI Email Categorization**
- Automatic spam detection
- Meeting/booking detection
- Important email identification
- Real-time categorization

✅ **Modern UI**
- Login/logout interface
- Real email display
- Sync functionality
- User profile display

## 4. How to Use

1. **Start the application:**
   ```bash
   # Backend
   npm run dev
   
   # Frontend
   cd frontend && npm run dev
   ```

2. **Login with Google:**
   - Click "Login with Google"
   - Authorize the application
   - Click "Sync Emails" to fetch your Gmail

3. **View categorized emails:**
   - Emails are automatically categorized
   - Use filters to find specific types
   - Search through your real emails

## 5. Security Notes

- OAuth tokens are stored securely in sessions
- Gmail API only requests read permissions
- No passwords are stored
- All data is encrypted in transit

This implementation makes your project much more professional and impressive for submission!
