const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/authMiddleware');

// Admin Dashboard Stats
router.get('/admin', verifyToken, async (req, res, next) => {
    try {
        const exams = await db.query('SELECT COUNT(*) FROM exams');
        const students = await db.query("SELECT COUNT(*) FROM users WHERE role = 'Student'");
        const attemptsStatus = await db.query('SELECT status, COUNT(*) FROM student_exam GROUP BY status');

        const stats = {
            totalExams: exams.rows[0].count,
            totalStudents: students.rows[0].count,
            ongoing: 0,
            completed: 0,
            terminated: 0
        };

        attemptsStatus.rows.forEach(r => {
            if (stats.hasOwnProperty(r.status)) stats[r.status] = r.count;
        });

        res.json(stats);
    } catch (err) {
        next(err);
    }
});

// Teacher Dashboard Stats
router.get('/teacher', verifyToken, async (req, res, next) => {
    try {
        const questions = await db.query('SELECT COUNT(*) FROM questions WHERE created_by = $1', [req.user.id]);
        const exams = await db.query('SELECT COUNT(*) FROM exams WHERE created_by = $1', [req.user.id]);
        const courseIds = await db.query('SELECT course_id FROM courses WHERE instructor_id = $1', [req.user.id]);

        let studentStats = { ongoing: 0, completed: 0, terminated: 0 };
        if (courseIds.rows.length > 0) {
            const ids = courseIds.rows.map(r => r.course_id);
            const statusResult = await db.query(`
                SELECT se.status, COUNT(*) 
                FROM student_exam se 
                JOIN exams e ON se.exam_id = e.exam_id 
                WHERE e.course_id = ANY($1) 
                GROUP BY se.status`, [ids]);

            statusResult.rows.forEach(r => {
                if (studentStats.hasOwnProperty(r.status)) studentStats[r.status] = r.count;
            });
        }

        res.json({
            questionsCreated: questions.rows[0].count,
            examsCreated: exams.rows[0].count,
            studentStats
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
