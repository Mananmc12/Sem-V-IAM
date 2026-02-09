# Quick Start Guide

Get up and running in 5 minutes!

---

## Step 1: Install Dependencies

```bash
npm run install:all
```

This installs dependencies for all components (OIDC RP, SAML SP, SCIM Server, OAuth2 AS).

---

## Step 2: Setup Environment Files

```bash
npm run setup
```

This creates `.env` files in each component directory with default templates.

---

## Step 3: Configure One Component

### Option A: Test OIDC RP with Google (Easiest)

1. **Create Google OAuth App:**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create project → APIs & Services → Credentials
   - Create OAuth 2.0 Client ID
   - Add authorized redirect URI: `http://localhost:3000/callback`
   - Copy Client ID and Secret

2. **Edit `oidc-rp/.env`:**
   ```env
   ISSUER=https://accounts.google.com
   CLIENT_ID=your-google-client-id.googleusercontent.com
   CLIENT_SECRET=your-google-client-secret
   REDIRECT_URI=http://localhost:3000/callback
   SCOPE=openid profile email
   ```

3. **Run:**
   ```bash
   npm run start:oidc
   ```

4. **Test:**
   - Visit: http://localhost:3000
   - Click "Login with SSO"
   - Authenticate with Google
   - See user info displayed

### Option B: Test SCIM Server (Standalone)

1. **Edit `scim-server/.env`** (already configured):
   ```env
   SCIM_TOKEN=scim-demo-token
   PORT=4000
   ```

2. **Run:**
   ```bash
   npm run start:scim
   ```

3. **Test with curl:**
   ```bash
   # Create user
   curl -X POST http://localhost:4000/scim/v2/Users \
     -H "Authorization: Bearer scim-demo-token" \
     -H "Content-Type: application/json" \
     -d '{
       "userName": "john@example.com",
       "name": {
         "givenName": "John",
         "familyName": "Doe"
       },
       "emails": [{
         "value": "john@example.com",
         "primary": true
       }],
       "active": true
     }'

   # List users
   curl http://localhost:4000/scim/v2/Users \
     -H "Authorization: Bearer scim-demo-token"
   ```

---

## What Each Component Does

| Component | Port | Purpose |
|-----------|------|---------|
| **OIDC RP** | 3000 | SSO Client (login with Google/Auth0/Okta) |
| **SAML SP** | 3001 | SSO Client (login with ADFS/SAML IdP) |
| **SCIM Server** | 4000 | User Provisioning API (create/update/delete users) |
| **OAuth2 AS** | 5000 | Your own IdP (skeleton - not production-ready) |

---

## Common Commands

```bash
# Install all dependencies
npm run install:all

# Setup .env files
npm run setup

# Start components
npm run start:oidc      # OIDC Relying Party (port 3000)
npm run start:saml      # SAML Service Provider (port 3001)
npm run start:scim      # SCIM Server (port 4000)
npm run start:oauth2    # OAuth2 Authorization Server (port 5000)
```

---

## Next Steps

1. **Read README.md** for detailed documentation
2. **Read EXAMPLES.md** for integration examples
3. **Configure your IdP** (Auth0, Okta, Azure AD, etc.)
4. **Test integration** end-to-end

---

## Troubleshooting

**"Cannot find module"**  
→ Run `npm run install:all`

**"Port already in use"**  
→ Change PORT in `.env` file or stop other services using that port

**"OIDC: Client not found"**  
→ Check CLIENT_ID and CLIENT_SECRET in `oidc-rp/.env`

**"SAML: Invalid signature"**  
→ Verify IDP_CERT in `saml-sp/.env` is correct PEM format

**"SCIM: 401 Unauthorized"**  
→ Check Authorization header: `Bearer scim-demo-token`

---

## Need Help?

- See **README.md** for full documentation
- See **EXAMPLES.md** for testing examples
- Check component-specific sections in README

---

**Ready to go! Start with one component and expand from there.** 🚀

