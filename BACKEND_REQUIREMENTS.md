# FarmHub Backend Requirements Document

## Table of Contents
1. [System Overview](#system-overview)
2. [Technology Stack](#technology-stack)
3. [Database Schema](#database-schema)
4. [Authentication & Authorization](#authentication--authorization)
5. [Admin Module](#admin-module)
6. [User Module](#user-module)
7. [MQTT Integration](#mqtt-integration)
8. [API Endpoints](#api-endpoints)
9. [Master Data](#master-data)
10. [Workflow Diagrams](#workflow-diagrams)

---

## System Overview

FarmHub is an IoT-based smart farming platform with two main user roles:
- **Admin**: Manages the platform, users, devices, subscriptions, and master data
- **User (Farmer)**: Registers, manages farm plots, monitors devices, and analyzes crop data

### Key Features
- JWT-based authentication
- Real-time device data via MQTT
- Multi-plot farm management
- Crop library and information system
- Device assignment and monitoring
- Subscription management
- KYC verification

---

## Technology Stack

### Backend
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: MongoDB (with Mongoose ODM)
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **MQTT Client**: mqtt.js
- **Validation**: express-validator
- **File Upload**: multer (for KYC documents)
- **Environment**: dotenv

### Additional Tools
- **API Documentation**: Swagger/OpenAPI
- **Logging**: Winston or Morgan
- **CORS**: cors middleware

---

## Database Schema

### 1. Users Collection
```javascript
{
  _id: ObjectId,
  role: String, // "admin" | "farmer"

  // Basic Info (for registration)
  fullName: String,
  mobileNumber: String, // Unique, used for login
  email: String,
  password: String, // Hashed

  // Timestamps
  createdAt: Date,
  lastLogin: Date,
  isActive: Boolean,

  // References
  farmerId: String, // Auto-generated unique ID
  kycStatus: String, // "pending" | "submitted" | "verified" | "rejected"
  kycDetailsId: ObjectId, // Reference to KYCDetails
  subscriptionId: ObjectId, // Reference to Subscription
}
```

### 2. KYCDetails Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId, // Reference to Users

  // Step 1: Farmer Identity
  identity: {
    fullName: String,
    gender: String,
    dateOfBirth: Date,
    ageGroup: String
  },

  // Step 2: Contact Details
  contact: {
    mobileNumber: String,
    alternateMobile: String,
    whatsappNumber: String,
    email: String,
    preferredLanguage: String,
    preferredCommunication: [String] // ["SMS", "WhatsApp", "Email"]
  },

  // Step 3: Address & Location
  address: {
    state: String,
    district: String,
    taluk: String,
    village: String,
    gramPanchayat: String,
    fullAddress: String,
    pinCode: String,
    homeGeoLocation: {
      lat: Number,
      lng: Number
    }
  },

  // Step 4: Farm Plots (Multiple plots allowed)
  farmPlots: [{
    plotId: String, // Auto-generated (PLOT-XXX)
    ownershipType: String, // "Owner" | "Tenant" | "Lease" | "Sharecropper"
    landDocumentRef: String, // Survey No./Khasra/Khata
    totalArea: Number,
    areaUnit: String, // "acres" | "hectares"
    irrigatedArea: Number,
    rainfedArea: Number,
    waterSource: [String], // ["Borewell", "Canal", etc.]
    irrigationMethod: [String], // ["Drip", "Sprinkler", etc.]
    soilType: String,
    soilTestingDone: Boolean,
    lastSoilTestDate: Date,
    soilTestReport: String,

    // Crops in this plot
    crops: [{
      cropName: String,
      variety: String,
      season: String, // "Kharif" | "Rabi" | "Summer" | "Perennial"
      areaUnderCrop: Number,
      sowingDate: Date,
      harvestWindow: String,
      farmingPractice: String, // "Organic" | "Conventional" | "Integrated"
      majorProblems: [String] // ["Pest Attack", "Disease", etc.]
    }]
  }],

  // Status & Verification
  status: String, // "pending" | "submitted" | "verified" | "rejected"
  submittedAt: Date,
  verifiedAt: Date,
  verifiedBy: ObjectId, // Admin who verified
  rejectionReason: String,

  createdAt: Date,
  updatedAt: Date
}
```

### 3. Devices Collection
```javascript
{
  _id: ObjectId,
  deviceId: String, // Unique device identifier (from QR code)
  deviceName: String, // E.g., "ESP32 Sensor Unit 1"
  deviceType: String, // "soil_monitor" | "weather_station" | "irrigation_controller"

  // Assignment
  assignedTo: ObjectId, // Reference to Users (farmer)
  assignedBy: ObjectId, // Reference to Users (admin)
  assignedAt: Date,
  isActive: Boolean,

  // Plot Information
  plotInfo: {
    plotId: String, // Reference to KYCDetails.farmPlots.plotId
    plotNumber: String,
    plotName: String,
    acres: Number,
    crops: [String],
    soilType: String,

    // Location
    state: String,
    district: String,
    taluk: String,
    village: String,
    fullAddress: String,
    geoLocation: {
      lat: Number,
      lng: Number
    }
  },

  // Device Status
  lastSeen: Date,
  batteryLevel: Number,
  firmwareVersion: String,

  createdAt: Date,
  updatedAt: Date
}
```

### 4. DeviceData Collection (MQTT Data)
```javascript
{
  _id: ObjectId,
  deviceId: String, // Reference to Devices
  userId: ObjectId, // Reference to Users (farmer)

  // Sensor Readings
  sensorData: {
    soilMoisture: Number, // %
    soilTemperature: Number, // °C
    soilPH: Number,
    soilNPK: {
      nitrogen: Number, // ppm
      phosphorus: Number, // ppm
      potassium: Number // ppm
    },
    ambientTemperature: Number, // °C
    humidity: Number, // %
    rainfall: Number, // mm
    lightIntensity: Number, // lux
  },

  // Metadata
  timestamp: Date, // When data was received
  mqttTopic: String,

  createdAt: Date
}
```

### 5. Subscriptions Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId, // Reference to Users

  planType: String, // "Basic" | "Standard" | "Premium"
  planDetails: {
    name: String,
    maxDevices: Number,
    features: [String],
    pricePerMonth: Number
  },

  // Duration
  startDate: Date,
  endDate: Date,

  // Status
  status: String, // "Active" | "Expired" | "Suspended"
  autoRenew: Boolean,

  // Payment
  paymentHistory: [{
    amount: Number,
    paymentDate: Date,
    paymentMethod: String,
    transactionId: String,
    status: String // "success" | "failed" | "pending"
  }],

  createdAt: Date,
  updatedAt: Date,
  createdBy: ObjectId // Admin who created
}
```

### 6. CropLibrary Collection (Master Data)
```javascript
{
  _id: ObjectId,
  cropId: String, // Unique identifier (e.g., "rice", "wheat")
  cropName: String,
  icon: String, // Emoji or image URL
  category: String, // "Cereal" | "Vegetable" | "Fiber" | "Cash Crop"

  // Basic Info
  season: [String], // ["Kharif", "Rabi"]
  duration: String, // "120-150 days"
  description: String,

  // Detailed Information
  details: {
    // Overview
    scientificName: String,
    family: String,
    origin: String,

    // Climate & Soil
    climate: {
      temperature: String,
      rainfall: String,
      humidity: String,
      altitudeRange: String
    },

    soil: {
      type: [String],
      phRange: String,
      drainage: String
    },

    // Cultivation Practices
    cultivation: {
      landPreparation: [String],
      seedRate: String,
      seedTreatment: [String],
      sowingMethod: String,
      spacing: String,
      depth: String
    },

    irrigation: {
      method: [String],
      frequency: String,
      criticalStages: [String],
      waterRequirement: String
    },

    fertilization: {
      basalDose: String,
      topDressing: [String],
      organic: [String],
      micronutrients: [String]
    },

    // Pest & Disease Management
    pests: [{
      name: String,
      symptoms: String,
      control: [String],
      preventiveMeasures: [String]
    }],

    diseases: [{
      name: String,
      symptoms: String,
      control: [String],
      preventiveMeasures: [String]
    }],

    // Harvesting
    harvesting: {
      maturityIndicators: [String],
      harvestingMethod: String,
      yieldPerAcre: String,
      postHarvest: [String],
      storage: String
    }
  },

  // Admin Management
  isActive: Boolean,
  createdBy: ObjectId, // Admin
  createdAt: Date,
  updatedAt: Date,
  lastUpdatedBy: ObjectId // Admin
}
```

### 7. MasterData Collection
```javascript
{
  _id: ObjectId,
  type: String, // "state" | "soilType" | "cropOption" | "waterSource" | "irrigationMethod" | "farmingPractice" | "problem"

  values: [{
    code: String,
    name: String,
    description: String,
    isActive: Boolean
  }],

  createdBy: ObjectId, // Admin
  createdAt: Date,
  updatedAt: Date,
  lastUpdatedBy: ObjectId // Admin
}
```

### 8. Alerts Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId, // Farmer
  deviceId: String,

  alertType: String, // "sensor" | "subscription" | "device" | "crop"
  severity: String, // "info" | "warning" | "critical"

  title: String,
  message: String,

  // For sensor alerts
  sensorData: {
    parameter: String, // "soilMoisture" | "temperature" etc.
    value: Number,
    threshold: Number,
    condition: String // "below" | "above"
  },

  isRead: Boolean,
  readAt: Date,

  createdAt: Date
}
```

---

## Authentication & Authorization

### JWT Token Structure
```javascript
{
  userId: ObjectId,
  role: "admin" | "farmer",
  farmerId: String, // For farmers
  email: String,
  iat: Number, // Issued at
  exp: Number  // Expiry (7 days)
}
```

### Authentication Flow

#### 1. Registration Flow (Farmer)
```
POST /api/auth/register
Body: {
  fullName: String,
  mobileNumber: String (10 digits),
  email: String (optional),
  password: String
}

Response: {
  success: true,
  message: "OTP sent to mobile number",
  tempToken: String // Temporary token for OTP verification
}
```

#### 2. OTP Verification
```
POST /api/auth/verify-otp
Body: {
  tempToken: String,
  otp: String (6 digits)
}

Response: {
  success: true,
  message: "Registration successful",
  token: String, // JWT token
  user: {
    farmerId: String,
    fullName: String,
    mobileNumber: String,
    role: "farmer",
    kycStatus: "pending"
  }
}
```

#### 3. Login (Password)
```
POST /api/auth/login
Body: {
  mobileNumber: String,
  password: String
}

Response: {
  success: true,
  token: String,
  user: UserObject
}
```

#### 4. Login (OTP)
```
POST /api/auth/login-otp
Body: {
  mobileNumber: String
}

Response: {
  success: true,
  message: "OTP sent",
  tempToken: String
}

POST /api/auth/verify-login-otp
Body: {
  tempToken: String,
  otp: String
}
```

#### 5. Forgot Password
```
POST /api/auth/forgot-password
Body: {
  mobileNumber: String
}

POST /api/auth/reset-password
Body: {
  tempToken: String,
  otp: String,
  newPassword: String
}
```

### Middleware
```javascript
// Authentication middleware
const authenticate = (req, res, next) => {
  // Verify JWT token from header
  // Attach user to req.user
}

// Role-based authorization
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  }
}

// Usage:
router.get('/admin/users', authenticate, authorize('admin'), getUsersList);
```

---

## Admin Module

### Admin Capabilities

#### 1. User Management
- View all registered farmers
- Search/filter farmers by name, location, KYC status
- View farmer details (profile, KYC, devices, subscription)
- Verify/reject KYC applications
- Activate/deactivate user accounts

#### 2. Device Management
- Add new devices to inventory
- Assign devices to farmers
- Unassign/reassign devices
- View device status and data
- Monitor device health (battery, last seen, etc.)

#### 3. Subscription Management
- Create subscription plans
- Assign subscriptions to farmers
- Extend/renew subscriptions
- View payment history
- Send subscription expiry alerts

#### 4. KYC Management
- View pending KYC applications
- Review KYC details and documents
- Verify/reject KYC with comments
- View verified farmers and their plots

#### 5. Master Data Management
- Manage crop library
- Add/edit/delete crops
- Manage crop detailed information (pests, diseases, cultivation)
- Manage master data (states, soil types, etc.)

#### 6. Analytics & Reports
- Total farmers, devices, active subscriptions
- KYC pending/verified statistics
- Device assignment statistics
- Revenue reports

---

## User Module (Farmer)

### Farmer Capabilities

#### 1. Registration & Authentication
- Register with mobile number, name, password
- OTP verification
- Login with password or OTP
- Forgot password flow
- Profile management

#### 2. KYC Submission
- 5-step KYC form:
  - Step 1: Farmer Identity
  - Step 2: Contact Details
  - Step 3: Address & Location
  - Step 4: Farm & Land Details (Multiple plots with crops)
  - Step 5: Review & Submit
- View KYC status
- Update KYC (if pending)

#### 3. Device Management
- View assigned devices
- Device setup wizard:
  - Tutorial video
  - QR code scanning
  - Select plot from KYC (or add new plot)
  - Register device
- View device data and history
- Download device data reports

#### 4. Plot & Crop Management
- View all plots from KYC
- View crops in each plot
- Monitor plot-wise device data

#### 5. Crop Analysis
- View real-time sensor data
- Historical data charts
- Crop health indicators
- Irrigation recommendations
- Pest/disease alerts based on conditions

#### 6. Crop Library
- Browse crop information
- Search crops by name/category
- View detailed cultivation guides
- Pest and disease control information

#### 7. Alerts & Notifications
- Sensor threshold alerts
- Subscription expiry alerts
- Device offline alerts
- Crop recommendations

#### 8. Profile
- View farmer profile
- View devices and subscription
- View KYC details
- View all plots and crops

---

## MQTT Integration

### MQTT Broker Configuration
```javascript
const mqtt = require('mqtt');

const mqttClient = mqtt.connect(process.env.MQTT_BROKER_URL, {
  clientId: 'farmhub-backend',
  username: process.env.MQTT_USERNAME,
  password: process.env.MQTT_PASSWORD,
  clean: true,
  reconnectPeriod: 1000
});
```

### Topic Structure
```
farmhub/devices/{deviceId}/data
farmhub/devices/{deviceId}/status
farmhub/devices/{deviceId}/commands
```

### Data Payload Format
```json
{
  "deviceId": "DEV-001",
  "timestamp": "2025-12-20T10:30:00Z",
  "sensorData": {
    "soilMoisture": 45.5,
    "soilTemperature": 28.3,
    "soilPH": 6.8,
    "soilNPK": {
      "nitrogen": 120,
      "phosphorus": 80,
      "potassium": 100
    },
    "ambientTemperature": 32.5,
    "humidity": 65,
    "rainfall": 0,
    "lightIntensity": 8500
  },
  "batteryLevel": 85,
  "firmwareVersion": "1.2.0"
}
```

### Backend MQTT Handler
```javascript
mqttClient.on('message', async (topic, message) => {
  try {
    const data = JSON.parse(message.toString());

    // Extract deviceId from topic
    const deviceId = topic.split('/')[2];

    // Find device and farmer
    const device = await Device.findOne({ deviceId });
    if (!device) return;

    // Save device data
    const deviceData = new DeviceData({
      deviceId: device.deviceId,
      userId: device.assignedTo,
      sensorData: data.sensorData,
      timestamp: new Date(data.timestamp),
      mqttTopic: topic
    });

    await deviceData.save();

    // Update device last seen
    device.lastSeen = new Date();
    device.batteryLevel = data.batteryLevel;
    await device.save();

    // Check thresholds and create alerts
    await checkThresholdsAndAlert(device, data.sensorData);

    // Emit to connected Socket.IO clients for real-time updates
    io.to(device.assignedTo.toString()).emit('deviceData', {
      deviceId,
      data: data.sensorData
    });

  } catch (error) {
    console.error('MQTT message error:', error);
  }
});
```

---

## API Endpoints

### Authentication Endpoints

#### POST /api/auth/register
Register new farmer
```javascript
Body: {
  fullName: String,
  mobileNumber: String,
  email: String,
  password: String
}
Response: { success, message, tempToken }
```

#### POST /api/auth/verify-otp
Verify registration OTP
```javascript
Body: { tempToken, otp }
Response: { success, token, user }
```

#### POST /api/auth/login
Login with password
```javascript
Body: { mobileNumber, password }
Response: { success, token, user }
```

#### POST /api/auth/login-otp
Request OTP for login
```javascript
Body: { mobileNumber }
Response: { success, message, tempToken }
```

#### POST /api/auth/verify-login-otp
Verify login OTP
```javascript
Body: { tempToken, otp }
Response: { success, token, user }
```

#### POST /api/auth/forgot-password
Request password reset
```javascript
Body: { mobileNumber }
Response: { success, message, tempToken }
```

#### POST /api/auth/reset-password
Reset password with OTP
```javascript
Body: { tempToken, otp, newPassword }
Response: { success, message }
```

---

### User (Farmer) Endpoints

#### KYC Management

**POST /api/kyc/submit**
```javascript
Headers: { Authorization: "Bearer {token}" }
Body: KYCDetails object
Response: { success, message, kycId }
```

**GET /api/kyc/my-kyc**
```javascript
Headers: { Authorization: "Bearer {token}" }
Response: { success, kyc: KYCDetails }
```

**PUT /api/kyc/update/:kycId**
```javascript
Headers: { Authorization: "Bearer {token}" }
Body: Updated KYCDetails
Response: { success, message }
```

#### Device Management

**GET /api/devices/my-devices**
```javascript
Headers: { Authorization: "Bearer {token}" }
Response: {
  success,
  devices: [Device array]
}
```

**POST /api/devices/register**
```javascript
Headers: { Authorization: "Bearer {token}" }
Body: {
  deviceId: String,
  deviceName: String,
  plotInfo: PlotInfo object
}
Response: { success, message, device }
```

**GET /api/devices/:deviceId/data**
```javascript
Headers: { Authorization: "Bearer {token}" }
Query: { startDate, endDate, limit, page }
Response: {
  success,
  data: [DeviceData array],
  pagination: { total, page, pages }
}
```

**GET /api/devices/:deviceId/latest**
```javascript
Headers: { Authorization: "Bearer {token}" }
Response: {
  success,
  latestData: DeviceData
}
```

#### Profile

**GET /api/profile/me**
```javascript
Headers: { Authorization: "Bearer {token}" }
Response: {
  success,
  user: User,
  kyc: KYCDetails,
  subscription: Subscription,
  devices: [Device array]
}
```

**PUT /api/profile/update**
```javascript
Headers: { Authorization: "Bearer {token}" }
Body: { fullName, email, mobileNumber }
Response: { success, message, user }
```

#### Crop Library

**GET /api/crops**
```javascript
Query: { search, category, season }
Response: {
  success,
  crops: [CropLibrary array]
}
```

**GET /api/crops/:cropId**
```javascript
Response: {
  success,
  crop: CropLibrary object
}
```

#### Alerts

**GET /api/alerts/my-alerts**
```javascript
Headers: { Authorization: "Bearer {token}" }
Query: { unreadOnly, page, limit }
Response: {
  success,
  alerts: [Alert array],
  unreadCount: Number
}
```

**PUT /api/alerts/:alertId/read**
```javascript
Headers: { Authorization: "Bearer {token}" }
Response: { success, message }
```

---

### Admin Endpoints

#### User Management

**GET /api/admin/users**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Query: { search, kycStatus, page, limit }
Response: {
  success,
  users: [User array],
  pagination: { total, page, pages }
}
```

**GET /api/admin/users/:userId**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Response: {
  success,
  user: User,
  kyc: KYCDetails,
  devices: [Device array],
  subscription: Subscription
}
```

**PUT /api/admin/users/:userId/activate**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Body: { isActive: Boolean }
Response: { success, message }
```

#### KYC Management

**GET /api/admin/kyc/pending**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Query: { page, limit }
Response: {
  success,
  kycApplications: [KYCDetails array]
}
```

**PUT /api/admin/kyc/:kycId/verify**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Body: { status: "verified" | "rejected", rejectionReason: String }
Response: { success, message }
```

#### Device Management

**GET /api/admin/devices**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Query: { assignedTo, isActive, page, limit }
Response: {
  success,
  devices: [Device array]
}
```

**POST /api/admin/devices/add**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Body: {
  deviceId: String,
  deviceName: String,
  deviceType: String
}
Response: { success, message, device }
```

**POST /api/admin/devices/:deviceId/assign**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Body: {
  userId: ObjectId,
  plotInfo: PlotInfo object
}
Response: { success, message }
```

**DELETE /api/admin/devices/:deviceId/unassign**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Response: { success, message }
```

#### Subscription Management

**POST /api/admin/subscriptions/create**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Body: {
  userId: ObjectId,
  planType: String,
  startDate: Date,
  endDate: Date
}
Response: { success, message, subscription }
```

**PUT /api/admin/subscriptions/:subscriptionId/extend**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Body: { extendByDays: Number }
Response: { success, message }
```

**GET /api/admin/subscriptions**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Query: { status, page, limit }
Response: {
  success,
  subscriptions: [Subscription array]
}
```

#### Crop Library Management

**POST /api/admin/crops/create**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Body: CropLibrary object
Response: { success, message, crop }
```

**PUT /api/admin/crops/:cropId/update**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Body: Partial CropLibrary object
Response: { success, message }
```

**DELETE /api/admin/crops/:cropId**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Response: { success, message }
```

#### Master Data Management

**GET /api/admin/master-data**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Query: { type }
Response: {
  success,
  masterData: [MasterData array]
}
```

**POST /api/admin/master-data/create**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Body: {
  type: String,
  values: [{ code, name, description }]
}
Response: { success, message }
```

**PUT /api/admin/master-data/:id/update**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Body: { values: [{ code, name, description, isActive }] }
Response: { success, message }
```

#### Analytics

**GET /api/admin/analytics/dashboard**
```javascript
Headers: { Authorization: "Bearer {token}" }
Middleware: authenticate, authorize('admin')
Response: {
  success,
  stats: {
    totalFarmers: Number,
    activeFarmers: Number,
    totalDevices: Number,
    activeDevices: Number,
    pendingKYC: Number,
    verifiedKYC: Number,
    activeSubscriptions: Number,
    expiringSubscriptions: Number
  }
}
```

---

## Master Data

### Data to be Created by Admin

#### 1. States
```javascript
{
  type: "state",
  values: [
    { code: "KA", name: "Karnataka", isActive: true },
    { code: "MH", name: "Maharashtra", isActive: true },
    { code: "TN", name: "Tamil Nadu", isActive: true },
    // ... more states
  ]
}
```

#### 2. Soil Types
```javascript
{
  type: "soilType",
  values: [
    { code: "RED", name: "Red Soil", isActive: true },
    { code: "BLACK", name: "Black Soil", isActive: true },
    { code: "LOAMY", name: "Loamy Soil", isActive: true },
    { code: "SANDY", name: "Sandy Soil", isActive: true },
    { code: "CLAY", name: "Clay Soil", isActive: true },
    { code: "ALLUVIAL", name: "Alluvial Soil", isActive: true }
  ]
}
```

#### 3. Crop Options (Base List)
```javascript
{
  type: "cropOption",
  values: [
    { code: "RICE", name: "Rice", category: "Cereal", isActive: true },
    { code: "WHEAT", name: "Wheat", category: "Cereal", isActive: true },
    { code: "COTTON", name: "Cotton", category: "Fiber", isActive: true },
    // ... more crops
  ]
}
```

#### 4. Water Sources
```javascript
{
  type: "waterSource",
  values: [
    { code: "BOREWELL", name: "Borewell", isActive: true },
    { code: "CANAL", name: "Canal", isActive: true },
    { code: "OPEN_WELL", name: "Open Well", isActive: true },
    { code: "RIVER", name: "River", isActive: true },
    { code: "POND", name: "Pond", isActive: true }
  ]
}
```

#### 5. Irrigation Methods
```javascript
{
  type: "irrigationMethod",
  values: [
    { code: "FLOOD", name: "Flood", isActive: true },
    { code: "DRIP", name: "Drip", isActive: true },
    { code: "SPRINKLER", name: "Sprinkler", isActive: true },
    { code: "FURROW", name: "Furrow", isActive: true }
  ]
}
```

#### 6. Farming Practices
```javascript
{
  type: "farmingPractice",
  values: [
    { code: "ORGANIC", name: "Organic", isActive: true },
    { code: "CONVENTIONAL", name: "Conventional", isActive: true },
    { code: "INTEGRATED", name: "Integrated", isActive: true }
  ]
}
```

#### 7. Major Problems
```javascript
{
  type: "problem",
  values: [
    { code: "PEST", name: "Pest Attack", isActive: true },
    { code: "DISEASE", name: "Disease", isActive: true },
    { code: "WATER_SCARCITY", name: "Water Scarcity", isActive: true },
    { code: "EXCESS_WATER", name: "Excess Water", isActive: true },
    { code: "NUTRITION", name: "Nutrition Deficiency", isActive: true },
    { code: "PRICE", name: "Low Market Price", isActive: true },
    { code: "LABOR", name: "Labor Shortage", isActive: true }
  ]
}
```

---

## Workflow Diagrams

### 1. Farmer Registration Flow
```
User opens App → Registration Page
  ↓
Enter: Name, Mobile, Email, Password
  ↓
Click "Register" → Backend sends OTP via SMS
  ↓
Enter 6-digit OTP
  ↓
Backend verifies OTP
  ↓
Success → User logged in with JWT token
  ↓
Redirect to Welcome Screen → Option to Complete KYC or Skip
```

### 2. KYC Submission Flow
```
Farmer Dashboard → Click "Complete KYC"
  ↓
Step 1: Enter Identity Details → Next
  ↓
Step 2: Enter Contact Details → Next
  ↓
Step 3: Enter Address & Location → Next
  ↓
Step 4: Add Farm Plot Details
  ├─→ Add Plot Info (ownership, area, soil, water source)
  ├─→ Select Multiple Crops (checkboxes)
  ├─→ Enter crop details (variety, season, area, problems)
  ├─→ Click "Add Crops" → Crops added to plot
  └─→ Click "Save Plot" → Plot saved
  ↓
(Optional) Add More Plots → Repeat Step 4
  ↓
Step 5: Review All Details
  ↓
Submit KYC → Backend saves with status "submitted"
  ↓
Success → Waiting for Admin Verification
```

### 3. Admin KYC Verification Flow
```
Admin Login → Admin Dashboard
  ↓
View "Pending KYC Applications" (count badge)
  ↓
Click on Farmer → View Full KYC Details
  ├─→ Identity
  ├─→ Contact
  ├─→ Address
  └─→ Farm Plots (with crops)
  ↓
Review Details
  ├─→ Verify → Status = "verified" → Farmer notified
  └─→ Reject → Enter reason → Status = "rejected" → Farmer notified
```

### 4. Device Assignment Flow (Admin)
```
Admin Dashboard → Device Management
  ↓
View "Unassigned Devices" or "Add New Device"
  ↓
Click "Assign Device"
  ↓
Select Farmer (from verified KYC farmers)
  ↓
Select Plot from Farmer's KYC plots (or add new plot)
  ↓
Confirm Assignment
  ↓
Backend:
  - Updates device.assignedTo = farmerId
  - Updates device.plotInfo = selected plot
  - Creates notification for farmer
  ↓
Farmer receives notification → Device appears in "My Devices"
```

### 5. Device Setup Flow (Farmer)
```
Farmer Dashboard → Click "Setup New Device"
  ↓
Tutorial Screen (Video + Steps)
  ↓
Click "Start Device Setup"
  ↓
QR Code Scanner → Scan device QR code
  ↓
Device detected → deviceId, deviceName auto-filled
  ↓
Select Plot Dropdown:
  ├─→ Option 1: Select from KYC plots (auto-fills all details)
  └─→ Option 2: Add New Plot (manual entry)
  ↓
Review Plot Details (read-only if KYC plot selected)
  ↓
Click "Register Device"
  ↓
Backend:
  - Verifies device is assigned to this farmer
  - Associates device with selected plot
  - Activates device
  ↓
Success Screen → Device Card displayed
  ↓
Options:
  ├─→ View Device Data
  └─→ Add Another Device
```

### 6. MQTT Data Flow
```
IoT Device (ESP32) → Collects sensor data
  ↓
Publishes to MQTT topic: farmhub/devices/{deviceId}/data
  ↓
MQTT Broker receives data
  ↓
Backend MQTT Client subscribes to topic
  ↓
Backend receives data:
  ├─→ Parse JSON payload
  ├─→ Validate deviceId
  ├─→ Find assigned farmer
  ├─→ Save to DeviceData collection
  ├─→ Update device.lastSeen
  ├─→ Check sensor thresholds
  └─→ Create alerts if thresholds crossed
  ↓
Real-time update via Socket.IO to connected farmer's browser
  ↓
Farmer sees live data on Device Dashboard
```

### 7. Crop Analysis Flow (Farmer)
```
Farmer Dashboard → Select Device
  ↓
View Device Data Page
  ├─→ Latest Readings (Real-time)
  ├─→ Historical Charts (7 days, 30 days, 90 days)
  ├─→ Crop Health Indicators
  └─→ Recommendations
  ↓
Backend analyzes sensor data:
  ├─→ Soil Moisture → Irrigation recommendation
  ├─→ Soil NPK → Fertilizer recommendation
  ├─→ Temperature + Humidity → Pest/disease risk
  └─→ Generate alerts if needed
  ↓
Display recommendations to farmer
```

### 8. Subscription Management Flow
```
Admin Dashboard → Subscription Management
  ↓
Select Farmer → View Current Subscription
  ↓
Options:
  ├─→ Create New Subscription
  │     ├─→ Select Plan (Basic/Standard/Premium)
  │     ├─→ Set Duration (Start Date, End Date)
  │     └─→ Confirm → Subscription created
  │
  ├─→ Extend Subscription
  │     ├─→ Enter days to extend
  │     └─→ Confirm → End date updated
  │
  └─→ Suspend/Activate Subscription
        └─→ Update status → Farmer access modified
  ↓
Farmer notified via SMS/Email
```

---

## Environment Variables (.env)

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/farmhub

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d

# MQTT
MQTT_BROKER_URL=mqtt://mqtt.broker.com:1883
MQTT_USERNAME=farmhub_client
MQTT_PASSWORD=mqtt_password
MQTT_CLIENT_ID=farmhub-backend

# SMS Service (for OTP)
SMS_API_KEY=your_sms_api_key
SMS_SENDER_ID=FARMHUB

# Email Service
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=noreply@farmhub.com
EMAIL_PASSWORD=email_password

# File Upload
MAX_FILE_SIZE=5242880 # 5MB
UPLOAD_PATH=./uploads

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Admin Credentials (First-time setup)
ADMIN_EMAIL=admin@farmhub.com
ADMIN_PASSWORD=Admin@12345
```

---

## Project Structure

```
farmhub-backend/
│
├── src/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   ├── mqtt.js            # MQTT client setup
│   │   └── socketio.js        # Socket.IO setup
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── KYCDetails.js
│   │   ├── Device.js
│   │   ├── DeviceData.js
│   │   ├── Subscription.js
│   │   ├── CropLibrary.js
│   │   ├── MasterData.js
│   │   └── Alert.js
│   │
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication
│   │   ├── authorize.js       # Role-based authorization
│   │   ├── validate.js        # Request validation
│   │   └── errorHandler.js    # Global error handler
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── kycController.js
│   │   ├── deviceController.js
│   │   ├── profileController.js
│   │   ├── cropController.js
│   │   ├── alertController.js
│   │   └── admin/
│   │       ├── userController.js
│   │       ├── kycController.js
│   │       ├── deviceController.js
│   │       ├── subscriptionController.js
│   │       ├── cropLibraryController.js
│   │       └── analyticsController.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── kycRoutes.js
│   │   ├── deviceRoutes.js
│   │   ├── profileRoutes.js
│   │   ├── cropRoutes.js
│   │   ├── alertRoutes.js
│   │   └── admin/
│   │       ├── userRoutes.js
│   │       ├── kycRoutes.js
│   │       ├── deviceRoutes.js
│   │       ├── subscriptionRoutes.js
│   │       ├── cropLibraryRoutes.js
│   │       └── analyticsRoutes.js
│   │
│   ├── services/
│   │   ├── smsService.js      # OTP sending
│   │   ├── emailService.js    # Email notifications
│   │   ├── mqttService.js     # MQTT message handling
│   │   ├── alertService.js    # Alert creation logic
│   │   └── analyticsService.js # Analytics calculations
│   │
│   ├── utils/
│   │   ├── generateOTP.js
│   │   ├── generateToken.js
│   │   ├── hashPassword.js
│   │   └── validators.js
│   │
│   └── app.js                 # Express app setup
│
├── uploads/                   # File uploads (KYC documents)
├── .env                       # Environment variables
├── .gitignore
├── package.json
└── server.js                  # Entry point
```

---

## Implementation Steps

### Phase 1: Setup & Authentication (Week 1)
1. Initialize Node.js project with dependencies
2. Setup MongoDB connection
3. Create User model
4. Implement authentication APIs:
   - Registration with OTP
   - Login (password + OTP)
   - Forgot password
   - JWT middleware
5. Create admin user seeder

### Phase 2: KYC Module (Week 2)
1. Create KYCDetails model
2. Implement KYC submission API
3. Implement admin KYC verification APIs
4. Add file upload for KYC documents

### Phase 3: Device Management (Week 3)
1. Create Device and DeviceData models
2. Setup MQTT client
3. Implement device assignment (admin)
4. Implement device registration (farmer)
5. Implement device data storage from MQTT

### Phase 4: Subscription & Master Data (Week 4)
1. Create Subscription model
2. Implement subscription management APIs (admin)
3. Create MasterData model
4. Implement master data CRUD (admin)
5. Seed initial master data

### Phase 5: Crop Library (Week 5)
1. Create CropLibrary model
2. Implement crop CRUD APIs (admin)
3. Implement crop browsing APIs (farmer)
4. Seed crop library data

### Phase 6: Alerts & Analytics (Week 6)
1. Create Alert model
2. Implement threshold checking logic
3. Implement alert creation from MQTT data
4. Implement admin analytics dashboard APIs
5. Add Socket.IO for real-time updates

### Phase 7: Testing & Optimization (Week 7)
1. API testing with Postman/Jest
2. MQTT testing with simulated devices
3. Performance optimization
4. Security audit
5. Documentation completion

---

## Security Considerations

1. **Password Security**
   - Hash passwords with bcrypt (10+ rounds)
   - Enforce strong password policy
   - Implement password reset with OTP

2. **JWT Security**
   - Use strong secret key
   - Set appropriate expiry (7 days)
   - Implement token refresh mechanism
   - Blacklist on logout

3. **API Security**
   - Input validation on all endpoints
   - Rate limiting on auth endpoints
   - CORS configuration
   - Helmet.js for security headers

4. **MQTT Security**
   - Use TLS/SSL for MQTT connection
   - Authenticate MQTT client
   - Validate device credentials

5. **Data Security**
   - Encrypt sensitive data in database
   - Secure file upload validation
   - Sanitize all user inputs

6. **Role-Based Access Control**
   - Strict role checking on admin routes
   - User can only access own data
   - Admin audit logs

---

## Next Steps for Development

1. **Setup Development Environment**
   - Install Node.js, MongoDB, MQTT broker
   - Create GitHub repository
   - Setup project structure

2. **Start with Authentication**
   - This is the foundation for all other modules
   - Test thoroughly before moving forward

3. **Incremental Development**
   - Build one module at a time
   - Test each module before proceeding
   - Use Postman for API testing

4. **Frontend Integration**
   - Create API documentation (Swagger)
   - Share API endpoints with frontend team
   - Setup CORS for frontend URL

5. **Deployment Preparation**
   - Setup staging environment
   - Configure production database
   - Setup MQTT broker (AWS IoT Core / CloudMQTT)
   - Deploy backend (Heroku / AWS / DigitalOcean)

---

## Questions to Address Before Starting

1. **SMS Provider**: Which SMS service will you use for OTP? (Twilio, MSG91, etc.)
2. **MQTT Broker**: Self-hosted or cloud (AWS IoT Core, CloudMQTT)?
3. **File Storage**: Local storage or cloud (AWS S3, Cloudinary)?
4. **Email Service**: Gmail SMTP, SendGrid, or other?
5. **Database**: MongoDB Atlas (cloud) or self-hosted?
6. **Deployment**: Which platform (AWS, Heroku, DigitalOcean)?

---

## Conclusion

This document provides a complete blueprint for developing the FarmHub backend. Follow the phases sequentially, test each module thoroughly, and maintain clean, documented code.

**Ready to start? Begin with Phase 1: Setup & Authentication!**
