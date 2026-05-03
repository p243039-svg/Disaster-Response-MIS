const sql = require('mssql'); 
const config = { 
  server: '127.0.0.1', 
  database: 'DisasterMIS', 
  user: 'disaster_user', 
  password: 'project@12', 
  options: { encrypt: false, trustServerCertificate: true } 
}; 

async function findBilal() {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query("SELECT user_id, name, email FROM Users WHERE name LIKE '%Bilal%'");
        console.log(result.recordset);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

findBilal();
