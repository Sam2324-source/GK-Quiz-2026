@echo off
title GK Quiz 2026 - Stopping...
cd /d "%~dp0"

echo Stopping GK Quiz 2026 services...
pm2 stop gk-quiz-backend gk-quiz-frontend 2>nul
pm2 delete gk-quiz-backend gk-quiz-frontend 2>nul

echo.
echo Services stopped. You can close this window.
timeout /t 3 >nul
