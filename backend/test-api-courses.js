require('dotenv').config();
const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/student-management-system').then(async () => {
    const Course = require('./models/Course');
    const Enrollment = require('./models/Enrollment');
    const User = require('./models/User');
    const user = await User.findOne({ role: 'Student' });
    if (!user) {
        console.log("No student found");
        process.exit();
    }
    const enrollments = await Enrollment.find({ student: user._id }).populate({
            path: 'course',
            populate: { path: 'faculty', select: 'name email' }
        });

    console.log("JSON RES:", JSON.stringify(enrollments.map(e => e.course), null, 2));
    process.exit();
});
