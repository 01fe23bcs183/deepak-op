# Agriculture IoT Backend Server

Complete Node.js backend that bridges MQTT and WebSocket for real-time IoT data streaming.

## Features

✅ **MQTT Integration** - Subscribes to device topics and receives sensor data
✅ **WebSocket Server** - Real-time data streaming to frontend clients
✅ **REST API** - HTTP endpoints for data access
✅ **In-Memory Storage** - Latest sensor readings, history, and alerts
✅ **Device Management** - Track device status and health
✅ **Alert System** - Capture and broadcast critical alerts

## Architecture

```
IoT Devices → MQTT Broker → Backend Server → WebSocket → Frontend
                              ↓
                           REST API
```

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Edit `.env` file:
```env
PORT=3000
WS_PORT=8080
MQTT_BROKER_URL=mqtt://localhost:1883
MQTT_TOPICS=agri/sensors/#,agri/status/#,agri/alerts/#
```

### 3. Start Server
```bash
npm start
```

You should see:
```
✓ Connected to MQTT Broker: mqtt://localhost:1883
✓ Subscribed to: agri/sensors/#
✓ REST API Server running on http://localhost:3000
✓ WebSocket Server running on ws://localhost:8080
```

## Testing

### Test WebSocket Connection

Open `test-websocket-client.html` in your browser. It will:
- Connect to WebSocket server
- Display live sensor data
- Show alerts
- Log all messages

### Test REST API

```bash
# Health check
curl http://localhost:3000/api/health

# Get latest sensor data
curl http://localhost:3000/api/sensors/latest

# Get all devices
curl http://localhost:3000/api/devices

# Get alerts
curl http://localhost:3000/api/alerts
```

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health status |
| GET | `/api/sensors/latest` | Latest readings from all devices |
| GET | `/api/sensors/:deviceId/latest` | Latest reading from specific device |
| GET | `/api/sensors/history?limit=50&deviceId=x` | Historical sensor data |
| GET | `/api/devices` | All connected devices |
| GET | `/api/devices/:deviceId` | Specific device status |
| GET | `/api/alerts?limit=20&severity=warning` | Recent alerts |
| POST | `/api/mqtt/publish` | Publish message to MQTT topic |

## WebSocket Protocol

### Connection
```javascript
const ws = new WebSocket('ws://localhost:8080');
```

### Messages from Server

**Initial State** (sent on connection):
```json
{
  "type": "initial_state",
  "data": {
    "latest": { /* latest sensor data */ },
    "devices": [ /* device list */ ],
    "recentAlerts": [ /* recent alerts */ ]
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**MQTT Message** (real-time updates):
```json
{
  "type": "mqtt_message",
  "topic": "agri/sensors/field_a",
  "data": {
    "device_id": "sensor_001",
    "sensors": {
      "temperature": 25.5,
      "humidity": 65.2
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Data Storage

### Latest Sensor Data
```javascript
sensorData.latest = {
  "sensor_001": {
    "device_id": "sensor_001",
    "location": "Field_A",
    "sensors": { /* sensor readings */ },
    "timestamp": "..."
  }
}
```

### History (Last 100 readings)
```javascript
sensorData.history = [
  {
    "deviceId": "sensor_001",
    "topic": "agri/sensors/field_a",
    "data": { /* sensor data */ },
    "timestamp": "..."
  }
]
```

### Alerts (Last 50)
```javascript
sensorData.alerts = [
  {
    "id": 1234567890,
    "deviceId": "sensor_001",
    "severity": "warning",
    "message": "Low soil moisture",
    "timestamp": "..."
  }
]
```

## Publishing to MQTT

Send commands to devices:

```bash
curl -X POST http://localhost:3000/api/mqtt/publish \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "agri/commands/irrigation",
    "message": {"action": "start", "duration": 300},
    "qos": 1
  }'
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3000 | REST API server port |
| WS_PORT | 8080 | WebSocket server port |
| MQTT_BROKER_URL | mqtt://localhost:1883 | MQTT broker address |
| MQTT_USERNAME | - | MQTT authentication username |
| MQTT_PASSWORD | - | MQTT authentication password |
| MQTT_TOPICS | agri/# | Comma-separated topics to subscribe |
| CORS_ORIGIN | * | Allowed CORS origins |

## Production Considerations

### Add Database
Replace in-memory storage with:
- **MongoDB** - Document-based, flexible schema
- **PostgreSQL + TimescaleDB** - Time-series data
- **InfluxDB** - Specialized for IoT metrics

### Add Authentication
```javascript
// JWT authentication for REST API
// WebSocket token validation
```

### Add Logging
```bash
npm install winston
```

### Use Process Manager
```bash
npm install -g pm2
pm2 start server.js --name agri-backend
```

### Enable HTTPS/WSS
Use SSL certificates for production:
```javascript
const https = require('https');
const fs = require('fs');

const server = https.createServer({
  cert: fs.readFileSync('cert.pem'),
  key: fs.readFileSync('key.pem')
}, app);
```

## Troubleshooting

### Can't connect to MQTT broker
- Check MQTT broker is running: `netstat -an | findstr 1883`
- Verify MQTT_BROKER_URL in .env
- Check MQTT credentials if authentication enabled

### WebSocket connection failed
- Ensure WS_PORT is not in use
- Check firewall settings
- Verify client connecting to correct port

### No data appearing
- Check MQTT topics match what devices are publishing to
- Monitor MQTT messages: `mosquitto_sub -h localhost -t "#" -v`
- Check server logs for errors

## Next Steps

1. **Add Database** - Persist historical data
2. **Build Frontend** - React/Vue dashboard
3. **Add Authentication** - Secure API access
4. **Implement Caching** - Redis for performance
5. **Add Analytics** - Data aggregation and insights
6. **Deploy** - Cloud hosting (AWS, Azure, GCP)
