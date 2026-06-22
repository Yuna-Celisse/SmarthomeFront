import client from './client';
import type { ApiResponse, DeviceShadowData, LightCommand, FanCommand } from './types';

export const deviceApi = {
  /** Get the full device shadow (all services). */
  getShadow(): Promise<ApiResponse<DeviceShadowData>> {
    return client.get('/device/shadow');
  },

  /** Control the light switch and mode. */
  controlLight(params: LightCommand): Promise<ApiResponse<null>> {
    return client.post('/device/light', params);
  },

  /** Control the fan speed (0-4). */
  controlFan(params: FanCommand): Promise<ApiResponse<null>> {
    return client.post('/device/fan', params);
  },

  /** Reset the alarm. */
  resetAlarm(): Promise<ApiResponse<null>> {
    return client.post('/device/alarm/reset');
  },
};
