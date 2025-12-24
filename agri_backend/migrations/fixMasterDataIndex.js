const mongoose = require('mongoose');
const { getMainDB } = require('../database/multiConnection');

async function fixMasterDataIndex() {
    try {
        console.log('Starting MasterData index migration...');

        const db = getMainDB();
        const collection = db.collection('masterdatas');

        // Get all indexes
        const indexes = await collection.indexes();
        console.log('Current indexes:', indexes);

        // Drop the old unique type index if it exists
        try {
            await collection.dropIndex('type_1');
            console.log('✅ Dropped old type_1 unique index');
        } catch (error) {
            if (error.codeName === 'IndexNotFound') {
                console.log('ℹ️  type_1 index does not exist (already removed)');
            } else {
                throw error;
            }
        }

        // Ensure the order index exists
        try {
            await collection.createIndex(
                { type: 1, order: 1 },
                { name: 'type_1_order_1' }
            );
            console.log('✅ Created compound index type_1_order_1');
        } catch (error) {
            if (error.codeName === 'IndexOptionsConflict' || error.code === 85) {
                console.log('ℹ️  Compound index already exists');
            } else {
                throw error;
            }
        }

        console.log('\n✅ Migration completed successfully!');
        console.log('\nFinal indexes:');
        const finalIndexes = await collection.indexes();
        finalIndexes.forEach(index => {
            console.log(`  - ${index.name}:`, index.key);
        });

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
            return fixMasterDataIndex();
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

module.exports = fixMasterDataIndex;
