const sql = require('mssql');
const fs = require('fs');
const path = require('path');

const config = {
  server: '127.0.0.1',
  database: 'DisasterMIS',
  user: 'disaster_user',
  password: 'project@12',
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true
  }
};

async function runSQL() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected to SQL Server');
    
    const scriptPath = path.join(__dirname, '..', 'database', 'audit_triggers.sql');
    const script = fs.readFileSync(scriptPath, 'utf8');
    
    // Split by GO
    const batches = script.split(/\bGO\b/i);
    
    for (let batch of batches) {
      if (batch.trim()) {
        await pool.request().query(batch);
      }
    }
    
    console.log('Audit triggers deployed successfully');
    process.exit(0);
  } catch (err) {
    console.error('Deployment failed:', err.message);
    process.exit(1);
  }
}

runSQL();
