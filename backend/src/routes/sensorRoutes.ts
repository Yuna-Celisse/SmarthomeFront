import { Router } from 'express';
import type { IoTDAClient } from '../services/iotdaClient.js';
import type { ApiResponse, SensorCurrentResponse } from '../types.js';

export function createSensorRoutes(iotda: IoTDAClient): Router {
  const router = Router();

  /**
   * GET /api/sensors/current
   * Returns current sensor readings from device shadow.
   */
  router.get('/current', async (_req, res, next) => {
    try {
      const shadow = await iotda.getDeviceShadow();
      const data: SensorCurrentResponse = {
        temperature: shadow.fan.temperature,
        humidity: shadow.fan.humidity,
        lux: shadow.light.lux,
        gyro: shadow.alarm.gyro,
      };
      const body: ApiResponse<SensorCurrentResponse> = {
        success: true,
        data,
        timestamp: new Date().toISOString(),
      };
      res.json(body);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
