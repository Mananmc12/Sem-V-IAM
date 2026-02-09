import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "student",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:4000/users");
      setUsers(res.data);
      setError(null);
    } catch (err) {
      const errorMessage =
        err.response?.data?.error || err.response?.data?.message || err.message;
      setError(`Failed to fetch users: ${errorMessage}`);
      console.error("Error fetching users:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const createUser = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const response = await axios.post("http://localhost:4000/users", form);
      if (response.data && response.data.ok) {
        setForm({ username: "", email: "", password: "", role: "student" });
        await fetchUsers();
      } else {
        setError("User creation returned unexpected response");
      }
    } catch (err) {
      let errorMessage = "Unknown error occurred";

      if (err.response) {
        // Server responded with error status
        errorMessage =
          err.response.data?.error ||
          err.response.data?.message ||
          `Server error: ${err.response.status} ${err.response.statusText}`;
        console.error("Error response:", err.response.data);
      } else if (err.request) {
        // Request was made but no response received
        errorMessage =
          "No response from server. Is the provisioning service running?";
        console.error("No response received:", err.request);
      } else {
        // Error setting up the request
        errorMessage = err.message || "Failed to create user";
        console.error("Request setup error:", err.message);
      }

      setError(`Failed to create user: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const disableUser = async (id) => {
    try {
      setLoading(true);
      setError(null);
      await axios.patch(`http://localhost:4000/users/${id}/disable`);
      fetchUsers();
    } catch (err) {
      setError("Failed to disable user: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <div className="container">
        <h1>Admin Portal - User Provisioning</h1>

        {error && <div className="error-message">{error}</div>}

        <div className="form-section">
          <h2>Create New User</h2>
          <form onSubmit={createUser} className="user-form">
            <input
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="admin">Admin</option>
            </select>
            <button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create User"}
            </button>
          </form>
        </div>

        <div className="users-section">
          <h2>Existing Users</h2>
          {loading && users.length === 0 ? (
            <p>Loading users...</p>
          ) : (
            <ul className="users-list">
              {users.map((u) => (
                <li key={u.id} className={u.enabled ? "enabled" : "disabled"}>
                  <div className="user-info">
                    <strong>{u.username}</strong> ({u.email})
                    <span className="status-badge">
                      {u.enabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                  {u.enabled && (
                    <button
                      onClick={() => disableUser(u.id)}
                      className="disable-btn"
                      disabled={loading}
                    >
                      Disable
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
