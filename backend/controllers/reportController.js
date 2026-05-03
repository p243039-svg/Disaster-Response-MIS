const { getPool, sql } = require('../config/db');

// GET /api/reports/incidents-by-location
const incidentsByLocation = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT location, COUNT(*) AS total_incidents
      FROM EmergencyReports
      GROUP BY location
      ORDER BY total_incidents DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching report.' });
  }
};

// GET /api/reports/incidents-by-type
const incidentsByType = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT disaster_type, COUNT(*) AS total
      FROM EmergencyReports
      GROUP BY disaster_type
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching report.' });
  }
};

// GET /api/reports/incidents-by-severity
const incidentsBySeverity = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT severity, COUNT(*) AS total
      FROM EmergencyReports
      GROUP BY severity
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching report.' });
  }
};

// GET /api/reports/resource-utilization
const resourceUtilization = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT r.name, r.type,
        ISNULL(SUM(ra.quantity), 0) AS total_allocated,
        r.quantity AS current_stock
      FROM Resources r
      LEFT JOIN ResourceAllocations ra ON r.resource_id = ra.resource_id
      GROUP BY r.name, r.type, r.quantity
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching report.' });
  }
};

// GET /api/reports/response-times
const responseTimes = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT 
        AVG(DATEDIFF(MINUTE, er.reported_at, ta.assigned_at)) AS avg_response_minutes,
        MIN(DATEDIFF(MINUTE, er.reported_at, ta.assigned_at)) AS min_response_minutes,
        MAX(DATEDIFF(MINUTE, er.reported_at, ta.assigned_at)) AS max_response_minutes,
        COUNT(*) AS total_assignments
      FROM EmergencyReports er
      JOIN TeamAssignments ta ON er.report_id = ta.report_id
    `);
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching report.' });
  }
};

// GET /api/reports/financial-summary
const financialSummary = async (req, res) => {
  try {
    const pool = await getPool();
    const txn = await pool.request().query(`
      SELECT type, SUM(amount) AS total_amount, COUNT(*) AS transaction_count
      FROM Transactions GROUP BY type
    `);
    const budget = await pool.request().query(`
      SELECT de.name AS disaster_name, de.budget,
        ISNULL(SUM(t.amount), 0) AS total_spent,
        (de.budget - ISNULL(SUM(t.amount), 0)) AS remaining_budget
      FROM DisasterEvents de
      LEFT JOIN Transactions t ON de.disaster_id = t.disaster_id
      GROUP BY de.name, de.budget
    `);
    res.json({ transactions: txn.recordset, budgets: budget.recordset });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching report.' });
  }
};

// GET /api/reports/approval-stats
const approvalStats = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT status, COUNT(*) AS total, request_type
      FROM ApprovalRequests
      GROUP BY status, request_type
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching report.' });
  }
};

// GET /api/reports/summary
const getSummary = async (req, res) => {
  try {
    const pool = await getPool();
    
    const byType = await pool.request().query(`
      SELECT disaster_type, COUNT(*) AS count 
      FROM EmergencyReports 
      GROUP BY disaster_type
    `);

    const bySeverity = await pool.request().query(`
      SELECT severity, COUNT(*) AS count 
      FROM EmergencyReports 
      GROUP BY severity
    `);

    const recent = await pool.request().query(`
      SELECT TOP 5 reported_at, disaster_type, location, status 
      FROM EmergencyReports 
      ORDER BY reported_at DESC
    `);

    res.json({
      byType: byType.recordset,
      bySeverity: bySeverity.recordset,
      recent: recent.recordset
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error generating report summary.' });
  }
};

module.exports = { 
  incidentsByLocation, 
  incidentsByType, 
  incidentsBySeverity, 
  resourceUtilization, 
  responseTimes, 
  financialSummary, 
  approvalStats,
  getSummary 
};
