@echo off
cd backend
echo Starting Backend...
call venv\Scripts\activate
uvicorn app.main:app --reload
pause
