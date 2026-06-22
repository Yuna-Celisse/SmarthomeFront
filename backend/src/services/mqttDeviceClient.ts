/**
 * MQTT Device Client — 华为云 IoTDA 属性上报
 *
 * 模拟设备通过 MQTT 上报属性，与 simulate_alarm_service.py 完全一致的方式。
 * 用于控制设备：上报 FanLevel / LightState / LightMode / AlarmState 属性值。
 */

import mqtt from 'mqtt';

export interface MqttConfig {
  host: string;
  port: number;
  deviceId: string;
  password: string;
  timestamp: string;
  deviceSecret?: string;
}

export class MqttDeviceClient {
  private config: MqttConfig;
  private client: mqtt.MqttClient | null = null;
  private connected = false;

  constructor(config: MqttConfig) {
    this.config = config;
  }

  connect(): Promise<void> {
    const { host, port, deviceId, password, timestamp } = this.config;

    // Build client ID: {device_id}_0_0_{timestamp}
    const clientId = `${deviceId}_0_0_${timestamp}`;

    const url = `mqtts://${host}:${port}`;

    console.log(`[mqtt] Connecting to ${url} ...`);
    console.log(`[mqtt] Client ID: ${clientId}`);

    return new Promise((resolve, reject) => {
      this.client = mqtt.connect(url, {
        clientId,
        username: deviceId,
        password,
        protocolVersion: 4, // MQTT 3.1.1
        rejectUnauthorized: true,
        keepalive: 60,
        connectTimeout: 15000,
      });

      const timeout = setTimeout(() => {
        reject(new Error('MQTT connection timeout'));
      }, 15000);

      this.client.on('connect', () => {
        clearTimeout(timeout);
        this.connected = true;
        console.log('[mqtt] Connected to Huawei Cloud IoTDA (device channel)');
        resolve();
      });

      this.client.on('error', (err) => {
        clearTimeout(timeout);
        console.error('[mqtt] Error:', err.message);
        if (!this.connected) reject(err);
      });

      this.client.on('close', () => {
        this.connected = false;
        console.log('[mqtt] Connection closed');
      });

      this.client.on('reconnect', () => {
        console.log('[mqtt] Reconnecting...');
      });
    });
  }

  /**
   * 上报属性 — 与 simulate_alarm_service.py 的 report() 方法格式完全一致
   */
  reportProperties(serviceId: string, properties: Record<string, unknown>): Promise<void> {
    if (!this.client || !this.connected) {
      throw new Error('MQTT not connected');
    }

    const now = new Date();
    const eventTime =
      now.getUTCFullYear().toString() +
      String(now.getUTCMonth() + 1).padStart(2, '0') +
      String(now.getUTCDate()).padStart(2, '0') +
      'T' +
      String(now.getUTCHours()).padStart(2, '0') +
      String(now.getUTCMinutes()).padStart(2, '0') +
      String(now.getUTCSeconds()).padStart(2, '0') +
      'Z';

    const payload = {
      services: [
        {
          service_id: serviceId,
          properties,
          event_time: eventTime,
        },
      ],
    };

    const topic = `$oc/devices/${this.config.deviceId}/sys/properties/report`;
    const payloadStr = JSON.stringify(payload);

    console.log(`[mqtt] PUB ${topic}`);
    console.log(`[mqtt] Payload:`, payloadStr);

    return new Promise((resolve, reject) => {
      this.client!.publish(topic, payloadStr, { qos: 1 }, (err) => {
        if (err) {
          console.error('[mqtt] Publish failed:', err.message);
          reject(err);
        } else {
          console.log('[mqtt] Published OK');
          resolve();
        }
      });
    });
  }

  disconnect(): void {
    if (this.client) {
      this.client.end();
      this.connected = false;
      console.log('[mqtt] Disconnected');
    }
  }

  isConnected(): boolean {
    return this.connected;
  }
}
