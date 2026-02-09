const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'LOGIN, LOGOUT, ROLE_ASSIGNED, ROLE_REMOVED, USER_CREATED, USER_UPDATED, USER_DELETED, PERMISSION_CHANGED',
  },
  resource: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Resource or entity affected',
  },
  details: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON string with additional details',
  },
  ipAddress: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  userAgent: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'SUCCESS',
    comment: 'SUCCESS, FAILED, PENDING',
  },
  timestamp: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'audit_logs',
  timestamps: true,
  indexes: [
    { fields: ['userId'] },
    { fields: ['action'] },
    { fields: ['timestamp'] },
    { fields: ['status'] },
  ],
});

module.exports = AuditLog;

