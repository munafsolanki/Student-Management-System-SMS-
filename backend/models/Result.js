const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    courseTitle: { type: String, required: true },
    courseCode: { type: String, required: true },
    marksObtained: { type: Number, required: true },
    totalMarks: { type: Number, required: true },
    grade: { type: String, required: true },
    semester: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Result', resultSchema);
