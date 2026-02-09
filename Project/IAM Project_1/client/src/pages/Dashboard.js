import React, { useState, useEffect } from 'react';
import { FiUsers, FiShield, FiActivity, FiFileText } from 'react-icons/fi';
import api from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRoles: 0,
    activeSessions: 0,
    totalAuditLogs: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [governanceRes, auditRes] = await Promise.all([
        api.get('/api/governance/overview'),
        api.get('/api/audit?limit=10'),
      ]);

      if (governanceRes.data.success) {
        setStats({
          totalUsers: governanceRes.data.data.totalUsers,
          totalRoles: governanceRes.data.data.totalRoles,
          activeSessions: governanceRes.data.data.activeSessions,
          totalAuditLogs: governanceRes.data.data.totalAuditLogs,
        });
        setRecentActivity(governanceRes.data.data.recentActivity || []);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <h2>Dashboard Overview</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon users">
            <FiUsers />
          </div>
          <div className="stat-content">
            <h3>{stats.totalUsers}</h3>
            <p>Total Users</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon roles">
            <FiShield />
          </div>
          <div className="stat-content">
            <h3>{stats.totalRoles}</h3>
            <p>Total Roles</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon sessions">
            <FiActivity />
          </div>
          <div className="stat-content">
            <h3>{stats.activeSessions}</h3>
            <p>Active Sessions</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon audit">
            <FiFileText />
          </div>
          <div className="stat-content">
            <h3>{stats.totalAuditLogs}</h3>
            <p>Audit Logs</p>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <h3>Recent Activity</h3>
        <div className="activity-list">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity, index) => (
              <div key={index} className="activity-item">
                <div className="activity-icon">
                  <FiActivity />
                </div>
                <div className="activity-details">
                  <p className="activity-action">{activity.action}</p>
                  <p className="activity-user">{activity.username}</p>
                  <p className="activity-time">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
                <div className={`activity-status ${activity.status.toLowerCase()}`}>
                  {activity.status}
                </div>
              </div>
            ))
          ) : (
            <p>No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

