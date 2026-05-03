const { getPool, sql } = require('../config/db');

// GET /api/hospitals
const getAllHospitals = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT h.*, 
             (SELECT COUNT(*) FROM Patients p WHERE p.hospital_id = h.hospital_id AND p.condition = 'Critical' AND p.discharged_at IS NULL) as critical_count,
             (SELECT COUNT(*) FROM Patients p WHERE p.hospital_id = h.hospital_id AND p.condition = 'Severe' AND p.discharged_at IS NULL) as severe_count,
             (SELECT COUNT(*) FROM Patients p WHERE p.hospital_id = h.hospital_id AND p.condition = 'Stable' AND p.discharged_at IS NULL) as stable_count
      FROM Hospitals h
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching hospitals.' });
  }
};

// GET /api/hospitals/capacity
const getCapacity = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM vw_HospitalCapacity');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching capacity.' });
  }
};

// PUT /api/hospitals/:id/beds
const updateBeds = async (req, res) => {
  try {
    const { total_beds, available_beds } = req.body;
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('total_beds', sql.Int, total_beds !== undefined ? total_beds : null)
      .input('available_beds', sql.Int, available_beds !== undefined ? available_beds : null)
      .query(`
        UPDATE Hospitals 
        SET total_beds = COALESCE(@total_beds, total_beds),
            available_beds = COALESCE(@available_beds, available_beds)
        WHERE hospital_id = @id;
        
        SELECT * FROM Hospitals WHERE hospital_id = @id;
      `);
    if (result.recordset.length === 0) return res.status(404).json({ message: 'Hospital not found.' });
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Update beds error:', err);
    res.status(500).json({ message: 'Error updating beds.' });
  }
};

// POST /api/hospitals/admit - uses transaction
const admitPatient = async (req, res) => {
  try {
    const { hospital_id, report_id, patient_name, condition } = req.body;
    if (!hospital_id || !patient_name) {
      return res.status(400).json({ message: 'Hospital ID and patient name are required.' });
    }

    const pool = await getPool();
    const transaction = new sql.Transaction(pool);

    try {
      await transaction.begin();

      // Validate report_id if provided
      let parsedReportId = null;
      if (report_id !== undefined && report_id !== null && String(report_id).trim() !== '') {
        parsedReportId = parseInt(report_id, 10);
        if (isNaN(parsedReportId)) {
          await transaction.rollback();
          return res.status(400).json({ message: 'Invalid Incident Ref. It must be a valid number.' });
        }
        
        const reportCheck = new sql.Request(transaction);
        const reportRes = await reportCheck
          .input('report_id', sql.Int, parsedReportId)
          .query('SELECT report_id FROM EmergencyReports WHERE report_id = @report_id');
        if (reportRes.recordset.length === 0) {
          await transaction.rollback();
          return res.status(400).json({ message: 'Invalid Incident Ref. The specified report does not exist.' });
        }
      }

      // Check available beds
      const request0 = new sql.Request(transaction);
      const check = await request0
        .input('hospital_id', sql.Int, hospital_id)
        .query('SELECT available_beds FROM Hospitals WHERE hospital_id = @hospital_id');

      if (check.recordset.length === 0) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Hospital not found.' });
      }
      if (check.recordset[0].available_beds <= 0) {
        await transaction.rollback();
        return res.status(400).json({ message: 'No beds available.' });
      }

      // Insert patient (trigger will update beds)
      const request1 = new sql.Request(transaction);
      const result = await request1
        .input('hospital_id', sql.Int, hospital_id)
        .input('report_id', sql.Int, parsedReportId)
        .input('patient_name', sql.VarChar, patient_name)
        .input('condition', sql.VarChar, condition || 'Stable')
        .query(`
          INSERT INTO Patients (hospital_id, report_id, patient_name, condition)
          VALUES (@hospital_id, @report_id, @patient_name, @condition);
          SELECT * FROM Patients WHERE patient_id = SCOPE_IDENTITY();
        `);

      // Audit log
      const request2 = new sql.Request(transaction);
      await request2
        .input('user_id', sql.Int, req.user.user_id)
        .input('record_id', sql.Int, result.recordset[0].patient_id)
        .query(`
          INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
          VALUES (@user_id, 'INSERT', 'Patients', @record_id, 'Patient admitted')
        `);

      await transaction.commit();
      res.status(201).json(result.recordset[0]);
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Admit patient error:', err);
    res.status(500).json({ message: 'Error admitting patient.' });
  }
};

// PUT /api/hospitals/patients/:id/discharge - uses transaction
const dischargePatient = async (req, res) => {
  try {
    const pool = await getPool();
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      const request1 = new sql.Request(transaction);
      const result = await request1
        .input('id', sql.Int, req.params.id)
        .query(`
          UPDATE Patients 
          SET discharged_at = GETDATE()
          WHERE patient_id = @id;
          
          SELECT * FROM Patients WHERE patient_id = @id;
        `);

      if (result.recordset.length === 0) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Patient not found.' });
      }

      // Audit Log (The trigger trg_AuditHospitals will also fire because beds increase)
      const request2 = new sql.Request(transaction);
      await request2
        .input('user_id', sql.Int, req.user.user_id)
        .input('record_id', sql.Int, req.params.id)
        .query(`
          INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
          VALUES (@user_id, 'DISCHARGE', 'Patients', @record_id, 'Patient discharged')
        `);

      await transaction.commit();
      res.json(result.recordset[0]);
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Discharge patient error:', err);
    res.status(500).json({ message: 'Error discharging patient.' });
  }
};

// GET /api/hospitals/patients
const getPatients = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT p.*, h.name AS hospital_name
      FROM Patients p
      JOIN Hospitals h ON p.hospital_id = h.hospital_id
      ORDER BY p.admitted_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching patients.' });
  }
};

module.exports = { getAllHospitals, getCapacity, updateBeds, admitPatient, dischargePatient, getPatients };
