<template>
  <div class="set-wrap">
    <div class="set-header">
      <h2 class="t-headline-lg">Settings</h2>
      <p class="t-body-md muted" style="margin-top: 4px">Configure the AI provider, editor defaults, and your data.</p>
    </div>

    <div class="set-body">
      <!-- AI Provider -->
      <section class="card set-card">
        <h3 class="t-headline-sm">AI Provider</h3>
        <p class="t-body-sm muted" style="margin: 4px 0 16px">
          The local engine works fully offline. Switch to an OpenAI-compatible API for live AI generation.
        </p>

        <div class="segmented" role="tablist">
          <button
            v-for="opt in providerOptions"
            :key="opt.value"
            class="seg-btn"
            :class="{ active: form.provider === opt.value }"
            @click="form.provider = opt.value"
          >
            <MsIcon :name="opt.icon" :size="18" />
            {{ opt.label }}
          </button>
        </div>

        <div v-if="form.provider === 'openai'" class="provider-fields">
          <div>
            <label class="field-label" for="baseUrl">Base URL</label>
            <input id="baseUrl" v-model="form.baseUrl" class="field-input t-body-sm" placeholder="https://api.openai.com/v1" />
          </div>
          <div class="two-col">
            <div>
              <label class="field-label" for="model">Model</label>
              <input id="model" v-model="form.model" class="field-input t-body-sm" placeholder="gpt-4o-mini" />
            </div>
            <div>
              <label class="field-label" for="apiKey">API Key</label>
              <div class="key-row">
                <input
                  id="apiKey"
                  v-model="form.apiKey"
                  class="field-input t-body-sm"
                  :type="showKey ? 'text' : 'password'"
                  :placeholder="maskedPlaceholder"
                  autocomplete="off"
                />
                <button class="icon-btn" :aria-label="showKey ? 'Hide key' : 'Show key'" @click="showKey = !showKey">
                  <MsIcon :name="showKey ? 'visibility_off' : 'visibility'" :size="18" />
                </button>
                <button
                  v-if="settings?.hasApiKey"
                  class="icon-btn danger"
                  aria-label="Clear stored key"
                  title="Clear stored key"
                  @click="clearKey"
                >
                  <MsIcon name="key_off" :size="18" />
                </button>
              </div>
            </div>
          </div>

          <div class="test-row">
            <button class="btn btn-outline" :disabled="testing" @click="testConnection">
              <span v-if="testing" class="spinner dark" />
              <MsIcon v-else name="wifi_tethering" :size="17" />
              Test Connection
            </button>
            <span v-if="testResult" class="test-result" :class="testResult.ok ? 'ok' : 'bad'">
              <MsIcon :name="testResult.ok ? 'check_circle' : 'error'" :size="16" />
              {{ testResult.message }}
            </span>
          </div>
          <p v-if="settings?.fromEnv" class="t-body-sm muted" style="margin-top: 6px">
            <MsIcon name="info" :size="14" style="vertical-align: -2px" />
            An API key is currently loaded from environment variables. Save a key here to override it.
          </p>
        </div>

        <div v-else class="provider-local">
          <div class="local-hero">
            <MsIcon name="bolt" :size="26" style="color: var(--accent)" />
            <div>
              <p class="t-label-md" style="color: var(--md-on-surface)">Ready out of the box</p>
              <p class="t-body-sm muted">
                A built-in copywriting engine drafts structured, ready-to-edit copy in your prompt's
                language — including 小红书-style formats. No key, no network.
              </p>
            </div>
          </div>
        </div>

        <div class="save-row">
          <button class="btn btn-primary" :disabled="saving" @click="saveSettings">
            <span v-if="saving" class="spinner" />
            <MsIcon v-else name="save" :size="17" />
            Save Settings
          </button>
        </div>
      </section>

      <!-- Editor defaults -->
      <section class="card set-card">
        <h3 class="t-headline-sm">Editor Defaults</h3>
        <p class="t-body-sm muted" style="margin: 4px 0 16px">Pre-selected tone and length every time you open the Generator.</p>
        <div class="two-col">
          <div>
            <label class="field-label" for="defTone">Default tone</label>
            <div class="select-wrap">
              <select id="defTone" v-model="form.defaultTone" class="field-select">
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="persuasive">Persuasive</option>
                <option value="enthusiastic">Enthusiastic</option>
                <option value="storytelling">Storytelling</option>
                <option value="rednote">Rednote 种草</option>
              </select>
              <MsIcon class="chev" name="expand_more" :size="20" />
            </div>
          </div>
          <div>
            <label class="field-label" for="defLength">Default length</label>
            <div class="select-wrap">
              <select id="defLength" v-model="form.defaultLength" class="field-select">
                <option value="short">Short (~100 words)</option>
                <option value="medium">Medium (~300 words)</option>
                <option value="long">Long (~600 words)</option>
              </select>
              <MsIcon class="chev" name="expand_more" :size="20" />
            </div>
          </div>
        </div>
      </section>

      <!-- Data -->
      <section class="card set-card">
        <h3 class="t-headline-sm">Data</h3>
        <p class="t-body-sm muted" style="margin: 4px 0 16px">
          All documents live in <code>server/data/</code> on your machine.
        </p>
        <div class="data-row">
          <a :href="api.exportDocumentsUrl" download class="btn btn-outline">
            <MsIcon name="download" :size="17" /> Export all documents (JSON)
          </a>
          <button class="btn btn-danger" @click="clearOpen = true">
            <MsIcon name="delete_forever" :size="17" /> Clear all documents
          </button>
        </div>
      </section>
    </div>

    <!-- Clear confirm -->
    <AppModal :open="clearOpen" title="Clear all documents?" max-width="440px" @close="clearOpen = false">
      <p class="t-body-md muted-2">
        Every document in your history will be permanently deleted. Export first if you want a backup.
      </p>
      <template #footer>
        <button class="btn btn-outline" @click="clearOpen = false">Cancel</button>
        <button class="btn btn-danger" @click="clearAll">Delete everything</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import MsIcon from '../components/MsIcon.vue'
import AppModal from '../components/AppModal.vue'
import { api } from '../api/client'
import { appStore, toast, loadSettings } from '../store/app'

const settings = computed(() => appStore.settings)

const form = reactive({
  provider: 'local',
  baseUrl: '',
  apiKey: '',
  model: '',
  defaultTone: 'professional',
  defaultLength: 'medium'
})

const providerOptions = [
  { value: 'local', label: 'Local Engine', icon: 'bolt' },
  { value: 'openai', label: 'OpenAI-compatible', icon: 'cloud' }
]

const showKey = ref(false)
const saving = ref(false)
const testing = ref(false)
const testResult = ref(null)
const clearOpen = ref(false)

const maskedPlaceholder = computed(() =>
  settings.value?.hasApiKey ? settings.value.apiKeyMasked : 'sk-…'
)

function fillForm() {
  const s = settings.value
  if (!s) return
  form.provider = s.provider
  form.baseUrl = s.baseUrl || ''
  form.model = s.model || ''
  form.apiKey = '' // never echo the stored key
  form.defaultTone = s.defaultTone
  form.defaultLength = s.defaultLength
}

async function saveSettings() {
  saving.value = true
  try {
    const payload = { ...form }
    if (!payload.apiKey) delete payload.apiKey // empty = keep existing
    const res = await api.saveSettings(payload)
    appStore.settings = res.settings
    form.apiKey = ''
    toast('Settings saved', 'success')
  } catch (e) {
    toast(e.message, 'error')
  } finally {
    saving.value = false
  }
}

async function testConnection() {
  testing.value = true
  testResult.value = null
  try {
    // persist current form first so the server tests exactly what the user sees
    const payload = { ...form }
    if (!payload.apiKey) delete payload.apiKey
    await api.saveSettings(payload)
    appStore.settings = (await api.getSettings()).settings
    const r = await api.testSettings()
    testResult.value = { ok: true, message: r.message }
  } catch (e) {
    testResult.value = { ok: false, message: e.message }
  } finally {
    testing.value = false
  }
}

function clearKey() {
  form.apiKey = ''
  api.saveSettings({ apiKey: null })
    .then((res) => { appStore.settings = res.settings; toast('Stored API key cleared', 'success') })
    .catch((e) => toast(e.message, 'error'))
}

async function clearAll() {
  clearOpen.value = false
  try {
    const r = await api.clearDocuments()
    toast(`Deleted ${r.removed} document${r.removed === 1 ? '' : 's'}`, 'success')
  } catch (e) {
    toast(e.message, 'error')
  }
}

onMounted(async () => {
  if (!appStore.settings) await loadSettings()
  fillForm()
})
</script>

<style scoped>
.set-wrap { flex: 1; padding: 40px 48px 56px; width: 100%; max-width: 860px; margin: 0 auto; }
.set-header { margin-bottom: 28px; }
.set-body { display: flex; flex-direction: column; gap: 24px; }
.set-card { padding: 24px; }

.segmented {
  display: inline-flex; gap: 4px; padding: 4px;
  background: var(--md-surface-container); border-radius: var(--radius-sm);
}
.seg-btn {
  display: inline-flex; align-items: center; gap: 6px;
  border: none; background: transparent; cursor: pointer;
  padding: 8px 16px; border-radius: 6px;
  font-family: var(--font-head); font-size: 13px; font-weight: 500; color: var(--md-on-surface-variant);
  transition: background-color .15s ease, color .15s ease, box-shadow .15s ease;
}
.seg-btn.active { background: var(--md-surface-container-lowest); color: var(--accent); box-shadow: var(--shadow-btn); }

.provider-fields { display: flex; flex-direction: column; gap: 16px; margin-top: 20px; }
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.key-row { display: flex; align-items: center; gap: 4px; }
.key-row .field-input { flex: 1; }

.test-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.test-result { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; }
.test-result.ok { color: #1d5c3f; }
.test-result.bad { color: var(--md-error); }

.provider-local { margin-top: 20px; }
.local-hero {
  display: flex; gap: 14px; align-items: flex-start;
  background: var(--md-surface-container-low); border: 1px solid var(--md-surface-variant);
  border-radius: var(--radius-sm); padding: 16px;
}

.save-row { margin-top: 20px; display: flex; justify-content: flex-end; }

.data-row { display: flex; gap: 12px; flex-wrap: wrap; }
code {
  background: var(--md-surface-container-low); border: 1px solid var(--md-surface-variant);
  padding: 1px 6px; border-radius: var(--radius-xs); font-size: 12px;
}

@media (max-width: 768px) {
  .set-wrap { padding: 16px 16px 40px; }
  .two-col { grid-template-columns: 1fr; }
}
</style>
