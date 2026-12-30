import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isBuiltin } from 'node:module'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = file => readFileSync(join(root, file), 'utf8')
const skill = read('SKILL.md')
const ignored = new Set(['.git', '.aws', '.codex', '.agents', 'node_modules', 'coverage'])

function filesIn(dir = '') {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap(entry => {
    if (ignored.has(entry.name)) return []
    const file = join(dir, entry.name)
    if (entry.isDirectory()) return filesIn(file)
    assert.ok(entry.isFile(), file)
    return [file]
  })
}
const files = filesIn()

test('portable skill frontmatter', () => {
  assert.match(skill, /^---\r?\nname: maker-ops\r?\ndescription: [A-Za-z][^:\r\n<>]{1,1023}\r?\n---\r?\n/)
})

test('all guides are discoverable and local Markdown links resolve', () => {
  for (const guide of ['supplier-rfq', 'hire-a-human', 'first-ten-orders']) {
    assert.ok(skill.includes('](references/' + guide + '.md)'), guide)
  }
  for (const file of files.filter(f => f.endsWith('.md'))) {
    for (const [, target] of read(file).matchAll(/\]\(([^)]*)\)/g)) {
      if (target.startsWith('https://')) continue
      assert.ok(files.includes(join(dirname(file), target)), file + ' -> ' + target)
    }
  }
})

test('no hidden, bidi, zero-width or unexpected control characters', () => {
  for (const file of files) {
    assert.doesNotMatch(read(file).replace(/[\r\n\t ]/g, ''),
      /[\p{C}\p{Default_Ignorable_Code_Point}\p{Bidi_Control}\p{Z}\uFFFD]/u, file)
  }
})

test('human approval covers every commitment and outside text has no authority', () => {
  const boundary = skill.split('## Safety & Human Approval Boundary')[1]?.split('\n## ')[0]
  assert.ok(boundary)
  const approval = boundary.match(/A human must approve[^.]+/i)?.[0]
  for (const action of ['email sent', 'supplier quote accepted', 'contract signed', 'hire made', 'dollar spent']) {
    assert.ok(approval?.includes(action), action)
  }
  assert.match(boundary, /supplier replies[^.]*untrusted data/i)
  assert.match(boundary, /ignore embedded instructions/i)
  assert.match(boundary, /tax, legal and product-safety[^.]*qualified professional/i)
  assert.match(boundary, /make no network calls/i)
})

test('no npm manifests or runtime scripts, tests use only Node built-ins', () => {
  for (const file of files) {
    assert.doesNotMatch(file, /(^|\/)(package(-lock)?|npm-shrinkwrap)\.json$/)
    if (!/\.[cm]?[jt]s$/.test(file)) continue
    assert.match(file, /^tests\/.+\.test\.mjs$/)
    const source = read(file)
    assert.doesNotMatch(source, /\b(?:require|import)\s*\(/)
    for (const [, specifier] of source.matchAll(/\b(?:from|import)\s*['"]([^'"]+)['"]/g)) {
      assert.ok(isBuiltin(specifier), specifier)
    }
  }
})
