<template>
  <div class="dashboard">
    <h2 class="page-title">Dashboard</h2>

    <ErrorAlert
      :message="store.error"
      :retry="true"
      @retry="store.fetchShadow()"
      @dismiss="store.error = null"
      class="dashboard__error"
    />

    <!-- Sensor cards row -->
    <el-row :gutter="16" class="dashboard__row">
      <el-col :xs="12" :sm="12" :md="8" :lg="8">
        <SensorCard
          title="Temperature"
          icon="Thermometer"
          :value="formatTemp(store.fan.temperature)"
          unit="BME280"
          :loading="store.loading && !store.lastSeen"
        />
      </el-col>
      <el-col :xs="12" :sm="12" :md="8" :lg="8">
        <SensorCard
          title="Humidity"
          icon="Opportunity"
          :value="formatHumidity(store.fan.humidity)"
          unit="BME280"
          :loading="store.loading && !store.lastSeen"
        />
      </el-col>
      <el-col :xs="12" :sm="12" :md="8" :lg="8">
        <SensorCard
          title="Ambient Light"
          icon="Sunny"
          :value="formatLux(store.light.lux)"
          unit="OPT3001"
          :loading="store.loading && !store.lastSeen"
        />
      </el-col>
    </el-row>

    <!-- Gyroscope card -->
    <el-row :gutter="16" class="dashboard__row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="dashboard__card-header">
              <el-icon :size="18"><Connection /></el-icon>
              <span>Gyroscope (BMI160)</span>
            </div>
          </template>
          <div class="gyro-row">
            <div
              v-for="axis in gyroAxes"
              :key="axis.key"
              class="gyro-item"
              :class="{ 'gyro-item--warn': axis.alert }"
            >
              <span class="gyro-item__label">{{ axis.label }}</span>
              <span class="gyro-item__value">{{ formatGyro(axis.value) }}</span>
              <span class="gyro-item__unit">°/s</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Device quick controls row -->
    <el-row :gutter="16" class="dashboard__row">
      <el-col :xs="24" :sm="8" :md="8" :lg="8">
        <DeviceCard
          title="Light"
          icon="Sunny"
          :status-label="store.light.switch === 'on' ? `${store.light.mode.toUpperCase()}` : 'OFF'"
          :status-type="store.light.switch === 'on' ? 'success' : 'info'"
          :loading="store.loading && !store.lastSeen"
        >
          <LightControl
            :light="store.light"
            :disabled="!store.isOnline"
          />
        </DeviceCard>
      </el-col>
      <el-col :xs="24" :sm="8" :md="8" :lg="8">
        <DeviceCard
          title="Fan"
          icon="WindPower"
          :status-label="fanSpeedLabel(store.fan.speed)"
          :status-type="store.fan.speed > 0 ? 'warning' : 'info'"
          :loading="store.loading && !store.lastSeen"
        >
          <FanControl
            :fan="store.fan"
            :disabled="!store.isOnline"
          />
        </DeviceCard>
      </el-col>
      <el-col :xs="24" :sm="8" :md="8" :lg="8">
        <DeviceCard
          title="Alarm"
          icon="WarningFilled"
          :status-label="store.alarm.triggered ? 'TRIGGERED' : 'CLEAR'"
          :status-type="store.alarm.triggered ? 'danger' : 'success'"
          :loading="store.loading && !store.lastSeen"
        >
          <AlarmControl
            :alarm="store.alarm"
            :disabled="!store.isOnline"
          />
        </DeviceCard>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { useDeviceStore } from '@/stores/deviceStore';
import { useSensorStore } from '@/stores/sensorStore';
import SensorCard from '@/components/common/SensorCard.vue';
import DeviceCard from '@/components/common/DeviceCard.vue';
import ErrorAlert from '@/components/common/ErrorAlert.vue';
import LightControl from '@/components/devices/LightControl.vue';
import FanControl from '@/components/devices/FanControl.vue';
import AlarmControl from '@/components/devices/AlarmControl.vue';
import { usePolling } from '@/composables/usePolling';
import { formatTemp, formatHumidity, formatLux, formatGyro, fanSpeedLabel } from '@/utils/format';

const store = useDeviceStore();
const sensorStore = useSensorStore();

const THRESHOLD = 150;

const gyroAxes = computed(() => [
  { key: 'X', label: 'X', value: store.alarm.gyro.x, alert: Math.abs(store.alarm.gyro.x) >= THRESHOLD },
  { key: 'Y', label: 'Y', value: store.alarm.gyro.y, alert: Math.abs(store.alarm.gyro.y) >= THRESHOLD },
  { key: 'Z', label: 'Z', value: store.alarm.gyro.z, alert: Math.abs(store.alarm.gyro.z) >= THRESHOLD },
]);

const { start, stop } = usePolling(async () => {
  await store.fetchShadow();
  // Append to history
  if (store.lastSeen) {
    sensorStore.appendPoint(
      store.fan.temperature,
      store.fan.humidity,
      store.light.lux,
    );
  }
}, 3000);

onMounted(start);
onUnmounted(stop);
</script>

<style scoped>
.dashboard {
  max-width: 1400px;
  margin: 0 auto;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 20px;
  color: var(--text-primary);
}

.dashboard__error {
  margin-bottom: 16px;
}

.dashboard__row {
  margin-bottom: 16px;
}

.dashboard__card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.gyro-row {
  display: flex;
  gap: 12px;
}

.gyro-item {
  flex: 1;
  text-align: center;
  padding: 16px 8px;
  background: var(--bg-page);
  border-radius: var(--border-radius);
  transition: background var(--transition-fast);
}

.gyro-item--warn {
  background: #fef0f0;
}

.gyro-item__label {
  display: block;
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin-bottom: 6px;
  font-weight: 600;
}

.gyro-item__value {
  font-size: 1.4rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
}

.gyro-item--warn .gyro-item__value {
  color: var(--color-danger);
}

.gyro-item__unit {
  display: block;
  font-size: 0.7rem;
  color: var(--text-placeholder);
  margin-top: 2px;
}
</style>
