const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Result = require('../models/Result');

// Get all courses active in the database (For Course Catalog)
const getAllAvailableCourses = async (req, res) => {
    try {
        const courses = await Course.find();
        
        // Also fetch user's current enrollments so frontend knows what they already have
        const userEnrollments = await Enrollment.find({ student: req.user._id }).select('course');
        const enrolledCourseIds = userEnrollments.map(e => e.course.toString());

        // Send back courses and a flag if enrolled
        const data = courses.map(course => ({
            ...course.toObject(),
            isEnrolled: enrolledCourseIds.includes(course._id.toString())
        }));

        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching catalog' });
    }
};

// Student enrolls in a course
const enrollInCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
        
        // Check if course exists
        const course = await Course.findById(courseId);
        if (!course) return res.status(404).json({ message: 'Course not found' });

        // Check if already enrolled
        const alreadyEnrolled = await Enrollment.findOne({ student: req.user._id, course: courseId });
        if (alreadyEnrolled) {
            return res.status(400).json({ message: 'You are already enrolled in this course' });
        }

        const enrollment = await Enrollment.create({
            student: req.user._id,
            course: courseId
        });

        res.status(201).json(enrollment);
    } catch (error) {
        console.error("DEBUG ENROLL ERROR:", error);
        res.status(500).json({ message: 'Server error enrolling in course', error: error.message });
    }
};

// Get the specific courses the student is taking
const getMyCourses = async (req, res) => {
    try {
        // Find enrollments and populate the actual course data including its faculty
        const enrollments = await Enrollment.find({ student: req.user._id }).populate({
            path: 'course',
            populate: { path: 'faculty', select: 'name email' }
        });
        
        // Map to just an array of courses
        const courses = enrollments.map(e => e.course).filter(c => c != null);
        
        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching your courses' });
    }
};

const getMyResults = async (req, res) => {
    try {
        const results = await Result.find({ student: req.user._id });
        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching results' });
    }
};

const getMyAttendance = async (req, res) => {
    try {
        const StudentAttendance = require('../models/StudentAttendance');
        // Get all attendance records for this student, populated with course names
        const attendances = await StudentAttendance.find({ student: req.user._id }).populate('course', 'title code');
        res.status(200).json(attendances);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching attendance' });
    }
};

module.exports = {
    getAllAvailableCourses,
    enrollInCourse,
    getMyCourses,
    getMyResults,
    getMyAttendance
};
