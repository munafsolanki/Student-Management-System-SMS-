require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const indianFirstNames = [
    'Aarav', 'Vihaan', 'Vivaan', 'Ananya', 'Diya', 'Advait', 'Saanvi', 'Ishani', 'Arjun', 'Sai',
    'Krishna', 'Ishaan', 'Shaurya', 'Aryan', 'Aaryan', 'Veer', 'Kabir', 'Ayaan', 'Aavya', 'Kyra',
    'Myra', 'Anika', 'Tara', 'Zoya', 'Tanya', 'Rohan', 'Aditya', 'Vikram', 'Sameer', 'Rahul',
    'Priya', 'Neha', 'Sneha', 'Kavya', 'Riya', 'Aman', 'Siddharth', 'Varun', 'Kartik', 'Karan'
];

const indianLastNames = [
    'Sharma', 'Verma', 'Gupta', 'Malhotra', 'Kapoor', 'Khanna', 'Iyer', 'Patel', 'Reddy', 'Nair',
    'Singh', 'Kumar', 'Das', 'Choudhury', 'Jain', 'Mehta', 'Shah', 'Aggarwal', 'Basu', 'Chatterjee',
    'Mishra', 'Pandey', 'Tiwari', 'Dubey', 'Yadav', 'Prasad', 'Rao', 'Kulkarni', 'Deshmukh', 'Joshi'
];

const updateStudentNames = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student-management-system');
        console.log('Connected to MongoDB for name update...');

        const students = await User.find({ email: /student.*@example\.com/ });
        console.log(`Found ${students.length} students to update.`);

        for (let i = 0; i < students.length; i++) {
            const firstName = indianFirstNames[Math.floor(Math.random() * indianFirstNames.length)];
            const lastName = indianLastNames[Math.floor(Math.random() * indianLastNames.length)];
            const fullName = `${firstName} ${lastName}`;
            
            await User.findByIdAndUpdate(students[i]._id, { name: fullName });
            if ((i + 1) % 10 === 0) console.log(`Updated ${i + 1} names...`);
        }

        console.log('Successfully updated all student names to Indian names!');
        process.exit();
    } catch (error) {
        console.error('Update failed:', error);
        process.exit(1);
    }
};

updateStudentNames();
