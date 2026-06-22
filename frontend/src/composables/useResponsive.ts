import { ref, onMounted, onUnmounted } from 'vue';

export function useResponsive() {
  const isMobile = ref(false);
  const isTablet = ref(false);

  const mobileQuery = window.matchMedia('(max-width: 767px)');
  const tabletQuery = window.matchMedia('(min-width: 768px) and (max-width: 1199px)');

  function handleChange() {
    isMobile.value = mobileQuery.matches;
    isTablet.value = tabletQuery.matches;
  }

  onMounted(() => {
    handleChange();
    mobileQuery.addEventListener('change', handleChange);
    tabletQuery.addEventListener('change', handleChange);
  });

  onUnmounted(() => {
    mobileQuery.removeEventListener('change', handleChange);
    tabletQuery.removeEventListener('change', handleChange);
  });

  return { isMobile, isTablet };
}
