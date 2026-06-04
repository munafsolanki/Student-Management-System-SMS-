const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentId: { type: String },
    major: { type: String },
    enrollmentYear: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
