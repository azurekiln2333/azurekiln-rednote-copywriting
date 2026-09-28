<template>
  <div class="toast-host">
      <div v-for="t in appStore.toasts" :key="t.id" class="toast" :class="t.type">
        <MsIcon v-if="t.type === 'success'" name="check_circle" :size="18" />
        <MsIcon v-else-if="t.type === 'error'" name="error" :size="18" />
        <MsIcon v-else name="info" :size="18" />
        <span>{{ t.message }}</span>
      </div>
  </div>
</template>

<script setup>
import MsIcon from './MsIcon.vue'
import { appStore } from '../store/app'
</script>
