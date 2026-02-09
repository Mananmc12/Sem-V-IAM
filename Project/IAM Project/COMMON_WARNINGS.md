# Common Warnings and Errors

## Source Map Errors (Harmless)

### Error Message

```
Source map error: Error: request failed with status 404
Resource URL: http://localhost:8080/resources/.../patternfly.min.css
Source Map URL: patternfly.min.css.map
```

### What It Means

- Keycloak is trying to load a CSS source map file that doesn't exist
- This is a **harmless warning** - it doesn't affect functionality
- Source maps are used for debugging CSS in development tools
- Keycloak's CSS files don't include source maps, but the browser still tries to load them

### Impact

- ✅ **No impact on functionality** - everything works normally
- ✅ **No impact on security** - just a missing file warning
- ✅ **No impact on performance** - just a failed HTTP request

### How to Handle

#### Option 1: Ignore It (Recommended)

- This is the simplest approach
- The warning is harmless and doesn't affect your application
- You can safely ignore it

#### Option 2: Suppress in Browser Console

If the warning is annoying during development:

**Chrome/Edge:**

1. Open DevTools (F12)
2. Go to Settings (gear icon)
3. Under "Sources", uncheck "Enable JavaScript source maps"
4. Refresh the page

**Firefox:**

1. Open DevTools (F12)
2. Go to Settings (gear icon)
3. Under "Advanced Settings", uncheck "Show original sources"
4. Refresh the page

**Note:** This will disable source maps for all sites, not just Keycloak.

#### Option 3: Filter Console Messages

Most browsers allow you to filter console messages:

- In Chrome/Edge: Use the filter box in the console
- Filter out messages containing "source map" or "404"

### Why This Happens

- Keycloak uses PatternFly CSS framework
- The CSS file references a source map that doesn't exist
- This is common with minified CSS files in production builds
- It's a Keycloak configuration issue, not your application

### Related Warnings

You might also see similar warnings for:

- Other CSS files in Keycloak
- JavaScript files (less common)
- Font files (rare)

All of these are harmless and can be ignored.

## React Keycloak Source Map Warnings (Webpack)

### Error Message

```
Failed to parse source map from '...node_modules/@react-keycloak/.../context.ts'
WARNING in ./node_modules/@react-keycloak/core/lib/context.js
```

### What It Means

- The `@react-keycloak` npm package references TypeScript source map files that don't exist in the published package
- This is a packaging issue with the npm package, not your code
- **Completely harmless** - doesn't affect functionality at all
- Webpack's source-map-loader tries to load these files and fails

### Impact

- ✅ **No impact on functionality** - everything works normally
- ✅ **No impact on security**
- ✅ **No impact on performance**
- ✅ **Just console noise** - can be safely ignored
- ✅ **App compiles successfully** - "webpack compiled with 9 warnings" means it still works

### How to Suppress (Optional)

**Option 1: Create .env file (Recommended)**

Create a file `student-portal/.env` and `teacher-portal/.env` with:

```
GENERATE_SOURCEMAP=false
```

This disables source map generation entirely, which will suppress these warnings.

**Option 2: Ignore It (Simplest)**

- These warnings are harmless
- Your app works perfectly fine
- You can safely ignore them
- They don't affect development or production

**Option 3: Filter in Browser Console**

- Use browser console filter to hide "source map" messages
- Doesn't affect webpack warnings, but cleans up browser console

### Why This Happens

- The `@react-keycloak` package is built from TypeScript
- The published npm package includes references to `.ts` source files
- But those source files aren't included in the package
- Webpack tries to load them for source maps and fails
- This is a known issue with the package

### Note

Even with these warnings, your application:

- ✅ Compiles successfully
- ✅ Runs correctly
- ✅ Works with Keycloak
- ✅ Has full functionality

## Other Common Warnings

### CORS Warnings

If you see CORS errors, check:

- Keycloak client Web origins are configured correctly
- Redirect URIs match exactly

### Favicon Warnings

If you see favicon warnings:

- Already handled in provisioning service
- Can be ignored for Keycloak (it's their UI)

### Network Errors

If you see network errors:

- Check if Keycloak is running: http://localhost:8080
- Check if services are running on correct ports
- Check browser console for specific error messages

## Summary

**Source map errors are harmless warnings that can be safely ignored.** They don't affect:

- ✅ Application functionality
- ✅ Security
- ✅ Performance
- ✅ User experience

Your IAM system will work perfectly fine despite these warnings.
