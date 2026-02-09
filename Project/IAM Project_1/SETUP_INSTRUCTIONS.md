# Complete Setup Instructions

## Step-by-Step Setup Guide

### Prerequisites Checklist

- [ ] Node.js (v16+) installed
- [ ] MySQL (v8.0+) installed and running
- [ ] Keycloak Server downloaded
- [ ] Git installed (optional)
- [ ] Code editor (VS Code recommended)

---

## Part 1: Keycloak Setup

### 1.1 Download Keycloak

1. Visit https://www.keycloak.org/downloads
2. Download Keycloak (latest version recommended)
3. Extract to a folder (e.g., `C:\keycloak` or `/opt/keycloak`)

### 1.2 Start Keycloak

**Windows:**

```cmd
cd C:\keycloak\bin
kc.bat start-dev
```

**Linux/Mac:**

```bash
cd /opt/keycloak/bin
./kc.sh start-dev
```

### 1.3 Initial Setup

1. Open browser: `http://localhost:8080`
2. Click "Administration Console"
3. Create admin user:
   - Username: `admin`
   - Password: `admin` (change in production!)

### 1.4 Create Realm

1. Login to admin console
2. Click "Master" dropdown (top-left)
3. Click "Create Realm"
4. Realm name: `access-governance`
5. Click "Create"

### 1.5 Create Admin Client

1. In `access-governance` realm, go to **Clients**
2. Click **Create client**
3. Settings:
   - Client ID: `admin-cli`
   - Client protocol: `openid-connect`
4. Click **Next**
5. Enable **Client authentication**: ON
6. Click **Next** → **Save**
7. Go to **Credentials** tab
8. **Copy the Client Secret** (save it for `.env` file)

### 1.6 Create Roles

1. Go to **Realm roles**
2. Click **Create role** for each:
   - `admin` - Full access
   - `user` - Standard user
   - `manager` - Manager access
   - `auditor` - Read-only audit

### 1.7 Create Test User

1. Go to **Users** → **Create new user**
2. Fill in:
   - Username: `testuser`
   - Email: `testuser@example.com`
   - First name: `Test`
   - Last name: `User`
   - Email verified: ON
   - Enabled: ON
3. Go to **Credentials** tab
4. Set password (temporary: OFF)
5. Go to **Role mapping** tab
6. Assign role: `user`

---

## Part 2: Database Setup

### 2.1 Create Database

**Using MySQL Command Line:**

```sql
mysql -u root -p
CREATE DATABASE access_governance;
EXIT;
```

**Using MySQL Workbench:**

1. Open MySQL Workbench
2. Connect to MySQL server
3. Right-click → Create Schema
4. Name: `access_governance`
5. Click Apply

### 2.2 Run Migration

**Using Command Line:**

```bash
mysql -u root -p access_governance < server/migrations/001_create_tables.sql
```

**Using MySQL Workbench:**

1. Open `server/migrations/001_create_tables.sql`
2. Copy all SQL
3. Paste in MySQL Workbench query tab
4. Select `access_governance` database
5. Click Execute

### 2.3 Verify Tables

```sql
USE access_governance;
SHOW TABLES;
-- Should show: audit_logs, sessions
```

---

## Part 3: Backend Setup

### 3.1 Install Dependencies

```bash
# Navigate to project root
cd "IAM Project_!"

# Install backend dependencies
npm install
```

### 3.2 Configure Environment

1. Copy `.env.example` to `.env`:

```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

2. Edit `.env` file:

```env
PORT=5000
NODE_ENV=development

KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=access-governance
KEYCLOAK_CLIENT_ID=admin-cli
KEYCLOAK_CLIENT_SECRET=<paste-your-client-secret-here>

DB_HOST=localhost
DB_PORT=3306
DB_NAME=access_governance
DB_USER=root
DB_PASSWORD=<your-mysql-password>
```

### 3.3 Test Backend Connection

```bash
# Start backend server
npm run dev

# Should see:
# ✅ Database connection established successfully
# ✅ Keycloak Admin authenticated successfully
# 🚀 Server running on port 5000
```

### 3.4 Test API Endpoint

Open browser or use curl:

```bash
curl http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "OK",
  "message": "Access Governance System API is running"
}
```

---

## Part 4: Frontend Setup

### 4.1 Install Dependencies

```bash
# Navigate to client directory
cd client

# Install frontend dependencies
npm install

# Return to root
cd ..
```

### 4.2 Start Frontend

```bash
# From project root
cd client
npm start
```

Or from root:

```bash
npm run client
```

Frontend will open at `http://localhost:3000`

---

## Part 5: Verify Installation

### 5.1 Check All Services

- [ ] Keycloak running on `http://localhost:8080`
- [ ] Backend API running on `http://localhost:5000`
- [ ] Frontend running on `http://localhost:3000`
- [ ] MySQL database accessible

### 5.2 Test Dashboard

1. Open `http://localhost:3000`
2. You should see the Access Governance Dashboard
3. Navigate through all sections:
   - Dashboard
   - Users
   - Roles
   - Audit Logs
   - Sessions
   - Governance

### 5.3 Test User Creation

1. Go to **Users** page
2. Click **Add User**
3. Fill in user details
4. Click **Create**
5. Verify user appears in the list

### 5.4 Test Role Assignment

1. Go to **Roles** page
2. Select a user from dropdown
3. Assign a role
4. Verify role appears in "Current Roles"

---

## Troubleshooting

### Issue: Keycloak Connection Failed

**Solution:**

- Verify Keycloak is running: `http://localhost:8080`
- Check `KEYCLOAK_URL` in `.env`
- Verify client secret is correct
- Check Keycloak logs

### Issue: Database Connection Failed

**Solution:**

- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database `access_governance` exists
- Test connection: `mysql -u root -p`

### Issue: Frontend Can't Connect to Backend

**Solution:**

- Verify backend is running on port 5000
- Check `proxy` in `client/package.json`
- Check CORS settings in backend
- Verify no firewall blocking

### Issue: npm install Errors

**Solution:**

- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Check Node.js version: `node --version` (should be v16+)

### Issue: Keycloak Admin Authentication Fails

**Solution:**

- Verify client authentication is enabled
- Check client secret matches
- Ensure realm name is correct
- Try regenerating client secret

---

## Quick Start Commands

```bash
# Terminal 1: Start Keycloak
cd C:\keycloak\bin
kc.bat start-dev

# Terminal 2: Start Backend
cd "IAM Project_!"
npm run dev

# Terminal 3: Start Frontend
cd "IAM Project_!"
cd client
npm start
```

---

## Next Steps

1. **Customize Roles**: Add more roles as needed
2. **Configure Password Policy**: Set up in Keycloak
3. **Enable Events**: Configure event logging in Keycloak
4. **Add MFA**: Enable multi-factor authentication
5. **Production Setup**: Follow production deployment guide

---

## Support

For issues or questions:

1. Check the [README.md](./README.md)
2. Review [keycloak-setup.md](./keycloak-setup.md)
3. Check Keycloak documentation: https://www.keycloak.org/documentation
4. Review error logs in console

---

**Setup Complete!** 🎉

Your Access Governance System is now ready to use.
