const { getPool, sql } = require('../config/db');

// GET /api/approvals
const getAllApprovals = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT ar.*, 
             u1.name AS requested_by_name,
             u2.name AS approved_by_name
      FROM ApprovalRequests ar
      LEFT JOIN Users u1 ON ar.requested_by = u1.user_id
      LEFT JOIN Users u2 ON ar.approved_by = u2.user_id
      ORDER BY ar.created_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching approvals.' });
  }
};

// GET /api/approvals/deployments
const getDeploymentRequests = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT ar.*, u.name AS requested_by_name, er.location, er.disaster_type
      FROM ApprovalRequests ar
      LEFT JOIN Users u ON ar.requested_by = u.user_id
      LEFT JOIN EmergencyReports er ON ar.record_id = er.report_id
      WHERE ar.request_type = 'Deployment' AND ar.status = 'Pending'
      ORDER BY ar.created_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching deployment requests.' });
  }
};

// GET /api/approvals/pending
const getPendingApprovals = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT ar.*, u.name AS requested_by_name
      FROM ApprovalRequests ar
      LEFT JOIN Users u ON ar.requested_by = u.user_id
      WHERE ar.status = 'Pending'
      ORDER BY ar.created_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching pending approvals.' });
  }
};

// POST /api/approvals
const createApproval = async (req, res) => {
  try {
    const { request_type, record_id, request_note } = req.body;
    if (!request_type) return res.status(400).json({ message: 'Request type is required.' });

    const pool = await getPool();
    const result = await pool.request()
      .input('request_type', sql.VarChar, request_type)
      .input('requested_by', sql.Int, req.user.user_id)
      .input('record_id', sql.Int, record_id)
      .input('request_note', sql.Text, request_note)
      .query(`
        INSERT INTO ApprovalRequests (request_type, requested_by, record_id, request_note)
        VALUES (@request_type, @requested_by, @record_id, @request_note);
        SELECT * FROM ApprovalRequests WHERE req_id = SCOPE_IDENTITY();
      `);
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error creating approval request.' });
  }
};

// PUT /api/approvals/:id/approve - enhanced for deployment
const approveRequest = async (req, res) => {
  try {
    const { response_note, team_id } = req.body;
    const pool = await getPool();
    const transaction = new sql.Transaction(pool);

    try {
      await transaction.begin();

      const request1 = new sql.Request(transaction);
      const result = await request1
        .input('id', sql.Int, req.params.id)
        .input('approved_by', sql.Int, req.user.user_id)
        .input('response_note', sql.Text, response_note)
        .query(`
          UPDATE ApprovalRequests 
          SET status = 'Approved', approved_by = @approved_by,
              response_note = @response_note, responded_at = GETDATE()
          WHERE req_id = @id AND status = 'Pending';
          SELECT * FROM ApprovalRequests WHERE req_id = @id;
        `);

      if (result.recordset.length === 0) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Pending request not found.' });
      }

      const approval = result.recordset[0];

      // If it's a deployment request, actually assign the team
      if (approval.request_type === 'Deployment' && team_id) {
        const requestAssignment = new sql.Request(transaction);
        await requestAssignment
          .input('team_id', sql.Int, team_id)
          .input('report_id', sql.Int, approval.record_id)
          .input('assigned_by', sql.Int, req.user.user_id)
          .query(`
            INSERT INTO TeamAssignments (team_id, report_id, assigned_by)
            VALUES (@team_id, @report_id, @assigned_by)
          `);

        const requestReport = new sql.Request(transaction);
        await requestReport
          .input('report_id', sql.Int, approval.record_id)
          .query("UPDATE EmergencyReports SET status = 'Assigned', updated_at = GETDATE() WHERE report_id = @report_id");
      }

      // If it's a large expense, update the Transaction table
      if (approval.request_type === 'LargeExpense') {
        const getTxnReq = new sql.Request(transaction);
        const txnRes = await getTxnReq
          .input('txn_id', sql.Int, approval.record_id)
          .query("SELECT amount, disaster_id FROM Transactions WHERE txn_id = @txn_id");
          
        if (txnRes.recordset.length > 0) {
          const txn = txnRes.recordset[0];
          
          if (txn.disaster_id) {
            const budgetReq = new sql.Request(transaction);
            const budgetRes = await budgetReq
              .input('disaster_id', sql.Int, txn.disaster_id)
              .query(`
                SELECT de.budget, de.name as disaster_name,
                       ISNULL((SELECT SUM(amount) FROM Transactions WHERE disaster_id = @disaster_id AND status = 'Approved' AND type IN ('Expense', 'Procurement')), 0) as total_spent,
                       ISNULL((SELECT SUM(amount) FROM Donations WHERE disaster_id = @disaster_id), 0) as total_donations
                FROM DisasterEvents de
                WHERE de.disaster_id = @disaster_id
              `);
              
            if (budgetRes.recordset.length > 0) {
              const b = budgetRes.recordset[0];
              const effectiveBudget = Number(b.budget) + Number(b.total_donations);
              const predictedSpend = Number(b.total_spent) + Number(txn.amount);
              
              if (predictedSpend > effectiveBudget) {
                await transaction.rollback();
                return res.status(409).json({
                  message: 'EXCEEDS_BUDGET',
                  details: 'Approving this expense would exceed the event budget.',
                  amount: txn.amount,
                  disaster_id: txn.disaster_id,
                  disaster_name: b.disaster_name,
                  effective_budget: effectiveBudget,
                  predicted_spend: predictedSpend
                });
              }
            }
          }

          const requestTxn = new sql.Request(transaction);
          await requestTxn
            .input('txn_id', sql.Int, approval.record_id)
            .query("UPDATE Transactions SET status = 'Approved' WHERE txn_id = @txn_id");
        }
      }

      // Audit log
      const requestAudit = new sql.Request(transaction);
      await requestAudit
        .input('user_id', sql.Int, req.user.user_id)
        .input('record_id', sql.Int, req.params.id)
        .query(`
          INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
          VALUES (@user_id, 'APPROVE', 'ApprovalRequests', @record_id, 'Request approved')
        `);

      await transaction.commit();
      res.json(approval);
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Approve error:', err);
    res.status(500).json({ message: 'Error approving request.' });
  }
};

// PUT /api/approvals/:id/reject
const rejectRequest = async (req, res) => {
  try {
    const { response_note } = req.body;
    const pool = await getPool();
    const transaction = new sql.Transaction(pool);

    try {
      await transaction.begin();

      const request1 = new sql.Request(transaction);
      const result = await request1
        .input('id', sql.Int, req.params.id)
        .input('approved_by', sql.Int, req.user.user_id)
        .input('response_note', sql.Text, response_note)
        .query(`
          UPDATE ApprovalRequests 
          SET status = 'Rejected', approved_by = @approved_by,
              response_note = @response_note, responded_at = GETDATE()
          WHERE req_id = @id AND status = 'Pending';
          SELECT * FROM ApprovalRequests WHERE req_id = @id;
        `);

      if (result.recordset.length === 0) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Pending request not found.' });
      }

      const approval = result.recordset[0];

      // If it's a large expense, update the Transaction table to Rejected
      if (approval.request_type === 'LargeExpense') {
        const requestTxn = new sql.Request(transaction);
        await requestTxn
          .input('txn_id', sql.Int, approval.record_id)
          .query("UPDATE Transactions SET status = 'Rejected' WHERE txn_id = @txn_id");
      }

      const request2 = new sql.Request(transaction);
      await request2
        .input('user_id', sql.Int, req.user.user_id)
        .input('record_id', sql.Int, req.params.id)
        .query(`
          INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
          VALUES (@user_id, 'REJECT', 'ApprovalRequests', @record_id, 'Request rejected')
        `);

      await transaction.commit();
      res.json(result.recordset[0]);
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    res.status(500).json({ message: 'Error rejecting request.' });
  }
};

// GET /api/approvals/summary
const getApprovalSummary = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT 
        (SELECT COUNT(*) FROM ApprovalRequests WHERE status = 'Pending') as pending,
        (SELECT COUNT(*) FROM ApprovalRequests WHERE status = 'Approved') as approved_total,
        (SELECT COUNT(*) FROM ApprovalRequests WHERE status = 'Rejected') as rejected_total,
        (SELECT COUNT(*) FROM ApprovalRequests WHERE status = 'Pending' AND (request_type IN ('Resource', 'ResourceRequest') OR request_note LIKE '%URGENT%')) as urgent
    `);

    const byType = await pool.request().query(`
      SELECT request_type, COUNT(*) as count FROM ApprovalRequests GROUP BY request_type
    `);

    const timeSeries = await pool.request().query(`
      SELECT CAST(created_at AS DATE) as date, COUNT(*) as count 
      FROM ApprovalRequests 
      WHERE created_at >= DATEADD(day, -14, GETDATE())
      GROUP BY CAST(created_at AS DATE)
      ORDER BY date ASC
    `);

    res.json({
      ...result.recordset[0],
      byType: byType.recordset,
      timeSeries: timeSeries.recordset
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching approval summary.' });
  }
};

module.exports = { 
    getAllApprovals, 
    getPendingApprovals, 
    getDeploymentRequests,
    getApprovalSummary,
    createApproval, 
    approveRequest, 
    rejectRequest 
};
