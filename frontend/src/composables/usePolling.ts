import { ref, onMounted, onUnmounted } from 'vue';

export function usePolling(fn: () => Promise<void>, intervalMs: number = 3000) {
  const isPolling = ref(false);
  let timer: ReturnType<typeof setInterval> | null = null;
  let visibilityHandler: (() => void) | null = null;

  function start() {
    if (isPolling.value) return;
    isPolling.value = true;
    // Run immediately on start
    fn();
    timer = setInterval(fn, intervalMs);
  }

  function stop() {
    isPolling.value = false;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  // Pause polling when tab is hidden to save bandwidth
  visibilityHandler = () => {
    if (document.hidden) {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    } else {
      // Resume when tab becomes visible
      if (isPolling.value && !timer) {
        fn(); // fetch immediately
        timer = setInterval(fn, intervalMs);
      }
    }
  };
  document.addEventListener('visibilitychange', visibilityHandler);

  onUnmounted(() => {
    stop();
    if (visibilityHandler) {
      document.removeEventListener('visibilitychange', visibilityHandler);
    }
  });

  return { isPolling, start, stop };
}
