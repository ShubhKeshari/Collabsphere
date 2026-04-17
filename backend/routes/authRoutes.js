const express = require('express');
const { register, login, getMe, searchUserByEmail } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authMiddleware, getMe);
router.get('/search', authMiddleware, searchUserByEmail);

module.exports = router;
