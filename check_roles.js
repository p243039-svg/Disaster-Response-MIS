require('dotenv').config({ path: './backend/.env' });
const { getPool, sql } = require('./backend/config/db');

async function checkRoles() {
    try {
        const pool = await getPool();
        const result = await pool.request().query('SELECT * FROM Roles');
        console.log('ROLES:', JSON.stringify(result.recordset, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkRoles();
