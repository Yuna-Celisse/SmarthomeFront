<template>
  <div class="connection-badge" :class="`connection-badge--${status}`">
    <span class="connection-badge__dot" />
    <span class="connection-badge__text">{{ text }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useUiStore } from '@/stores/uiStore';
import axios from 'axios';

const ui = useUiStore();

const checking = ref(false);
const status = computed(() => {
  if (ui.backendOnline === null) return 'unknown';
  return ui.backendOnline ? 'online' : 'offline';
});

const text = computed(() => {
  switch (status.value) {
    case 'online': return 'Connected';
    case 'offline': return 'Disconnected';
    default: return 'Checking...';
  }
});

async function checkHealth() {
  if (checking.value) return;
  checking.value = true;
  try {
    const res = await axios.get('/api/health', { timeout: 5000 });
    ui.setBackendStatus(res.data?.success === true);
  } catch {
    ui.setBackendStatus(false);
  } finally {
    checking.value = false;
  }
}

onMounted(() => {
  checkHealth();
  // Periodic health check every 30s
  const timer = setInterval(checkHealth, 30000);
  // onMounted supports cleanup function return in <script setup>
  return () => clearInterval(timer);
});
</script>

<style scoped>
.connection-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  background: var(--bg-page);
}

.connection-badge__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.connection-badge--online .connection-badge__dot {
  background: var(--color-success);
  box-shadow: 0 0 4px var(--color-success);
}

.connection-badge--online .connection-badge__text {
  color: var(--color-success);
}

.connection-badge--offline .connection-badge__dot {
  background: var(--color-danger);
  box-shadow: 0 0 4px var(--color-danger);
}

.connection-badge--offline .connection-badge__text {
  color: var(--color-danger);
}

.connection-badge--unknown .connection-badge__dot {
  background: var(--color-warning);
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
</style>
