// app-saml.js - SAML 2.0 Service Provider
import express from "express";
import session from "express-session";
import passport from "passport";
import SamlStrategy from "passport-saml";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();

// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET || "secret-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(passport.initialize());
app.use(passport.session());

// Passport session serialization
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

// Load IdP certificate if provided via file path
let idpCert = process.env.IDP_CERT;
if (process.env.IDP_CERT_PATH) {
  try {
    idpCert = fs.readFileSync(process.env.IDP_CERT_PATH, "utf8");
    console.log("Loaded IdP certificate from file");
  } catch (error) {
    console.error("Error loading IdP certificate file:", error.message);
  }
}

// SAML Strategy configuration
const samlStrategy = new SamlStrategy.Strategy(
  {
    entryPoint: process.env.IDP_SSO_URL, // IdP SSO endpoint
    issuer: process.env.SP_ENTITY_ID || "http://localhost:3001/metadata", // SP entity ID
    callbackUrl: process.env.SP_CALLBACK_URL || "http://localhost:3001/assert",
    cert: idpCert, // IdP public certificate (PEM format)
    // Optional: decryption private key if IdP encrypts assertions
    // decryptionPvk: fs.readFileSync('./sp-private-key.pem', 'utf8'),
    // Optional: private key for signing AuthnRequest
    // privateKey: fs.readFileSync('./sp-private-key.pem', 'utf8'),
    // Optional: certificate for signing
    // cert: fs.readFileSync('./sp-certificate.pem', 'utf8'),
    // signatureAlgorithm: 'sha256',
    // digestAlgorithm: 'sha256',
    identifierFormat: process.env.NAME_ID_FORMAT || "urn:oasis:names:tc:SAML:2.0:nameid-format:emailAddress",
    // Request signing (optional)
    // wantAssertionsSigned: true,
    // wantMessageSigned: true,
    // Additional options
    acceptedClockSkewMs: process.env.CLOCK_SKEW_MS
      ? parseInt(process.env.CLOCK_SKEW_MS)
      : -1,
  },
  (profile, done) => {
    // This callback is called after successful SAML authentication
    // profile contains attributes from the IdP
    console.log("SAML profile received:", profile);
    return done(null, profile);
  }
);

passport.use("saml", samlStrategy);

// Home page
app.get("/", (req, res) => {
  if (req.user) {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>SAML SP - Logged In</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
          pre { background: #f5f5f5; padding: 15px; border-radius: 5px; overflow-x: auto; }
          .user-info { margin: 20px 0; }
          a { color: #007bff; text-decoration: none; }
          a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <h2>✓ SAML Authentication Successful</h2>
        <div class="user-info">
          <h3>SAML Attributes:</h3>
          <pre>${JSON.stringify(req.user, null, 2)}</pre>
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
        <title>SAML SP - Login</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }
          a { display: inline-block; padding: 15px 30px; background: #007bff; color: white; 
              text-decoration: none; border-radius: 5px; font-size: 18px; }
          a:hover { background: #0056b3; }
        </style>
      </head>
      <body>
        <h1>SAML Service Provider</h1>
        <p>Click below to login with SAML SSO</p>
        <a href="/login">Login with SAML SSO</a>
        <p style="margin-top: 20px;"><a href="/metadata">View SP Metadata</a></p>
      </body>
      </html>
    `);
  }
});

// Login - initiate SAML authentication
app.get(
  "/login",
  passport.authenticate("saml", {
    failureRedirect: "/",
    failureFlash: true,
  }),
  (req, res) => {
    res.redirect("/");
  }
);

// Assert - handle SAML response (POST from IdP)
app.post(
  "/assert",
  passport.authenticate("saml", {
    failureRedirect: "/",
    failureFlash: true,
  }),
  (req, res) => {
    console.log("SAML authentication successful");
    res.redirect("/");
  }
);

// SAML SP Metadata endpoint (IdP needs this to configure your SP)
app.get("/metadata", (req, res) => {
  try {
    const samlStrategyInstance = passport._strategy("saml");
    const metadata = samlStrategyInstance.generateServiceProviderMetadata(
      process.env.SP_CERT || null, // Your SP public cert (if signing)
      process.env.SP_PRIVATE_KEY || null // Your SP private key (if signing)
    );

    res.type("application/xml");
    res.send(metadata);
  } catch (error) {
    console.error("Error generating metadata:", error);
    res.status(500).send(`Error generating metadata: ${error.message}`);
  }
});

// Logout
app.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      console.error("Error during logout:", err);
    }
    req.session.destroy((err) => {
      if (err) {
        console.error("Error destroying session:", err);
      }
      res.redirect("/");
    });
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

// Start server
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`\n🚀 SAML Service Provider running at http://localhost:${PORT}`);
  console.log(`📋 SP Metadata available at http://localhost:${PORT}/metadata`);
  console.log(`📝 Make sure to configure .env file with your IdP settings\n`);
});

