@echo off
REM Startup script for Customer Account Management Application (Windows)
REM This script checks Docker status and starts the application

echo ==========================================
echo Customer Account Management Application
echo ==========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not running!
    echo Please start Docker Desktop and try again.
    pause
    exit /b 1
)

echo Docker is running
echo.

REM Check if containers are already running
docker ps | findstr "customer_accounts" >nul
if not errorlevel 1 (
    echo Containers are already running. Stopping them first...
    docker-compose down
    echo.
)

echo Building and starting services...
echo This may take a few minutes on first run...
echo.

REM Build and start services
docker-compose up -d --build

REM Wait for services to be ready
echo.
echo Waiting for services to start...
timeout /t 10 /nobreak >nul

REM Check service status
echo.
echo ==========================================
echo Service Status:
echo ==========================================
docker-compose ps

echo.
echo ==========================================
echo Application URLs:
echo ==========================================
echo Frontend:  http://localhost
echo Backend:   http://localhost:3001
echo Health:    http://localhost:3001/health
echo API Docs:  http://localhost:3001/api-docs
echo.

REM Check backend health
echo Checking backend health...
timeout /t 5 /nobreak >nul
curl -f http://localhost:3001/health >nul 2>&1
if errorlevel 1 (
    echo Backend health check failed (may still be starting)
    echo Check logs with: docker-compose logs backend
) else (
    echo Backend is healthy
)

echo.
echo To view logs:
echo   docker-compose logs -f
echo.
echo To stop services:
echo   docker-compose down
echo.

pause

