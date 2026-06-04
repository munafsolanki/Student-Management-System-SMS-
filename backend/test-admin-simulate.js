require('dotenv').config();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

mongoose.connect('mongodb://127.0.0.1:27017/student-management-system').then(async () => {
    const Course = require('./models/Course');
    const User = require('./models/User');

    try {
        const admin = await User.findOne({ role: 'Admin' });
        const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '30d' });
        
        const course = await Course.findOne();
        console.log("Original course faculty:", course.faculty);

        const res = await fetch(`http://localhost:5000/api/admin/courses/${course._id}/faculty`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ facultyId: "" })
        });
        
        console.log("API STATUS:", res.status);
        const data = await res.json();
        console.log("API DATA:", data);

    } catch (e) {
        console.error("ERROR:", e);
    }
    process.exit();
});
