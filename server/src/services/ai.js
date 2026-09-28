// OpenAI-compatible chat completion provider.
// Works with OpenAI, Azure OpenAI-style gateways, DeepSeek, Moonshot, Ollama, LM Studio, etc.

export async function generateWithProvider({ baseUrl, apiKey, model, systemPrompt, userPrompt, temperature = 0.8, maxTokens = 2048, timeoutMs = 60000 }) {
  const url = `${baseUrl.replace(/\/+$/, '')}/chat/completions`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const started = Date.now()
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: maxTokens,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      }),
      signal: controller.signal
    })
    if (!res.ok) {
      let detail = ''
      try {
        const body = await res.json()
        detail = body?.error?.message || body?.message || ''
      } catch { /* keep empty */ }
      throw new Error(`Provider responded ${res.status}${detail ? `: ${detail}` : ''}`)
    }
    const data = await res.json()
    const content = data?.choices?.[0]?.message?.content
    if (!content) throw new Error('Provider returned an empty completion')
    return { content, latencyMs: Date.now() - started, model: data?.model || model }
  } catch (err) {
    if (err.name === 'AbortError') throw new Error(`Provider request timed out after ${Math.round(timeoutMs / 1000)}s`)
    if (err.cause?.code === 'ENOTFOUND' || err.cause?.code === 'ECONNREFUSED') {
      throw new Error(`Could not reach ${baseUrl} (${err.cause.code})`)
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}

export function buildCopyPrompt({ prompt, tone, length, keywords, template }) {
  const wordTarget = { short: '~100 words', medium: '~300 words', long: '~600 words' }[length] || '~300 words'
  const kindLine = template
    ? `The user selected the "${template.name}" template. Structure the output to fit that format (e.g. sections, variants, list items).`
    : 'Choose a natural copywriting structure for the request (headings, short paragraphs, bullet lists where helpful).'

  const kwLine = keywords?.length
    ? `Weave these keywords in naturally: ${keywords.join(', ')}.`
    : ''

  const system = [
    'You are Copywriter Studio, an expert direct-response copywriter and content strategist.',
    'You write polished, ready-to-publish marketing copy. Be specific, concrete and skimmable.',
    'Avoid filler like "In today\'s fast-paced world". Never mention that you are an AI.',
    'IMPORTANT: reply in the SAME LANGUAGE as the user\'s request (Chinese request → Chinese copy, English request → English copy).',
    'FORMAT your reply as markdown. The very first line must be the title like: "# <title>". Then the body.',
    kindLine,
    `Tone of voice: ${tone}. Target length: ${wordTarget}.`,
    kwLine
  ].filter(Boolean).join(' ')

  return { system, user: prompt || 'Write a piece of marketing copy on a topic of your choice.' }
}

// Extract "# Title" from the first markdown line.
export function splitTitleFromMarkdown(md) {
  const m = String(md).match(/^\s*#\s+(.+)\n?/)
  if (m) {
    return { title: m[1].trim().replace(/^["“]|["”]$/g, ''), body: String(md).slice(m[0].length) }
  }
  return { title: null, body: String(md) }
}
