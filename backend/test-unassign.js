require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/student-management-system').then(async () => {
    const Course = require('./models/Course');
    
    try {
        // Find a course to test
        const course = await Course.findOne();
        if (course) {
            console.log("Before update:", course.faculty);
            // Simulate the controller logic where facultyId is ""
            const facultyId = "";
            const updated = await Course.findByIdAndUpdate(course._id, { faculty: facultyId || null }, { new: true });
            console.log("After update:", updated.faculty);
        }
    } catch (e) {
        console.error("ERROR:", e);
    }
    process.exit();
});
