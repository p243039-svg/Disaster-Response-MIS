const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { getPool } = require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/emergency', require('./routes/emergency'));
app.use('/api/rescue', require('./routes/rescue'));
app.use('/api/resources', require('./routes/resources'));
app.use('/api/warehouses', require('./routes/warehouses'));
app.use('/api/hospital', require('./routes/hospitals'));
app.use('/api/finance', require('./routes/finance'));
app.use('/api/approvals', require('./routes/approvals'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/field', require('./routes/field'));
app.use('/api/warehouse', require('./routes/warehouse'));
app.use('/api/search', require('./routes/search'));

// API root
app.get('/api', (req, res) => {
  res.json({ message: 'Welcome to the Smart Disaster MIS API', version: '1.0.0' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

// Connect to DB then start server
getPool()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`API: http://localhost:${PORT}/api`);
    });
  })
  .catch(err => {
    console.error('Failed to connect to database:', err);
    console.log('Starting server without DB connection...');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} (DB not connected)`);
    });
  });

module.exports = app;
