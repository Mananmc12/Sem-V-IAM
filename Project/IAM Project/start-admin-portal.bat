@echo off
echo Starting Admin Portal...
cd admin-portal
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)
echo Starting on port 3000...
set PORT=3000
call npm start

