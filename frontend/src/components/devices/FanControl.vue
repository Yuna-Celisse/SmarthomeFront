<template>
  <div class="fan-control">
    <!-- Current speed display -->
    <div class="fan-control__speed-display">
      <span class="fan-control__speed-label">Fan Speed</span>
      <el-tag
        :type="speedTagType"
        size="large"
        effect="dark"
        class="fan-control__speed-tag"
      >
        {{ fanSpeedLabel(fan.speed) }}
      </el-tag>
    </div>

    <!-- Slider -->
    <div class="fan-control__slider">
      <el-slider
        v-model="sliderValue"
        :min="0"
        :max="4"
        :step="1"
        :marks="speedMarks"
        :disabled="disabled"
        :show-tooltip="true"
        :format-tooltip="(v: number) => fanSpeedLabel(v as number)"
        @mousedown="isDragging = true"
        @change="handleSpeedChange"
      />
    </div>

    <!-- Quick buttons -->
    <div class="fan-control__buttons">
      <el-button
        v-for="s in speeds"
        :key="s.value"
        :type="fan.speed === s.value ? 'primary' : 'default'"
        :disabled="disabled"
        size="small"
        @click="handleSpeedChange(s.value)"
      >
        {{ s.label }}
      </el-button>
    </div>

    <!-- PWM duty display -->
    <div class="fan-control__pwm">
      <span class="fan-control__pwm-label">PWM Duty</span>
      <el-progress
        :percentage="fan.pwm ?? 0"
        :color="pwmColor"
        :stroke-width="10"
      >
        <span class="fan-control__pwm-value">{{ fan.pwm ?? 0 }}%</span>
      </el-progress>
    </div>

    <!-- Temperature & humidity -->
    <div class="fan-control__env">
      <div class="fan-control__env-item">
        <el-icon><Thermometer /></el-icon>
        <span>{{ formatTemp(fan.temperature) }}</span>
      </div>
      <div class="fan-control__env-item">
        <el-icon><Opportunity /></el-icon>
        <span>{{ formatHumidity(fan.humidity) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FanState } from '@/api/types';
import { useDeviceStore } from '@/stores/deviceStore';
import { fanSpeedLabel } from '@/utils/format';
import { formatTemp, formatHumidity } from '@/utils/format';
import { ElMessage } from 'element-plus';
import { computed, ref, watch } from 'vue';

const props = defineProps<{
  fan: FanState;
  disabled: boolean;
}>();

const store = useDeviceStore();

// Local slider value to avoid jump-back during drag
const sliderValue = ref(props.fan.speed);
const isDragging = ref(false);

// Sync from store when not interacting
watch(() => props.fan.speed, (val) => {
  if (!isDragging.value) {
    sliderValue.value = val;
  }
});

const speeds = [
  { value: 0, label: 'OFF' },
  { value: 1, label: 'LOW' },
  { value: 2, label: 'MED' },
  { value: 3, label: 'HIGH' },
  { value: 4, label: 'MAX' },
];

const speedMarks: Record<number, string> = {
  0: 'OFF',
  1: 'LOW',
  2: 'MED',
  3: 'HIGH',
  4: 'MAX',
};

const speedTagType = computed(() => {
  const types = ['info', 'success', '', 'warning', 'danger'] as const;
  return types[props.fan.speed] || 'info';
});

const pwmColor = computed(() => {
  const p = props.fan.pwm ?? 0;
  if (p >= 75) return '#f56c6c';
  if (p >= 50) return '#e6a23c';
  if (p >= 25) return '#409eff';
  return '#67c23a';
});

async function handleSpeedChange(value: number) {
  isDragging.value = false;
  sliderValue.value = value;
  try {
    await store.setFanSpeed(value as number);
    ElMessage.success(`Fan speed set to ${fanSpeedLabel(value as number)}`);
  } catch (err: any) {
    ElMessage.error(err.message || 'Failed to change fan speed');
  }
}
</script>

<style scoped>
.fan-control__speed-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0 16px;
}

.fan-control__speed-label {
  font-size: 0.9rem;
  color: var(--text-regular);
}

.fan-control__speed-tag {
  font-size: 1rem;
  padding: 6px 16px;
}

.fan-control__slider {
  padding: 8px 8px 24px;
}

.fan-control__buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
  padding-bottom: 12px;
}

.fan-control__pwm {
  padding: 8px 0 4px;
}

.fan-control__pwm-label {
  font-size: 0.8rem;
  color: var(--text-secondary);
  display: block;
  margin-bottom: 6px;
}

.fan-control__pwm-value {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-primary);
}

.fan-control__env {
  display: flex;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
}

.fan-control__env-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.9rem;
  color: var(--text-regular);
}
</style>
