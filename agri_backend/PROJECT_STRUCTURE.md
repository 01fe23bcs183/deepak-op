# Agriculture IoT Backend - Project Structure

## 📁 Directory Structure

```
agri_backend/
│
├── src/                          # Source code
│   ├── config/                   # Configuration files
│   │   ├── database.js          # Database connection config
│   │   ├── mqtt.js              # MQTT broker config
│   │   └── server.js            # Server configuration
│   │
│   ├── controllers/              # Request handlers (Handle HTTP requests)
│   │   ├── deviceController.js  # Device management endpoints
│   │   ├── sensorController.js  # Sensor data endpoints
│   │   └── alertController.js   # Alert management endpoints
│   │
│   ├── services/                 # Business logic layer
│   │   ├── mqttService.js       # MQTT pub/sub logic
│   │   ├── deviceService.js     # Device business logic
│   │   ├── sensorService.js     # Sensor data processing
│   │   ├── alertService.js      # Alert generation logic
│   │   └── websocketService.js  # WebSocket broadcasting
│   │
│   ├── models/                   # Database models/schemas
│   │   ├── Device.js            # Device model
│   │   ├── SensorData.js        # Sensor data model
│   │   ├── Alert.js             # Alert model
│   │   └── DeviceStatus.js      # Device status model
│   │
│   ├── routes/                   # API route definitions
│   │   ├── index.js             # Main router
│   │   ├── deviceRoutes.js      # /api/devices/*
│   │   ├── sensorRoutes.js      # /api/sensors/*
│   │   └── alertRoutes.js       # /api/alerts/*
│   │
│   ├── middleware/               # Custom middleware
│   │   ├── errorHandler.js      # Global error handling
│   │   ├── logger.js            # Request logging
│   │   ├── auth.js              # Authentication
│   │   └── validator.js         # Request validation
│   │
│   ├── utils/                    # Utility functions
│   │   ├── logger.js            # Winston logger setup
│   │   ├── helpers.js           # Common helper functions
│   │   └── constants.js         # Application constants
│   │
│   └── validators/               # Input validation schemas
│       ├── deviceValidator.js   # Device input validation
│       └── sensorValidator.js   # Sensor input validation
│
├── database/                     # Database related files
│   ├── migrations/              # Database schema migrations
│   │   ├── 001_create_devices.sql
│   │   ├── 002_create_sensor_data.sql
│   │   └── 003_create_alerts.sql
│   └── seeds/                   # Sample/test data
│       └── sample_devices.sql
│
├── tests/                        # Test files
│   ├── unit/                    # Unit tests
│   ├── integration/             # Integration tests
│   └── e2e/                     # End-to-end tests
│
├── docs/                         # Documentation
│   ├── API.md                   # API documentation
│   ├── SETUP.md                 # Setup guide
│   └── ARCHITECTURE.md          # Architecture docs
│
├── logs/                         # Application logs
│   ├── error.log               # Error logs
│   ├── combined.log            # All logs
│   └── access.log              # HTTP access logs
│
├── public/                       # Static files
│   └── test-client.html        # Test dashboard
│
├── .env                          # Environment variables
├── .env.example                 # Example env file
├── .gitignore                   # Git ignore rules
├── package.json                 # Dependencies
├── app.js                       # Application entry point
└── README.md                    # Project documentation
```

## 🔄 Request Flow

```
1. Device sends MQTT message
   ↓
2. mqttService.js receives message
   ↓
3. sensorService.js processes data
   ↓
4. models/SensorData.js saves to database
   ↓
5. websocketService.js broadcasts to clients
   ↓
6. Frontend receives real-time update
```

## 📡 API Request Flow

```
HTTP Request
   ↓
routes/sensorRoutes.js (Define endpoint)
   ↓
middleware/validator.js (Validate input)
   ↓
controllers/sensorController.js (Handle request)
   ↓
services/sensorService.js (Business logic)
   ↓
models/SensorData.js (Database query)
   ↓
Response sent back
```

## 🎯 Design Principles

### 1. **Separation of Concerns**
- Each directory has a single responsibility
- Easy to locate and modify code

### 2. **Scalability**
- Add new features by adding new files
- No modification to existing code

### 3. **Testability**
- Each layer can be tested independently
- Mock dependencies easily

### 4. **Maintainability**
- Clear structure
- Easy onboarding for new developers

## 🚀 Key Features

✅ **MVC-like Architecture** - Models, Controllers, Services
✅ **Dependency Injection** - Loose coupling
✅ **Error Handling** - Centralized error management
✅ **Logging** - Winston for production-grade logs
✅ **Validation** - Input sanitization
✅ **Documentation** - Self-documenting code
✅ **Environment Config** - 12-factor app principles

## 📦 Dependencies

### Core
- `express` - Web framework
- `pg` - PostgreSQL client
- `mqtt` - MQTT client
- `ws` - WebSocket server

### Utilities
- `dotenv` - Environment variables
- `winston` - Logging
- `joi` - Validation
- `cors` - CORS handling

### Development
- `nodemon` - Auto-restart
- `jest` - Testing
- `eslint` - Code linting

## 🔐 Security

- Input validation on all endpoints
- SQL injection prevention (parameterized queries)
- CORS configuration
- Rate limiting
- Helmet.js for security headers

## 📊 Monitoring

- Request logging
- Error tracking
- Performance metrics
- Database query logging
