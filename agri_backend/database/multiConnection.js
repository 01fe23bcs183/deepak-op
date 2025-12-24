const mongoose = require('mongoose');

// Connection instances
let mainDbConnection = null;
let sensorDbConnection = null;

/**
 * Connect to Main Application Database
 * Stores: Users, Auth, KYC, Crops, Subscriptions, Alerts, etc.
 */
const connectMainDB = async () => {
    try {
        if (mainDbConnection) {
            console.log('✅ Main DB already connected');
            return mainDbConnection;
        }

        const MONGODB_URI_MAIN = process.env.MONGODB_URI_MAIN;

        if (!MONGODB_URI_MAIN) {
            throw new Error('MONGODB_URI_MAIN is not defined in .env file');
        }

        mainDbConnection = await mongoose.createConnection(MONGODB_URI_MAIN);

        mainDbConnection.on('connected', () => {
            console.log('✅ Main Database Connected Successfully');
        });

        mainDbConnection.on('error', (err) => {
            console.error('❌ Main Database Connection Error:', err.message);
        });

        mainDbConnection.on('disconnected', () => {
            console.log('⚠️  Main Database Disconnected');
        });

        return mainDbConnection;
    } catch (error) {
        console.error('❌ Main Database Connection Failed:', error.message);
        throw error;
    }
};

/**
 * Connect to Sensor Data Database
 * Stores: IoT Sensor Data, Device Data (with 3-month auto-deletion)
 */
const connectSensorDB = async () => {
    try {
        if (sensorDbConnection) {
            console.log('✅ Sensor DB already connected');
            return sensorDbConnection;
        }

        const MONGODB_URI_SENSOR = process.env.MONGODB_URI_SENSOR;

        if (!MONGODB_URI_SENSOR) {
            throw new Error('MONGODB_URI_SENSOR is not defined in .env file');
        }

        sensorDbConnection = await mongoose.createConnection(MONGODB_URI_SENSOR);

        sensorDbConnection.on('connected', () => {
            console.log('✅ Sensor Database Connected Successfully');
        });

        sensorDbConnection.on('error', (err) => {
            console.error('❌ Sensor Database Connection Error:', err.message);
        });

        sensorDbConnection.on('disconnected', () => {
            console.log('⚠️  Sensor Database Disconnected');
        });

        return sensorDbConnection;
    } catch (error) {
        console.error('❌ Sensor Database Connection Failed:', error.message);
        throw error;
    }
};

/**
 * Connect to all databases
 */
const connectAllDatabases = async () => {
    try {
        console.log('🔄 Connecting to databases...');
        await Promise.all([
            connectMainDB(),
            connectSensorDB()
        ]);
        console.log('✅ All Databases Connected Successfully');
    } catch (error) {
        console.error('❌ Database Connection Error:', error.message);
        throw error;
    }
};

/**
 * Get Main Database Connection
 */
const getMainDB = () => {
    if (!mainDbConnection) {
        throw new Error('Main database not connected. Call connectMainDB() first.');
    }
    return mainDbConnection;
};

/**
 * Get Sensor Database Connection
 */
const getSensorDB = () => {
    if (!sensorDbConnection) {
        throw new Error('Sensor database not connected. Call connectSensorDB() first.');
    }
    return sensorDbConnection;
};

/**
 * Close all database connections
 */
const closeAllConnections = async () => {
    try {
        if (mainDbConnection) {
            await mainDbConnection.close();
            mainDbConnection = null;
            console.log('✅ Main Database Connection Closed');
        }
        if (sensorDbConnection) {
            await sensorDbConnection.close();
            sensorDbConnection = null;
            console.log('✅ Sensor Database Connection Closed');
        }
    } catch (error) {
        console.error('❌ Error closing database connections:', error.message);
        throw error;
    }
};

module.exports = {
    connectMainDB,
    connectSensorDB,
    connectAllDatabases,
    getMainDB,
    getSensorDB,
    closeAllConnections
};