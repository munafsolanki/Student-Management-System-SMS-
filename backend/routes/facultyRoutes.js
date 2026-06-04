const express = require('express');
const router = express.Router();
const { getMyAssignedCourses, getStudentsInCourse, markStudent, getStudentAttendanceForCourse, markStudentAttendance, getDashboardStats, getAttendanceSummary } = require('../controllers/facultyController');
const { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } = require('../controllers/announcementController');
const { protect } = require('../middleware/authMiddleware');

// Add a simple faculty middleware inline
const faculty = (req, res, next) => {
    if (req.user && req.user.role === 'Faculty') next();
    else res.status(403).json({ message: 'Not authorized as Faculty' });
};

// Announcements
router.route('/announcements')
    .get(protect, faculty, getAnnouncements)
    .post(protect, faculty, createAnnouncement);
router.route('/announcements/:id')
    .put(protect, faculty, updateAnnouncement)
    .delete(protect, faculty, deleteAnnouncement);

router.get('/dashboard-stats', protect, faculty, getDashboardStats);

router.get('/courses', protect, faculty, getMyAssignedCourses);
router.get('/courses/:courseId/students', protect, faculty, getStudentsInCourse);
router.post('/grade', protect, faculty, markStudent);

router.get('/courses/:courseId/attendance', protect, faculty, getStudentAttendanceForCourse);
router.get('/courses/:courseId/attendance-summary', protect, faculty, getAttendanceSummary);
router.post('/attendance', protect, faculty, markStudentAttendance);

module.exports = router;
