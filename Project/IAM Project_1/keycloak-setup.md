# Keycloak Setup Guide

## Prerequisites

1. Java 11 or higher
2. Keycloak Server (Download from https://www.keycloak.org/downloads)

## Installation Steps

### 1. Download and Extract Keycloak

```bash
# Download Keycloak (example for version 23.0)
wget https://github.com/keycloak/keycloak/releases/download/23.0.0/keycloak-23.0.0.tar.gz
tar -xzf keycloak-23.0.0.tar.gz
cd keycloak-23.0.0
```

### 2. Start Keycloak Server

```bash
# For development (standalone mode)
./bin/kc.sh start-dev

# Or for production
./bin/kc.sh start
```

Keycloak will be available at: `http://localhost:8080`

### 3. Create Admin User

1. Open `http://localhost:8080`
2. Click "Administration Console"
3. Create admin user (username: admin, password: admin)

### 4. Create Realm

1. Login to Keycloak Admin Console
2. Click on "Master" dropdown (top left)
3. Click "Create Realm"
4. Realm name: `access-governance`
5. Click "Create"

### 5. Create Client for Admin API

1. In the `access-governance` realm, go to **Clients**
2. Click **Create client**
3. Client ID: `admin-cli`
4. Client protocol: `openid-connect`
5. Click **Next**
6. Enable:
   - **Client authentication**: ON
   - **Authorization**: OFF
7. Click **Next** and **Save**
8. Go to **Credentials** tab
9. Copy the **Client secret** (you'll need this for `.env`)

### 6. Create Roles

1. Go to **Realm roles** in the left menu
2. Click **Create role**
3. Create the following roles:
   - `admin` - Full administrative access
   - `user` - Standard user access
   - `manager` - Manager level access
   - `auditor` - Read-only audit access

### 7. Create Test Users

1. Go to **Users** in the left menu
2. Click **Create new user**
3. Fill in:
   - Username: `testuser`
   - Email: `testuser@example.com`
   - First name: `Test`
   - Last name: `User`
   - Email verified: ON
   - Enabled: ON
4. Go to **Credentials** tab
5. Set password (temporary: OFF)
6. Go to **Role mapping** tab
7. Assign role: `user`

## Environment Variables

Update your `.env` file with:

```env
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=access-governance
KEYCLOAK_CLIENT_ID=admin-cli
KEYCLOAK_CLIENT_SECRET=<your-client-secret>
```

## Testing Keycloak Connection

You can test the connection using the Keycloak Admin API:

```bash
curl -X POST http://localhost:8080/realms/access-governance/protocol/openid-connect/token \
  -d "client_id=admin-cli" \
  -d "client_secret=<your-secret>" \
  -d "grant_type=client_credentials"
```

## Keycloak Features Used

- **Realm Management**: Isolated environment for access governance
- **User Management**: Create, update, delete users
- **Role-Based Access Control (RBAC)**: Assign roles to users
- **Session Management**: Track active user sessions
- **Event Logging**: Audit all authentication and authorization events
- **Client Credentials**: Service-to-service authentication

## Additional Configuration (Optional)

### Enable Events

1. Go to **Realm settings** → **Events**
2. Enable **Save events**
3. Enable event types:
   - Login events
   - Admin events
4. Set **Events expiration** (e.g., 30 days)

### Configure Password Policy

1. Go to **Realm settings** → **Security** → **Password policy**
2. Add policies:
   - `length(8)` - Minimum 8 characters
   - `digits(1)` - At least 1 digit
   - `lowerCase(1)` - At least 1 lowercase
   - `upperCase(1)` - At least 1 uppercase

## Troubleshooting

### Connection Issues

- Ensure Keycloak is running on port 8080
- Check firewall settings
- Verify client secret is correct

### Authentication Errors

- Verify realm name matches in `.env`
- Check client ID and secret
- Ensure client has proper permissions

### User Not Found

- Verify user exists in the correct realm
- Check user is enabled
- Ensure email is verified if required

