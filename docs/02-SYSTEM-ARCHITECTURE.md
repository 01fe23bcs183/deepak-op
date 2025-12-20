# System Architecture

## 🏛️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FarmHub Ecosystem                            │
└─────────────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐         ┌──────────────────┐
│   Farmer Web     │         │   Admin Web      │         │   IoT Devices    │
│   Application    │         │   Dashboard      │         │   (ESP32 +       │
│   (React)        │         │   (React)        │         │    Sensors)      │
└────────┬─────────┘         └────────┬─────────┘         └────────┬─────────┘
         │                            │                            │
         │ HTTPS/REST                 │ HTTPS/REST                 │ MQTT
         │                            │                            │
         └────────────────┬───────────┴────────────────────────────┘
                          │
                   ┌──────▼──────┐
                   │   API       │
                   │   Gateway   │
                   │   (Express) │
                   └──────┬──────┘
                          │
         ┌────────────────┼────────────────┐
         │                │                │
    ┌────▼────┐     ┌────▼────┐     ┌────▼────┐
    │  Auth   │     │  API    │     │  MQTT   │
    │ Service │     │ Service │     │ Handler │
    └────┬────┘     └────┬────┘     └────┬────┘
         │                │                │
         └────────────────┼────────────────┘
                          │
                   ┌──────▼──────┐
                   │   MongoDB   │
                   │   Database  │
                   └─────────────┘
```

---

## 🧩 Component Architecture

### 1. Frontend Architecture

```
farmhub-react/
│
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── common/
│   │   │   ├── Header
│   │   │   ├── Footer
│   │   │   ├── SearchBar
│   │   │   └── Offcanvas
│   │   ├── homes/           # Homepage variants
│   │   ├── about/
│   │   ├── service/
│   │   ├── gallery/
│   │   ├── blog/
│   │   └── ...
│   │
│   ├── pages/               # Full page components
│   │   ├── Login.tsx
│   │   ├── FarmerRegistration.tsx
│   │   ├── KYCUpdate.tsx
│   │   ├── DeviceSetup.tsx
│   │   ├── DeviceData.tsx
│   │   ├── CropAnalysis.tsx
│   │   ├── FarmerProfile.tsx
│   │   ├── CropsLibrary.tsx
│   │   └── CropInformation.tsx
│   │
│   ├── layouts/             # Layout components
│   │   ├── headers/
│   │   │   └── HeaderTwo.tsx
│   │   ├── footers/
│   │   │   └── FooterOne.tsx
│   │   └── Wrapper.tsx
│   │
│   ├── data/                # Static data
│   │   └── menu_data.ts
│   │
│   ├── hooks/               # Custom React hooks
│   │   └── use-sticky.ts
│   │
│   ├── App.tsx              # Main app component
│   └── main.tsx             # Entry point
│
└── public/
    └── assets/              # Images, fonts, etc.
```

### 2. Backend Architecture

```
farmhub-backend/
│
├── src/
│   ├── config/
│   │   ├── db.js            # MongoDB connection
│   │   ├── mqtt.js          # MQTT client setup
│   │   └── socketio.js      # WebSocket for real-time
│   │
│   ├── models/              # Mongoose schemas
│   │   ├── User.js
│   │   ├── KYCDetails.js
│   │   ├── Device.js
│   │   ├── DeviceData.js
│   │   ├── Subscription.js
│   │   ├── CropLibrary.js
│   │   ├── MasterData.js
│   │   └── Alert.js
│   │
│   ├── controllers/         # Business logic
│   │   ├── authController.js
│   │   ├── kycController.js
│   │   ├── deviceController.js
│   │   ├── profileController.js
│   │   ├── cropController.js
│   │   └── admin/
│   │       ├── userController.js
│   │       ├── deviceController.js
│   │       └── analyticsController.js
│   │
│   ├── routes/              # API routes
│   │   ├── authRoutes.js
│   │   ├── kycRoutes.js
│   │   ├── deviceRoutes.js
│   │   └── admin/
│   │       └── ...
│   │
│   ├── middleware/
│   │   ├── auth.js          # JWT verification
│   │   ├── authorize.js     # Role-based access
│   │   └── validate.js      # Request validation
│   │
│   ├── services/
│   │   ├── smsService.js    # OTP sending
│   │   ├── mqttService.js   # MQTT handling
│   │   └── alertService.js  # Alert creation
│   │
│   └── app.js               # Express app
│
└── server.js                # Server entry point
```

---

## 🔄 Data Flow Diagrams

### User Registration Flow

```
┌─────────┐
│ Farmer  │
└────┬────┘
     │
     │ 1. Enter: Name, Mobile, Email, Password
     ▼
┌─────────────────┐
│  Frontend Form  │
└────┬────────────┘
     │
     │ 2. POST /api/auth/register
     ▼
┌─────────────────┐
│  Auth API       │
│  - Validate     │
│  - Hash pwd     │
│  - Generate OTP │
└────┬────────────┘
     │
     │ 3. Save temp user + Send SMS
     ▼
┌─────────────────┐
│  SMS Service    │
│  - Send OTP     │
└────┬────────────┘
     │
     │ 4. OTP sent
     ▼
┌─────────────────┐
│  Farmer         │
│  - Enter OTP    │
└────┬────────────┘
     │
     │ 5. POST /api/auth/verify-otp
     ▼
┌─────────────────┐
│  Auth API       │
│  - Verify OTP   │
│  - Create user  │
│  - Generate JWT │
└────┬────────────┘
     │
     │ 6. Return JWT token
     ▼
┌─────────────────┐
│  Frontend       │
│  - Store token  │
│  - Redirect to  │
│    welcome      │
└─────────────────┘
```

### Device Data Flow (MQTT)

```
┌──────────────┐
│  IoT Device  │
│  (ESP32)     │
└──────┬───────┘
       │
       │ 1. Read sensors every 5 minutes
       │    - Soil moisture: 45%
       │    - Temperature: 28°C
       │    - NPK: N=120, P=80, K=100
       ▼
┌──────────────┐
│  MQTT Publish│
│  Topic:      │
│  farmhub/    │
│  devices/    │
│  DEV-001/    │
│  data        │
└──────┬───────┘
       │
       │ 2. JSON Payload
       ▼
┌──────────────┐
│  MQTT Broker │
│  (Port 1883) │
└──────┬───────┘
       │
       │ 3. Forward to subscribers
       ▼
┌──────────────┐
│  Backend     │
│  MQTT Client │
│  (Subscribed)│
└──────┬───────┘
       │
       │ 4. Parse and process
       ├──────────────────────────┐
       │                          │
       │ 5. Save to DB            │ 6. Check thresholds
       ▼                          ▼
┌──────────────┐          ┌──────────────┐
│  DeviceData  │          │  If moisture │
│  Collection  │          │  < 35%:      │
│  (MongoDB)   │          │  Create Alert│
└──────────────┘          └──────┬───────┘
                                 │
                                 │ 7. Emit via Socket.IO
                                 ▼
                          ┌──────────────┐
                          │  Farmer's    │
                          │  Browser     │
                          │  (Real-time  │
                          │   update)    │
                          └──────────────┘
```

### KYC Verification Workflow

```
┌─────────┐
│ Farmer  │
└────┬────┘
     │
     │ 1. Fill 5-step KYC form
     │    ├─ Step 1: Identity
     │    ├─ Step 2: Contact
     │    ├─ Step 3: Address
     │    ├─ Step 4: Farm plots + crops
     │    └─ Step 5: Review
     ▼
┌─────────────────┐
│  POST /api/kyc/ │
│  submit         │
└────┬────────────┘
     │
     │ 2. Save with status: "submitted"
     ▼
┌─────────────────┐
│  KYCDetails     │
│  Collection     │
└────┬────────────┘
     │
     │ 3. Notification to admin
     ▼
┌─────────────────┐
│  Admin          │
│  Dashboard      │
│  - View pending │
│    KYC badge    │
└────┬────────────┘
     │
     │ 4. Click to review
     ▼
┌─────────────────┐
│  Admin reviews  │
│  all details    │
│  (identity,     │
│   contact,      │
│   plots, crops) │
└────┬────────────┘
     │
     ├──────────────┬──────────────┐
     │              │              │
     │ VERIFY       │ REJECT       │
     ▼              ▼              │
┌──────────┐  ┌──────────┐       │
│  Status= │  │  Status= │       │
│ verified │  │ rejected │       │
└────┬─────┘  └────┬─────┘       │
     │              │              │
     └──────────────┴──────────────┘
                    │
                    │ 5. Update user.kycStatus
                    ▼
             ┌──────────────┐
             │  Farmer gets │
             │  notification│
             │  via SMS/    │
             │  Email       │
             └──────────────┘
```

---

## 🗄️ Database Architecture

### Entity Relationship Diagram (ERD)

```
┌──────────────┐
│    Users     │
├──────────────┤
│ _id (PK)     │
│ farmerId     │◄────────┐
│ role         │         │
│ fullName     │         │
│ mobileNumber │         │
│ email        │         │
│ password     │         │
│ kycStatus    │         │
└──────┬───────┘         │
       │                 │
       │ 1:1             │
       ▼                 │
┌──────────────┐         │
│  KYCDetails  │         │
├──────────────┤         │
│ _id (PK)     │         │
│ userId (FK)  │─────────┘
│ identity     │
│ contact      │
│ address      │
│ farmPlots[]  │
│   ├─ plotId  │
│   └─ crops[] │
└──────────────┘


┌──────────────┐
│   Devices    │
├──────────────┤
│ _id (PK)     │
│ deviceId     │
│ deviceName   │◄────────────┐
│ assignedTo   │─────────┐   │
│ plotInfo     │         │   │
│ isActive     │         │   │
└──────┬───────┘         │   │
       │                 │   │
       │ 1:N             │   │
       ▼                 │   │
┌──────────────┐         │   │
│  DeviceData  │         │   │
├──────────────┤         │   │
│ _id (PK)     │         │   │
│ deviceId(FK) │─────────┘   │
│ userId (FK)  │─────────────┘
│ sensorData   │
│   ├─ soilMoisture
│   ├─ temperature
│   └─ NPK
│ timestamp    │
└──────────────┘


┌──────────────┐
│ Subscription │
├──────────────┤
│ _id (PK)     │
│ userId (FK)  │──────┐
│ planType     │      │
│ startDate    │      │
│ endDate      │      │
│ status       │      │
└──────────────┘      │
                      │
                      │
┌──────────────┐      │
│  Alerts      │      │
├──────────────┤      │
│ _id (PK)     │      │
│ userId (FK)  │──────┘
│ deviceId     │
│ alertType    │
│ severity     │
│ message      │
│ isRead       │
└──────────────┘


┌──────────────┐
│ CropLibrary  │
├──────────────┤
│ _id (PK)     │
│ cropId       │
│ cropName     │
│ category     │
│ details{}    │
│   ├─ climate
│   ├─ soil
│   ├─ cultivation
│   ├─ pests[]
│   └─ diseases[]
└──────────────┘


┌──────────────┐
│  MasterData  │
├──────────────┤
│ _id (PK)     │
│ type         │
│ values[]     │
│   ├─ code
│   ├─ name
│   └─ isActive
└──────────────┘
```

---

## 🔌 API Architecture

### REST API Structure

```
/api
│
├── /auth                    # Authentication endpoints
│   ├── POST /register
│   ├── POST /verify-otp
│   ├── POST /login
│   ├── POST /login-otp
│   ├── POST /forgot-password
│   └── POST /reset-password
│
├── /kyc                     # KYC management
│   ├── POST /submit
│   ├── GET  /my-kyc
│   └── PUT  /update/:id
│
├── /devices                 # Device management
│   ├── GET  /my-devices
│   ├── POST /register
│   ├── GET  /:deviceId/data
│   └── GET  /:deviceId/latest
│
├── /profile                 # User profile
│   ├── GET  /me
│   └── PUT  /update
│
├── /crops                   # Crop library
│   ├── GET  /              # List all crops
│   └── GET  /:cropId       # Crop details
│
├── /alerts                  # Alerts & notifications
│   ├── GET  /my-alerts
│   └── PUT  /:alertId/read
│
└── /admin                   # Admin endpoints
    ├── /users
    │   ├── GET  /
    │   ├── GET  /:userId
    │   └── PUT  /:userId/activate
    │
    ├── /kyc
    │   ├── GET  /pending
    │   └── PUT  /:kycId/verify
    │
    ├── /devices
    │   ├── GET  /
    │   ├── POST /add
    │   ├── POST /:deviceId/assign
    │   └── DELETE /:deviceId/unassign
    │
    ├── /subscriptions
    │   ├── GET  /
    │   ├── POST /create
    │   └── PUT  /:subscriptionId/extend
    │
    ├── /crops
    │   ├── POST /create
    │   ├── PUT  /:cropId/update
    │   └── DELETE /:cropId
    │
    └── /analytics
        └── GET  /dashboard
```

---

## 🔐 Security Architecture

### Authentication Flow

```
┌─────────────┐
│  Client     │
└──────┬──────┘
       │
       │ 1. Login request (mobile + password)
       ▼
┌─────────────┐
│  API Server │
└──────┬──────┘
       │
       │ 2. Validate credentials
       ▼
┌─────────────┐
│  MongoDB    │
│  - Find user│
│  - Compare  │
│    password │
└──────┬──────┘
       │
       │ 3. If valid
       ▼
┌─────────────┐
│  Generate   │
│  JWT Token  │
│             │
│  Payload:   │
│  {          │
│   userId,   │
│   role,     │
│   exp       │
│  }          │
└──────┬──────┘
       │
       │ 4. Return token
       ▼
┌─────────────┐
│  Client     │
│  - Store in │
│    localStorage
│             │
│  - Include  │
│    in all   │
│    requests │
└──────┬──────┘
       │
       │ 5. Subsequent request
       │    Header: Authorization: Bearer <token>
       ▼
┌─────────────┐
│  API Server │
│  Middleware │
│  - Verify   │
│    token    │
│  - Extract  │
│    userId   │
│  - Attach   │
│    to req   │
└─────────────┘
```

### Role-Based Access Control

```
Request → API Endpoint
           │
           ├─ authenticate middleware
           │   ├─ Verify JWT token
           │   ├─ Extract user info
           │   └─ Attach req.user
           │
           ├─ authorize(['admin']) middleware
           │   ├─ Check user.role
           │   ├─ If role matches → Continue
           │   └─ Else → 403 Forbidden
           │
           └─ Controller
               └─ Process request
```

---

## 📡 MQTT Architecture

### Publish-Subscribe Pattern

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│  Device 1    │       │  Device 2    │       │  Device 3    │
│  DEV-001     │       │  DEV-002     │       │  DEV-003     │
└──────┬───────┘       └──────┬───────┘       └──────┬───────┘
       │                      │                      │
       │ Publish              │ Publish              │ Publish
       ├──────────────────────┼──────────────────────┤
       │                      │                      │
       └──────────────────────┼──────────────────────┘
                              ▼
                    ┌─────────────────┐
                    │   MQTT Broker   │
                    │   Port: 1883    │
                    └────────┬────────┘
                             │
                             │ Subscribe to all topics
                             ▼
                    ┌─────────────────┐
                    │  Backend MQTT   │
                    │  Client         │
                    │  (Node.js)      │
                    └────────┬────────┘
                             │
                ┌────────────┼────────────┐
                │            │            │
                ▼            ▼            ▼
         ┌──────────┐ ┌──────────┐ ┌──────────┐
         │ Process  │ │ Process  │ │ Process  │
         │ DEV-001  │ │ DEV-002  │ │ DEV-003  │
         │ data     │ │ data     │ │ data     │
         └──────────┘ └──────────┘ └──────────┘
```

### Topic Hierarchy

```
farmhub/
├── devices/
│   ├── DEV-001/
│   │   ├── data          # Sensor readings
│   │   ├── status        # Device health
│   │   └── commands      # Control commands
│   │
│   ├── DEV-002/
│   │   ├── data
│   │   ├── status
│   │   └── commands
│   │
│   └── ...
│
└── system/
    ├── alerts            # System-wide alerts
    └── maintenance       # Maintenance messages
```

---

## 🌐 Deployment Architecture

### Production Deployment

```
┌─────────────────────────────────────────────────────────────┐
│                         Internet                             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
                 ┌───────────────┐
                 │  Load Balancer│
                 │  (Nginx)      │
                 └───────┬───────┘
                         │
         ┌───────────────┼───────────────┐
         │                               │
         ▼                               ▼
┌─────────────────┐            ┌─────────────────┐
│  Frontend       │            │  Backend        │
│  (React)        │            │  (Node.js)      │
│  - Static files │            │  - API Server   │
│  - Nginx serve  │            │  - MQTT Client  │
│  - CDN          │            │  - WebSocket    │
└─────────────────┘            └────────┬────────┘
                                        │
                                        │
                        ┌───────────────┼───────────────┐
                        │               │               │
                        ▼               ▼               ▼
                ┌──────────┐    ┌──────────┐    ┌──────────┐
                │ MongoDB  │    │  MQTT    │    │  Redis   │
                │ Cluster  │    │  Broker  │    │  Cache   │
                │ (Atlas)  │    │ (CloudMQ)│    │          │
                └──────────┘    └──────────┘    └──────────┘
```

---

## 📦 Technology Stack Summary

### Frontend Stack
```
React 18.3
  ├─ TypeScript 5.x
  ├─ React Router v6
  ├─ Bootstrap 5
  ├─ Axios / Fetch
  └─ Socket.IO Client
```

### Backend Stack
```
Node.js 18+
  ├─ Express.js 4.x
  ├─ MongoDB 6.x (Mongoose)
  ├─ JWT (jsonwebtoken)
  ├─ MQTT.js
  ├─ Socket.IO
  ├─ bcryptjs
  └─ express-validator
```

### DevOps Stack
```
Development
  ├─ Git (Version Control)
  ├─ npm/yarn (Package Manager)
  └─ VS Code (IDE)

Deployment
  ├─ Docker (Containerization)
  ├─ Nginx (Reverse Proxy)
  ├─ PM2 (Process Manager)
  └─ GitHub Actions (CI/CD)

Monitoring
  ├─ Winston (Logging)
  ├─ Prometheus (Metrics)
  └─ Grafana (Dashboards)
```

---

## 🔧 Infrastructure Requirements

### Development Environment
- CPU: 4 cores
- RAM: 8 GB
- Storage: 20 GB SSD
- OS: Windows/macOS/Linux

### Production Environment
- **Web Server**: 2 vCPUs, 4 GB RAM
- **Database**: MongoDB Atlas M10 (2 GB RAM)
- **MQTT Broker**: CloudMQTT (shared instance)
- **CDN**: Cloudflare / AWS CloudFront
- **Storage**: AWS S3 (for images/documents)

---

**Document Version**: 1.0
**Last Updated**: December 2025
**Author**: FarmHub Architecture Team
