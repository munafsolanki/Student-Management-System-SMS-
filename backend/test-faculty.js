require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student-management-system').then(async () => {
    const Course = require('./models/Course');
    const User = require('./models/User');

    const faculty = await User.findOne({ role: 'Faculty' });
    if (faculty) {
        await Course.updateMany({}, { faculty: faculty._id });
        console.log("Success! Assigned faculty:", faculty.name, "to all courses in the catalog!");
    } else {
        console.log("No Faculty account exists in the database. Please register as a Faculty first!");
    }
    process.exit();
});
