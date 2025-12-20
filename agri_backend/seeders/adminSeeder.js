const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const adminData = {
    fullName: 'Admin User',
    mobileNumber: '9999999999',
    email: 'admin@farmhub.com',
    password: 'admin123',
    role: 'admin',
    isActive: true,
    kycStatus: 'verified'
};

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const existingAdmin = await User.findOne({ role: 'admin' });
        
        if (existingAdmin) {
            console.log('Admin user already exists:');
            console.log('  Mobile:', existingAdmin.mobileNumber);
            console.log('  Email:', existingAdmin.email);
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(adminData.password, salt);

        const admin = await User.create({
            ...adminData,
            password: hashedPassword
        });

        console.log('Admin user created successfully!');
        console.log('  ID:', admin._id);
        console.log('  Mobile:', admin.mobileNumber);
        console.log('  Email:', admin.email);
        console.log('  Password: admin123');
        console.log('\nPlease change the password after first login!');

    } catch (error) {
        console.error('Error seeding admin:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

seedAdmin();
