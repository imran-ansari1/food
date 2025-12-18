const mysql = require('mysql2');

//DEV/LOCAL
module.exports = mysql.createConnection({
    host: '162.241.85.140',
    user: 'codeapzu_foodbox',
    password: 'foodboxadmin',
    database: 'codeapzu_foodbox'
});

//PROD
// module.exports = mysql.createConnection({
//     host: 'localhost',
//     user: 'hashfdjq_',
//     password: '',
//     database: ''
// });
