const express = require('express');
const router = express.Router();
const { verifyToken, authorize } = require('../middleware/authMiddleware');
const db = require('../config/db');

// Add Course (Admin)
router.post('/', verifyToken, authorize(['Admin']), async (req, res, next) => {
    const { course_name, instructor_id } = req.body;
    try {
        const result = await db.query(
            'INSERT INTO courses (course_name, instructor_id) VALUES ($1, $2) RETURNING *',
            [course_name, instructor_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        next(err);
    }
});

// Get all courses
router.get('/', verifyToken, async (req, res, next) => {
    try {
        const result = await db.query('SELECT c.*, u.name as instructor_name FROM courses c LEFT JOIN users u ON c.instructor_id = u.id');
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
});

// Update Course (Admin)
router.put('/:id', verifyToken, authorize(['Admin']), async (req, res, next) => {
    const { id } = req.params;
    const { course_name, instructor_id } = req.body;
    try {
        const result = await db.query(
            'UPDATE courses SET course_name = $1, instructor_id = $2 WHERE course_id = $3 RETURNING *',
            [course_name, instructor_id || null, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Course not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        next(err);
    }
});

// Delete Course (Admin)
router.delete('/:id', verifyToken, authorize(['Admin']), async (req, res, next) => {
    const { id } = req.params;
    try {
        const result = await db.query('DELETE FROM courses WHERE course_id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Course not found' });
        }
        res.json({ message: 'Course deleted successfully' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
