@echo off
echo 🚀 Setting up Reachinbox Clone - Feature-Rich Email Aggregator
echo ==============================================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker first.
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed

REM Install backend dependencies
echo 📦 Installing backend dependencies...
npm install

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
cd frontend
npm install
cd ..

REM Create logs directory
echo 📁 Creating logs directory...
if not exist logs mkdir logs

REM Start Docker services
echo 🐳 Starting Docker services (Elasticsearch & MongoDB)...
docker-compose up -d

REM Wait for services to be ready
echo ⏳ Waiting for services to be ready...
timeout /t 10 /nobreak >nul

REM Check if Elasticsearch is ready
echo 🔍 Checking Elasticsearch...
:check_elasticsearch
curl -s http://localhost:9200 >nul 2>&1
if %errorlevel% neq 0 (
    echo    Waiting for Elasticsearch...
    timeout /t 2 /nobreak >nul
    goto check_elasticsearch
)
echo ✅ Elasticsearch is ready

REM Check if MongoDB is ready
echo 🔍 Checking MongoDB...
:check_mongodb
docker exec reachinbox-mongodb mongosh --eval "db.runCommand('ping')" >nul 2>&1
if %errorlevel% neq 0 (
    echo    Waiting for MongoDB...
    timeout /t 2 /nobreak >nul
    goto check_mongodb
)
echo ✅ MongoDB is ready

REM Create environment file if it doesn't exist
if not exist .env (
    echo 📝 Creating environment file...
    copy env.example .env
    echo ⚠️  Please edit .env file with your configuration before starting the application
)

echo.
echo 🎉 Setup completed successfully!
echo.
echo 📋 Next steps:
echo 1. Edit .env file with your IMAP credentials and API keys
echo 2. Start the backend: npm run dev
echo 3. Start the frontend: cd frontend && npm run dev
echo 4. Access the application at http://localhost:3001
echo 5. Import the Postman collection for API testing
echo.
echo 📚 Documentation: See README.md for detailed instructions
echo 🔧 API Testing: Import postman/Reachinbox-Clone-API.postman_collection.json
echo.
echo Happy coding! 🚀
pause
