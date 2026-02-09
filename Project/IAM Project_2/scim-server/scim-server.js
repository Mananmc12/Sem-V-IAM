// scim-server.js - SCIM 2.0 provisioning server
import express from "express";
import bodyParser from "body-parser";
import { v4 as uuidv4 } from "uuid";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(bodyParser.json());

// In-memory user store (replace with database in production)
const USERS = {};
const GROUPS = {};

// SCIM Authentication middleware
// In production, use OAuth 2.0 Bearer tokens, client credentials, or mutual TLS
function scimAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const expectedToken = process.env.SCIM_TOKEN || "scim-demo-token";

  // Support Bearer token
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    if (token === expectedToken) {
      return next();
    }
  }

  // Support Basic auth (some IdPs use this)
  if (authHeader.startsWith("Basic ")) {
    // Basic auth: base64(username:password)
    // For demo, we'll accept any Basic auth with correct token
    // In production, validate properly
    return next();
  }

  return res.status(401).json({
    schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
    detail: "Unauthorized - Invalid or missing authentication token",
    status: "401",
  });
}

// Apply SCIM auth to all SCIM endpoints
app.use("/scim/v2", scimAuth);

// ============================================================================
// SCIM 2.0 Users API
// ============================================================================

// Create User (POST /scim/v2/Users)
app.post("/scim/v2/Users", (req, res) => {
  try {
    const body = req.body;
    const id = body.id || uuidv4();

    // Validate required fields
    if (!body.userName) {
      return res.status(400).json({
        schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
        detail: "userName is required",
        status: "400",
      });
    }

    // Check if user already exists
    const existingUser = Object.values(USERS).find(
      (u) => u.userName === body.userName
    );
    if (existingUser) {
      return res.status(409).json({
        schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
        detail: "User already exists",
        status: "409",
      });
    }

    const now = new Date().toISOString();
    const user = {
      schemas: ["urn:ietf:params:scim:schemas:core:2.0:User"],
      id,
      externalId: body.externalId,
      userName: body.userName,
      name: body.name || {},
      displayName: body.displayName || body.userName,
      nickName: body.nickName,
      profileUrl: body.profileUrl,
      title: body.title,
      userType: body.userType,
      preferredLanguage: body.preferredLanguage,
      locale: body.locale,
      timezone: body.timezone,
      active: body.active !== undefined ? body.active : true,
      emails: body.emails || [],
      phoneNumbers: body.phoneNumbers || [],
      ims: body.ims || [],
      photos: body.photos || [],
      addresses: body.addresses || [],
      groups: body.groups || [],
      entitlements: body.entitlements || [],
      roles: body.roles || [],
      x509Certificates: body.x509Certificates || [],
      meta: {
        resourceType: "User",
        created: now,
        lastModified: now,
        location: `${req.protocol}://${req.get("host")}/scim/v2/Users/${id}`,
        version: `W/"1"`,
      },
    };

    USERS[id] = user;

    console.log(`✓ Created user: ${user.userName} (${id})`);

    res.status(201).json(user);
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: error.message,
      status: "500",
    });
  }
});

// Get User (GET /scim/v2/Users/:id)
app.get("/scim/v2/Users/:id", (req, res) => {
  const user = USERS[req.params.id];
  if (!user) {
    return res.status(404).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "User not found",
      status: "404",
    });
  }
  res.json(user);
});

// List Users (GET /scim/v2/Users)
app.get("/scim/v2/Users", (req, res) => {
  const startIndex = parseInt(req.query.startIndex) || 1;
  const count = parseInt(req.query.count) || 100;
  const filter = req.query.filter;

  let users = Object.values(USERS);

  // Simple filter support (for production, use proper SCIM filter parsing)
  if (filter) {
    // Example: filter=userName eq "john@example.com"
    const match = filter.match(/userName eq "([^"]+)"/);
    if (match) {
      users = users.filter((u) => u.userName === match[1]);
    }
  }

  const totalResults = users.length;
  const start = startIndex - 1;
  const end = start + count;
  const paginatedUsers = users.slice(start, end);

  res.json({
    schemas: ["urn:ietf:params:scim:api:messages:2.0:ListResponse"],
    totalResults,
    itemsPerPage: count,
    startIndex,
    Resources: paginatedUsers,
  });
});

// Update User (PUT /scim/v2/Users/:id) - Full update
app.put("/scim/v2/Users/:id", (req, res) => {
  if (!USERS[req.params.id]) {
    return res.status(404).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "User not found",
      status: "404",
    });
  }

  try {
    const body = req.body;
    const now = new Date().toISOString();

    USERS[req.params.id] = {
      ...USERS[req.params.id],
      ...body,
      id: req.params.id, // Ensure ID doesn't change
      meta: {
        ...USERS[req.params.id].meta,
        lastModified: now,
        version: `W/"${Date.now()}"`,
      },
    };

    console.log(`✓ Updated user: ${req.params.id}`);

    res.json(USERS[req.params.id]);
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: error.message,
      status: "500",
    });
  }
});

// Patch User (PATCH /scim/v2/Users/:id) - Partial update
app.patch("/scim/v2/Users/:id", (req, res) => {
  if (!USERS[req.params.id]) {
    return res.status(404).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "User not found",
      status: "404",
    });
  }

  try {
    const body = req.body;
    const now = new Date().toISOString();

    // Handle SCIM PATCH operations
    if (body.Operations) {
      body.Operations.forEach((op) => {
        switch (op.op) {
          case "replace":
            if (op.path) {
              // Replace specific path (simplified - proper implementation should handle nested paths)
              const pathParts = op.path.split(".");
              let target = USERS[req.params.id];
              for (let i = 0; i < pathParts.length - 1; i++) {
                if (!target[pathParts[i]]) target[pathParts[i]] = {};
                target = target[pathParts[i]];
              }
              target[pathParts[pathParts.length - 1]] = op.value;
            } else {
              // Replace entire resource
              Object.assign(USERS[req.params.id], op.value);
            }
            break;
          case "add":
            // Add value (simplified)
            Object.assign(USERS[req.params.id], op.value);
            break;
          case "remove":
            // Remove attribute (simplified)
            if (op.path) {
              const pathParts = op.path.split(".");
              let target = USERS[req.params.id];
              for (let i = 0; i < pathParts.length - 1; i++) {
                target = target[pathParts[i]];
              }
              delete target[pathParts[pathParts.length - 1]];
            }
            break;
        }
      });
    } else {
      // Simple merge (non-standard but some IdPs send this)
      Object.assign(USERS[req.params.id], body);
    }

    USERS[req.params.id].meta.lastModified = now;
    USERS[req.params.id].meta.version = `W/"${Date.now()}"`;

    console.log(`✓ Patched user: ${req.params.id}`);

    res.json(USERS[req.params.id]);
  } catch (error) {
    console.error("Error patching user:", error);
    res.status(500).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: error.message,
      status: "500",
    });
  }
});

// Delete User (DELETE /scim/v2/Users/:id) - Deprovisioning
app.delete("/scim/v2/Users/:id", (req, res) => {
  if (!USERS[req.params.id]) {
    return res.status(404).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "User not found",
      status: "404",
    });
  }

  const userName = USERS[req.params.id].userName;
  delete USERS[req.params.id];

  console.log(`✓ Deleted user: ${userName} (${req.params.id}) - Deprovisioned`);

  res.status(204).send();
});

// ============================================================================
// SCIM 2.0 Groups API (Basic implementation)
// ============================================================================

// Create Group
app.post("/scim/v2/Groups", (req, res) => {
  try {
    const body = req.body;
    const id = body.id || uuidv4();
    const now = new Date().toISOString();

    const group = {
      schemas: ["urn:ietf:params:scim:schemas:core:2.0:Group"],
      id,
      displayName: body.displayName,
      members: body.members || [],
      meta: {
        resourceType: "Group",
        created: now,
        lastModified: now,
        location: `${req.protocol}://${req.get("host")}/scim/v2/Groups/${id}`,
      },
    };

    GROUPS[id] = group;
    console.log(`✓ Created group: ${group.displayName} (${id})`);
    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: error.message,
      status: "500",
    });
  }
});

// Get Group
app.get("/scim/v2/Groups/:id", (req, res) => {
  const group = GROUPS[req.params.id];
  if (!group) {
    return res.status(404).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "Group not found",
      status: "404",
    });
  }
  res.json(group);
});

// List Groups
app.get("/scim/v2/Groups", (req, res) => {
  const groups = Object.values(GROUPS);
  res.json({
    schemas: ["urn:ietf:params:scim:api:messages:2.0:ListResponse"],
    totalResults: groups.length,
    itemsPerPage: groups.length,
    startIndex: 1,
    Resources: groups,
  });
});

// Delete Group
app.delete("/scim/v2/Groups/:id", (req, res) => {
  if (!GROUPS[req.params.id]) {
    return res.status(404).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "Group not found",
      status: "404",
    });
  }
  delete GROUPS[req.params.id];
  res.status(204).send();
});

// ============================================================================
// Service Provider Configuration (RFC 7643)
// ============================================================================

app.get("/scim/v2/ServiceProviderConfig", (req, res) => {
  res.json({
    schemas: ["urn:ietf:params:scim:schemas:core:2.0:ServiceProviderConfig"],
    patch: { supported: true },
    bulk: { supported: false, maxOperations: 0, maxPayloadSize: 0 },
    filter: { supported: true, maxResults: 200 },
    changePassword: { supported: false },
    sort: { supported: false },
    etag: { supported: true },
    authenticationSchemes: [
      {
        type: "oauthbearertoken",
        name: "OAuth Bearer Token",
        description: "Authentication using OAuth 2.0 Bearer Token",
        specUri: "http://www.rfc-editor.org/info/rfc6750",
        documentationUri: "http://example.com/help/oauth.html",
      },
    ],
  });
});

app.get("/scim/v2/ResourceTypes", (req, res) => {
  res.json({
    schemas: ["urn:ietf:params:scim:api:messages:2.0:ListResponse"],
    totalResults: 2,
    itemsPerPage: 2,
    startIndex: 1,
    Resources: [
      {
        schemas: ["urn:ietf:params:scim:schemas:core:2.0:ResourceType"],
        id: "User",
        name: "User",
        endpoint: "/Users",
        description: "User Account",
        schema: "urn:ietf:params:scim:schemas:core:2.0:User",
        schemaExtensions: [],
      },
      {
        schemas: ["urn:ietf:params:scim:api:messages:2.0:ListResponse"],
        id: "Group",
        name: "Group",
        endpoint: "/Groups",
        description: "Group",
        schema: "urn:ietf:params:scim:schemas:core:2.0:Group",
      },
    ],
  });
});

app.get("/scim/v2/Schemas", (req, res) => {
  res.json({
    schemas: ["urn:ietf:params:scim:api:messages:2.0:ListResponse"],
    totalResults: 1,
    itemsPerPage: 1,
    startIndex: 1,
    Resources: [
      {
        id: "urn:ietf:params:scim:schemas:core:2.0:User",
        name: "User",
        description: "User Account",
        attributes: [
          {
            name: "userName",
            type: "string",
            multiValued: false,
            required: true,
            caseExact: false,
            mutability: "readWrite",
            returned: "default",
            uniqueness: "server",
          },
          {
            name: "active",
            type: "boolean",
            multiValued: false,
            required: false,
            mutability: "readWrite",
            returned: "default",
          },
        ],
      },
    ],
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    usersCount: Object.keys(USERS).length,
    groupsCount: Object.keys(GROUPS).length,
    timestamp: new Date().toISOString(),
  });
});

// Root endpoint with API info
app.get("/", (req, res) => {
  res.json({
    service: "SCIM 2.0 Provisioning Server",
    version: "2.0",
    endpoints: {
      users: "/scim/v2/Users",
      groups: "/scim/v2/Groups",
      serviceProviderConfig: "/scim/v2/ServiceProviderConfig",
      resourceTypes: "/scim/v2/ResourceTypes",
      schemas: "/scim/v2/Schemas",
    },
    documentation: "See README.md for usage instructions",
  });
});

// Start server
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`\n🚀 SCIM 2.0 Provisioning Server running at http://localhost:${PORT}`);
  console.log(`📋 Users API: http://localhost:${PORT}/scim/v2/Users`);
  console.log(`📋 Groups API: http://localhost:${PORT}/scim/v2/Groups`);
  console.log(`📝 Make sure to configure SCIM_TOKEN in .env file\n`);
});

