import { readJson, writeJson } from '../store.js'

const FILE = 'settings.json'

export const TONES = ['professional', 'casual', 'persuasive', 'enthusiastic', 'storytelling', 'rednote']
export const LENGTHS = ['short', 'medium', 'long']

const DEFAULTS = {
  provider: 'local', // 'local' | 'openai'
  baseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: 'gpt-4o-mini',
  defaultTone: 'professional',
  defaultLength: 'medium'
}

export function getSettings() {
  const env = {
    baseUrl: process.env.OPENAI_BASE_URL,
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL
  }
  const stored = readJson(FILE, {})
  const merged = { ...DEFAULTS, ...stored }
  // Env vars act as initial defaults for the OpenAI-compatible provider.
  if (!stored.baseUrl && env.baseUrl) merged.baseUrl = env.baseUrl
  if (!stored.apiKey && env.apiKey) merged.apiKey = env.apiKey
  if (!stored.model && env.model) merged.model = env.model
  return merged
}

export function saveSettings(patch = {}) {
  const current = readJson(FILE, {})
  const next = { ...current }

  if (typeof patch.provider === 'string' && ['local', 'openai'].includes(patch.provider)) next.provider = patch.provider
  if (typeof patch.baseUrl === 'string') next.baseUrl = patch.baseUrl.trim()
  if (typeof patch.model === 'string') next.model = patch.model.trim()
  if (typeof patch.defaultTone === 'string' && TONES.includes(patch.defaultTone)) next.defaultTone = patch.defaultTone
  if (typeof patch.defaultLength === 'string' && LENGTHS.includes(patch.defaultLength)) next.defaultLength = patch.defaultLength
  // apiKey: null clears it, a non-empty string replaces it, undefined/'' keeps the old one.
  if (patch.apiKey === null) next.apiKey = ''
  else if (typeof patch.apiKey === 'string' && patch.apiKey.trim()) next.apiKey = patch.apiKey.trim()

  writeJson(FILE, next)
  return next
}

export function maskSettings(s) {
  const { apiKey, ...rest } = s
  return {
    ...rest,
    hasApiKey: Boolean(apiKey),
    apiKeyMasked: apiKey ? `${apiKey.slice(0, 3)}…${apiKey.slice(-4)}` : '',
    fromEnv: Boolean(!readJson(FILE, {}).apiKey && (process.env.OPENAI_API_KEY || ''))
  }
}

export function providerReady(s = getSettings()) {
  return Boolean(s.baseUrl && s.apiKey && s.model)
}
