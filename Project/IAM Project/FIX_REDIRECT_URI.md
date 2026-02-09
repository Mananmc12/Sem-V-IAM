# Fix "Invalid parameter: redirect_uri" Error

## Problem

You're seeing this error from Keycloak:

```
Invalid parameter: redirect_uri
```

This happens when the redirect URI your application sends doesn't match what's configured in Keycloak.

## Solution

### Step 1: Check Current Redirect URIs

The portals use these redirect URIs:

- **Student Portal:** `http://localhost:3001/*`
- **Teacher Portal:** `http://localhost:3002/*`
- **Admin Portal:** `http://localhost:3000/*` (if using SSO)

### Step 2: Configure Keycloak Clients

1. **Open Keycloak Admin Console:**

   - Go to http://localhost:8080
   - Login: `admin` / `admin`

2. **Select Realm:**

   - Make sure `college-iam` is selected (top left dropdown)

3. **Go to Clients:**

   - Click **Clients** in the left sidebar

4. **Configure Student Portal Client:**

   - Click on `student-portal`
   - Go to **Settings** tab
   - Find **Valid redirect URIs**
   - Add/verify these URIs (one per line):
     ```
     http://localhost:3001/*
     http://localhost:3001
     ```
   - Find **Web origins**
   - Add/verify:
     ```
     http://localhost:3001
     ```
   - Click **Save**

5. **Configure Teacher Portal Client:**

   - Click on `teacher-portal`
   - Go to **Settings** tab
   - Find **Valid redirect URIs**
   - Add/verify these URIs (one per line):
     ```
     http://localhost:3002/*
     http://localhost:3002
     ```
   - Find **Web origins**
   - Add/verify:
     ```
     http://localhost:3002
     ```
   - Click **Save**

6. **Configure Admin Portal Client (if using SSO):**
   - Click on `admin-portal`
   - Go to **Settings** tab
   - Find **Valid redirect URIs**
   - Add/verify these URIs (one per line):
     ```
     http://localhost:3000/*
     http://localhost:3000
     ```
   - Find **Web origins**
   - Add/verify:
     ```
     http://localhost:3000
     ```
   - Click **Save**

## Important Notes

### Wildcard Usage

- Use `http://localhost:3001/*` (with wildcard) to match all paths
- The `*` at the end allows any path after the port number

### Exact Match Required

- Keycloak requires **exact match** (case-sensitive)
- `http://localhost:3001` is different from `http://localhost:3001/`
- Include both with and without trailing slash if needed

### Common Mistakes

❌ **Wrong:**

```
http://localhost:3001/  (trailing slash without wildcard)
https://localhost:3001/*  (https instead of http)
http://127.0.0.1:3001/*  (127.0.0.1 instead of localhost)
localhost:3001/*  (missing http://)
```

✅ **Correct:**

```
http://localhost:3001/*
http://localhost:3001
```

### Multiple URIs

You can add multiple redirect URIs (one per line):

```
http://localhost:3001/*
http://localhost:3001
http://localhost:3001/dashboard
http://localhost:3001/callback
```

## Verification

After updating the configuration:

1. **Save the client settings** in Keycloak
2. **Clear browser cache** or use incognito/private mode
3. **Restart the portal** (stop and start again)
4. **Try logging in again**

## Troubleshooting

### Still Getting Error?

1. **Check the exact error message:**

   - Look at the full error in browser console (F12)
   - Note the exact redirect_uri that's being rejected

2. **Verify the URI matches exactly:**

   - Check for typos
   - Check for http vs https
   - Check for localhost vs 127.0.0.1
   - Check for trailing slashes

3. **Check Keycloak logs:**

   ```bash
   docker-compose logs keycloak | grep redirect
   ```

4. **Test with exact URI:**
   - Copy the exact URI from the error message
   - Add it to Keycloak client's Valid redirect URIs
   - Save and try again

### Alternative: Use Exact URI

If wildcards don't work, you can use the exact redirect URI:

1. **Check browser console** for the exact redirect URI being used
2. **Copy that exact URI**
3. **Add it to Keycloak** (without wildcard)
4. **Save and retry**

## Quick Fix Checklist

- [ ] Keycloak is running (http://localhost:8080)
- [ ] Realm `college-iam` is selected
- [ ] Client exists (`student-portal`, `teacher-portal`)
- [ ] Valid redirect URIs include `http://localhost:XXXX/*` (with wildcard)
- [ ] Valid redirect URIs include `http://localhost:XXXX` (without wildcard)
- [ ] Web origins include `http://localhost:XXXX`
- [ ] Settings are saved
- [ ] Browser cache is cleared
- [ ] Portal is restarted

## Example Configuration

### Student Portal Client Settings:

```
Client ID: student-portal
Access type: public
Valid redirect URIs:
  http://localhost:3001/*
  http://localhost:3001
Web origins:
  http://localhost:3001
```

### Teacher Portal Client Settings:

```
Client ID: teacher-portal
Access type: public
Valid redirect URIs:
  http://localhost:3002/*
  http://localhost:3002
Web origins:
  http://localhost:3002
```

## Still Having Issues?

If you're still getting the error after following these steps:

1. Check the browser console (F12) for the exact redirect_uri being sent
2. Verify it matches exactly what's in Keycloak (including protocol, host, port, and path)
3. Make sure there are no extra spaces or characters
4. Try adding the exact URI from the error message to Keycloak
