# How to Suppress Source Map Warnings

## Problem

You're seeing webpack warnings like:

```
Failed to parse source map from '...node_modules/@react-keycloak/.../context.ts'
WARNING in ./node_modules/@react-keycloak/core/lib/context.js
```

These are harmless but can clutter your console.

## Solution: Disable Source Maps

### For Student Portal

Create a file `student-portal/.env` with:

```
GENERATE_SOURCEMAP=false
```

### For Teacher Portal

Create a file `teacher-portal/.env` with:

```
GENERATE_SOURCEMAP=false
```

### After Creating .env Files

1. **Stop the portals** (Ctrl+C)
2. **Restart them:**
   ```bash
   start-student-portal.bat
   start-teacher-portal.bat
   ```

The warnings should now be gone.

## Alternative: Just Ignore Them

These warnings are **completely harmless** and don't affect:

- ✅ Application functionality
- ✅ Performance
- ✅ Security
- ✅ User experience

You can safely ignore them if you prefer to keep source maps enabled for debugging your own code.

## What This Does

Setting `GENERATE_SOURCEMAP=false`:

- ✅ Suppresses source map warnings from node_modules
- ✅ Reduces console noise
- ❌ Disables source maps for your own code (makes debugging slightly harder)

## Recommendation

**For development:** Keep source maps enabled (ignore the warnings)
**For production builds:** Source maps are disabled by default anyway

The warnings are harmless, so it's up to your preference!
