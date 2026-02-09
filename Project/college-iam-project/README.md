# College IAM - SSO + Provisioning

Lightweight College Identity & Access Management example using Keycloak SSO, a Node.js admin backend, and a React frontend.

Overview

- Frontend: React SPA (admin dashboard) — provides UI to list/provision/deprovision users.
- Backend: Express API that talks to Keycloak Admin REST API to manage users and roles.
- SSO: Keycloak as identity provider; frontend authenticates users via Authorization Code + PKCE and sends access tokens to backend. Backend validates tokens via JWKS and requires the `admin` role for user-management endpoints.

Repository layout

- `docker-compose.yml` — orchestrates Postgres, Keycloak, backend, frontend.
- `backend/` — Node.js Express API (`server.js`), `package.json`.
- `frontend/` — React app (`src/App.js`), `package.json`.

Prerequisites

- Docker & Docker Compose
- Node.js (for local npm installs if you prefer not to build inside containers)

Keycloak configuration (important)

1. Start Keycloak (the compose file provides `quay.io/keycloak/keycloak:23.0`).
2. Create or use the realm `college-realm`.
3. Create two clients:

   - `iam-admin-client` (confidential)
     - Client type: Confidential
     - Service accounts enabled (so it can use client_credentials)
     - Copy client secret and set it in `docker-compose.yml` (already present in compose as `KEYCLOAK_CLIENT_SECRET`).
   - `iam-frontend-client` (public, SPA)
     - Client type: Public (no client secret) — or set as public in Keycloak to allow browser PKCE exchange.
     - Standard Flow Enabled (Authorization Code)
     - Valid Redirect URIs: `http://localhost:3001/*` or `http://localhost:3001`
     - Web Origins: `http://localhost:3001`
     - Allow PKCE (S256)

4. Create roles (realm-level) such as `admin`, `faculty`, `student`.
5. Create an admin user and assign them the `admin` realm role (or use Keycloak admin UI credentials configured in compose: `KEYCLOAK_ADMIN: admin` / `KEYCLOAK_ADMIN_PASSWORD: admin`).

How the SSO flow works in this project

- Frontend initiates Authorization Code + PKCE, redirects to Keycloak.
- Keycloak authenticates user and redirects back with `?code=...`.
- Frontend exchanges the code with Keycloak's token endpoint (PKCE) and receives `access_token` (stored in `localStorage` under `iam_access_token`).
- Frontend calls backend API endpoints and sends `Authorization: Bearer <access_token>`.
- Backend validates token signature against Keycloak JWKS and verifies token `iss` ends with `/realms/college-realm`. Backend enforces that the caller has the `admin` role for provisioning endpoints.

Running locally (recommended)

1. Install backend dependencies (on host or inside image build):

```powershell
cd C:\Desktop\SEM-V\IAM\Project\college-iam-project\backend
npm install
```

2. (Optional) Install frontend dependencies for local dev:

```powershell
cd C:\Desktop\SEM-V\IAM\Project\college-iam-project\frontend
npm install
```

3. Start everything via Docker Compose (build images):

```powershell
cd C:\Desktop\SEM-V\IAM\Project\college-iam-project
docker-compose up --build
```

4. Open the apps:

- Keycloak admin console: `http://localhost:8080` (use admin/admin to sign in initially)
- Frontend (dashboard): `http://localhost:3001`

Testing the SSO login

1. Visit `http://localhost:3001` and click **Login with SSO**.
2. Sign in with a Keycloak user who has the `admin` realm role.
3. After redirect back, the frontend will exchange the code for tokens and call `GET /api/users`.
4. If the token is valid and the user has `admin` role, the backend returns the user list; otherwise a 401 or 403 is returned.

Common issues & troubleshooting

- Error: unauthorized_client / implicit flow disabled —
  - Cause: implicit/`response_type=token` was used. Fix: ensure client has Standard Flow enabled and the app uses Authorization Code + PKCE (this repo implements PKCE).
- 401 from backend when calling `/api/users` —
  - Verify the access token is sent in `Authorization: Bearer <token>` header from the frontend (DevTools → Network).
  - Confirm token `iss` (issuer) and realm: tokens issued from `http://localhost:8080/realms/college-realm` are accepted by the backend even if backend uses a different internal hostname (backend validates `iss` endsWith `/realms/college-realm`).
  - Check backend logs — token verification errors are logged to stdout.
- 400/401 during token exchange (browser-based exchange) —
  - Ensure frontend client is public and configured for Standard Flow with PKCE, and that redirect URIs match exactly.
  - If you prefer confidential client flow, move the token exchange to the backend (the backend will need client secret and act as a trusted token exchanger).

Security notes & suggested improvements

- For production use, do not store access tokens in `localStorage`. Prefer using short-lived tokens and secure storage patterns.
- Prefer Authorization Code + PKCE for SPAs (this repo uses PKCE). For truly confidential flows, perform token exchange on server side.
- Validate token audiences and scopes more strictly in the backend (currently it verifies realm membership and roles).
- Add HTTPS for Keycloak and services in production.

Where to look in code

- `frontend/src/App.js` — PKCE helpers, `buildAuthUrlWithPKCE()`, `exchangeCodeForToken()`, `authFetch()` wrapper, login/logout UI.
- `backend/server.js` — Express endpoints; `verifyToken()` (JWKS + issuer check) and `requireAdminRole()`.

Need help?

- If SSO still fails, share the browser network logs for the token POST and the backend logs showing token verification errors. I can help move token exchange to the backend or adjust Keycloak client settings.

License

- MIT (use as you like)
