import React, { useState, useEffect } from 'react';
import { FiShield, FiAlertTriangle, FiTrendingUp } from 'react-icons/fi';
import api from '../services/api';
import './Governance.css';

const Governance = () => {
  const [overview, setOverview] = useState({});
  const [compliance, setCompliance] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGovernanceData();
  }, []);

  const fetchGovernanceData = async () => {
    try {
      const [overviewRes, complianceRes] = await Promise.all([
        api.get('/api/governance/overview'),
        api.get('/api/governance/compliance-report'),
      ]);

      if (overviewRes.data.success) {
        setOverview(overviewRes.data.data);
      }
      if (complianceRes.data.success) {
        setCompliance(complianceRes.data.data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching governance data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading governance data...</div>;
  }

  return (
    <div className="governance-page">
      <h2>Access Governance & Compliance</h2>

      <div className="governance-overview">
        <div className="overview-card">
          <FiShield className="card-icon" />
          <div className="card-content">
            <h3>Total Users</h3>
            <p className="card-value">{overview.totalUsers || 0}</p>
          </div>
        </div>

        <div className="overview-card">
          <FiShield className="card-icon" />
          <div className="card-content">
            <h3>Total Roles</h3>
            <p className="card-value">{overview.totalRoles || 0}</p>
          </div>
        </div>

        <div className="overview-card">
          <FiTrendingUp className="card-icon" />
          <div className="card-content">
            <h3>Active Sessions</h3>
            <p className="card-value">{overview.activeSessions || 0}</p>
          </div>
        </div>

        <div className="overview-card">
          <FiAlertTriangle className="card-icon" />
          <div className="card-content">
            <h3>Audit Logs</h3>
            <p className="card-value">{overview.totalAuditLogs || 0}</p>
          </div>
        </div>
      </div>

      <div className="compliance-section">
        <h3>Compliance Report</h3>
        <div className="compliance-metrics">
          <div className="metric-card">
            <h4>Failed Logins</h4>
            <p className="metric-value">{compliance.metrics?.failedLogins || 0}</p>
          </div>
          <div className="metric-card">
            <h4>Role Changes</h4>
            <p className="metric-value">{compliance.metrics?.roleChanges || 0}</p>
          </div>
          <div className="metric-card">
            <h4>User Changes</h4>
            <p className="metric-value">{compliance.metrics?.userChanges || 0}</p>
          </div>
        </div>

        {compliance.suspiciousActivity && compliance.suspiciousActivity.length > 0 && (
          <div className="suspicious-activity">
            <h4>Suspicious Activity</h4>
            <div className="activity-list">
              {compliance.suspiciousActivity.slice(0, 10).map((activity, index) => (
                <div key={index} className="activity-item suspicious">
                  <div className="activity-info">
                    <p className="activity-action">{activity.action}</p>
                    <p className="activity-user">{activity.username}</p>
                    <p className="activity-time">
                      {new Date(activity.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="activity-status failed">FAILED</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Governance;

