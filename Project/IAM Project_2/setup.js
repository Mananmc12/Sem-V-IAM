#!/usr/bin/env node

/**
 * Setup script to help initialize the project
 * Creates .env files from examples if they don't exist
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const components = [
  {
    dir: "oidc-rp",
    envContent: `# OIDC Relying Party Configuration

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

# Environment
NODE_ENV=development
`,
  },
  {
    dir: "saml-sp",
    envContent: `# SAML Service Provider Configuration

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

# Environment
NODE_ENV=development

# Optional: SP certificate and private key (if signing AuthnRequests)
# SP_CERT=-----BEGIN CERTIFICATE-----...
# SP_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----...
`,
  },
  {
    dir: "scim-server",
    envContent: `# SCIM Provisioning Server Configuration

# Authentication token for SCIM API calls
# In production, use OAuth 2.0 Bearer tokens or client credentials
# This is a simple token for demo purposes
SCIM_TOKEN=scim-demo-token

# Server port
PORT=4000

# Environment
NODE_ENV=development
`,
  },
  {
    dir: "oauth2-as",
    envContent: `# OAuth2/OIDC Authorization Server Configuration

# Demo client ID (for testing)
CLIENT_ID=demo-client

# Demo client secret (for testing)
CLIENT_SECRET=demo-secret

# Redirect URI for demo client
REDIRECT_URI=http://localhost:3000/callback

# Server port
PORT=5000

# Environment
NODE_ENV=development

# ⚠️ WARNING: This is a minimal skeleton for educational purposes.
# For production, consider using:
# - ForgeRock Access Management
# - Gluu Server  
# - Auth0 / Okta / Azure AD
# - Or a well-tested open-source library with security reviews
`,
  },
];

console.log("🚀 Setting up SSO & Provisioning Project...\n");

// Create .env files if they don't exist
components.forEach((component) => {
  const envPath = path.join(__dirname, component.dir, ".env");
  
  if (fs.existsSync(envPath)) {
    console.log(`✓ .env already exists in ${component.dir}/`);
  } else {
    fs.writeFileSync(envPath, component.envContent);
    console.log(`✓ Created .env file in ${component.dir}/`);
  }
});

console.log("\n✅ Setup complete!");
console.log("\n📝 Next steps:");
console.log("1. Edit .env files in each directory with your configuration");
console.log("2. Install dependencies: npm run install:all");
console.log("3. Start a component: npm run start:oidc (or start:saml, start:scim, start:oauth2)");
console.log("\n📖 See README.md for detailed setup instructions\n");

