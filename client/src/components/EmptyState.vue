<template>
  <div class="empty-state" :style="{ padding: compact ? '28px 16px' : undefined }">
    <div class="es-icon"><MsIcon :name="icon" :size="30" /></div>
    <p class="t-label-md" style="color: var(--md-on-surface-variant)">{{ title }}</p>
    <p v-if="hint" class="t-body-sm" style="max-width: 380px">{{ hint }}</p>
    <slot />
  </div>
</template>

<script setup>
import MsIcon from './MsIcon.vue'
defineProps({
  icon: { type: String, default: 'draft' },
  title: { type: String, default: 'Nothing here yet' },
  hint: { type: String, default: '' },
  compact: { type: Boolean, default: false }
})
</script>
