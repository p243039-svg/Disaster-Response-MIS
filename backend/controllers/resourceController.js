const { getPool, sql } = require('../config/db');

// GET /api/resources
const getAllResources = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT r.*, w.name AS warehouse_name, w.location AS warehouse_location
      FROM Resources r
      JOIN Warehouses w ON r.warehouse_id = w.warehouse_id
      ORDER BY r.updated_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching resources.' });
  }
};

// GET /api/resources/low-stock
const getLowStock = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM vw_InventoryView WHERE stock_status = \'LOW\'');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching low stock resources.' });
  }
};

// POST /api/resources
const createResource = async (req, res) => {
  try {
    const { name, type, quantity, unit, warehouse_id, threshold } = req.body;
    if (!name || !type || !warehouse_id) {
      return res.status(400).json({ message: 'Name, type, and warehouse are required.' });
    }
    const pool = await getPool();
    const result = await pool.request()
      .input('name', sql.VarChar, name)
      .input('type', sql.VarChar, type)
      .input('quantity', sql.Int, quantity || 0)
      .input('unit', sql.VarChar, unit)
      .input('warehouse_id', sql.Int, warehouse_id)
      .input('threshold', sql.Int, threshold || 10)
      .query(`
        INSERT INTO Resources (name, type, quantity, unit, warehouse_id, threshold)
        VALUES (@name, @type, @quantity, @unit, @warehouse_id, @threshold);
        SELECT * FROM Resources WHERE resource_id = SCOPE_IDENTITY();
      `);
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error creating resource.' });
  }
};

// PUT /api/resources/:id
const updateResource = async (req, res) => {
  try {
    const { quantity, name, type, unit, threshold } = req.body;
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('quantity', sql.Int, quantity)
      .input('name', sql.VarChar, name)
      .input('type', sql.VarChar, type)
      .input('unit', sql.VarChar, unit)
      .input('threshold', sql.Int, threshold)
      .query(`
        UPDATE Resources 
        SET quantity = COALESCE(@quantity, quantity),
            name = COALESCE(@name, name),
            type = COALESCE(@type, type),
            unit = COALESCE(@unit, unit),
            threshold = COALESCE(@threshold, threshold),
            updated_at = GETDATE()
        WHERE resource_id = @id;
        SELECT * FROM Resources WHERE resource_id = @id;
      `);
    if (result.recordset.length === 0) return res.status(404).json({ message: 'Resource not found.' });
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Update resource error:', err);
    res.status(500).json({ message: 'Error updating resource.' });
  }
};

// POST /api/resources/allocate - uses transaction
const allocateResource = async (req, res) => {
  try {
    const { resource_id, report_id, quantity } = req.body;
    if (!resource_id || !report_id || !quantity) {
      return res.status(400).json({ message: 'Resource ID, Report ID, and quantity are required.' });
    }

    const pool = await getPool();
    const transaction = new sql.Transaction(pool);

    try {
      await transaction.begin();

      // Check available quantity
      const request0 = new sql.Request(transaction);
      const check = await request0
        .input('resource_id', sql.Int, resource_id)
        .query('SELECT quantity, name FROM Resources WHERE resource_id = @resource_id');

      if (check.recordset.length === 0) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Resource not found.' });
      }
      if (check.recordset[0].quantity < quantity) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Insufficient stock. Available: ' + check.recordset[0].quantity });
      }

      // Insert allocation (trigger will deduct stock)
      const request1 = new sql.Request(transaction);
      const result = await request1
        .input('resource_id', sql.Int, resource_id)
        .input('report_id', sql.Int, report_id)
        .input('allocated_by', sql.Int, req.user.user_id)
        .input('quantity', sql.Int, quantity)
        .query(`
          INSERT INTO ResourceAllocations (resource_id, report_id, allocated_by, quantity)
          VALUES (@resource_id, @report_id, @allocated_by, @quantity);
          SELECT * FROM ResourceAllocations WHERE alloc_id = SCOPE_IDENTITY();
        `);

      // Audit log
      const request2 = new sql.Request(transaction);
      await request2
        .input('user_id', sql.Int, req.user.user_id)
        .input('record_id', sql.Int, result.recordset[0].alloc_id)
        .input('new_value', sql.Text, `Allocated ${quantity} of ${check.recordset[0].name}`)
        .query(`
          INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
          VALUES (@user_id, 'INSERT', 'ResourceAllocations', @record_id, @new_value)
        `);

      await transaction.commit();
      res.status(201).json(result.recordset[0]);
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Allocate resource error:', err);
    res.status(500).json({ message: 'Error allocating resource.' });
  }
};

// GET /api/resources/allocations
const getAllocations = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT ra.*, r.name AS resource_name, r.type AS resource_type,
             er.location, er.disaster_type, u.name AS allocated_by_name
      FROM ResourceAllocations ra
      JOIN Resources r ON ra.resource_id = r.resource_id
      JOIN EmergencyReports er ON ra.report_id = er.report_id
      LEFT JOIN Users u ON ra.allocated_by = u.user_id
      ORDER BY ra.allocated_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching allocations.' });
  }
};

// GET /api/warehouses
const getWarehouses = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT w.*, u.name AS manager_name
      FROM Warehouses w
      LEFT JOIN Users u ON w.manager_id = u.user_id
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching warehouses.' });
  }
};

// POST /api/warehouses
const createWarehouse = async (req, res) => {
  try {
    const { name, location, manager_id } = req.body;
    const pool = await getPool();
    const result = await pool.request()
      .input('name', sql.VarChar, name)
      .input('location', sql.VarChar, location)
      .input('manager_id', sql.Int, manager_id)
      .query(`
        INSERT INTO Warehouses (name, location, manager_id)
        VALUES (@name, @location, @manager_id);
        SELECT * FROM Warehouses WHERE warehouse_id = SCOPE_IDENTITY();
      `);
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error creating warehouse.' });
  }
};

// GET /api/warehouses/:id/inventory
const getWarehouseInventory = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('SELECT * FROM vw_InventoryView WHERE resource_id IN (SELECT resource_id FROM Resources WHERE warehouse_id = @id)');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching inventory.' });
  }
};

// GET /api/resources/alerts
const getAlerts = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT a.*, r.name AS resource_name, r.type AS resource_type, r.quantity
      FROM Alerts a
      JOIN Resources r ON a.resource_id = r.resource_id
      ORDER BY a.created_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching alerts.' });
  }
};

// GET /api/resources/summary
const getSummary = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT type, SUM(quantity) AS total_quantity, COUNT(*) AS item_count
      FROM Resources
      GROUP BY type
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching resource summary.' });
  }
};

module.exports = { 
  getAllResources, getLowStock, createResource, updateResource, 
  allocateResource, getAllocations, getWarehouses, createWarehouse, 
  getWarehouseInventory, getAlerts, getSummary 
};
