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
const { swaggerUi, specs } = require("./config/swagger");
const authRoutes = require("./routes/authRoutes");
const deviceInventoryRoutes = require("./routes/deviceInventoryRoutes");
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

// ======================================================
// EXPRESS REST API
// ======================================================

// Home route
app.get("/", (req, res) => {
    res.json({
        status: "NodeJS MQTT Server Running",
        devices: Object.keys(deviceData),
        endpoints: {
            api_docs: "/api-docs",
            auth: {
                register: "POST /api/auth/register",
                login: "POST /api/auth/login",
                profile: "GET /api/auth/me"
            },
            device_inventory: {
                register_device: "POST /api/devices (Admin)",
                get_all_devices: "GET /api/devices (Admin)",
                verify_device: "GET /api/devices/verify/:device_id (Public)",
                claim_device: "POST /api/devices/claim/:device_id (User)",
                my_devices: "GET /api/devices/my-devices (User)"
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