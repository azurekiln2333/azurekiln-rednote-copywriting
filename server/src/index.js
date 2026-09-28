import express from 'express'
import cors from 'cors'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

import { generateRouter } from './routes/generate.js'
import { documentsRouter } from './routes/documents.js'
import { templatesRouter } from './routes/templates.js'
import { settingsRouter } from './routes/settings.js'
import { loadDb } from './seed.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3001

const app = express()
app.use(cors())
app.use(express.json({ limit: '1mb' }))

// touch the db once so first run seeds data
loadDb()

app.get('/api/health', (req, res) => res.json({ ok: true, name: 'copywriter-studio-server', time: new Date().toISOString() }))
app.use('/api/generate', generateRouter)
app.use('/api/documents', documentsRouter)
app.use('/api/templates', templatesRouter)
app.use('/api/settings', settingsRouter)

// serve the built frontend (npm run build in ../client)
const distDir = path.join(__dirname, '..', '..', 'client', 'dist')
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) return next()
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

// 404 for unknown API routes
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))

// central error handler
app.use((err, req, res, next) => {
  console.error('[server error]', err)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`✅ Copywriter Studio server running at http://localhost:${PORT}`)
  if (!fs.existsSync(distDir)) console.log('ℹ️  client/dist not found — run the Vite dev server (or build the client) to serve the UI from here.')
})
