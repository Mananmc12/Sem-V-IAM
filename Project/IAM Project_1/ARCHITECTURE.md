# System Architecture Documentation

## 1. System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │         React Admin Dashboard (Port 3000)                 │   │
│  │  - Dashboard Overview                                     │   │
│  │  - User Management UI                                     │   │
│  │  - Role Management UI                                     │   │
│  │  - Audit Logs Viewer                                     │   │
│  │  - Session Monitor                                        │   │
│  │  - Governance Reports                                     │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST API
                              │
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                           │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │      Express.js Backend Server (Port 5000)               │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │   │
│  │  │  Auth Routes │  │ User Routes │  │ Role Routes  │   │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │   │
│  │  │ Audit Routes │  │Session Routes│  │Gov. Routes   │   │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
┌───────────────────▼───┐   ┌───────────▼──────────────┐
│   DATA LAYER          │   │   IDENTITY LAYER         │
│                       │   │                          │
│  ┌─────────────────┐   │   │  ┌────────────────────┐  │
│  │  MySQL Database│   │   │  │   Keycloak IAM    │  │
│  │                │   │   │  │   (Port 8080)      │  │
│  │  - audit_logs │   │   │  │                    │  │
│  │  - sessions    │   │   │  │  - User Management│  │
│  └─────────────────┘   │   │  │  - Role Management│  │
│                        │   │  │  - Authentication │  │
│                        │   │  │  - Authorization  │  │
│                        │   │  │  - SSO           │  │
│                        │   │  └────────────────────┘  │
│                        │   │                          │
└────────────────────────┘   └──────────────────────────┘
```

## 2. Component Architecture

### 2.1 Frontend Components

```
App.js
├── Layout
│   ├── Sidebar Navigation
│   └── Top Header
└── Routes
    ├── Dashboard
    │   ├── Statistics Cards
    │   └── Recent Activity
    ├── Users
    │   ├── Users Table
    │   └── User Modal (Create/Edit)
    ├── Roles
    │   ├── Roles List
    │   └── Role Assignment UI
    ├── AuditLogs
    │   ├── Filters
    │   └── Audit Table
    ├── Sessions
    │   ├── Session Statistics
    │   └── Active Sessions Table
    └── Governance
        ├── Overview Cards
        └── Compliance Report
```

### 2.2 Backend Components

```
server/
├── index.js (Entry Point)
├── config/
│   ├── database.js (Sequelize ORM)
│   └── keycloak.js (Keycloak Admin Client)
├── models/
│   ├── AuditLog.js
│   └── Session.js
├── routes/
│   ├── auth.js
│   ├── users.js
│   ├── roles.js
│   ├── audit.js
│   ├── sessions.js
│   └── governance.js
└── utils/
    └── helpers.js
```

## 3. Data Flow Diagrams

### 3.1 User Creation Flow

```
User Action (Frontend)
    │
    ▼
POST /api/users
    │
    ▼
Express Route Handler
    │
    ├──► Keycloak Admin API
    │    └──► Create User in Keycloak
    │
    └──► MySQL Database
         └──► Log to audit_logs
    │
    ▼
Response to Frontend
```

### 3.2 Role Assignment Flow

```
Admin Action (Frontend)
    │
    ▼
POST /api/roles/user/:id/assign
    │
    ▼
Express Route Handler
    │
    ├──► Keycloak Admin API
    │    └──► Assign Role to User
    │
    └──► MySQL Database
         └──► Log ROLE_ASSIGNED action
    │
    ▼
Response to Frontend
```

### 3.3 Authentication Flow

```
User Login Request
    │
    ▼
Keycloak Authentication
    │
    ├──► Validate Credentials
    ├──► Generate Token
    └──► Create Session
    │
    ▼
POST /api/auth/session
    │
    ▼
Express Route Handler
    │
    └──► MySQL Database
         ├──► Create Session Record
         └──► Log LOGIN action
    │
    ▼
Response with Session Info
```

## 4. Use Case Diagram

```
┌─────────────┐
│   Admin     │
└──────┬──────┘
       │
       ├──► Manage Users (Create, Update, Delete)
       ├──► Assign/Remove Roles
       ├──► View Audit Logs
       ├──► Monitor Sessions
       └──► Generate Compliance Reports

┌─────────────┐
│   System    │
└──────┬──────┘
       │
       ├──► Authenticate Users (via Keycloak)
       ├──► Authorize Access (RBAC)
       ├──► Log All Activities
       └──► Track Sessions
```

## 5. Entity Relationship Diagram (ERD)

```
┌─────────────────┐
│   audit_logs    │
├─────────────────┤
│ id (PK)         │
│ userId          │
│ username        │
│ action          │
│ resource        │
│ details         │
│ ipAddress       │
│ userAgent       │
│ status          │
│ timestamp       │
└─────────────────┘

┌─────────────────┐
│    sessions     │
├─────────────────┤
│ id (PK)         │
│ userId          │
│ username        │
│ sessionId (UK)  │
│ ipAddress       │
│ userAgent       │
│ location        │
│ loginTime       │
│ lastActivity    │
│ isActive        │
└─────────────────┘

Note: Users and Roles are managed in Keycloak, not in MySQL
```

## 6. Sequence Diagram - Complete User Management

```
Admin          Frontend        Backend         Keycloak        Database
  │                │               │               │               │
  │──Create User──►│               │               │               │
  │                │──POST /users─►│               │               │
  │                │               │──Create User─►│               │
  │                │               │               │──User Created │
  │                │               │◄──User ID────│               │
  │                │               │──Log Audit───┼──────────────►│
  │                │               │               │               │
  │                │◄──Success─────│               │               │
  │◄──User Created─│               │               │               │
```

## 7. Deployment Architecture

### Development Environment
```
┌──────────────┐
│  Developer   │
│   Machine    │
│              │
│  React Dev   │──► http://localhost:3000
│  Server      │
└──────────────┘

┌──────────────┐
│  Developer   │
│   Machine    │
│              │
│  Node.js     │──► http://localhost:5000
│  Server      │
└──────────────┘

┌──────────────┐
│  Local/VM    │
│              │
│  Keycloak    │──► http://localhost:8080
│  MySQL       │──► localhost:3306
└──────────────┘
```

### Production Environment (Recommended)
```
┌─────────────────┐
│   Load Balancer │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼────┐
│React  │ │React  │
│App 1  │ │App 2  │
└───┬───┘ └──┬────┘
    │        │
    └───┬────┘
        │
┌───────▼────────┐
│  API Gateway    │
└───────┬────────┘
        │
    ┌───┴───┐
    │       │
┌───▼───┐ ┌─▼────┐
│Node.js│ │Node  │
│API 1  │ │API 2 │
└───┬───┘ └─┬────┘
    │       │
    └───┬───┘
        │
┌───────▼────────┐
│   Keycloak     │
│   Cluster      │
└───────┬────────┘
        │
┌───────▼────────┐
│  MySQL Master  │
│  + Replicas    │
└────────────────┘
```

## 8. Security Architecture

```
┌─────────────────────────────────────┐
│      Security Layers                │
├─────────────────────────────────────┤
│ 1. Keycloak Authentication          │
│    - OAuth 2.0 / OpenID Connect     │
│    - JWT Tokens                     │
│    - Password Policies              │
│                                     │
│ 2. Role-Based Access Control        │
│    - Realm Roles                    │
│    - Client Roles                   │
│    - Composite Roles                │
│                                     │
│ 3. API Security                     │
│    - Client Credentials             │
│    - Token Validation               │
│    - Rate Limiting (Future)         │
│                                     │
│ 4. Audit & Compliance               │
│    - All actions logged             │
│    - IP tracking                    │
│    - Failed login monitoring        │
│                                     │
│ 5. Session Management               │
│    - Session timeout               │
│    - Concurrent session control     │
│    - Session termination            │
└─────────────────────────────────────┘
```

## 9. Integration Points

### Keycloak Integration
- **Admin REST API**: User and role management
- **Token Endpoint**: Authentication
- **Events API**: Audit event retrieval
- **Sessions API**: Session management

### Database Integration
- **Sequelize ORM**: Database abstraction
- **Connection Pooling**: Performance optimization
- **Migrations**: Schema versioning

### Frontend Integration
- **REST API**: HTTP/JSON communication
- **Axios**: HTTP client with interceptors
- **React Router**: Client-side routing

## 10. Scalability Considerations

1. **Horizontal Scaling**: Stateless API servers
2. **Database**: Read replicas for audit queries
3. **Keycloak**: Cluster mode for high availability
4. **Caching**: Redis for session data (future)
5. **Load Balancing**: Nginx or cloud load balancer

---

This architecture supports the full Access Governance System requirements and provides a solid foundation for production deployment.

