const { getPool, sql } = require('../config/db');

// GET /api/teams
const getAllTeams = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM RescueTeams ORDER BY created_at DESC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching teams.' });
  }
};

// GET /api/teams/available
const getAvailableTeams = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT * FROM RescueTeams WHERE status = 'Available'");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching available teams.' });
  }
};

// POST /api/teams
const createTeam = async (req, res) => {
  try {
    const { team_name, team_type, current_location } = req.body;
    if (!team_name || !team_type) {
      return res.status(400).json({ message: 'Team name and type are required.' });
    }
    const pool = await getPool();
    const result = await pool.request()
      .input('team_name', sql.VarChar, team_name)
      .input('team_type', sql.VarChar, team_type)
      .input('current_location', sql.VarChar, current_location)
      .query(`
        INSERT INTO RescueTeams (team_name, team_type, current_location)
        VALUES (@team_name, @team_type, @current_location);
        SELECT * FROM RescueTeams WHERE team_id = SCOPE_IDENTITY();
      `);
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error creating team.' });
  }
};

// PUT /api/teams/:id/status
const updateTeamStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('status', sql.VarChar, status)
      .query(`
        UPDATE RescueTeams SET status = @status
        WHERE team_id = @id;
        SELECT * FROM RescueTeams WHERE team_id = @id;
      `);
    if (result.recordset.length === 0) return res.status(404).json({ message: 'Team not found.' });
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error updating team status.' });
  }
};

// POST /api/teams/assign - uses transaction
const assignTeam = async (req, res) => {
  try {
    const { team_id, report_id } = req.body;
    if (!team_id || !report_id) {
      return res.status(400).json({ message: 'Team ID and Report ID are required.' });
    }

    const pool = await getPool();
    const transaction = new sql.Transaction(pool);

    try {
      await transaction.begin();
      const request1 = new sql.Request(transaction);

      // Create assignment
      const assignment = await request1
        .input('team_id', sql.Int, team_id)
        .input('report_id', sql.Int, report_id)
        .input('assigned_by', sql.Int, req.user.user_id)
        .query(`
          INSERT INTO TeamAssignments (team_id, report_id, assigned_by)
          VALUES (@team_id, @report_id, @assigned_by);
          SELECT * FROM TeamAssignments WHERE assignment_id = SCOPE_IDENTITY();
        `);

      // Update report status (trigger handles team status)
      const request2 = new sql.Request(transaction);
      await request2
        .input('report_id', sql.Int, report_id)
        .query("UPDATE EmergencyReports SET status = 'Assigned', updated_at = GETDATE() WHERE report_id = @report_id");

      // Audit log
      const request3 = new sql.Request(transaction);
      await request3
        .input('user_id', sql.Int, req.user.user_id)
        .input('record_id', sql.Int, assignment.recordset[0].assignment_id)
        .query(`
          INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
          VALUES (@user_id, 'INSERT', 'TeamAssignments', @record_id, 'Team assigned to report')
        `);

      await transaction.commit();
      res.status(201).json(assignment.recordset[0]);
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Assign team error:', err);
    res.status(500).json({ message: 'Error assigning team.' });
  }
};

// GET /api/teams/assignments
const getAssignments = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT ta.*, rt.team_name, rt.team_type,
             er.location, er.disaster_type, er.severity,
             u.name AS assigned_by_name
      FROM TeamAssignments ta
      JOIN RescueTeams rt ON ta.team_id = rt.team_id
      JOIN EmergencyReports er ON ta.report_id = er.report_id
      LEFT JOIN Users u ON ta.assigned_by = u.user_id
      ORDER BY ta.assigned_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching assignments.' });
  }
};

// PUT /api/teams/assignments/:id/complete - uses transaction
const completeAssignment = async (req, res) => {
  try {
    const pool = await getPool();
    const transaction = new sql.Transaction(pool);

    try {
      await transaction.begin();

      const request1 = new sql.Request(transaction);
      const result = await request1
        .input('id', sql.Int, req.params.id)
        .query(`
          UPDATE TeamAssignments 
          SET status = 'Completed', completed_at = GETDATE()
          WHERE assignment_id = @id;
          SELECT * FROM TeamAssignments WHERE assignment_id = @id;
        `);

      if (result.recordset.length === 0) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Assignment not found.' });
      }

      // Update report status
      const request2 = new sql.Request(transaction);
      await request2
        .input('report_id', sql.Int, result.recordset[0].report_id)
        .query("UPDATE EmergencyReports SET status = 'Resolved', updated_at = GETDATE() WHERE report_id = @report_id");

      await transaction.commit();
      res.json(result.recordset[0]);
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Complete assignment error:', err);
    res.status(500).json({ message: 'Error completing assignment.' });
  }
};

module.exports = { getAllTeams, getAvailableTeams, createTeam, updateTeamStatus, assignTeam, getAssignments, completeAssignment };
