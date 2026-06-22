<template>
  <div class="app-layout" :class="{ 'app-layout--mobile': isMobile, 'app-layout--collapsed': sidebarCollapsed && !isMobile }">
    <!-- Mobile overlay mask -->
    <div
      v-if="isMobile && sidebarOpen"
      class="app-layout__overlay"
      @click="closeSidebar"
    />

    <!-- Sidebar -->
    <AppSidebar
      :collapsed="sidebarCollapsed"
      :open="sidebarOpen"
      :is-mobile="isMobile"
      @toggle="toggleSidebar"
      @close="closeSidebar"
    />

    <!-- Main area -->
    <div class="app-layout__main">
      <AppHeader
        :is-mobile="isMobile"
        :collapsed="sidebarCollapsed"
        @toggle-sidebar="toggleSidebar"
      />
      <main class="app-layout__content">
        <router-view v-slot="{ Component }">
          <transition name="page" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import AppSidebar from './AppSidebar.vue';
import AppHeader from './AppHeader.vue';
import { useResponsive } from '@/composables/useResponsive';

const { isMobile } = useResponsive();

const sidebarCollapsed = ref(false);
const sidebarOpen = ref(false);

function toggleSidebar() {
  if (isMobile.value) {
    sidebarOpen.value = !sidebarOpen.value;
  } else {
    sidebarCollapsed.value = !sidebarCollapsed.value;
  }
}

function closeSidebar() {
  sidebarOpen.value = false;
}
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
}

.app-layout__overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 90;
}

.app-layout__main {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: var(--sidebar-width);
  transition: margin-left var(--transition-normal);
}

.app-layout--collapsed .app-layout__main {
  margin-left: var(--sidebar-collapsed-width);
}

.app-layout--mobile .app-layout__main {
  margin-left: 0;
}

.app-layout__content {
  flex: 1;
  padding: 20px;
  margin-top: var(--header-height);
}

@media (max-width: 767px) {
  .app-layout__content {
    padding: 12px;
  }
}
</style>
