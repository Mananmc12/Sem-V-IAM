import React, { useState, useEffect } from 'react';
import { FiShield, FiUserCheck, FiUserX } from 'react-icons/fi';
import api from '../services/api';
import './Roles.css';

const Roles = () => {
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userRoles, setUserRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rolesRes, usersRes] = await Promise.all([
        api.get('/api/roles'),
        api.get('/api/users'),
      ]);

      if (rolesRes.data.success) {
        setRoles(rolesRes.data.data);
      }
      if (usersRes.data.success) {
        setUsers(usersRes.data.data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const fetchUserRoles = async (userId) => {
    try {
      const response = await api.get(`/api/roles/user/${userId}`);
      if (response.data.success) {
        setUserRoles(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching user roles:', error);
    }
  };

  const handleAssignRole = async (userId, roleName) => {
    try {
      await api.post(`/api/roles/user/${userId}/assign`, { roleName });
      fetchUserRoles(userId);
      alert(`Role ${roleName} assigned successfully`);
    } catch (error) {
      console.error('Error assigning role:', error);
      alert('Error assigning role: ' + error.message);
    }
  };

  const handleRemoveRole = async (userId, roleName) => {
    try {
      await api.post(`/api/roles/user/${userId}/remove`, { roleName });
      fetchUserRoles(userId);
      alert(`Role ${roleName} removed successfully`);
    } catch (error) {
      console.error('Error removing role:', error);
      alert('Error removing role: ' + error.message);
    }
  };

  const handleUserSelect = (userId) => {
    setSelectedUser(userId);
    fetchUserRoles(userId);
  };

  if (loading) {
    return <div className="loading">Loading roles...</div>;
  }

  return (
    <div className="roles-page">
      <h2>Role Management</h2>

      <div className="roles-grid">
        <div className="roles-section">
          <h3>Available Roles</h3>
          <div className="roles-list">
            {roles.map((role) => (
              <div key={role.id} className="role-card">
                <FiShield className="role-icon" />
                <div className="role-info">
                  <h4>{role.name}</h4>
                  <p>{role.description || 'No description'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="user-roles-section">
          <h3>Assign Roles to Users</h3>
          <div className="user-selector">
            <label>Select User:</label>
            <select
              value={selectedUser || ''}
              onChange={(e) => handleUserSelect(e.target.value)}
            >
              <option value="">-- Select a user --</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.username} ({user.email})
                </option>
              ))}
            </select>
          </div>

          {selectedUser && (
            <div className="user-roles-management">
              <h4>Current Roles</h4>
              {userRoles.length > 0 ? (
                <div className="user-roles-list">
                  {userRoles.map((role) => (
                    <div key={role.id} className="user-role-item">
                      <span>{role.name}</span>
                      <button
                        className="btn-remove"
                        onClick={() => handleRemoveRole(selectedUser, role.name)}
                      >
                        <FiUserX /> Remove
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-roles">No roles assigned</p>
              )}

              <h4>Assign New Role</h4>
              <div className="assign-role-list">
                {roles
                  .filter((role) => !userRoles.some((ur) => ur.id === role.id))
                  .map((role) => (
                    <button
                      key={role.id}
                      className="btn-assign"
                      onClick={() => handleAssignRole(selectedUser, role.name)}
                    >
                      <FiUserCheck /> Assign {role.name}
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Roles;

