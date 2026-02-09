import React, { useState, useEffect } from "react";
import {
  Users,
  UserPlus,
  UserMinus,
  Download,
  Upload,
  Shield,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

const API_BASE =
  process.env.REACT_APP_BACKEND_URL ||
  `${window.location.protocol}//${window.location.host}`;
const API_URL = `${API_BASE.replace(/\/$/, "")}/api`;

// Keycloak / SSO settings (from env via docker-compose)
const KEYCLOAK_URL =
  process.env.REACT_APP_KEYCLOAK_URL || "http://localhost:8080";
const REALM = process.env.REACT_APP_KEYCLOAK_REALM || "college-realm";
const CLIENT_ID =
  process.env.REACT_APP_KEYCLOAK_CLIENT_ID || "iam-frontend-client";

function parseJwt(token) {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payload = parts[1];
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    );
    return decoded;
  } catch (e) {
    return null;
  }
}

function initials(name) {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getStoredToken() {
  return localStorage.getItem("iam_access_token");
}

function storeToken(token) {
  if (token) localStorage.setItem("iam_access_token", token);
  else localStorage.removeItem("iam_access_token");
}

function buildKeycloakAuthUrl() {
  // PKCE Authorization Code flow: build URL with code_challenge
  const redirect = window.location.origin;
  const codeVerifier = generateCodeVerifier();
  // store verifier so we can exchange later
  localStorage.setItem("pkce_code_verifier", codeVerifier);

  // compute challenge (SHA256 -> base64url)
  // Note: this returns a Promise, but buildKeycloakAuthUrl is used only in click handler
  // We'll return a placeholder URL synchronously in case; real navigation will use `startAuthPKCE()` which builds URL async.
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: redirect,
    response_type: "code",
    scope: "openid profile email",
  });
  return `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/auth?${params.toString()}`;
}

function generateCodeVerifier() {
  const array = new Uint8Array(32);
  window.crypto.getRandomValues(array);
  // base64url encode
  let binary = Array.from(array)
    .map((b) => String.fromCharCode(b))
    .join("");
  let base64 = btoa(binary);
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256(buffer) {
  return await window.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(buffer)
  );
}

function base64UrlEncode(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++)
    binary += String.fromCharCode(bytes[i]);
  let base64 = btoa(binary);
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function buildAuthUrlWithPKCE() {
  const redirect = window.location.origin;
  let codeVerifier = localStorage.getItem("pkce_code_verifier");
  if (!codeVerifier) {
    codeVerifier = generateCodeVerifier();
    localStorage.setItem("pkce_code_verifier", codeVerifier);
  }

  const digest = await sha256(codeVerifier);
  const codeChallenge = base64UrlEncode(digest);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: redirect,
    response_type: "code",
    scope: "openid profile email",
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });

  return `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/auth?${params.toString()}`;
}

async function exchangeCodeForToken(code) {
  try {
    const codeVerifier = localStorage.getItem("pkce_code_verifier");
    if (!codeVerifier)
      return { success: false, message: "PKCE code verifier not found" };

    const redirect = window.location.origin;
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: CLIENT_ID,
      redirect_uri: redirect,
      code_verifier: codeVerifier,
    });

    let resp;
    try {
      resp = await fetch(
        `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body.toString(),
        }
      );
    } catch (networkErr) {
      console.error("Network error during token exchange:", networkErr);
      return {
        success: false,
        message:
          "Network error during token exchange. Possible CORS or connectivity issue.",
      };
    }

    const text = await resp.text();
    // Try to parse JSON when possible
    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (e) {
      data = null;
    }

    if (!resp.ok) {
      console.error("Token exchange failed:", resp.status, text);
      // Helpful hints based on Keycloak responses
      const bodyMsg = text || (data && data.error_description) || "";
      if (
        bodyMsg.includes("invalid_client") ||
        bodyMsg.includes("Unauthorized") ||
        resp.status === 401
      ) {
        return {
          success: false,
          message:
            "SSO login failed: client authentication required. If this is a SPA, make the Keycloak client public and enable Standard Flow + PKCE, and add your app origin to Web Origins.",
        };
      }
      if (
        bodyMsg.includes("invalid_grant") ||
        bodyMsg.includes("Invalid code") ||
        bodyMsg.includes("code already used")
      ) {
        return {
          success: false,
          message:
            "SSO login failed: authorization code invalid or already used. Try logging in again (clear cookies), or ensure your Keycloak client is configured for PKCE.",
        };
      }

      return {
        success: false,
        message: `Token exchange failed: ${resp.status} ${bodyMsg}`,
      };
    }

    // On success parse JSON
    const payload = data || JSON.parse(text || "{}");
    if (payload.access_token) {
      storeToken(payload.access_token);
      if (payload.refresh_token)
        localStorage.setItem("iam_refresh_token", payload.refresh_token);
      // remove verifier (single-use)
      localStorage.removeItem("pkce_code_verifier");
      return { success: true };
    }

    console.error("No access_token in token response:", payload);
    return {
      success: false,
      message: "No access_token returned from token endpoint",
    };
  } catch (err) {
    console.error("Unexpected error exchanging code for token:", err);
    return {
      success: false,
      message: "Unexpected error during token exchange",
    };
  }
}

async function authFetch(url, options = {}) {
  const token = getStoredToken();
  const headers = options.headers ? { ...options.headers } : {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return fetch(url, { ...options, headers });
}

export default function IAMDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("users");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [notification, setNotification] = useState(null);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    firstName: "",
    lastName: "",
    role: "student",
    department: "",
    studentId: "",
  });

  useEffect(() => {
    // If redirected back from Keycloak with `code` param, exchange for tokens
    (async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      if (code) {
        const result = await exchangeCodeForToken(code);
        // remove code from url regardless to keep UI clean
        history.replaceState(
          null,
          "",
          window.location.pathname + window.location.hash
        );
        if (!result.success) {
          console.error("SSO token exchange error:", result.message);
          showNotification(result.message || "SSO login", "error");
        } else {
          showNotification("SSO login successful", "success");
        }
      }

      fetchUsers();
    })();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await authFetch(`${API_URL}/users`);
      const data = await response.json();
      if (data.success) {
        setUsers(data.users);
      }
    } catch (error) {
      showNotification("Failed to fetch users", "error");
    }
    setLoading(false);
  };

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const provisionUser = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await authFetch(`${API_URL}/users/provision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (data.success) {
        showNotification(
          `User provisioned! Temp password: ${data.tempPassword}`,
          "success"
        );
        setFormData({
          username: "",
          email: "",
          firstName: "",
          lastName: "",
          role: "student",
          department: "",
          studentId: "",
        });
        fetchUsers();
      } else {
        showNotification(data.message, "error");
      }
    } catch (error) {
      showNotification("Failed to provision user", "error");
    }
    setLoading(false);
  };

  const deprovisionUser = async (userId, username) => {
    if (
      !confirm(`Deprovision user ${username}? This will disable their account.`)
    )
      return;

    setLoading(true);
    try {
      const response = await authFetch(
        `${API_URL}/users/${userId}/deprovision`,
        {
          method: "POST",
        }
      );
      const data = await response.json();

      if (data.success) {
        showNotification("User deprovisioned successfully", "success");
        fetchUsers();
      } else {
        showNotification(data.message, "error");
      }
    } catch (error) {
      showNotification("Failed to deprovision user", "error");
    }
    setLoading(false);
  };

  const deleteUser = async (userId, username) => {
    if (!confirm(`Permanently delete user ${username}? This cannot be undone!`))
      return;

    setLoading(true);
    try {
      const response = await authFetch(`${API_URL}/users/${userId}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (data.success) {
        showNotification("User deleted successfully", "success");
        fetchUsers();
      } else {
        showNotification(data.message, "error");
      }
    } catch (error) {
      showNotification("Failed to delete user", "error");
    }
    setLoading(false);
  };

  const exportUsers = () => {
    const csv = [
      [
        "Username",
        "Email",
        "First Name",
        "Last Name",
        "Role",
        "Department",
        "Student ID",
        "Status",
      ].join(","),
      ...users.map((u) =>
        [
          u.username,
          u.email,
          u.firstName,
          u.lastName,
          u.role,
          u.department,
          u.studentId,
          u.enabled ? "Active" : "Disabled",
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const handleBulkImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const text = await file.text();
    const rows = text.split("\n").slice(1);
    const bulkUsers = rows
      .map((row) => {
        const [
          username,
          email,
          firstName,
          lastName,
          role,
          department,
          studentId,
        ] = row.split(",");
        return {
          username,
          email,
          firstName,
          lastName,
          role,
          department,
          studentId,
        };
      })
      .filter((u) => u.username);

    setLoading(true);
    try {
      const response = await authFetch(`${API_URL}/users/bulk-provision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ users: bulkUsers }),
      });
      const data = await response.json();

      if (data.success) {
        const successful = data.results.filter((r) => r.success).length;
        showNotification(
          `Bulk import complete: ${successful}/${bulkUsers.length} users created`,
          "success"
        );
        fetchUsers();
      }
    } catch (error) {
      showNotification("Bulk import failed", "error");
    }
    setLoading(false);
  };

  // Filtered users based on search and role filter
  const visibleUsers = users.filter((u) => {
    const q = query.trim().toLowerCase();
    if (roleFilter && u.role !== roleFilter) return false;
    if (!q) return true;
    return (
      (u.username || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      ((u.firstName || "") + " " + (u.lastName || ""))
        .toLowerCase()
        .includes(q) ||
      (u.department || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-6">
        {notification && (
          <div
            className={`fixed top-6 right-6 p-3 rounded-lg shadow z-50 ${
              notification.type === "success" ? "bg-green-500" : "bg-red-500"
            } text-white flex items-center gap-2`}
          >
            {notification.type === "success" ? (
              <CheckCircle size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            {notification.message}
          </div>
        )}

        {/* Top navigation */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <Shield size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">College IAM</h1>
              <p className="text-sm text-gray-500">
                SSO • Provisioning & Deprovisioning
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-white border rounded px-2 py-1 shadow-sm">
              <input
                type="search"
                placeholder="Search users..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="outline-none text-sm w-44"
              />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="text-sm bg-transparent outline-none"
              >
                <option value="">All roles</option>
                <option value="admin">Admin</option>
                <option value="faculty">Faculty</option>
                <option value="student">Student</option>
              </select>
            </div>

            {getStoredToken() ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center text-xs font-semibold">
                    {initials(
                      parseJwt(getStoredToken())?.name ||
                        parseJwt(getStoredToken())?.preferred_username
                    )}
                  </div>
                  <span className="text-sm text-gray-700">
                    {parseJwt(getStoredToken())?.preferred_username || "User"}
                  </span>
                </div>
                <button
                  onClick={() => {
                    storeToken(null);
                    setTimeout(() => window.location.reload(), 100);
                  }}
                  className="px-3 py-1 bg-red-600 text-white rounded-md text-sm"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={async () => {
                  try {
                    const url = await buildAuthUrlWithPKCE();
                    window.location.href = url;
                  } catch (err) {
                    console.error(err);
                    showNotification("Failed to start SSO login", "error");
                  }
                }}
                className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm"
              >
                Login with SSO
              </button>
            )}
          </div>
        </header>

        {/* Main layout: sidebar + content */}
        <div className="bg-white rounded-lg shadow divide-x flex overflow-hidden">
          <aside className="w-64 bg-gradient-to-b from-white to-gray-50 p-6">
            <nav className="space-y-2">
              <button
                onClick={() => setActiveTab("users")}
                className={`w-full text-left px-3 py-2 rounded-md flex items-center gap-2 ${
                  activeTab === "users"
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Users size={18} />
                Users
              </button>
              <button
                onClick={() => setActiveTab("provision")}
                className={`w-full text-left px-3 py-2 rounded-md flex items-center gap-2 ${
                  activeTab === "provision"
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <UserPlus size={18} />
                Provision
              </button>
            </nav>
          </aside>

          <main className="flex-1 p-6">
            {activeTab === "users" && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">
                    All Users ({visibleUsers.length})
                    <span className="ml-3 text-sm text-gray-500">
                      (total {users.length})
                    </span>
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={exportUsers}
                      className="px-3 py-2 bg-green-600 text-white rounded-md text-sm flex items-center gap-2"
                    >
                      <Download size={16} /> Export
                    </button>
                    <label className="px-3 py-2 bg-indigo-600 text-white rounded-md text-sm flex items-center gap-2 cursor-pointer">
                      <Upload size={16} /> Import
                      <input
                        type="file"
                        accept=".csv"
                        onChange={handleBulkImport}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {loading ? (
                  <div className="text-center py-8 text-gray-500">
                    Loading...
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 text-gray-600">
                        <tr>
                          <th className="p-3 text-left">Username</th>
                          <th className="p-3 text-left">Email</th>
                          <th className="p-3 text-left">Name</th>
                          <th className="p-3 text-left">Role</th>
                          <th className="p-3 text-left">Department</th>
                          <th className="p-3 text-left">Status</th>
                          <th className="p-3 text-left">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleUsers.map((user) => (
                          <tr
                            key={user.id}
                            className="border-t hover:bg-gray-50"
                          >
                            <td className="p-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 text-white flex items-center justify-center text-xs font-semibold">
                                  {initials(
                                    user.firstName + " " + user.lastName
                                  )}
                                </div>
                                <div className="flex flex-col">
                                  <span className="font-medium text-gray-800">
                                    {user.username}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {user.studentId || ""}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="p-3">{user.email}</td>
                            <td className="p-3">
                              {user.firstName} {user.lastName}
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-1 rounded-full text-xs ${
                                  user.role === "admin"
                                    ? "bg-purple-100 text-purple-800"
                                    : user.role === "faculty"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-green-100 text-green-800"
                                }`}
                              >
                                {user.role}
                              </span>
                            </td>
                            <td className="p-3">{user.department}</td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-1 rounded-full text-xs ${
                                  user.enabled
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {user.enabled ? "Active" : "Disabled"}
                              </span>
                            </td>
                            <td className="p-3">
                              <div className="flex gap-3">
                                {user.enabled && (
                                  <button
                                    onClick={() =>
                                      deprovisionUser(user.id, user.username)
                                    }
                                    className="text-orange-600 hover:text-orange-800 flex items-center gap-1"
                                  >
                                    <UserMinus size={14} /> Disable
                                  </button>
                                )}
                                <button
                                  onClick={() =>
                                    deleteUser(user.id, user.username)
                                  }
                                  className="text-red-600 hover:text-red-800"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "provision" && (
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Provision New User
                </h2>
                <form onSubmit={provisionUser} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Username *
                      </label>
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        First Name *
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Role *
                      </label>
                      <select
                        name="role"
                        value={formData.role}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">
                        Department *
                      </label>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border rounded-md"
                        placeholder="Computer Science"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Student/Employee ID
                    </label>
                    <input
                      type="text"
                      name="studentId"
                      value={formData.studentId}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md"
                      placeholder="Optional"
                    />
                  </div>

                  <div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 rounded-lg shadow-md disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-transform transform hover:-translate-y-0.5"
                    >
                      {loading ? (
                        <>
                          <svg
                            className="w-5 h-5 animate-spin text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                            />
                          </svg>
                          <span className="font-medium">Provisioning...</span>
                        </>
                      ) : (
                        <>
                          <UserPlus size={16} />{" "}
                          <span className="ml-2 font-medium">
                            Provision User
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
