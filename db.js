const mysql = require('mysql2');
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'devisri2006',
  database: 'content_management'
});
module.exports = pool.promise();