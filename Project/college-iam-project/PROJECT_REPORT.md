# Project Report: College IAM - SSO + Provisioning

**Title:** College Identity & Access Management (IAM) System with SSO and Provisioning  
**Author:** [Student Name]  
**Date:** November 2025

---

## Abstract

This project implements a centralized Identity and Access Management (IAM) system for a college environment. It utilizes Keycloak as the Identity Provider (IdP) to enable Single Sign-On (SSO) across applications. The system includes a React-based frontend dashboard for administrative tasks and a Node.js/Express backend that interfaces with Keycloak's Admin API. The primary goal is to demonstrate a secure, scalable, and efficient method for managing user identities, provisioning access, and maintaining security standards using modern protocols like OAuth 2.0 and OpenID Connect (OIDC) with PKCE.

---

## Report Body

### 1. Introduction

#### Purpose
The purpose of this project is to design and implement a robust Identity and Access Management system that addresses the security and usability challenges of modern educational institutions. It serves to demonstrate a working knowledge of high-speed digital design principles applied to secure software architecture, ensuring efficient authentication and authorization flows.

#### Problem Statement
Educational institutions often struggle with fragmented identity systems, where students and faculty need separate credentials for various portals (LMS, Library, Admin). This leads to:
- **Password Fatigue:** Users managing multiple passwords.
- **Security Risks:** Weak passwords and lack of centralized monitoring.
- **Administrative Overhead:** Manual provisioning and deprovisioning of accounts across multiple isolated systems.

#### Issues to be Addressed (Use Cases)
- **Centralized Authentication:** Users should log in once and access multiple applications (SSO).
- **Secure Access:** Implementation of industry-standard protocols (OAuth2, OIDC) to protect user credentials.
- **Automated Provisioning:** Streamlined creation of user accounts with appropriate roles (Student, Faculty, Admin).
- **Deprovisioning:** Efficient revocation of access when a user leaves the institution.

#### Deliverables
- **Keycloak IdP Configuration:** A fully configured Keycloak instance managing the `college-realm`.
- **Admin Dashboard (Frontend):** A React Single Page Application (SPA) for managing users.
- **IAM Backend API:** A Node.js service acting as an intermediary to securely communicate with Keycloak.
- **Infrastructure Code:** `docker-compose.yml` for orchestrating the entire stack.
- **Project Report & Documentation:** Detailed analysis and usage guide.

### 2. Scope and Relevance to SIEM

**Scope:**
The project covers the implementation of an authentication layer using Keycloak, a frontend for administration, and a backend for logic execution. It focuses on the "Identity" and "Access" pillars of IAM.

**Relevance to SIEM (Security Information and Event Management):**
Identity is the new perimeter. This project is highly relevant to SIEM because:
- **Centralized Logging:** Keycloak provides a single point of truth for all authentication events (logins, failures, logouts).
- **Audit Trails:** The system generates logs for administrative actions (user creation, role assignment), which can be ingested by SIEM tools (like Splunk or ELK) to detect anomalies.
- **Threat Detection:** Patterns like brute-force attacks or impossible travel can be detected at the IdP level before they reach individual applications.

### 3. Research Process, Findings, and Analysis

**Research Process:**
- **Protocol Selection:** Evaluated SAML vs. OIDC. OIDC was chosen for its modern support for mobile and web apps (SPAs).
- **Security Best Practices:** Researched "Authorization Code Flow with PKCE" (Proof Key for Code Exchange) as the recommended flow for public clients (SPAs) to prevent code interception attacks.
- **Tool Selection:** Compared Keycloak (Open Source) with Auth0 and Okta (SaaS). Keycloak was selected for data sovereignty and cost-effectiveness in an educational setting.

**Findings:**
- **PKCE is Critical:** For client-side apps, storing client secrets is insecure. PKCE ensures that the token exchange is secure without a client secret on the frontend.
- **Role-Based Access Control (RBAC):** Mapping Keycloak roles (`admin`, `student`) to application permissions simplifies authorization logic in the backend.

**Analysis:**
The implemented architecture decouples authentication from application logic. The frontend never sees the user's password, handling only tokens. The backend validates these tokens using JSON Web Key Sets (JWKS), ensuring that only legitimate requests from the IdP are processed.

### 4. Challenges Faced and Solutions

| Challenge | Solution |
|-----------|----------|
| **CORS Issues:** Frontend blocked from calling Keycloak. | Configured "Web Origins" in Keycloak client settings to allow `http://localhost:3001`. |
| **Token Storage:** Where to store tokens securely. | Used `localStorage` for demonstration but identified `HttpOnly` cookies as a production improvement. |
| **Client Secrets in SPA:** React cannot safely hold secrets. | Implemented "Public" client type in Keycloak with PKCE, removing the need for a secret on the frontend. |
| **Docker Networking:** Containers communicating. | Used Docker Compose with a shared network and service names (e.g., `postgres`, `keycloak`) for internal resolution. |

### 5. Market Alternatives & Comparison

**Alternatives:**
1.  **Auth0 / Okta:** Cloud-based IDaaS (Identity as a Service).
2.  **Microsoft Entra ID (Azure AD):** Enterprise-focused, integrated with Microsoft ecosystem.
3.  **Shibboleth:** Common in academia, uses SAML, harder to configure for modern apps.

**Why this Project (Keycloak) is Better:**
- **Cost:** Keycloak is free and open-source (no per-user licensing fees).
- **Control:** Full control over user data and infrastructure (GDPR compliance).
- **Customization:** Highly extensible via Service Provider Interfaces (SPIs).
- **Learning Value:** Provides deep insight into OIDC/OAuth2 flows compared to "black box" SaaS solutions.

### 6. Advantages & Limitations

**Advantages:**
- **Single Sign-On:** Improves user experience and reduces password fatigue.
- **Security:** Offloads authentication complexity to a dedicated, battle-tested provider.
- **Scalability:** Keycloak supports clustering and high availability.
- **Standardization:** Uses standard protocols, making it compatible with any OIDC-compliant application.

**Disadvantages (Limitations):**
- **Complexity:** Self-hosting requires maintenance (updates, backups, security patches).
- **Resource Intensity:** Keycloak (Java-based) can be memory-intensive compared to lightweight auth services.
- **Learning Curve:** Configuring realms, clients, and mappers requires specific domain knowledge.

---

## References

1.  **Keycloak Documentation:** [https://www.keycloak.org/documentation](https://www.keycloak.org/documentation)
2.  **OAuth 2.0 Authorization Code Flow with PKCE:** [https://oauth.net/2/pkce/](https://oauth.net/2/pkce/)
3.  **OpenID Connect Core 1.0:** [https://openid.net/specs/openid-connect-core-1_0.html](https://openid.net/specs/openid-connect-core-1_0.html)
4.  **Docker Documentation:** [https://docs.docker.com/](https://docs.docker.com/)

---

## Appendices

### A. Infrastructure Configuration (`docker-compose.yml`)
```yaml
version: '3'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: keycloak
      POSTGRES_USER: keycloak
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  keycloak:
    image: quay.io/keycloak/keycloak:23.0
    command: start-dev
    environment:
      KC_DB: postgres
      KC_DB_URL: jdbc:postgresql://postgres:5432/keycloak
      KC_DB_USERNAME: keycloak
      KC_DB_PASSWORD: password
      KEYCLOAK_ADMIN: admin
      KEYCLOAK_ADMIN_PASSWORD: admin
    ports:
      - "8080:8080"
    depends_on:
      - postgres

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      KEYCLOAK_URL: http://keycloak:8080
      KEYCLOAK_REALM: college-realm
      KEYCLOAK_CLIENT_ID: iam-admin-client
      KEYCLOAK_CLIENT_SECRET: <YOUR_SECRET>
    depends_on:
      - keycloak

  frontend:
    build: ./frontend
    ports:
      - "3001:3000"
    depends_on:
      - backend

volumes:
  postgres_data:
```

### B. Backend Token Verification (Snippet)
```javascript
// backend/server.js
const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    // Verify against Keycloak JWKS
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: 'iam-frontend-client', 
    });
    req.user = ticket.getPayload();
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};
```
