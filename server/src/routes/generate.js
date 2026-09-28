import { Router } from 'express'
import { generateLocally } from '../services/engine.js'
import { generateWithProvider, buildCopyPrompt, splitTitleFromMarkdown } from '../services/ai.js'
import { markdownToHtml, titleFromPrompt, countWords, stripTags } from '../util/text.js'
import { findTemplate } from '../data/templates.js'
import { getSettings, providerReady, TONES, LENGTHS } from '../data/settings.js'

export const generateRouter = Router()

const TONE_LABELS = {
  professional: 'Professional', casual: 'Casual', persuasive: 'Persuasive',
  enthusiastic: 'Enthusiastic', storytelling: 'Storytelling', rednote: 'Rednote style'
}

generateRouter.post('/', async (req, res, next) => {
  try {
    const body = req.body || {}
    const prompt = String(body.prompt || '').trim()
    const tone = TONES.includes(body.tone) ? body.tone : 'professional'
    const length = LENGTHS.includes(body.length) ? body.length : 'medium'
    const keywords = Array.isArray(body.keywords) ? body.keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 8) : []
    const template = body.templateId ? findTemplate(body.templateId) : null

    if (!prompt) {
      return res.status(400).json({ error: 'Please describe what you would like to write first.' })
    }

    const settings = getSettings()
    let result
    let warning = null

    if (settings.provider === 'openai' && providerReady(settings)) {
      const { system, user } = buildCopyPrompt({ prompt, tone: TONE_LABELS[tone] || tone, length, keywords, template })
      try {
        const r = await generateWithProvider({
          baseUrl: settings.baseUrl, apiKey: settings.apiKey, model: settings.model,
          systemPrompt: system, userPrompt: user
        })
        const { title, body: mdBody } = splitTitleFromMarkdown(r.content)
        result = {
          title: title || titleFromPrompt(prompt),
          html: markdownToHtml(mdBody),
          engine: 'openai',
          model: r.model
        }
      } catch (err) {
        if (settings.provider === 'openai') {
          // strict mode: surface the provider error
          return res.status(502).json({ error: `AI provider error — ${err.message}` })
        }
        warning = `AI provider failed (${err.message}); used the local engine instead.`
        result = null
      }
    } else if (settings.provider === 'openai') {
      warning = 'AI provider is not fully configured (need base URL, API key and model). Used the local engine instead.'
    }

    if (!result) {
      const local = generateLocally({ prompt, tone, length, keywords, template })
      result = { title: local.title, html: local.html, engine: 'local', model: 'local-engine' }
    }

    const text = stripTags(result.html)
    res.json({
      document: {
        title: result.title,
        content: result.html,
        type: template?.typeLabel || 'Article',
        templateId: template?.id || null,
        tone,
        length,
        keywords,
        prompt,
        engine: result.engine,
        model: result.model || null,
        words: countWords(text),
        chars: text.length
      },
      warning
    })
  } catch (err) {
    next(err)
  }
})
