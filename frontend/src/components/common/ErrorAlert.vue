<template>
  <el-alert
    v-if="message"
    :title="message"
    :type="type"
    show-icon
    :closable="true"
    @close="$emit('dismiss')"
  >
    <template v-if="retry" #default>
      <el-button size="small" text type="primary" @click="$emit('retry')">
        Retry
      </el-button>
    </template>
  </el-alert>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  message?: string | null;
  type?: 'error' | 'warning' | 'info';
  retry?: boolean;
}>(), {
  type: 'error',
  retry: false,
});

defineEmits<{
  dismiss: [];
  retry: [];
}>();
</script>
