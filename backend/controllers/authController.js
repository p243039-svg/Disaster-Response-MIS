const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { getPool, sql } = require('../config/db');
require('dotenv').config();

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const pool = await getPool();
    const result = await pool.request()
      .input('email', sql.VarChar, email)
      .query(`
        SELECT u.user_id, u.name, u.email, u.password_hash, u.is_active,
               r.role_name, r.role_id
        FROM Users u
        JOIN Roles r ON u.role_id = r.role_id
        WHERE u.email = @email
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = result.recordset[0];

    if (!user.is_active) {
      return res.status(403).json({ message: 'Account is deactivated.' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { user_id: user.user_id, email: user.email, role: user.role_name, role_id: user.role_id },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Log the login action
    await pool.request()
      .input('user_id', sql.Int, user.user_id)
      .input('action', sql.VarChar, 'LOGIN')
      .input('table_name', sql.VarChar, 'Users')
      .input('record_id', sql.Int, user.user_id)
      .query(`
        INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
        VALUES (@user_id, @action, @table_name, @record_id, 'User logged in')
      `);

    res.json({
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role_name,
        role_id: user.role_id
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login.' });
  }
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role_id } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const pool = await getPool();

    // 1. Determine role to assign
    const selectedRole = req.body.role || 'Citizen';
    let role_id_to_use = null;

    const roleSearch = await pool.request()
      .input('role_name', sql.VarChar, selectedRole)
      .query('SELECT role_id FROM Roles WHERE role_name = @role_name');
    
    if (roleSearch.recordset.length > 0) {
      role_id_to_use = roleSearch.recordset[0].role_id;
    } else {
      // Fallback: Check if role_id was passed directly
      if (req.body.role_id) {
        role_id_to_use = parseInt(req.body.role_id);
      } else {
        // Final fallback: try to find any role named 'Citizen' or just error out
        return res.status(400).json({ message: `Role '${selectedRole}' is not recognized by the system.` });
      }
    }

    // Check if email or name exists
    const existing = await pool.request()
      .input('email', sql.VarChar, email)
      .input('name', sql.VarChar, name)
      .query('SELECT user_id, email, name FROM Users WHERE email = @email OR name = @name');

    if (existing.recordset.length > 0) {
      const isEmail = existing.recordset.some(u => u.email === email);
      return res.status(400).json({ 
        message: isEmail ? 'Email already registered.' : 'Username already taken.' 
      });
    }

    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    const result = await pool.request()
      .input('name', sql.VarChar, name)
      .input('email', sql.VarChar, email)
      .input('password_hash', sql.VarChar, password_hash)
      .input('role_id', sql.Int, role_id_to_use)
      .query(`
        INSERT INTO Users (name, email, password_hash, role_id)
        VALUES (@name, @email, @password_hash, @role_id);
        SELECT user_id, name, email, role_id FROM Users WHERE user_id = SCOPE_IDENTITY();
      `);

    const newUser = result.recordset[0];

    // Get role name
    const roleResult = await pool.request()
      .input('role_id', sql.Int, newUser.role_id)
      .query('SELECT role_name FROM Roles WHERE role_id = @role_id');

    const token = jwt.sign(
      { user_id: newUser.user_id, email: newUser.email, role: roleResult.recordset[0].role_name, role_id: newUser.role_id },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: {
        user_id: newUser.user_id,
        name: newUser.name,
        email: newUser.email,
        role: roleResult.recordset[0].role_name,
        role_id: newUser.role_id
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

// Simulated OTP store (In production, use Redis or a DB table)
const otpStore = new Map();

// POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const pool = await getPool();
    const user = await pool.request()
      .input('email', sql.VarChar, email)
      .query('SELECT user_id FROM Users WHERE email = @email');

    if (user.recordset.length === 0) {
      return res.status(404).json({ message: 'No account found with this email.' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = Date.now() + 10 * 60 * 1000; // 10 mins

    otpStore.set(email, { otp, expiry });

    // SIMULATION: Log to console instead of sending email
    console.log(`\n[SECURITY] OTP for ${email}: ${otp}\n`);

    res.json({ message: 'OTP sent to your email (Check server console for simulation).' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/auth/verify-otp
const verifyOTP = async (req, res) => {
  const { email, otp } = req.body;
  const stored = otpStore.get(email);

  if (!stored || stored.otp !== otp || Date.now() > stored.expiry) {
    return res.status(400).json({ message: 'Invalid or expired OTP.' });
  }

  res.json({ message: 'OTP verified successfully.' });
};

// POST /api/auth/reset-password
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const stored = otpStore.get(email);

    if (!stored || stored.otp !== otp || Date.now() > stored.expiry) {
      return res.status(400).json({ message: 'Authorization expired. Please request a new OTP.' });
    }

    const pool = await getPool();
    const password_hash = await bcrypt.hash(newPassword, 10);

    await pool.request()
      .input('email', sql.VarChar, email)
      .input('password_hash', sql.VarChar, password_hash)
      .query('UPDATE Users SET password_hash = @password_hash WHERE email = @email');

    otpStore.delete(email); // Clean up
    res.json({ message: 'Password reset successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const user_id = req.user.user_id;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }

    const pool = await getPool();

    // Check if new email is taken by someone else
    const checkEmail = await pool.request()
      .input('email', sql.VarChar, email)
      .input('id', sql.Int, user_id)
      .query('SELECT user_id FROM Users WHERE email = @email AND user_id != @id');

    if (checkEmail.recordset.length > 0) {
      return res.status(400).json({ message: 'This email is already in use by another account.' });
    }

    await pool.request()
      .input('name', sql.VarChar, name)
      .input('email', sql.VarChar, email)
      .input('phone', sql.VarChar, phone || null)
      .input('id', sql.Int, user_id)
      .query(`
        UPDATE Users 
        SET name = @name, email = @email, phone = @phone 
        WHERE user_id = @id;
      `);

    // Log the update
    await pool.request()
      .input('user_id', sql.Int, user_id)
      .input('action', sql.VarChar, 'UPDATE_PROFILE')
      .input('table_name', sql.VarChar, 'Users')
      .input('record_id', sql.Int, user_id)
      .query(`
        INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value)
        VALUES (@user_id, @action, @table_name, @record_id, 'User updated their profile information')
      `);

    res.json({ 
      message: 'Profile updated successfully.',
      user: { user_id, name, email, phone, role: req.user.role }
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Server error while updating profile.' });
  }
};

// PUT /api/auth/change-password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.user_id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Both current and new password are required.' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters.' });
    }

    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, userId)
      .query('SELECT password_hash FROM Users WHERE user_id = @id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const valid = await bcrypt.compare(currentPassword, result.recordset[0].password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await pool.request()
      .input('id', sql.Int, userId)
      .input('hash', sql.VarChar, newHash)
      .query('UPDATE Users SET password_hash = @hash WHERE user_id = @id');

    await pool.request()
      .input('user_id', sql.Int, userId)
      .query("INSERT INTO AuditLogs (user_id, action, table_name, record_id, new_value) VALUES (@user_id, 'CHANGE_PASSWORD', 'Users', @user_id, 'Password changed by user')");

    res.json({ message: 'Password changed successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ message: 'Server error while changing password.' });
  }
};

// GET /api/auth/alerts - Smart notifications based on role
const getAlerts = async (req, res) => {
  try {
    const { role, user_id } = req.user;
    const pool = await getPool();
    let queries = [];

    // 1. Always show user's own recent activity
    queries.push(`
      SELECT TOP 5 log_id, action + ' performed' AS message, logged_at AS created_at, 0 AS is_read, 'info' as type
      FROM AuditLogs WHERE user_id = ${user_id}
    `);

    // 2. Role-specific intelligence
    if (role === 'Admin') {
      // Admins see all new approval requests and critical audit logs
      queries.push(`
        SELECT TOP 5 req_id, 'NEW REQUEST: ' + request_type + ' - ' + CAST(request_note AS VARCHAR(MAX)) AS message, created_at, 0 AS is_read, 'critical' as type
        FROM ApprovalRequests WHERE status = 'Pending'
      `);
      queries.push(`
        SELECT TOP 5 log_id, 'SYSTEM: ' + u.name + ' ' + action AS message, logged_at AS created_at, 0 AS is_read, 'warning' as type
        FROM AuditLogs al JOIN Users u ON al.user_id = u.user_id WHERE al.user_id != ${user_id}
      `);
    } else if (role === 'FinanceOfficer') {
      // Finance see their request status changes
      queries.push(`
        SELECT TOP 5 req_id, 'APPROVAL UPDATE: Your ' + request_type + ' was ' + status + ' - ' + CAST(request_note AS VARCHAR(MAX)) AS message, responded_at AS created_at, 0 AS is_read, 
               CASE WHEN status = 'Approved' THEN 'info' ELSE 'warning' END as type
        FROM ApprovalRequests WHERE requested_by = ${user_id} AND status != 'Pending'
      `);
    } else if (role === 'EmergencyOperator') {
      // Operators see new reports
      queries.push(`
        SELECT TOP 5 report_id, 'NEW REPORT: ' + disaster_type + ' at ' + location AS message, reported_at AS created_at, 0 AS is_read, 'critical' as type
        FROM EmergencyReports WHERE status = 'Pending'
      `);
    }

    const fullQuery = queries.join(' UNION ALL ') + ' ORDER BY created_at DESC';
    const result = await pool.request().query(fullQuery);
    
    // De-duplicate and limit to 20
    const alerts = result.recordset.slice(0, 20);
    res.json(alerts);
  } catch (err) {
    console.error('Alerts error:', err);
    res.json([]);
  }
};

module.exports = { login, register, forgotPassword, verifyOTP, resetPassword, updateProfile, changePassword, getAlerts };
