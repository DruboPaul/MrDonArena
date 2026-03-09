@echo off
title CareerTracker - Stopping Servers
echo.
echo ========================================
echo    CareerTracker - Stopping Servers
echo ========================================
echo.

:: Kill Backend (port 8000)
echo [1/2] Stopping Backend (Port 8000)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000" ^| findstr "LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
)
echo       Backend stopped.

:: Kill Frontend (port 3000)
echo [2/2] Stopping Frontend (Port 3000)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000" ^| findstr "LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
)
echo       Frontend stopped.

:: Also kill any remaining node/python processes from CareerTracker
taskkill /FI "WINDOWTITLE eq CareerTracker Backend" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq CareerTracker Frontend" /F >nul 2>&1

echo.
echo ========================================
echo    All servers stopped successfully!
echo ========================================
echo.
pause
