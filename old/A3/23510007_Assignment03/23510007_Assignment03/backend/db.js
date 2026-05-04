const { Pool } = require("pg");

module.exports = new Pool({
  user: process.env.PGUSER || "misuser",
  host: process.env.PGHOST || "localhost",
  database: process.env.PGDATABASE || "student_mis",
  password: process.env.PGPASSWORD || "mis123",
  port: Number(process.env.PGPORT || 5432)
});
