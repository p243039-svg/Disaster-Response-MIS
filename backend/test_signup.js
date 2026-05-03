require('dotenv').config({ path: './.env' });
const { getPool, sql } = require('./config/db');
const bcrypt = require('bcrypt');

async function testSignup() {
    try {
        const pool = await getPool();
        const name = 'Test Citizen ' + Date.now();
        const email = 'test' + Date.now() + '@example.com';
        const password = 'password123';
        const role = 'Citizen';
        
        const saltRounds = 10;
        const password_hash = await bcrypt.hash(password, saltRounds);
        
        // Find role_id
        const roleResult = await pool.request()
            .input('name', sql.VarChar, role)
            .query('SELECT role_id FROM Roles WHERE role_name = @name');
            
        const roleId = roleResult.recordset[0].role_id;
        console.log('Using Role ID:', roleId);

        const result = await pool.request()
            .input('name', sql.VarChar, name)
            .input('email', sql.VarChar, email)
            .input('password_hash', sql.VarChar, password_hash)
            .input('role_id', sql.Int, roleId)
            .query(`
                INSERT INTO Users (name, email, password_hash, role_id)
                VALUES (@name, @email, @password_hash, @role_id);
                SELECT TOP 1 * FROM Users WHERE user_id = SCOPE_IDENTITY();
            `);
            
        console.log('CREATED USER:', JSON.stringify(result.recordset[0], null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

testSignup();
