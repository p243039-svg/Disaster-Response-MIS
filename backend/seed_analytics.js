const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') }); // Load env before DB config
const { getPool, sql } = require('./config/db');

const seed = async () => {
  try {
    const pool = await getPool();
    console.log('Connected to DB. Seeding analytics data...');

    const locations = ['North Sector - Block A', 'South Ridge', 'Downtown Hub', 'Industrial Zone', 'Coastal Road'];
    const types = ['Fire', 'Flood', 'Earthquake', 'Medical', 'Storm'];
    const severities = ['Low', 'Medium', 'High', 'Critical'];
    const statuses = ['Pending', 'Assigned', 'InProgress', 'Resolved'];

    for (let i = 0; i < 25; i++) {
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      
      await pool.request()
        .input('name', sql.VarChar, 'Citizen Unit ' + (i + 1))
        .input('loc', sql.VarChar, locations[Math.floor(Math.random() * locations.length)])
        .input('type', sql.VarChar, types[Math.floor(Math.random() * types.length)])
        .input('sev', sql.VarChar, severities[Math.floor(Math.random() * severities.length)])
        .input('status', sql.VarChar, statuses[Math.floor(Math.random() * statuses.length)])
        .input('date', sql.DateTime, date)
        .query(`
          INSERT INTO EmergencyReports (citizen_name, location, disaster_type, severity, status, description, reported_at)
          VALUES (@name, @loc, @type, @sev, @status, 'Automated tactical data point for system analytics.', @date)
        `);
    }

    console.log('Successfully seeded 25 tactical records.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seed();
