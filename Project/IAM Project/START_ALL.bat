@echo off
echo ========================================
echo   IAM Project - Start All Services
echo ========================================
echo.

echo [1/5] Starting Keycloak...
docker-compose up -d
if %errorlevel% neq 0 (
    echo ERROR: Docker not running or docker-compose not found
    echo Please start Docker Desktop and try again
    pause
    exit /b 1
)
echo Keycloak starting... (wait 60 seconds)
timeout /t 10 /nobreak >nul
echo.

echo [2/5] Checking Keycloak status...
docker-compose ps
echo.

echo [3/5] Starting Provisioning Service...
start "Provisioning Service" cmd /k "cd provisioning-service && if not exist node_modules (npm install) && npm start"
timeout /t 3 /nobreak >nul
echo.

echo [4/5] Starting Admin Portal...
start "Admin Portal" cmd /k "cd admin-portal && if not exist node_modules (npm install) && set PORT=3000 && npm start"
timeout /t 3 /nobreak >nul
echo.

echo [5/5] Starting Student Portal...
start "Student Portal" cmd /k "cd student-portal && if not exist node_modules (npm install) && set PORT=3001 && npm start"
timeout /t 3 /nobreak >nul
echo.

echo [6/6] Starting Teacher Portal...
start "Teacher Portal" cmd /k "cd teacher-portal && if not exist node_modules (npm install) && set PORT=3002 && npm start"
echo.

echo ========================================
echo   All services starting!
echo ========================================
echo.
echo IMPORTANT: Before using the portals:
echo   1. Configure Keycloak (see SETUP_COMPLETE.md)
echo   2. Create .env file in provisioning-service/
echo   3. Wait for Keycloak to fully start (60 seconds)
echo.
echo Services will open in separate windows.
echo Press any key to continue...
pause >nul

