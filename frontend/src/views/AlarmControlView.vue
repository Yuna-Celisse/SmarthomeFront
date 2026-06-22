<template>
  <div class="alarm-view">
    <h2 class="page-title">Alarm Monitor</h2>

    <ErrorAlert
      :message="store.error"
      :retry="true"
      @retry="store.fetchShadow()"
      @dismiss="store.error = null"
      class="alarm-view__error"
    />

    <!-- Alarm main status -->
    <el-row :gutter="16" class="alarm-view__row">
      <el-col :span="24">
        <DeviceCard
          title="Alarm Status"
          icon="WarningFilled"
          :status-label="store.alarm.triggered ? '⚠️ TRIGGERED' : '✓ CLEAR'"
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

    <!-- Gyro 3-axis live charts -->
    <el-row :gutter="16" class="alarm-view__row">
      <el-col :xs="24" :lg="8">
        <el-card shadow="hover">
          <template #header>
            <div class="alarm-view__chart-header">
              <span class="alarm-view__axis-badge axis-x">X</span>
              <span>Gyro X-Axis</span>
            </div>
          </template>
          <div class="alarm-view__gyro-value" :class="{ 'alarm-view__gyro-value--alert': isAlert(store.alarm.gyro.x) }">
            <span class="alarm-view__gyro-number">{{ formatGyro(store.alarm.gyro.x) }}</span>
            <span class="alarm-view__gyro-unit">°/s</span>
          </div>
          <el-progress
            :percentage="gyroPercent(Math.abs(store.alarm.gyro.x))"
            :color="gyroColor(Math.abs(store.alarm.gyro.x))"
            :show-text="false"
            :stroke-width="8"
          />
          <div class="alarm-view__threshold-label">
            Threshold: {{ THRESHOLD }} °/s
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="8">
        <el-card shadow="hover">
          <template #header>
            <div class="alarm-view__chart-header">
              <span class="alarm-view__axis-badge axis-y">Y</span>
              <span>Gyro Y-Axis</span>
            </div>
          </template>
          <div class="alarm-view__gyro-value" :class="{ 'alarm-view__gyro-value--alert': isAlert(store.alarm.gyro.y) }">
            <span class="alarm-view__gyro-number">{{ formatGyro(store.alarm.gyro.y) }}</span>
            <span class="alarm-view__gyro-unit">°/s</span>
          </div>
          <el-progress
            :percentage="gyroPercent(Math.abs(store.alarm.gyro.y))"
            :color="gyroColor(Math.abs(store.alarm.gyro.y))"
            :show-text="false"
            :stroke-width="8"
          />
          <div class="alarm-view__threshold-label">
            Threshold: {{ THRESHOLD }} °/s
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="8">
        <el-card shadow="hover">
          <template #header>
            <div class="alarm-view__chart-header">
              <span class="alarm-view__axis-badge axis-z">Z</span>
              <span>Gyro Z-Axis</span>
            </div>
          </template>
          <div class="alarm-view__gyro-value" :class="{ 'alarm-view__gyro-value--alert': isAlert(store.alarm.gyro.z) }">
            <span class="alarm-view__gyro-number">{{ formatGyro(store.alarm.gyro.z) }}</span>
            <span class="alarm-view__gyro-unit">°/s</span>
          </div>
          <el-progress
            :percentage="gyroPercent(Math.abs(store.alarm.gyro.z))"
            :color="gyroColor(Math.abs(store.alarm.gyro.z))"
            :show-text="false"
            :stroke-width="8"
          />
          <div class="alarm-view__threshold-label">
            Threshold: {{ THRESHOLD }} °/s
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { useDeviceStore } from '@/stores/deviceStore';
import DeviceCard from '@/components/common/DeviceCard.vue';
import ErrorAlert from '@/components/common/ErrorAlert.vue';
import AlarmControl from '@/components/devices/AlarmControl.vue';
import { usePolling } from '@/composables/usePolling';
import { formatGyro } from '@/utils/format';

const store = useDeviceStore();
const THRESHOLD = 150;

function isAlert(value: number): boolean {
  return Math.abs(value) >= THRESHOLD;
}

/** Map gyro value to progress bar 0-100 (capped at threshold). */
function gyroPercent(absValue: number): number {
  return Math.min(Math.round((absValue / THRESHOLD) * 100), 100);
}

function gyroColor(value: number): string {
  if (value >= THRESHOLD) return '#f56c6c';
  if (value >= THRESHOLD * 0.7) return '#e6a23c';
  return '#67c23a';
}

const { start, stop } = usePolling(async () => {
  await store.fetchShadow();
}, 2000); // Alarm needs faster polling

onMounted(start);
onUnmounted(stop);
</script>

<style scoped>
.alarm-view {
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 20px;
  color: var(--text-primary);
}

.alarm-view__error {
  margin-bottom: 16px;
}

.alarm-view__row {
  margin-bottom: 16px;
}

.alarm-view__chart-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.alarm-view__axis-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 700;
  color: #fff;
}

.axis-x { background: #f56c6c; }
.axis-y { background: #67c23a; }
.axis-z { background: #409eff; }

.alarm-view__gyro-value {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 6px;
  padding: 16px 0 12px;
  transition: color var(--transition-fast);
}

.alarm-view__gyro-value--alert {
  color: var(--color-danger);
}

.alarm-view__gyro-number {
  font-size: 2.2rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.alarm-view__gyro-unit {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.alarm-view__threshold-label {
  text-align: center;
  font-size: 0.75rem;
  color: var(--text-placeholder);
  margin-top: 8px;
}
</style>
