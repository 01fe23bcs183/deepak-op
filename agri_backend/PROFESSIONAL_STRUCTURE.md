# Agriculture IoT Platform - Professional Structure
## Based on Your Existing Pattern + IoT Requirements

```
agri_backend/
│
├── config/
│   ├── db.conf.js              # PostgreSQL configuration
│   ├── mqtt.conf.js            # MQTT broker configuration
│   ├── websocket.conf.js       # WebSocket server configuration
│   ├── app.conf.js             # Application settings
│   ├── app.keys.js             # API keys, secrets
│   ├── db.keys.js              # Database credentials
│   ├── redis.conf.js           # Redis cache configuration
│   └── init.js                 # Initialize all configs
│
├── database/
│   ├── Postgres.database.js    # PostgreSQL connection
│   ├── Redis.database.js       # Redis cache
│   ├── migrations/             # Database migrations
│   │   ├── 001_create_users.sql
│   │   ├── 002_create_farms.sql
│   │   ├── 003_create_devices.sql
│   │   ├── 004_create_sensor_data.sql
│   │   ├── 005_create_alerts.sql
│   │   └── 006_create_analytics.sql
│   ├── seeds/                  # Sample data
│   │   └── sample_data.sql
│   └── init.js                 # Initialize databases
│
├── routes/
│   ├── App.routes.js           # Main app routes
│   ├── Auth.routes.js          # Authentication routes
│   ├── User.routes.js          # User management
│   ├── Farm.routes.js          # Farm/field management
│   ├── Device.routes.js        # Device management
│   ├── Sensor.routes.js        # Sensor data endpoints
│   ├── Alert.routes.js         # Alerts endpoints
│   ├── Analytics.routes.js     # Analytics & reports
│   ├── Dashboard.routes.js     # Dashboard data
│   └── init.js                 # Initialize routes
│
├── controllers/
│   ├── App.controller.js       # General app logic
│   ├── Auth.controller.js      # Login, register, logout
│   ├── User.controller.js      # User CRUD
│   ├── Farm.controller.js      # Farm/field management
│   ├── Device.controller.js    # Device management
│   ├── Sensor.controller.js    # Sensor data handling
│   ├── Alert.controller.js     # Alert management
│   ├── Analytics.controller.js # Data analytics
│   └── Dashboard.controller.js # Dashboard aggregations
│
├── models/
│   ├── User.model.js           # User schema
│   ├── Farm.model.js           # Farm/field schema
│   ├── Device.model.js         # Device schema
│   ├── SensorData.model.js     # Sensor readings schema
│   ├── Alert.model.js          # Alerts schema
│   ├── Notification.model.js   # User notifications
│   └── Analytics.model.js      # Analytics/aggregations
│
├── services/
│   ├── MQTT.service.js         # MQTT pub/sub handling
│   ├── WebSocket.service.js    # Real-time WebSocket
│   ├── Device.service.js       # Device business logic
│   ├── Sensor.service.js       # Sensor processing
│   ├── Alert.service.js        # Alert generation
│   ├── Analytics.service.js    # Data analysis
│   ├── Notification.service.js # Email/SMS notifications
│   └── Cache.service.js        # Redis caching
│
├── middleware/
│   ├── App.middleware.js       # General middleware
│   ├── Auth.middleware.js      # JWT authentication
│   ├── ErrorHandler.middleware.js
│   ├── Validator.middleware.js # Input validation
│   ├── RateLimiter.middleware.js
│   ├── Logger.middleware.js    # Request logging
│   └── init.js
│
├── utils/
│   ├── Logger.util.js          # Winston logger
│   ├── Response.util.js        # Standardized responses
│   ├── DateTime.util.js        # Date/time helpers
│   ├── Validator.util.js       # Validation helpers
│   └── Constants.util.js       # App constants
│
├── helpers/
│   ├── App.helper.js           # General helpers
│   ├── Sensor.helper.js        # Sensor calculations
│   ├── Analytics.helper.js     # Analytics calculations
│   ├── MQTT.helper.js          # MQTT topic parsing
│   └── Export.helper.js        # Data export (CSV, Excel)
│
├── validators/
│   ├── Auth.validator.js       # Auth input validation
│   ├── Device.validator.js     # Device validation
│   ├── Sensor.validator.js     # Sensor data validation
│   └── User.validator.js       # User validation
│
├── jobs/
│   ├── DataAggregation.job.js  # Hourly data aggregation
│   ├── AlertCheck.job.js       # Check alert conditions
│   ├── DeviceHealth.job.js     # Monitor device status
│   └── init.js                 # Cron job scheduler
│
├── views/                       # EJS templates
│   ├── layouts/
│   │   └── main.ejs
│   ├── partials/
│   │   ├── header.ejs
│   │   └── footer.ejs
│   ├── dashboard/
│   │   ├── index.ejs           # Main dashboard
│   │   ├── devices.ejs         # Device list
│   │   ├── analytics.ejs       # Analytics page
│   │   └── alerts.ejs          # Alerts page
│   ├── auth/
│   │   ├── login.ejs
│   │   └── register.ejs
│   ├── documentation/
│   │   └── index.ejs
│   └── index.ejs
│
├── public/
│   ├── dist/                   # Compiled assets
│   ├── images/
│   │   ├── dashboard/
│   │   ├── devices/
│   │   └── auth/
│   ├── uploads/                # User uploads
│   └── sitemap.xml
│
├── src/                        # Frontend source
│   ├── javascript/
│   │   ├── dashboard.js
│   │   ├── realtime.js         # WebSocket client
│   │   └── charts.js           # Chart.js integration
│   ├── css/
│   │   ├── dashboard.css
│   │   └── responsive.css
│   └── scss/
│
├── samples/
│   ├── .env.sample
│   ├── db.conf.sample
│   ├── mqtt.conf.sample
│   ├── app.conf.sample
│   └── device-simulator.sample
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── logs/
│   ├── app.log
│   ├── error.log
│   ├── mqtt.log
│   └── access.log
│
├── docs/
│   ├── API.md                  # API documentation
│   ├── SETUP.md               # Setup guide
│   ├── MQTT.md                # MQTT integration guide
│   └── DEPLOYMENT.md          # Deployment guide
│
├── scripts/
│   ├── generate-structure.js
│   ├── db-migrate.js
│   ├── db-seed.js
│   └── cleanup.js
│
├── node_modules/
├── .env
├── .env.sample
├── .gitignore
├── server.js                   # Main entry point
├── package.json
└── README.md
```

## Key Differences for IoT Project:

### 1. **Multi-Tenancy Support**
```javascript
// models/User.model.js - Added roles
User → Admin, Farm Manager, Viewer

// models/Farm.model.js - User owns farms
Farm → belongs to User

// models/Device.model.js - Farm has devices
Device → belongs to Farm → belongs to User
```

### 2. **Real-time Data Flow**
```
IoT Device → MQTT → services/MQTT.service.js
                  ↓
           services/Sensor.service.js (Process)
                  ↓
           models/SensorData.model.js (Save)
                  ↓
           services/WebSocket.service.js (Broadcast)
                  ↓
           Dashboard (Real-time update)
```

### 3. **Analytics & History**
```javascript
// jobs/DataAggregation.job.js
- Hourly aggregations
- Daily summaries
- Weekly/Monthly reports

// controllers/Analytics.controller.js
- Historical trends
- Comparisons
- Predictions
```

### 4. **Alert System**
```javascript
// services/Alert.service.js
- Monitor sensor thresholds
- Generate alerts
- Send notifications (Email/SMS)

// controllers/Alert.controller.js
- Get user alerts
- Acknowledge alerts
- Configure alert rules
```

### 5. **Caching Strategy**
```javascript
// services/Cache.service.js
- Latest sensor readings (Redis)
- Device status (Redis)
- User sessions (Redis)
- Dashboard aggregations (Cache 5 min)
```

## Database Schema

### Users Table
```sql
users (
  id, email, password_hash, role,
  created_at, updated_at
)
```

### Farms Table
```sql
farms (
  id, user_id, name, location,
  area, created_at
)
```

### Devices Table
```sql
devices (
  id, farm_id, device_id, name,
  type, location, status, created_at
)
```

### Sensor Data Table
```sql
sensor_data (
  id, device_id, sensor_type, value,
  unit, timestamp, raw_data
)
-- TimescaleDB hypertable for optimization
```

### Alerts Table
```sql
alerts (
  id, user_id, device_id, severity,
  message, acknowledged, created_at
)
```

## API Endpoints Structure

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout
- GET  /api/auth/me

### Users
- GET    /api/users
- GET    /api/users/:id
- PUT    /api/users/:id
- DELETE /api/users/:id

### Farms
- GET    /api/farms
- POST   /api/farms
- GET    /api/farms/:id
- PUT    /api/farms/:id
- DELETE /api/farms/:id

### Devices
- GET    /api/devices
- POST   /api/devices
- GET    /api/devices/:id
- PUT    /api/devices/:id
- DELETE /api/devices/:id
- GET    /api/devices/:id/status

### Sensors
- GET    /api/sensors/latest
- GET    /api/sensors/history?deviceId=&hours=24
- GET    /api/sensors/analytics?deviceId=&range=7d
- POST   /api/sensors/data (MQTT publishes here)

### Alerts
- GET    /api/alerts
- POST   /api/alerts
- PUT    /api/alerts/:id/acknowledge
- GET    /api/alerts/active

### Analytics
- GET    /api/analytics/summary?farmId=
- GET    /api/analytics/trends?deviceId=&period=
- GET    /api/analytics/compare?devices[]
- GET    /api/analytics/export?format=csv

### Dashboard
- GET    /api/dashboard/overview
- GET    /api/dashboard/widgets
- GET    /api/dashboard/realtime

## WebSocket Events

### Client → Server
- `subscribe` - Subscribe to device updates
- `unsubscribe` - Unsubscribe from device

### Server → Client
- `sensor_data` - New sensor reading
- `device_status` - Device status change
- `alert` - New alert
- `notification` - User notification

## Cron Jobs

```javascript
// jobs/init.js
- Every 1 hour: Data aggregation
- Every 5 min: Alert checking
- Every 1 min: Device health check
- Every 24h: Generate daily reports
```

This structure supports:
✅ Multiple users with different farms
✅ Real-time sensor data
✅ Historical data & analytics
✅ Alert management
✅ Scalable architecture
✅ Production-ready
