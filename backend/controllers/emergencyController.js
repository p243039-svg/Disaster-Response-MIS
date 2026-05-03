const { getPool, sql } = require('../config/db');

// GET /api/emergency - all reports with optional filters
const getAllReports = async (req, res) => {
  try {
    const { disaster_type, severity, status, location } = req.query;
    const pool = await getPool();
    let query = 'SELECT * FROM EmergencyReports WHERE 1=1';
    const request = pool.request();

    if (disaster_type) {
      query += ' AND disaster_type = @disaster_type';
      request.input('disaster_type', sql.VarChar, disaster_type);
    }
    if (severity) {
      query += ' AND severity = @severity';
      request.input('severity', sql.VarChar, severity);
    }
    if (status) {
      query += ' AND status = @status';
      request.input('status', sql.VarChar, status);
    }
    if (location) {
      query += ' AND location LIKE @location';
      request.input('location', sql.VarChar, `%${location}%`);
    }
    query += ' ORDER BY reported_at DESC';

    const result = await request.query(query);
    res.json(result.recordset);
  } catch (err) {
    console.error('Get reports error:', err);
    res.status(500).json({ message: 'Error fetching reports.' });
  }
};

// POST /api/emergency - create new report
const createReport = async (req, res) => {
  try {
    const { citizen_name, location, disaster_type, severity, description, reporter_contact } = req.body;
    if (!location || !disaster_type || !severity) {
      return res.status(400).json({ message: 'Location, disaster type, and severity are required.' });
    }

    let citizen_id = req.user ? req.user.user_id : null;

    const pool = await getPool();

    // Verify user exists if citizen_id is provided (prevents FK conflict on stale tokens)
    if (citizen_id) {
      const userCheck = await pool.request()
        .input('uid', sql.Int, citizen_id)
        .query('SELECT user_id FROM Users WHERE user_id = @uid');
      if (userCheck.recordset.length === 0) {
        citizen_id = null;
      }
    }

    const result = await pool.request()
      .input('citizen_name', sql.VarChar, citizen_name)
      .input('location', sql.VarChar, location)
      .input('disaster_type', sql.VarChar, disaster_type)
      .input('severity', sql.VarChar, severity)
      .input('description', sql.Text, description)
      .input('reporter_contact', sql.VarChar, reporter_contact || null)
      .input('citizen_id', sql.Int, citizen_id)
      .query(`
        INSERT INTO EmergencyReports (citizen_name, location, disaster_type, severity, description, reporter_contact, citizen_id)
        VALUES (@citizen_name, @location, @disaster_type, @severity, @description, @reporter_contact, @citizen_id);
        SELECT * FROM EmergencyReports WHERE report_id = SCOPE_IDENTITY();
      `);

    // Audit log
    await pool.request()
      .input('user_id', sql.Int, citizen_id) // Use the validated ID
      .input('record_id', sql.Int, result.recordset[0].report_id)
      .query(`
        INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
        VALUES (@user_id, 'INSERT', 'EmergencyReports', @record_id, 'New emergency report created')
      `);

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error('Create report error:', err);
    res.status(500).json({ message: 'Error creating report.' });
  }
};

// GET /api/emergency/:id
const getReportById = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('SELECT * FROM EmergencyReports WHERE report_id = @id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Report not found.' });
    }
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Get report error:', err);
    res.status(500).json({ message: 'Error fetching report.' });
  }
};

// PUT /api/emergency/:id/status
const updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Assigned', 'InProgress', 'Resolved'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('status', sql.VarChar, status)
      .query(`
        UPDATE EmergencyReports 
        SET status = @status, updated_at = GETDATE()
        OUTPUT INSERTED.*
        WHERE report_id = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Report not found.' });
    }
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Update status error:', err);
    res.status(500).json({ message: 'Error updating report status.' });
  }
};

// GET /api/emergency/stats
const getStats = async (req, res) => {
  try {
    const pool = await getPool();

    const byType = await pool.request().query(
      'SELECT disaster_type, COUNT(*) AS total FROM EmergencyReports GROUP BY disaster_type'
    );
    const bySeverity = await pool.request().query(
      'SELECT severity, COUNT(*) AS total FROM EmergencyReports GROUP BY severity'
    );
    const byStatus = await pool.request().query(
      'SELECT status, COUNT(*) AS total FROM EmergencyReports GROUP BY status'
    );
    const byLocation = await pool.request().query(
      'SELECT location, COUNT(*) AS total FROM EmergencyReports GROUP BY location ORDER BY total DESC'
    );
    const total = await pool.request().query(
      'SELECT COUNT(*) AS total FROM EmergencyReports'
    );
    const totalUsers = await pool.request().query(
      'SELECT COUNT(*) AS total FROM Users'
    );

    res.json({
      total: total.recordset[0].total,
      totalUsers: totalUsers.recordset[0].total,
      byType: byType.recordset,
      bySeverity: bySeverity.recordset,
      byStatus: byStatus.recordset,
      byLocation: byLocation.recordset
    });
  } catch (err) {
    console.error('Get stats error:', err);
    res.status(500).json({ message: 'Error fetching stats.' });
  }
};

// GET /api/emergency/my - reports for logged in citizen
const getMyReports = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('citizen_id', sql.Int, req.user.user_id)
      .query('SELECT * FROM EmergencyReports WHERE citizen_id = @citizen_id ORDER BY reported_at DESC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching your reports.' });
  }
};

module.exports = { getAllReports, createReport, getReportById, updateReportStatus, getStats, getMyReports };
