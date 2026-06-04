const express = require('express');
const router = express.Router();
const { getMyCourses, getMyResults, getAllAvailableCourses, enrollInCourse, getMyAttendance } = require('../controllers/studentController');
const { getAnnouncements } = require('../controllers/announcementController');
const { protect } = require('../middleware/authMiddleware');

router.get('/announcements', protect, getAnnouncements);

router.get('/catalog', protect, getAllAvailableCourses);
router.post('/enroll', protect, enrollInCourse);

router.get('/courses', protect, getMyCourses);
router.get('/results', protect, getMyResults);
router.get('/attendance', protect, getMyAttendance);

module.exports = router;
