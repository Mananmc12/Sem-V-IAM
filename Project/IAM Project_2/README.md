# Complete SSO & Provisioning Project (Keycloak-Free)

A comprehensive implementation of SSO (Single Sign-On) with automatic user provisioning and de-provisioning. This project includes:

- **OIDC Relying Party** (SSO Client using OpenID Connect)
- **SAML Service Provider** (SSO Client using SAML 2.0)
- **SCIM 2.0 Provisioning Server** (User lifecycle management)
- **OAuth2/OIDC Authorization Server** (Minimal skeleton for your own IdP)

All implementations use standard Node.js libraries - no Keycloak required!

---

## 📁 Project Structure

```
.
├── oidc-rp/              # OIDC Relying Party (SSO Client)
│   ├── app.js
│   ├── package.json
│   └── .env (create from template below)
├── saml-sp/              # SAML Service Provider
│   ├── app-saml.js
│   ├── package.json
│   └── .env (create from template below)
├── scim-server/          # SCIM 2.0 Provisioning Server
│   ├── scim-server.js
│   ├── package.json
│   └── .env (create from template below)
├── oauth2-as/            # OAuth2/OIDC Authorization Server (skeleton)
│   ├── oauth2-server.js
│   ├── package.json
│   └── .env (create from template below)
├── package.json          # Root package.json
└── README.md             # This file
```

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Install all dependencies for all components
npm run install:all

# Or install individually:
cd oidc-rp && npm install
cd ../saml-sp && npm install
cd ../scim-server && npm install
cd ../oauth2-as && npm install
```

### 2. Configure Environment Variables

Create `.env` files in each directory. See configuration sections below.

### 3. Run Components

```bash
# OIDC Relying Party (port 3000)
npm run start:oidc

# SAML Service Provider (port 3001)
npm run start:saml

# SCIM Server (port 4000)
npm run start:scim

# OAuth2 AS (port 5000)
npm run start:oauth2
```

---

## 🔧 Component Details

### A. OIDC Relying Party (OIDC RP)

**Location:** `oidc-rp/`

**What it does:** SSO client that authenticates users via OpenID Connect (works with Auth0, Okta, Azure AD, Google, or any OIDC-compliant IdP).

**Configuration (`oidc-rp/.env`):**

```env
# Your Identity Provider's issuer URL
# Examples:
# - Auth0: https://your-tenant.auth0.com
# - Okta: https://dev-123456.okta.com/oauth2/default
# - Azure AD: https://login.microsoftonline.com/{tenant-id}/v2.0
# - Google: https://accounts.google.com
ISSUER=https://YOUR_IDP/.well-known/openid-configuration

# Client ID from your IdP
CLIENT_ID=your-client-id

# Client Secret from your IdP
CLIENT_SECRET=your-client-secret

# Redirect URI (must match what's configured in your IdP)
REDIRECT_URI=http://localhost:3000/callback

# Scopes to request (space-separated)
SCOPE=openid profile email

# Session secret (change in production!)
SESSION_SECRET=changeme-in-production-use-random-string

# Server port
PORT=3000

NODE_ENV=development
```

**Usage:**

1. Configure your IdP (Auth0/Okta/Azure AD) with:
   - Application type: Web Application
   - Callback URL: `http://localhost:3000/callback`
   - Grant types: Authorization Code

2. Copy Client ID and Secret to `.env`

3. Run: `cd oidc-rp && npm start`

4. Visit: `http://localhost:3000` and click "Login with SSO"

**How it works:**
- Discovers IdP metadata via `.well-known/openid-configuration`
- Initiates authorization code flow
- Receives callback with authorization code
- Exchanges code for tokens (access_token, id_token)
- Fetches userinfo from IdP
- Stores user in session

---

### B. SAML Service Provider (SAML SP)

**Location:** `saml-sp/`

**What it does:** SSO client that authenticates users via SAML 2.0 (works with ADFS, Shibboleth, Okta, Azure AD, and other SAML IdPs).

**Configuration (`saml-sp/.env`):**

```env
# Identity Provider SSO endpoint (where to send AuthnRequest)
IDP_SSO_URL=https://your-idp.com/sso

# Service Provider Entity ID (unique identifier for your SP)
SP_ENTITY_ID=http://localhost:3001/metadata

# Service Provider callback URL (where IdP sends SAML Response)
SP_CALLBACK_URL=http://localhost:3001/assert

# Identity Provider public certificate (PEM format)
# You can either provide the certificate directly as a multi-line string,
# or provide a path to a certificate file using IDP_CERT_PATH
IDP_CERT=-----BEGIN CERTIFICATE-----
YOUR_IDP_CERTIFICATE_HERE
-----END CERTIFICATE-----

# Alternative: Path to IdP certificate file
# IDP_CERT_PATH=./idp-certificate.pem

# Name ID format expected from IdP
NAME_ID_FORMAT=urn:oasis:names:tc:SAML:2.0:nameid-format:emailAddress

# Clock skew tolerance in milliseconds (-1 to disable)
CLOCK_SKEW_MS=-1

# Session secret (change in production!)
SESSION_SECRET=secret-change-in-production-use-random-string

# Server port
PORT=3001

NODE_ENV=development
```

**Usage:**

1. Configure your IdP (ADFS/Okta/Azure AD) with:
   - Application type: SAML 2.0
   - ACS URL: `http://localhost:3001/assert`
   - Entity ID: `http://localhost:3001/metadata`
   - Download IdP metadata or certificate

2. Get SP metadata: Visit `http://localhost:3001/metadata` and share with IdP admin

3. Copy IdP SSO URL and certificate to `.env`

4. Run: `cd saml-sp && npm start`

5. Visit: `http://localhost:3001` and click "Login with SAML SSO"

**How it works:**
- Generates SAML AuthnRequest
- Redirects user to IdP for authentication
- Receives SAML Response (POST to `/assert`)
- Validates SAML assertion (signature, timestamps, audience)
- Extracts user attributes from assertion
- Stores user in session

---

### C. SCIM 2.0 Provisioning Server

**Location:** `scim-server/`

**What it does:** REST API that allows identity providers (Okta, Azure AD, OneLogin) to automatically create, update, and delete users in your application.

**Configuration (`scim-server/.env`):**

```env
# Authentication token for SCIM API calls
# In production, use OAuth 2.0 Bearer tokens or client credentials
# This is a simple token for demo purposes
SCIM_TOKEN=scim-demo-token

# Server port
PORT=4000

NODE_ENV=development
```

**Usage:**

1. Run: `cd scim-server && npm start`

2. Test with curl:

```bash
# Create user
curl -X POST http://localhost:4000/scim/v2/Users \
  -H "Authorization: Bearer scim-demo-token" \
  -H "Content-Type: application/json" \
  -d '{
    "userName": "john.doe@example.com",
    "name": {
      "givenName": "John",
      "familyName": "Doe"
    },
    "emails": [{
      "value": "john.doe@example.com",
      "primary": true
    }],
    "active": true
  }'

# Get user
curl http://localhost:4000/scim/v2/Users/{user-id} \
  -H "Authorization: Bearer scim-demo-token"

# List users
curl http://localhost:4000/scim/v2/Users \
  -H "Authorization: Bearer scim-demo-token"

# Update user (PUT)
curl -X PUT http://localhost:4000/scim/v2/Users/{user-id} \
  -H "Authorization: Bearer scim-demo-token" \
  -H "Content-Type: application/json" \
  -d '{
    "active": false
  }'

# Delete user (deprovision)
curl -X DELETE http://localhost:4000/scim/v2/Users/{user-id} \
  -H "Authorization: Bearer scim-demo-token"
```

**Endpoints:**

- `POST /scim/v2/Users` - Create user
- `GET /scim/v2/Users/:id` - Get user
- `GET /scim/v2/Users` - List users (with pagination and filtering)
- `PUT /scim/v2/Users/:id` - Full update
- `PATCH /scim/v2/Users/:id` - Partial update
- `DELETE /scim/v2/Users/:id` - Delete user (deprovision)
- `GET /scim/v2/Groups` - List groups
- `POST /scim/v2/Groups` - Create group
- `GET /scim/v2/ServiceProviderConfig` - Service configuration
- `GET /scim/v2/ResourceTypes` - Supported resource types
- `GET /scim/v2/Schemas` - Schema definitions

**Integrating with IdP:**

**Okta:**
1. Go to Applications → Your App → Provisioning
2. Enable SCIM 2.0 Test App
3. SCIM connector base URL: `http://localhost:4000/scim/v2`
4. Unique identifier field: `userName`
5. OAuth Bearer Token: `scim-demo-token` (use proper OAuth in production)

**Azure AD:**
1. Go to Enterprise Applications → Your App → Provisioning
2. Provisioning Mode: Automatic
3. Tenant URL: `http://localhost:4000/scim/v2`
4. Secret Token: `scim-demo-token` (use proper token in production)

---

### D. OAuth2/OIDC Authorization Server

**Location:** `oauth2-as/`

**⚠️ WARNING:** This is a **minimal skeleton** for educational purposes. For production, use a mature solution like ForgeRock, Gluu Server, Auth0, Okta, or Azure AD.

**What it does:** Minimal OAuth2/OIDC Authorization Server that can issue tokens and support OIDC discovery.

**Configuration (`oauth2-as/.env`):**

```env
# Demo client ID (for testing)
CLIENT_ID=demo-client

# Demo client secret (for testing)
CLIENT_SECRET=demo-secret

# Redirect URI for demo client
REDIRECT_URI=http://localhost:3000/callback

# Server port
PORT=5000

NODE_ENV=development
```

**Usage:**

1. Run: `cd oauth2-as && npm start`

2. Test with OIDC RP:
   - In `oidc-rp/.env`, set `ISSUER=http://localhost:5000`
   - Set `CLIENT_ID=demo-client` and `CLIENT_SECRET=demo-secret`

3. OIDC Discovery: `http://localhost:5000/.well-known/openid-configuration`

**Endpoints:**

- `GET /authorize` - Authorization endpoint
- `POST /token` - Token endpoint
- `GET /userinfo` - UserInfo endpoint (OIDC)
- `GET /.well-known/openid-configuration` - OIDC discovery
- `GET /.well-known/jwks.json` - JSON Web Key Set

**⚠️ Security Notes:**
- This skeleton uses in-memory storage (not suitable for production)
- Token generation is simplified
- No PKCE support (add for public clients)
- No token revocation endpoint
- No proper key management (JWKS is placeholder)
- No rate limiting or security hardening

**For Production:** Use a mature solution or thoroughly review and secure this code.

---

## 🔐 Security & Production Checklist

### General Security

- ✅ Use HTTPS for all endpoints in production
- ✅ Store secrets in environment variables or secret management (AWS Secrets Manager, HashiCorp Vault)
- ✅ Use strong, random session secrets
- ✅ Implement rate limiting
- ✅ Enable CORS only for trusted origins
- ✅ Log security events (failed logins, token issues, provisioning events)
- ✅ Regular security audits and dependency updates

### OIDC RP

- ✅ Validate ID tokens properly
- ✅ Check token expiration
- ✅ Verify issuer and audience claims
- ✅ Use PKCE for public clients (optional but recommended)
- ✅ Implement proper session management

### SAML SP

- ✅ Validate SAML assertion signatures
- ✅ Check assertion expiration and NotBefore
- ✅ Verify audience and recipient
- ✅ Use HTTPS for assertion consumer service
- ✅ Implement proper session management

### SCIM Server

- ✅ **CRITICAL:** Use OAuth 2.0 Bearer tokens or mutual TLS (not simple tokens)
- ✅ Implement proper authentication (client credentials or OAuth)
- ✅ Validate SCIM requests (required fields, data types)
- ✅ Implement audit logging for all provisioning events
- ✅ Handle errors gracefully and return proper SCIM error responses
- ✅ Support pagination for large user lists
- ✅ Implement retry logic for IdP retries

### OAuth2 AS

- ⚠️ This is a skeleton - **do not use in production** without:
  - Database storage (not in-memory)
  - Proper key management (RSA keys for JWKS)
  - Token revocation
  - PKCE support
  - Security hardening (rate limiting, CSRF protection)
  - Comprehensive testing
  - Security audit

---

## 🔄 Typical Integration Flows

### Flow 1: Enterprise Customer with Okta/Azure AD

1. **Customer configures SSO:**
   - Sets up OIDC or SAML application in Okta/Azure AD
   - Points to your OIDC RP or SAML SP endpoints

2. **Customer configures SCIM:**
   - Enables SCIM provisioning in Okta/Azure AD
   - Points to your `/scim/v2/Users` endpoint
   - Provides authentication token

3. **Provisioning happens:**
   - IdP creates users via SCIM POST `/scim/v2/Users`
   - IdP updates users via SCIM PUT/PATCH
   - IdP deletes users via SCIM DELETE when users leave org

4. **Authentication happens:**
   - User clicks "Login with SSO" in your app
   - Redirected to IdP
   - After authentication, IdP redirects back with token/assertion
   - Your app validates token and maps to existing SCIM-synced user

### Flow 2: JIT Provisioning (No SCIM)

1. Customer configures SSO only (no SCIM)

2. User logs in via SSO

3. On first login, your app creates user from claims/token attributes

4. Subsequent logins use existing user

**Pros:** Simpler to implement  
**Cons:** Less control, no bulk provisioning, manual deprovisioning

### Flow 3: Hybrid (SCIM + JIT Fallback)

1. Customer configures SCIM for primary provisioning

2. If user doesn't exist in your system when SSO login occurs:
   - Check if user was provisioned via SCIM (shouldn't happen)
   - Fallback to JIT provisioning from SSO claims

**Best of both worlds:** Automated provisioning with fallback safety

---

## 📚 References & Standards

- **OpenID Connect Core 1.0:** [openid.net/specs/openid-connect-core-1_0.html](https://openid.net/specs/openid-connect-core-1_0.html)
- **SAML 2.0:** [saml.xml.org](http://saml.xml.org/)
- **SCIM 2.0 (RFC 7644):** [datatracker.ietf.org/doc/html/rfc7644](https://datatracker.ietf.org/doc/html/rfc7644)
- **OAuth 2.0 (RFC 6749):** [datatracker.ietf.org/doc/html/rfc6749](https://datatracker.ietf.org/doc/html/rfc6749)

### Libraries Used

- **openid-client:** [npmjs.com/package/openid-client](https://www.npmjs.com/package/openid-client)
- **passport-saml:** [npmjs.com/package/passport-saml](https://www.npmjs.com/package/passport-saml)
- **@node-oauth/oauth2-server:** [github.com/node-oauth/node-oauth2-server](https://github.com/node-oauth/node-oauth2-server)

### Provider-Specific Guides

- **Okta SCIM:** [developer.okta.com/docs/api/openapi/okta-scim](https://developer.okta.com/docs/api/openapi/okta-scim)
- **Azure AD SCIM:** [learn.microsoft.com/en-us/entra/identity/app-provisioning/use-scim-to-provision-users-and-groups](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/use-scim-to-provision-users-and-groups)
- **Auth0 Integration:** [auth0.com/docs](https://auth0.com/docs)

---

## 🧪 Testing

### Test OIDC RP with Public IdP (Google)

1. Create Google OAuth app at [console.cloud.google.com](https://console.cloud.google.com)
2. Set redirect URI: `http://localhost:3000/callback`
3. Configure `oidc-rp/.env`:
   ```env
   ISSUER=https://accounts.google.com
   CLIENT_ID=your-google-client-id
   CLIENT_SECRET=your-google-client-secret
   ```
4. Run and test

### Test SAML SP with Test IdP

- Use a SAML test IdP like [testshib.org](https://www.testshib.org/) or [samltest.id](https://samltest.id/)

### Test SCIM Server

Use the curl commands provided in the SCIM section above, or use a tool like Postman.

---

## 🐛 Troubleshooting

### OIDC RP Issues

- **"Client not found"**: Check CLIENT_ID and CLIENT_SECRET in `.env`
- **"Redirect URI mismatch"**: Ensure REDIRECT_URI matches IdP configuration exactly
- **"Invalid grant"**: Check authorization code hasn't expired (usually 1-10 minutes)

### SAML SP Issues

- **"Invalid signature"**: Verify IDP_CERT is correct PEM format
- **"Assertion expired"**: Check clock skew settings (CLOCK_SKEW_MS)
- **"Audience mismatch"**: Ensure SP_ENTITY_ID matches what IdP expects

### SCIM Issues

- **"401 Unauthorized"**: Check SCIM_TOKEN matches in request header
- **"409 Conflict"**: User already exists (userName must be unique)
- **"400 Bad Request"**: Check JSON payload matches SCIM schema

---

## 📝 License

MIT

---

## 🤝 Contributing

This is a reference implementation. Feel free to fork and adapt for your needs.

---

## ⚠️ Disclaimer

This project provides reference implementations for educational purposes. For production use:

- Review and test all code thoroughly
- Implement proper security measures
- Use managed IdP services (Auth0, Okta, Azure AD) when possible
- Consult security experts for production deployments
- The OAuth2 AS skeleton is **not production-ready** - use mature solutions instead

---

**Built with ❤️ for developers who want SSO without Keycloak dependency.**

