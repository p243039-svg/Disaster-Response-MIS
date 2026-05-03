const { getPool, sql } = require('../config/db');

// GET /api/field/dashboard - officer's stats
const getDashboard = async (req, res) => {
  try {
    const pool = await getPool();
    const userId = req.user.user_id;

    const stats = await pool.request()
      .input('user_id', sql.Int, userId)
      .query(`
        SELECT 
          (SELECT COUNT(*) FROM TeamAssignments WHERE status IN ('Assigned', 'InProgress')) AS active_assignments,
          (SELECT COUNT(*) FROM ApprovalRequests WHERE requested_by = @user_id AND status = 'Pending') AS pending_requests,
          (SELECT TOP 1 status FROM RescueTeams WHERE status != 'Available') AS team_status
      `);

    res.json(stats.recordset[0] || { active_assignments: 0, pending_requests: 0, team_status: 'Available' });
  } catch (err) {
    console.error('Dashboard Stats Error:', err);
    res.status(500).json({ message: 'Error fetching dashboard stats' });
  }
};

// GET /api/field/assignments - only this officer's assignments
const getAssignments = async (req, res) => {
  try {
    const pool = await getPool();
    const userId = req.user.user_id;

    const result = await pool.request()
      .query(`
        SELECT ta.*, er.location, er.disaster_type 
        FROM TeamAssignments ta
        INNER JOIN EmergencyReports er ON ta.report_id = er.report_id
        ORDER BY ta.assigned_at DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Fetch Assignments Error:', err);
    res.status(500).json({ message: 'Error fetching assignments' });
  }
};

// PUT /api/field/assignments/:id/status - update assignment status
const updateAssignmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const assignmentId = parseInt(req.params.id);
    const userId = req.user.user_id;
    const pool = await getPool();

    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      // Update assignment status
      await transaction.request()
        .input('id', sql.Int, assignmentId)
        .input('status', sql.VarChar, status)
        .query('UPDATE TeamAssignments SET status = @status, completed_at = CASE WHEN @status = \'Completed\' THEN GETDATE() ELSE NULL END WHERE assignment_id = @id');

      // If completed, update team availability AND report status
      if (status === 'Completed') {
        await transaction.request()
          .input('id', sql.Int, assignmentId)
          .query(`
            UPDATE RescueTeams SET status = 'Available' 
            WHERE team_id = (SELECT team_id FROM TeamAssignments WHERE assignment_id = @id);
            
            UPDATE EmergencyReports SET status = 'Resolved', updated_at = GETDATE()
            WHERE report_id = (SELECT report_id FROM TeamAssignments WHERE assignment_id = @id);
          `);
      }

      // Log action
      await transaction.request()
        .input('user_id', sql.Int, userId)
        .input('action', sql.VarChar, 'UPDATE_ASSIGNMENT')
        .input('record_id', sql.Int, assignmentId)
        .query(`
          INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
          VALUES (@user_id, @action, 'TeamAssignments', @record_id, @action)
        `);

      await transaction.commit();
      res.json({ message: 'Assignment status updated' });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating assignment status' });
  }
};

// GET /api/field/assignments/:id - read-only incident details
const getAssignmentDetails = async (req, res) => {
  try {
    const pool = await getPool();
    const reportId = parseInt(req.params.id);

    const result = await pool.request()
      .input('report_id', sql.Int, reportId)
      .query(`
        SELECT * FROM EmergencyReports WHERE report_id = @report_id
      `);

    if (result.recordset.length === 0) return res.status(404).json({ message: 'Report not found' });
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching report details' });
  }
};

// GET /api/field/team - get active teams info
const getTeamInfo = async (req, res) => {
  try {
    const pool = await getPool();

    const result = await pool.request()
      .query(`
        SELECT DISTINCT rt.* FROM RescueTeams rt
        JOIN TeamAssignments ta ON rt.team_id = ta.team_id
        WHERE ta.status != 'Completed'
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Fetch Team Info Error:', err);
    res.status(500).json({ message: 'Error fetching team info' });
  }
};

// PUT /api/field/team/:id/location - update team location
const updateTeamLocation = async (req, res) => {
  try {
    const { current_location } = req.body;
    const teamId = parseInt(req.params.id);
    const pool = await getPool();

    const result = await pool.request()
      .input('id', sql.Int, teamId)
      .input('location', sql.VarChar, current_location)
      .query(`
        UPDATE RescueTeams SET current_location = @location WHERE team_id = @id;
        SELECT * FROM RescueTeams WHERE team_id = @id;
      `);

    if (result.recordset.length === 0) return res.status(404).json({ message: 'Team not found' });
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error updating team location' });
  }
};

// POST /api/field/requests - submit resource request
const createResourceRequest = async (req, res) => {
  try {
    const { report_id, resource_type, quantity, unit, justification } = req.body;
    const userId = req.user.user_id;
    const pool = await getPool();

    const result = await pool.request()
      .input('user_id', sql.Int, userId)
      .input('report_id', sql.Int, report_id)
      .input('type', sql.VarChar, resource_type)
      .input('qty', sql.Int, quantity)
      .input('unit', sql.VarChar, unit)
      .input('justification', sql.VarChar, justification)
      .input('status', sql.VarChar, 'Pending')
      .query(`
        INSERT INTO ApprovalRequests (request_type, requested_by, record_id, status, request_note, created_at)
        VALUES ('ResourceRequest', @user_id, @report_id, @status, @justification, GETDATE());
        SELECT * FROM ApprovalRequests WHERE req_id = SCOPE_IDENTITY();
      `);

    res.status(201).json({ message: 'Resource request submitted', request: result.recordset[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error creating resource request' });
  }
};

// GET /api/field/requests - get officer's requests
const getResourceRequests = async (req, res) => {
  try {
    const pool = await getPool();
    const userId = req.user.user_id;

    const result = await pool.request()
      .input('user_id', sql.Int, userId)
      .query(`
        SELECT ar.*, er.location FROM ApprovalRequests ar
        LEFT JOIN EmergencyReports er ON ar.record_id = er.report_id
        WHERE ar.requested_by = @user_id AND ar.request_type = 'ResourceRequest'
        ORDER BY ar.created_at DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching resource requests' });
  }
};

// POST /api/field/logs - add activity log entry
const addActivityLog = async (req, res) => {
  try {
    const { assignment_id, action_taken, resources_consumed } = req.body;
    const userId = req.user.user_id;
    const pool = await getPool();

    const result = await pool.request()
      .input('user_id', sql.Int, userId)
      .input('assignment_id', sql.Int, assignment_id)
      .input('action', sql.VarChar, action_taken)
      .input('resources', sql.VarChar, JSON.stringify(resources_consumed))
      .query(`
        INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value, logged_at)
        VALUES (@user_id, 'FIELD_LOG', 'TeamAssignments', @assignment_id, @action, GETDATE());
        SELECT * FROM AuditLogs WHERE log_id = SCOPE_IDENTITY();
      `);

    res.status(201).json({ message: 'Activity log entry created', log: result.recordset[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error creating activity log' });
  }
};

// GET /api/field/logs - get officer's activity logs
const getActivityLogs = async (req, res) => {
  try {
    const pool = await getPool();
    const userId = req.user.user_id;

    const result = await pool.request()
      .input('user_id', sql.Int, userId)
      .query(`
        SELECT al.* FROM AuditLogs al
        WHERE al.user_id = @user_id AND al.action = 'FIELD_LOG'
        ORDER BY al.logged_at DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching activity logs' });
  }
};

module.exports = {
  getDashboard,
  getAssignments,
  updateAssignmentStatus,
  getAssignmentDetails,
  getTeamInfo,
  updateTeamLocation,
  createResourceRequest,
  getResourceRequests,
  addActivityLog,
  getActivityLogs
};
