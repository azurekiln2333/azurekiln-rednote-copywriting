import { readJson, writeJson } from '../store.js'
import { countWords, stripTags } from '../util/text.js'

const FILE = 'db.json'

export function loadDb() {
  const db = readJson(FILE, null)
  return db && Array.isArray(db.documents) ? db : { documents: [] }
}

export function saveDb(db) {
  writeJson(FILE, db)
}

export function docStats(content) {
  const text = stripTags(content)
  return { words: countWords(text), chars: text.length }
}
