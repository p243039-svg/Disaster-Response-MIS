const { getPool, sql } = require('../config/db');

// GET /api/warehouse/dashboard - stats
const getDashboard = async (req, res) => {
  try {
    const pool = await getPool();

    const stats = await pool.request().query(`
      SELECT 
        (SELECT COUNT(DISTINCT resource_id) FROM Resources) AS total_resources,
        (SELECT COUNT(*) FROM Resources WHERE quantity < threshold) AS low_stock,
        (SELECT COUNT(*) FROM ApprovalRequests WHERE status = 'Pending') AS pending_requests,
        (SELECT COUNT(*) FROM ResourceAllocations WHERE CAST(allocated_at AS DATE) = CAST(GETDATE() AS DATE)) AS dispatches_today
    `);

    res.json(stats.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching dashboard stats' });
  }
};

// GET /api/warehouse/low-stock - resources below threshold
const getLowStock = async (req, res) => {
  try {
    const pool = await getPool();

    const result = await pool.request().query(`
      SELECT r.*, w.name as warehouse_name FROM Resources r
      JOIN Warehouses w ON r.warehouse_id = w.warehouse_id
      WHERE r.quantity < r.threshold
      ORDER BY (r.threshold - r.quantity) DESC
    `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching low stock' });
  }
};

// GET /api/warehouse/requests - pending allocation requests
const getRequests = async (req, res) => {
  try {
    const pool = await getPool();
    const { status } = req.query;

    let query = `
      SELECT ar.*, u.name as requested_by_name FROM ApprovalRequests ar
      LEFT JOIN Users u ON ar.requested_by = u.user_id
      WHERE ar.request_type = 'ResourceRequest'
    `;

    if (status) {
      query += ` AND ar.status = '${status}'`;
    }

    query += ' ORDER BY ar.created_at DESC';

    const result = await pool.request().query(query);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching requests' });
  }
};

// PUT /api/warehouse/requests/:id/approve - approve request
const approveRequest = async (req, res) => {
  try {
    const reqId = parseInt(req.params.id);
    const userId = req.user.user_id;
    const pool = await getPool();

    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      // Update request status
      await transaction.request()
        .input('id', sql.Int, reqId)
        .input('user_id', sql.Int, userId)
        .query(`
          UPDATE ApprovalRequests SET status = 'Approved', approved_by = @user_id, responded_at = GETDATE()
          WHERE req_id = @id
        `);

      // Log action
      await transaction.request()
        .input('user_id', sql.Int, userId)
        .input('record_id', sql.Int, reqId)
        .query(`
          INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
          VALUES (@user_id, 'APPROVE_REQUEST', 'ApprovalRequests', @record_id, 'Approved')
        `);

      await transaction.commit();
      res.json({ message: 'Request approved' });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error approving request' });
  }
};

// PUT /api/warehouse/requests/:id/reject - reject request
const rejectRequest = async (req, res) => {
  try {
    const reqId = parseInt(req.params.id);
    const { reason } = req.body;
    const userId = req.user.user_id;
    const pool = await getPool();

    const result = await pool.request()
      .input('id', sql.Int, reqId)
      .input('user_id', sql.Int, userId)
      .input('reason', sql.VarChar, reason)
      .query(`
        UPDATE ApprovalRequests SET status = 'Rejected', approved_by = @user_id, response_note = @reason, responded_at = GETDATE()
        WHERE req_id = @id;
        SELECT * FROM ApprovalRequests WHERE req_id = @id;
      `);

    res.json({ message: 'Request rejected', request: result.recordset[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error rejecting request' });
  }
};

// GET /api/warehouse/inventory - all resources
const getInventory = async (req, res) => {
  try {
    const pool = await getPool();
    const { warehouse_id } = req.query;

    let query = `
      SELECT r.*, w.name as warehouse_name FROM Resources r
      JOIN Warehouses w ON r.warehouse_id = w.warehouse_id
    `;

    if (warehouse_id) {
      query += ` WHERE r.warehouse_id = ${warehouse_id}`;
    }

    query += ' ORDER BY r.updated_at DESC';

    const result = await pool.request().query(query);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching inventory' });
  }
};

// GET /api/warehouse/warehouses - list all warehouses
const getWarehouses = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM Warehouses');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching warehouses' });
  }
};

// POST /api/warehouse/inventory/add-stock - add stock
const addStock = async (req, res) => {
  try {
    const { resource_id, quantity } = req.body;
    const userId = req.user.user_id;
    const pool = await getPool();

    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      const result = await transaction.request()
        .input('id', sql.Int, resource_id)
        .input('qty', sql.Int, quantity)
        .query(`
          UPDATE Resources SET quantity = quantity + @qty, updated_at = GETDATE() WHERE resource_id = @id;
          SELECT * FROM Resources WHERE resource_id = @id;
        `);

      // Trigger 'trg_AuditResources' handles the AuditLog entry automatically
      
      await transaction.commit();
      res.json({ message: 'Stock added', resource: result.recordset[0] });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error adding stock' });
  }
};

// PUT /api/warehouse/inventory/:id/threshold - update threshold
const updateThreshold = async (req, res) => {
  try {
    const { threshold } = req.body;
    const resourceId = parseInt(req.params.id);
    const pool = await getPool();

    const result = await pool.request()
      .input('id', sql.Int, resourceId)
      .input('threshold', sql.Int, threshold)
      .query(`
        UPDATE Resources SET threshold = @threshold WHERE resource_id = @id;
        SELECT * FROM Resources WHERE resource_id = @id;
      `);

    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error updating threshold' });
  }
};

// GET /api/warehouse/tracking - dispatched vs consumed
const getTracking = async (req, res) => {
  try {
    const pool = await getPool();

    const result = await pool.request().query(`
      SELECT ra.*, r.name as resource_name, er.location FROM ResourceAllocations ra
      JOIN Resources r ON ra.resource_id = r.resource_id
      JOIN EmergencyReports er ON ra.report_id = er.report_id
      ORDER BY ra.allocated_at DESC
    `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching tracking' });
  }
};

// POST /api/warehouse/tracking/:id/return - record return
const recordReturn = async (req, res) => {
  try {
    const { quantity_returned } = req.body;
    const allocationId = parseInt(req.params.id);
    const pool = await getPool();

    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      // Get resource_id from allocation
      const alloc = await transaction.request()
        .input('id', sql.Int, allocationId)
        .query('SELECT resource_id FROM ResourceAllocations WHERE alloc_id = @id');

      if (alloc.recordset.length === 0) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Allocation not found' });
      }

      const resourceId = alloc.recordset[0].resource_id;

      // Update inventory (Trigger 'trg_AuditResources' will log this)
      await transaction.request()
        .input('id', sql.Int, resourceId)
        .input('qty', sql.Int, quantity_returned)
        .query('UPDATE Resources SET quantity = quantity + @qty WHERE resource_id = @id');

      await transaction.commit();
      res.json({ message: 'Return recorded and inventory updated' });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error recording return' });
  }
};

module.exports = {
  getDashboard,
  getLowStock,
  getRequests,
  approveRequest,
  rejectRequest,
  getInventory,
  getWarehouses,
  addStock,
  updateThreshold,
  getTracking,
  recordReturn
};
