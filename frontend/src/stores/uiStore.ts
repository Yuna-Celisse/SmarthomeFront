import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUiStore = defineStore('ui', () => {
  const sidebarCollapsed = ref(false);
  const backendOnline = ref<boolean | null>(null);
  const lastHealthCheck = ref<string | null>(null);

  function setBackendStatus(online: boolean) {
    backendOnline.value = online;
    lastHealthCheck.value = new Date().toISOString();
  }

  return {
    sidebarCollapsed,
    backendOnline,
    lastHealthCheck,
    setBackendStatus,
  };
});
