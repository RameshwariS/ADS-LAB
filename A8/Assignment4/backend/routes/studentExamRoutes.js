const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

// Start Exam (Student)
router.post('/start/:examId', verifyToken, authorize(['Student']), async (req, res, next) => {
    try {
        // Check for existing attempt
        const existing = await db.query(
            "SELECT attempt_id, status FROM student_exam WHERE exam_id = $1 AND student_id = $2",
            [req.params.examId, req.user.id]
        );

        if (existing.rows.length > 0) {
            if (existing.rows[0].status === 'completed') {
                return res.status(400).json({ message: 'Exam already attempted and completed' });
            }
            return res.json({ attempt_id: existing.rows[0].attempt_id, status: existing.rows[0].status });
        }

        const attemptResult = await db.query(
            'INSERT INTO student_exam (exam_id, student_id) VALUES ($1, $2) RETURNING attempt_id',
            [req.params.examId, req.user.id]
        );
        res.status(201).json({ attempt_id: attemptResult.rows[0].attempt_id, status: 'ongoing' });
    } catch (err) {
        next(err);
    }
});

// Save Answer (Student - Auto-save)
router.post('/save-answer', verifyToken, authorize(['Student']), async (req, res, next) => {
    const { attempt_id, question_id, selected_option_id } = req.body;
    try {
        await db.query(`
      INSERT INTO student_answers (attempt_id, question_id, selected_option_id) 
      VALUES ($1, $2, $3)
      ON CONFLICT (attempt_id, question_id) 
      DO UPDATE SET selected_option_id = EXCLUDED.selected_option_id
    `, [attempt_id, question_id, selected_option_id]);
        res.json({ message: 'Answer saved' });
    } catch (err) {
        next(err);
    }
});

// Submit Exam & Auto-Calculate Score
router.post('/submit/:attemptId', verifyToken, authorize(['Student']), async (req, res, next) => {
    try {
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');

            // Calculate Score
            const scoreResult = await client.query(`
        SELECT SUM(eq.marks) as total_score
        FROM student_answers sa
        JOIN options o ON sa.selected_option_id = o.option_id
        JOIN exam_questions eq ON sa.question_id = eq.question_id
        WHERE sa.attempt_id = $1 AND o.is_correct = TRUE AND eq.exam_id = (SELECT exam_id FROM student_exam WHERE attempt_id = $1)
      `, [req.params.attemptId]);

            const score = scoreResult.rows[0].total_score || 0;

            await client.query(
                "UPDATE student_exam SET status = 'completed', end_time = CURRENT_TIMESTAMP, score = $1 WHERE attempt_id = $2",
                [score, req.params.attemptId]
            );

            await client.query('COMMIT');
            res.json({ message: 'Exam submitted', score });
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

// Get student's exam history (attempts and scores)
router.get('/my-attempts', verifyToken, authorize(['Student']), async (req, res, next) => {
    try {
        const result = await db.query(`
            SELECT se.*, e.title, e.total_marks, c.course_name
            FROM student_exam se
            JOIN exams e ON se.exam_id = e.exam_id
            JOIN courses c ON e.course_id = c.course_id
            WHERE se.student_id = $1
            ORDER BY se.start_time DESC
        `, [req.user.id]);
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
});

// Get results for a specific exam (Teacher)
router.get('/exam/:examId/results', verifyToken, authorize(['Teacher']), async (req, res, next) => {
    try {
        const result = await db.query(`
            SELECT se.*, u.name as student_name, u.email as student_email
            FROM student_exam se
            LEFT JOIN users u ON se.student_id = u.id
            WHERE se.exam_id = $1
            ORDER BY se.score DESC
        `, [req.params.examId]);
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
