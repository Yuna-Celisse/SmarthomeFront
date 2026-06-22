<template>
  <el-card class="device-card" shadow="hover">
    <template #header>
      <div class="device-card__header">
        <el-icon class="device-card__icon" :size="18">
          <component :is="icon" />
        </el-icon>
        <span class="device-card__title">{{ title }}</span>
        <el-tag
          v-if="statusLabel"
          :type="statusType"
          size="small"
          class="device-card__status"
        >
          {{ statusLabel }}
        </el-tag>
      </div>
    </template>

    <!-- Loading state -->
    <el-skeleton v-if="loading" :rows="3" animated />

    <!-- Error state -->
    <el-alert
      v-else-if="error"
      :title="error"
      type="error"
      show-icon
      :closable="false"
    />

    <!-- Content -->
    <div v-else class="device-card__body">
      <slot />
    </div>
  </el-card>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
  icon: string;
  statusLabel?: string;
  statusType?: 'success' | 'warning' | 'danger' | 'info';
  loading?: boolean;
  error?: string | null;
}>();
</script>

<style scoped>
.device-card {
  height: 100%;
}

.device-card__header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.device-card__icon {
  color: var(--color-primary);
}

.device-card__status {
  margin-left: auto;
}

.device-card__body {
  padding: 4px 0;
}
</style>
