const express = require('express');
const db = require('./db');
const router = express.Router();
const { verifyToken, requireRole } = require('./authMiddleware');

router.get('/', verifyToken, async (req, res) => {
  try {
    const q = await db.query('SELECT * FROM departments ORDER BY id');
    res.json(q.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching departments' });
  }
});

router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: 'Name required' });
  try {
    await db.query('INSERT INTO departments(name) VALUES($1)', [name]);
    res.json({ message: 'Department created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error creating department' });
  }
});

router.put('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: 'Name required' });
  try {
    await db.query('UPDATE departments SET name=$1 WHERE id=$2', [name, req.params.id]);
    res.json({ message: 'Department updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating department' });
  }
});

router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM departments WHERE id=$1', [req.params.id]);
    res.json({ message: 'Department deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error deleting department' });
  }
});

module.exports = router;
