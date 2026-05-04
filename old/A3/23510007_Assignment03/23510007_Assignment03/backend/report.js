const express = require('express');
const db = require('./db');
const router = express.Router();
const { verifyToken } = require('./authMiddleware');
const { TABLES } = require('./universitySchema');

const allowedTables = new Set([...Object.keys(TABLES), 'users']);

router.get('/tables', verifyToken, (req, res) => {
  res.json(Array.from(allowedTables));
});

router.get('/:table', verifyToken, async (req, res) => {
  const t = req.params.table;
  if (!allowedTables.has(t)) return res.status(400).json({ message: 'Table not allowed' });
  try {
    if (t === 'users') {
      const q = await db.query('SELECT id, username, role FROM users ORDER BY id');
      return res.json(q.rows);
    }
    const q = await db.query(`SELECT * FROM ${t}`);
    res.json(q.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error generating report' });
  }    
});

module.exports = router;

//fetch the tables and their metadata, and also allow to fetch the data from the tables. Only admin can fetch the data from the tables.