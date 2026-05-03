const sql = require('mssql'); 
const config = { 
  server: '127.0.0.1', 
  database: 'DisasterMIS', 
  user: 'disaster_user', 
  password: 'project@12', 
  options: { encrypt: false, trustServerCertificate: true } 
}; 
sql.connect(config).then(pool => 
  pool.request().query("EXEC sp_fkeys @fktable_name = 'Patients'").then(r => { 
    console.log(r.recordset); 
    process.exit(0); 
  })
).catch(console.error);
