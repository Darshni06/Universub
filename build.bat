@echo off
REM ============================================================
REM  Builds the standalone Windows app (no Python needed by users)
REM  Output: release\UniverSub-Windows.zip  +  SHA256 checksum
REM  Run this on Windows with Python 3.10 - 3.12 installed.
REM ============================================================
setlocal
cd /d "%~dp0"

echo [1/5] Creating clean build environment...
if exist .venv rmdir /s /q .venv
python -m venv .venv || goto :fail
call .venv\Scripts\activate.bat

echo [2/5] Installing dependencies...
python -m pip install --upgrade pip >nul
pip install -r requirements.txt pyinstaller || goto :fail

echo [3/5] Building app with PyInstaller (takes a few minutes)...
if exist build rmdir /s /q build
if exist dist rmdir /s /q dist
pyinstaller --noconfirm --clean --onedir --windowed --name UniverSub ^
  --collect-all faster_whisper ^
  --collect-all ctranslate2 ^
  --collect-all onnxruntime ^
  --collect-all av ^
  --collect-all tokenizers ^
  --collect-all huggingface_hub ^
  --collect-all pyaudiowpatch ^
  main.py || goto :fail

echo [4/5] Packaging...
copy /y README.txt dist\UniverSub\README.txt >nul
if not exist release mkdir release
if exist release\UniverSub-Windows.zip del release\UniverSub-Windows.zip
powershell -NoProfile -Command "Compress-Archive -Path 'dist\UniverSub' -DestinationPath 'release\UniverSub-Windows.zip'" || goto :fail

echo [5/5] Creating checksum...
powershell -NoProfile -Command "(Get-FileHash 'release\UniverSub-Windows.zip' -Algorithm SHA256).Hash | Out-File -Encoding ascii 'release\UniverSub-Windows.zip.sha256'"

echo.
echo ============================================================
echo  DONE. Upload this file to your GitHub Release:
echo    release\UniverSub-Windows.zip
echo  SHA-256 is in release\UniverSub-Windows.zip.sha256
echo ============================================================
pause
exit /b 0

:fail
echo.
echo BUILD FAILED. Scroll up to see the error.
pause
exit /b 1
