# Troubleshooting Guide

## Common Issues and Solutions

### 1. Keycloak Connection Failed (ECONNREFUSED)

**Error:**

```
Keycloak auth failed TypeError: fetch failed
Error: connect ECONNREFUSED 127.0.0.1:8180
```

**Solutions:**

#### Check if Keycloak is Running

```bash
docker-compose ps
```

If Keycloak is not running:

```bash
docker-compose up -d
```

Wait 30-60 seconds for Keycloak to fully start, then verify:

- Open http://localhost:8080 in your browser
- You should see the Keycloak welcome page

#### Check .env File Configuration

Open `provisioning-service/.env` and verify:

```env
KEYCLOAK_BASE_URL=http://localhost:8080
KEYCLOAK_REALM=college-iam
KC_CLIENT_ID=provisioning-service
KC_CLIENT_SECRET=<YOUR_ACTUAL_SECRET_HERE>
```

**Important:**

- Port must be **8080** (not 8180 or any other port)
- URL should be `http://localhost:8080` (not `https://`)
- Client secret must be the actual secret from Keycloak (not `<<PASTE_CLIENT_SECRET_FROM_KEYCLOAK>>`)

#### Get Client Secret from Keycloak

1. Open Keycloak Admin Console: http://localhost:8080
2. Login: `admin` / `admin`
3. Select realm: `college-iam`
4. Go to **Clients** → `provisioning-service`
5. Click **Credentials** tab
6. Copy the **Client secret** value
7. Paste it in `provisioning-service/.env` file

#### Verify Service Account Roles

1. In Keycloak Admin Console
2. Go to **Clients** → `provisioning-service`
3. Click **Service account roles** tab
4. Click **Assign role**
5. Filter by clients → select `realm-management`
6. Assign these roles:
   - `manage-users`
   - `view-users`
   - `query-users`

### 2. Check Service Health

After starting the provisioning service, check its health:

```bash
curl http://localhost:4000/health
```

Expected response when connected:

```json
{
  "status": "ok",
  "keycloak": "connected",
  "message": "Service is ready"
}
```

If you see "disconnected", check the server logs for detailed error messages.

### 3. Port Already in Use

**Error:** `EADDRINUSE: address already in use :::4000`

**Solution:**

- Find and stop the process using port 4000
- Or change the port in `.env`: `PORT=4001`

### 4. Realm Not Found

**Error:** `Realm does not exist`

**Solution:**

1. Make sure you created the realm `college-iam` in Keycloak
2. Verify the realm name in `.env` matches exactly (case-sensitive)

### 5. Client Secret Invalid

**Error:** `Invalid client credentials`

**Solution:**

1. Regenerate the client secret in Keycloak:
   - Go to **Clients** → `provisioning-service` → **Credentials**
   - Click **Regenerate secret**
   - Copy the new secret to `.env` file
2. Restart the provisioning service

### 6. Service Account Permissions

**Error:** `Forbidden` or `Insufficient permissions`

**Solution:**

1. Go to **Clients** → `provisioning-service` → **Service account roles**
2. Ensure these roles are assigned:
   - `realm-management` → `manage-users`
   - `realm-management` → `view-users`
   - `realm-management` → `query-users`

### 7. Keycloak Takes Time to Start

Keycloak can take 30-60 seconds to fully start. The provisioning service now includes:

- Automatic retry logic (5 attempts)
- 3-second delay between retries
- Better error messages

If you see retry messages, wait for them to complete.

### 8. Windows-Specific Issues

#### Port Check

```powershell
netstat -ano | findstr :8080
```

#### Docker Status

```powershell
docker ps
```

#### Restart Keycloak

```powershell
docker-compose down
docker-compose up -d
```

## Quick Diagnostic Commands

### Check Keycloak Status

```bash
curl http://localhost:8080/health
```

### Check Provisioning Service

```bash
curl http://localhost:4000/health
```

### View Keycloak Logs

```bash
docker-compose logs keycloak
```

### View Recent Keycloak Logs

```bash
docker-compose logs --tail=50 keycloak
```

## Step-by-Step Recovery

If nothing works, follow these steps:

1. **Stop everything:**

   ```bash
   docker-compose down
   # Stop provisioning service (Ctrl+C)
   ```

2. **Verify .env file:**

   - Check `provisioning-service/.env` exists
   - Verify all values are correct
   - Make sure client secret is not placeholder text

3. **Start Keycloak:**

   ```bash
   docker-compose up -d
   ```

   Wait 60 seconds

4. **Verify Keycloak:**

   - Open http://localhost:8080
   - Login with admin/admin
   - Verify realm `college-iam` exists

5. **Start Provisioning Service:**

   ```bash
   cd provisioning-service
   npm start
   ```

6. **Check Health:**
   ```bash
   curl http://localhost:4000/health
   ```

## Still Having Issues?

1. Check the provisioning service console output - it now shows detailed error messages
2. Verify Docker is running: `docker ps`
3. Check firewall/antivirus isn't blocking ports 8080 or 4000
4. Try restarting Docker Desktop (Windows/Mac)
