import { reactive } from 'vue'
import { api } from '../api/client'

export const appStore = reactive({
  toasts: [],
  settings: null
})

let toastSeq = 0
export function toast(message, type = 'info', timeout = 3200) {
  const id = ++toastSeq
  appStore.toasts.push({ id, message, type })
  setTimeout(() => {
    const i = appStore.toasts.findIndex((t) => t.id === id)
    if (i !== -1) appStore.toasts.splice(i, 1)
  }, timeout)
}

export async function loadSettings() {
  try {
    appStore.settings = (await api.getSettings()).settings
  } catch {
    appStore.settings = null
  }
  return appStore.settings
}

// Shared generator workspace state (survives route changes within the session)
export const generatorStore = reactive({
  prompt: '',
  tone: 'professional',
  length: 'medium',
  keywords: [],
  templateId: null,
  templateName: '',
  docId: null,
  title: '',
  output: null, // html string
  engine: null,
  model: null,
  status: 'idle' // idle | unsaved | saving | saved
})

export function resetGenerator(defaults = {}) {
  generatorStore.prompt = ''
  generatorStore.keywords = []
  generatorStore.templateId = null
  generatorStore.templateName = ''
  generatorStore.docId = null
  generatorStore.title = ''
  generatorStore.output = null
  generatorStore.engine = null
  generatorStore.status = 'idle'
  if (appStore.settings) {
    generatorStore.tone = defaults.tone || appStore.settings.defaultTone || 'professional'
    generatorStore.length = defaults.length || appStore.settings.defaultLength || 'medium'
  }
}

export function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function countWords(text = '') {
  const latin = text.match(/[A-Za-z0-9'’\-]+/g)?.length || 0
  const cjk = text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g)?.length || 0
  return latin + cjk
}

export function stripHtml(html = '') {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

export function htmlToMarkdown(html = '') {
  return String(html)
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n\n## $1\n\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n\n### $1\n\n')
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
    .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
    .replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '$1\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(ul|ol)>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // fallback for non-secure contexts
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}
