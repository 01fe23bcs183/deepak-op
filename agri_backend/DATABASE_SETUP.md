# Multi-Database Setup Guide

## Database Architecture

This application uses **two separate MongoDB databases**:

### 1. **Main Application Database** (`agrivsenses_main`)
Stores all application data except sensor readings:
- Users (Farmers, Admins)
- Authentication & Sessions
- KYC Details
- Crop Library
- Subscriptions
- Alerts & Notifications
- Device Inventory
- Commands

### 2. **Sensor Data Database** (`agrivsenses_sensor`)
Stores IoT sensor data with automatic 3-month retention:
- Sensor Data (Temperature, Humidity, Soil Moisture, etc.)
- Device Data & Logs
- Real-time readings from IoT devices

**Auto-deletion**: Data older than 3 months is automatically deleted using MongoDB TTL indexes.

---

## Environment Configuration

Add these two database URLs to your `.env` file:

```env
# Main Application Database (Users, Auth, KYC, Crops, etc.)
MONGODB_URI_MAIN=mongodb+srv://username:password@cluster0.mongodb.net/agrivsenses_main?retryWrites=true&w=majority

# Sensor Data Database (IoT data with 3-month retention)
MONGODB_URI_SENSOR=mongodb+srv://username:password@cluster0.mongodb.net/agrivsenses_sensor?retryWrites=true&w=majority
```

**Replace:**
- `username` with your MongoDB username
- `password` with your MongoDB password
- `cluster0.mongodb.net` with your MongoDB cluster URL

---

## Usage in Code

### Import the database connections:

```javascript
const { getMainDB, getSensorDB } = require('./database/multiConnection');
```

### For Models in Main Database:

```javascript
// Example: User Model
const mongoose = require('mongoose');
const { getMainDB } = require('../database/multiConnection');

const userSchema = new mongoose.Schema({
    // schema definition
});

// Use Main DB connection
module.exports = getMainDB().model('User', userSchema);
```

### For Models in Sensor Database:

```javascript
// Example: SensorData Model
const mongoose = require('mongoose');
const { getSensorDB } = require('../database/multiConnection');

const sensorDataSchema = new mongoose.Schema({
    // schema definition
    createdAt: { type: Date, default: Date.now, expires: 7776000 } // 90 days in seconds
});

// Use Sensor DB connection
module.exports = getSensorDB().model('SensorData', sensorDataSchema);
```

---

## Model Distribution

### Main Database Models:
- `User.js`
- `KYCDetails.js`
- `CropLibrary.js`
- `Subscription.js`
- `Alert.js`
- `DeviceInventory.js`
- `Command.js`
- `MasterData.js`

### Sensor Database Models:
- `SensorData.js`
- `DeviceData.js`
- `Device.js` (IoT device status)

---

## Automatic Data Cleanup

Sensor data is automatically deleted after 3 months using MongoDB TTL (Time To Live) indexes:

```javascript
// In SensorData schema
{
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 7776000  // 90 days (3 months) in seconds
    }
}
```

No manual cleanup required!

---

## Server Startup

The server automatically connects to both databases on startup:

```javascript
const { connectAllDatabases } = require('./database/multiConnection');

// Connect to all databases
await connectAllDatabases();
```

You'll see:
```
🔄 Connecting to databases...
✅ Main Database Connected Successfully
✅ Sensor Database Connected Successfully
✅ All Databases Connected Successfully
```

---

## Benefits

✅ **Data Isolation**: Sensor data separated from application data
✅ **Auto-cleanup**: Old sensor data automatically deleted
✅ **Performance**: Faster queries with smaller dataset in main DB
✅ **Scalability**: Can scale sensor DB independently
✅ **Cost Optimization**: Reduce storage costs with automatic data retention
