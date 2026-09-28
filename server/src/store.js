import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const DATA_DIR = path.join(__dirname, '..', 'data')

export function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

export function readJson(name, fallback) {
  ensureDataDir()
  const target = path.join(DATA_DIR, name)
  try {
    return JSON.parse(fs.readFileSync(target, 'utf8'))
  } catch {
    return fallback
  }
}

export function writeJson(name, value) {
  ensureDataDir()
  const target = path.join(DATA_DIR, name)
  const tmp = `${target}.${process.pid}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), 'utf8')
  fs.renameSync(tmp, target)
}
