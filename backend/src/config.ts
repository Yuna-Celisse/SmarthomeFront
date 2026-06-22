import dotenv from 'dotenv';
import type { IoTDAConfig } from './types.js';

// Load .env from project root
dotenv.config();

export interface MqttConfig {
  host: string;
  port: number;
  deviceId: string;
  password: string;
  timestamp: string;
  deviceSecret: string;
}

export interface AppConfig {
  port: number;
  iotda: IoTDAConfig;
  mqtt: MqttConfig;
}

export function loadConfig(): AppConfig {
  const iotdaEndpoint = process.env.IOTDA_ENDPOINT || '';
  if (!iotdaEndpoint) {
    console.warn('[config] IOTDA_ENDPOINT not set — IoTDA calls will fail');
  }

  const iotdaProjectId = process.env.IOTDA_PROJECT_ID || '';
  const iotdaDeviceId = process.env.IOTDA_DEVICE_ID || '';
  const iotdaAk = process.env.IOTDA_AK || '';
  const iotdaSk = process.env.IOTDA_SK || '';

  if (!iotdaAk || !iotdaSk) {
    console.warn('[config] IOTDA_AK or IOTDA_SK not set — authentication will fail');
  }

  const mqttTimestamp = process.env.MQTT_TIMESTAMP || new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 10);

  return {
    port: parseInt(process.env.PORT || '3001', 10),
    iotda: {
      endpoint: iotdaEndpoint.replace(/\/+$/, ''), // strip trailing slashes
      projectId: iotdaProjectId,
      deviceId: iotdaDeviceId,
      ak: iotdaAk,
      sk: iotdaSk,
      region: process.env.IOTDA_REGION || 'cn-north-4',
      edition: (process.env.IOTDA_EDITION as IoTDAConfig['edition']) || 'basic',
    },
    mqtt: {
      host: process.env.MQTT_HOST || '',
      port: parseInt(process.env.MQTT_PORT || '8883', 10),
      deviceId: process.env.MQTT_DEVICE_ID || iotdaDeviceId,
      password: process.env.MQTT_PASSWORD || '',
      timestamp: mqttTimestamp,
      deviceSecret: process.env.MQTT_DEVICE_SECRET || '',
    },
  };
}
