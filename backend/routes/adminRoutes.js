const express = require('express');
const router = express.Router();
const { createCourse, getAllCoursesAdmin, deleteCourse, getFacultyList, getTeacherAttendance, markTeacherAttendance, getDashboardStats, updateCourseFaculty, updateCourse, createFaculty, getStudentList, createStudent } = require('../controllers/adminController');
const { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } = require('../controllers/announcementController');
const { protect } = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

// Announcements
router.route('/announcements')
    .get(protect, admin, getAnnouncements)
    .post(protect, admin, createAnnouncement);
router.route('/announcements/:id')
    .put(protect, admin, updateAnnouncement)
    .delete(protect, admin, deleteAnnouncement);

// Dashboard Stats
router.get('/dashboard-stats', protect, admin, getDashboardStats);

// Route for getting list of faculty (teachers)
router.route('/faculty')
    .get(protect, admin, getFacultyList)
    .post(protect, admin, createFaculty);

// Route for getting list of students
router.route('/students')
    .get(protect, admin, getStudentList)
    .post(protect, admin, createStudent);

// Route for tracking teacher attendance
router.route('/attendance')
    .get(protect, admin, getTeacherAttendance)
    .post(protect, admin, markTeacherAttendance);

// Protect ensures they are logged in. admin ensures they are an Admin.
router.route('/courses')
    .get(protect, admin, getAllCoursesAdmin)
    .post(protect, admin, createCourse);

router.put('/courses/:id/faculty', protect, admin, updateCourseFaculty);

router.route('/courses/:id')
    .put(protect, admin, updateCourse)
    .delete(protect, admin, deleteCourse);

module.exports = router;
