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

async function checkData() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected');
    
    const result = await pool.request().query("SELECT TOP 5 txn_id, amount, status, created_at FROM Transactions ORDER BY created_at DESC");
    console.log('Recent Transactions:', result.recordset);
    
    const approvals = await pool.request().query("SELECT TOP 5 * FROM ApprovalRequests ORDER BY created_at DESC");
    console.log('Recent Approvals:', approvals.recordset);
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkData();
