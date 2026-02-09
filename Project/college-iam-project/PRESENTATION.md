## Slide 1 — Title

- **SSO with Provisioning & Deprovisioning**
- **College IAM System** (Keycloak + Node.js + React)

---

## Slide 2 — Overview

- Single Sign-On for multiple services
- Admin dashboard to provision & deprovision users
- Key technologies: Keycloak (IdP), Express backend, React frontend

---

## Slide 3 — Architecture (concise)

- Keycloak (IdP)
- Frontend (SPA) — Authorization Code + PKCE
- Backend (Admin API) — validates tokens, calls Keycloak Admin API
- Postgres (Keycloak DB)

---

## Slide 4 — SSO Flow (PKCE)

1. Frontend creates `code_verifier` and `code_challenge`.
2. Redirect to Keycloak with `response_type=code` and `code_challenge`.
3. Keycloak redirects back with `?code=...`.
4. Frontend exchanges `code` for `access_token` at Keycloak token endpoint.

---

## Slide 5 — Provisioning (short)

- Admin clicks "Provision User" → frontend POST `/api/users/provision` with attributes.
- Backend verifies admin token → obtains admin client token (client_credentials) → creates user via Keycloak Admin API → assigns role.

---

## Slide 6 — Deprovisioning (short)

- Disable: Backend updates user `enabled: false`.
- Delete: Backend deletes user via Keycloak Admin API.

---

## Slide 7 — Keycloak Client Essentials

- `iam-frontend-client`: Public SPA, Standard Flow (Authorization Code), Redirect URI `http://localhost:3001`.
- `iam-admin-client`: Confidential, Service Account enabled, client secret used by backend for admin calls.

---

## Slide 8 — Run & Test (quick)

```powershell
cd C:\Desktop\SEM-V\IAM\Project\college-iam-project\backend
npm install
cd ..
docker-compose up --build
```

- Open `http://localhost:3001` → Login with SSO → Provision user

---

## Slide 9 — Quick Troubleshooting

- `unauthorized_client` → enable Standard Flow for frontend client and use PKCE.
- Backend 401 → ensure frontend sends `Authorization: Bearer <token>` and user has `admin` role.

---

## Slide 10 — Contact / Files

- Main files: `frontend/src/App.js`, `backend/server.js`, `docker-compose.yml`, `README.md`
