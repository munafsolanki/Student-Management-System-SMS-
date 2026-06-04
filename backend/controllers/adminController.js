const Course = require('../models/Course');
const User = require('../models/User');
const TeacherProfile = require('../models/TeacherProfile');
const StudentProfile = require('../models/StudentProfile');
const bcrypt = require('bcryptjs');

const createCourse = async (req, res) => {
    try {
        const { title, code, credits, description, faculty } = req.body;
        
        const courseExists = await Course.findOne({ code });
        if (courseExists) {
            return res.status(400).json({ message: 'Course with this code already exists' });
        }

        const course = await Course.create({
            title,
            code,
            credits,
            description,
            faculty: faculty || null
        });

        res.status(201).json(course);
    } catch (error) {
        res.status(500).json({ message: 'Server error adding course', error: error.message });
    }
};

const getFacultyList = async (req, res) => {
    try {
        const facultyMembers = await User.find({ role: 'Faculty' }).select('-password');
        res.status(200).json(facultyMembers);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching faculty' });
    }
};

const getAllCoursesAdmin = async (req, res) => {
    try {
        const courses = await Course.find();
        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching courses' });
    }
};

const updateCourse = async (req, res) => {
    try {
        const { title } = req.body;
        const course = await Course.findByIdAndUpdate(req.params.id, { title }, { new: true });
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.status(200).json(course);
    } catch (error) {
        res.status(500).json({ message: 'Server error updating course' });
    }
};

const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        await course.deleteOne();
        res.status(200).json({ message: 'Course removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error deleting course' });
    }
};

const TeacherAttendance = require('../models/TeacherAttendance');

const getTeacherAttendance = async (req, res) => {
    try {
        const { date } = req.query; 
        const filterDate = date ? new Date(date) : new Date();
        filterDate.setUTCHours(0,0,0,0);
        
        const attendance = await TeacherAttendance.find({
            date: filterDate
        }).populate('teacher', 'name email');
        
        res.status(200).json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teacher attendance' });
    }
};

const markTeacherAttendance = async (req, res) => {
    try {
        const { teacherId, status, date } = req.body;
        const targetDate = date ? new Date(date) : new Date();
        targetDate.setUTCHours(0,0,0,0);

        const record = await TeacherAttendance.findOneAndUpdate(
            { teacher: teacherId, date: targetDate },
            { teacher: teacherId, status, date: targetDate },
            { new: true, upsert: true }
        );
        res.status(200).json(record);
    } catch (error) {
        res.status(500).json({ message: 'Error saving teacher attendance' });
    }
};

const getDashboardStats = async (req, res) => {
    try {
        const studentCount = await User.countDocuments({ role: 'Student' });
        const courseCount = await Course.countDocuments();
        res.status(200).json({ students: studentCount, courses: courseCount });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stats' });
    }
};

const updateCourseFaculty = async (req, res) => {
    try {
        const { facultyId } = req.body;
        const course = await Course.findByIdAndUpdate(req.params.id, { faculty: facultyId || null }, { new: true });
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.status(200).json(course);
    } catch (error) {
        res.status(500).json({ message: 'Error updating course' });
    }
};

const createFaculty = async (req, res) => {
    try {
        const { name, email, password, department, designation } = req.body;
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'Faculty'
        });

        // Create the profile too with additional details
        await TeacherProfile.create({ 
            user: user._id,
            department: department || 'Not Assigned',
            designation: designation || 'Instructor'
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error creating faculty member' });
    }
};

const getStudentList = async (req, res) => {
    try {
        const students = await User.find({ role: 'Student' }).select('-password');
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching students' });
    }
};

const createStudent = async (req, res) => {
    try {
        const { name, email, password, studentId, major, enrollmentYear } = req.body;
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'Student'
        });

        // Create student profile
        await StudentProfile.create({
            user: user._id,
            studentId: studentId || `STU${Date.now().toString().slice(-6)}`,
            major: major || 'General',
            enrollmentYear: enrollmentYear || new Date().getFullYear()
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error creating student' });
    }
};

module.exports = {
    createCourse,
    getAllCoursesAdmin,
    deleteCourse,
    getFacultyList,
    getTeacherAttendance,
    markTeacherAttendance,
    getDashboardStats,
    updateCourseFaculty,
    updateCourse,
    createFaculty,
    getStudentList,
    createStudent
};
