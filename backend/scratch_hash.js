const bcrypt = require('bcrypt');
const pass = 'password123';
bcrypt.hash(pass, 10).then(hash => {
    console.log('REAL BCRYPT HASH for "password123":');
    console.log(hash);
});
