import { Router } from 'express';
import type { IoTDAClient } from '../services/iotdaClient.js';
import type { MqttDeviceClient } from '../services/mqttDeviceClient.js';
import type { ApiResponse, DeviceShadowResponse } from '../types.js';
import { AppError } from '../middleware/errorHandler.js';

export function createDeviceRoutes(iotda: IoTDAClient, mqtt?: MqttDeviceClient): Router {
  const router = Router();

  /**
   * GET /api/device/shadow
   * Returns full device shadow, flattened for frontend consumption.
   */
  router.get('/shadow', async (_req, res, next) => {
    try {
      const shadow = await iotda.getDeviceShadow();
      const body: ApiResponse<DeviceShadowResponse> = {
        success: true,
        data: shadow,
        timestamp: new Date().toISOString(),
      };
      res.json(body);
    } catch (err) {
      next(err);
    }
  });

  /**
   * GET /api/device/light
   * Returns light-specific state only.
   */
  router.get('/light', async (_req, res, next) => {
    try {
      const shadow = await iotda.getDeviceShadow();
      const body: ApiResponse<DeviceShadowResponse['light']> = {
        success: true,
        data: shadow.light,
        timestamp: new Date().toISOString(),
      };
      res.json(body);
    } catch (err) {
      next(err);
    }
  });

  /**
   * POST /api/device/light
   * Body: { switch: 'on'|'off', mode?: 'auto'|'manual' }
   *
   * 通过 MQTT 上报 LightService 属性到华为云。
   */
  router.post('/light', async (req, res, next) => {
    try {
      const { switch: sw, mode } = req.body;
      if (!sw || !['on', 'off'].includes(sw)) {
        throw new AppError('Invalid "switch" value. Must be "on" or "off".', 400);
      }
      if (mode && !['auto', 'manual'].includes(mode)) {
        throw new AppError('Invalid "mode" value. Must be "auto" or "manual".', 400);
      }

      if (mqtt?.isConnected()) {
        await mqtt.reportProperties('LightService', {
          LightState: sw === 'on' ? 'ON' : 'OFF',
          LightMode: (mode === 'auto' ? 'AUTO' : 'MANUAL'),
        });
      } else {
        // Fallback to REST message downlink
        await iotda.controlLight({ switch: sw, mode });
      }

      const body: ApiResponse<null> = {
        success: true,
        data: null,
        timestamp: new Date().toISOString(),
      };
      res.json(body);
    } catch (err) {
      next(err);
    }
  });

  /**
   * GET /api/device/fan
   * Returns fan-specific state only.
   */
  router.get('/fan', async (_req, res, next) => {
    try {
      const shadow = await iotda.getDeviceShadow();
      const body: ApiResponse<DeviceShadowResponse['fan']> = {
        success: true,
        data: shadow.fan,
        timestamp: new Date().toISOString(),
      };
      res.json(body);
    } catch (err) {
      next(err);
    }
  });

  /**
   * POST /api/device/fan
   * Body: { speed: 0|1|2|3|4 }
   *
   * 通过 MQTT 上报 FanService 属性到华为云。
   */
  router.post('/fan', async (req, res, next) => {
    try {
      const { speed } = req.body;
      if (typeof speed !== 'number' || speed < 0 || speed > 4 || !Number.isInteger(speed)) {
        throw new AppError('Invalid "speed" value. Must be an integer 0-4.', 400);
      }

      // PWM mapping: 0→0%, 1→25%, 2→50%, 3→75%, 4→100%
      const pwm = speed * 25;

      if (mqtt?.isConnected()) {
        await mqtt.reportProperties('FanService', {
          FanLevel: speed,
          FanDuty: pwm,
        });
      } else {
        // Fallback to REST message downlink
        await iotda.controlFan({ speed });
      }

      const body: ApiResponse<null> = {
        success: true,
        data: null,
        timestamp: new Date().toISOString(),
      };
      res.json(body);
    } catch (err) {
      next(err);
    }
  });

  /**
   * GET /api/device/alarm
   * Returns alarm-specific state only.
   */
  router.get('/alarm', async (_req, res, next) => {
    try {
      const shadow = await iotda.getDeviceShadow();
      const body: ApiResponse<DeviceShadowResponse['alarm']> = {
        success: true,
        data: shadow.alarm,
        timestamp: new Date().toISOString(),
      };
      res.json(body);
    } catch (err) {
      next(err);
    }
  });

  /**
   * POST /api/device/alarm/reset
   * Resets the alarm state.
   *
   * 通过 MQTT 上报 AlarmService 属性到华为云。
   */
  router.post('/alarm/reset', async (_req, res, next) => {
    try {
      if (mqtt?.isConnected()) {
        await mqtt.reportProperties('AlarmService', {
          AlarmState: 'NORMAL',
        });
      } else {
        // Fallback to REST message downlink
        await iotda.resetAlarm();
      }

      const body: ApiResponse<null> = {
        success: true,
        data: null,
        timestamp: new Date().toISOString(),
      };
      res.json(body);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
