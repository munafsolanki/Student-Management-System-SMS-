require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('./models/Course');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student-management-system');
        console.log('MongoDB connected for seeding...');

        const courses = [
            { title: 'Data Structures and Algorithms', code: 'CS301', credits: 4, description: 'Learn logic and structures like Trees and Graphs.' },
            { title: 'English Literature', code: 'ENG101', credits: 3, description: 'Study classical and modern literature.' },
            { title: 'French for Beginners', code: 'FRN101', credits: 2, description: 'Learn basic conversational French.' },
            { title: 'Japanese I', code: 'JPN101', credits: 3, description: 'Introduction to Hiragana, Katakana, and basic Kanji.' },
            { title: 'Computer Networks', code: 'CN401', credits: 4, description: 'TCP/IP, OSI Layers, and routing protocols.' }
        ];

        // Delete all existing courses (optional, cleans up our manual tests)
        await Course.deleteMany({});
        console.log('Cleared existing courses. Seeding default 5 courses...');

        await Course.insertMany(courses);
        console.log('5 default courses seeded successfully!');

        process.exit();
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedData();
