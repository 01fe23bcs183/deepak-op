const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const bodyParser = require("body-parser");
const mqtt = require("mqtt");
const cors = require("cors");
const connectDB = require("./database/connection");
const Device = require("./models/Device");
const SensorData = require("./models/SensorData");
const Command = require("./models/Command");
const Alert = require("./models/Alert");
const DeviceInventory = require("./models/DeviceInventory");
const { swaggerUi, specs } = require("./config/swagger");
const authRoutes = require("./routes/authRoutes");
const deviceInventoryRoutes = require("./routes/deviceInventoryRoutes");
const kycRoutes = require("./routes/kycRoutes");
const profileRoutes = require("./routes/profileRoutes");
const cropRoutes = require("./routes/cropRoutes");
const alertRoutes = require("./routes/alertRoutes");
const adminRoutes = require("./routes/adminRoutes");
const masterDataRoutes = require("./routes/masterDataRoutes");
require('dotenv').config();

// ======================================================
// CONFIG
// ======================================================
const MQTT_BROKER = "mqtt://broker.hivemq.com";
const MQTT_SUB_TOPIC = "iot/devices/data";     // ESP32 publishes
const MQTT_PUB_TOPIC = "iot/devices/control";  // Server sends commands

const app = express();
app.use(bodyParser.json());
app.use(cors());
app.use(express.static('public')); // Serve static files from public folder

// Store latest data of all ESP32 devices
let deviceData = {};

// ======================================================
// DATABASE CONNECTION
// ======================================================
connectDB();

// ======================================================
// MQTT CLIENT SETUP
// ======================================================
console.log("Connecting to MQTT broker...");
const client = mqtt.connect(MQTT_BROKER);

client.on("connect", () => {
    console.log("✅ Connected to MQTT Broker:", MQTT_BROKER);
    client.subscribe(MQTT_SUB_TOPIC);
    console.log("📡 Subscribed to:", MQTT_SUB_TOPIC);
});

// Sensor thresholds for alerts
const SENSOR_THRESHOLDS = {
    temperature: { min: 10, max: 45, unit: '°C' },
    humidity: { min: 20, max: 90, unit: '%' },
    soil_moisture: { min: 20, max: 80, unit: '%' },
    light_intensity: { min: 100, max: 10000, unit: 'lux' }
};

// Function to check sensor data and create alerts
async function checkAndCreateAlerts(deviceName, payload) {
    try {
        // Find the device and its owner
        const device = await DeviceInventory.findOne({ device_id: deviceName });
        if (!device || !device.claimed_by) {
            return; // No owner to alert
        }

        const userId = device.claimed_by;
        const alerts = [];

        // Check temperature
        if (payload.temperature !== undefined) {
            if (payload.temperature < SENSOR_THRESHOLDS.temperature.min) {
                alerts.push({
                    userId,
                    deviceId: deviceName,
                    alertType: 'sensor',
                    severity: 'warning',
                    title: 'Low Temperature Alert',
                    message: `Temperature is ${payload.temperature}${SENSOR_THRESHOLDS.temperature.unit}, below the minimum threshold of ${SENSOR_THRESHOLDS.temperature.min}${SENSOR_THRESHOLDS.temperature.unit}`,
                    sensorData: {
                        parameter: 'temperature',
                        value: payload.temperature,
                        threshold: SENSOR_THRESHOLDS.temperature.min,
                        condition: 'below'
                    }
                });
            } else if (payload.temperature > SENSOR_THRESHOLDS.temperature.max) {
                alerts.push({
                    userId,
                    deviceId: deviceName,
                    alertType: 'sensor',
                    severity: 'critical',
                    title: 'High Temperature Alert',
                    message: `Temperature is ${payload.temperature}${SENSOR_THRESHOLDS.temperature.unit}, above the maximum threshold of ${SENSOR_THRESHOLDS.temperature.max}${SENSOR_THRESHOLDS.temperature.unit}`,
                    sensorData: {
                        parameter: 'temperature',
                        value: payload.temperature,
                        threshold: SENSOR_THRESHOLDS.temperature.max,
                        condition: 'above'
                    }
                });
            }
        }

        // Check humidity
        if (payload.humidity !== undefined) {
            if (payload.humidity < SENSOR_THRESHOLDS.humidity.min) {
                alerts.push({
                    userId,
                    deviceId: deviceName,
                    alertType: 'sensor',
                    severity: 'warning',
                    title: 'Low Humidity Alert',
                    message: `Humidity is ${payload.humidity}${SENSOR_THRESHOLDS.humidity.unit}, below the minimum threshold of ${SENSOR_THRESHOLDS.humidity.min}${SENSOR_THRESHOLDS.humidity.unit}`,
                    sensorData: {
                        parameter: 'humidity',
                        value: payload.humidity,
                        threshold: SENSOR_THRESHOLDS.humidity.min,
                        condition: 'below'
                    }
                });
            } else if (payload.humidity > SENSOR_THRESHOLDS.humidity.max) {
                alerts.push({
                    userId,
                    deviceId: deviceName,
                    alertType: 'sensor',
                    severity: 'warning',
                    title: 'High Humidity Alert',
                    message: `Humidity is ${payload.humidity}${SENSOR_THRESHOLDS.humidity.unit}, above the maximum threshold of ${SENSOR_THRESHOLDS.humidity.max}${SENSOR_THRESHOLDS.humidity.unit}`,
                    sensorData: {
                        parameter: 'humidity',
                        value: payload.humidity,
                        threshold: SENSOR_THRESHOLDS.humidity.max,
                        condition: 'above'
                    }
                });
            }
        }

        // Check soil moisture
        if (payload.soil_moisture !== undefined) {
            if (payload.soil_moisture < SENSOR_THRESHOLDS.soil_moisture.min) {
                alerts.push({
                    userId,
                    deviceId: deviceName,
                    alertType: 'sensor',
                    severity: 'critical',
                    title: 'Low Soil Moisture Alert',
                    message: `Soil moisture is ${payload.soil_moisture}${SENSOR_THRESHOLDS.soil_moisture.unit}, below the minimum threshold of ${SENSOR_THRESHOLDS.soil_moisture.min}${SENSOR_THRESHOLDS.soil_moisture.unit}. Consider irrigation.`,
                    sensorData: {
                        parameter: 'soil_moisture',
                        value: payload.soil_moisture,
                        threshold: SENSOR_THRESHOLDS.soil_moisture.min,
                        condition: 'below'
                    }
                });
            } else if (payload.soil_moisture > SENSOR_THRESHOLDS.soil_moisture.max) {
                alerts.push({
                    userId,
                    deviceId: deviceName,
                    alertType: 'sensor',
                    severity: 'warning',
                    title: 'High Soil Moisture Alert',
                    message: `Soil moisture is ${payload.soil_moisture}${SENSOR_THRESHOLDS.soil_moisture.unit}, above the maximum threshold of ${SENSOR_THRESHOLDS.soil_moisture.max}${SENSOR_THRESHOLDS.soil_moisture.unit}. Risk of waterlogging.`,
                    sensorData: {
                        parameter: 'soil_moisture',
                        value: payload.soil_moisture,
                        threshold: SENSOR_THRESHOLDS.soil_moisture.max,
                        condition: 'above'
                    }
                });
            }
        }

        // Create alerts in database
        if (alerts.length > 0) {
            await Alert.insertMany(alerts);
            console.log(`🔔 Created ${alerts.length} alert(s) for device ${deviceName}`);
        }
    } catch (err) {
        console.log("❌ Alert creation error:", err.message);
    }
}

// Receive data from ESP32
client.on("message", async (topic, message) => {
    try {
        const payload = JSON.parse(message.toString());
        console.log("📥 Received:", payload);

        const deviceName = payload.device_name;
        if (deviceName) {
            deviceData[deviceName] = payload;

            // Save to MongoDB
            try {
                // Update device status
                await Device.findOneAndUpdate(
                    { device_name: deviceName },
                    {
                        device_name: deviceName,
                        status: 'online',
                        last_seen: new Date()
                    },
                    { upsert: true, new: true }
                );

                // Save sensor data
                const sensorData = new SensorData({
                    device_name: deviceName,
                    temperature: payload.temperature,
                    humidity: payload.humidity,
                    soil_moisture: payload.soil_moisture,
                    light_intensity: payload.light_intensity,
                    timestamp: payload.timestamp || new Date()
                });
                await sensorData.save();
                console.log("💾 Data saved to MongoDB");

                // Check sensor data and create alerts for device historical data
                await checkAndCreateAlerts(deviceName, payload);
            } catch (dbErr) {
                console.log("❌ Database Error:", dbErr.message);
            }

            // Broadcast to WebSocket clients
            if (typeof broadcastToClients === 'function') {
                broadcastToClients({
                    type: 'mqtt_message',
                    topic: topic,
                    data: payload
                });
            }
        }
    } catch (err) {
        console.log("❌ JSON Error:", err);
    }
});

// ======================================================
// SWAGGER API DOCUMENTATION
// ======================================================
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: "Agriculture IoT API Docs"
}));

// ======================================================
// API ROUTES
// ======================================================
app.use('/api/auth', authRoutes);
app.use('/api/devices', deviceInventoryRoutes);
app.use('/api/kyc', kycRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/master-data', masterDataRoutes);

// ======================================================
// EXPRESS REST API
// ======================================================

// Home route
app.get("/", (req, res) => {
    res.json({
        status: "FarmHub IoT Backend Running",
        devices: Object.keys(deviceData),
        endpoints: {
            api_docs: "/api-docs",
            auth: {
                register: "POST /api/auth/register",
                verify_otp: "POST /api/auth/verify-otp",
                login: "POST /api/auth/login",
                login_otp: "POST /api/auth/login-otp",
                verify_login_otp: "POST /api/auth/verify-login-otp",
                forgot_password: "POST /api/auth/forgot-password",
                reset_password: "POST /api/auth/reset-password",
                profile: "GET /api/auth/me"
            },
            kyc: {
                submit: "POST /api/kyc/submit",
                my_kyc: "GET /api/kyc/my-kyc",
                update: "PUT /api/kyc/update/:kycId",
                add_plot: "POST /api/kyc/add-plot"
            },
            profile: {
                get: "GET /api/profile/me",
                update: "PUT /api/profile/update"
            },
            crops: {
                list: "GET /api/crops",
                categories: "GET /api/crops/categories",
                details: "GET /api/crops/:cropId"
            },
            alerts: {
                my_alerts: "GET /api/alerts/my-alerts",
                mark_read: "PUT /api/alerts/:alertId/read",
                mark_all_read: "PUT /api/alerts/read-all"
            },
            devices: {
                register_device: "POST /api/devices (Admin)",
                get_all_devices: "GET /api/devices (Admin)",
                verify_device: "GET /api/devices/verify/:device_id (Public)",
                claim_device: "POST /api/devices/claim/:device_id (User)",
                my_devices: "GET /api/devices/my-devices (User)"
            },
            admin: {
                users: "GET /api/admin/users",
                kyc_pending: "GET /api/admin/kyc/pending",
                kyc_verify: "PUT /api/admin/kyc/:kycId/verify",
                devices: "GET /api/admin/devices",
                subscriptions: "GET /api/admin/subscriptions",
                crops: "POST/PUT/DELETE /api/admin/crops",
                master_data: "GET/POST/PUT/DELETE /api/admin/master-data",
                analytics: "GET /api/admin/analytics/dashboard"
            }
        }
    });
});

// Get latest data of a device
app.get("/device/:name", (req, res) => {
    const name = req.params.name;
    if (deviceData[name]) {
        return res.json(deviceData[name]);
    }
    res.status(404).json({ error: "Device not found" });
});

// Send ON/OFF command to ESP32
app.post("/device/:name/command", async (req, res) => {
    const deviceName = req.params.name;
    const { command, state } = req.body;

    if (!command || !state) {
        return res.status(400).json({ error: "Missing command or state" });
    }

    const payload = {
        device_name: deviceName,
        command: command,
        state: state
    };

    // Save command to MongoDB
    try {
        const commandRecord = new Command({
            device_name: deviceName,
            command: command,
            state: state,
            timestamp: new Date()
        });
        await commandRecord.save();
        console.log('💾 Command saved to MongoDB');
    } catch (dbErr) {
        console.log('❌ Database Error:', dbErr.message);
    }

    client.publish(MQTT_PUB_TOPIC, JSON.stringify(payload));
    console.log("📤 Sent MQTT Command:", payload);

    res.json({
        status: "Command sent",
        payload: payload
    });
});

// ======================================================
// WEBSOCKET SERVER
// ======================================================
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
    console.log('🔌 WebSocket client connected');

    // Send initial state
    ws.send(JSON.stringify({
        type: 'initial_state',
        data: {
            latest: deviceData,
            devices: Object.keys(deviceData)
        }
    }));

    // Handle incoming WebSocket messages (commands from dashboard)
    ws.on('message', async (message) => {
        try {
            const data = JSON.parse(message.toString());

            if (data.type === 'control_command') {
                const { device_name, command, state } = data;

                // Only send these 3 fields
                const payload = {
                    device_name: device_name,
                    command: command,
                    state: state
                };

                // Save command to MongoDB
                try {
                    const commandRecord = new Command({
                        device_name: device_name,
                        command: command,
                        state: state,
                        timestamp: new Date()
                    });
                    await commandRecord.save();
                    console.log('💾 Command saved to MongoDB');
                } catch (dbErr) {
                    console.log('❌ Database Error:', dbErr.message);
                }

                // Publish to MQTT
                client.publish(MQTT_PUB_TOPIC, JSON.stringify(payload));
                console.log('📤 Sent MQTT Command via WebSocket:', payload);

                // Broadcast confirmation to all clients
                broadcastToClients({
                    type: 'command_sent',
                    data: payload
                });
            }
        } catch (err) {
            console.log('❌ WebSocket message error:', err);
        }
    });

    ws.on('close', () => {
        console.log('🔌 WebSocket client disconnected');
    });
});

// Broadcast to all WebSocket clients
function broadcastToClients(message) {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(message));
        }
    });
}

// ======================================================
// START SERVER
// ======================================================
server.listen(5000, () => {
    console.log("🚀 Server running on http://localhost:5000");
    console.log("🔌 WebSocket server running on ws://localhost:5000");
    console.log("📚 API Documentation available at http://localhost:5000/api-docs");
    console.log("🔐 Auth endpoints:");
    console.log("   - POST /api/auth/register");
    console.log("   - POST /api/auth/login");
    console.log("   - GET  /api/auth/me (Protected)");
});
