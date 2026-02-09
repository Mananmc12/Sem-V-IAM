# Final Checklist - Make Project Runnable

## ✅ Step-by-Step Setup

### 1. Prerequisites ✅

- [ ] Docker Desktop installed and running
- [ ] Node.js v16+ installed
- [ ] npm installed

### 2. Keycloak Setup ✅

**Start Keycloak:**

```bash
docker-compose up -d
```

Wait 60 seconds, then verify: http://localhost:8080

**Configure Keycloak:**

- [ ] Create realm: `college-iam`
- [ ] Create roles: `admin`, `student`, `teacher`
- [ ] Create client: `student-portal` (public, redirect: `http://localhost:3001/*`)
- [ ] Create client: `teacher-portal` (public, redirect: `http://localhost:3002/*`)
- [ ] Create client: `provisioning-service` (confidential, service account ON)
- [ ] Copy client secret from `provisioning-service` → Credentials tab
- [ ] Assign service account roles: `manage-users`, `view-users`, `query-users`

### 3. Provisioning Service ✅

**Create .env file:**

```bash
cd provisioning-service
```

Create `.env` file (copy from `.env.example`):

```
KEYCLOAK_BASE_URL=http://localhost:8080
KEYCLOAK_REALM=college-iam
KC_CLIENT_ID=provisioning-service
KC_CLIENT_SECRET=<YOUR_ACTUAL_SECRET_HERE>
PORT=4000
```

**Install & Start:**

```bash
npm install
npm start
```

✅ Should see: "✅ Successfully authenticated with Keycloak!"

### 4. React Apps ✅

**Admin Portal:**

```bash
cd admin-portal
npm install
npm start
```

Opens: http://localhost:3000

**Student Portal:**

```bash
cd student-portal
npm install
set PORT=3001 && npm start
```

Opens: http://localhost:3001

**Teacher Portal:**

```bash
cd teacher-portal
npm install
set PORT=3002 && npm start
```

Opens: http://localhost:3002

## 🚀 Quick Start Scripts

**Start Everything:**

```bash
START_ALL.bat
```

**Stop Everything:**

```bash
STOP_ALL.bat
```

## ✅ Verification

After setup, verify:

1. **Keycloak:** http://localhost:8080 ✅
2. **Provisioning Service:** http://localhost:4000/health ✅
3. **Admin Portal:** http://localhost:3000 ✅
4. **Student Portal:** http://localhost:3001 ✅
5. **Teacher Portal:** http://localhost:3002 ✅

## 🎯 Test Flow

1. Create user in Admin Portal (http://localhost:3000)
2. Login to Student Portal (http://localhost:3001)
3. Test SSO - open Teacher Portal (http://localhost:3002) in same browser
4. Should auto-login (SSO working!)

## 📝 Files Created

✅ All source code files
✅ Configuration files
✅ Batch scripts for easy startup
✅ Documentation files
✅ `.env.example` for provisioning service

## ⚠️ Important Notes

1. **Must create `.env` file** in `provisioning-service/` directory
2. **Must configure Keycloak** (realm, roles, clients) before using portals
3. **Wait 60 seconds** after starting Keycloak before using
4. **Source map warnings are harmless** - can be ignored

## 🎉 You're Ready!

Follow the checklist above and your IAM system will be fully operational!
