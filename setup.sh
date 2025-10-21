#!/bin/bash

echo "🚀 Setting up Reachinbox Clone - Feature-Rich Email Aggregator"
echo "=============================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Create logs directory
echo "📁 Creating logs directory..."
mkdir -p logs

# Start Docker services
echo "🐳 Starting Docker services (Elasticsearch & MongoDB)..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if Elasticsearch is ready
echo "🔍 Checking Elasticsearch..."
until curl -s http://localhost:9200 > /dev/null; do
    echo "   Waiting for Elasticsearch..."
    sleep 2
done
echo "✅ Elasticsearch is ready"

# Check if MongoDB is ready
echo "🔍 Checking MongoDB..."
until docker exec reachinbox-mongodb mongosh --eval "db.runCommand('ping')" > /dev/null 2>&1; do
    echo "   Waiting for MongoDB..."
    sleep 2
done
echo "✅ MongoDB is ready"

# Create environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating environment file..."
    cp env.example .env
    echo "⚠️  Please edit .env file with your configuration before starting the application"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Edit .env file with your IMAP credentials and API keys"
echo "2. Start the backend: npm run dev"
echo "3. Start the frontend: cd frontend && npm run dev"
echo "4. Access the application at http://localhost:3001"
echo "5. Import the Postman collection for API testing"
echo ""
echo "📚 Documentation: See README.md for detailed instructions"
echo "🔧 API Testing: Import postman/Reachinbox-Clone-API.postman_collection.json"
echo ""
echo "Happy coding! 🚀"
