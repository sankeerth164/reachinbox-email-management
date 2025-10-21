# Reachinbox Clone - Feature-Rich Email Aggregator

A comprehensive email aggregator with AI-powered features, real-time synchronization, and advanced search capabilities built with TypeScript, Node.js, and React.

## 🚀 Features Implemented

### ✅ Core Features
- **Real-Time Email Synchronization**: IMAP IDLE mode for instant email updates
- **Multi-Account Support**: Sync multiple IMAP accounts simultaneously
- **Elasticsearch Integration**: Advanced search and filtering capabilities
- **AI-Powered Categorization**: Automatic email classification using OpenAI/Claude
- **Slack & Webhook Integration**: Real-time notifications for interested emails
- **Modern Frontend**: React/Next.js interface with real-time updates
- **AI Suggested Replies**: RAG-powered response generation

### ✅ Technical Features
- **TypeScript**: Full type safety across backend and frontend
- **Real-Time Updates**: WebSocket connections for live email updates
- **Advanced Search**: Full-text search with filters and sorting
- **Bulk Operations**: Mass email management capabilities
- **API Documentation**: Complete Postman collection for testing
- **Docker Support**: Easy deployment with Docker Compose

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Services      │
│   (Next.js)     │◄──►│   (Node.js)     │◄──►│   (External)    │
│                 │    │                 │    │                 │
│ • React UI      │    │ • Express API   │    │ • IMAP Servers  │
│ • Real-time     │    │ • WebSocket     │    │ • Elasticsearch │
│ • Search        │    │ • Email Sync    │    │ • MongoDB       │
│ • AI Features   │    │ • AI Services   │    │ • Slack API     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB for metadata, Elasticsearch for search
- **Email**: IMAP with IDLE mode for real-time sync
- **AI**: OpenAI GPT-4 / Anthropic Claude
- **Search**: Elasticsearch with advanced indexing
- **Notifications**: Slack Webhooks, Custom Webhooks

### Frontend
- **Framework**: Next.js 14 with React 18
- **Styling**: Tailwind CSS
- **State Management**: React Query
- **UI Components**: Custom components with Lucide icons
- **Real-time**: WebSocket integration

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Docker and Docker Compose
- MongoDB (or use Docker)
- Elasticsearch (or use Docker)
- IMAP email accounts with app passwords

### 1. Clone and Install
```bash
git clone <repository-url>
cd reachinbox2

# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Environment Setup
```bash
# Copy environment template
cp env.example .env

# Edit .env with your configuration
nano .env
```

Required environment variables:
```env
# IMAP Configuration (minimum 2 accounts)
IMAP_HOST_1=imap.gmail.com
IMAP_PORT_1=993
IMAP_USER_1=your-email1@gmail.com
IMAP_PASS_1=your-app-password1

IMAP_HOST_2=outlook.office365.com
IMAP_PORT_2=993
IMAP_USER_2=your-email2@outlook.com
IMAP_PASS_2=your-app-password2

# AI Configuration
OPENAI_API_KEY=your-openai-api-key
# OR
ANTHROPIC_API_KEY=your-anthropic-api-key

# Notifications
SLACK_WEBHOOK_URL=your-slack-webhook-url
WEBHOOK_URL=https://webhook.site/your-unique-url

# Database
MONGODB_URI=mongodb://localhost:27017/reachinbox
ELASTICSEARCH_URL=http://localhost:9200
```

### 3. Start Services
```bash
# Start Elasticsearch and MongoDB with Docker
docker-compose up -d

# Start the backend
npm run dev

# In another terminal, start the frontend
cd frontend
npm run dev
```

### 4. Access the Application
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health
- **Elasticsearch**: http://localhost:9200

## 📚 API Documentation

### Import Postman Collection
1. Open Postman
2. Import the collection: `postman/Reachinbox-Clone-API.postman_collection.json`
3. Set the base URL variable to `http://localhost:3000/api`

### Key Endpoints

#### Email Management
- `GET /api/emails` - Search and list emails
- `GET /api/emails/:id` - Get specific email
- `PATCH /api/emails/:id` - Update email properties
- `DELETE /api/emails/:id` - Delete email

#### Search
- `POST /api/search/advanced` - Advanced search with filters
- `GET /api/search/quick?q=query` - Quick text search
- `GET /api/search/sender/:email` - Search by sender
- `GET /api/search/recipient/:email` - Search by recipient

#### AI Features
- `POST /api/ai/categorize/:emailId` - Categorize email
- `POST /api/ai/reply/:emailId` - Generate AI reply
- `POST /api/ai/sentiment/:emailId` - Analyze sentiment
- `POST /api/ai/categorize/bulk` - Bulk categorize emails

#### Notifications
- `POST /api/webhooks/test/slack` - Test Slack connection
- `POST /api/webhooks/test/webhook` - Test webhook connection
- `POST /api/webhooks/slack/message` - Send Slack message
- `POST /api/webhooks/webhook/send` - Send custom webhook

## 🎯 AI Categories

The system automatically categorizes emails into:
- **🎯 Interested**: Shows genuine interest, asks questions
- **📅 Meeting Booked**: Confirmed meetings or appointments
- **❌ Not Interested**: Explicitly declines or shows no interest
- **🗑️ Spam**: Promotional emails or irrelevant content
- **🏖️ Out of Office**: Automated vacation/away messages

## 🔧 Configuration

### IMAP Setup
1. **Gmail**: Enable 2FA and generate app password
2. **Outlook**: Use app password or OAuth2
3. **Other Providers**: Check IMAP settings and ports

### AI Configuration
- **OpenAI**: Set `OPENAI_API_KEY` for GPT-4 access
- **Anthropic**: Set `ANTHROPIC_API_KEY` for Claude access
- Only one AI provider is required

### Notifications
- **Slack**: Create webhook URL in Slack workspace
- **Webhooks**: Use webhook.site for testing or your own endpoint

## 📊 Monitoring

### Health Checks
- Backend: `GET /health`
- Elasticsearch: `GET /api/emails/stats/overview`
- AI Status: `GET /api/ai/status`
- Webhook Status: `GET /api/webhooks/config`

### Logs
- Backend logs: `logs/combined.log` and `logs/error.log`
- Real-time sync status via WebSocket
- Email processing statistics

## 🚀 Deployment

### Production Setup
1. Set `NODE_ENV=production`
2. Configure production databases
3. Set up proper SSL certificates
4. Configure reverse proxy (nginx)
5. Set up monitoring and logging

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

## 🧪 Testing

### Manual Testing
1. Import Postman collection
2. Test all endpoints systematically
3. Verify real-time email sync
4. Test AI categorization
5. Verify notification delivery

### Automated Testing
```bash
# Run backend tests
npm test

# Run frontend tests
cd frontend
npm test
```

## 🔒 Security

- Environment variables for sensitive data
- Input validation and sanitization
- Rate limiting on API endpoints
- Secure IMAP connections (TLS)
- CORS configuration
- Helmet.js security headers

## 📈 Performance

- Elasticsearch indexing for fast search
- WebSocket for real-time updates
- Pagination for large datasets
- Caching with React Query
- Optimized database queries

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
1. Check the logs for errors
2. Verify environment configuration
3. Test individual components
4. Check API documentation
5. Create GitHub issue with details

## 🎉 Features Completed

- ✅ Real-time IMAP synchronization with IDLE mode
- ✅ Multi-account email support (minimum 2 accounts)
- ✅ 30-day email history fetching
- ✅ Elasticsearch integration for search
- ✅ AI-powered email categorization
- ✅ Slack notifications for interested emails
- ✅ Webhook integration for external automation
- ✅ Modern React frontend with real-time updates
- ✅ Advanced search and filtering
- ✅ AI-powered suggested replies with RAG
- ✅ Complete API documentation
- ✅ Postman collection for testing
- ✅ Docker support for easy deployment

This implementation demonstrates end-to-end capabilities with real-time email processing, AI integration, and a modern user interface suitable for production use.
