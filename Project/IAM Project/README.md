# IAM SSO Provisioning Project

Complete IAM solution with Keycloak IdP, User Provisioning Service, Admin Portal, and SSO-enabled Student/Teacher Portals.

## Project Structure

```
iam-sso-provisioning/
├── docker-compose.yml         # Keycloak container
├── provisioning-service/      # Node.js + Express + keycloak-admin
├── admin-portal/              # React app to create/disable users
├── student-portal/            # React app (SSO client)
└── teacher-portal/            # React app (SSO client)
```

## Prerequisites

- Node.js (v16+) and npm installed
- Docker & docker-compose installed (for running Keycloak)
- Port availability:
  - Keycloak: 8080
  - Provisioning Service: 4000
  - Admin Portal: 3000
  - Student Portal: 3001
  - Teacher Portal: 3002

## 🚀 Quick Start

**Fastest way to start everything:**

```bash
START_ALL.bat
```

Then follow Step 2 to configure Keycloak (one-time setup).

**Or start manually:**

## Setup Instructions

### Step 1: Start Keycloak

```bash
docker-compose up -d
```

Wait for Keycloak to start (about 30-60 seconds), then open:

- **Keycloak Admin Console**: http://localhost:8080
- **Login**: `admin` / `admin`

### Step 2: Configure Keycloak

#### 2.1 Create Realm

1. In Keycloak admin console, click **"Create Realm"** (top left)
2. Name it: `college-iam`
3. Click **"Create"**

#### 2.2 Create Realm Roles

1. Go to **Realm roles** (left sidebar)
2. Click **"Create role"** and create:
   - `admin`
   - `student`
   - `teacher`

#### 2.3 Create Clients (SSO Apps)

For each client, go to **Clients** → **Create client**:

**Admin Portal:**

- Client ID: `admin-portal`
- Client authentication: **OFF** (Public)
- Valid redirect URIs: `http://localhost:3000/*`
- Web origins: `http://localhost:3000`
- Click **"Save"**

**Student Portal:**

- Client ID: `student-portal`
- Client authentication: **OFF** (Public)
- Valid redirect URIs: `http://localhost:3001/*`
- Web origins: `http://localhost:3001`
- Click **"Save"**

**Teacher Portal:**

- Client ID: `teacher-portal`
- Client authentication: **OFF** (Public)
- Valid redirect URIs: `http://localhost:3002/*`
- Web origins: `http://localhost:3002`
- Click **"Save"**

#### 2.4 Create Service Client for Provisioning

1. Go to **Clients** → **Create client**
2. Client ID: `provisioning-service`
3. Client authentication: **ON** (Confidential)
4. Click **"Next"**
5. Enable **Service accounts roles** (toggle ON)
6. Click **"Save"**
7. Go to **Credentials** tab → copy the **Client Secret** (you'll need this for provisioning service)

#### 2.5 Grant Permissions to Provisioning Service

1. In `provisioning-service` client → **Service account roles** tab
2. Click **"Assign role"**
3. Filter by clients → select `realm-management`
4. Assign these roles:
   - `manage-users`
   - `view-users`
   - `query-users`
5. Click **"Assign"**

### Step 3: Setup Provisioning Service

```bash
cd provisioning-service
npm install
```

Create `.env` file (copy from `.env.example`):

```bash
KEYCLOAK_BASE_URL=http://localhost:8080
KEYCLOAK_REALM=college-iam
KC_CLIENT_ID=provisioning-service
KC_CLIENT_SECRET=<PASTE_CLIENT_SECRET_FROM_KEYCLOAK>
PORT=4000
```

**Important**: Replace `<PASTE_CLIENT_SECRET_FROM_KEYCLOAK>` with the actual client secret from Step 2.4.

Start the service:

```bash
npm start
```

The service should be running on http://localhost:4000

**Test the service:**

```bash
curl -X POST http://localhost:4000/users \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"Password@123","role":"student"}'
```

### Step 4: Setup Admin Portal

```bash
cd admin-portal
npm install
npm start
```

The admin portal will open at http://localhost:3000

You can now:

- Create users with roles (student/teacher/admin)
- View all users
- Disable users

### Step 5: Setup Student Portal

Open a **new terminal**:

```bash
cd student-portal
npm install
```

On Windows:

```bash
set PORT=3001 && npm start
```

On Linux/Mac:

```bash
PORT=3001 npm start
```

The student portal will open at http://localhost:3001

### Step 6: Setup Teacher Portal

Open a **new terminal**:

```bash
cd teacher-portal
npm install
```

On Windows:

```bash
set PORT=3002 && npm start
```

On Linux/Mac:

```bash
PORT=3002 npm start
```

The teacher portal will open at http://localhost:3002

## Usage Flow

### 1. Create a User (Admin Portal)

1. Open http://localhost:3000
2. Fill in the form:
   - Username: `john`
   - Email: `john@example.com`
   - Password: `Password@123`
   - Role: `student`
3. Click **"Create User"**
4. The user is now created in Keycloak with the `student` role

### 2. SSO Login (Student Portal)

1. Open http://localhost:3001
2. Click **"Login with Keycloak"**
3. Enter credentials: `john` / `Password@123`
4. You'll be redirected back to the student portal (now authenticated)
5. You'll see student-specific content

### 3. SSO to Teacher Portal (Same Session)

1. Open http://localhost:3002 (in the same browser)
2. Since you're already logged in, you'll be automatically authenticated (SSO)
3. However, if the user doesn't have the `teacher` role, they'll see a warning

### 4. Disable User (Admin Portal)

1. Go back to http://localhost:3000
2. Find the user in the list
3. Click **"Disable"**
4. The user is now disabled in Keycloak and cannot login

## API Endpoints (Provisioning Service)

- `POST /users` - Create a new user

  ```json
  {
    "username": "string",
    "email": "string",
    "password": "string",
    "role": "student|teacher|admin"
  }
  ```

- `GET /users` - List all users

- `PATCH /users/:id/disable` - Disable a user

## Troubleshooting

### Keycloak Admin Auth Fails

- Check that `KC_CLIENT_SECRET` in `.env` matches the client secret from Keycloak
- Verify service account roles are assigned (Step 2.5)

### Login Redirect Loops

- Check that redirect URIs in Keycloak clients exactly match (including trailing slash)
- Ensure the client ID in `keycloak.js` matches the client ID in Keycloak

### Role Not Visible in Token

- Ensure the role is assigned as a **realm role** (not client role)
- Check that the role is assigned to the user in Keycloak
- Verify token includes roles (check browser console for token details)

### CORS Issues

- CORS is already enabled in provisioning-service
- If issues persist, check browser console for specific CORS errors

### Port Already in Use

- Change the port in `.env` (provisioning service) or use `PORT=XXXX npm start` for React apps
- Update Keycloak client redirect URIs accordingly

## Keycloak Configuration Summary

- **Realm**: `college-iam`
- **Roles**: `admin`, `student`, `teacher`
- **Clients**:
  - `admin-portal` (public)
  - `student-portal` (public)
  - `teacher-portal` (public)
  - `provisioning-service` (confidential, service account enabled)

## Next Steps (Optional Enhancements)

- Add email verification (configure SMTP in Keycloak)
- Implement MFA (Multi-Factor Authentication)
- Add refresh token handling (already handled by keycloak-js)
- Add audit logging in provisioning-service
- Store additional user profile data in a database
- Implement role-based access control (RBAC) in portals

## Project Files Overview

- **docker-compose.yml**: Keycloak container configuration
- **provisioning-service/index.js**: Express server with Keycloak admin client
- **admin-portal/src/App.js**: React UI for user provisioning
- **student-portal/src/App.js**: React app with Keycloak SSO integration
- **teacher-portal/src/App.js**: React app with Keycloak SSO integration

## Support

For issues or questions, check:

1. Keycloak logs: `docker-compose logs keycloak`
2. Provisioning service console output
3. Browser console for client-side errors
