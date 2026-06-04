const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Result = require('../models/Result');
const AttendanceManager = require('../services/AttendanceService');

// Get all courses assigned to this faculty member
const getMyAssignedCourses = async (req, res) => {
    try {
        const courses = await Course.find({ faculty: req.user._id });
        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching assigned courses' });
    }
};

// Get all students enrolled in a specific course
const getStudentsInCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        
        // Verify faculty actually teaches this course first
        const course = await Course.findById(courseId);
        if (!course || course.faculty.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'You are not assigned to this course.' });
        }

        const enrollments = await Enrollment.find({ course: courseId }).populate('student', '-password');
        
        // Let's also fetch any existing results so the teacher sees what they already graded
        const results = await Result.find({ courseCode: course.code });
        
        const students = enrollments.map(e => {
            const existingResult = results.find(r => r.student.toString() === e.student._id.toString());
            return {
                _id: e.student._id,
                name: e.student.name,
                email: e.student.email,
                enrollmentId: e._id,
                marksObtained: existingResult ? existingResult.marksObtained : null,
                totalMarks: existingResult ? existingResult.totalMarks : 100,
                grade: existingResult ? existingResult.grade : 'N/A'
            };
        });

        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching students' });
    }
};

// Update or set a student's marks
const markStudent = async (req, res) => {
    try {
        const { studentId, courseId, marksObtained, totalMarks, grade, semester } = req.body;

        const course = await Course.findById(courseId);
        if (!course || course.faculty.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not assigned to this course.' });
        }

        const result = await Result.findOneAndUpdate(
            { student: studentId, courseCode: course.code },
            { 
                student: studentId, 
                courseTitle: course.title, 
                courseCode: course.code, 
                marksObtained, 
                totalMarks: totalMarks || 100, 
                grade, 
                semester: semester || 'Current'
            },
            { new: true, upsert: true } // Upsert means insert if not found, update if found
        );

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: 'Server error saving marks' });
    }
};

const StudentAttendance = require('../models/StudentAttendance');

const getStudentAttendanceForCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { date } = req.query;
        const filterDate = date ? new Date(date) : new Date();
        filterDate.setUTCHours(0,0,0,0);

        const attendance = await StudentAttendance.find({
            course: courseId,
            faculty: req.user._id,
            date: filterDate
        });
        
        res.status(200).json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching student attendance' });
    }
};

const markStudentAttendance = async (req, res) => {
    try {
        const { courseId, studentId, status, date } = req.body;
        const targetDate = date ? new Date(date) : new Date();
        targetDate.setUTCHours(0,0,0,0);

        const course = await Course.findById(courseId);
        if (!course || course.faculty.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not assigned to this course.' });
        }

        const record = await StudentAttendance.findOneAndUpdate(
            { student: studentId, course: courseId, date: targetDate },
            { student: studentId, course: courseId, faculty: req.user._id, date: targetDate, status },
            { new: true, upsert: true }
        );
        res.status(200).json(record);
    } catch (error) {
        res.status(500).json({ message: 'Error saving student attendance' });
    }
};

const getDashboardStats = async (req, res) => {
    try {
        const courses = await Course.find({ faculty: req.user._id });
        const courseIds = courses.map(c => c._id);
        const enrollments = await Enrollment.find({ course: { $in: courseIds } });
        
        // Count unique students across all their assigned courses
        const uniqueStudents = new Set(enrollments.map(e => e.student.toString())).size;
        
        res.status(200).json({ coursesHandled: courses.length, myStudents: uniqueStudents });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching faculty stats' });
    }
};

const getAttendanceSummary = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { startDate, endDate, sortBy, order, format } = req.query;

        // Default range: Start of month to today
        const now = new Date();
        const start = startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth(), 1);
        const end = endDate ? new Date(endDate) : new Date();

        const manager = new AttendanceManager(courseId);
        let summary = await manager.generateSummary(start, end);

        // Apply sorting
        if (sortBy) {
            summary = AttendanceManager.sort(summary, sortBy, order || 'asc');
        }

        if (format === 'csv') {
            const csvData = AttendanceManager.convertToCSV(summary);
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=attendance_summary_${courseId}.csv`);
            return res.status(200).send(csvData);
        }

        res.status(200).json({
            range: { start, end },
            summary
        });
    } catch (error) {
        console.error("SUMMARY ERROR:", error);
        res.status(500).json({ message: 'Error generating attendance summary' });
    }
};

module.exports = {
    getMyAssignedCourses,
    getStudentsInCourse,
    markStudent,
    getStudentAttendanceForCourse,
    markStudentAttendance,
    getDashboardStats,
    getAttendanceSummary
};
