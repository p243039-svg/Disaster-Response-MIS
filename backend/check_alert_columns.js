const sql = require('mssql'); 
const config = { 
  server: '127.0.0.1', 
  database: 'DisasterMIS', 
  user: 'disaster_user', 
  password: 'project@12', 
  options: { encrypt: false, trustServerCertificate: true } 
}; 

async function checkColumns() {
    try {
        const pool = await sql.connect(config);
        const tables = ['AuditLogs', 'ApprovalRequests', 'EmergencyReports'];
        for (const table of tables) {
            console.log(`--- ${table} ---`);
            const result = await pool.request().query(`SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = '${table}'`);
            console.log(result.recordset.map(r => r.COLUMN_NAME).join(', '));
        }
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkColumns();
