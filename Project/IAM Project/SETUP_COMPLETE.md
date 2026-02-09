# Complete Setup Guide - Make Project Runnable

## ✅ Pre-Flight Checklist

Before starting, ensure you have:

- [ ] Docker Desktop installed and running
- [ ] Node.js (v16+) installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Ports available: 8080, 4000, 3000, 3001, 3002

## 🚀 Quick Start (5 Steps)

### Step 1: Start Keycloak

```bash
docker-compose up -d
```

Wait 60 seconds for Keycloak to fully start.

### Step 2: Configure Keycloak (One-Time Setup)

1. **Open Keycloak:** http://localhost:8080
2. **Login:** `admin` / `admin`
3. **Create Realm:**

   - Click "Create Realm" (top left)
   - Name: `college-iam`
   - Click "Create"

4. **Create Roles:**

   - Go to **Realm roles**
   - Create: `admin`, `student`, `teacher`

5. **Create Clients:**

   **Student Portal:**

   - Clients → Create client
   - Client ID: `student-portal`
   - Client authentication: **OFF** (Public)
   - Valid redirect URIs: `http://localhost:3001/*`
   - Web origins: `http://localhost:3001`
   - Save

   **Teacher Portal:**

   - Clients → Create client
   - Client ID: `teacher-portal`
   - Client authentication: **OFF** (Public)
   - Valid redirect URIs: `http://localhost:3002/*`
   - Web origins: `http://localhost:3002`
   - Save

   **Provisioning Service:**

   - Clients → Create client
   - Client ID: `provisioning-service`
   - Client authentication: **ON** (Confidential)
   - Service accounts roles: **ON**
   - Save
   - Go to **Credentials** tab → Copy **Client Secret**

6. **Assign Service Account Roles:**
   - In `provisioning-service` client → **Service account roles**
   - Assign role → Filter by clients → `realm-management`
   - Assign: `manage-users`, `view-users`, `query-users`

### Step 3: Setup Provisioning Service

1. **Create .env file:**

   ```bash
   cd provisioning-service
   ```

   Create file `.env` with:

   ```
   KEYCLOAK_BASE_URL=http://localhost:8080
   KEYCLOAK_REALM=college-iam
   KC_CLIENT_ID=provisioning-service
   KC_CLIENT_SECRET=<PASTE_SECRET_FROM_KEYCLOAK>
   PORT=4000
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start service:**

   ```bash
   npm start
   ```

   Or use: `start-provisioning-service.bat`

   ✅ You should see: "✅ Successfully authenticated with Keycloak!"

### Step 4: Setup React Apps

**Terminal 1 - Admin Portal:**

```bash
cd admin-portal
npm install
npm start
```

Or: `start-admin-portal.bat` (opens on port 3000)

**Terminal 2 - Student Portal:**

```bash
cd student-portal
npm install
set PORT=3001 && npm start
```

Or: `start-student-portal.bat` (opens on port 3001)

**Terminal 3 - Teacher Portal:**

```bash
cd teacher-portal
npm install
set PORT=3002 && npm start
```

Or: `start-teacher-portal.bat` (opens on port 3002)

### Step 5: Test Everything

1. **Admin Portal:** http://localhost:3000

   - Create a test user with role "student"

2. **Student Portal:** http://localhost:3001

   - Click "Login with Keycloak"
   - Use the test user credentials

3. **Teacher Portal:** http://localhost:3002
   - Should auto-login (SSO) if same browser

## 📋 Verification Checklist

- [ ] Keycloak running: http://localhost:8080
- [ ] Realm `college-iam` exists
- [ ] All 3 clients created and configured
- [ ] Provisioning service connected (shows ✅ in console)
- [ ] Admin portal opens: http://localhost:3000
- [ ] Student portal opens: http://localhost:3001
- [ ] Teacher portal opens: http://localhost:3002
- [ ] Can create user in admin portal
- [ ] Can login to student portal
- [ ] SSO works (auto-login to teacher portal)

## 🔧 Troubleshooting

### Keycloak Not Starting

```bash
docker-compose logs keycloak
docker-compose restart
```

### Provisioning Service Fails

- Check `.env` file exists and has correct client secret
- Verify Keycloak is running
- Check service account roles are assigned

### Portals Stuck on Loading

- Check Keycloak is running
- Verify realm and clients exist
- Check redirect URIs match exactly
- See `KEYCLOAK_CONNECTION_CHECK.md`

### Port Already in Use

```powershell
# Find process using port
netstat -ano | findstr :3000

# Kill process (replace PID)
taskkill /PID <PID> /F
```

## 📁 Project Structure

```
IAM Project/
├── docker-compose.yml              # Keycloak
├── provisioning-service/           # Node.js API (port 4000)
│   ├── .env                        # ⚠️ CREATE THIS (see Step 3)
│   ├── index.js
│   └── package.json
├── admin-portal/                   # React app (port 3000)
│   └── src/
├── student-portal/                 # React app (port 3001)
│   └── src/
└── teacher-portal/                 # React app (port 3002)
    └── src/
```

## 🎯 All Services Running

When everything is working, you should have:

| Service              | Port | URL                   | Status       |
| -------------------- | ---- | --------------------- | ------------ |
| Keycloak             | 8080 | http://localhost:8080 | ✅ Running   |
| Provisioning Service | 4000 | http://localhost:4000 | ✅ Connected |
| Admin Portal         | 3000 | http://localhost:3000 | ✅ Running   |
| Student Portal       | 3001 | http://localhost:3001 | ✅ Running   |
| Teacher Portal       | 3002 | http://localhost:3002 | ✅ Running   |

## 🚨 Common Issues Fixed

✅ Source map warnings - Harmless, can be ignored
✅ Redirect URI errors - Fixed with proper Keycloak config
✅ Connection timeouts - Improved error handling
✅ Port conflicts - Explicitly set in batch files
✅ Event handler errors - Fixed null/undefined checks

## 📚 Documentation Files

- `README.md` - Main documentation
- `QUICK_START.md` - Quick reference
- `KEYCLOAK_CONNECTION_CHECK.md` - Connection troubleshooting
- `FIX_REDIRECT_URI.md` - Redirect URI fixes
- `TROUBLESHOOTING.md` - General troubleshooting
- `COMMON_WARNINGS.md` - About harmless warnings

## ✅ Project is Now Runnable!

Follow the 5 steps above and your IAM system will be fully operational!
