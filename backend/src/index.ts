import express from 'express';
import cors from 'cors';
import { loadConfig } from './config.js';
import { IoTDAClient } from './services/iotdaClient.js';
import { MqttDeviceClient } from './services/mqttDeviceClient.js';
import { createDeviceRoutes } from './routes/deviceRoutes.js';
import { createSensorRoutes } from './routes/sensorRoutes.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler } from './middleware/errorHandler.js';
import type { ApiResponse } from './types.js';

// Load configuration
const config = loadConfig();

// Initialize IoTDA client (REST – for reading device shadow)
const iotdaClient = new IoTDAClient(config.iotda);

// Initialize MQTT device client (for device control – property reporting)
const mqttClient = new MqttDeviceClient({
  host: config.mqtt.host,
  port: config.mqtt.port,
  deviceId: config.mqtt.deviceId,
  password: config.mqtt.password,
  timestamp: config.mqtt.timestamp,
  deviceSecret: config.mqtt.deviceSecret,
});

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Health check
app.get('/api/health', (_req, res) => {
  const body: ApiResponse<null> = {
    success: true,
    data: null,
    timestamp: new Date().toISOString(),
  };
  res.json(body);
});

// Routes
app.use('/api/device', createDeviceRoutes(iotdaClient, mqttClient));
app.use('/api/sensors', createSensorRoutes(iotdaClient));

// Error handler (must be last)
app.use(errorHandler);

// Start server
async function start() {
  // Connect MQTT first
  try {
    await mqttClient.connect();
  } catch (err: any) {
    console.warn('[server] MQTT connection failed — device control will not work:', err.message);
    console.warn('[server] Check MQTT_HOST, MQTT_PASSWORD, MQTT_TIMESTAMP in .env');
  }

  app.listen(config.port, () => {
    console.log(`[server] SmartHome backend running on http://localhost:${config.port}`);
    console.log(`[server] IoTDA REST endpoint: ${config.iotda.endpoint}`);
    console.log(`[server] IoTDA MQTT host:     ${config.mqtt.host}:${config.mqtt.port}`);
    console.log(`[server] IoTDA device:        ${config.iotda.deviceId}`);
    console.log(`[server] Health check:        http://localhost:${config.port}/api/health`);
  });
}

start();

export default app;
