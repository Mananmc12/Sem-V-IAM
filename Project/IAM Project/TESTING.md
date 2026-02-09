# Testing the Provisioning Service

## Where to Execute Test Commands

You can test the provisioning service from **any terminal/command prompt** on your computer. The service runs on `http://localhost:4000`, so as long as the service is running, you can test it from anywhere.

## Prerequisites

1. **Provisioning service must be running**

   ```bash
   cd provisioning-service
   npm start
   ```

   Or use: `start-provisioning-service.bat`

2. **Keycloak must be running and configured**
   - Keycloak should be accessible at http://localhost:8080
   - Realm `college-iam` should exist
   - Client `provisioning-service` should be configured

## Test Methods

### Method 1: Using Test Scripts (Easiest)

#### Windows Command Prompt (.bat)

```bash
test-service.bat
```

#### Windows PowerShell (.ps1)

```powershell
.\test-service.ps1
```

### Method 2: Using curl (Command Line)

#### Windows PowerShell

```powershell
# Health check
curl http://localhost:4000/health

# Create user
curl -X POST http://localhost:4000/users `
  -H "Content-Type: application/json" `
  -d '{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"Password@123\",\"role\":\"student\"}'

# List users
curl http://localhost:4000/users
```

#### Windows Command Prompt (CMD)

```cmd
curl http://localhost:4000/health

curl -X POST http://localhost:4000/users ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"Password@123\",\"role\":\"student\"}"

curl http://localhost:4000/users
```

#### Linux/Mac Terminal

```bash
# Health check
curl http://localhost:4000/health

# Create user
curl -X POST http://localhost:4000/users \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"Password@123","role":"student"}'

# List users
curl http://localhost:4000/users
```

### Method 3: Using PowerShell Invoke-RestMethod

Open PowerShell and run:

```powershell
# Health check
Invoke-RestMethod -Uri "http://localhost:4000/health" -Method Get

# Create user
$userData = @{
    username = "testuser"
    email = "test@example.com"
    password = "Password@123"
    role = "student"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4000/users" -Method Post -Body $userData -ContentType "application/json"

# List users
Invoke-RestMethod -Uri "http://localhost:4000/users" -Method Get
```

### Method 4: Using Browser

You can test GET endpoints in your browser:

- Health check: http://localhost:4000/health
- List users: http://localhost:4000/users

For POST requests, use:

- Browser extensions (like REST Client)
- Postman
- curl commands

### Method 5: Using Postman

1. Open Postman
2. Create a new request
3. Set method to `POST`
4. URL: `http://localhost:4000/users`
5. Headers: `Content-Type: application/json`
6. Body (raw JSON):

```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "Password@123",
  "role": "student"
}
```

## Expected Responses

### Health Check (GET /health)

```json
{
  "status": "ok",
  "keycloak": "connected",
  "message": "Service is ready"
}
```

### Create User (POST /users)

```json
{
  "ok": true,
  "id": "user-uuid-here"
}
```

### List Users (GET /users)

```json
[
  {
    "id": "user-uuid",
    "username": "testuser",
    "email": "test@example.com",
    "enabled": true
  }
]
```

## Common Issues

### "Connection refused" or "ECONNREFUSED"

- **Solution**: Make sure the provisioning service is running
- Check: `npm start` in `provisioning-service` directory

### "Keycloak connection not established"

- **Solution**: Wait for the service to connect to Keycloak (it retries automatically)
- Check the service logs for connection status

### "Invalid client credentials"

- **Solution**: Verify the client secret in `.env` file is correct
- Get the secret from Keycloak: Clients → provisioning-service → Credentials

### curl not found (Windows)

- **Solution**:
  - Windows 10/11: curl is built-in, use PowerShell or CMD
  - Or download curl from: https://curl.se/windows/
  - Or use PowerShell's `Invoke-RestMethod` instead

## Quick Test Checklist

- [ ] Keycloak is running (http://localhost:8080)
- [ ] Provisioning service is running (check console output)
- [ ] Health endpoint returns "connected" status
- [ ] Can create a user successfully
- [ ] Can list users and see the created user

## Testing from Different Locations

You can test from:

- ✅ Same computer (localhost)
- ✅ Same network (use your computer's IP instead of localhost)
- ✅ Any terminal/command prompt
- ✅ Browser (for GET requests)
- ✅ Postman/API clients

The service listens on `localhost:4000`, so you must be on the same machine or use the machine's IP address if testing from another device.
