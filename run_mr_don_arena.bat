@echo off
TITLE Mr. Don's Arena - Launcher
echo Checking dependencies...
pip install -r requirements.txt
echo Starting Mr. Don's Arena...
python login_automator.py
pause
