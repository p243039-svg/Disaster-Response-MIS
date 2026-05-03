const sql = require('mssql'); 
const config = { 
  server: '127.0.0.1', 
  database: 'DisasterMIS', 
  user: 'disaster_user', 
  password: 'project@12', 
  options: { encrypt: false, trustServerCertificate: true } 
}; 
sql.connect(config).then(pool => {
  const transaction = new sql.Transaction(pool);
  return transaction.begin().then(() => {
    const request1 = new sql.Request(transaction);
    return request1
      .input('hospital_id', sql.Int, 1)
      .input('report_id', sql.Int, null)
      .input('patient_name', sql.VarChar, 'John Doe')
      .input('condition', sql.VarChar, 'Stable')
      .query(`
        INSERT INTO Patients (hospital_id, report_id, patient_name, condition)
        VALUES (@hospital_id, @report_id, @patient_name, @condition);
        SELECT * FROM Patients WHERE patient_id = SCOPE_IDENTITY();
      `).then(res => {
        console.log("INSERT SUCCESS", res.recordset);
        return transaction.rollback().then(() => process.exit(0));
      });
  });
}).catch(err => {
  console.error("ADMIT ERROR:", err.message);
  process.exit(1);
});
