const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

async function getPrimaryKey(table) {
  const res = await pool.query(
  
    `SELECT a.attname
     FROM pg_index i
     JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
     WHERE i.indrelid = $1::regclass AND i.indisprimary;`,
    [table]
  );
  return res.rows.length > 0 ? res.rows[0].attname : null;
}


app.get("/api/tables", async (req, res) => {
  const result = await pool.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema='public'"
  );
  res.json(result.rows.map(r => r.table_name));
});


app.get("/api/table/:table", async (req, res) => {
  const { table } = req.params;
  const result = await pool.query(`SELECT * FROM "${table}"`);
  const pk = await getPrimaryKey(table);
  if (pk) {
    res.json(result.rows.map(r => ({ ...r, id: r[pk] })));
  } else {
    res.json(result.rows.map(r => ({ ...r, id: r.ctid })));
  }
});

app.post("/api/table/:table", async (req, res) => {
  const { table } = req.params;
  const data = req.body;

  const entries = Object.entries(data).filter(([_, v]) => v != null);  
  const keys = entries.map(([k]) => `"${k}"`).join(","); 
  const values = entries.map(([_, v]) => v);
  const placeholders = values.map((_, i) => `$${i + 1}`).join(","); 
  if (values.length === 0) return res.status(400).send("No data");

  try {
    await pool.query(`INSERT INTO "${table}" (${keys}) VALUES (${placeholders})`, values);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/table/:table/:id", async (req, res) => {
  const { table, id } = req.params;
  const data = req.body;

  const entries = Object.entries(data).filter(([_, v]) => v !== undefined && v !== 'undefined');
  if (entries.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  const setQuery = entries.map(([k, _], i) => `"${k}"=$${i + 1}`).join(",");
  const values = entries.map(([_, v]) => v);

  const pk = await getPrimaryKey(table) || 'ctid';  

  await pool.query(
    `UPDATE "${table}" SET ${setQuery} WHERE "${pk}"=$${values.length + 1}`,
    [...values, id]
  ); 

  res.json({ success: true });
});

app.delete("/api/table/:table/:id", async (req, res) => {
  const { table, id } = req.params;
  const pk = await getPrimaryKey(table) || 'ctid';
  await pool.query(`DELETE FROM "${table}" WHERE "${pk}"=$1`, [id]);
  res.json({ success: true });
});

app.listen(3000, () => {

  console.log("Server running on port 3000");
});
