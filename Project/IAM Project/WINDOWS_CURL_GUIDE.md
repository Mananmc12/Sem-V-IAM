# Windows curl Command Guide

## The Problem

Windows Command Prompt (CMD) handles quotes and line continuation differently than Linux/Mac terminals. This causes JSON parsing errors when using curl.

## Solutions

### ✅ Solution 1: Use the Test Script (Easiest)

Just run the test script I created:

```cmd
test-service.bat
```

Or for just creating a user:

```cmd
test-create-user.bat
```

### ✅ Solution 2: Single Line Command (CMD)

**Don't use backslashes `\` for line continuation in CMD!**

Instead, put everything on one line:

```cmd
curl -X POST http://localhost:4000/users -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"Password@123\",\"role\":\"student\"}"
```

**Important:** Use double quotes `"` for the JSON, and escape inner quotes with `\"`.

### ✅ Solution 3: Use PowerShell (Recommended)

PowerShell handles JSON better. Open PowerShell and run:

```powershell
# Single line
curl -X POST http://localhost:4000/users -H "Content-Type: application/json" -d '{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"Password@123\",\"role\":\"student\"}'

# Or use Invoke-RestMethod (better for PowerShell)
$userData = @{
    username = "testuser"
    email = "test@example.com"
    password = "Password@123"
    role = "student"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4000/users" -Method Post -Body $userData -ContentType "application/json"
```

### ✅ Solution 4: Use the PowerShell Test Script

```powershell
.\test-service.ps1
```

This handles all the JSON formatting correctly.

## Correct Windows CMD Syntax

### Health Check

```cmd
curl http://localhost:4000/health
```

### Create User (Single Line)

```cmd
curl -X POST http://localhost:4000/users -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"Password@123\",\"role\":\"student\"}"
```

### List Users

```cmd
curl http://localhost:4000/users
```

## Common Mistakes

### ❌ Wrong: Using backslash for line continuation

```cmd
curl -X POST http://localhost:4000/users \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser"}'
```

**Problem:** Backslash `\` doesn't work in CMD. Use `^` if you need line continuation, but it's better to use one line.

### ❌ Wrong: Using single quotes for JSON

```cmd
curl -X POST http://localhost:4000/users -d '{"username":"testuser"}'
```

**Problem:** CMD doesn't handle single quotes the same way. Use double quotes and escape inner quotes.

### ✅ Correct: Single line with escaped quotes

```cmd
curl -X POST http://localhost:4000/users -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"Password@123\",\"role\":\"student\"}"
```

## Alternative: Use a JSON File

Create a file `user.json`:

```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "Password@123",
  "role": "student"
}
```

Then use:

```cmd
curl -X POST http://localhost:4000/users -H "Content-Type: application/json" -d @user.json
```

## Quick Reference

| Task         | Windows CMD                         | PowerShell                             |
| ------------ | ----------------------------------- | -------------------------------------- |
| Health check | `curl http://localhost:4000/health` | `curl http://localhost:4000/health`    |
| Create user  | Single line with escaped quotes     | Use `Invoke-RestMethod` or test script |
| List users   | `curl http://localhost:4000/users`  | `curl http://localhost:4000/users`     |

## Best Practice

**Use the test scripts I created:**

- `test-service.bat` - Full test suite (CMD)
- `test-service.ps1` - Full test suite (PowerShell)
- `test-create-user.bat` - Just create a user (CMD)

These handle all the Windows-specific syntax issues for you!
