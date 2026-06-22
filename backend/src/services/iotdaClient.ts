/**
 * IoTDA REST API Client
 *
 * Wraps Huawei Cloud IoTDA application-side APIs:
 *   - Query device shadow
 *   - Send synchronous command
 *   - Query device properties
 */

import axios, { AxiosInstance } from 'axios';
import { Signer } from './signer.js';
import type {
  IoTDAConfig,
  IoTDADeviceShadowResponse,
  IoTDACommandResponse,
  DeviceShadowResponse,
  LightState,
  FanState,
  AlarmState,
  LightCommand,
  FanCommand,
} from '../types.js';

export class IoTDAClient {
  private config: IoTDAConfig;
  private signer: Signer;
  private http: AxiosInstance;

  constructor(config: IoTDAConfig) {
    this.config = config;
    this.signer = new Signer(config.ak, config.sk, config.region);

    const host = new URL(config.endpoint).host;

    this.http = axios.create({
      baseURL: config.endpoint,
      timeout: 25000,
      headers: {
        'Content-Type': 'application/json;charset=utf-8',
        'host': host,
      },
    });

    // Request interceptor: sign every outgoing request
    this.http.interceptors.request.use((reqConfig) => {
      const method = (reqConfig.method || 'GET').toUpperCase();
      const uri = reqConfig.url || '/';
      const query: Record<string, string> = {};
      if (reqConfig.params) {
        for (const [k, v] of Object.entries(reqConfig.params)) {
          if (v !== undefined && v !== null) {
            query[k] = String(v);
          }
        }
      }

      const body = reqConfig.data ? JSON.stringify(reqConfig.data) : null;

      const signedHeaders = this.signer.sign(
        method,
        uri,
        query,
        { host, 'content-type': 'application/json;charset=utf-8' },
        body,
      );

      reqConfig.headers.set('Authorization', signedHeaders['Authorization']);
      reqConfig.headers.set('X-Sdk-Date', signedHeaders['X-Sdk-Date']);

      return reqConfig;
    });

    // Response interceptor: log IoTDA error details
    this.http.interceptors.response.use(
      (response) => response,
      (error) => {
        const status = error.response?.status;
        const data = error.response?.data;
        console.error(`[iotda] HTTP ${status} — ${error.config?.method?.toUpperCase()} ${error.config?.url}`);
        if (data) {
          console.error('[iotda] Response body:', JSON.stringify(data));
        }
        return Promise.reject(error);
      },
    );
  }

  /**
   * Fetch the device shadow and transform into a clean frontend-friendly shape.
   */
  async getDeviceShadow(): Promise<DeviceShadowResponse> {
    const path = `/v5/iot/${this.config.projectId}/devices/${this.config.deviceId}/shadow`;
    const response = await this.http.get<IoTDADeviceShadowResponse>(path);

    const shadow = response.data.shadow || [];

    // Debug: log raw shadow services and their property keys
    console.log('[iotda] Shadow service summary:');
    for (const svc of shadow) {
      const reportedKeys = svc.reported?.properties ? Object.keys(svc.reported.properties) : [];
      const desiredKeys = svc.desired?.properties ? Object.keys(svc.desired.properties) : [];
      console.log(`  service_id="${svc.service_id}"  reported_keys=[${reportedKeys.join(', ')}]  desired_keys=[${desiredKeys.join(', ')}]`);
      if (svc.reported?.properties) {
        console.log(`    reported values:`, JSON.stringify(svc.reported.properties));
      }
    }

    const light: LightState = { switch: 'off', mode: 'manual', lux: 0 };
    const fan: FanState = { speed: 0, pwm: 0, temperature: null, humidity: null };
    const alarm: AlarmState = {
      triggered: false,
      vibrating: false,
      gyro: { x: 0, y: 0, z: 0 },
    };

    let alarmServiceFound = false;

    for (const svc of shadow) {
      // Prefer reported, fall back to desired
      const props = { ...(svc.desired?.properties || {}), ...(svc.reported?.properties || {}) };
      switch (svc.service_id) {
        case 'light':
        case 'Light':
        case 'LightService':
          light.switch = (props.LightState as string)?.toLowerCase() === 'on' ? 'on' : ((props.light_switch as string)?.toLowerCase() as 'on' | 'off') || 'off';
          light.mode = (props.LightMode as string)?.toLowerCase() === 'auto' ? 'auto' : ((props.light_mode as string)?.toLowerCase() as 'auto' | 'manual') || 'manual';
          light.lux = (props.Lux as number) ?? (props.lux as number) ?? 0;
          break;
        case 'fan':
        case 'Fan':
        case 'FanService':
          fan.speed = (props.FanLevel as number) ?? (props.fan_speed as number) ?? 0;
          fan.pwm = (props.FanDuty as number) ?? (props.PWM as number) ?? (props.pwm as number) ?? 0;
          fan.temperature = (props.Temperature as number) ?? (props.temperature as number) ?? null;
          fan.humidity = (props.Humidity as number) ?? (props.humidity as number) ?? null;
          break;
        case 'alarm':
        case 'Alarm':
        case 'ALARM':
        case 'AlarmService':
        case 'alarm_service':
        case 'security':
          alarmServiceFound = true;
          // AlarmState is a string enum: "FIRING" | "NORMAL"
          const alarmState = (props.AlarmState as string) ?? (props.alarm_triggered as string) ?? '';
          alarm.triggered = alarmState === 'FIRING' || (props.alarm_triggered as boolean) === true || (props.triggered as boolean) === true;
          // No dedicated vibration property in this model; derived from gyro or same as triggered
          alarm.vibrating =
            (props.vibration_detected as boolean) ??
            (props.vibrating as boolean) ??
            (props.vibration as boolean) ??
            alarm.triggered;
          alarm.gyro = {
            x: Number((props.GyroX as number) ?? (props.gyro_x as number) ?? (props.x as number) ?? 0),
            y: Number((props.GyroY as number) ?? (props.gyro_y as number) ?? (props.y as number) ?? 0),
            z: Number((props.GyroZ as number) ?? (props.gyro_z as number) ?? (props.z as number) ?? 0),
          };
          break;
      }
    }

    if (!alarmServiceFound) {
      console.warn('[iotda] ⚠️ No alarm service found in device shadow! Check your product model service_id.');
    }

    return {
      device_id: response.data.device_id || this.config.deviceId,
      light,
      fan,
      alarm,
      connection_status: 'connected', // if shadow API returns, device is online
    };
  }

  /**
   * Send a message to the device (no pre-defined command or writable property needed).
   */
  async sendMessage(name: string, payload: Record<string, unknown>): Promise<void> {
    const path = `/v5/iot/${this.config.projectId}/devices/${this.config.deviceId}/messages`;
    const body = {
      name,
      message: payload,  // send as object, not JSON string
    };

    console.log(`[iotda] POST ${path}`);
    console.log(`[iotda] Body:`, JSON.stringify(body));
    const response = await this.http.post(path, body);
    console.log(`[iotda] Response status:`, response.status);
    console.log(`[iotda] Response body:`, JSON.stringify(response.data));
  }

  /**
   * Control the light via device message.
   */
  async controlLight(command: LightCommand): Promise<void> {
    await this.sendMessage('setLight', {
      LightState: command.switch === 'on' ? 'ON' : 'OFF',
      LightMode: (command.mode || 'manual') === 'auto' ? 'AUTO' : 'MANUAL',
    });
  }

  /**
   * Control the fan speed via device message.
   */
  async controlFan(command: FanCommand): Promise<void> {
    await this.sendMessage('setFan', {
      FanLevel: command.speed,
    });
  }

  /**
   * Reset the alarm via device message.
   */
  async resetAlarm(): Promise<void> {
    await this.sendMessage('resetAlarm', {
      AlarmState: 'NORMAL',
    });
  }

  /**
   * Update device shadow desired properties.
   * Only works for RW/W properties; use sendMessage for read-only models.
   */
  async updateDesiredProperties(serviceId: string, properties: Record<string, unknown>): Promise<void> {
    const path = `/v5/iot/${this.config.projectId}/devices/${this.config.deviceId}/shadow`;
    const body = {
      shadow: [
        {
          service_id: serviceId,
          desired: {
            properties,
          },
        },
      ],
    };

    console.log(`[iotda] PUT ${path}`);
    console.log(`[iotda] Body:`, JSON.stringify(body));
    await this.http.put(path, body);
  }
}
