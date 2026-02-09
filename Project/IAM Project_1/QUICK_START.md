# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js installed
- MySQL running
- Keycloak downloaded

### Step 1: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### Step 2: Set Up Keycloak

1. Start Keycloak:
```bash
# Windows
cd C:\keycloak\bin
kc.bat start-dev

# Linux/Mac
cd /opt/keycloak/bin
./kc.sh start-dev
```

2. Create admin user at `http://localhost:8080`
3. Create realm: `access-governance`
4. Create client: `admin-cli` (with client authentication)
5. Copy client secret

### Step 3: Configure Database

```bash
# Create database
mysql -u root -p
CREATE DATABASE access_governance;
EXIT;

# Run migration
mysql -u root -p access_governance < server/migrations/001_create_tables.sql
```

### Step 4: Configure Environment

Create `.env` file:
```env
PORT=5000
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=access-governance
KEYCLOAK_CLIENT_ID=admin-cli
KEYCLOAK_CLIENT_SECRET=<your-secret>
DB_HOST=localhost
DB_PORT=3306
DB_NAME=access_governance
DB_USER=root
DB_PASSWORD=<your-password>
```

### Step 5: Start Services

**Terminal 1 - Backend:**
```bash
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

### Step 6: Access Dashboard

Open `http://localhost:3000` in your browser!

---

## ✅ Verification Checklist

- [ ] Keycloak running on port 8080
- [ ] Backend API running on port 5000
- [ ] Frontend running on port 3000
- [ ] Database connection successful
- [ ] Dashboard loads successfully

---

## 🆘 Quick Troubleshooting

**Backend won't start?**
- Check MySQL is running
- Verify `.env` file exists
- Check Keycloak is accessible

**Frontend won't connect?**
- Verify backend is running
- Check browser console for errors

**Keycloak connection fails?**
- Verify Keycloak is running
- Check client secret is correct
- Ensure realm exists

---

For detailed setup, see [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md)

