<template>
  <div class="light-control">
    <!-- Switch -->
    <div class="light-control__row">
      <span class="light-control__label">Light</span>
      <el-switch
        :model-value="light.switch === 'on'"
        active-text="ON"
        inactive-text="OFF"
        :disabled="disabled"
        :loading="loading"
        @change="handleToggle"
      />
    </div>

    <!-- Mode -->
    <div class="light-control__row">
      <span class="light-control__label">Mode</span>
      <el-radio-group
        :model-value="light.mode"
        :disabled="disabled"
        size="small"
        @change="handleModeChange"
      >
        <el-radio-button value="auto">Auto</el-radio-button>
        <el-radio-button value="manual">Manual</el-radio-button>
      </el-radio-group>
    </div>

    <!-- Current lux -->
    <div class="light-control__lux">
      <span class="light-control__lux-label">Ambient Light</span>
      <span class="light-control__lux-value">{{ formatLux(light.lux) }}</span>
    </div>

    <!-- Auto-mode hint -->
    <el-alert
      v-if="light.mode === 'auto'"
      title="Auto mode: light turns on when lux < 50, off when lux > 100"
      type="info"
      :closable="false"
      class="light-control__hint"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { LightState } from '@/api/types';
import { useDeviceStore } from '@/stores/deviceStore';
import { formatLux } from '@/utils/format';
import { ElMessage } from 'element-plus';

const props = defineProps<{
  light: LightState;
  disabled: boolean;
}>();

const store = useDeviceStore();
const loading = ref(false);

async function handleToggle(value: boolean) {
  loading.value = true;
  try {
    await store.setLight({
      switch: value ? 'on' : 'off',
    });
  } catch (err: any) {
    ElMessage.error(err.message || 'Failed to toggle light');
  } finally {
    loading.value = false;
  }
}

async function handleModeChange(value: 'auto' | 'manual') {
  loading.value = true;
  try {
    await store.setLight({
      switch: props.light.switch,
      mode: value,
    });
    ElMessage.success(`Mode set to ${value}`);
  } catch (err: any) {
    ElMessage.error(err.message || 'Failed to change mode');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.light-control__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
}

.light-control__row + .light-control__row {
  border-top: 1px solid var(--border-color);
}

.light-control__label {
  font-size: 0.9rem;
  color: var(--text-regular);
}

.light-control__lux {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 12px 0;
  border-top: 1px solid var(--border-color);
}

.light-control__lux-label {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.light-control__lux-value {
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--text-primary);
}

.light-control__hint {
  margin-top: 8px;
}
</style>
