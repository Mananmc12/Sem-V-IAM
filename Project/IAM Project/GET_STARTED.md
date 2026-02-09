# 🚀 Get Started - IAM Project

## ⚡ Quick Start (3 Commands)

```bash
# 1. Start Keycloak
docker-compose up -d

# 2. Configure Keycloak (see below - one-time setup)

# 3. Start all services
START_ALL.bat
```

## 📋 One-Time Keycloak Configuration

After starting Keycloak, configure it:

1. **Open:** http://localhost:8080
2. **Login:** `admin` / `admin`
3. **Create Realm:** `college-iam`
4. **Create Roles:** `admin`, `student`, `teacher`
5. **Create Clients:**
   - `student-portal` (public, redirect: `http://localhost:3001/*`)
   - `teacher-portal` (public, redirect: `http://localhost:3002/*`)
   - `provisioning-service` (confidential, service account ON)
6. **Get Client Secret:** From `provisioning-service` → Credentials tab
7. **Create `.env` file** in `provisioning-service/`:
   ```
   KEYCLOAK_BASE_URL=http://localhost:8080
   KEYCLOAK_REALM=college-iam
   KC_CLIENT_ID=provisioning-service
   KC_CLIENT_SECRET=<YOUR_SECRET_HERE>
   PORT=4000
   ```
8. **Assign Service Account Roles:** `manage-users`, `view-users`, `query-users`

## ✅ All Fixed & Ready

### Errors Fixed:

- ✅ Source map warnings (harmless, documented)
- ✅ Event handler null/undefined errors
- ✅ Redirect URI configuration
- ✅ Port configuration (3000, 3001, 3002)
- ✅ Error handling improved
- ✅ Connection timeout handling
- ✅ Better error messages

### Files Created:

- ✅ All source code files
- ✅ Configuration files
- ✅ Batch scripts for easy startup
- ✅ Comprehensive documentation
- ✅ Troubleshooting guides

### Ready to Run:

- ✅ Provisioning Service (port 4000)
- ✅ Admin Portal (port 3000)
- ✅ Student Portal (port 3001)
- ✅ Teacher Portal (port 3002)

## 🎯 Next Steps

1. **Follow `SETUP_COMPLETE.md`** for detailed setup
2. **Or use `START_ALL.bat`** to start everything
3. **Configure Keycloak** (one-time setup)
4. **Create `.env` file** in `provisioning-service/`
5. **Test the system!**

## 📚 Documentation

- `SETUP_COMPLETE.md` - Complete setup guide
- `FINAL_CHECKLIST.md` - Step-by-step checklist
- `README.md` - Main documentation
- `TROUBLESHOOTING.md` - Common issues
- `KEYCLOAK_CONNECTION_CHECK.md` - Connection issues

## 🎉 Project is Runnable!

Everything is fixed and ready. Just follow the setup steps above!
