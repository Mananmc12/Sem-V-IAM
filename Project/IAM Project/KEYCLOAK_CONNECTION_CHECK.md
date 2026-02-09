# Keycloak Connection Check - Step by Step

## Current Issue
Keycloak initialization is timing out after 10 seconds. Let's diagnose the problem.

## Step 1: Verify Keycloak is Running

### Check Docker Container
```bash
docker-compose ps
```

**Expected output:**
```
NAME                STATUS          PORTS
keycloak            Up              0.0.0.0:8080->8080/tcp
```

**If not running:**
```bash
docker-compose up -d
```

Wait 30-60 seconds for Keycloak to start.

### Check Keycloak in Browser
Open: http://localhost:8080

**You should see:**
- Keycloak welcome page
- "Administration Console" link

**If you see an error:**
- Keycloak is not running or not accessible
- Check Docker logs: `docker-compose logs keycloak`

## Step 2: Verify Realm Exists

1. Go to http://localhost:8080
2. Click **Administration Console**
3. Login: `admin` / `admin`
4. Check the **realm dropdown** (top left, next to "Keycloak")
5. Look for `college-iam`

**If realm doesn't exist:**
1. Click "Create Realm" (top left)
2. Name: `college-iam`
3. Click "Create"

## Step 3: Verify Client Configuration

1. In Keycloak, make sure `college-iam` realm is selected
2. Go to **Clients** (left sidebar)
3. Look for `student-portal` client

**If client doesn't exist:**
1. Click **Create client**
2. Client ID: `student-portal`
3. Click **Next**
4. Client authentication: **OFF** (Public)
5. Click **Save**
6. Go to **Settings** tab
7. Add:
   - Valid redirect URIs: `http://localhost:3001/*`
   - Web origins: `http://localhost:3001`
8. Click **Save**

## Step 4: Check Browser Console

Open browser console (F12) and look for:

**Network errors:**
- `Failed to fetch` - Keycloak not accessible
- `CORS error` - Web origins not configured
- `404 Not Found` - Realm or client doesn't exist

**Keycloak errors:**
- `Invalid client` - Client ID mismatch
- `Invalid redirect_uri` - Redirect URI not configured

## Step 5: Test Keycloak Directly

### Test Realm Endpoint
Open in browser: http://localhost:8080/realms/college-iam

**Expected:** JSON response with realm information

**If 404:** Realm doesn't exist

### Test Client Endpoint
Open in browser: http://localhost:8080/realms/college-iam/protocol/openid-connect/auth?client_id=student-portal&redirect_uri=http://localhost:3001&response_type=code

**Expected:** Keycloak login page or redirect

**If error:** Client configuration issue

## Step 6: Check Port Configuration

Verify the portal is running on the correct port:

**Student Portal:** Should be on port 3001
- Check URL in browser: `http://localhost:3001`
- Check terminal output when starting

**If wrong port:**
- Restart with: `start-student-portal.bat`
- Verify `PORT=3001` is set

## Step 7: Common Issues and Fixes

### Issue: Keycloak Container Not Running
**Fix:**
```bash
docker-compose up -d
docker-compose logs keycloak
```

### Issue: Keycloak Taking Too Long to Start
**Fix:**
- Wait 60-90 seconds after `docker-compose up -d`
- Check logs: `docker-compose logs keycloak | tail -50`
- Look for "Listening on" message

### Issue: Realm Doesn't Exist
**Fix:**
- Create realm `college-iam` in Keycloak admin console
- Make sure it's selected (top left dropdown)

### Issue: Client Doesn't Exist
**Fix:**
- Create client `student-portal` in Keycloak
- Configure redirect URIs: `http://localhost:3001/*`
- Configure web origins: `http://localhost:3001`

### Issue: Wrong Redirect URI
**Fix:**
- In Keycloak client settings, add:
  - `http://localhost:3001/*`
  - `http://localhost:3001`
- Save settings

### Issue: CORS Error
**Fix:**
- In Keycloak client settings, add Web origins:
  - `http://localhost:3001`
- Save settings

## Quick Diagnostic Commands

```bash
# Check if Keycloak is running
docker-compose ps

# Check Keycloak logs
docker-compose logs keycloak | tail -20

# Restart Keycloak
docker-compose restart

# Check if port 8080 is accessible
curl http://localhost:8080

# Test realm endpoint
curl http://localhost:8080/realms/college-iam
```

## Still Not Working?

1. **Check Docker Desktop is running** (Windows/Mac)
2. **Check firewall** isn't blocking port 8080
3. **Try restarting Docker:**
   ```bash
   docker-compose down
   docker-compose up -d
   ```
4. **Check browser console** (F12) for specific errors
5. **Try incognito/private mode** to rule out cache issues

## Expected Behavior

Once everything is configured correctly:
1. Portal loads (no timeout)
2. Shows "Login with Keycloak" button
3. Clicking login redirects to Keycloak
4. After login, redirects back to portal

If you're still seeing the timeout, follow the steps above to identify which step is failing.

