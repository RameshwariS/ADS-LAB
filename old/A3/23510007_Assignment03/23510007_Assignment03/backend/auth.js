const express = require("express");
const router = express.Router();
const db = require("./db");
const jwt = require("jsonwebtoken");
const { verifyToken, requireRole, SECRET } = require('./authMiddleware');

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const result = await db.query(
      "SELECT * FROM users WHERE username = $1 AND password = $2",
      [username, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: result.rows[0].id, role: result.rows[0].role },
      SECRET
    );

    res.json({ token, role: result.rows[0].role });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post('/users', verifyToken, requireRole('admin'), async (req, res) => {
  const { username, password, role } = req.body;
  try {
    await db.query(
      'INSERT INTO users(username,password,role) VALUES($1,$2,$3)',
      [username, password, role || 'user']
    );
    res.json({ message: 'User created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error creating user' });
  }
});

router.get('/users', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const q = await db.query('SELECT id,username,role FROM users');
    res.json(q.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching users' });
  }
});

router.put('/users/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { username, password, role } = req.body;
  const fields = [];
  const values = [];
  let idx = 1;

  if (username) {
    fields.push(`username=$${idx++}`);
    values.push(username);
  }
  if (role) {
    fields.push(`role=$${idx++}`);
    values.push(role);
  }
  if (password) {
    fields.push(`password=$${idx++}`);
    values.push(password);
  }

  if (!fields.length) return res.status(400).json({ message: 'No fields to update' });
  values.push(req.params.id);

  try {
    await db.query(`UPDATE users SET ${fields.join(', ')} WHERE id=$${idx}`, values);
    res.json({ message: 'User updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating user' });
  }
});

router.delete('/users/:id', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id=$1', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error deleting user' });
  }
});

module.exports = router;
