@echo off
echo Starting Provisioning Service...
cd provisioning-service
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)
echo Starting server...
call npm start

