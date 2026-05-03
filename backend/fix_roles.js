require('dotenv').config({ path: './.env' });
const { getPool, sql } = require('./config/db');

async function fixRoles() {
    try {
        const pool = await getPool();
        
        // 1. Check if Citizen role exists
        const check = await pool.request()
            .input('name', sql.VarChar, 'Citizen')
            .query('SELECT role_id FROM Roles WHERE role_name = @name');
            
        if (check.recordset.length === 0) {
            console.log('Inserting Citizen role...');
            await pool.request()
                .input('name', sql.VarChar, 'Citizen')
                .input('perms', sql.Text, 'public,reports,profile')
                .query('INSERT INTO Roles (role_name, permissions) VALUES (@name, @perms)');
        } else {
            console.log('Citizen role already exists.');
        }

        const allRoles = await pool.request().query('SELECT * FROM Roles');
        console.log('CURRENT ROLES:', JSON.stringify(allRoles.recordset, null, 2));
        
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

fixRoles();
