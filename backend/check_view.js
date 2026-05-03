const sql = require('mssql'); 
const config = { 
  server: '127.0.0.1', 
  database: 'DisasterMIS', 
  user: 'disaster_user', 
  password: 'project@12', 
  options: { encrypt: false, trustServerCertificate: true } 
}; 

async function checkView() {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query("SELECT OBJECT_DEFINITION(OBJECT_ID('vw_FieldOfficerView')) AS ViewDefinition");
        console.log(result.recordset[0].ViewDefinition);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkView();
