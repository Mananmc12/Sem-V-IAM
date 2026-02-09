import React, { useState, useEffect } from 'react';
import { FiActivity, FiX } from 'react-icons/fi';
import api from '../services/api';
import './Sessions.css';

const Sessions = () => {
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
    fetchStats();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await api.get('/api/sessions/active');
      if (response.data.success) {
        setSessions(response.data.data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/api/sessions/statistics/overview');
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching session stats:', error);
    }
  };

  const handleTerminateSession = async (sessionId) => {
    if (window.confirm('Are you sure you want to terminate this session?')) {
      try {
        await api.delete(`/api/sessions/${sessionId}`);
        fetchSessions();
        fetchStats();
      } catch (error) {
        console.error('Error terminating session:', error);
        alert('Error terminating session: ' + error.message);
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading sessions...</div>;
  }

  return (
    <div className="sessions-page">
      <h2>Active Sessions</h2>

      <div className="session-stats">
        <div className="stat-item">
          <h3>{stats.total || 0}</h3>
          <p>Total Sessions</p>
        </div>
        <div className="stat-item active">
          <h3>{stats.active || 0}</h3>
          <p>Active Sessions</p>
        </div>
        <div className="stat-item">
          <h3>{stats.inactive || 0}</h3>
          <p>Inactive Sessions</p>
        </div>
        <div className="stat-item">
          <h3>{stats.today || 0}</h3>
          <p>Sessions Today</p>
        </div>
      </div>

      <div className="sessions-table-container">
        <table className="sessions-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Session ID</th>
              <th>IP Address</th>
              <th>Login Time</th>
              <th>Last Activity</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.id}>
                <td>
                  <div className="user-cell">
                    <FiActivity className="user-icon" />
                    <span>{session.username}</span>
                  </div>
                </td>
                <td>
                  <code className="session-id">{session.sessionId.substring(0, 20)}...</code>
                </td>
                <td>{session.ipAddress || '-'}</td>
                <td>{new Date(session.loginTime).toLocaleString()}</td>
                <td>{new Date(session.lastActivity).toLocaleString()}</td>
                <td>
                  <span className={`status-badge ${session.isActive ? 'active' : 'inactive'}`}>
                    {session.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  {session.isActive && (
                    <button
                      className="btn-terminate"
                      onClick={() => handleTerminateSession(session.sessionId)}
                      title="Terminate Session"
                    >
                      <FiX /> Terminate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {sessions.length === 0 && (
          <div className="no-data">No active sessions</div>
        )}
      </div>
    </div>
  );
};

export default Sessions;

