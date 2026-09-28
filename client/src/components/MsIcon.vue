<template>
  <span class="material-symbols-outlined" :style="styleObj"><slot>{{ name }}</slot></span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, default: '' },
  size: { type: [Number, String], default: 20 },
  fill: { type: Boolean, default: false }
})

const styleObj = computed(() => ({
  fontSize: `${props.size}px`,
  fontVariationSettings: `'FILL' ${props.fill ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 24`
}))
</script>
