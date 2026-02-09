const axios = require("axios");

class KeycloakAdmin {
  constructor() {
    this.baseUrl = (process.env.KEYCLOAK_URL || "http://localhost:8080").trim();
    this.realm = (process.env.KEYCLOAK_REALM || "access-governance").trim();
    this.clientId = (process.env.KEYCLOAK_CLIENT_ID || "admin-client").trim();
    this.clientSecret = (
      process.env.KEYCLOAK_CLIENT_SECRET || "9aogZ5ApCALchNi2gdSA94bk8dH03OIh"
    ).trim();
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  async getAccessToken() {
    // Return cached token if still valid
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    // Validate configuration
    if (!this.clientSecret || this.clientSecret === "") {
      throw new Error(
        "KEYCLOAK_CLIENT_SECRET is missing or empty in .env file"
      );
    }

    const tokenUrl = `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`;

    try {
      const response = await axios.post(
        tokenUrl,
        new URLSearchParams({
          grant_type: "client_credentials",
          client_id: this.clientId,
          client_secret: this.clientSecret,
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          timeout: 10000,
        }
      );

      if (!response.data || !response.data.access_token) {
        throw new Error("No access token received from Keycloak");
      }

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in - 30) * 1000;

      return this.accessToken;
    } catch (error) {
      const status = error.response?.status;
      const errorData = error.response?.data || {};

      // Enhanced error logging
      console.error("Keycloak getAccessToken error:");
      console.error("  URL:", tokenUrl);
      console.error("  Status:", status);
      console.error("  Code:", error.code);
      console.error("  Message:", error.message);
      console.error("  Error Data:", errorData);

      if (status === 404) {
        throw new Error(
          `Realm "${this.realm}" not found at ${this.baseUrl}. Create it in Keycloak Admin Console.`
        );
      } else if (status === 401) {
        throw new Error(
          `Invalid client credentials for client "${this.clientId}". Check KEYCLOAK_CLIENT_SECRET in .env file.`
        );
      } else if (error.code === "ECONNREFUSED") {
        throw new Error(
          `Cannot connect to Keycloak at ${this.baseUrl}. Is Keycloak running?`
        );
      } else if (error.code === "ETIMEDOUT") {
        throw new Error(
          `Request to Keycloak timed out. Check if Keycloak is responding at ${this.baseUrl}.`
        );
      } else {
        throw new Error(
          errorData.error_description || errorData.error || error.message
        );
      }
    }
  }

  async makeRequest(
    method,
    endpoint,
    data = null,
    realm = null,
    returnFullResponse = false
  ) {
    try {
      const token = await this.getAccessToken();
      const realmToUse = realm || this.realm;
      const url = `${this.baseUrl}/admin/realms/${realmToUse}${endpoint}`;

      const config = {
        method,
        url,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      };

      if (data) {
        config.data = data;
      }

      const response = await axios(config);
      return returnFullResponse ? response : response.data;
    } catch (error) {
      // Enhanced error logging
      console.error(`Error in ${method} ${endpoint}:`);
      console.error("  Message:", error.message);
      console.error("  Code:", error.code);
      console.error("  Status:", error.response?.status);
      console.error("  Response Data:", error.response?.data);
      console.error(
        "  URL:",
        `${this.baseUrl}/admin/realms/${realm || this.realm}${endpoint}`
      );

      // Re-throw with better error message
      if (error.response?.status === 401) {
        throw new Error(
          "Keycloak authentication failed. Token may have expired or credentials are invalid."
        );
      } else if (error.response?.status === 403) {
        throw new Error(
          "Access forbidden. Check if the client has proper permissions."
        );
      } else if (error.response?.status === 404) {
        throw new Error(`Resource not found: ${endpoint}`);
      } else if (error.code === "ECONNREFUSED") {
        throw new Error(
          `Cannot connect to Keycloak at ${this.baseUrl}. Is Keycloak running?`
        );
      } else if (error.code === "ETIMEDOUT") {
        throw new Error(
          `Request to Keycloak timed out. Check if Keycloak is responding.`
        );
      }

      throw error;
    }
  }

  async getUsers(realmName, options = {}) {
    const realm = realmName || this.realm;
    const params = new URLSearchParams();
    if (options.search) params.append("search", options.search);
    if (options.first !== undefined) params.append("first", options.first);
    if (options.max !== undefined) params.append("max", options.max);

    const queryString = params.toString();
    return await this.makeRequest(
      "GET",
      `/users${queryString ? `?${queryString}` : ""}`,
      null,
      realm
    );
  }

  async getUserById(realmName, userId) {
    const realm = realmName || this.realm;
    return await this.makeRequest("GET", `/users/${userId}`, null, realm);
  }

  async createUser(realmName, userData) {
    const realm = realmName || this.realm;
    try {
      const response = await this.makeRequest(
        "POST",
        "/users",
        userData,
        realm,
        true
      );

      // Extract user ID from Location header
      const location = response.headers?.location || response.headers?.Location;
      if (location) {
        const userId = location.split("/users/")[1];
        if (userId) {
          try {
            return await this.getUserById(realm, userId);
          } catch (error) {
            console.error("Error fetching created user:", error.message);
          }
        }
      }

      // Fallback: search for user by username
      if (userData.username) {
        try {
          const users = await this.getUsers(realm, {
            search: userData.username,
          });
          const createdUser = Array.isArray(users)
            ? users.find((u) => u.username === userData.username)
            : null;
          if (createdUser) return createdUser;
        } catch (error) {
          console.error("Error searching for user:", error.message);
        }
      }

      // Return minimal user object
      return {
        id: null,
        username: userData.username,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        enabled: userData.enabled !== false,
      };
    } catch (error) {
      console.error("Error creating user:", error.message);
      throw error;
    }
  }

  async updateUser(realmName, userId, userData) {
    const realm = realmName || this.realm;
    return await this.makeRequest("PUT", `/users/${userId}`, userData, realm);
  }

  async deleteUser(realmName, userId) {
    const realm = realmName || this.realm;
    return await this.makeRequest("DELETE", `/users/${userId}`, null, realm);
  }

  async getUserRoles(realmName, userId) {
    const realm = realmName || this.realm;
    return await this.makeRequest(
      "GET",
      `/users/${userId}/role-mappings/realm`,
      null,
      realm
    );
  }

  async assignRoleToUser(realmName, userId, roleName) {
    const realm = realmName || this.realm;
    const roles = await this.makeRequest("GET", "/roles", null, realm);
    const role = roles.find((r) => r.name === roleName);

    if (!role) {
      throw new Error(`Role ${roleName} not found`);
    }

    return await this.makeRequest(
      "POST",
      `/users/${userId}/role-mappings/realm`,
      [role],
      realm
    );
  }

  async removeRoleFromUser(realmName, userId, roleName) {
    const realm = realmName || this.realm;
    const roles = await this.makeRequest("GET", "/roles", null, realm);
    const role = roles.find((r) => r.name === roleName);

    if (!role) {
      throw new Error(`Role ${roleName} not found`);
    }

    return await this.makeRequest(
      "DELETE",
      `/users/${userId}/role-mappings/realm`,
      [role],
      realm
    );
  }

  async getRoles(realmName) {
    const realm = realmName || this.realm;
    return await this.makeRequest("GET", "/roles", null, realm);
  }

  async disableUser(realmName, userId) {
    return await this.updateUser(realmName, userId, { enabled: false });
  }

  async enableUser(realmName, userId) {
    return await this.updateUser(realmName, userId, { enabled: true });
  }
}

module.exports = new KeycloakAdmin();
