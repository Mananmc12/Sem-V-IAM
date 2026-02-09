// oauth2-server.js - Minimal OAuth2/OIDC Authorization Server skeleton
// ⚠️ WARNING: This is a minimal skeleton for educational purposes.
// For production use, consider a mature solution like:
// - ForgeRock Access Management
// - Gluu Server
// - Auth0 / Okta / Azure AD
// - Or use a well-tested open-source library with security reviews

import express from "express";
import bodyParser from "body-parser";
import OAuth2Server from "@node-oauth/oauth2-server";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ⚠️ In-memory stores - replace with database in production
const clients = new Map();
const accessTokens = new Map();
const refreshTokens = new Map();
const authorizationCodes = new Map();
const users = new Map();

// Initialize some demo data
const demoClientId = process.env.CLIENT_ID || "demo-client";
const demoClientSecret = process.env.CLIENT_SECRET || "demo-secret";
clients.set(demoClientId, {
  id: demoClientId,
  secret: demoClientSecret,
  grants: ["authorization_code", "refresh_token"],
  redirectUris: [process.env.REDIRECT_URI || "http://localhost:3000/callback"],
});

// Demo user
users.set("demo-user", {
  id: "demo-user",
  username: "demo-user",
  password: "demo-password", // ⚠️ Hash passwords in production!
});

// OAuth2 Model Implementation
// See: https://github.com/node-oauth/node-oauth2-server/wiki/Model-specification
const model = {
  // Client credentials
  getClient: async (clientId, clientSecret) => {
    const client = clients.get(clientId);
    if (!client) return null;
    if (clientSecret && client.secret !== clientSecret) return null;
    return {
      id: client.id,
      grants: client.grants,
      redirectUris: client.redirectUris,
    };
  },

  // Save authorization code
  saveAuthorizationCode: async (code, client, user) => {
    const authCode = {
      authorizationCode: code.authorizationCode,
      expiresAt: code.expiresAt,
      redirectUri: code.redirectUri,
      scope: code.scope,
      client: { id: client.id },
      user: { id: user.id },
    };
    authorizationCodes.set(code.authorizationCode, authCode);
    return authCode;
  },

  // Get authorization code
  getAuthorizationCode: async (authorizationCode) => {
    return authorizationCodes.get(authorizationCode) || null;
  },

  // Revoke authorization code
  revokeAuthorizationCode: async (authorizationCode) => {
    authorizationCodes.delete(authorizationCode);
    return true;
  },

  // Save token
  saveToken: async (token, client, user) => {
    const accessToken = {
      accessToken: token.accessToken,
      accessTokenExpiresAt: token.accessTokenExpiresAt,
      refreshToken: token.refreshToken,
      refreshTokenExpiresAt: token.refreshTokenExpiresAt,
      scope: token.scope,
      client: { id: client.id },
      user: { id: user.id },
    };
    accessTokens.set(token.accessToken, accessToken);
    if (token.refreshToken) {
      refreshTokens.set(token.refreshToken, accessToken);
    }
    return accessToken;
  },

  // Get access token
  getAccessToken: async (accessToken) => {
    return accessTokens.get(accessToken) || null;
  },

  // Get refresh token
  getRefreshToken: async (refreshToken) => {
    return refreshTokens.get(refreshToken) || null;
  },

  // Revoke token
  revokeToken: async (token) => {
    const tokenData = refreshTokens.get(token.refreshToken);
    if (tokenData) {
      accessTokens.delete(tokenData.accessToken);
      refreshTokens.delete(token.refreshToken);
    }
    return true;
  },

  // Verify scope
  verifyScope: async (token, scope) => {
    if (!token.scope) return false;
    const tokenScopes = token.scope.split(" ");
    const requestedScopes = scope.split(" ");
    return requestedScopes.every((s) => tokenScopes.includes(s));
  },

  // Get user (for password grant - not recommended for public clients)
  getUser: async (username, password) => {
    const user = users.get(username);
    if (user && user.password === password) {
      return { id: user.id };
    }
    return null;
  },

  // Get user from username
  getUserFromClient: async (client) => {
    // For client credentials grant
    return null;
  },
};

// Initialize OAuth2 server
const oauth = new OAuth2Server({
  model,
  accessTokenLifetime: 3600, // 1 hour
  refreshTokenLifetime: 86400 * 30, // 30 days
  allowEmptyState: true,
});

// Helper to create OAuth2 Request/Response objects
function createOAuthRequest(req) {
  return new OAuth2Server.Request(req);
}

function createOAuthResponse(res) {
  return new OAuth2Server.Response(res);
}

// ============================================================================
// OAuth2 Endpoints
// ============================================================================

// Authorization endpoint (GET /authorize)
app.get("/authorize", async (req, res) => {
  try {
    const request = createOAuthRequest(req);
    const response = createOAuthResponse(res);

    // Validate authorization request
    await oauth.authorize(request, response);

    // For demo, auto-approve and redirect back
    // In production, show consent screen
    const code = authorizationCodes.get(response.body.code);
    if (code) {
      const redirectUri = code.redirectUri || req.query.redirect_uri;
      const state = req.query.state;
      const redirect = `${redirectUri}?code=${response.body.code}${state ? `&state=${state}` : ""}`;
      return res.redirect(redirect);
    }

    res.status(400).json({ error: "invalid_request" });
  } catch (error) {
    console.error("Authorization error:", error);
    res.status(400).json({
      error: error.name || "invalid_request",
      error_description: error.message,
    });
  }
});

// Token endpoint (POST /token)
app.post("/token", async (req, res) => {
  try {
    const request = createOAuthRequest(req);
    const response = createOAuthResponse(res);

    await oauth.token(request, response);

    res.set(response.headers);
    res.status(response.status).json(response.body);
  } catch (error) {
    console.error("Token error:", error);
    res.status(error.code || 500).json({
      error: error.name || "server_error",
      error_description: error.message,
    });
  }
});

// UserInfo endpoint (OIDC) - GET /userinfo
app.get("/userinfo", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "invalid_token" });
    }

    const token = authHeader.substring(7);
    const tokenData = accessTokens.get(token);

    if (!tokenData || new Date() > new Date(tokenData.accessTokenExpiresAt)) {
      return res.status(401).json({ error: "invalid_token" });
    }

    const user = users.get(tokenData.user.id);
    res.json({
      sub: user.id,
      name: user.username,
      preferred_username: user.username,
    });
  } catch (error) {
    res.status(500).json({ error: "server_error" });
  }
});

// ============================================================================
// OIDC Discovery Endpoints
// ============================================================================

// OIDC Discovery document (.well-known/openid-configuration)
app.get("/.well-known/openid-configuration", (req, res) => {
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  res.json({
    issuer: baseUrl,
    authorization_endpoint: `${baseUrl}/authorize`,
    token_endpoint: `${baseUrl}/token`,
    userinfo_endpoint: `${baseUrl}/userinfo`,
    jwks_uri: `${baseUrl}/.well-known/jwks.json`,
    response_types_supported: ["code"],
    subject_types_supported: ["public"],
    id_token_signing_alg_values_supported: ["RS256"],
    scopes_supported: ["openid", "profile", "email"],
    token_endpoint_auth_methods_supported: ["client_secret_basic", "client_secret_post"],
    claims_supported: ["sub", "name", "preferred_username"],
  });
});

// JWKS endpoint (for OIDC)
app.get("/.well-known/jwks.json", (req, res) => {
  // ⚠️ In production, generate proper RSA keys and publish JWKS
  res.json({
    keys: [
      // This is a placeholder - generate real keys in production
      {
        kty: "RSA",
        use: "sig",
        kid: "demo-key",
        // ... actual key data needed
      },
    ],
  });
});

// ============================================================================
// Demo/Admin Endpoints
// ============================================================================

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    clients: clients.size,
    activeTokens: accessTokens.size,
    timestamp: new Date().toISOString(),
  });
});

// Root
app.get("/", (req, res) => {
  res.json({
    service: "OAuth2/OIDC Authorization Server (Skeleton)",
    version: "1.0.0",
    warning: "This is a minimal skeleton for educational purposes. Do not use in production without proper security review.",
    endpoints: {
      authorize: "/authorize",
      token: "/token",
      userinfo: "/userinfo",
      discovery: "/.well-known/openid-configuration",
    },
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n⚠️  OAuth2/OIDC Authorization Server (Skeleton) running at http://localhost:${PORT}`);
  console.log(`📋 OIDC Discovery: http://localhost:${PORT}/.well-known/openid-configuration`);
  console.log(`\n⚠️  WARNING: This is a minimal skeleton. For production, use a mature solution.`);
  console.log(`📝 Configure CLIENT_ID and CLIENT_SECRET in .env file\n`);
});

