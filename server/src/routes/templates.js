import { Router } from 'express'
import { CATEGORIES, TEMPLATES, findTemplate } from '../data/templates.js'

export const templatesRouter = Router()

templatesRouter.get('/', (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase()
  let items = TEMPLATES
  if (search) {
    items = items.filter((t) =>
      t.name.toLowerCase().includes(search) ||
      t.description.toLowerCase().includes(search) ||
      t.tags.some((tag) => tag.toLowerCase().includes(search))
    )
  }
  const categories = CATEGORIES
    .map((c) => ({ ...c, templates: items.filter((t) => t.category === c.id) }))
    .filter((c) => c.templates.length > 0)
  res.json({ categories, total: items.length })
})

templatesRouter.get('/:id', (req, res) => {
  const t = findTemplate(req.params.id)
  if (!t) return res.status(404).json({ error: 'Template not found' })
  res.json({ template: t })
})
