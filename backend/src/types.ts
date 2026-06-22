// ============================================================
// IoTDA API request/response types
// ============================================================

export interface IoTDAConfig {
  endpoint: string;
  projectId: string;
  deviceId: string;
  ak: string;
  sk: string;
  region: string;
  edition: 'basic' | 'standard' | 'enterprise';
}

export interface SignOptions {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  uri: string;
  query: Record<string, string>;
  headers: Record<string, string>;
  body: string | null;
}

export interface IoTDAServiceProperty {
  [key: string]: unknown;
}

export interface IoTDAServiceData {
  service_id: string;
  properties: IoTDAServiceProperty;
  event_time?: string;
}

export interface IoTDAShadowService {
  service_id: string;
  reported: {
    properties: IoTDAServiceProperty;
  } | null;
  desired: {
    properties: IoTDAServiceProperty;
  } | null;
  version?: number;
}

export interface IoTDADeviceShadowResponse {
  device_id: string;
  shadow: IoTDAShadowService[];
  last_update_time?: string;
}

export interface IoTDACommandRequest {
  service_id: string;
  command_name: string;
  paras: Record<string, unknown>;
}

export interface IoTDACommandResponse {
  command_id: string;
  response?: Record<string, unknown>;
  result_code?: number;
}

// ============================================================
// Frontend-facing API types
// ============================================================

export interface LightState {
  switch: 'on' | 'off';
  mode: 'auto' | 'manual';
  lux: number;
}

export interface FanState {
  speed: number; // FanLevel 0-4
  pwm: number;   // FanDuty 0-100 (%)
  temperature: number | null;
  humidity: number | null;
}

export interface AlarmState {
  triggered: boolean;
  vibrating: boolean;
  gyro: {
    x: number;
    y: number;
    z: number;
  };
}

export interface DeviceShadowResponse {
  device_id: string;
  light: LightState;
  fan: FanState;
  alarm: AlarmState;
  connection_status: 'connected' | 'disconnected' | 'unknown';
}

export interface LightCommand {
  switch: 'on' | 'off';
  mode?: 'auto' | 'manual';
}

export interface FanCommand {
  speed: number; // 0-4
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export interface SensorCurrentResponse {
  temperature: number | null;
  humidity: number | null;
  lux: number;
  gyro: {
    x: number;
    y: number;
    z: number;
  };
}

export interface SensorHistoryPoint {
  timestamp: string;
  temperature: number | null;
  humidity: number | null;
  lux: number;
}
