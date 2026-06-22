import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { deviceApi } from '@/api/deviceApi';
import type { LightState, FanState, AlarmState, LightCommand } from '@/api/types';

export const useDeviceStore = defineStore('device', () => {
  // ── State ──
  const deviceId = ref('');

  const light = ref<LightState>({
    switch: 'off',
    mode: 'manual',
    lux: 0,
  });

  const fan = ref<FanState>({
    speed: 0,
    pwm: 0,
    temperature: null,
    humidity: null,
  });

  const alarm = ref<AlarmState>({
    triggered: false,
    vibrating: false,
    gyro: { x: 0, y: 0, z: 0 },
  });

  const connectionStatus = ref<'connected' | 'disconnected' | 'unknown'>('unknown');
  const lastSeen = ref<string | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Track pending control actions to avoid premature shadow overwrite
  let pendingFanSpeed: { speed: number; ts: number } | null = null;
  let pendingLight: { sw: 'on' | 'off'; mode?: 'auto' | 'manual'; ts: number } | null = null;

  // ── Getters ──
  const isAnyActive = computed(() =>
    light.value.switch === 'on' ||
    fan.value.speed > 0 ||
    alarm.value.triggered,
  );

  const isOnline = computed(() => connectionStatus.value === 'connected');

  // ── Actions ──
  async function fetchShadow(): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
      const res = await deviceApi.getShadow();
      if (res.success && res.data) {
        const d = res.data;
        deviceId.value = d.device_id;
        // Respect pending control actions: don't overwrite optimistic values
        // until the device shadow confirms the change or enough time has passed.
        if (pendingFanSpeed && d.fan.speed === pendingFanSpeed.speed) {
          // Device confirmed our change — clear pending
          pendingFanSpeed = null;
        }
        if (pendingFanSpeed && Date.now() - pendingFanSpeed.ts < 15000) {
          // Keep optimistic fan speed, but update other fan fields
          fan.value = { ...d.fan, speed: pendingFanSpeed.speed };
        } else {
          pendingFanSpeed = null;
          fan.value = d.fan;
        }
        if (pendingLight) {
          const lightMatch = d.light.switch === pendingLight.sw &&
            (!pendingLight.mode || d.light.mode === pendingLight.mode);
          if (lightMatch || Date.now() - pendingLight.ts < 15000) {
            light.value = { ...d.light, switch: pendingLight.sw };
            if (pendingLight.mode) light.value.mode = pendingLight.mode;
            if (lightMatch) pendingLight = null;
          } else {
            pendingLight = null;
            light.value = d.light;
          }
        } else {
          light.value = d.light;
        }
        alarm.value = d.alarm;
        connectionStatus.value = d.connection_status;
        lastSeen.value = new Date().toISOString();
        console.log('[store] fetchShadow alarm:', JSON.stringify(d.alarm));
      } else {
        console.warn('[store] fetchShadow: success=false or no data', res);
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch device data';
      // Don't set disconnected on a single HTTP failure
    } finally {
      loading.value = false;
    }
  }

  async function setLight(params: LightCommand): Promise<void> {
    error.value = null;
    try {
      await deviceApi.controlLight(params);
      // Optimistic update
      light.value.switch = params.switch;
      if (params.mode) light.value.mode = params.mode;
      pendingLight = { sw: params.switch, mode: params.mode, ts: Date.now() };
      // Confirm after 4s, then 10s if still pending
      setTimeout(() => fetchShadow(), 4000);
      setTimeout(() => { if (pendingLight) fetchShadow(); }, 10000);
    } catch (err: any) {
      error.value = err.message || 'Failed to control light';
      throw err;
    }
  }

  async function setFanSpeed(speed: number): Promise<void> {
    error.value = null;
    try {
      await deviceApi.controlFan({ speed });
      fan.value.speed = speed;
      pendingFanSpeed = { speed, ts: Date.now() };
      // Confirm after 5s, then 12s if still pending
      setTimeout(() => fetchShadow(), 5000);
      setTimeout(() => { if (pendingFanSpeed) fetchShadow(); }, 12000);
    } catch (err: any) {
      error.value = err.message || 'Failed to control fan';
      throw err;
    }
  }

  async function resetAlarm(): Promise<void> {
    error.value = null;
    try {
      await deviceApi.resetAlarm();
      alarm.value.triggered = false;
      alarm.value.vibrating = false;
      // Confirm after 3s
      setTimeout(() => fetchShadow(), 3000);
    } catch (err: any) {
      error.value = err.message || 'Failed to reset alarm';
      throw err;
    }
  }

  return {
    deviceId,
    light,
    fan,
    alarm,
    connectionStatus,
    lastSeen,
    loading,
    error,
    isAnyActive,
    isOnline,
    fetchShadow,
    setLight,
    setFanSpeed,
    resetAlarm,
  };
});
