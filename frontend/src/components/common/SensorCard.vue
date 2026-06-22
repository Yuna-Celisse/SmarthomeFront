<template>
  <el-card class="sensor-card" shadow="hover">
    <template #header>
      <div class="sensor-card__header">
        <el-icon class="sensor-card__icon" :size="18">
          <component :is="icon" />
        </el-icon>
        <span class="sensor-card__title">{{ title }}</span>
      </div>
    </template>

    <!-- Loading state -->
    <el-skeleton v-if="loading" :rows="2" animated />

    <!-- Error state -->
    <el-alert
      v-else-if="error"
      :title="error"
      type="error"
      show-icon
      :closable="false"
      class="sensor-card__alert"
    />

    <!-- Data state -->
    <div v-else class="sensor-card__body">
      <span class="sensor-card__value">{{ value }}</span>
      <span v-if="unit" class="sensor-card__unit">{{ unit }}</span>
    </div>
  </el-card>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
  icon: string;
  value: string;
  unit?: string;
  loading?: boolean;
  error?: string | null;
}>();
</script>

<style scoped>
.sensor-card {
  height: 100%;
}

.sensor-card__header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.sensor-card__icon {
  color: var(--color-primary);
}

.sensor-card__body {
  display: flex;
  align-items: baseline;
  gap: 4px;
  padding: 4px 0;
}

.sensor-card__value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.2;
}

.sensor-card__unit {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.sensor-card__alert {
  margin: 0;
}
</style>
