<template>
  <div ref="wrap" class="rich-editor" :class="{ 'is-empty': isEmpty }">
    <!-- Floating formatting toolbar (appears on text selection, like the demo) -->
    <div
      v-show="toolbar.visible"
      class="fmt-toolbar"
      :style="{ top: toolbar.top + 'px', left: toolbar.left + 'px' }"
      @mousedown.prevent
    >
      <button class="ft-btn" title="Bold" @click="cmd('bold')"><span class="ft-b">B</span></button>
      <button class="ft-btn" title="Italic" @click="cmd('italic')"><span class="ft-i">I</span></button>
      <button class="ft-btn" title="Underline" @click="cmd('underline')"><span class="ft-u">U</span></button>
      <div class="ft-sep" />
      <button class="ft-btn" title="Bullet list" @click="cmd('insertUnorderedList')">
        <MsIcon name="format_list_bulleted" :size="16" />
      </button>
      <button class="ft-btn" title="Clear formatting" @click="cmd('removeFormat')">
        <MsIcon name="format_clear" :size="16" />
      </button>
    </div>

    <div
      ref="editor"
      class="editor-surface prose"
      contenteditable="true"
      :data-placeholder="placeholder"
      spellcheck="false"
      @input="onInput"
      @mouseup="onSelectionChange"
      @keyup="onSelectionChange"
      @focus="onSelectionChange"
    />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import MsIcon from './MsIcon.vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Your generated copy will appear here…' }
})
const emit = defineEmits(['update:modelValue'])

const wrap = ref(null)
const editor = ref(null)
const isEmpty = ref(true)
const toolbar = ref({ visible: false, top: 0, left: 0 })

onMounted(() => {
  if (props.modelValue) editor.value.innerHTML = props.modelValue
  syncEmpty()
  document.addEventListener('selectionchange', onDocSelection)
})

onBeforeUnmount(() => document.removeEventListener('selectionchange', onDocSelection))

function syncEmpty() {
  isEmpty.value = !editor.value || editor.value.innerHTML === '' || editor.value.innerText.trim() === ''
}

watch(() => props.modelValue, (v) => {
  if (editor.value && editor.value.innerHTML !== v) {
    editor.value.innerHTML = v || ''
    syncEmpty()
  }
})

function onInput() {
  syncEmpty()
  emit('update:modelValue', editor.value.innerHTML)
}

// ── floating toolbar positioning ─────────────────────────────────────
function onDocSelection() {
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
    // hide unless focus is still inside and selection exists
    toolbar.value.visible = false
    return
  }
  const anchor = sel.anchorNode
  if (!editor.value || !anchor || !editor.value.contains(anchor.nodeType === 1 ? anchor : anchor.parentNode)) {
    toolbar.value.visible = false
    return
  }
  positionToolbar(sel)
}

function onSelectionChange() {
  const sel = window.getSelection()
  if (sel && !sel.isCollapsed) onDocSelection()
  else toolbar.value.visible = false
}

function positionToolbar(sel) {
  const rect = sel.getRangeAt(0).getBoundingClientRect()
  const host = wrap.value.getBoundingClientRect()
  const top = rect.top - host.top - 46
  const left = rect.left - host.left + rect.width / 2
  toolbar.value = {
    visible: true,
    top: Math.max(2, top),
    left: Math.max(70, Math.min(left, host.width - 70))
  }
}

function cmd(command) {
  document.execCommand(command, false, null)
  editor.value.focus()
  onInput()
}
</script>

<style scoped>
.rich-editor { position: relative; height: 100%; display: flex; flex-direction: column; }
.editor-surface {
  flex: 1; outline: none; overflow-y: auto; padding: 28px 32px 40px;
  background: var(--md-surface-container-lowest);
  min-height: 320px;
}
.editor-surface:empty::before, .editor-surface.is-empty::before {
  content: attr(data-placeholder);
  color: var(--md-outline-variant);
  pointer-events: none;
  display: block;
}
.fmt-toolbar {
  position: absolute; z-index: 30;
  transform: translateX(-50%);
  display: flex; align-items: center; gap: 2px;
  background: var(--toolbar-dark); color: #fff;
  padding: 5px 8px; border-radius: var(--radius-sm);
  box-shadow: var(--shadow-2);
}
.ft-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 28px; height: 28px; border: none; border-radius: var(--radius-xs);
  background: transparent; color: #fff; cursor: pointer;
}
.ft-btn:hover { background: rgba(255, 255, 255, .18); }
.ft-b { font-weight: 700; font-size: 13px; }
.ft-i { font-style: italic; font-size: 13px; font-family: Georgia, serif; }
.ft-u { text-decoration: underline; font-size: 13px; }
.ft-sep { width: 1px; height: 16px; background: rgba(255, 255, 255, .25); margin: 0 4px; }
</style>
