const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Add Question (TA or Teacher)
router.post('/', verifyToken, authorize(['TA', 'Teacher']), upload.single('image'), async (req, res, next) => {
    const { course_id, question_text, difficulty_level, options, status } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const creator_id = req.user.id;
    const qStatus = req.user.role === 'Teacher' ? 'approved' : (status || 'draft');

    try {
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');
            const qResult = await client.query(
                'INSERT INTO questions (course_id, created_by, question_text, image_url, difficulty_level, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING question_id',
                [course_id, creator_id, question_text, image_url, difficulty_level, qStatus]
            );
            const question_id = qResult.rows[0].question_id;

            const parsedOptions = JSON.parse(options);
            for (const opt of parsedOptions) {
                await client.query(
                    'INSERT INTO options (question_id, option_text, is_correct) VALUES ($1, $2, $3)',
                    [question_id, opt.text, opt.isCorrect]
                );
            }
            await client.query('COMMIT');
            res.status(201).json({ message: 'Question created successfully', question_id });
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

// Approve/Reject Question (Teacher)
router.patch('/:id/status', verifyToken, authorize(['Teacher']), async (req, res, next) => {
    const { status } = req.body;
    try {
        await db.query('UPDATE questions SET status = $1 WHERE question_id = $2', [status, req.params.id]);
        res.json({ message: `Question status updated to ${status}` });
    } catch (err) {
        next(err);
    }
});

// Get questions by course
router.get('/course/:courseId', verifyToken, async (req, res, next) => {
    try {
        const result = await db.query(`
      SELECT q.*, 
        (SELECT json_agg(o) FROM options o WHERE o.question_id = q.question_id) as options 
      FROM questions q 
      WHERE q.course_id = $1
    `, [req.params.courseId]);
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
});

// Delete Question
router.delete('/:id', verifyToken, authorize(['TA', 'Teacher']), async (req, res, next) => {
    try {
        const result = await db.query('DELETE FROM questions WHERE question_id = $1 RETURNING *', [req.params.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Question not found' });
        }
        res.json({ message: 'Question deleted successfully' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
