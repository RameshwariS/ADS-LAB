const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

// Generic Report Generator
router.post('/generate', verifyToken, authorize(['Admin']), async (req, res, next) => {
    const { table, filters, columns } = req.body;

    // Basic validation to prevent SQL injection (Note: in production use a safer builder or whitelist)
    const allowedTables = ['users', 'courses', 'questions', 'exams', 'student_exam'];
    if (!allowedTables.includes(table)) return res.status(400).json({ message: 'Invalid table' });

    try {
        let query = `SELECT ${columns.join(', ')} FROM ${table}`;
        const params = [];
        if (filters && filters.length > 0) {
            query += ' WHERE ';
            filters.forEach((f, i) => {
                query += `${f.column} ${f.operator} $${i + 1} ${i < filters.length - 1 ? 'AND ' : ''}`;
                params.push(f.value);
            });
        }

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
