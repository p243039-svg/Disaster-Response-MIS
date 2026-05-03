// Seed script — generates proper bcrypt hashes for sample users
// Run: node seed.js
const bcrypt = require('bcrypt');
const { getPool, sql } = require('./config/db');
require('dotenv').config();

async function seed() {
  try {
    const pool = await getPool();
    console.log('Connected to database. Seeding...');

    const password = 'password123';
    const hash = await bcrypt.hash(password, 10);
    console.log('Generated hash for "password123":', hash);

    // Update all sample users with proper hash
    await pool.request()
      .input('hash', sql.VarChar, hash)
      .query('UPDATE Users SET password_hash = @hash');

    console.log('All user passwords updated to "password123"');
    console.log('\nLogin credentials:');
    console.log('  admin@mis.com     / password123  (Admin)');
    console.log('  operator@mis.com  / password123  (EmergencyOperator)');
    console.log('  officer@mis.com   / password123  (FieldOfficer)');
    console.log('  warehouse@mis.com / password123  (WarehouseManager)');
    console.log('  finance@mis.com   / password123  (FinanceOfficer)');

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
