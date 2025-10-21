@echo off
echo Starting Reachinbox Clone...

echo.
echo Starting Docker services...
docker-compose up -d

echo.
echo Waiting for services to start...
timeout /t 10 /nobreak > nul

echo.
echo Starting backend server...
start "Backend Server" cmd /k "npm run dev"

echo.
echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo.
echo Starting frontend server...
start "Frontend Server" cmd /k "cd frontend && npm run dev"

echo.
echo All services started!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
pause
