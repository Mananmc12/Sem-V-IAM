const { sequelize, testConnection } = require('./config/database');
const AuditLog = require('./models/AuditLog');
const Session = require('./models/Session');

async function initializeDatabase() {
  try {
    console.log('🔄 Initializing database...');
    
    // Test connection
    await testConnection();
    
    // Sync models (create tables if they don't exist)
    console.log('📊 Creating tables...');
    await AuditLog.sync({ alter: true });
    await Session.sync({ alter: true });
    
    console.log('✅ Database initialized successfully!');
    console.log('📋 Tables created:');
    console.log('   - audit_logs');
    console.log('   - sessions');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

// Run initialization
initializeDatabase();

