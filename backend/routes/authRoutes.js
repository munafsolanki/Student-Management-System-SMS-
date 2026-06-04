const express = require('express');
const { register, login, updateProfilePic } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();
router.post('/register', register);
router.post('/login', login);
router.put('/profile-pic', protect, updateProfilePic);
module.exports = router;