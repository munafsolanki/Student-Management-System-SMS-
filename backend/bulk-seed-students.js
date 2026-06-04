require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Enrollment = require('./models/Enrollment');
const StudentAttendance = require('./models/StudentAttendance');
const Course = require('./models/Course');

const bulkSeed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student-management-system');
        console.log('Connected to MongoDB for bulk seeding...');

        // 1. Get a course to enroll students in
        const course = await Course.findOne({ code: 'FRN101' });
        if (!course) {
            console.error('Course FRN101 not found. Please run seed.js first.');
            process.exit(1);
        }
        const facultyId = course.faculty;

        console.log(`Targeting Course: ${course.title} (${course.code})`);

        // 2. Clear existing students created by previous script (optional but cleaner for demo)
        // await User.deleteMany({ email: /student.*@example\.com/ });
        // await Enrollment.deleteMany({ student: { $in: await User.find({ email: /student.*@example\.com/ }).select('_id') } });

        const students = [];
        const password = await bcrypt.hash('password123', 10);

        console.log('Generating 70 students...');
        for (let i = 1; i <= 70; i++) {
            students.push({
                name: `Student Batch ${i}`,
                email: `student${i}@example.com`,
                password: password,
                role: 'Student'
            });
        }

        // Insert students
        const savedStudents = await User.insertMany(students);
        console.log(`Successfully created ${savedStudents.length} students.`);

        // 3. Enroll students and generate attendance
        const enrollments = [];
        const attendanceRecords = [];

        // We'll generate attendance for the last 15 days
        const dates = [];
        for (let d = 0; d < 15; d++) {
            const date = new Date();
            date.setDate(date.getDate() - d);
            date.setUTCHours(0, 0, 0, 0);
            dates.push(date);
        }

        console.log('Enrolling students and generating random attendance for the last 15 days...');
        for (const student of savedStudents) {
            enrollments.push({
                student: student._id,
                course: course._id
            });

            // Random attendance for each date
            for (const date of dates) {
                const rand = Math.random();
                let status = 'Present';
                if (rand < 0.1) status = 'Absent';
                else if (rand < 0.2) status = 'Late';

                attendanceRecords.push({
                    student: student._id,
                    course: course._id,
                    faculty: facultyId,
                    date: date,
                    status: status
                });
            }
        }

        await Enrollment.insertMany(enrollments);
        console.log('All students enrolled successfully.');

        await StudentAttendance.insertMany(attendanceRecords);
        console.log(`Generated ${attendanceRecords.length} attendance records.`);

        process.exit();
    } catch (error) {
        console.error('Bulk seeding failed:', error);
        process.exit(1);
    }
};

bulkSeed();
