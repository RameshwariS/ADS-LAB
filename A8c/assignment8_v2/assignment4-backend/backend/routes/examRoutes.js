const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

// 1. Get all published exams for students (Put literal routes before dynamic ones)
router.get('/published', verifyToken, async (req, res, next) => {
    try {
        const result = await db.query(`
            SELECT e.*, c.course_name 
            FROM exams e 
            JOIN courses c ON e.course_id = c.course_id 
            WHERE e.status = 'published'
        `);
        console.log('[EXAM ROUTE] Fetching published exams, count:', result.rows.length);
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
});

// 2. Create Exam (Teacher)
router.post('/', verifyToken, authorize(['Teacher']), async (req, res, next) => {
    const { course_id, title, total_marks, duration_minutes, start_time, end_time, exam_mode, question_ids } = req.body;
    try {
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');
            const examResult = await client.query(
                'INSERT INTO exams (course_id, created_by, title, total_marks, duration_minutes, start_time, end_time, exam_mode) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING exam_id',
                [course_id, req.user.id, title, total_marks, duration_minutes, start_time, end_time, exam_mode]
            );
            const exam_id = examResult.rows[0].exam_id;

            for (const qId of question_ids) {
                const marksPerQuestion = Math.round(parseInt(total_marks) / question_ids.length);
                await client.query('INSERT INTO exam_questions (exam_id, question_id, marks) VALUES ($1, $2, $3)', [exam_id, qId, marksPerQuestion]);
            }
            await client.query('COMMIT');
            res.status(201).json({ message: 'Exam created successfully', exam_id });
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    } catch (err) {
        next(err);
    }
});

// 3. Get exams for a specific course
router.get('/course/:courseId', verifyToken, async (req, res, next) => {
    try {
        let query = 'SELECT * FROM exams WHERE course_id = $1';
        if (req.user.role === 'Student') {
            query += " AND status = 'published'";
        }
        const result = await db.query(query, [req.params.courseId]);
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
});

// 4. Update Exam Status (Teacher)
router.patch('/:examId/status', verifyToken, authorize(['Teacher']), async (req, res, next) => {
    const { status } = req.body;
    try {
        await db.query('UPDATE exams SET status = $1 WHERE exam_id = $2', [status, req.params.examId]);
        res.json({ message: 'Exam status updated to ' + status });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
