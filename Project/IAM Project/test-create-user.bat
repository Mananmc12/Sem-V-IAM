@echo off
echo Creating test user...
curl -X POST http://localhost:4000/users -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"Password@123\",\"role\":\"student\"}"
echo.
echo Done!

