<template>
  <aside
    class="app-sidebar"
    :class="{
      'app-sidebar--collapsed': collapsed && !isMobile,
      'app-sidebar--open': open && isMobile,
    }"
  >
    <!-- Logo area -->
    <div class="app-sidebar__logo">
      <el-icon :size="28"><HomeFilled /></el-icon>
      <span v-show="!collapsed || isMobile" class="app-sidebar__logo-text">SmartHome</span>
    </div>

    <!-- Navigation -->
    <el-menu
      :default-active="activeRoute"
      :collapse="collapsed && !isMobile"
      :router="true"
      background-color="transparent"
      text-color="var(--text-sidebar)"
      active-text-color="var(--text-sidebar-active)"
      class="app-sidebar__menu"
      @select="handleSelect"
    >
      <el-menu-item index="/">
        <el-icon><Monitor /></el-icon>
        <template #title>Dashboard</template>
      </el-menu-item>
      <el-menu-item index="/light">
        <el-icon><Sunny /></el-icon>
        <template #title>Light Control</template>
      </el-menu-item>
      <el-menu-item index="/fan">
        <el-icon><WindPower /></el-icon>
        <template #title>Fan Control</template>
      </el-menu-item>
      <el-menu-item index="/alarm">
        <el-icon><WarningFilled /></el-icon>
        <template #title>Alarm</template>
      </el-menu-item>
    </el-menu>

    <!-- Footer -->
    <div class="app-sidebar__footer" v-show="!collapsed || isMobile">
      <span class="app-sidebar__version">v1.0.0</span>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const props = defineProps<{
  collapsed: boolean;
  open: boolean;
  isMobile: boolean;
}>();

const emit = defineEmits<{
  toggle: [];
  close: [];
}>();

const route = useRoute();
const activeRoute = computed(() => route.path);

function handleSelect() {
  if (props.isMobile) {
    emit('close');
  }
}
</script>

<style scoped>
.app-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--sidebar-width);
  background: var(--bg-sidebar);
  display: flex;
  flex-direction: column;
  z-index: 100;
  transition: width var(--transition-normal), transform var(--transition-normal);
  overflow: hidden;
}

.app-sidebar--collapsed {
  width: var(--sidebar-collapsed-width);
}

/* Mobile: hidden off-screen */
@media (max-width: 767px) {
  .app-sidebar {
    transform: translateX(-100%);
    width: var(--sidebar-width);
  }

  .app-sidebar--open {
    transform: translateX(0);
  }
}

.app-sidebar__logo {
  height: var(--header-height);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 20px;
  color: var(--text-sidebar-active);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
}

.app-sidebar__logo-text {
  font-size: 1.1rem;
  font-weight: 700;
  white-space: nowrap;
}

.app-sidebar__menu {
  flex: 1;
  border-right: 0 !important;
  padding-top: 8px;
  overflow-y: auto;
}

.app-sidebar__menu .el-menu-item {
  margin: 2px 8px;
  border-radius: 6px;
  min-height: 44px;
  line-height: 44px;
}

.app-sidebar__menu .el-menu-item:hover {
  background: var(--bg-sidebar-hover) !important;
}

.app-sidebar__menu .el-menu-item.is-active {
  background: var(--color-primary) !important;
  color: #fff !important;
}

.app-sidebar__footer {
  padding: 12px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
}

.app-sidebar__version {
  font-size: 0.75rem;
  color: var(--text-secondary);
}
</style>
