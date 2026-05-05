const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const checkRole = require('../middleware/role');
const examController = require('../controllers/examController');


router.post('/', auth, checkRole(['Teacher', 'Admin']), examController.createExam);


router.get('/', auth, examController.getExams);


router.get('/:id', auth, examController.getExamById);

module.exports = router;
