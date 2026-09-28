import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { loadDb, saveDb, docStats } from '../data/documents.js'
import { sanitizeHtml, escapeHtml, stripTags, countWords, titleFromPrompt } from '../util/text.js'
import { findTemplate } from '../data/templates.js'

export const documentsRouter = Router()

const findDoc = (db, id) => db.documents.find((d) => d.id === id)

// NOTE: must be declared before '/:id'
documentsRouter.get('/export', (req, res) => {
  const db = loadDb()
  res.setHeader('Content-Disposition', 'attachment; filename="copywriter-studio-documents.json"')
  res.json({ exportedAt: new Date().toISOString(), documents: db.documents })
})

documentsRouter.get('/', (req, res) => {
  const db = loadDb()
  const search = String(req.query.search || '').trim().toLowerCase()
  const type = String(req.query.type || '').trim()
  const sort = String(req.query.sort || 'date_desc')
  const page = Math.max(1, parseInt(req.query.page, 10) || 1)
  const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize, 10) || 6))

  let items = [...db.documents]

  if (type && type !== 'all') items = items.filter((d) => d.type === type)
  if (search) {
    items = items.filter((d) =>
      d.title.toLowerCase().includes(search) ||
      stripTags(d.content).toLowerCase().includes(search) ||
      (d.keywords || []).some((k) => k.toLowerCase().includes(search))
    )
  }
  items.sort((a, b) => {
    switch (sort) {
      case 'date_asc': return new Date(a.createdAt) - new Date(b.createdAt)
      case 'title_asc': return a.title.localeCompare(b.title)
      case 'title_desc': return b.title.localeCompare(a.title)
      default: return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
    }
  })

  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const paged = items.slice((safePage - 1) * pageSize, safePage * pageSize)

  res.json({
    items: paged.map((d) => ({
      ...d,
      words: docStats(d.content).words,
      preview: stripTags(d.content).slice(0, 160)
    })),
    total,
    page: safePage,
    pageSize,
    totalPages,
    types: [...new Set(db.documents.map((d) => d.type))].sort()
  })
})

documentsRouter.get('/:id', (req, res) => {
  const db = loadDb()
  const doc = findDoc(db, req.params.id)
  if (!doc) return res.status(404).json({ error: 'Document not found' })
  res.json({ document: { ...doc, words: docStats(doc.content).words, chars: docStats(doc.content).chars } })
})

function validatePayload(body) {
  const content = sanitizeHtml(String(body.content || '')).trim()
  if (!content) return { error: 'Document content is empty.' }
  const rawTitle = String(body.title || '').trim()
  const title = (rawTitle ? rawTitle : titleFromPrompt(String(body.prompt || ''))) || 'Untitled Draft'
  return {
    value: {
      title: escapeHtml(title).slice(0, 200),
      content,
      type: String(body.type || 'Article').slice(0, 60),
      templateId: body.templateId ? String(body.templateId) : null,
      tone: String(body.tone || 'professional'),
      length: String(body.length || 'medium'),
      keywords: Array.isArray(body.keywords) ? body.keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 8) : [],
      prompt: String(body.prompt || '').slice(0, 4000)
    }
  }
}

documentsRouter.post('/', (req, res) => {
  const db = loadDb()
  const { error, value } = validatePayload(req.body || {})
  if (error) return res.status(400).json({ error })
  const now = new Date().toISOString()
  const doc = { id: randomUUID(), ...value, createdAt: now, updatedAt: now }
  db.documents.unshift(doc)
  saveDb(db)
  res.status(201).json({ document: { ...doc, ...docStats(doc.content) } })
})

documentsRouter.put('/:id', (req, res) => {
  const db = loadDb()
  const doc = findDoc(db, req.params.id)
  if (!doc) return res.status(404).json({ error: 'Document not found' })
  const { error, value } = validatePayload({ ...doc, ...(req.body || {}) })
  if (error) return res.status(400).json({ error })
  Object.assign(doc, value, { updatedAt: new Date().toISOString() })
  saveDb(db)
  res.json({ document: { ...doc, ...docStats(doc.content) } })
})

documentsRouter.delete('/:id', (req, res) => {
  const db = loadDb()
  const before = db.documents.length
  db.documents = db.documents.filter((d) => d.id !== req.params.id)
  if (db.documents.length === before) return res.status(404).json({ error: 'Document not found' })
  saveDb(db)
  res.json({ ok: true, total: db.documents.length })
})

documentsRouter.post('/clear', (req, res) => {
  const db = loadDb()
  const removed = db.documents.length
  db.documents = []
  saveDb(db)
  res.json({ ok: true, removed })
})
