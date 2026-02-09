@echo off
echo Stopping all services...
echo.

echo Stopping Keycloak...
docker-compose down
echo.

echo Stopping Node.js services...
taskkill /FI "WINDOWTITLE eq Provisioning Service*" /T /F 2>nul
taskkill /FI "WINDOWTITLE eq Admin Portal*" /T /F 2>nul
taskkill /FI "WINDOWTITLE eq Student Portal*" /T /F 2>nul
taskkill /FI "WINDOWTITLE eq Teacher Portal*" /T /F 2>nul

echo.
echo All services stopped!
pause

