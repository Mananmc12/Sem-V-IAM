# Portal Loading Issues - Troubleshooting

## Problem: Portals Stuck on "Loading..." Screen

If the student or teacher portals are stuck on the loading screen, follow these steps:

## Quick Checks

### 1. Verify Keycloak is Running
```bash
docker-compose ps
```

Keycloak should be running. If not:
```bash
docker-compose up -d
```

Wait 30-60 seconds for Keycloak to start, then verify:
- Open http://localhost:8080 in your browser
- You should see the Keycloak welcome page

### 2. Check Keycloak Configuration

#### Verify Realm Exists
1. Go to http://localhost:8080
2. Login: `admin` / `admin`
3. Check if realm `college-iam` exists in the realm dropdown (top left)

#### Verify Clients Exist
1. In Keycloak, select realm: `college-iam`
2. Go to **Clients**
3. Verify these clients exist:
   - `student-portal`
   - `teacher-portal`

#### Check Client Configuration

For each client (`student-portal` and `teacher-portal`):

1. **Access Settings:**
   - Access type: **Public** (not Confidential)
   - Valid redirect URIs: 
     - Student: `http://localhost:3001/*`
     - Teacher: `http://localhost:3002/*`
   - Web origins: 
     - Student: `http://localhost:3001`
     - Teacher: `http://localhost:3002`

2. **Save** the settings

### 3. Check Browser Console

Open browser console (F12) and look for errors:

**Common errors:**
- `Failed to load http://localhost:8080/...` - Keycloak not running
- `CORS error` - Web origins not configured correctly
- `Invalid client` - Client ID doesn't match

### 4. Verify Ports

**Student Portal:** Should run on port 3001
**Teacher Portal:** Should run on port 3002

Check if ports are in use:
```powershell
netstat -ano | findstr :3001
netstat -ano | findstr :3002
```

If ports are in use, stop the processes or change the ports.

### 5. Restart Everything

1. **Stop all portals** (Ctrl+C in their terminals)
2. **Restart Keycloak:**
   ```bash
   docker-compose restart
   ```
3. **Wait 30 seconds** for Keycloak to fully start
4. **Start portals:**
   ```bash
   start-student-portal.bat
   start-teacher-portal.bat
   ```

## New Features Added

I've added the following improvements:

1. **Timeout Detection** - Portals now show an error after 10 seconds if Keycloak doesn't respond
2. **Error Messages** - Clear error messages showing what's wrong
3. **Retry Button** - Easy way to retry connection
4. **Better Initialization** - Improved Keycloak initialization options

## What You'll See Now

### If Keycloak is Working:
- Portal loads quickly
- Shows login button if not authenticated
- Shows content if already logged in

### If Keycloak is Not Working:
- After 10 seconds, shows error message
- Lists what to check
- Provides retry button

## Common Issues

### Issue: "Keycloak is not responding"
**Solution:** 
- Check Keycloak is running: `docker-compose ps`
- Verify http://localhost:8080 is accessible
- Restart Keycloak: `docker-compose restart`

### Issue: "Invalid client"
**Solution:**
- Verify client IDs match exactly: `student-portal` and `teacher-portal`
- Check clients exist in Keycloak
- Verify realm name is `college-iam`

### Issue: CORS errors in console
**Solution:**
- In Keycloak client settings, add Web origins:
  - Student: `http://localhost:3001`
  - Teacher: `http://localhost:3002`
- Save and refresh portal

### Issue: Redirect URI mismatch
**Solution:**
- In Keycloak client settings, add Valid redirect URIs:
  - Student: `http://localhost:3001/*`
  - Teacher: `http://localhost:3002/*`
- Save and try again

## Testing

1. **Test Keycloak directly:**
   ```
   http://localhost:8080
   ```

2. **Test Student Portal:**
   ```
   http://localhost:3001
   ```

3. **Test Teacher Portal:**
   ```
   http://localhost:3002
   ```

## Still Not Working?

1. Check browser console (F12) for detailed errors
2. Check Keycloak logs: `docker-compose logs keycloak`
3. Verify all prerequisites from README.md
4. Make sure you're using the correct realm: `college-iam`

