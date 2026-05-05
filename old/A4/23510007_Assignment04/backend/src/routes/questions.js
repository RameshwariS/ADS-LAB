const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const checkRole = require('../middleware/role');
const questionController = require('../controllers/questionController');

// All routes here require Teacher or Admin role
router.use(auth, checkRole(['Teacher', 'Admin']));


router.post('/', questionController.createQuestion);


router.get('/', questionController.getQuestions);


router.put('/:id', questionController.updateQuestion);

module.exports = router;
