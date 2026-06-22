import client from './client';
import type { ApiResponse, SensorCurrentData } from './types';

export const sensorApi = {
  /** Get current sensor readings. */
  getCurrent(): Promise<ApiResponse<SensorCurrentData>> {
    return client.get('/sensors/current');
  },
};
