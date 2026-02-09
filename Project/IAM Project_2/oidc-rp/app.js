// app.js - OIDC Relying Party (SSO Client)
import express from "express";
import session from "express-session";
import { Issuer } from "openid-client";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET || "changeme-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let client;

async function setup() {
  try {
    // Replace with your IdP issuer URL
    // Examples:
    // - Auth0: https://your-tenant.auth0.com
    // - Okta: https://dev-123456.okta.com/oauth2/default
    // - Azure AD: https://login.microsoftonline.com/{tenant-id}/v2.0
    // - Google: https://accounts.google.com
    const issuerUrl =
      process.env.ISSUER || "https://YOUR_IDP/.well-known/openid-configuration";

    console.log(`Discovering issuer: ${issuerUrl}`);
    const issuer = await Issuer.discover(issuerUrl);

    console.log("Discovered issuer:", issuer.issuer);
    console.log("Available scopes:", issuer.scopes_supported);

    client = new issuer.Client({
      client_id: process.env.CLIENT_ID || "your-client-id",
      client_secret: process.env.CLIENT_SECRET || "your-client-secret",
      redirect_uris: [
        process.env.REDIRECT_URI || "http://localhost:3000/callback",
      ],
      response_types: ["code"],
      // Add PKCE for better security (optional but recommended)
      // token_endpoint_auth_method: 'client_secret_basic',
    });

    console.log("OIDC client configured");
  } catch (error) {
    console.error("Error setting up OIDC client:", error.message);
    throw error;
  }
}

// Home page
app.get("/", (req, res) => {
  if (req.session.user) {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>OIDC RP - Logged In</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
          pre { background: #f5f5f5; padding: 15px; border-radius: 5px; overflow-x: auto; }
          .user-info { margin: 20px 0; }
          a { color: #007bff; text-decoration: none; }
          a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <h2>✓ Logged In Successfully</h2>
        <div class="user-info">
          <h3>User Info:</h3>
          <pre>${JSON.stringify(req.session.user, null, 2)}</pre>
        </div>
        <div class="user-info">
          <h3>Token Claims:</h3>
          <pre>${JSON.stringify(req.session.tokenClaims, null, 2)}</pre>
        </div>
        <p><a href="/logout">Logout</a></p>
      </body>
      </html>
    `);
  } else {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>OIDC RP - Login</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }
          a { display: inline-block; padding: 15px 30px; background: #007bff; color: white; 
              text-decoration: none; border-radius: 5px; font-size: 18px; }
          a:hover { background: #0056b3; }
        </style>
      </head>
      <body>
        <h1>OIDC Relying Party</h1>
        <p>Click below to login with SSO</p>
        <a href="/login">Login with SSO</a>
      </body>
      </html>
    `);
  }
});

// Login - redirect to IdP
app.get("/login", (req, res) => {
  if (!client) {
    return res.status(500).send("OIDC client not initialized");
  }

  try {
    const url = client.authorizationUrl({
      scope: process.env.SCOPE || "openid profile email",
      prompt: "login",
      state: Math.random().toString(36).substring(7), // Simple state for demo
    });

    console.log("Redirecting to IdP:", url);
    res.redirect(url);
  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).send(`Error: ${error.message}`);
  }
});

// Callback - handle IdP response
app.get("/callback", async (req, res) => {
  if (!client) {
    return res.status(500).send("OIDC client not initialized");
  }

  try {
    const params = client.callbackParams(req);
    console.log("Received callback params");

    const tokenSet = await client.callback(
      process.env.REDIRECT_URI || "http://localhost:3000/callback",
      params,
      { code_verifier: undefined } // Add PKCE verifier if using PKCE
    );

    console.log("Token set received");

    // Fetch userinfo
    const userinfo = await client.userinfo(tokenSet.access_token);
    console.log("Userinfo received:", userinfo);

    // Decode ID token claims (if available)
    let tokenClaims = {};
    if (tokenSet.id_token) {
      tokenClaims = tokenSet.claims();
    }

    // Store in session
    req.session.user = userinfo;
    req.session.tokenClaims = tokenClaims;
    req.session.tokenSet = {
      id_token: tokenSet.id_token ? "present" : "absent",
      access_token: tokenSet.access_token ? "present" : "absent",
      expires_at: tokenSet.expires_at,
    };

    res.redirect("/");
  } catch (error) {
    console.error("Error in callback:", error);
    res.status(500).send(`
      <html>
      <body>
        <h2>Authentication Error</h2>
        <pre>${error.message}</pre>
        <p><a href="/">Try Again</a></p>
      </body>
      </html>
    `);
  }
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error destroying session:", err);
    }
    res.redirect("/");
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    clientConfigured: !!client,
    timestamp: new Date().toISOString(),
  });
});

// Initialize and start server
const PORT = process.env.PORT || 3000;

setup()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n🚀 OIDC Relying Party running at http://localhost:${PORT}`);
      console.log(`📝 Make sure to configure .env file with your IdP settings\n`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });

