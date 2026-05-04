require('dotenv').config();
const { getPool } = require('./config/db');

getPool().then(async pool => {
  try {
    const byType = await pool.request().query('SELECT disaster_type, COUNT(*) AS total FROM EmergencyReports GROUP BY disaster_type');
    console.log('byType OK:', byType.recordset.length, 'rows');

    const bySeverity = await pool.request().query('SELECT severity, COUNT(*) AS total FROM EmergencyReports GROUP BY severity');
    console.log('bySeverity OK:', bySeverity.recordset);

    const byStatus = await pool.request().query('SELECT status, COUNT(*) AS total FROM EmergencyReports GROUP BY status');
    console.log('byStatus OK:', byStatus.recordset);

    const byLocation = await pool.request().query('SELECT location, COUNT(*) AS total FROM EmergencyReports GROUP BY location ORDER BY total DESC');
    console.log('byLocation OK:', byLocation.recordset.length, 'rows');

    const timeSeries = await pool.request().query(`
      SELECT CAST(reported_at AS DATE) as date, COUNT(*) as count 
      FROM EmergencyReports 
      WHERE reported_at >= DATEADD(day, -30, GETDATE()) 
      GROUP BY CAST(reported_at AS DATE) 
      ORDER BY date ASC
    `);
    console.log('timeSeries OK:', timeSeries.recordset.length, 'rows');

    const avgResponse = await pool.request().query(`
      SELECT AVG(DATEDIFF(minute, reported_at, updated_at)) as avg_min 
      FROM EmergencyReports WHERE status = 'Resolved' AND updated_at IS NOT NULL
    `);
    console.log('avgResponse OK:', avgResponse.recordset[0]);

    const resourceUsage = await pool.request().query('SELECT COUNT(*) as total FROM ResourceAllocations');
    console.log('resourceUsage OK:', resourceUsage.recordset[0]);

    const activeMissions = await pool.request().query(`
      SELECT COUNT(*) as total FROM EmergencyReports WHERE status IN ('Assigned', 'InProgress')
    `);
    console.log('activeMissions OK:', activeMissions.recordset[0]);

    console.log('\nALL QUERIES PASSED');
  } catch(err) {
    console.error('FAILED QUERY:', err.message);
  }
}).catch(err => console.error('CONNECTION ERROR:', err.message));
