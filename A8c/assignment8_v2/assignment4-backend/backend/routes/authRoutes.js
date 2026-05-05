const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/profile', verifyToken, authController.getProfile);

// Admin User Management
router.get('/users', verifyToken, authorize(['Admin']), authController.getUsers);
router.delete('/users/:id', verifyToken, authorize(['Admin']), authController.deleteUser);

module.exports = router;
