const { getPool, sql } = require('../config/db');

// GET /api/finance/transactions
const getTransactions = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT t.*, de.name AS disaster_name, u.name AS performed_by_name
      FROM Transactions t
      LEFT JOIN DisasterEvents de ON t.disaster_id = de.disaster_id
      LEFT JOIN Users u ON t.performed_by = u.user_id
      ORDER BY t.created_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching transactions.' });
  }
};

// POST /api/finance/transactions - uses transaction
const createTransaction = async (req, res) => {
  try {
    const { type, amount, description, disaster_id } = req.body;
    
    // Robust parsing: strip commas, symbols, etc.
    const cleanAmount = parseFloat(amount?.toString().replace(/[$,]/g, '')) || 0;
    
    // Server-side threshold enforcement
    const THRESHOLD = 10000;
    const isLargeExpense = (type === 'Expense' || type === 'Procurement') && cleanAmount > THRESHOLD;
    const status = isLargeExpense ? 'Pending' : 'Approved';

    if (!type || cleanAmount <= 0) {
      return res.status(400).json({ message: 'Type and valid amount are required.' });
    }

    const pool = await getPool();
    const transaction = new sql.Transaction(pool);

    try {
      await transaction.begin();

      const request1 = new sql.Request(transaction);
      const result = await request1
        .input('type', sql.VarChar, type)
        .input('amount', sql.Decimal(18, 2), cleanAmount)
        .input('description', sql.Text, description)
        .input('disaster_id', sql.Int, disaster_id)
        .input('status', sql.VarChar, status)
        .input('performed_by', sql.Int, req.user.user_id)
        .query(`
          INSERT INTO Transactions (type, amount, description, disaster_id, performed_by, status)
          VALUES (@type, @amount, @description, @disaster_id, @performed_by, @status);
          SELECT * FROM Transactions WHERE txn_id = SCOPE_IDENTITY();
        `);

      const newTxn = result.recordset[0];

      // If status is Pending, create an ApprovalRequest
      if (status === 'Pending') {
        const request2 = new sql.Request(transaction);
        await request2
          .input('request_type', sql.VarChar, 'LargeExpense')
          .input('requested_by', sql.Int, req.user.user_id)
          .input('reference_id', sql.Int, newTxn.txn_id)
          .input('request_note', sql.Text, `Large Expense: ${description} ($${amount})`)
          .query(`
            INSERT INTO ApprovalRequests (request_type, requested_by, reference_id, request_note)
            VALUES (@request_type, @requested_by, @reference_id, @request_note)
          `);
      }

      await transaction.commit();
      res.status(201).json(newTxn);
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Create transaction error:', err);
    res.status(500).json({ message: 'Error creating transaction.' });
  }
};

// GET /api/finance/donations
const getDonations = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT d.*, de.name AS disaster_name
      FROM Donations d
      LEFT JOIN DisasterEvents de ON d.disaster_id = de.disaster_id
      ORDER BY d.donated_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching donations.' });
  }
};

// POST /api/finance/donations
const createDonation = async (req, res) => {
  try {
    const { donor_name, donor_type, amount, disaster_id } = req.body;
    if (!amount) return res.status(400).json({ message: 'Amount is required.' });

    const pool = await getPool();
    const result = await pool.request()
      .input('donor_name', sql.VarChar, donor_name)
      .input('donor_type', sql.VarChar, donor_type)
      .input('amount', sql.Decimal(18, 2), amount)
      .input('disaster_id', sql.Int, disaster_id)
      .query(`
        INSERT INTO Donations (donor_name, donor_type, amount, disaster_id)
        VALUES (@donor_name, @donor_type, @amount, @disaster_id);
        SELECT * FROM Donations WHERE donation_id = SCOPE_IDENTITY();
      `);
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error creating donation.' });
  }
};

// GET /api/finance/summary
const getSummary = async (req, res) => {
  try {
    const pool = await getPool();
    const txnSummary = await pool.request().query(`
      SELECT type, SUM(amount) AS total_amount, COUNT(*) AS transaction_count
      FROM Transactions GROUP BY type
    `);
    const donationSummary = await pool.request().query(`
      SELECT SUM(amount) AS total_donations, COUNT(*) AS total_donors
      FROM Donations
    `);
    const budgetSummary = await pool.request().query(`
      SELECT de.name AS disaster_name, de.budget,
        ISNULL(SUM(t.amount), 0) AS total_spent,
        (de.budget - ISNULL(SUM(t.amount), 0)) AS remaining_budget
      FROM DisasterEvents de
      LEFT JOIN Transactions t ON de.disaster_id = t.disaster_id
      GROUP BY de.name, de.budget
    `);

    res.json({
      transactions: txnSummary.recordset,
      donations: donationSummary.recordset[0],
      budgets: budgetSummary.recordset
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching summary.' });
  }
};

// GET /api/finance/audit-trail
const getAuditTrail = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM vw_AuditTrail ORDER BY logged_at DESC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching audit trail.' });
  }
};

// GET /api/finance/budget/:disaster_id
const getBudget = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('disaster_id', sql.Int, req.params.disaster_id)
      .query(`
        SELECT de.name, de.budget, de.type, de.location, de.start_date, de.end_date,
          ISNULL(SUM(t.amount), 0) AS total_spent,
          (de.budget - ISNULL(SUM(t.amount), 0)) AS remaining_budget
        FROM DisasterEvents de
        LEFT JOIN Transactions t ON de.disaster_id = t.disaster_id
        WHERE de.disaster_id = @disaster_id
        GROUP BY de.name, de.budget, de.type, de.location, de.start_date, de.end_date
      `);
    if (result.recordset.length === 0) return res.status(404).json({ message: 'Disaster event not found.' });
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching budget.' });
  }
};

// GET /api/finance/disasters
const getDisasters = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM DisasterEvents ORDER BY start_date DESC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching disasters.' });
  }
};

// PUT /api/finance/budget/:disaster_id
const updateBudget = async (req, res) => {
  try {
    const { amount, action } = req.body; // action: 'increase' or 'set'
    if (!amount || Number(amount) < 0) return res.status(400).json({ message: 'Valid amount required.' });

    const pool = await getPool();
    let query = "UPDATE DisasterEvents SET budget = @amount WHERE disaster_id = @id";
    if (action === 'increase') {
      query = "UPDATE DisasterEvents SET budget = ISNULL(budget, 0) + @amount WHERE disaster_id = @id";
    }

    const result = await pool.request()
      .input('amount', sql.Decimal(18, 2), amount)
      .input('id', sql.Int, req.params.disaster_id)
      .query(query);
      
    if (result.rowsAffected[0] === 0) return res.status(404).json({ message: 'Disaster event not found.' });

    res.json({ message: 'Budget updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating budget.' });
  }
};

module.exports = { getTransactions, createTransaction, getDonations, createDonation, getSummary, getAuditTrail, getBudget, getDisasters, updateBudget };
