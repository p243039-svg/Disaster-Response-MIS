const sql = require('mssql'); 
const config = { 
  server: '127.0.0.1', 
  database: 'DisasterMIS', 
  user: 'disaster_user', 
  password: 'project@12', 
  options: { encrypt: false, trustServerCertificate: true } 
}; 
sql.connect(config).then(pool => {
  const request = pool.request();
  request.input('id', sql.Int, 1);
  request.input('total_beds', sql.Int, 500);
  request.input('available_beds', sql.Int, null);
  
  return request.query(`
    UPDATE Hospitals 
    SET total_beds = COALESCE(@total_beds, total_beds),
        available_beds = COALESCE(@available_beds, available_beds)
    OUTPUT INSERTED.*
    WHERE hospital_id = @id
  `).then(r => {
    console.log("SUCCESS:", r.recordset);
    process.exit(0);
  });
}).catch(err => {
  console.error("ERROR:", err.message);
  process.exit(1);
});
