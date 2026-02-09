# Quick Start Guide

## Prerequisites Check

- [ ] Docker Desktop is running
- [ ] Node.js (v16+) is installed (`node --version`)
- [ ] npm is installed (`npm --version`)

## Step-by-Step Setup

### 1. Start Keycloak

```bash
docker-compose up -d
```

Wait 30-60 seconds, then verify: http://localhost:8080

**Login**: `admin` / `admin`

### 2. Configure Keycloak (5 minutes)

Follow the detailed steps in `README.md` section "Step 2: Configure Keycloak"

**Quick summary:**

- Create realm: `college-iam`
- Create roles: `admin`, `student`, `teacher`
- Create 4 clients (admin-portal, student-portal, teacher-portal, provisioning-service)
- Copy client secret from `provisioning-service` client

### 3. Setup Provisioning Service

```bash
cd provisioning-service
npm install
```

Create `.env` file:

```
KEYCLOAK_BASE_URL=http://localhost:8080
KEYCLOAK_REALM=college-iam
KC_CLIENT_ID=provisioning-service
KC_CLIENT_SECRET=<YOUR_CLIENT_SECRET_HERE>
PORT=4000
```

Start service:

```bash
npm start
```

Or use: `start-provisioning-service.bat` (Windows)

### 4. Setup React Apps

**Terminal 1 - Admin Portal:**

```bash
cd admin-portal
npm install
npm start
```

Or: `start-admin-portal.bat` (Windows)

**Terminal 2 - Student Portal:**

```bash
cd student-portal
npm install
set PORT=3001 && npm start
```

Or: `start-student-portal.bat` (Windows)

**Terminal 3 - Teacher Portal:**

```bash
cd teacher-portal
npm install
set PORT=3002 && npm start
```

Or: `start-teacher-portal.bat` (Windows)

## Test the System

1. **Create a user:**

   - Go to http://localhost:3000 (Admin Portal)
   - Create user: `testuser` / `test@example.com` / `Password@123` / Role: `student`

2. **Login to Student Portal:**

   - Go to http://localhost:3001
   - Click "Login with Keycloak"
   - Use: `testuser` / `Password@123`

3. **Test SSO:**

   - Open http://localhost:3002 (Teacher Portal) in the same browser
   - You should be automatically logged in (SSO)

4. **Disable user:**
   - Go back to Admin Portal
   - Click "Disable" on the user
   - Try logging in again - it should fail

## Common Issues

**Keycloak not starting?**

- Check Docker is running: `docker ps`
- Check logs: `docker-compose logs keycloak`

**Provisioning service fails?**

- Check `.env` file exists and has correct client secret
- Verify Keycloak is running on port 8080

**React app won't start?**

- Check if port is already in use
- Try: `set PORT=XXXX && npm start` (Windows) or `PORT=XXXX npm start` (Mac/Linux)

**Login redirect loop?**

- Check redirect URIs in Keycloak clients match exactly
- Check client ID in `src/keycloak.js` matches Keycloak client ID

## Port Reference

- Keycloak: 8080
- Provisioning Service: 4000
- Admin Portal: 3000
- Student Portal: 3001
- Teacher Portal: 3002
