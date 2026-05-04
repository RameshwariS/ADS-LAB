const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "db23510007",
  password: "123123",
  port: 5432
});

module.exports = pool;



//a system that manages and reuses database connections instead of opening and closing a new one every time your app talks to the database.