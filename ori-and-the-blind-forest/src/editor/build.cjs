// Build a standalone editor from a local TastePixelScenes engine and its labels.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8')
const translations = ['en', 'ja', 'ko', 'de', 'fr', 'es', 'pt']
const keys = obj => Object.keys(obj).sort()
const tokens = s => (s.match(/\{\w+\}/g) || []).sort()

function buildEditor(engine, { sku, version, author, titles, labels }) {
  assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(sku), 'Invalid SKU')
  assert(/^\d+\.\d+\.\d+$/.test(version), 'Invalid version')
  assert(typeof author === 'string' && author.trim(), 'Missing credit')
  const ui = Object.fromEntries(translations.map(code => [code, JSON.parse(read(code + '.json'))]))
  assert(keys(labels.en).length, 'Missing scene labels')
  for (const code of ['zh', ...translations]) {
    assert(typeof titles[code] === 'string' && titles[code].trim(), 'Missing title ' + code)
    if (code === 'zh') continue
    for (const table of [ui, labels]) {
      assert.deepEqual(keys(table[code]), keys(table.en), 'Inconsistent dictionary ' + code)
      for (const [key, value] of Object.entries(table[code])) {
        assert(typeof value === 'string' && value.trim(), code + ' / ' + key)
        assert.deepEqual(tokens(key), tokens(value), 'Placeholder mismatch ' + code + ' / ' + key)
      }
    }
  }
  const localeData = { sku, version, author, titles, ui, labels }
  const parts = {
    LOCALES: JSON.stringify(localeData).replaceAll('<', '\\u003c'),
    ENGINE: engine.replace(/<\/script/gi, '<\\/script'),
    EDITOR: read('editor.js'),
  }
  return read('editor.html').replace(/\/\* (LOCALES|ENGINE|EDITOR) \*\//g, (_, name) => parts[name])
}

module.exports = { buildEditor }
if (require.main === module) {
  const [, , source, locales, destination] = process.argv
  if (!destination) throw Error('Usage: node build.cjs TastePixelScenes.js labels.json output.html')
  const engine = fs.readFileSync(source, 'utf8')
  const config = JSON.parse(fs.readFileSync(locales, 'utf8'))
  fs.writeFileSync(destination, buildEditor(engine, config))
}
