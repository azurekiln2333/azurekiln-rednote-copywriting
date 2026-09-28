<template>
  <div class="gen-wrap">
    <div class="gen-grid">
      <!-- ── Left: Prompt Instructions ─────────────────────────── -->
      <section class="prompt-card card">
        <div class="prompt-glow" />
        <h2 class="t-headline-md">Prompt Instructions</h2>

        <div class="prompt-fields">
          <div class="grow-col">
            <label class="field-label" for="promptInput">What would you like to write?</label>
            <textarea
              id="promptInput"
              v-model="generatorStore.prompt"
              class="field-textarea prompt-textarea"
              placeholder="Describe your topic, audience, and key points…"
              :disabled="generating"
            />
          </div>

          <div v-if="generatorStore.templateId" class="tpl-chip-row">
            <span class="chip">
              <MsIcon name="auto_awesome" :size="13" fill />
              Template: {{ generatorStore.templateName }}
              <button class="chip-x" aria-label="Clear template" @click="clearTemplate">
                <MsIcon name="close" :size="14" />
              </button>
            </span>
          </div>

          <div class="opts-grid">
            <div>
              <label class="field-label" for="toneSelect">Tone</label>
              <div class="select-wrap">
                <select id="toneSelect" v-model="generatorStore.tone" class="field-select">
                  <option v-for="t in TONES" :key="t.value" :value="t.value">{{ t.label }}</option>
                </select>
                <MsIcon class="chev" name="expand_more" :size="20" />
              </div>
            </div>
            <div>
              <label class="field-label" for="lengthSelect">Length</label>
              <div class="select-wrap">
                <select id="lengthSelect" v-model="generatorStore.length" class="field-select">
                  <option value="short">Short (~100 words)</option>
                  <option value="medium">Medium (~300 words)</option>
                  <option value="long">Long (~600 words)</option>
                </select>
                <MsIcon class="chev" name="expand_more" :size="20" />
              </div>
            </div>
          </div>

          <div>
            <span class="field-label">Keywords (Optional)</span>
            <KeywordChips v-model="generatorStore.keywords" placeholder="add keyword…" />
          </div>
        </div>

        <div class="gen-action">
          <button class="btn btn-ai gen-btn" :disabled="generating" @click="generate">
            <span v-if="generating" class="spinner" />
            <MsIcon v-else name="auto_awesome" :size="20" />
            {{ generating ? 'Generating…' : 'Generate Content' }}
          </button>
        </div>
      </section>

      <!-- ── Right: Generated Output ───────────────────────────── -->
      <section class="output-card card">
        <div class="output-head">
          <div class="oh-left">
            <MsIcon name="description" :size="20" style="color: var(--md-primary-fixed-dim)" />
            <span class="t-label-md muted-2">Generated Output</span>
            <span v-if="engineLabel" class="engine-pill t-label-sm">{{ engineLabel }}</span>
          </div>
          <div class="oh-actions">
            <button class="btn btn-ghost" :disabled="!generatorStore.output" @click="save">
              <MsIcon name="save" :size="16" /> Save
            </button>
            <button class="btn btn-ghost" :disabled="!generatorStore.output" @click="copyOut">
              <MsIcon name="content_copy" :size="16" /> Copy
            </button>
            <div class="divider-v mx-1" />
            <div class="menu-anchor">
              <button class="icon-btn" aria-label="More actions" @click.stop="menuOpen = !menuOpen">
                <MsIcon name="more_vert" :size="18" />
              </button>
              <div v-if="menuOpen" class="menu" style="right: 0; top: 40px" @click.stop>
                  <button class="menu-item" :disabled="!generatorStore.output" @click="download('md')">
                    <MsIcon name="download" :size="17" /> Download Markdown
                  </button>
                  <button class="menu-item" :disabled="!generatorStore.output" @click="download('txt')">
                    <MsIcon name="text_snippet" :size="17" /> Download Plain Text
                  </button>
                  <div class="menu-sep" />
                  <button class="menu-item" :disabled="!generatorStore.output" @click="regenerate">
                    <MsIcon name="refresh" :size="17" /> Regenerate
                  </button>
                  <button v-if="generatorStore.docId" class="menu-item danger" @click="deleteOpen = true; menuOpen = false">
                    <MsIcon name="delete" :size="17" /> Delete Document
                  </button>
                </div>
            </div>
          </div>
        </div>

        <!-- Body -->
        <div class="output-body">
          <template v-if="generating">
            <div class="gen-skeleton">
              <div class="skeleton" style="width: 55%; height: 26px; margin-bottom: 24px" />
              <div v-for="w in ['92%', '85%', '78%', '90%', '60%']" :key="w" class="skeleton" :style="{ width: w, marginBottom: '12px', height: '12px' }" />
            </div>
          </template>

          <template v-else-if="generatorStore.output">
            <input
              v-model="generatorStore.title"
              class="title-input t-headline-lg"
              placeholder="Untitled Draft"
              @input="generatorStore.status = 'unsaved'"
            />
            <RichEditor ref="editorRef" v-model="generatorStore.output" @update:modelValue="generatorStore.status = 'unsaved'" />
          </template>

          <EmptyState
            v-else
            icon="edit_note"
            title="Nothing generated yet"
            hint="Describe your topic on the left, pick a tone, then hit Generate Content. Your copy will appear here — ready to edit, save and copy."
          />
        </div>

        <!-- Status bar -->
        <div class="output-status t-body-sm">
          <span class="muted">{{ stats.words.toLocaleString() }} Words | {{ stats.chars.toLocaleString() }} Characters</span>
          <div class="status-right">
            <template v-if="generatorStore.status === 'saved'">
              <span class="dot ok" /> Saved {{ savedAgo }}
            </template>
            <template v-else-if="generatorStore.status === 'saving'">
              <span class="spinner dark" style="width: 12px; height: 12px" /> Saving…
            </template>
            <template v-else-if="generatorStore.status === 'unsaved'">
              <span class="dot warn" /> Unsaved changes
            </template>
            <template v-else>Ready</template>
          </div>
        </div>
      </section>
    </div>

    <!-- Delete confirm -->
    <AppModal :open="deleteOpen" title="Delete document?" max-width="420px" @close="deleteOpen = false">
      <p class="t-body-md muted-2">
        “{{ generatorStore.title || 'Untitled Draft' }}” will be permanently removed from your history.
      </p>
      <template #footer>
        <button class="btn btn-outline" @click="deleteOpen = false">Cancel</button>
        <button class="btn btn-danger" @click="deleteDoc">Delete</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MsIcon from '../components/MsIcon.vue'
import KeywordChips from '../components/KeywordChips.vue'
import RichEditor from '../components/RichEditor.vue'
import EmptyState from '../components/EmptyState.vue'
import AppModal from '../components/AppModal.vue'
import { api } from '../api/client'
import { appStore, generatorStore, toast, copyText, countWords, stripHtml, htmlToMarkdown } from '../store/app'

const route = useRoute()
const router = useRouter()

const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'persuasive', label: 'Persuasive' },
  { value: 'enthusiastic', label: 'Enthusiastic' },
  { value: 'storytelling', label: 'Storytelling' },
  { value: 'rednote', label: 'Rednote 种草' }
]

const generating = ref(false)
const menuOpen = ref(false)
const deleteOpen = ref(false)
const editorRef = ref(null)
const savedAt = ref(null)

const stats = computed(() => {
  const text = stripHtml(generatorStore.output || '')
  return { words: countWords(text), chars: text.length }
})

const engineLabel = computed(() => {
  if (!generatorStore.engine) return ''
  return generatorStore.engine === 'openai' ? `AI · ${generatorStore.model || 'provider'}` : 'Local engine'
})

const savedAgo = computed(() => {
  if (!savedAt.value) return 'just now'
  const s = Math.round((Date.now() - savedAt.value) / 1000)
  if (s < 8) return 'just now'
  if (s < 60) return `${s}s ago`
  const m = Math.round(s / 60)
  return m < 60 ? `${m}m ago` : `${Math.round(m / 60)}h ago`
})

// ── actions ──────────────────────────────────────────────────────────
async function generate() {
  if (!generatorStore.prompt.trim()) {
    toast('Describe what you would like to write first.', 'error')
    document.getElementById('promptInput')?.focus()
    return
  }
  generating.value = true
  menuOpen.value = false
  try {
    const res = await api.generate({
      prompt: generatorStore.prompt,
      tone: generatorStore.tone,
      length: generatorStore.length,
      keywords: generatorStore.keywords,
      templateId: generatorStore.templateId
    })
    generatorStore.title = res.document.title
    generatorStore.output = res.document.content
    generatorStore.engine = res.document.engine
    generatorStore.model = res.document.model
    generatorStore.docId = null
    generatorStore.status = 'unsaved'
    if (res.warning) toast(res.warning, 'error', 6000)
  } catch (e) {
    toast(e.message, 'error', 5000)
  } finally {
    generating.value = false
  }
}

function regenerate() {
  menuOpen.value = false
  generate()
}

async function save() {
  if (!generatorStore.output) return
  generatorStore.status = 'saving'
  const payload = {
    title: generatorStore.title,
    content: generatorStore.output,
    type: typeLabel(),
    templateId: generatorStore.templateId,
    tone: generatorStore.tone,
    length: generatorStore.length,
    keywords: generatorStore.keywords,
    prompt: generatorStore.prompt
  }
  try {
    let doc
    if (generatorStore.docId) {
      doc = (await api.updateDocument(generatorStore.docId, payload)).document
    } else {
      doc = (await api.createDocument(payload)).document
      generatorStore.docId = doc.id
    }
    generatorStore.status = 'saved'
    savedAt.value = Date.now()
    toast('Saved to History', 'success')
    return doc
  } catch (e) {
    generatorStore.status = 'unsaved'
    toast(e.message, 'error')
  }
}

function typeLabel() {
  if (generatorStore.templateName) {
    const map = {
      'Email Sequence': 'Email Sequence', 'Facebook Ad Copy': 'Ad Copy', 'Landing Page Hero': 'Landing Page Copy',
      'Blog Post Outline': 'Blog Post', 'YouTube Script': 'YouTube Script', 'Product Description': 'Product Description',
      '种草笔记 · Seeding Note': 'Rednote Note', '爆款标题 · Title Pack': 'Title Pack',
      '探店笔记 · Store Visit': 'Store Visit', '好物清单 · Roundup': 'Roundup'
    }
    return map[generatorStore.templateName] || generatorStore.templateName
  }
  return 'Article'
}

async function copyOut() {
  const ok = await copyText(stripHtml(generatorStore.output || ''))
  toast(ok ? 'Copied to clipboard' : 'Copy failed — select the text manually', ok ? 'success' : 'error')
}

function download(kind) {
  menuOpen.value = false
  const base = (generatorStore.title || 'copywriter-draft').replace(/[\\/:*?"<>|]+/g, '').trim() || 'copywriter-draft'
  const body = kind === 'md' ? htmlToMarkdown(generatorStore.output || '') : stripHtml(generatorStore.output || '')
  const text = kind === 'md' ? `# ${generatorStore.title || ''}\n\n${body}` : body
  const blob = new Blob([text], { type: kind === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${base}.${kind}`
  a.click()
  URL.revokeObjectURL(a.href)
}

function clearTemplate() {
  generatorStore.templateId = null
  generatorStore.templateName = ''
  if (route.query.template) router.replace({ query: {} })
}

async function deleteDoc() {
  deleteOpen.value = false
  if (!generatorStore.docId) return
  try {
    await api.deleteDocument(generatorStore.docId)
    toast('Document deleted', 'success')
    generatorStore.docId = null
    generatorStore.output = null
    generatorStore.title = ''
    generatorStore.status = 'idle'
  } catch (e) {
    toast(e.message, 'error')
  }
}

// ── route query handling (template / doc deep links) ────────────────
async function applyQuery() {
  const q = route.query
  try {
    if (q.doc) {
      const { document: d } = await api.getDocument(q.doc)
      generatorStore.prompt = d.prompt || ''
      generatorStore.tone = d.tone || 'professional'
      generatorStore.length = d.length || 'medium'
      generatorStore.keywords = d.keywords || []
      generatorStore.templateId = d.templateId || null
      generatorStore.docId = d.id
      generatorStore.title = d.title
      generatorStore.output = d.content
      generatorStore.engine = d.engine || null
      generatorStore.status = 'saved'
      if (d.templateId) {
        try { generatorStore.templateName = (await api.getTemplate(d.templateId)).template.name } catch { generatorStore.templateName = d.type }
      } else {
        generatorStore.templateName = ''
      }
    } else if (q.template && q.template !== generatorStore.templateId) {
      const { template } = await api.getTemplate(q.template)
      generatorStore.templateId = template.id
      generatorStore.templateName = template.name
      if (!generatorStore.prompt.trim()) generatorStore.prompt = template.samplePrompt
    }
  } catch (e) {
    toast(e.message, 'error')
  }
}

function onKeydown(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault()
    save()
  }
}
function onGlobalClick() { menuOpen.value = false }
function onBeforeUnload(e) {
  if (generatorStore.status === 'unsaved') {
    e.preventDefault()
    e.returnValue = ''
  }
}

onMounted(() => {
  if (appStore.settings) {
    generatorStore.tone = appStore.settings.defaultTone || generatorStore.tone
    generatorStore.length = appStore.settings.defaultLength || generatorStore.length
  }
  applyQuery()
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('click', onGlobalClick)
  window.addEventListener('beforeunload', onBeforeUnload)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('click', onGlobalClick)
  window.removeEventListener('beforeunload', onBeforeUnload)
})

// re-apply when navigating with new ?doc/?template while already mounted
watch(() => route.fullPath, () => applyQuery())
</script>

<style scoped>
.gen-wrap { flex: 1; padding: 48px 24px; }
@media (min-width: 769px) { .gen-wrap { padding: 48px; } }

.gen-grid {
  display: grid; grid-template-columns: 1fr; gap: 24px;
  max-width: var(--container-max); margin: 0 auto; width: 100%;
}
@media (min-width: 1024px) {
  .gen-grid { grid-template-columns: 5fr 7fr; align-items: stretch; }
}

/* Prompt card */
.prompt-card {
  position: relative; overflow: hidden;
  padding: 24px; display: flex; flex-direction: column;
}
.prompt-glow {
  position: absolute; top: -40px; right: -40px; width: 128px; height: 128px;
  background: var(--md-surface-container); border-radius: 50%;
  filter: blur(40px); opacity: .5; pointer-events: none;
}
.prompt-fields { flex: 1; display: flex; flex-direction: column; gap: 16px; margin-top: 16px; }
.grow-col { flex: 1; display: flex; flex-direction: column; }
.prompt-textarea { flex: 1; min-height: 200px; }
.tpl-chip-row { display: flex; }
.opts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.gen-action { margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--accent-soft); }
.gen-btn { width: 100%; padding: 12px 24px; border-radius: var(--radius-md); font-size: 14px; }

/* Output card */
.output-card { display: flex; flex-direction: column; overflow: hidden; min-height: 480px; }
@media (min-width: 1024px) { .output-card { min-height: 640px; } }

.output-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 12px 20px; border-bottom: 1px solid var(--accent-soft);
  background: rgba(249, 249, 255, .5);
}
.oh-left { display: flex; align-items: center; gap: 8px; }
.engine-pill {
  background: var(--md-surface-container-low); color: var(--md-secondary);
  border: 1px solid var(--md-surface-variant);
  padding: 2px 8px; border-radius: var(--radius-full);
}
.oh-actions { display: flex; align-items: center; gap: 4px; }
.mx-1 { margin: 0 4px; }
.menu-anchor { position: relative; }

.output-body { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: var(--md-surface-container-lowest); position: relative; }
.output-body > * { flex: 1; }
.gen-skeleton { padding: 32px; }

.title-input {
  border: none; outline: none; background: transparent; width: 100%;
  color: var(--md-on-background);
  padding: 24px 32px 0; margin-bottom: 4px;
}
.title-input::placeholder { color: var(--md-outline-variant); }

.output-status {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 16px; border-top: 1px solid var(--accent-soft);
  background: var(--md-surface-bright); color: var(--md-secondary);
}
.status-right { display: flex; align-items: center; gap: 8px; }
.dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
.dot.ok { background: #22c55e; }
.dot.warn { background: #f59e0b; }

@media (max-width: 767px) {
  .gen-wrap { padding: 16px 16px 24px; }
  .output-head { flex-wrap: wrap; }
}
</style>
