# Access Governance and Identity Compliance System

A comprehensive **Access Governance System** built with **Keycloak IAM** that enables organizations to monitor, manage, and control user access in a centralized manner.

## 🎯 Project Overview

This system provides:
- **Secure Authentication** via Keycloak SSO
- **Role-Based Access Control (RBAC)**
- **User Lifecycle Management** (onboarding/offboarding)
- **Real-time Audit & Reporting**
- **Access Governance Dashboard**
- **Session Monitoring**
- **Compliance Reporting**

## 📋 Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Architecture](#architecture)
- [Screenshots](#screenshots)

## ✨ Features

### 🔐 Identity and Access Management
- User creation, update, and deletion
- Role assignment and removal
- User enable/disable functionality
- Password management

### 🕵️ Access Governance Dashboard
- Real-time user overview
- Role and permission visualization
- Access history tracking
- Session monitoring (active sessions, login location, device)

### 📊 Audit & Reporting
- Comprehensive audit logs
- Login attempt tracking
- Failed login reports
- User activity logs
- Permission change logs
- Compliance reports

### ⚙️ Keycloak Integration
- Keycloak Admin REST API integration
- Custom Keycloak policies
- Identity Governance rules
- Event logging

## 🛠 Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Keycloak Admin Client** - Keycloak integration
- **MySQL** - Database for audit logs
- **Sequelize** - ORM

### Frontend
- **React** - UI framework
- **React Router** - Routing
- **Axios** - HTTP client
- **React Icons** - Icons

### Infrastructure
- **Keycloak** - Identity and Access Management
- **MySQL** - Database

## 📁 Project Structure

```
IAM Project_!
├── server/
│   ├── config/
│   │   ├── database.js          # Database configuration
│   │   └── keycloak.js          # Keycloak Admin client
│   ├── models/
│   │   ├── AuditLog.js          # Audit log model
│   │   └── Session.js           # Session model
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── users.js             # User management routes
│   │   ├── roles.js             # Role management routes
│   │   ├── audit.js             # Audit log routes
│   │   ├── sessions.js          # Session routes
│   │   └── governance.js        # Governance routes
│   ├── utils/
│   │   └── helpers.js           # Helper functions
│   ├── migrations/
│   │   └── 001_create_tables.sql # Database schema
│   └── index.js                 # Server entry point
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   └── Layout.js        # Main layout component
│       ├── pages/
│       │   ├── Dashboard.js     # Dashboard page
│       │   ├── Users.js         # User management page
│       │   ├── Roles.js         # Role management page
│       │   ├── AuditLogs.js     # Audit logs page
│       │   ├── Sessions.js      # Sessions page
│       │   └── Governance.js    # Governance page
│       ├── services/
│       │   └── api.js           # API service
│       ├── App.js               # Main app component
│       └── index.js             # React entry point
├── keycloak-setup.md            # Keycloak setup guide
├── package.json                 # Backend dependencies
└── README.md                    # This file
```

## 🚀 Installation

### Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- Keycloak Server (v20 or higher)
- npm or yarn

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd "IAM Project_!"
```

### Step 2: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### Step 3: Set Up Keycloak

Follow the instructions in [keycloak-setup.md](./keycloak-setup.md) to:
1. Install and start Keycloak
2. Create the `access-governance` realm
3. Create admin client
4. Configure roles and users

### Step 4: Set Up Database

1. Create MySQL database:
```sql
CREATE DATABASE access_governance;
```

2. Run the migration script:
```bash
mysql -u root -p access_governance < server/migrations/001_create_tables.sql
```

Or use MySQL Workbench to import the SQL file.

### Step 5: Configure Environment Variables

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update `.env` with your configuration:
```env
PORT=5000
NODE_ENV=development

KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=access-governance
KEYCLOAK_CLIENT_ID=admin-cli
KEYCLOAK_CLIENT_SECRET=your-client-secret-here

DB_HOST=localhost
DB_PORT=3306
DB_NAME=access_governance
DB_USER=root
DB_PASSWORD=your-password
```

## 🎮 Usage

### Start the Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The backend API will be available at `http://localhost:5000`

### Start the Frontend

```bash
cd client
npm start
```

The frontend will be available at `http://localhost:3000`

### Access the Dashboard

1. Open your browser and navigate to `http://localhost:3000`
2. You'll see the Access Governance Dashboard
3. Navigate through different sections:
   - **Dashboard**: Overview of users, roles, sessions, and audit logs
   - **Users**: Manage users (create, update, delete, enable/disable)
   - **Roles**: View and assign roles to users
   - **Audit Logs**: View all audit activities
   - **Sessions**: Monitor active user sessions
   - **Governance**: Access governance and compliance reports

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### Users
- `GET /api/users` - Get all users
- `GET /api/users/:userId` - Get user by ID
- `POST /api/users` - Create user
- `PUT /api/users/:userId` - Update user
- `DELETE /api/users/:userId` - Delete user
- `POST /api/users/:userId/disable` - Disable user
- `POST /api/users/:userId/enable` - Enable user

#### Roles
- `GET /api/roles` - Get all roles
- `GET /api/roles/user/:userId` - Get user roles
- `POST /api/roles/user/:userId/assign` - Assign role to user
- `POST /api/roles/user/:userId/remove` - Remove role from user

#### Audit Logs
- `GET /api/audit` - Get audit logs (with filters)
- `GET /api/audit/user/:userId` - Get user audit logs
- `GET /api/audit/statistics` - Get audit statistics
- `GET /api/audit/keycloak-events` - Get Keycloak events

#### Sessions
- `GET /api/sessions/active` - Get active sessions
- `GET /api/sessions/user/:userId` - Get user sessions
- `GET /api/sessions/:sessionId` - Get session by ID
- `DELETE /api/sessions/:sessionId` - Terminate session
- `GET /api/sessions/statistics/overview` - Get session statistics

#### Governance
- `GET /api/governance/overview` - Get governance overview
- `GET /api/governance/user/:userId/access-summary` - Get user access summary
- `GET /api/governance/compliance-report` - Get compliance report

## 🏗 Architecture

### System Architecture

```
┌─────────────────┐
│   React Client   │
│  (Port 3000)     │
└────────┬─────────┘
         │ HTTP/REST
         │
┌────────▼─────────┐
│  Express Server  │
│  (Port 5000)     │
└────────┬─────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐  ┌──▼──────┐
│MySQL  │  │Keycloak │
│Database│  │(Port    │
│        │  │ 8080)   │
└────────┘  └─────────┘
```

### Data Flow

1. **User Authentication**: Users authenticate via Keycloak
2. **Access Control**: Keycloak manages roles and permissions
3. **User Management**: Admin dashboard uses Keycloak Admin API
4. **Audit Logging**: All actions are logged to MySQL database
5. **Session Tracking**: Active sessions tracked in database
6. **Reporting**: Dashboard queries both Keycloak and database

## 📊 Database Schema

### audit_logs
- `id` - Primary key
- `userId` - Keycloak user ID
- `username` - Username
- `action` - Action type (LOGIN, LOGOUT, ROLE_ASSIGNED, etc.)
- `resource` - Resource affected
- `details` - JSON details
- `ipAddress` - IP address
- `userAgent` - User agent
- `status` - Status (SUCCESS, FAILED, PENDING)
- `timestamp` - Action timestamp

### sessions
- `id` - Primary key
- `userId` - Keycloak user ID
- `username` - Username
- `sessionId` - Unique session ID
- `ipAddress` - IP address
- `userAgent` - User agent
- `location` - Geographic location
- `loginTime` - Login timestamp
- `lastActivity` - Last activity timestamp
- `isActive` - Active status

## 🎓 Project Coverage

This project covers all IAM syllabus units:

| Unit | Topic | Coverage |
|------|-------|----------|
| 1 | IAM Introduction, RBAC | ✅ Yes |
| 2 | Access Management | ✅ Yes |
| 3 | Directory & LDAP | ✅ Optional |
| 4 | Access Control, Password Management | ✅ Yes |
| 5 | Governance, Risk, Compliance | ✅ 100% (Main Part) |
| 6 | Identity Provisioning, Auditing | ✅ Yes |

## 🔒 Security Features

- Secure authentication via Keycloak
- Role-based access control
- Audit logging for all actions
- Session management
- IP address tracking
- Failed login attempt monitoring

## 📝 License

MIT License

## 👥 Authors

- Your Name/Team

## 🙏 Acknowledgments

- Keycloak Community
- React Team
- Express.js Team

---

**Note**: This is a comprehensive Access Governance System project suitable for academic submission, viva, and real-world implementation.

