const { connectAllDatabases } = require('./multiConnection');

/**
 * Legacy connection function - now uses multi-database setup
 * This maintains backward compatibility with existing server.js
 */
const connectDB = async () => {
    try {
        await connectAllDatabases();
    } catch (error) {
        console.error(`❌ Database Connection Error: ${error.message}`);
        console.log('⚠️  Make sure your MongoDB URIs are correctly configured in .env');
        // Don't exit process in development, allow server to run without DB
        // process.exit(1);
    }
};

module.exports = connectDB;
