# FarmHub - Project Overview

## 🌾 Executive Summary

FarmHub is an integrated IoT-based smart farming platform designed to empower farmers with real-time agricultural data, expert knowledge, and digital farm management tools. The platform bridges the gap between traditional farming practices and modern technology, enabling data-driven agricultural decisions.

---

## 🎯 Vision & Mission

### Vision
To transform agriculture through accessible IoT technology, making smart farming available to every farmer regardless of their technical expertise.

### Mission
- Provide affordable IoT sensors for soil and weather monitoring
- Deliver actionable insights through real-time data analysis
- Democratize agricultural knowledge through a comprehensive crop library
- Simplify farm management with digital KYC and plot tracking
- Enable proactive farming through predictive alerts and recommendations

---

## 🌟 Key Features

### For Farmers

#### 1. **Real-Time Monitoring**
```
┌─────────────────────────────────────┐
│  IoT Device (ESP32 + Sensors)      │
│  ├─ Soil Moisture                  │
│  ├─ Soil Temperature                │
│  ├─ Soil NPK (N, P, K)             │
│  ├─ Ambient Temperature             │
│  ├─ Humidity                        │
│  └─ Rainfall                        │
└─────────────────────────────────────┘
           ↓ MQTT
┌─────────────────────────────────────┐
│  FarmHub Dashboard                  │
│  ├─ Live Data Display               │
│  ├─ Historical Charts               │
│  ├─ Alerts & Notifications          │
│  └─ Recommendations                 │
└─────────────────────────────────────┘
```

#### 2. **Digital KYC & Farm Management**
- Multi-step KYC form with farmer identity, contact, address, and farm details
- Multiple plot management with crop tracking
- Detailed crop information (variety, season, area, practices)
- Plot-wise device assignment

#### 3. **Crop Knowledge Library**
- 100+ crops with detailed information
- Cultivation best practices
- Pest and disease management
- Seasonal calendars
- Expert recommendations

#### 4. **Smart Alerts**
- Soil moisture alerts (irrigation needed)
- Temperature warnings (frost/heat stress)
- Pest/disease risk predictions
- Subscription expiry reminders
- Device offline notifications

#### 5. **Profile Management**
- View all devices and subscriptions
- KYC status tracking
- Multi-plot overview
- Crop-wise analytics

### For Administrators

#### 1. **User Management**
- View all registered farmers
- KYC verification workflow
- User activation/deactivation
- Profile management

#### 2. **Device Management**
- Device inventory tracking
- Device assignment to farmers
- Plot selection for devices
- Device health monitoring

#### 3. **Subscription Management**
- Create subscription plans (Basic, Standard, Premium)
- Assign/extend subscriptions
- Payment tracking
- Renewal management

#### 4. **Content Management**
- Crop library creation/editing
- Master data management (states, soil types, etc.)
- Pest/disease database updates

#### 5. **Analytics Dashboard**
```
┌─────────────────────────────────────────────┐
│          Admin Analytics Dashboard          │
├─────────────────────────────────────────────┤
│  Total Farmers: 1,250                       │
│  Active Devices: 2,340                      │
│  Pending KYC: 45                            │
│  Active Subscriptions: 987                  │
├─────────────────────────────────────────────┤
│  📊 Revenue Chart                           │
│  📈 User Growth Graph                       │
│  🗺️  Geographic Distribution Map            │
│  🌾 Popular Crops Analysis                  │
└─────────────────────────────────────────────┘
```

---

## 💡 Use Cases

### Use Case 1: New Farmer Onboarding
```
1. Farmer downloads FarmHub app
2. Registers with mobile number + OTP
3. Completes 5-step KYC form
   ├─ Personal details
   ├─ Contact information
   ├─ Address and location
   ├─ Farm plots with crops
   └─ Review and submit
4. Admin verifies KYC
5. Admin assigns device + subscription
6. Farmer sets up device on plot
7. Starts monitoring in real-time
```

### Use Case 2: Device Setup
```
1. Farmer receives device from dealer/admin
2. Opens device setup wizard in app
3. Watches tutorial video
4. Scans device QR code
5. Selects plot from KYC (or adds new)
6. Device auto-registered
7. Data starts flowing immediately
```

### Use Case 3: Crop Decision Making
```
Scenario: Farmer wants to grow tomatoes

1. Opens Crop Library
2. Searches for "Tomato"
3. Views detailed information:
   ├─ Climate requirements
   ├─ Soil preferences
   ├─ Sowing methods
   ├─ Irrigation schedule
   ├─ Common pests (Early Blight, Aphids)
   ├─ Disease control (Bacterial Wilt)
   └─ Harvesting guidelines
4. Makes informed decision
5. Uses device data to optimize care
```

### Use Case 4: Irrigation Alert
```
Morning: Soil moisture drops below 35%
  ↓
System creates alert
  ↓
Farmer receives notification:
  "⚠️ Low Soil Moisture Alert
   Plot: North Field A
   Current: 32%
   Recommendation: Irrigate 1-2 hours"
  ↓
Farmer irrigates the field
  ↓
System tracks moisture increase
  ↓
Alert auto-resolves when moisture > 40%
```

---

## 🏗️ System Components

### 1. Frontend (React App)
```
farmhub-react/
├── Login & Registration
├── KYC Forms (5 steps)
├── Device Setup Wizard
├── Dashboard (Device Data)
├── Crop Analysis
├── Crop Library
├── Profile Management
└── Admin Panel
```

### 2. Backend (Node.js)
```
farmhub-backend/
├── Authentication (JWT)
├── User Management
├── KYC APIs
├── Device APIs
├── MQTT Handler
├── Subscription Management
├── Crop Library APIs
└── Admin APIs
```

### 3. Database (MongoDB)
```
Collections:
├── users
├── kycDetails
├── devices
├── deviceData (MQTT)
├── subscriptions
├── cropLibrary
├── masterData
└── alerts
```

### 4. IoT Layer (MQTT)
```
MQTT Broker
  ↓
Topics:
├── farmhub/devices/{deviceId}/data
├── farmhub/devices/{deviceId}/status
└── farmhub/devices/{deviceId}/commands
```

---

## 📊 Technology Stack

### Frontend
- **Framework**: React 18.3
- **Language**: TypeScript
- **Routing**: React Router v6
- **Styling**: Bootstrap 5
- **State**: React Hooks (useState, useEffect)
- **HTTP**: Fetch API / Axios

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT (jsonwebtoken)
- **MQTT**: mqtt.js
- **Validation**: express-validator

### IoT Hardware
- **Microcontroller**: ESP32
- **Sensors**:
  - Soil Moisture (Capacitive)
  - NPK Sensor
  - DHT22 (Temperature + Humidity)
  - Rain Gauge
  - BH1750 (Light)

---

## 👥 User Personas

### Persona 1: Ramesh (Small Farmer)
- **Age**: 45
- **Location**: Rural Karnataka
- **Farm Size**: 5 acres
- **Crops**: Rice, Wheat
- **Tech Literacy**: Low (uses WhatsApp)
- **Pain Points**:
  - Unpredictable irrigation timing
  - Pest attacks causing crop loss
  - Lack of expert guidance
- **FarmHub Benefits**:
  - Simple device setup with QR code
  - Real-time alerts in local language
  - Crop library for pest control
  - Field officer can help with KYC

### Persona 2: Priya (Progressive Farmer)
- **Age**: 32
- **Location**: Semi-urban Maharashtra
- **Farm Size**: 15 acres
- **Crops**: Cotton, Sugarcane, Vegetables
- **Tech Literacy**: High
- **Pain Points**:
  - Managing multiple plots
  - Optimal fertilizer application
  - Labor scheduling
- **FarmHub Benefits**:
  - Multi-plot management
  - NPK data for precise fertilization
  - Historical data for planning
  - Device data export for records

### Persona 3: Admin (Platform Manager)
- **Name**: Suresh
- **Role**: FarmHub Operations Manager
- **Responsibilities**:
  - Verify farmer KYC
  - Assign devices to farmers
  - Manage subscriptions
  - Update crop library
- **Tools Needed**:
  - KYC verification dashboard
  - Device inventory management
  - Analytics and reports
  - Content management system

---

## 📈 Business Model

### Revenue Streams

1. **Device Sales** (Primary)
   - Hardware: ESP32 + Sensors
   - One-time cost: ₹5,000 - ₹8,000

2. **Subscription Plans**
   ```
   Basic Plan (₹199/month)
   ├─ 1 Device
   ├─ Real-time data
   ├─ 30-day history
   └─ Email/SMS alerts

   Standard Plan (₹399/month)
   ├─ Up to 3 Devices
   ├─ Real-time data
   ├─ 1-year history
   ├─ Expert recommendations
   └─ Priority support

   Premium Plan (₹699/month)
   ├─ Unlimited Devices
   ├─ Real-time data
   ├─ Unlimited history
   ├─ AI-powered insights
   ├─ Agronomist consultation
   └─ Dedicated support
   ```

3. **Value-Added Services**
   - Soil testing
   - Crop advisory
   - Insurance partnerships
   - Market linkage

---

## 🎯 Success Metrics

### User Metrics
- Total registered farmers
- Active devices
- Daily active users (DAU)
- Retention rate (monthly)

### Engagement Metrics
- Average session duration
- Device data views per day
- Crop library visits
- Alert response rate

### Business Metrics
- Monthly recurring revenue (MRR)
- Customer acquisition cost (CAC)
- Lifetime value (LTV)
- Churn rate

### Impact Metrics
- Average yield improvement
- Water savings (%)
- Pest attack reduction
- Farmer satisfaction score

---

## 🚀 Roadmap

### Phase 1: MVP (Current)
- ✅ User registration and KYC
- ✅ Device setup and monitoring
- ✅ Basic crop library
- ✅ Admin panel for user management

### Phase 2: Enhanced Features (Q1 2026)
- [ ] AI-powered crop recommendations
- [ ] Weather forecast integration
- [ ] Mobile app (Android/iOS)
- [ ] Multi-language support (10+ languages)

### Phase 3: Advanced Analytics (Q2 2026)
- [ ] Predictive yield estimation
- [ ] Pest outbreak prediction
- [ ] Market price integration
- [ ] Drone imagery integration

### Phase 4: Ecosystem Expansion (Q3-Q4 2026)
- [ ] Input suppliers marketplace
- [ ] Crop insurance integration
- [ ] Farm-to-market linkage
- [ ] Community features (farmer forums)

---

## 🔒 Security & Privacy

### Data Security
- JWT-based authentication
- Password hashing (bcrypt)
- HTTPS/TLS encryption
- MongoDB encryption at rest

### Privacy
- Farmer data anonymization in analytics
- GDPR-compliant data handling
- Opt-in for data sharing
- Right to data deletion

### IoT Security
- Device authentication
- MQTT over TLS
- Secure OTA updates
- Device access control

---

## 🌍 Target Markets

### Primary Market
- **India**: Karnataka, Maharashtra, Tamil Nadu, Punjab
- **Focus**: Small to medium farmers (2-20 acres)
- **Crops**: Rice, Wheat, Cotton, Sugarcane, Vegetables

### Secondary Markets
- **Southeast Asia**: Thailand, Vietnam, Indonesia
- **Africa**: Kenya, Nigeria, Ethiopia
- **Latin America**: Brazil, Mexico

---

## 💰 Competitive Advantage

1. **Affordable Hardware**: ₹5K vs ₹15K+ competitors
2. **Simple Setup**: QR code + plot selection (5 min)
3. **Local Language**: Support for regional languages
4. **Comprehensive Knowledge**: 100+ crops with pest/disease info
5. **Offline Support**: Field officers for assisted onboarding
6. **Integrated Ecosystem**: KYC → Device → Data → Advisory

---

## 📞 Support & Training

### For Farmers
- In-app tutorials
- Video guides (YouTube)
- WhatsApp support group
- Toll-free helpline
- Field officer visits

### For Admins
- Admin dashboard training
- User management guide
- Device assignment process
- Content management tutorials

---

## 📚 References

- Agricultural best practices: ICAR, FAO
- IoT protocols: MQTT specification
- Crop data: State Agricultural Universities
- Weather data: IMD (India Meteorological Department)

---

**Document Version**: 1.0
**Last Updated**: December 2025
**Author**: FarmHub Product Team
