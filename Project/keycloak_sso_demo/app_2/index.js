import express from "express";
import session from "express-session";
import path from "path";
import { fileURLToPath } from "url";
import { getClientData } from "./auth.js";
import axios from "axios";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3002;
const app = express();

app.use(express.static(__dirname));

app.use(
  session({
    secret: "app2_secret",
    resave: false,
    saveUninitialized: true,
  })
);

// Home route
app.get("/", async (req, res) => {
  if (!req.session.tokenSet) {
    return res.sendFile(path.join(__dirname, "index.html"));
  }
  
  // Read the HTML file and inject user data
  const fs = await import("fs");
  let html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");

  // Replace placeholders with actual user data
  html = html.replace(
    'id="userName">User Name',
    `id="userName">${req.session.user?.preferred_username || "User"}`
  );
  html = html.replace(
    'id="userEmail">user@example.com',
    `id="userEmail">${req.session.user?.email || "user@example.com"}`
  );

  // Show welcome card and hide login card
  html = html.replace(
    'id="welcomeCard" style="display: none;"',
    'id="welcomeCard"'
  );
  html = html.replace(
    'id="loginCard"',
    'id="loginCard" style="display: none;"'
  );
  
  res.send(html);
});

// Login route
app.get("/login", async (req, res) => {
  try {
    const { client, code_verifier, code_challenge } = await getClientData();
    req.session.code_verifier = code_verifier;
    const authUrl = client.authorizationUrl({
      scope: "openid profile email",
      code_challenge,
      code_challenge_method: "S256",
    });
    res.redirect(authUrl);
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).send(`
      <h2>Keycloak Server Error</h2>
      <p>${error.message}</p>
      <p>Please make sure Keycloak is running at http://localhost:8080</p>
      <a href="/">Go back</a>
    `);
  }
});

// Callback route
app.get("/callback", async (req, res) => {
  try {
    const { client } = await getClientData();
    const params = client.callbackParams(req);
    const tokenSet = await client.callback(
      "http://localhost:3002/callback",
      params,
      { code_verifier: req.session.code_verifier }
    );
    req.session.tokenSet = tokenSet;

    const userinfo = await client.userinfo(tokenSet.access_token);
    req.session.user = userinfo;

    res.redirect("/");
  } catch (err) {
    console.error("Callback error:", err);
    res.status(500).send(`
      <h2>Login Failed</h2>
      <p>There was an error processing your login. Please try again.</p>
      <a href="/">Go back</a>
    `);
  }
});

// Logout route
app.get("/logout", (req, res) => {
  const idToken = req.session.tokenSet?.id_token;
  req.session.destroy(() => {
    let logoutUrl = `http://localhost:8080/realms/demo-realm/protocol/openid-connect/logout`;
    if (idToken) {
      logoutUrl += `?id_token_hint=${idToken}&post_logout_redirect_uri=http://localhost:3002/`;
    }
    res.redirect(logoutUrl);
  });
});

app.listen(PORT, () =>
  console.log(` App2 running on http://localhost:${PORT}`)
);
