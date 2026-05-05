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

const models = {
    classroom: require('../models/Classroom'),
    department: require('../models/Department'),
    course: require('../models/Course'),
    instructor: require('../models/Instructor'),
    section: require('../models/Section'),
    teaches: require('../models/Teaches'),
    student: require('../models/Student'),
    takes: require('../models/Takes'),
    advisor: require('../models/Advisor'),
    time_slot: require('../models/TimeSlot'),
    prereq: require('../models/Prereq')
};

// Generic CRUD helper
const createCrudRoutes = (entityName, idColumns) => {
    const Model = models[entityName];

    // List all
    router.get(`/${entityName}`, authenticateToken, async (req, res) => {
        try {
            const result = await Model.find({}).limit(100).lean();
            res.json(result);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Get one
    router.get(`/${entityName}/find`, authenticateToken, async (req, res) => {
        const queryOptions = {};
        idColumns.forEach(col => {
            if (req.query[col]) queryOptions[col] = req.query[col];
        });

        try {
            const result = await Model.findOne(queryOptions).lean();
            if (!result) return res.status(404).json({ error: 'Not found' });
            res.json(result);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Create
    router.post(`/${entityName}`, authenticateToken, authorizeRole(['Admin', 'Instructor']), async (req, res) => {
        try {
            const newDoc = await Model.create(req.body);
            res.status(201).json(newDoc);
        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    });

    // Update
    router.put(`/${entityName}`, authenticateToken, authorizeRole(['Admin', 'Instructor']), async (req, res) => {
        const queryOptions = {};
        idColumns.forEach(col => {
            if (req.query[col]) queryOptions[col] = req.query[col];
        });

        const updateData = { ...req.body };
        idColumns.forEach(idCol => delete updateData[idCol]);

        try {
            const result = await Model.findOneAndUpdate(queryOptions, { $set: updateData }, { new: true });
            if (!result) return res.status(404).json({ error: 'Not found' });
            res.json(result);
        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    });

    // Delete
    router.delete(`/${entityName}`, authenticateToken, authorizeRole(['Admin']), async (req, res) => {
        const queryOptions = {};
        idColumns.forEach(col => {
            if (req.query[col]) queryOptions[col] = req.query[col];
        });

        try {
            await Model.findOneAndDelete(queryOptions);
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

entities.forEach(entity => {
    if (models[entity.name]) {
        createCrudRoutes(entity.name, entity.pk);
    }
});

module.exports = router;
