require('dotenv').config();
const mongoose = require('mongoose');
const Enrollment = require('./models/Enrollment');
const User = require('./models/User');
const Course = require('./models/Course');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student-management-system').then(async () => {
   try {
       const user = await User.findOne({ role: 'Student' });
       const course = await Course.findOne();
       
       if (!user) console.log("No student found");
       if (!course) console.log("No course found");

       const enrollment = await Enrollment.create({
            student: user._id,
            course: course._id
       });
       console.log("Success:", enrollment);
   } catch(e) {
       console.error("Failed:", e.message);
   }
   process.exit();
});
