@echo off
title GK Quiz 2026 - Starting...
cd /d "%~dp0"

echo ============================================
echo   General Knowledge Quiz 2026
echo   Starting All Services...
echo ============================================
echo.

:: Check Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found. Please install Node.js first.
    pause
    exit /b 1
)

:: Check if already running
pm2 list 2>nul | findstr "gk-quiz" >nul
if %errorlevel% equ 0 (
    echo Services already running. Use stop-gk-quiz.bat to stop them.
    echo.
    pm2 list
    pause
    exit /b 0
)

:: Ensure database exists
if not exist "backend\prisma\dev.db" (
    echo Initializing database...
    cd backend
    npx prisma db push >nul 2>&1
    node prisma/seed.js
    cd ..
    echo Database ready.
)

:: Build frontend if not built
if not exist "frontend\dist\index.html" (
    echo Building frontend...
    cd frontend
    call npm run build
    cd ..
    echo Frontend built.
)

:: Clean up old logs
if exist logs rmdir /s /q logs 2>nul

:: Start services
echo Starting backend on port 5000...
pm2 start ecosystem.config.cjs --only gk-quiz-backend

echo Starting frontend on port 4173...
pm2 start ecosystem.config.cjs --only gk-quiz-frontend

echo.
echo ============================================
echo  All services started successfully!
echo.
echo  Frontend:  http://localhost:4173
echo  Backend:   http://localhost:5000
echo  Admin:     http://localhost:4173/admin
echo  Admin Login: admin@gkquiz2026.com / Admin@2026
echo ============================================
echo.

pm2 list

echo.
echo Press any key to close this window (services keep running)...
pause >nul
