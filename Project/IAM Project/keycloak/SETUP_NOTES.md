# Keycloak Setup Notes

This directory contains notes and optional realm export files for Keycloak configuration.

## Quick Setup Checklist

After starting Keycloak with `docker-compose up -d`:

1. ✅ Create realm: `college-iam`
2. ✅ Create realm roles: `admin`, `student`, `teacher`
3. ✅ Create clients:
   - `admin-portal` (public, redirect: http://localhost:3000/\*)
   - `student-portal` (public, redirect: http://localhost:3001/\*)
   - `teacher-portal` (public, redirect: http://localhost:3002/\*)
   - `provisioning-service` (confidential, service account enabled)
4. ✅ Get client secret from `provisioning-service` client → Credentials tab
5. ✅ Assign service account roles to `provisioning-service`:
   - `realm-management` → `manage-users`
   - `realm-management` → `view-users`
   - `realm-management` → `query-users`

## Realm Export (Optional)

If you want to export your configured realm for backup or sharing:

1. In Keycloak admin console → Realm settings
2. Click "Export" tab
3. Select "Export" to download realm JSON
4. Save it here as `college-iam-realm.json`

To import:

1. In Keycloak admin console → Select realm → Import
2. Upload the JSON file

## Token Settings (Optional)

To test deprovisioning effects faster:

1. Realm settings → Tokens
2. Set "Access Token Lifespan" to a shorter duration (e.g., 5 minutes)
3. This makes disabled users lose access faster
