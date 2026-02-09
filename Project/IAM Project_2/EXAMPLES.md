# Code Examples & Testing Guide

This document provides practical examples for testing and integrating each component.

---

## OIDC RP - Testing with Different IdPs

### Test with Google OAuth

1. **Create Google OAuth App:**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create project → APIs & Services → Credentials
   - Create OAuth 2.0 Client ID
   - Add authorized redirect URI: `http://localhost:3000/callback`

2. **Configure `oidc-rp/.env`:**
   ```env
   ISSUER=https://accounts.google.com
   CLIENT_ID=your-google-client-id.googleusercontent.com
   CLIENT_SECRET=your-google-client-secret
   REDIRECT_URI=http://localhost:3000/callback
   SCOPE=openid profile email
   ```

3. **Run and test:**
   ```bash
   cd oidc-rp
   npm start
   # Visit http://localhost:3000
   ```

### Test with Auth0

1. **Create Auth0 Application:**
   - Go to [Auth0 Dashboard](https://manage.auth0.com)
   - Applications → Create Application
   - Type: Regular Web Application
   - Add Callback URL: `http://localhost:3000/callback`

2. **Configure `oidc-rp/.env`:**
   ```env
   ISSUER=https://YOUR-TENANT.auth0.com
   CLIENT_ID=your-auth0-client-id
   CLIENT_SECRET=your-auth0-client-secret
   REDIRECT_URI=http://localhost:3000/callback
   SCOPE=openid profile email
   ```

### Test with Okta

1. **Create Okta Application:**
   - Go to [Okta Admin](https://developer.okta.com)
   - Applications → Create App Integration
   - Sign-in method: OIDC - OpenID Connect
   - Application type: Web Application
   - Add Sign-in redirect URI: `http://localhost:3000/callback`

2. **Configure `oidc-rp/.env`:**
   ```env
   ISSUER=https://dev-123456.okta.com/oauth2/default
   CLIENT_ID=your-okta-client-id
   CLIENT_SECRET=your-okta-client-secret
   REDIRECT_URI=http://localhost:3000/callback
   SCOPE=openid profile email
   ```

---

## SAML SP - Testing Examples

### Test with TestShib (Free SAML Test IdP)

1. **Register at TestShib:**
   - Go to [testshib.org](https://www.testshib.org/)
   - Register and get IdP metadata URL

2. **Configure `saml-sp/.env`:**
   ```env
   IDP_SSO_URL=https://idp.testshib.org/idp/profile/SAML2/Redirect/SSO
   SP_ENTITY_ID=http://localhost:3001/metadata
   SP_CALLBACK_URL=http://localhost:3001/assert
   IDP_CERT=-----BEGIN CERTIFICATE-----
   [Get from TestShib metadata]
   -----END CERTIFICATE-----
   ```

3. **Get your SP metadata:**
   ```bash
   cd saml-sp
   npm start
   # Visit http://localhost:3001/metadata
   # Copy XML and register with TestShib
   ```

### Test with samltest.id

1. Visit [samltest.id](https://samltest.id/)
2. Use their test IdP endpoints
3. Configure your SP accordingly

---

## SCIM Server - Testing with curl

### Create User

```bash
curl -X POST http://localhost:4000/scim/v2/Users \
  -H "Authorization: Bearer scim-demo-token" \
  -H "Content-Type: application/scim+json" \
  -d '{
    "schemas": ["urn:ietf:params:scim:schemas:core:2.0:User"],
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
```

### Get User by ID

```bash
# First, get the user ID from the create response, then:
curl http://localhost:4000/scim/v2/Users/{user-id} \
  -H "Authorization: Bearer scim-demo-token"
```

### List All Users

```bash
curl "http://localhost:4000/scim/v2/Users?startIndex=1&count=100" \
  -H "Authorization: Bearer scim-demo-token"
```

### Filter Users

```bash
curl "http://localhost:4000/scim/v2/Users?filter=userName eq \"john.doe@example.com\"" \
  -H "Authorization: Bearer scim-demo-token"
```

### Update User (PUT - Full Update)

```bash
curl -X PUT http://localhost:4000/scim/v2/Users/{user-id} \
  -H "Authorization: Bearer scim-demo-token" \
  -H "Content-Type: application/scim+json" \
  -d '{
    "schemas": ["urn:ietf:params:scim:schemas:core:2.0:User"],
    "id": "{user-id}",
    "userName": "john.doe@example.com",
    "name": {
      "givenName": "John",
      "familyName": "Smith"
    },
    "emails": [{
      "value": "john.doe@example.com",
      "primary": true
    }],
    "active": false
  }'
```

### Patch User (PATCH - Partial Update)

```bash
curl -X PATCH http://localhost:4000/scim/v2/Users/{user-id} \
  -H "Authorization: Bearer scim-demo-token" \
  -H "Content-Type: application/scim+json" \
  -d '{
    "schemas": ["urn:ietf:params:scim:api:messages:2.0:PatchOp"],
    "Operations": [{
      "op": "replace",
      "path": "active",
      "value": false
    }]
  }'
```

### Delete User (Deprovision)

```bash
curl -X DELETE http://localhost:4000/scim/v2/Users/{user-id} \
  -H "Authorization: Bearer scim-demo-token"
```

### Get Service Provider Config

```bash
curl http://localhost:4000/scim/v2/ServiceProviderConfig \
  -H "Authorization: Bearer scim-demo-token"
```

---

## SCIM Server - Integration Examples

### Okta Configuration

1. **In Okta Admin:**
   - Applications → Your App → Provisioning tab
   - Enable SCIM 2.0 Test App
   - SCIM connector base URL: `https://your-app.com/scim/v2`
   - Unique identifier field: `userName`
   - Supported provisioning actions: Create Users, Update User Attributes, Deactivate Users
   - Authentication: OAuth Bearer Token
   - Token: `your-oauth-token`

2. **Test Connection:**
   - Click "Test Connector Configuration"
   - Okta will attempt to call `/scim/v2/Users` and verify response

### Azure AD Configuration

1. **In Azure Portal:**
   - Azure Active Directory → Enterprise Applications → Your App
   - Provisioning → Edit provisioning
   - Provisioning Mode: Automatic
   - Tenant URL: `https://your-app.com/scim/v2`
   - Secret Token: `your-secret-token`
   - Test Connection

2. **Attribute Mapping:**
   - Configure how Azure AD attributes map to SCIM attributes
   - Default mappings usually work for most cases

---

## End-to-End Integration Example

### Scenario: Enterprise Customer with Okta

**Step 1: Customer Configures SSO in Okta**

1. Okta Admin creates OIDC Application
2. Configures:
   - Sign-in redirect URI: `https://your-app.com/callback`
   - Sign-out redirect URI: `https://your-app.com/logout`
   - Assigns application to users/groups

**Step 2: Customer Configures SCIM in Okta**

1. Okta Admin enables SCIM provisioning
2. Configures:
   - SCIM connector base URL: `https://your-app.com/scim/v2`
   - Authentication: OAuth Bearer Token
   - Token: Generated OAuth token from your app

**Step 3: Your Application Setup**

1. Configure OIDC RP with Okta issuer:
   ```env
   ISSUER=https://dev-123456.okta.com/oauth2/default
   CLIENT_ID=okta-client-id
   CLIENT_SECRET=okta-client-secret
   ```

2. Configure SCIM server with OAuth token validation

**Step 4: User Flow**

1. User clicks "Login with SSO" → redirected to Okta
2. User authenticates with Okta
3. Okta redirects back with authorization code
4. Your app exchanges code for tokens
5. Your app fetches userinfo
6. Your app maps userinfo to existing SCIM-synced user

**Step 5: Provisioning Flow**

1. Okta admin adds user to application in Okta
2. Okta calls `POST /scim/v2/Users` with user data
3. Your app creates user in database
4. User can now SSO login (see Step 4)

**Step 6: Deprovisioning Flow**

1. Okta admin removes user from application
2. Okta calls `DELETE /scim/v2/Users/{id}`
3. Your app deletes or deactivates user
4. User can no longer access your app

---

## Testing with Postman

### SCIM Collection for Postman

Create a Postman collection with:

1. **Environment Variables:**
   - `base_url`: `http://localhost:4000`
   - `scim_token`: `scim-demo-token`
   - `user_id`: (set after creating user)

2. **Requests:**
   - Create User (POST)
   - Get User (GET)
   - List Users (GET)
   - Update User (PUT)
   - Patch User (PATCH)
   - Delete User (DELETE)

3. **Headers:**
   - `Authorization: Bearer {{scim_token}}`
   - `Content-Type: application/scim+json`

---

## Common Issues & Solutions

### OIDC: "redirect_uri_mismatch"

**Solution:** Ensure redirect URI in `.env` matches exactly what's configured in IdP (including trailing slashes, http vs https).

### SAML: "Invalid signature"

**Solution:** 
- Verify IdP certificate is correct PEM format
- Ensure certificate hasn't expired
- Check certificate includes BEGIN and END markers

### SCIM: "409 Conflict - User already exists"

**Solution:** Check if userName already exists. SCIM requires unique userName.

### SCIM: "401 Unauthorized"

**Solution:** 
- Verify Authorization header format: `Bearer {token}`
- Check token matches SCIM_TOKEN in `.env`
- Ensure header is sent (not query parameter)

---

## Next Steps

1. Replace in-memory storage with database (PostgreSQL, MongoDB, etc.)
2. Implement proper OAuth token validation for SCIM
3. Add comprehensive error handling and logging
4. Implement audit logging for provisioning events
5. Add rate limiting and security hardening
6. Set up monitoring and alerting

