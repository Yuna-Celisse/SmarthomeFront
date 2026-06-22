<template>
  <header class="app-header" :class="{ 'app-header--collapsed': collapsed && !isMobile, 'app-header--mobile': isMobile }">
    <div class="app-header__left">
      <el-button
        class="hamburger"
        :icon="isMobile ? 'Menu' : 'Expand'"
        text
        @click="$emit('toggleSidebar')"
      />
      <h1 class="app-header__title">{{ pageTitle }}</h1>
    </div>
    <div class="app-header__right">
      <ConnectionBadge />
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import ConnectionBadge from '@/components/common/ConnectionBadge.vue';

defineProps<{
  isMobile: boolean;
  collapsed: boolean;
}>();

defineEmits<{
  toggleSidebar: [];
}>();

const route = useRoute();
const pageTitle = computed(() => (route.meta.title as string) || 'SmartHome');
</script>

<style scoped>
.app-header {
  position: fixed;
  top: 0;
  right: 0;
  left: var(--sidebar-width);
  height: var(--header-height);
  background: var(--bg-header);
  border-bottom: 1px solid var(--border-color);
  box-shadow: var(--shadow-header);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 80;
  transition: left var(--transition-normal);
}

.app-header--collapsed {
  left: var(--sidebar-collapsed-width);
}

.app-header--mobile {
  left: 0;
}

.app-header__left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hamburger {
  font-size: 20px;
}

.app-header__title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.app-header__right {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
