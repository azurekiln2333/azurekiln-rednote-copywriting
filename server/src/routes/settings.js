import { Router } from 'express'
import { getSettings, saveSettings, maskSettings, providerReady } from '../data/settings.js'
import { generateWithProvider } from '../services/ai.js'

export const settingsRouter = Router()

settingsRouter.get('/', (req, res) => {
  res.json({ settings: maskSettings(getSettings()) })
})

settingsRouter.put('/', (req, res) => {
  const next = saveSettings(req.body || {})
  res.json({ settings: maskSettings(next) })
})

settingsRouter.post('/test', async (req, res) => {
  const settings = getSettings()
  if (settings.provider !== 'openai') {
    return res.json({ ok: true, engine: 'local', message: 'Local engine is ready — no external API needed.' })
  }
  if (!providerReady(settings)) {
    return res.status(400).json({ ok: false, message: 'Missing base URL, API key or model.' })
  }
  try {
    const r = await generateWithProvider({
      baseUrl: settings.baseUrl,
      apiKey: settings.apiKey,
      model: settings.model,
      systemPrompt: 'You are a connection test. Reply with exactly: OK',
      userPrompt: 'ping',
      maxTokens: 8,
      timeoutMs: 15000
    })
    res.json({ ok: true, engine: 'openai', model: r.model, latencyMs: r.latencyMs, message: `Connected to ${settings.model} (${r.latencyMs} ms)` })
  } catch (err) {
    res.status(502).json({ ok: false, message: err.message })
  }
})
