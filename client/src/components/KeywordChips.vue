<template>
  <div>
    <div class="flex flex-wrap gap-2 items-center">
      <span v-for="(kw, i) in modelValue" :key="kw + i" class="chip">
        {{ kw }}
        <button class="chip-x" :aria-label="`Remove ${kw}`" @click="remove(i)">
          <MsIcon name="close" :size="14" />
        </button>
      </span>
      <div class="add-wrap">
        <button
          v-if="!adding"
          class="add-btn"
          aria-label="Add keyword"
          @click="adding = true; $nextTick(() => $refs.kwInput?.focus())"
        >
          <MsIcon name="add" :size="14" />
        </button>
        <input
          v-else
          ref="kwInput"
          v-model="draft"
          class="kw-input"
          :placeholder="placeholder"
          @keydown.enter.prevent="commit"
          @keydown.esc="cancel"
          @blur="commit"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import MsIcon from './MsIcon.vue'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  placeholder: { type: String, default: 'keyword…' }
})
const emit = defineEmits(['update:modelValue'])

const adding = ref(false)
const draft = ref('')

function commit() {
  const v = draft.value.trim()
  if (v && !props.modelValue.includes(v) && props.modelValue.length < 8) {
    emit('update:modelValue', [...props.modelValue, v])
  }
  draft.value = ''
  adding.value = false
}
function cancel() {
  draft.value = ''
  adding.value = false
}
function remove(i) {
  const next = [...props.modelValue]
  next.splice(i, 1)
  emit('update:modelValue', next)
}
</script>

<style scoped>
.flex { display: flex; }
.flex-wrap { flex-wrap: wrap; }
.gap-2 { gap: 8px; }
.items-center { align-items: center; }
.add-wrap { display: inline-flex; align-items: center; }
.add-btn {
  width: 24px; height: 24px; border-radius: 50%;
  border: 1px dashed var(--accent); background: transparent; color: var(--accent);
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
  transition: background-color .15s ease;
}
.add-btn:hover { background: var(--accent-soft); }
.kw-input {
  width: 110px; border: 1px solid var(--accent-soft); border-radius: var(--radius-full);
  padding: 4px 12px; font-size: 12px; outline: none; background: var(--md-surface-bright);
}
.kw-input:focus { border-color: var(--accent); box-shadow: 0 0 0 2px rgba(26, 86, 219, .18); }
</style>
