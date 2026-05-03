const sql = require('mssql');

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

async function checkSchema() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected to SQL Server');
    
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
