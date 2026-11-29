@echo off
title UniverSub
cd /d "%~dp0"

python --version >nul 2>&1
if errorlevel 1 (
    echo Python is not installed.
    echo Install Python 3.10+ from python.org and tick "Add Python to PATH".
    pause
    exit /b 1
)

REM Only install packages if they are missing (fast start after first run)
python -c "import pyaudiowpatch, faster_whisper, numpy" >nul 2>&1
if errorlevel 1 (
    echo Installing required packages ^(first time only^)...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo Package install failed. Check your internet connection.
        pause
        exit /b 1
    )
)

start "" pythonw main.py
