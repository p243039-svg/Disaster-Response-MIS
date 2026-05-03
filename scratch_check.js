const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'backend', '.env') });
const { getPool } = require('./backend/config/db');

async function checkSchema() {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Transactions'");
    console.log('Columns in Transactions:', result.recordset.map(c => c.COLUMN_NAME));
    
    const approvals = await pool.request().query("SELECT TOP 5 * FROM ApprovalRequests ORDER BY created_at DESC");
    console.log('Recent Approvals:', approvals.recordset);
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkSchema();
