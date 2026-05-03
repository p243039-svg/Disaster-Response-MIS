const { getPool, sql } = require('../config/db');

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const pool = await getPool();

    const phoneMeta = await pool.request().query(`
      SELECT CASE WHEN COL_LENGTH('Users', 'phone') IS NULL THEN 0 ELSE 1 END AS has_phone
    `);
    const hasPhone = phoneMeta.recordset[0]?.has_phone === 1;

    const phoneSelect = hasPhone ? 'u.phone' : 'CAST(NULL AS VARCHAR(20)) AS phone';
    const result = await pool.request().query(`
      SELECT u.user_id, u.name, u.email, ${phoneSelect}, u.role_id, r.role_name as role, u.is_active, u.created_at
      FROM Users u
      JOIN Roles r ON u.role_id = r.role_id
      ORDER BY u.created_at DESC
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error('GET USERS ERROR:', err);
    res.status(500).json({ message: 'Error fetching users.' });
  }
};

// PUT /api/admin/users/:id/status
const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('is_active', sql.Bit, (status === 'Active' || status === 'active' || status === true) ? 1 : 0)
      .query('UPDATE Users SET is_active = @is_active WHERE user_id = @id');
    res.json({ message: 'User status synchronized successfully' });
  } catch (err) {
    console.error('STATUS UPDATE ERROR:', err);
    res.status(500).json({ message: 'Internal system error during status synchronization.' });
  }
};

// DELETE /api/admin/users/:id - Hard delete with deactivation fallback
const deleteUser = async (req, res) => {
  try {
    const pool = await getPool();
    const targetId = parseInt(req.params.id);
    const actorId = req.user ? parseInt(req.user.user_id) : null;
    
    if (actorId && targetId === actorId) {
        return res.status(400).json({ message: 'Cannot delete your own account.' });
    }

    try {
      // Try hard delete
      const result = await pool.request()
        .input('id', sql.Int, targetId)
        .query('DELETE FROM Users WHERE user_id = @id');

      if (result.rowsAffected[0] === 0) {
        return res.status(404).json({ message: 'User not found.' });
      }

      // Log deletion
      try {
        if (actorId) {
          await pool.request()
            .input('user_id', sql.Int, actorId)
            .input('target_id', sql.Int, targetId)
            .query(`
              INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
              VALUES (@user_id, 'DELETE', 'Users', @target_id, 'User permanently deleted')
            `);
        }
      } catch (auditErr) {
        console.error('Audit log error (non-blocking):', auditErr);
      }

      return res.json({ message: 'User permanently deleted.' });
    } catch (deleteErr) {
      // FK constraint prevents delete - deactivate instead
      if (deleteErr.message.includes('FK') || deleteErr.message.includes('FOREIGN KEY') || deleteErr.message.includes('constraint')) {
        await pool.request()
          .input('id', sql.Int, targetId)
          .query('UPDATE Users SET is_active = 0 WHERE user_id = @id');

        return res.status(409).json({
          message: 'User has linked records. Account deactivated instead.'
        });
      }
      throw deleteErr;
    }
  } catch (err) {
    console.error('DELETE ERROR:', err);
    res.status(500).json({ message: 'Error deleting user.' });
  }
};

// GET /api/admin/roles
const getRoles = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM Roles');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching roles' });
  }
};

// PUT /api/admin/roles/:id/permissions
const updateRolePermissions = async (req, res) => {
  try {
    const { permissions } = req.body;
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('permissions', sql.Text, permissions)
      .query('UPDATE Roles SET permissions = @permissions WHERE role_id = @id');
    res.json({ message: 'Permissions updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating permissions' });
  }
};

// GET /api/admin/audit
const getAuditLogs = async (req, res) => {
    try {
      const { search, action, from, to } = req.query;
      const pool = await getPool();
      let query = `
        SELECT al.*, u.name as user_name, r.role_name
        FROM AuditLogs al
        LEFT JOIN Users u ON al.user_id = u.user_id
        LEFT JOIN Roles r ON u.role_id = r.role_id
        WHERE 1=1
      `;
      const request = pool.request();
  
      if (search) {
        query += ' AND (u.name LIKE @search OR al.table_name LIKE @search)';
        request.input('search', sql.VarChar, `%${search}%`);
      }
      if (action) {
        query += ' AND al.action = @action';
        request.input('action', sql.VarChar, action);
      }
      if (from) {
        query += ' AND al.logged_at >= @from';
        request.input('from', sql.DateTime, from);
      }
      if (to) {
        query += ' AND al.logged_at <= @to';
        request.input('to', sql.DateTime, to);
      }
  
      query += ' ORDER BY al.logged_at DESC';
      const result = await request.query(query);
      res.json(result.recordset);
    } catch (err) {
      res.status(500).json({ message: 'Error fetching audit logs' });
    }
  };

// GET /api/admin/stats
const getDashboardStats = async (req, res) => {
  try {
    const pool = await getPool();
    
    const [reports, teams, inventory, finance, approvals] = await Promise.all([
      pool.request().query("SELECT COUNT(*) as count FROM EmergencyReports WHERE CAST(reported_at AS DATE) = CAST(GETDATE() AS DATE)"),
      pool.request().query("SELECT COUNT(*) as count FROM RescueTeams WHERE status = 'Deployed' OR status = 'Assigned'"),
      pool.request().query("SELECT COUNT(*) as count FROM Resources WHERE quantity < threshold"),
      pool.request().query("SELECT SUM(amount) as total FROM Transactions WHERE type = 'Donation' AND MONTH(created_at) = MONTH(GETDATE())"),
      pool.request().query("SELECT status, COUNT(*) as count FROM ApprovalRequests GROUP BY status")
    ]);

    res.json({
      reportsToday: reports.recordset[0].count,
      activeTeams: teams.recordset[0].count,
      lowStock: inventory.recordset[0].count,
      monthlyDonations: finance.recordset[0].total || 0,
      approvalStats: approvals.recordset.reduce((acc, curr) => {
        acc[curr.status.toLowerCase()] = curr.count;
        return acc;
      }, { pending: 0, approved: 0, rejected: 0 })
    });
  } catch (err) {
    console.error('STATS ERROR:', err);
    res.status(500).json({ message: 'Error fetching admin stats' });
  }
};

module.exports = { 
  getAllUsers, 
  updateUserStatus,
  deleteUser,
  getRoles, 
  updateRolePermissions,
  getAuditLogs,
  getDashboardStats
};
