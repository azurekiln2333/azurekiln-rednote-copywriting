<template>
  <Teleport to="body">
    <div v-if="open" class="modal-overlay" @mousedown.self="$emit('close')">
      <div class="modal" :style="{ maxWidth: maxWidth }" role="dialog" aria-modal="true">
        <div class="modal-head">
          <h3 class="t-headline-md">{{ title }}</h3>
          <button class="icon-btn" aria-label="Close" @click="$emit('close')">
            <MsIcon name="close" :size="20" />
          </button>
        </div>
        <div class="modal-body">
          <slot />
        </div>
        <div v-if="$slots.footer" class="modal-foot">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { watch } from 'vue'
import MsIcon from './MsIcon.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  maxWidth: { type: String, default: '560px' }
})
const emit = defineEmits(['close'])

function onKey(e) {
  if (e.key === 'Escape') emit('close')
}
watch(() => props.open, (v) => {
  if (v) {
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
  } else {
    document.removeEventListener('keydown', onKey)
    document.body.style.overflow = ''
  }
})
</script>
