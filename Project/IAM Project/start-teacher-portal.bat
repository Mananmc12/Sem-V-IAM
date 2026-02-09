@echo off
echo Starting Teacher Portal...
cd teacher-portal
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)
echo Starting on port 3002...
set PORT=3002
call npm start

