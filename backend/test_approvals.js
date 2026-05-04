require('dotenv').config();
const { getPool } = require('./config/db');

getPool().then(async pool => {
  try {
    const result = await pool.request().query(`
      SELECT 
        (SELECT COUNT(*) FROM ApprovalRequests WHERE status = 'Pending') as pending,
        (SELECT COUNT(*) FROM ApprovalRequests WHERE status = 'Approved') as approved_total,
        (SELECT COUNT(*) FROM ApprovalRequests WHERE status = 'Rejected') as rejected_total,
        (SELECT COUNT(*) FROM ApprovalRequests WHERE status = 'Pending' AND (request_type IN ('Resource', 'ResourceRequest') OR request_note LIKE '%URGENT%')) as urgent
    `);
    
    console.log('Summary Row:', result.recordset[0]);
    
    const resObj = {
      ...result.recordset[0],
      byType: [],
      timeSeries: []
    };
    
    console.log('Full Response Object:', resObj);
    console.log('Approved Total Value:', resObj.approved_total);
    console.log('Type of Approved Total:', typeof resObj.approved_total);
    
    process.exit(0);
  } catch(err) {
    console.error(err);
    process.exit(1);
  }
});
