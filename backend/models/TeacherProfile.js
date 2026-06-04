const mongoose = require('mongoose');

const teacherProfileSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    department: { type: String },
    designation: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('TeacherProfile', teacherProfileSchema);
