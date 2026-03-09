#!/bin/bash
echo "Checking dependencies for Mr. Don's Arena..."
pip3 install -r requirements.txt
echo "Starting Mr. Don's Arena..."
python3 login_automator.py
