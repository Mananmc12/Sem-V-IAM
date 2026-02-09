const axios = require('axios');
require('dotenv').config();

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || 'http://localhost:8080';
const REALM = process.env.KEYCLOAK_REALM || 'access-governance';
const CLIENT_ID = process.env.KEYCLOAK_CLIENT_ID || 'admin-cli';
const CLIENT_SECRET = process.env.KEYCLOAK_CLIENT_SECRET || '';

console.log('🔍 Testing Keycloak Connection...\n');
console.log('Configuration:');
console.log(`  URL: ${KEYCLOAK_URL}`);
console.log(`  Realm: ${REALM}`);
console.log(`  Client ID: ${CLIENT_ID}`);
console.log(`  Client Secret: ${CLIENT_SECRET ? '***' + CLIENT_SECRET.slice(-4) : 'NOT SET'}\n`);

async function testKeycloak() {
  // Test 1: Check if Keycloak is running
  console.log('Test 1: Checking if Keycloak is running...');
  try {
    const response = await axios.get(`${KEYCLOAK_URL}`, { timeout: 5000 });
    console.log('✅ Keycloak is running\n');
  } catch (error) {
    console.error('❌ Keycloak is NOT running!');
    console.error(`   Error: ${error.message}`);
    console.error(`   Solution: Start Keycloak server\n`);
    process.exit(1);
  }

  // Test 2: Check if realm exists
  console.log('Test 2: Checking if realm exists...');
  try {
    const realmUrl = `${KEYCLOAK_URL}/realms/${REALM}/.well-known/openid-configuration`;
    const response = await axios.get(realmUrl, { timeout: 5000 });
    console.log(`✅ Realm "${REALM}" exists\n`);
  } catch (error) {
    if (error.response?.status === 404) {
      console.error(`❌ Realm "${REALM}" does NOT exist!`);
      console.error('\n   SOLUTION:');
      console.error('   1. Open http://localhost:8080');
      console.error('   2. Login to Admin Console');
      console.error('   3. Click "Master" dropdown (top-left)');
      console.error('   4. Click "Create Realm"');
      console.error(`   5. Realm name: ${REALM}`);
      console.error('   6. Click "Create"\n');
      process.exit(1);
    } else {
      console.error(`❌ Error checking realm: ${error.message}\n`);
      process.exit(1);
    }
  }

  // Test 3: Test authentication
  console.log('Test 3: Testing authentication...');
  if (!CLIENT_SECRET) {
    console.error('❌ CLIENT_SECRET is not set in .env file!');
    console.error('\n   SOLUTION:');
    console.error('   1. In Keycloak Admin Console, go to Clients');
    console.error(`   2. Find or create client: ${CLIENT_ID}`);
    console.error('   3. Enable "Client authentication": ON');
    console.error('   4. Go to Credentials tab → Copy Client Secret');
    console.error('   5. Add to .env: KEYCLOAK_CLIENT_SECRET=<secret>\n');
    process.exit(1);
  }

  try {
    const tokenUrl = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`;
    const response = await axios.post(
      tokenUrl,
      new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        timeout: 10000,
      }
    );

    if (response.data.access_token) {
      console.log('✅ Authentication successful!');
      console.log('✅ Keycloak is properly configured!\n');
      process.exit(0);
    }
  } catch (error) {
    if (error.response?.status === 401) {
      console.error('❌ Authentication failed - Invalid credentials (401)');
      console.error('\n   SOLUTION:');
      console.error('   1. In Keycloak Admin Console, go to Clients');
      console.error(`   2. Find client: ${CLIENT_ID}`);
      console.error('   3. Go to Credentials tab');
      console.error('   4. Copy the Client Secret');
      console.error('   5. Update KEYCLOAK_CLIENT_SECRET in .env file');
      console.error('   6. Make sure "Client authentication" is enabled\n');
    } else if (error.response?.status === 404) {
      console.error('❌ Endpoint not found (404)');
      console.error('   Check if realm name is correct\n');
    } else {
      console.error(`❌ Authentication failed: ${error.message}`);
      console.error(`   Status: ${error.response?.status || 'N/A'}`);
      console.error(`   Error: ${JSON.stringify(error.response?.data || {})}\n`);
    }
    process.exit(1);
  }
}

testKeycloak();

