const mongoose = require('mongoose');
const { getMainDB } = require('../database/multiConnection');

async function addNewMasterDataTypes() {
    try {
        console.log('Starting migration to add new master data types...');

        const db = getMainDB();
        const collection = db.collection('masterdatas');

        // Define new master data entries
        const newMasterDataEntries = [
            // Ownership Types
            { type: 'ownership_type', name: 'Owner', order: 1, isActive: true },
            { type: 'ownership_type', name: 'Tenant', order: 2, isActive: true },
            { type: 'ownership_type', name: 'Lease', order: 3, isActive: true },
            { type: 'ownership_type', name: 'Sharecropper', order: 4, isActive: true },

            // Communication Channels
            { type: 'communication_channel', name: 'SMS', order: 1, isActive: true },
            { type: 'communication_channel', name: 'WhatsApp', order: 2, isActive: true },
            { type: 'communication_channel', name: 'Phone Call', order: 3, isActive: true },
            { type: 'communication_channel', name: 'In-App Notification', order: 4, isActive: true },
            { type: 'communication_channel', name: 'Email', order: 5, isActive: true },

            // Gender
            { type: 'gender', name: 'Male', order: 1, isActive: true },
            { type: 'gender', name: 'Female', order: 2, isActive: true },
            { type: 'gender', name: 'Other', order: 3, isActive: true },
            { type: 'gender', name: 'Prefer not to say', order: 4, isActive: true },

            // Crop Categories
            { type: 'crop_category', name: 'Cereal', order: 1, isActive: true },
            { type: 'crop_category', name: 'Vegetable', order: 2, isActive: true },
            { type: 'crop_category', name: 'Fruit', order: 3, isActive: true },
            { type: 'crop_category', name: 'Cash Crop', order: 4, isActive: true },
            { type: 'crop_category', name: 'Oilseed', order: 5, isActive: true },
            { type: 'crop_category', name: 'Fiber', order: 6, isActive: true },
            { type: 'crop_category', name: 'Spice', order: 7, isActive: true },
            { type: 'crop_category', name: 'Pulse', order: 8, isActive: true },
        ];

        // Check if any new types already exist
        const existingTypes = await collection.distinct('type');
        const newTypes = ['ownership_type', 'communication_channel', 'gender', 'crop_category'];
        const typesToAdd = newTypes.filter(type => !existingTypes.includes(type));

        if (typesToAdd.length === 0) {
            console.log('ℹ️  All new master data types already exist in the database');
            return;
        }

        console.log(`✅ Found ${typesToAdd.length} new types to add:`, typesToAdd);

        // Filter entries for types that need to be added
        const entriesToInsert = newMasterDataEntries.filter(entry =>
            typesToAdd.includes(entry.type)
        );

        // Add timestamps
        const timestamp = new Date();
        const documentsToInsert = entriesToInsert.map(entry => ({
            ...entry,
            createdAt: timestamp,
            updatedAt: timestamp
        }));

        // Insert new entries
        if (documentsToInsert.length > 0) {
            const result = await collection.insertMany(documentsToInsert);
            console.log(`✅ Successfully inserted ${result.insertedCount} master data entries`);
        }

        // Summary by type
        console.log('\n📊 Summary:');
        for (const type of typesToAdd) {
            const count = await collection.countDocuments({ type });
            console.log(`  - ${type}: ${count} entries`);
        }

        console.log('\n✅ Migration completed successfully!');

    } catch (error) {
        console.error('❌ Migration failed:', error);
        throw error;
    }
}

// Run migration
if (require.main === module) {
    // Load environment variables
    require('dotenv').config();

    // Import and connect to database
    const { connectMainDB } = require('../database/multiConnection');

    // Connect to main database first
    connectMainDB()
        .then(() => {
            console.log('✅ Connected to main database');
            return addNewMasterDataTypes();
        })
        .then(() => {
            console.log('\n✅ All done!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ Migration failed:', error);
            process.exit(1);
        });
}

module.exports = addNewMasterDataTypes;
