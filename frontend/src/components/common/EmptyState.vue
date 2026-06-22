<template>
  <div class="empty-state">
    <el-icon class="empty-state__icon" :size="48"><InfoFilled /></el-icon>
    <p class="empty-state__text">{{ message }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  message?: string;
}>(), {
  message: 'No data available',
});
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
}

.empty-state__icon {
  color: var(--text-placeholder);
  margin-bottom: 12px;
}

.empty-state__text {
  color: var(--text-secondary);
  font-size: 0.95rem;
  margin: 0 0 16px;
}
</style>
