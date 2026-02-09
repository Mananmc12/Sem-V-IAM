# Admin Portal 500 Error Troubleshooting

## Error: "Failed to fetch users: Request failed with status code 500"

This error occurs when the provisioning service cannot fetch users from Keycloak. Here's how to fix it:

## Step 1: Check Provisioning Service Status

First, verify the provisioning service is running and connected:

1. **Check health endpoint:**

   ```
   http://localhost:4000/health
   ```

   Expected response:

   ```json
   {
     "status": "ok",
     "keycloak": "connected",
     "message": "Service is ready"
   }
   ```

2. **If status shows "disconnected":**
   - Check the provisioning service console logs
   - Look for Keycloak connection errors
   - Verify Keycloak is running: `docker-compose ps`

## Step 2: Verify Keycloak Configuration

### Check Service Account Permissions

1. Open Keycloak Admin Console: http://localhost:8080
2. Login: `admin` / `admin`
3. Select realm: `college-iam`
4. Go to **Clients** → `provisioning-service`
5. Click **Service account roles** tab
6. Verify these roles are assigned:
   - `realm-management` → `manage-users`
   - `realm-management` → `view-users`
   - `realm-management` → `query-users`

### If roles are missing:

1. Click **Assign role**
2. Filter by clients → select `realm-management`
3. Assign the three roles listed above
4. Click **Assign**
5. Restart the provisioning service

## Step 3: Check Client Secret

1. In Keycloak: **Clients** → `provisioning-service` → **Credentials** tab
2. Copy the **Client Secret**
3. Verify it's in `provisioning-service/.env`:
   ```
   KC_CLIENT_SECRET=your-actual-secret-here
   ```
4. Make sure there are no extra spaces or quotes
5. Restart the provisioning service

## Step 4: Check Provisioning Service Logs

Look at the provisioning service console output for errors:

**Common errors:**

1. **"Keycloak auth failed"**

   - Solution: Check client secret and service account roles

2. **"Forbidden" or "Insufficient permissions"**

   - Solution: Assign service account roles (Step 2)

3. **"ECONNREFUSED"**
   - Solution: Make sure Keycloak is running: `docker-compose up -d`

## Step 5: Test API Directly

Test the API endpoint directly to see the exact error:

**Using browser:**

```
http://localhost:4000/users
```

**Using curl:**

```cmd
curl http://localhost:4000/users
```

**Using PowerShell:**

```powershell
Invoke-RestMethod -Uri "http://localhost:4000/users" -Method Get
```

Check the response - it should show the exact error message.

## Step 6: Restart Services

If nothing else works, restart everything:

1. **Stop provisioning service** (Ctrl+C)
2. **Restart Keycloak:**
   ```bash
   docker-compose restart
   ```
3. **Wait 30 seconds** for Keycloak to start
4. **Restart provisioning service:**
   ```bash
   cd provisioning-service
   npm start
   ```
5. **Wait for "✅ Successfully authenticated with Keycloak!" message**
6. **Refresh admin portal** in browser

## Common Issues and Solutions

### Issue: "Keycloak connection not established"

**Solution:** Wait for the service to connect (it retries automatically), or check Keycloak is running.

### Issue: "Forbidden" error

**Solution:** Service account doesn't have permissions. Follow Step 2 to assign roles.

### Issue: "Invalid client credentials"

**Solution:** Client secret is wrong. Regenerate in Keycloak and update `.env` file.

### Issue: Empty users array

**Solution:** This is normal if no users exist yet. Try creating a user first.

## Quick Diagnostic Commands

```bash
# Check Keycloak is running
docker-compose ps

# Check provisioning service health
curl http://localhost:4000/health

# Test users endpoint
curl http://localhost:4000/users

# View Keycloak logs
docker-compose logs keycloak
```

## Still Not Working?

1. Check browser console (F12) for detailed error messages
2. Check provisioning service console for Keycloak errors
3. Verify all prerequisites from README.md are met
4. Make sure you're using the correct realm name: `college-iam`
