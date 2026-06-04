require('dotenv').config();
const mongoose = require('mongoose');
const Enrollment = require('./models/Enrollment');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student-management-system').then(async () => {
   const enrollments = await Enrollment.find();
   console.log("ALL ENROLLMENTS IN DB:");
   console.log(enrollments);
   process.exit();
});
