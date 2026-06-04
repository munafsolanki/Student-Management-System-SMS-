require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/student-management-system').then(async () => {
    const Course = require('./models/Course');
    
    try {
        const course = await Course.findOne();
        if (course) {
            // Using the actual controller function logic
            let facultyId = ""; // UI sends ""
            const result = await Course.findByIdAndUpdate(course._id, { faculty: facultyId || null }, { new: true });
            console.log("SUCCESS");
        }
    } catch (e) {
        console.error("ERROR:", e);
    }
    process.exit();
});
