const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const TeacherProfile = require('../models/TeacherProfile');
const AdminProfile = require('../models/AdminProfile');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });
};

exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: 'User already exists' });
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        const actualRole = role || 'Student';
        const user = await User.create({ name, email, password: hashedPassword, role: actualRole });

        // Separate users into different collections based on their role
        if (actualRole === 'Student') await StudentProfile.create({ user: user._id });
        else if (actualRole === 'Faculty') await TeacherProfile.create({ user: user._id });
        else if (actualRole === 'Admin') await AdminProfile.create({ user: user._id });

        res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role, profilePic: user.profilePic, token: generateToken(user._id, user.role) });
    } catch (error) {
        res.status(500).json({ message: 'Server error registering user' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, profilePic: user.profilePic, token: generateToken(user._id, user.role) });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateProfilePic = async (req, res) => {
    try {
        const { profilePic } = req.body;
        const user = await User.findByIdAndUpdate(req.user._id, { profilePic }, { new: true });
        res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, profilePic: user.profilePic, token: req.headers.authorization.split(' ')[1] });
    } catch (error) {
        res.status(500).json({ message: 'Server error updating profile picture' });
    }
};