import { readJson, writeJson } from './store.js'
import { generateLocally } from './services/engine.js'
import { findTemplate } from './data/templates.js'
import { countWords, stripTags } from './util/text.js'

const FILE = 'db.json'

// First-run seed so History/Search/Pagination have something real to show.
const SEEDS = [
  { templateId: 'rednote-seeding-note', prompt: '一款适合干皮的保湿面霜，秋冬使用体验很好', tone: 'rednote', length: 'medium', keywords: ['保湿', '干皮', '秋冬'], daysAgo: 1 },
  { templateId: 'rednote-title-pack', prompt: '一人食电煮锅', tone: 'enthusiastic', length: 'short', keywords: ['电煮锅', '宿舍'], daysAgo: 2 },
  { templateId: 'rednote-store-visit', prompt: '杭州一家日式手冲咖啡馆', tone: 'casual', length: 'medium', keywords: ['咖啡馆', '手冲', '杭州'], daysAgo: 3 },
  { templateId: 'email-sequence', prompt: 'A welcome email sequence for a productivity app, targeting busy startup founders', tone: 'professional', length: 'long', keywords: ['onboarding', 'SaaS'], daysAgo: 5 },
  { templateId: 'landing-page-hero', prompt: 'A landing page for an AI-powered meeting notes tool, targeting sales teams', tone: 'persuasive', length: 'medium', keywords: ['AI notes', 'sales'], daysAgo: 6 },
  { templateId: 'facebook-ad-copy', prompt: 'Facebook ads for an eco-friendly cleaning starter kit, targeting young renters', tone: 'enthusiastic', length: 'short', keywords: ['eco', 'cleaning'], daysAgo: 8 },
  { templateId: 'product-description', prompt: 'A lightweight merino wool travel hoodie', tone: 'professional', length: 'medium', keywords: ['merino', 'travel'], daysAgo: 9 },
  { templateId: 'blog-post-outline', prompt: 'A blog post about building a morning routine that actually sticks', tone: 'storytelling', length: 'long', keywords: ['routine', 'habits'], daysAgo: 12 },
  { templateId: 'youtube-script', prompt: 'A YouTube video about five desk setup upgrades under $50', tone: 'casual', length: 'medium', keywords: ['desk setup', 'budget'], daysAgo: 14 },
  { templateId: 'rednote-roundup', prompt: '宿舍好物合集：收纳、桌面提升幸福感的平价小物', tone: 'rednote', length: 'medium', keywords: ['宿舍好物', '收纳'], daysAgo: 16 },
  { templateId: 'landing-page-hero', prompt: 'A landing page for a boutique fitness studio in Austin', tone: 'persuasive', length: 'short', keywords: ['fitness', 'local'], daysAgo: 19 },
  { templateId: 'email-sequence', prompt: 'A 3-email re-engagement sequence for an online bookstore', tone: 'casual', length: 'short', keywords: ['books', 'winback'], daysAgo: 23 },
  { templateId: 'blog-post-outline', prompt: '一篇关于远程办公效率工具的博客大纲', tone: 'professional', length: 'medium', keywords: ['远程办公', '效率'], daysAgo: 27 },
  { templateId: 'rednote-seeding-note', prompt: '一款平价好用的敏感肌防晒霜，通勤日常使用', tone: 'persuasive', length: 'medium', keywords: ['防晒', '敏感肌'], daysAgo: 31 }
]

export function loadDb() {
  const db = readJson(FILE, null)
  if (db && Array.isArray(db.documents)) return db
  return seed()
}

function seed() {
  const now = Date.now()
  const documents = SEEDS.map((s, i) => {
    const template = findTemplate(s.templateId)
    const gen = generateLocally({ prompt: s.prompt, tone: s.tone, length: s.length, keywords: s.keywords, template })
    return {
      id: `seed-${String(i + 1).padStart(3, '0')}`,
      title: gen.title,
      content: gen.html,
      type: template?.typeLabel || 'Article',
      templateId: s.templateId || null,
      tone: s.tone,
      length: s.length,
      keywords: s.keywords,
      prompt: s.prompt,
      createdAt: new Date(now - s.daysAgo * 86400000).toISOString(),
      updatedAt: new Date(now - s.daysAgo * 86400000).toISOString()
    }
  })
  const db = { documents, seededAt: new Date().toISOString() }
  writeJson(FILE, db)
  return db
}

export function saveDb(db) {
  writeJson(FILE, db)
}

export function docStats(content) {
  const text = stripTags(content)
  return { words: countWords(text), chars: text.length }
}
