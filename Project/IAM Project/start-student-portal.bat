@echo off
echo Starting Student Portal...
cd student-portal
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)
echo Starting on port 3001...
set PORT=3001
call npm start

