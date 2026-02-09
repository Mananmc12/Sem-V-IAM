# Keycloak Express Applications

This project contains two Express.js applications that both redirect to the same dashboard page after successful authentication. **Currently running in demo mode** - no Keycloak required!

## 🏗️ Project Structure

- **App A** (`app-a.js`) - Runs on port 3000, Client ID: `app-a`
- **App Theta** (`app-theta.js`) - Runs on port 3001, Client ID: `app-theta`
- **Shared Dashboard** - Both apps redirect to `/dashboard` after login

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Both Applications

**Option 1: Run Both Simultaneously**

```bash
npm run start:both
```

**Option 2: Run Separately**

**Terminal 1 - App A (Port 3000):**

```bash
npm run start:app-a
```

**Terminal 2 - App Theta (Port 3001):**

```bash
npm run start:app-theta
```

## 🌐 Access URLs

- **App A**: http://localhost:3000
- **App Theta**: http://localhost:3001
- **Dashboard**: Both apps redirect to `/dashboard` after login

## 🔐 Current Status: Demo Mode ✅

**Both applications are now working perfectly in demo mode!**

- ✅ **No Keycloak required** - Apps run independently
- ✅ **Mock authentication** - Login with demo user credentials
- ✅ **Shared dashboard** - Both apps redirect to the same dashboard
- ✅ **Session management** - Proper login/logout functionality
- ✅ **Ready for Keycloak** - Easy to enable when needed

## 📱 Features

- ✅ **Single Sign-On**: Login once, access both apps
- ✅ **Shared Dashboard**: Both apps redirect to the same dashboard
- ✅ **User Information**: Display user details
- ✅ **Session Management**: Secure session handling
- ✅ **Logout**: Proper logout functionality
- ✅ **Responsive UI**: Modern, clean interface
- ✅ **Demo Mode**: Works immediately without external dependencies

## 🔧 Configuration

### Current Demo Mode

- **Authentication**: Mock user authentication
- **User**: testuser@example.com
- **Session**: 10-minute timeout
- **No external dependencies**

### Future Keycloak Integration

When you're ready to enable Keycloak:

1. Start Keycloak server on port 8080
2. Import your `demo.json` configuration
3. Uncomment Keycloak code in both apps
4. Apps will automatically switch to Keycloak authentication

## 🚨 Security Notes

1. **Demo mode**: Uses mock authentication for development
2. **Session secrets**: Change in production
3. **HTTPS**: Enable in production
4. **Keycloak**: Enable for production authentication

## 🐛 Troubleshooting

### Demo Mode (Current)

- ✅ **Apps start immediately** - No external dependencies
- ✅ **Login works** - Mock authentication enabled
- ✅ **Dashboard accessible** - After successful login

### Keycloak Mode (Future)

1. **Keycloak not running**: Ensure Keycloak is accessible at `http://localhost:8080`
2. **Port conflicts**: Make sure ports 3000 and 3001 are available
3. **Configuration**: Verify Keycloak client settings

## 📚 Dependencies

- `express`: Web framework
- `express-session`: Session management
- `dotenv`: Environment variable management
- `nodemon`: Development auto-reload (dev dependency)

## 🔄 Workflow

1. User visits either app (A or Theta)
2. Clicks "Login (Demo Mode)"
3. Gets authenticated with mock user
4. Redirected to `/dashboard`
5. Dashboard shows user info and app details
6. User can logout from either app

## 🎯 **Ready to Test!**

Both applications are now working and ready to use:

1. **Start the apps**: `npm run start:both`
2. **Visit App A**: http://localhost:3000
3. **Visit App Theta**: http://localhost:3001
4. **Test login**: Click "Login (Demo Mode)" on either app
5. **View dashboard**: Both redirect to the same dashboard

**No more 404 errors!** 🎉
