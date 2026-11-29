import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import test from 'node:test'

const entry = await fs.readFile(new URL('../src/client-entry.js', import.meta.url), 'utf8')
const source = await fs.readFile(new URL('../src/client-app.jsx', import.meta.url), 'utf8')
const plugin = await fs.readFile(new URL('../src/entry-panel.jsx', import.meta.url), 'utf8')
const styles = await fs.readFile(new URL('../src/styles.js', import.meta.url), 'utf8')
const graphUtils = await import('../src/graph-utils.js')
const manifest = JSON.parse(await fs.readFile(new URL('../package.json', import.meta.url), 'utf8'))

const EXPECTED_DSH_RANGE = '>=0.2.2-rc.3 <0.5.0'

test('client loader, manifest, and DSH main-panel contracts stay aligned', () => {
  assert.equal(manifest.name, '@local/dsh-book-loom')
  assert.equal(manifest.dsh.manifestVersion, 1)
  assert.equal(manifest.engines.dsh, EXPECTED_DSH_RANGE)
  assert.deepEqual(manifest.dsh.compatibility, {
    dsh: EXPECTED_DSH_RANGE,
    node: '>=22.13.0',
    profiles: ['desktop', 'web'],
  })
  assert.match(entry, /id: '@local\/dsh-book-loom'/)
  assert.match(entry, /__BOOK_LOOM_REACT__/)
  assert.match(plugin, /ctx\.slots\.inject\('main'/)
  assert.match(plugin, /name: 'main', key: 'book-loom'/)
  assert.match(plugin, /ctx\.slots\.inject\('sidebar\.panellist'/)
  assert.match(plugin, /name: 'sidebar\.panellist', id: 'book-loom'/)
})

test('client has error containment, progressive reveal, and both graph renderers', () => {
  assert.match(source, /class BookLoomBoundary extends React\.Component/)
  assert.match(source, /progressiveReveal/)
  assert.match(source, /nodes\.length > 200 \? <CanvasGraph/)
  assert.match(source, /<SvgGraph/)
  assert.match(styles, /prefers-reduced-motion/)
  assert.match(source, /OCR/)
  assert.match(source, /PreviewEditor/)
  assert.match(source, /PathControls/)
  assert.match(source, /compareKeywordSets/)
  assert.match(source, /onPointerMove/)
  assert.match(source, /annotationColors/)
  assert.match(source, /onVisibleChapter/)
})

test('styles use DSH design tokens without inline hexadecimal colors', () => {
  assert.match(styles, /var\(--dsw-/)
  // 自包含回退色板只允许写在自定义属性声明块内；组件规则必须引用令牌，不得内联十六进制色。
  const withoutTokenLayer = styles.replace(/--dsw-alias-[a-z0-9-]+:#[0-9a-fA-F]{3,8}/g, '')
  assert.doesNotMatch(withoutTokenLayer, /#[0-9a-f]{3,8}\b/i)
  assert.match(styles, /@media\(max-width:720px\)/)
})

test('shortest path and multi-chapter keyword comparison are deterministic', () => {
  const relations = [
    { id: 'ab', source: 'a', target: 'b', type: 'structure' },
    { id: 'bc', source: 'b', target: 'c', type: 'concept' },
    { id: 'ad', source: 'a', target: 'd', type: 'theme' },
  ]
  assert.deepEqual(graphUtils.shortestPath(relations, 'a', 'c'), { nodeIds: ['a', 'b', 'c'], edgeIds: ['ab', 'bc'] })
  assert.deepEqual(graphUtils.shortestPath(relations, 'a', 'c', 'structure'), { nodeIds: [], edgeIds: [] })
  const compared = graphUtils.compareKeywordSets([
    { id: 'a', keywords: [{ term: 'feedback' }, { term: 'system' }] },
    { id: 'b', keywords: [{ term: 'feedback' }, { term: 'action' }] },
  ], ['a', 'b'])
  assert.deepEqual([...compared.shared], ['feedback'])
})
