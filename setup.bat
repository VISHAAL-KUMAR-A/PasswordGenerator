@echo off
echo ==========================================
echo Password Manager - Setup Script
echo ==========================================
echo.

echo [1/4] Installing Backend dependencies...
cd Backend
call npm install
if %errorlevel% neq 0 (
    echo Failed to install backend dependencies
    pause
    exit /b %errorlevel%
)

echo.
echo [2/4] Installing Frontend dependencies...
cd ..\Frontend
call npm install
if %errorlevel% neq 0 (
    echo Failed to install frontend dependencies
    pause
    exit /b %errorlevel%
)

echo.
echo ==========================================
echo Installation Complete!
echo ==========================================
echo.
echo To start the application:
echo.
echo 1. Backend: cd Backend ^&^& npm run dev
echo 2. Frontend: cd Frontend ^&^& npm run dev
echo.
echo Backend will run on: http://localhost:5000
echo Frontend will run on: http://localhost:3000
echo.
pause

