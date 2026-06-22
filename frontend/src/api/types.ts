// ============================================================
// API response wrapper
// ============================================================
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

// ============================================================
// Device state types
// ============================================================
export interface LightState {
  switch: 'on' | 'off';
  mode: 'auto' | 'manual';
  lux: number;
}

export interface GyroData {
  x: number;
  y: number;
  z: number;
}

export interface FanState {
  speed: number;      // FanLevel 0-4
  pwm: number;        // FanDuty 0-100
  temperature: number | null;
  humidity: number | null;
}

export interface AlarmState {
  triggered: boolean;
  vibrating: boolean;
  gyro: GyroData;
}

export interface DeviceShadowData {
  device_id: string;
  light: LightState;
  fan: FanState;
  alarm: AlarmState;
  connection_status: 'connected' | 'disconnected' | 'unknown';
}

// ============================================================
// Command types
// ============================================================
export interface LightCommand {
  switch: 'on' | 'off';
  mode?: 'auto' | 'manual';
}

export interface FanCommand {
  speed: number;
}

// ============================================================
// Sensor types
// ============================================================
export interface SensorCurrentData {
  temperature: number | null;
  humidity: number | null;
  lux: number;
  gyro: GyroData;
}

export interface SensorHistoryPoint {
  timestamp: string;
  temperature: number | null;
  humidity: number | null;
  lux: number;
}

// ============================================================
// Fan speed labels
// ============================================================
export const FAN_SPEED_LABELS: Record<number, string> = {
  0: 'OFF',
  1: 'LOW',
  2: 'MED',
  3: 'HIGH',
  4: 'MAX',
};
