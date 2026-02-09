@echo off
echo Testing Provisioning Service...
echo.
echo 1. Testing Health Endpoint...
curl http://localhost:4000/health
echo.
echo.
echo 2. Testing Create User...
curl -X POST http://localhost:4000/users -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"Password@123\",\"role\":\"student\"}"
echo.
echo.
echo 3. Testing List Users...
curl http://localhost:4000/users
echo.
echo.
echo Test completed!

