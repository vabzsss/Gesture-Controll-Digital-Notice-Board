@echo off
title Starting Gesture Controlled Digital Notice Board...
cls
echo ============================================================
echo   STARTING GESTURE CONTROLLED DIGITAL NOTICE BOARD
echo ============================================================
echo.

rem Free port 5000 from any lingering node process
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000') do taskkill /f /pid %%a >nul 2>&1

echo [1/2] Starting Backend Server (Port 5000)...
start "Notice Board Backend" cmd /k "cd /d %~dp0backend && node server.js"

echo Waiting for database connection...
timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend Client (Port 5173)...
start "Notice Board Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ============================================================
echo   Both servers launched successfully!
echo   - Public Display: http://localhost:5173/
echo   - Admin Portal:   http://localhost:5173/login
echo   - Credentials:    admin@example.com / Admin@12345
echo ============================================================
echo.

timeout /t 3 >nul
start http://localhost:5173/
