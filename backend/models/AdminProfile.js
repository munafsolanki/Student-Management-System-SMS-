const mongoose = require('mongoose');

const adminProfileSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    accessLevel: { type: String, default: 'Super' }
}, { timestamps: true });

module.exports = mongoose.model('AdminProfile', adminProfileSchema);
