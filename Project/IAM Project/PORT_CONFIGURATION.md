# Port Configuration Guide

## Port Assignments

All services are configured to use specific ports:

| Service              | Port | Configuration                                 |
| -------------------- | ---- | --------------------------------------------- |
| Keycloak             | 8080 | `docker-compose.yml`                          |
| Provisioning Service | 4000 | `.env` file in `provisioning-service/`        |
| Admin Portal         | 3000 | `start-admin-portal.bat` (sets `PORT=3000`)   |
| Student Portal       | 3001 | `start-student-portal.bat` (sets `PORT=3001`) |
| Teacher Portal       | 3002 | `start-teacher-portal.bat` (sets `PORT=3002`) |

## How Ports Are Set

### Windows Batch Files

All batch files explicitly set the `PORT` environment variable:

**Admin Portal (`start-admin-portal.bat`):**

```batch
set PORT=3000
call npm start
```

**Student Portal (`start-student-portal.bat`):**

```batch
set PORT=3001
call npm start
```

**Teacher Portal (`start-teacher-portal.bat`):**

```batch
set PORT=3002
call npm start
```

### Manual Start (Command Line)

If starting manually, set the port before running `npm start`:

**Windows (CMD):**

```cmd
set PORT=3000 && npm start
```

**Windows (PowerShell):**

```powershell
$env:PORT=3000; npm start
```

**Linux/Mac:**

```bash
PORT=3000 npm start
```

## Keycloak Client Configuration

Make sure Keycloak clients have the correct redirect URIs:

### Admin Portal Client

- **Client ID:** `admin-portal`
- **Valid redirect URIs:** `http://localhost:3000/*`
- **Web origins:** `http://localhost:3000`

### Student Portal Client

- **Client ID:** `student-portal`
- **Valid redirect URIs:** `http://localhost:3001/*`
- **Web origins:** `http://localhost:3001`

### Teacher Portal Client

- **Client ID:** `teacher-portal`
- **Valid redirect URIs:** `http://localhost:3002/*`
- **Web origins:** `http://localhost:3002`

## Troubleshooting Port Issues

### Port Already in Use

If you get an error that a port is already in use:

**Windows:**

```powershell
# Check what's using the port
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

**Linux/Mac:**

```bash
# Check what's using the port
lsof -i :3000

# Kill the process
kill -9 <PID>
```

### Change Ports

If you need to use different ports:

1. **Update batch files** to set new PORT values
2. **Update Keycloak client settings** with new redirect URIs
3. **Update any hardcoded URLs** in the code

### Verify Ports Are Correct

After starting services, verify they're on the correct ports:

**Check in browser:**

- Admin Portal: http://localhost:3000
- Student Portal: http://localhost:3001
- Teacher Portal: http://localhost:3002
- Provisioning Service: http://localhost:4000
- Keycloak: http://localhost:8080

**Check in terminal:**

```powershell
netstat -ano | findstr ":3000 :3001 :3002 :4000 :8080"
```

## Quick Reference

### Start All Services

1. **Keycloak:**

   ```bash
   docker-compose up -d
   ```

2. **Provisioning Service:**

   ```bash
   start-provisioning-service.bat
   ```

3. **Admin Portal:**

   ```bash
   start-admin-portal.bat
   ```

   Opens on: http://localhost:3000

4. **Student Portal:**

   ```bash
   start-student-portal.bat
   ```

   Opens on: http://localhost:3001

5. **Teacher Portal:**
   ```bash
   start-teacher-portal.bat
   ```
   Opens on: http://localhost:3002

## Notes

- Create React App uses the `PORT` environment variable
- If `PORT` is not set, it defaults to 3000
- Setting `PORT` explicitly ensures consistent port usage
- All batch files now explicitly set the port for reliability
