@echo off
echo Stopping all Node.js and Python processes...
taskkill /F /IM node.exe
taskkill /F /IM python.exe
echo Processes stopped.
pause
