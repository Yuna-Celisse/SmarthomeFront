<template>
  <div class="alarm-control">
    <!-- Alarm status banner -->
    <div
      class="alarm-control__banner"
      :class="{ 'alarm-control__banner--active': alarm.triggered }"
    >
      <el-icon :size="28">
        <WarningFilled v-if="alarm.triggered" class="alarm-pulse" />
        <CircleCheckFilled v-else />
      </el-icon>
      <span class="alarm-control__banner-text">
        {{ alarm.triggered ? '⚠️ ALARM TRIGGERED — Vibration detected!' : 'System Normal' }}
      </span>
    </div>

    <!-- Gyroscope readings -->
    <div class="alarm-control__gyro">
      <div
        v-for="axis in axes"
        :key="axis.key"
        class="alarm-control__gyro-item"
        :class="{ 'alarm-control__gyro-item--alert': isAxisAlert(axis.value) }"
      >
        <span class="alarm-control__gyro-label">{{ axis.label }}</span>
        <span class="alarm-control__gyro-value">{{ formatGyro(axis.value) }}</span>
      </div>
    </div>

    <!-- Reset button -->
    <div class="alarm-control__actions">
      <el-popconfirm
        title="Reset the alarm state?"
        confirm-button-text="Yes, Reset"
        cancel-button-text="Cancel"
        @confirm="handleReset"
      >
        <template #reference>
          <el-button
            type="danger"
            :disabled="disabled || !alarm.triggered"
            :loading="resetting"
            size="large"
            round
          >
            <el-icon><Bell /></el-icon>
            Reset Alarm
          </el-button>
        </template>
      </el-popconfirm>
    </div>

    <el-alert
      v-if="alarm.vibrating && !alarm.triggered"
      title="Vibration detected below threshold — monitoring"
      type="warning"
      :closable="false"
      class="alarm-control__hint"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { AlarmState } from '@/api/types';
import { useDeviceStore } from '@/stores/deviceStore';
import { formatGyro } from '@/utils/format';
import { ElMessage } from 'element-plus';

const props = defineProps<{
  alarm: AlarmState;
  disabled: boolean;
}>();

const store = useDeviceStore();
const resetting = ref(false);

const THRESHOLD = 150; // deg/s — matches firmware threshold

const axes = [
  { key: 'x', label: 'Gyro X', value: props.alarm.gyro.x },
  { key: 'y', label: 'Gyro Y', value: props.alarm.gyro.y },
  { key: 'z', label: 'Gyro Z', value: props.alarm.gyro.z },
];

function isAxisAlert(value: number): boolean {
  return Math.abs(value) >= THRESHOLD;
}

async function handleReset() {
  resetting.value = true;
  try {
    await store.resetAlarm();
    ElMessage.success('Alarm reset successfully');
  } catch (err: any) {
    ElMessage.error(err.message || 'Failed to reset alarm');
  } finally {
    resetting.value = false;
  }
}
</script>

<style scoped>
.alarm-control__banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  border-radius: var(--border-radius);
  background: #f0f9eb;
  color: var(--color-success);
  transition: all var(--transition-normal);
  margin-bottom: 16px;
}

.alarm-control__banner--active {
  background: #fef0f0;
  color: var(--color-danger);
}

.alarm-control__banner-text {
  font-size: 1rem;
  font-weight: 600;
}

.alarm-pulse {
  animation: alarm-pulse 0.8s ease-in-out infinite;
}

@keyframes alarm-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.15); }
}

.alarm-control__gyro {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.alarm-control__gyro-item {
  flex: 1;
  text-align: center;
  padding: 12px 8px;
  background: var(--bg-page);
  border-radius: var(--border-radius);
  transition: background var(--transition-fast);
}

.alarm-control__gyro-item--alert {
  background: #fef0f0;
}

.alarm-control__gyro-label {
  display: block;
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.alarm-control__gyro-value {
  font-size: 1.1rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
}

.alarm-control__gyro-item--alert .alarm-control__gyro-value {
  color: var(--color-danger);
}

.alarm-control__actions {
  text-align: center;
}

.alarm-control__hint {
  margin-top: 12px;
}
</style>
