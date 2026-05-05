const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const authController = require('../controllers/authController');
const dashboardController = require('../controllers/dashboardController');
const reportController = require('../controllers/reportController');

// Auth Routes
router.post('/auth/login', authController.login);
router.get('/auth/me', authenticateToken, authController.getMe);

// Dashboard Routes
router.get('/dashboard/admin', authenticateToken, authorizeRole(['Admin']), dashboardController.getAdminStats);
router.get('/dashboard/instructor', authenticateToken, authorizeRole(['Instructor']), dashboardController.getInstructorDashboard);
router.get('/dashboard/instructor/students', authenticateToken, authorizeRole(['Instructor']), dashboardController.getSectionStudents);
router.post('/dashboard/instructor/update-grade', authenticateToken, authorizeRole(['Instructor']), dashboardController.updateGrade);
router.get('/dashboard/student', authenticateToken, authorizeRole(['Student']), dashboardController.getStudentDashboard);

// Report Routes
router.get('/reports/:entity', authenticateToken, reportController.getReport);
router.get('/reports/:entity/export', authenticateToken, reportController.exportCsv);

// Generic CRUD helper
const createCrudRoutes = (tableName, idColumns) => {
    const table = tableName;

    // List all
    router.get(`/${table}`, authenticateToken, async (req, res) => {
        try {
            const result = await db.query(`SELECT * FROM ${table} LIMIT 100`);
            res.json(result.rows);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Get one
    router.get(`/${table}/find`, authenticateToken, async (req, res) => {
        const conditions = idColumns.map((col, idx) => `${col} = $${idx + 1}`).join(' AND ');
        const values = idColumns.map(col => req.query[col]);
        try {
            const result = await db.query(`SELECT * FROM ${table} WHERE ${conditions}`, values);
            if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
            res.json(result.rows[0]);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Create
    router.post(`/${table}`, authenticateToken, authorizeRole(['Admin', 'Instructor']), async (req, res) => {
        const columns = Object.keys(req.body).join(', ');
        const placeholders = Object.keys(req.body).map((_, i) => `$${i + 1}`).join(', ');
        const values = Object.values(req.body);
        try {
            const result = await db.query(`INSERT INTO ${table} (${columns}) VALUES (${placeholders}) RETURNING *`, values);
            res.status(201).json(result.rows[0]);
        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    });

    // Update
    router.put(`/${table}`, authenticateToken, authorizeRole(['Admin', 'Instructor']), async (req, res) => {
        const idValues = idColumns.map(col => req.query[col]);
        const updateData = { ...req.body };
        idColumns.forEach(idCol => delete updateData[idCol]);

        const setClause = Object.keys(updateData).map((col, i) => `${col} = $${i + 1}`).join(', ');
        const values = [...Object.values(updateData), ...idValues];
        const whereClause = idColumns.map((col, i) => `${col} = $${Object.keys(updateData).length + i + 1}`).join(' AND ');

        try {
            const result = await db.query(`UPDATE ${table} SET ${setClause} WHERE ${whereClause} RETURNING *`, values);
            if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
            res.json(result.rows[0]);
        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    });

    // Delete
    router.delete(`/${table}`, authenticateToken, authorizeRole(['Admin']), async (req, res) => {
        const conditions = idColumns.map((col, idx) => `${col} = $${idx + 1}`).join(' AND ');
        const values = idColumns.map(col => req.query[col]);
        try {
            await db.query(`DELETE FROM ${table} WHERE ${conditions}`, values);
            res.status(204).send();
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
};

// Define entities and their primary keys
const entities = [
    { name: 'classroom', pk: ['building', 'room_number'] },
    { name: 'department', pk: ['dept_name'] },
    { name: 'course', pk: ['course_id'] },
    { name: 'instructor', pk: ['ID'] },
    { name: 'section', pk: ['course_id', 'sec_id', 'semester', 'year'] },
    { name: 'teaches', pk: ['ID', 'course_id', 'sec_id', 'semester', 'year'] },
    { name: 'student', pk: ['ID'] },
    { name: 'takes', pk: ['ID', 'course_id', 'sec_id', 'semester', 'year'] },
    { name: 'advisor', pk: ['s_id'] },
    { name: 'time_slot', pk: ['time_slot_id', 'day', 'start_hr', 'start_min'] },
    { name: 'prereq', pk: ['course_id', 'prereq_id'] }
];

entities.forEach(entity => createCrudRoutes(entity.name, entity.pk));

module.exports = router;
