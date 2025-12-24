const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI_MAIN);
        console.log('Connected to MongoDB');

        const db = mongoose.connection.db;
        const usersCollection = db.collection('users');

        const existingAdmin = await usersCollection.findOne({ role: 'admin' });
        
        if (existingAdmin) {
            console.log('Admin user already exists:');
            console.log('  Mobile:', existingAdmin.mobileNumber);
            console.log('  Email:', existingAdmin.email);
            await mongoose.disconnect();
            console.log('Disconnected from MongoDB');
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        const result = await usersCollection.insertOne({
            fullName: 'Admin User',
            mobileNumber: '9999999999',
            email: 'admin@farmhub.com',
            password: hashedPassword,
            role: 'admin',
            isActive: true,
            kycStatus: 'verified',
            createdAt: new Date(),
            updatedAt: new Date()
        });

        console.log('Admin user created successfully!');
        console.log('  ID:', result.insertedId);
        console.log('  Mobile: 9999999999');
        console.log('  Email: admin@farmhub.com');
        console.log('  Password: admin123');
        console.log('\nPlease change the password after first login!');

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');

    } catch (error) {
        console.error('Error seeding admin:', error.message);
        try {
            await mongoose.disconnect();
            console.log('Disconnected from MongoDB');
        } catch (e) {}
    }
};

seedAdmin();
