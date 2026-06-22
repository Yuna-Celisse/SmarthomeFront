import { defineStore } from 'pinia';
import { ref } from 'vue';

const MAX_HISTORY = 50;

export const useSensorStore = defineStore('sensor', () => {
  const temperatureHistory = ref<number[]>([]);
  const humidityHistory = ref<number[]>([]);
  const luxHistory = ref<number[]>([]);
  const timestamps = ref<string[]>([]);

  /** Append a single data point from current device state. */
  function appendPoint(temp: number | null, hum: number | null, lux: number) {
    const t = new Date().toLocaleTimeString('zh-CN', { hour12: false });

    temperatureHistory.value = [...temperatureHistory.value.slice(-(MAX_HISTORY - 1)), temp ?? 0];
    humidityHistory.value = [...humidityHistory.value.slice(-(MAX_HISTORY - 1)), hum ?? 0];
    luxHistory.value = [...luxHistory.value.slice(-(MAX_HISTORY - 1)), lux];
    timestamps.value = [...timestamps.value.slice(-(MAX_HISTORY - 1)), t];
  }

  function clearHistory() {
    temperatureHistory.value = [];
    humidityHistory.value = [];
    luxHistory.value = [];
    timestamps.value = [];
  }

  return {
    temperatureHistory,
    humidityHistory,
    luxHistory,
    timestamps,
    appendPoint,
    clearHistory,
  };
});
