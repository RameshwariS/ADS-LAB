// const { Pool } = require("pg");

// const pool = new Pool({
//   user: "postgres",
//   host: "localhost",
//   database: "postgres",
//   password: "1234",
//   port: 5432
// });

// module.exports = pool;



// //a system that manages and reuses database connections instead of opening and closing a new one every time your app talks to the database.

const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/testdb');

module.exports = mongoose;