const { getPool, sql } = require('../config/db');

const globalSearch = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json([]);

    const pool = await getPool();
    const searchTerm = `%${q}%`;

    // Perform multiple searches in parallel
    const [users, resources, reports, teams, warehouses] = await Promise.all([
      // Users
      pool.request()
        .input('q', sql.VarChar, searchTerm)
        .query('SELECT TOP 5 user_id as id, name as title, email as subtitle, \'User\' as type, \'/admin/users\' as link FROM Users WHERE name LIKE @q OR email LIKE @q'),
      
      // Resources
      pool.request()
        .input('q', sql.VarChar, searchTerm)
        .query('SELECT TOP 5 resource_id as id, name as title, type as subtitle, \'Resource\' as type, \'/warehouse/inventory\' as link FROM Resources WHERE name LIKE @q OR type LIKE @q'),
      
      // Reports
      pool.request()
        .input('q', sql.VarChar, searchTerm)
        .query('SELECT TOP 5 report_id as id, disaster_type as title, location as subtitle, \'Incident\' as type, \'/operator/incidents\' as link FROM EmergencyReports WHERE disaster_type LIKE @q OR location LIKE @q OR description LIKE @q'),
      
      // Teams
      pool.request()
        .input('q', sql.VarChar, searchTerm)
        .query('SELECT TOP 5 team_id as id, team_name as title, team_type as subtitle, \'Rescue Team\' as type, \'/teams\' as link FROM RescueTeams WHERE team_name LIKE @q OR team_type LIKE @q'),

      // Warehouses
      pool.request()
        .input('q', sql.VarChar, searchTerm)
        .query('SELECT TOP 5 warehouse_id as id, name as title, location as subtitle, \'Warehouse\' as type, \'/warehouse/inventory\' as link FROM Warehouses WHERE name LIKE @q OR location LIKE @q')
    ]);

    // Combine and return
    const results = [
      ...users.recordset,
      ...resources.recordset,
      ...reports.recordset,
      ...teams.recordset,
      ...warehouses.recordset
    ];

    res.json(results);
  } catch (err) {
    console.error('GLOBAL SEARCH ERROR:', err);
    res.status(500).json({ message: 'Search failed' });
  }
};

module.exports = { globalSearch };
