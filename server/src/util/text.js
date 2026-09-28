// Small HTML/text helpers shared by routes and the generation engine.

export function stripTags(html = '') {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

// Count words: latin words + CJK characters counted individually.
export function countWords(text = '') {
  const latin = text.match(/[A-Za-z0-9'’\-]+/g)?.length || 0
  const cjk = text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g)?.length || 0
  return latin + cjk
}

// Minimal sanitizer for contenteditable HTML coming from the client.
// Keeps a small whitelist of inline tags used by the editor toolbar.
const ALLOWED_TAGS = new Set([
  'p', 'br', 'b', 'strong', 'i', 'em', 'u', 'ul', 'ol', 'li',
  'h1', 'h2', 'h3', 'h4', 'span', 'div', 'blockquote', 'code', 'pre'
])

export function sanitizeHtml(dirty = '') {
  let html = String(dirty)
    // drop dangerous blocks entirely
    .replace(/<(script|style|iframe|object|embed|link|meta)[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|link|meta)[^>]*\/?>/gi, '')
    // drop event handlers and js urls
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, '$1="#"')

  // strip every tag, then re-allow only whitelisted ones
  html = html.replace(/<\/?([a-zA-Z0-9-]+)((\s+[^>]*)?)>/g, (match, tag) => {
    return ALLOWED_TAGS.has(tag.toLowerCase()) ? match : ''
  })
  return html.trim()
}

export function escapeHtml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// Convert markdown (from the AI provider) to the limited HTML the editor uses.
export function markdownToHtml(md = '') {
  const lines = String(md).replace(/\r\n/g, '\n').split('\n')
  const out = []
  let list = null // 'ul' | 'ol' | null

  const inline = (s) => escapeHtml(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')

  const closeList = () => {
    if (list) { out.push(`</${list}>`); list = null }
  }

  for (const raw of lines) {
    const line = raw.trimEnd()
    if (!line.trim()) { closeList(); continue }
    const h = line.match(/^(#{1,4})\s+(.*)$/)
    if (h) {
      closeList()
      const level = Math.min(h[1].length + 1, 4) // # → h2
      out.push(`<h${level}>${inline(h[2])}</h${level}>`)
      continue
    }
    const ul = line.match(/^[-*+]\s+(.*)$/)
    if (ul) {
      if (list !== 'ul') { closeList(); out.push('<ul>'); list = 'ul' }
      out.push(`<li>${inline(ul[1])}</li>`)
      continue
    }
    const ol = line.match(/^\d+[.)]\s+(.*)$/)
    if (ol) {
      if (list !== 'ol') { closeList(); out.push('<ol>'); list = 'ol' }
      out.push(`<li>${inline(ol[1])}</li>`)
      continue
    }
    closeList()
    out.push(`<p>${inline(line)}</p>`)
  }
  closeList()
  return out.join('\n')
}

// Derive a clean plain-text title from a raw prompt.
export function titleFromPrompt(prompt = '', fallback = 'Untitled Draft') {
  let t = String(prompt).trim().replace(/\s+/g, ' ')
  t = t.replace(/^(please\s+)?(write|create|draft|generate|help me write)\s+(me\s+)?(a|an|the)?\s*/i, '')
  t = t.replace(/^(请|帮我|帮忙|给我|替我)?(写|生成|出)(一?(个|篇|段|份|则|条))?/g, '')
  t = t.replace(/^(一下|一下下)[吧呀啊]?/g, '')
  t = t.replace(/[。.!?！？,，]+$/g, '').trim()
  if (!t) return fallback
  if (t.length > 60) t = `${t.slice(0, 57).trimEnd()}…`
  return t
}
