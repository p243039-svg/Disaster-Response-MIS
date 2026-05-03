const sql = require('mssql');

const config = {
  server: '127.0.0.1',
  database: 'DisasterMIS',
  user: 'disaster_user',
  password: 'project@Project@12', // Wait, the .env had project@12, let's check
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true
  }
};
// Fixing password based on .env
config.password = 'project@12';

async function updateSchema() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected to SQL Server');
    
    // Add status column to Transactions
    console.log('Adding status column to Transactions...');
    await pool.request().query("ALTER TABLE Transactions ADD status VARCHAR(20) DEFAULT 'Approved'");
    
    console.log('Schema updated successfully');
    process.exit(0);
  } catch (err) {
    console.error('Update failed:', err.message);
    process.exit(1);
  }
}

updateSchema();
