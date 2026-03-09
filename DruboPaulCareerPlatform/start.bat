@echo off
title CareerTracker Launcher
echo.
echo ========================================
echo    CareerTracker - Starting Servers
echo ========================================
echo.

:: Start Backend in a new window
echo [1/2] Starting Backend (Port 8000)...
start "CareerTracker Backend" cmd /k "cd /d "%~dp0backend" && py -3 -m uvicorn app.main:app --reload --port 8000"

:: Wait a moment for backend to initialize
timeout /t 3 /nobreak >nul

:: Start Frontend in a new window
echo [2/2] Starting Frontend (Port 3000)...
start "CareerTracker Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ========================================
echo    CareerTracker is starting up!
echo ========================================
echo.
echo    Frontend:  http://localhost:3000
echo    Backend:   http://localhost:8000/docs
echo.
echo    To stop, run stop.bat
echo ========================================
echo.
pause
