const React = require('react')
import {
  AlignLeft, BookOpen, BookOpenText, Check, ChevronDown, ChevronRight, CircleAlert,
  Cloud, Columns3, FileDown, FileUp, Focus, GitFork, GitMerge, Highlighter, LoaderCircle,
  Maximize2, Network, PanelBottomOpen, Pencil, RefreshCw, Scissors, Search, Settings2, Sparkles, Trash2,
  Underline, Waypoints, X,
} from 'lucide-react'
import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation } from 'd3-force'
import { compareKeywordSets, shortestPath } from './graph-utils.js'
import { STYLES } from './styles.js'
import { VIEW_META, RELATION_TYPES, PROFILE_PRESETS } from '../lib/profile.js'

const { useCallback, useEffect, useMemo, useRef, useState } = React
const API = '/api/dsh-book-loom'
const RELATION_LABELS = RELATION_TYPES
const VIEW_LABELS = Object.fromEntries(Object.entries(VIEW_META).map(([key, value]) => [key, value.label]))
const DEFAULT_PROFILE = PROFILE_PRESETS.theory
const DEFAULT_ANNOTATION_COLORS = { highlight: 'brand', underline: 'success', comment: 'warning', concept: 'error' }
const BUILD_MARK = '0.2.4'
// 节点分组配色，与 styles.js 中 .bl-node.group-0..5 一一对应：蓝 / 绿 / 金 / 橙 / 灰 / 蓝。
const GROUP_FILL_TOKENS = [
  '--dsw-alias-label-link', '--dsw-alias-label-success', '--dsw-alias-label-warning',
  '--dsw-alias-bg-brand', '--dsw-alias-label-secondary', '--dsw-alias-label-link',
]
function groupFillToken(group) { return GROUP_FILL_TOKENS[Math.abs(group || 0) % GROUP_FILL_TOKENS.length] }
// 四类关系边的颜色 / 线宽 / 虚线，与 styles.js 中 .bl-edge.structure/theme/concept/argument 对齐。
const EDGE_STYLE = {
  structure: { token: '--dsw-alias-line-structure', width: 1, dash: [] },
  theme: { token: '--dsw-alias-line-theme', width: 1, dash: [5, 4] },
  concept: { token: '--dsw-alias-label-link', width: 1.5, dash: [] },
  argument: { token: '--dsw-alias-label-warning', width: 2.5, dash: [] },
}

// 段落角色启发式分类：知识点 / 例子 / 类比对比 / 其他。后端未解析段落类型，按文本信号在前端归类。
function paragraphRole(text) {
  const t = String(text || '')
  if (/(例如|比如|举例|譬如|以.{1,6}为例|案例|譬如说)/.test(t)) return 'example'
  if (/(对比|相比|相反|类比|如同|好比|犹如|不同于|而不是|对照)/.test(t)) return 'contrast'
  if (/(？|\?|是否|如何|为什么|什么是|怎么|为何)/.test(t)) return 'other'
  return 'concept'
}
const ROLE_LABELS = { concept: '知识点', example: '例子', contrast: '类比', other: '其他' }

// 关系边标签：类型名 + 首条依据。
function relationVerb(relation) {
  const base = RELATION_LABELS[relation.type] || relation.type
  const evidence = (relation.evidence || [])[0]
  return evidence ? `${base}·${evidence}` : base
}

// 概念按首次出现章节分组，供概念胶囊墙使用。
function groupConceptsByChapter(concepts, chapters) {
  const byChapter = new Map()
  for (const concept of concepts) {
    const chapterId = concept.firstChapterId || (concept.occurrences && concept.occurrences[0] && concept.occurrences[0].chapterId)
    const chapter = chapters.find((item) => item.id === chapterId)
    const key = chapter ? chapter.title : '其他章节'
    if (!byChapter.has(key)) byChapter.set(key, [])
    byChapter.get(key).push(concept)
  }
  return [...byChapter.entries()].map(([title, items]) => ({ title, items: items.sort((a, b) => b.frequency - a.frequency) }))
}

// 成对辨析概念线索（如“类化/抽象”“正概念/负概念”）。
function isPairConcept(label) {
  const text = String(label || '')
  return /(vs\.?|VS\.?|versus)/.test(text) || /^[^/]{1,6}\/[^/]{1,6}$/.test(text)
}

// 阅读阶段：读前 / 读中 / 读后，按章节在全书顺序中的位置推断。
function readingStage(index, total) {
  if (total <= 1) return 'mid'
  const ratio = index / (total - 1)
  if (ratio < 0.34) return 'before'
  if (ratio > 0.66) return 'after'
  return 'mid'
}
const STAGE_LABELS = { before: '读前', mid: '读中', after: '读后' }

class BookLoomBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  componentDidCatch(error) { console.error('BookLoom panel failed', error) }
  render() {
    if (this.state.error) return <div className="bl-fatal" role="alert"><CircleAlert size={28} /><h2>书脉暂时无法显示</h2><p>{messageOf(this.state.error)}</p><button onClick={() => this.setState({ error: null })}>重试</button></div>
    return <BookLoomApp />
  }
}

export function BookLoomApp() {
  const [state, setState] = useState(() => window.__BOOK_LOOM_STATE__ || { books: [], jobs: [], capabilities: {} })
  const [book, setBook] = useState(() => window.__BOOK_LOOM_BOOK__ || null)
  const [preview, setPreview] = useState(null)
  const [view, setView] = useState(() => window.__BOOK_LOOM_BOOK__?.profile?.primaryView || 'chapters')
  const [selected, setSelected] = useState(() => window.__BOOK_LOOM_SELECTED__ || null)
  const [filters, setFilters] = useState(new Set(['structure', 'theme', 'concept', 'argument']))
  const [query, setQuery] = useState('')
  const [readerOpen, setReaderOpen] = useState(() => window.__BOOK_LOOM_READER_OPEN__ === true)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [pathMode, setPathMode] = useState(false)
  const [pathDraft, setPathDraft] = useState({ startId: '', targetId: '', type: 'all' })
  const [currentReadingId, setCurrentReadingId] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [exportNote, setExportNote] = useState('')
  const refreshTimer = useRef(null)

  const refresh = useCallback(async () => {
    const next = await api('/state')
    setState(next)
    return next
  }, [])

  useEffect(() => {
    if (window.__BOOK_LOOM_EMBEDDED__) return
    let cancelled = false
    ;(async () => {
      const next = await api('/state')
      if (cancelled) return
      setState(next)
      const id = routeBookId()
      if (id) {
        const target = next.books.find((item) => item.id === id)
        if (target) {
          const full = await api(`/books/${encodeURIComponent(id)}`)
          if (cancelled) return
          setBook(full)
          setView(full.profile?.primaryView || DEFAULT_PROFILE.primaryView)
        }
      }
    })().catch((reason) => { if (!cancelled) setError(messageOf(reason)) })
    return () => { cancelled = true }
  }, [])
  useEffect(() => {
    if (window.__BOOK_LOOM_EMBEDDED__) return
    if (!state.jobs.some((job) => job.status === 'running')) return
    refreshTimer.current = window.setInterval(async () => {
      try {
        const next = await refresh()
        const completed = next.jobs.find((job) => job.status === 'completed' && (!state.books.some((item) => item.id === job.bookId) || book?.id === job.bookId))
        if (completed) setBook(await api(`/books/${encodeURIComponent(completed.bookId)}`))
      } catch (reason) { setError(messageOf(reason)) }
    }, 900)
    return () => window.clearInterval(refreshTimer.current)
  }, [refresh, state.jobs, state.books, book?.id])

  const openBook = useCallback(async (id) => {
    try {
      const next = await api(`/books/${encodeURIComponent(id)}`)
      setBook(next); setSelected(null); setError('')
      setView(next.profile?.primaryView || DEFAULT_PROFILE.primaryView)
      history.replaceState(null, '', `${API}/ui/${encodeURIComponent(id)}`)
    } catch (reason) { setError(messageOf(reason)) }
  }, [])

  const handleExport = useCallback(async (id, title) => {
    setError('')
    setExportNote('')
    try {
      const saved = await api(`/books/${encodeURIComponent(id)}/export.file`)
      const mb = (saved.size / 1024 / 1024).toFixed(1)
      setExportNote(`离线网页已保存：${saved.fileName}（${mb} MB）${saved.path}`)
    } catch (reason) {
      setError(messageOf(reason))
      fallbackDownloadHtml(id, title)
    }
  }, [])

  async function importFile(file, encoding) {
    if (!file || uploading) return
    setUploading(true); setError('')
    try {
      const suffix = encoding ? `&encoding=${encodeURIComponent(encoding)}` : ''
      const next = await api(`/previews?filename=${encodeURIComponent(file.name)}${suffix}`, { method: 'POST', raw: file, contentType: file.type || 'application/octet-stream' })
      setPreview(next)
    } catch (reason) {
      if (reason.code === 'ENCODING_REQUIRED') {
        const encodingChoice = window.prompt(`无法确定文本编码。请输入编码：\n${(reason.data?.choices || []).join(' / ')}`, reason.data?.detectedEncoding || 'UTF-8')
        if (encodingChoice) { setUploading(false); return importFile(file, encodingChoice) }
      }
      setError(messageOf(reason))
    } finally { setUploading(false) }
  }

  async function editImportPreview(operation) {
    const next = await api(`/previews/${encodeURIComponent(preview.id)}/edit`, { method: 'POST', body: operation })
    setPreview(next)
  }

  async function confirmImportPreview() {
    setUploading(true); setError('')
    try {
      const job = await api(`/previews/${encodeURIComponent(preview.id)}/confirm`, { method: 'POST' })
      setPreview(null)
      await refresh()
      setBook(await api(`/books/${encodeURIComponent(job.bookId)}`))
    } catch (reason) { setError(messageOf(reason)) } finally { setUploading(false) }
  }

  async function cancelImportPreview() {
    try { await api(`/previews/${encodeURIComponent(preview.id)}`, { method: 'DELETE' }) } catch {}
    setPreview(null)
  }

  async function removeBook(id) {
    if (!window.confirm('删除这本书的结构化文本、图谱与批注？此操作不可撤销。')) return
    try {
      await api(`/books/${encodeURIComponent(id)}`, { method: 'DELETE', body: { confirm: id } })
      if (book?.id === id) setBook(null)
      await refresh()
    } catch (reason) { setError(messageOf(reason)) }
  }

  if (preview) return <PreviewEditor preview={preview} busy={uploading} onEdit={editImportPreview} onConfirm={confirmImportPreview} onCancel={cancelImportPreview} />
  if (!book) return <LibraryView state={state} uploading={uploading} error={error} onImport={importFile} onOpen={openBook} onRemove={removeBook} />

  const visible = visibleChapters(book)
  const selection = resolveSelection(book, selected)
  const results = searchBook(book, query)
  const profile = book.profile || DEFAULT_PROFILE
  const visibleViews = (profile.views || []).filter((key) => VIEW_META[key])
  const activeView = visibleViews.includes(view) ? view : (profile.primaryView || visibleViews[0] || DEFAULT_PROFILE.primaryView)
  const pathResult = shortestPath(book.relations, pathDraft.startId, pathDraft.targetId, pathDraft.type)
  function chooseGraphItem(value) {
    if (!pathMode || value.kind !== 'chapter') { setSelected(value); return }
    setPathDraft((current) => current.startId && !current.targetId ? { ...current, targetId: value.id } : { ...current, startId: value.id, targetId: '' })
    setSelected(value)
  }

  return <main className={`bl-shell ${pathMode ? 'path-open' : ''}`} data-build={BUILD_MARK}>
    <header className="bl-toolbar">
      <button className="bl-book-button" onClick={() => { setBook(null); setSelected(null); history.replaceState(null, '', `${API}/ui`) }} title="返回书库"><BookOpen size={18} /><span>{book.title}</span><ChevronDown size={14} /></button>
      <nav className="bl-view-tabs" aria-label="视图">
        {visibleViews.map((key) => <button key={key} className={activeView === key ? 'active' : ''} onClick={() => setView(key)} title={VIEW_LABELS[key]} aria-label={VIEW_LABELS[key]}>{viewIcon(key)}<span>{VIEW_LABELS[key]}</span></button>)}
      </nav>
      <label className="bl-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索章节、概念或原文" /></label>
      <button className={`bl-icon-command ${pathMode ? 'active' : ''}`} onClick={() => setPathMode((value) => !value)} title="路径模式" aria-label="路径模式"><Focus size={17} /></button>
      {!window.__BOOK_LOOM_EMBEDDED__ && (
        <button className="bl-icon-command" onClick={() => handleExport(book.id, book.title)} title="导出离线 HTML 网页" aria-label="导出离线 HTML 网页"><FileDown size={17} /></button>
      )}
      <button className={`bl-icon-command ${settingsOpen ? 'active' : ''}`} onClick={() => setSettingsOpen((value) => !value)} title="批注设置" aria-label="批注设置"><Settings2 size={17} /></button>
      <ProgressControl book={book} onChange={async (progress, progressiveReveal) => {
        const userState = await api(`/books/${book.id}/progress`, { method: 'POST', body: { progress, progressiveReveal } })
        setBook((current) => ({ ...current, userState }))
      }} />
    </header>
    {pathMode && <PathControls book={book} draft={pathDraft} result={pathResult} onChange={setPathDraft} onClose={() => setPathMode(false)} />}
    {settingsOpen && <AnnotationSettings colors={book.userState?.annotationColors || DEFAULT_ANNOTATION_COLORS} onChange={async (annotationColors) => { const userState = await api(`/books/${book.id}/settings`, { method: 'POST', body: { annotationColors } }); setBook((current) => ({ ...current, userState })) }} onClose={() => setSettingsOpen(false)} />}
    {book.analysisStatus === 'processing' && <div className="bl-processing"><LoaderCircle className="bl-spin" size={15} />正在补齐概念与关系</div>}
    {error && <div className="bl-banner" role="alert"><CircleAlert size={16} />{error}<button onClick={() => setError('')} title="关闭"><X size={15} /></button></div>}
    {exportNote && <div className="bl-banner bl-success" role="status"><Check size={16} /><span>{exportNote}</span><button onClick={() => setExportNote('')} title="关闭"><X size={15} /></button></div>}
    {query && <SearchResults results={results} onSelect={(item) => { setSelected(item); setReaderOpen(item.kind !== 'concept') }} />}
    <div className="bl-workspace">
      <ChapterTree chapters={book.chapters} visible={visible} selected={selected} onSelect={(item) => { setSelected({ kind: 'chapter', id: item.id }); setReaderOpen(true) }} />
      <section className="bl-canvas">
        {activeView === 'chapters' && <ChapterGraph book={book} chapters={visible} filters={filters} selected={selected} path={pathResult} currentReadingId={currentReadingId} onSelect={chooseGraphItem} />}
        {activeView === 'graph' && <ChapterGraph book={book} chapters={visible} filters={filters} selected={selected} path={pathResult} currentReadingId={currentReadingId} onSelect={chooseGraphItem} />}
        {activeView === 'tree' && <TreeView book={book} chapters={visible} selected={selected} currentReadingId={currentReadingId} onSelect={chooseGraphItem} />}
        {activeView === 'timeline' && <TimelineView book={book} chapters={visible} selected={selected} currentReadingId={currentReadingId} onSelect={chooseGraphItem} />}
        {activeView === 'cluster' && <ClusterView book={book} chapters={visible} selected={selected} currentReadingId={currentReadingId} onSelect={chooseGraphItem} />}
        {activeView === 'radial' && <RadialView book={book} chapters={visible} selected={selected} path={pathResult} currentReadingId={currentReadingId} onSelect={chooseGraphItem} />}
        {activeView === 'loop' && <LoopView book={book} chapters={visible} selected={selected} currentReadingId={currentReadingId} onSelect={chooseGraphItem} />}
        {activeView === 'concepts' && <ConceptGraph book={book} chapters={visible} selected={selected} currentReadingId={currentReadingId} onSelect={chooseGraphItem} />}
        {activeView === 'words' && <WordCloud book={book} selected={selected} onSelect={setSelected} />}
        <RelationLegend filters={filters} setFilters={setFilters} />
      </section>
      <DetailPanel book={book} selection={selection} onSelect={(value) => { setSelected(value); setReaderOpen(true) }} />
    </div>
    <Reader book={book} selection={selection} open={readerOpen} onOpen={setReaderOpen} onBook={setBook} onSelect={setSelected} onVisibleChapter={setCurrentReadingId} annotationColors={book.userState?.annotationColors || DEFAULT_ANNOTATION_COLORS} />
  </main>
}

function LibraryView({ state, uploading, error, onImport, onOpen, onRemove }) {
  const input = useRef(null)
  return <main className="bl-library">
    <header><div><BookOpenText size={24} /><h1>书脉</h1></div><ImportButton input={input} uploading={uploading} onImport={onImport} /></header>
    {error && <div className="bl-library-error" role="alert"><CircleAlert size={18} />{error}</div>}
    {state.jobs.filter((job) => job.status !== 'completed').map((job) => <ImportJob key={job.id} job={job} />)}
    {state.books.length === 0 && state.jobs.length === 0 ? <section className="bl-empty">
      <div className="bl-empty-mark"><Waypoints size={34} /></div><h2>导入一本书，查看它的内部脉络</h2><p>支持 EPUB、Markdown、TXT 和含文本层的 PDF；扫描版 PDF 请先 OCR</p><ImportButton input={input} uploading={uploading} onImport={onImport} primary />
    </section> : <section className="bl-book-grid">{state.books.map((item) => <article className="bl-book-card" key={item.id}>
      <button className="bl-book-open" onClick={() => onOpen(item.id)}><span className="bl-cover"><BookOpen size={25} /></span><strong>{item.title}</strong><small>{item.chapterCount} 章 · {item.conceptCount} 个概念</small><progress value={item.progress || 0} max="1" /></button>
      <button className="bl-delete" onClick={() => onRemove(item.id)} title="删除"><Trash2 size={16} /></button>
    </article>)}</section>}
  </main>
}

function PreviewEditor({ preview, busy, onEdit, onConfirm, onCancel }) {
  const [error, setError] = useState('')
  async function edit(operation) {
    try { setError(''); await onEdit(operation) } catch (reason) { setError(messageOf(reason)) }
  }
  return <main className="bl-preview">
    <header><div><BookOpenText size={22} /><div><h1>章节树预览</h1><small>{preview.filename} · {preview.format.toUpperCase()}</small></div></div><div><button className="bl-command" onClick={onCancel} disabled={busy}><X size={16} />取消</button><button className="bl-primary" onClick={onConfirm} disabled={busy}><Check size={16} />确认并解析</button></div></header>
    {error && <div className="bl-library-error" role="alert"><CircleAlert size={17} />{error}</div>}
    <section className="bl-preview-list">{preview.chapters.map((chapter, index) => <article key={chapter.id} className="bl-preview-row">
      <span className="bl-tree-index">{index + 1}</span>
      <div className="bl-preview-fields"><label><span>标题</span><input defaultValue={chapter.title} onBlur={(event) => { const title = event.target.value.trim(); if (title && title !== chapter.title) edit({ action: 'update', chapterId: chapter.id, title, level: chapter.level }) }} /></label><label><span>层级</span><select value={chapter.level} onChange={(event) => edit({ action: 'update', chapterId: chapter.id, title: chapter.title, level: Number(event.target.value) })}>{[1, 2, 3, 4, 5, 6].map((level) => <option key={level} value={level}>H{level}</option>)}</select></label></div>
      <div className="bl-preview-meta"><span>{chapter.paragraphCount} 段</span><span>{chapter.characterCount} 字</span><span>{confidenceLabel(chapter.confidence)}</span><p>{chapter.excerpt}</p></div>
      <div className="bl-preview-actions"><button title="重命名" onClick={(event) => event.currentTarget.closest('article').querySelector('input')?.focus()}><Pencil size={15} /></button><button title="与上一章合并" disabled={index === 0} onClick={() => edit({ action: 'merge', chapterId: chapter.id })}><GitMerge size={15} /></button><button title="按段落拆分" disabled={chapter.paragraphCount < 2} onClick={() => { const value = window.prompt(`拆分位置（1-${chapter.paragraphCount - 1}）`, String(Math.max(1, Math.floor(chapter.paragraphCount / 2)))); if (value) edit({ action: 'split', chapterId: chapter.id, paragraphIndex: Number(value) }) }}><Scissors size={15} /></button></div>
    </article>)}</section>
  </main>
}

function PathControls({ book, draft, result, onChange, onClose }) {
  return <div className="bl-path-controls">
    <Focus size={16} />
    <label><span>起点</span><select value={draft.startId} onChange={(event) => onChange({ ...draft, startId: event.target.value, targetId: event.target.value === draft.targetId ? '' : draft.targetId })}><option value="">选择章节</option>{book.chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}</select></label>
    <ChevronRight size={14} />
    <label><span>终点</span><select value={draft.targetId} onChange={(event) => onChange({ ...draft, targetId: event.target.value })}><option value="">选择章节</option>{book.chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}</select></label>
    <label><span>关系</span><select value={draft.type} onChange={(event) => onChange({ ...draft, type: event.target.value })}><option value="all">全部</option>{Object.entries(RELATION_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
    <output className={draft.startId && draft.targetId && result.nodeIds.length === 0 ? 'empty' : ''}>{result.nodeIds.length > 0 ? `${result.nodeIds.length} 个节点` : draft.startId && draft.targetId ? '无可达路径' : ''}</output>
    <button onClick={onClose} title="关闭路径模式"><X size={15} /></button>
  </div>
}

function AnnotationSettings({ colors, onChange, onClose }) {
  const labels = { highlight: '高亮', underline: '划线', comment: '批注', concept: '概念' }
  const choices = ['brand', 'success', 'warning', 'error']
  return <div className="bl-annotation-settings"><header><strong>批注语义色</strong><button onClick={onClose} title="关闭"><X size={15} /></button></header>{Object.entries(labels).map(([kind, label]) => <div key={kind}><span>{label}</span><div>{choices.map((color) => <button key={color} className={colors[kind] === color ? 'active' : ''} data-color={color} title={color} aria-label={`${label}：${color}`} onClick={() => onChange({ ...colors, [kind]: color })} />)}</div></div>)}</div>
}

function ImportButton({ input, uploading, onImport, primary = false }) {
  return <><input ref={input} className="bl-file-input" type="file" accept=".epub,.md,.markdown,.txt,.pdf,application/epub+zip,text/markdown,text/plain,application/pdf" onChange={(event) => { const file = event.target.files?.[0]; if (file) onImport(file); event.target.value = '' }} />
    <button className={primary ? 'bl-primary' : 'bl-command'} disabled={uploading} onClick={() => input.current?.click()}>{uploading ? <LoaderCircle className="bl-spin" size={17} /> : <FileUp size={17} />}导入书籍</button></>
}

function ImportJob({ job }) {
  const labels = { queued: '等待解析', structure: '正在提取章节结构', keywords: '正在抽取关键词', relations: '正在建立关系', saving: '正在保存', cancelled: '已取消' }
  return <section className={`bl-job ${job.status}`}><div><LoaderCircle className={job.status === 'running' ? 'bl-spin' : ''} size={18} /><strong>{job.filename}</strong><span>{job.error?.message || labels[job.stage] || job.stage}</span></div><progress value={job.progress || 0} max="1" /></section>
}

function ProgressControl({ book, onChange }) {
  const state = book.userState || {}
  const percent = Math.round((state.progress || 0) * 100)
  return <div className="bl-progress-control"><label title="阅读进度"><span>{percent}%</span><input type="range" min="0" max="100" value={percent} onChange={(event) => onChange(Number(event.target.value) / 100, state.progressiveReveal)} /></label><label className="bl-toggle"><input type="checkbox" checked={state.progressiveReveal !== false} onChange={(event) => onChange(state.progress || 0, event.target.checked)} /><span />只看当前进度</label></div>
}

function ChapterTree({ chapters, visible, selected, onSelect }) {
  const visibleIds = new Set(visible.map((item) => item.id))
  return <aside className="bl-tree"><h2>章节</h2><div className="bl-tree-list">{chapters.map((chapter) => <button key={chapter.id} style={{ '--bl-depth': Math.max(0, chapter.level - 1) }} className={`${selected?.id === chapter.id ? 'active ' : ''}${visibleIds.has(chapter.id) ? '' : 'locked'}`} onClick={() => onSelect(chapter)}><span className="bl-tree-index">{chapter.index + 1}</span><span>{chapter.title}</span></button>)}</div></aside>
}

function ChapterGraph({ book, chapters, filters, selected, path, currentReadingId, onSelect }) {
  const chapterIds = new Set(chapters.map((item) => item.id))
  const links = book.relations.filter((item) => filters.has(item.type) && chapterIds.has(item.source) && chapterIds.has(item.target))
  return <GraphSurface nodes={chapters.map((chapter) => ({ id: chapter.id, label: chapter.title, size: 8 + Math.min(20, Math.sqrt(chapter.wordCount || 1)), group: Math.max(1, chapter.level) }))} links={links} selected={selected} path={path} currentReadingId={currentReadingId} onSelect={(item) => onSelect(item.type ? { kind: 'relation', id: item.id } : { kind: 'chapter', id: item.id })} />
}

function ConceptGraph({ book, chapters, selected, currentReadingId, onSelect }) {
  const chapterIds = new Set(chapters.map((item) => item.id))
  const concepts = book.concepts.filter((concept) => concept.occurrences.some((item) => chapterIds.has(item.chapterId))).slice(0, 180)
  const paragraphConcepts = new Map()
  for (const concept of concepts) for (const occurrence of concept.occurrences) {
    const values = paragraphConcepts.get(occurrence.paragraphId) || []
    values.push(concept.id); paragraphConcepts.set(occurrence.paragraphId, values)
  }
  const pairs = new Map()
  for (const values of paragraphConcepts.values()) for (let a = 0; a < values.length; a += 1) for (let b = a + 1; b < values.length; b += 1) {
    const key = [values[a], values[b]].sort().join(':'); pairs.set(key, (pairs.get(key) || 0) + 1)
  }
  const links = [...pairs].map(([key, weight]) => { const [source, target] = key.split(':'); return { id: `concept-link-${key}`, source, target, type: 'concept', weight } }).slice(0, 360)
  return <GraphSurface nodes={concepts.map((concept) => ({ id: concept.id, label: concept.label, size: 7 + Math.min(24, Math.sqrt(concept.frequency) * 3), group: book.chapters.findIndex((item) => item.id === concept.firstChapterId) % 6 }))} links={links} selected={selected} currentReadingId={currentReadingId} onSelect={(item) => onSelect({ kind: 'concept', id: item.id })} />
}

function GraphSurface({ nodes, links, selected, path = { nodeIds: [], edgeIds: [] }, currentReadingId, onSelect }) {
  const [layout, setLayout] = useState([])
  useEffect(() => {
    const width = 900; const height = 620
    const next = nodes.map((node, index) => ({ ...node, x: width / 2 + Math.cos(index) * 80, y: height / 2 + Math.sin(index) * 80 }))
    const simulation = forceSimulation(next).force('charge', forceManyBody().strength(-90)).force('center', forceCenter(width / 2, height / 2)).force('collision', forceCollide().radius((node) => node.size + 13)).force('link', forceLink(links.map((item) => ({ ...item }))).id((node) => node.id).distance(70).strength(0.2)).stop()
    for (let index = 0; index < Math.min(240, 40 + nodes.length * 2); index += 1) simulation.tick()
    setLayout(next.map((node) => ({ ...node })))
    return () => simulation.stop()
  }, [nodes.map((item) => item.id).join('|'), links.map((item) => item.id).join('|')])
  return nodes.length > 200 ? <CanvasGraph nodes={layout} links={links} selected={selected} path={path} currentReadingId={currentReadingId} onSelect={onSelect} /> : <SvgGraph nodes={layout} links={links} selected={selected} path={path} currentReadingId={currentReadingId} onSelect={onSelect} />
}

function SvgGraph({ nodes, links, selected, path, currentReadingId, onSelect }) {
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 })
  const [positions, setPositions] = useState(nodes)
  const [hovered, setHovered] = useState('')
  const pan = useRef(null)
  useEffect(() => setPositions(nodes), [nodes])
  const nodeMap = new Map(positions.map((item) => [item.id, item]))
  const selectedNode = selected?.kind === 'chapter' || selected?.kind === 'concept' ? selected.id : null
  const focusId = hovered || selectedNode
  const neighbors = connectedNodeIds(links, focusId)
  const focusNode = focusId ? nodeMap.get(focusId) : null
  const pathNodes = new Set(path.nodeIds); const pathEdges = new Set(path.edgeIds); const pathActive = pathNodes.size > 0
  useEffect(() => {
    const target = nodeMap.get(selectedNode)
    if (target) setTransform((current) => ({ ...current, x: 450 - target.x * current.scale, y: 310 - target.y * current.scale }))
  }, [selectedNode])
  return <svg className="bl-graph" viewBox="0 0 900 620" tabIndex="0" aria-label="互动图谱" onWheel={(event) => { const scale = Math.max(0.45, Math.min(2.5, transform.scale * (event.deltaY > 0 ? 0.9 : 1.1))); setTransform({ ...transform, scale }) }} onPointerDown={(event) => { if (event.target !== event.currentTarget) return; event.currentTarget.setPointerCapture(event.pointerId); pan.current = { x: event.clientX, y: event.clientY, tx: transform.x, ty: transform.y } }} onPointerMove={(event) => { if (!pan.current) return; setTransform((current) => ({ ...current, x: pan.current.tx + event.clientX - pan.current.x, y: pan.current.ty + event.clientY - pan.current.y })) }} onPointerUp={() => { pan.current = null }}>
    <g transform={`translate(${transform.x} ${transform.y}) scale(${transform.scale})`}>
      {links.map((link) => { const sourceId = typeof link.source === 'object' ? link.source.id : link.source; const targetId = typeof link.target === 'object' ? link.target.id : link.target; const source = nodeMap.get(sourceId); const target = nodeMap.get(targetId); if (!source || !target) return null; const onFocus = focusId && (sourceId === focusId || targetId === focusId); const dimmed = (focusId && !onFocus) || (pathActive && !pathEdges.has(link.id)); const label = RELATION_LABELS[link.type] || '关联'; const mx = (source.x + target.x) / 2; const my = (source.y + target.y) / 2; return <g key={link.id}><line className={`bl-edge ${link.type} ${selected?.id === link.id ? 'selected' : ''} ${pathEdges.has(link.id) ? 'path' : ''} ${onFocus ? 'active' : ''} ${dimmed ? 'dimmed' : ''}`} x1={source.x} y1={source.y} x2={target.x} y2={target.y} onClick={() => onSelect(link)} />{!dimmed && links.length <= 120 && <text className="bl-edge-label" x={mx} y={my} textAnchor="middle" dy="-3">{label}</text>}</g> })}
      {positions.map((node) => { const dimmed = (focusId && node.id !== focusId && !neighbors.has(node.id)) || (pathActive && !pathNodes.has(node.id)); const neighbor = focusId && node.id !== focusId && neighbors.has(node.id); return <g key={node.id} className={`bl-node group-${Math.abs(node.group || 0) % 6} ${selectedNode === node.id ? 'selected' : ''} ${currentReadingId === node.id ? 'reading' : ''} ${pathNodes.has(node.id) ? 'path' : ''} ${neighbor ? 'neighbor' : ''} ${dimmed ? 'dimmed' : ''}`} transform={`translate(${node.x} ${node.y})`} role="button" tabIndex="0" onPointerEnter={() => setHovered(node.id)} onPointerLeave={() => setHovered('')} onPointerDown={(event) => { event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); pan.current = { nodeId: node.id, x: event.clientX, y: event.clientY, ox: node.x, oy: node.y, moved: false } }} onPointerMove={(event) => { if (pan.current?.nodeId !== node.id) return; const rect = event.currentTarget.ownerSVGElement.getBoundingClientRect(); const dx = (event.clientX - pan.current.x) * 900 / rect.width / transform.scale; const dy = (event.clientY - pan.current.y) * 620 / rect.height / transform.scale; if (Math.abs(dx) + Math.abs(dy) > 2) pan.current.moved = true; setPositions((current) => current.map((item) => item.id === node.id ? { ...item, x: pan.current.ox + dx, y: pan.current.oy + dy } : item)) }} onPointerUp={() => { if (!pan.current?.moved) onSelect(node); pan.current = null }} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onSelect(node) }}><circle className="bl-node-ring" r={node.size + 7} /><circle className="bl-node-main" r={node.size} /><circle className="bl-node-sheen" r={node.size} /><text y={node.size + 15}>{node.label}</text></g> })}
      {focusNode && (() => { const w = 138, h = 44; let tx = focusNode.x + 16, ty = focusNode.y - h - 10; if (tx + w > 900) tx = focusNode.x - w - 16; if (ty < 0) ty = focusNode.y + 18; const sub = `邻居 ${neighbors.size} 个${currentReadingId === focusNode.id ? ' · 当前阅读' : ''}`; return <g pointerEvents="none"><rect className="bl-tip" x={tx} y={ty} width={w} height={h} /><text className="bl-tip-t" x={tx + 10} y={ty + 18}>{focusNode.label}</text><text className="bl-tip-s" x={tx + 10} y={ty + 34}>{sub}</text></g> })()}
    </g>
  </svg>
}

function CanvasGraph({ nodes, links, selected, path, currentReadingId, onSelect }) {
  const canvas = useRef(null)
  const transform = useRef({ x: 0, y: 0, scale: 1 })
  const positions = useRef(nodes)
  const interaction = useRef(null)
  const hovered = useRef('')
  useEffect(() => { positions.current = nodes; draw() }, [nodes])
  const draw = useCallback(() => {
    const element = canvas.current; if (!element) return
    const ratio = window.devicePixelRatio || 1; const rect = element.getBoundingClientRect()
    element.width = Math.max(1, rect.width * ratio); element.height = Math.max(1, rect.height * ratio)
    const context = element.getContext('2d'); context.scale(ratio, ratio); context.clearRect(0, 0, rect.width, rect.height)
    const sx = rect.width / 900; const sy = rect.height / 620; const nodeMap = new Map(positions.current.map((item) => [item.id, item])); const pathNodes = new Set(path.nodeIds); const pathEdges = new Set(path.edgeIds); const pathActive = pathNodes.size > 0; const neighbors = connectedNodeIds(links, hovered.current)
    context.save(); context.translate(transform.current.x, transform.current.y); context.scale(transform.current.scale * sx, transform.current.scale * sy)
    for (const link of links) { const sourceId = typeof link.source === 'object' ? link.source.id : link.source; const targetId = typeof link.target === 'object' ? link.target.id : link.target; const source = nodeMap.get(sourceId); const target = nodeMap.get(targetId); if (!source || !target) continue; const edgeDimmed = (hovered.current && sourceId !== hovered.current && targetId !== hovered.current) || (pathActive && !pathEdges.has(link.id)); const onPath = pathEdges.has(link.id); const onSelected = selected?.id === link.id; const es = EDGE_STYLE[link.type] || EDGE_STYLE.structure; context.globalAlpha = edgeDimmed ? 0.08 : onPath || onSelected ? 1 : 0.42; context.strokeStyle = onPath || onSelected ? cssToken('--dsw-alias-bg-brand', element) : cssToken(es.token, element); context.lineWidth = onPath || onSelected ? 3 : es.width; context.setLineDash(es.dash); context.beginPath(); context.moveTo(source.x, source.y); context.lineTo(target.x, target.y); context.stroke() }
    context.setLineDash([])
    context.globalAlpha = 1
    for (const node of positions.current) { const dimmed = (hovered.current && node.id !== hovered.current && !neighbors.has(node.id)) || (pathActive && !pathNodes.has(node.id)); const active = node.id === selected?.id || node.id === currentReadingId || pathNodes.has(node.id); context.globalAlpha = dimmed ? 0.14 : 1; context.beginPath(); context.fillStyle = active ? cssToken('--dsw-alias-bg-brand', element) : cssToken(groupFillToken(node.group), element); context.strokeStyle = active ? cssToken('--dsw-alias-bg-brand', element) : cssToken('--dsw-alias-border-primary', element); context.lineWidth = pathNodes.has(node.id) ? 3 : 1; context.arc(node.x, node.y, node.size, 0, Math.PI * 2); context.fill(); context.stroke(); if (transform.current.scale >= 1.15) { context.fillStyle = cssToken('--dsw-alias-label-primary', element); context.font = '11px system-ui'; context.fillText(node.label.slice(0, 32), node.x + node.size + 4, node.y + 4) } }
    context.restore()
  }, [links, selected, path, currentReadingId])
  useEffect(() => { draw(); const observer = new ResizeObserver(draw); if (canvas.current) observer.observe(canvas.current); return () => observer.disconnect() }, [draw])
  function point(event) { const rect = event.currentTarget.getBoundingClientRect(); return { rect, x: (event.clientX - rect.left - transform.current.x) / (rect.width / 900 * transform.current.scale), y: (event.clientY - rect.top - transform.current.y) / (rect.height / 620 * transform.current.scale) } }
  return <canvas ref={canvas} className="bl-graph bl-canvas-graph" aria-label="大型互动图谱" onWheel={(event) => { transform.current.scale = Math.max(0.4, Math.min(2.5, transform.current.scale * (event.deltaY > 0 ? 0.9 : 1.1))); draw() }} onPointerDown={(event) => { const location = point(event); const node = positions.current.find((item) => Math.hypot(item.x - location.x, item.y - location.y) <= item.size + 5); event.currentTarget.setPointerCapture(event.pointerId); interaction.current = node ? { type: 'node', node, x: location.x, y: location.y, ox: node.x, oy: node.y, moved: false } : { type: 'pan', x: event.clientX, y: event.clientY, tx: transform.current.x, ty: transform.current.y } }} onPointerMove={(event) => { const location = point(event); if (!interaction.current) { hovered.current = positions.current.find((item) => Math.hypot(item.x - location.x, item.y - location.y) <= item.size + 5)?.id || ''; draw(); return } if (interaction.current.type === 'pan') { transform.current.x = interaction.current.tx + event.clientX - interaction.current.x; transform.current.y = interaction.current.ty + event.clientY - interaction.current.y } else { const dx = location.x - interaction.current.x; const dy = location.y - interaction.current.y; interaction.current.node.x = interaction.current.ox + dx; interaction.current.node.y = interaction.current.oy + dy; interaction.current.moved ||= Math.abs(dx) + Math.abs(dy) > 2 } draw() }} onPointerUp={() => { if (interaction.current?.type === 'node' && !interaction.current.moved) onSelect(interaction.current.node); interaction.current = null }} onPointerLeave={() => { hovered.current = ''; draw() }} />
}

const GRAPH_W = 900
const GRAPH_H = 620

function nodeClass(selected, id, currentReadingId) {
  return `bl-node ${selected?.id === id ? 'selected' : ''} ${currentReadingId === id ? 'reading' : ''}`
}

/** 层级树：按标题层级分列缩进，父子以结构边相连；parentId 缺失时退化为缩进列。 */
function TreeView({ chapters, selected, currentReadingId, onSelect }) {
  const ROW_H = 44
  const rows = chapters.map((chapter, index) => {
    const level = Math.max(1, chapter.level || 1)
    const y = 32 + index * ROW_H
    return { chapter, x: 90 + (level - 1) * 150, y }
  })
  const byId = new Map(rows.map((row) => [row.chapter.id, row]))
  const treeHeight = 32 + rows.length * ROW_H + 20
  return (
    <div className="bl-tree-scroll">
      <svg className="bl-graph" width={GRAPH_W} height={treeHeight} role="img" aria-label="层级树">
        {rows.map((row) => {
          const parent = row.chapter.parentId ? byId.get(row.chapter.parentId) : null
          return parent ? <line key={`e-${row.chapter.id}`} className="bl-edge structure" x1={parent.x} y1={parent.y} x2={row.x} y2={row.y} /> : null
        })}
        {rows.map((row) => (
          <g key={row.chapter.id} className={nodeClass(selected, row.chapter.id, currentReadingId)} transform={`translate(${row.x} ${row.y})`} role="button" tabIndex={0}
            onClick={() => onSelect({ kind: 'chapter', id: row.chapter.id })} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onSelect({ kind: 'chapter', id: row.chapter.id }) }}>
            <circle r={10} /><text y={16}>{row.chapter.title}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

/** 时间轴：章节沿横轴均布，节点上下交替，结构边沿轴承接。 */
function TimelineView({ chapters, selected, currentReadingId, onSelect }) {
  const count = chapters.length
  const xAt = (index) => 70 + (GRAPH_W - 140) * (count === 1 ? 0.5 : index / (count - 1))
  const yAt = (index) => (index % 2 === 0 ? 248 : 372)
  return <svg className="bl-graph" viewBox={`0 0 ${GRAPH_W} ${GRAPH_H}`} role="img" aria-label="时间轴">
    <line x1={60} y1={310} x2={GRAPH_W - 60} y2={310} className="bl-edge" />
    {chapters.map((chapter, index) => {
      const x = xAt(index); const y = yAt(index)
      return <g key={chapter.id} className={nodeClass(selected, chapter.id, currentReadingId)} transform={`translate(${x} ${y})`} role="button" tabIndex={0}
        onClick={() => onSelect({ kind: 'chapter', id: chapter.id })} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onSelect({ kind: 'chapter', id: chapter.id }) }}>
        <line x1={0} y1={y - 310} x2={0} y2={0} className="bl-edge structure" />
        <circle r={10} /><text y={y === 248 ? -16 : 18} textAnchor="middle">{chapter.title}</text>
      </g>
    })}
  </svg>
}

/** 主题簇：按章节首个关键词归簇，每簇环形均布在固定簇中心周围。 */
function ClusterView({ book, chapters, selected, currentReadingId, onSelect }) {
  const clusters = new Map()
  chapters.forEach((chapter, index) => {
    const key = (chapter.keywords && chapter.keywords[0] && chapter.keywords[0].term) || `簇${(index % 3) + 1}`
    if (!clusters.has(key)) clusters.set(key, [])
    clusters.get(key).push(chapter)
  })
  const keys = [...clusters.keys()].slice(0, 5)
  const centers = keys.map((_, index) => ({
    x: GRAPH_W / 2 + Math.cos((index / Math.max(1, keys.length)) * Math.PI * 2) * 260,
    y: GRAPH_H / 2 + Math.sin((index / Math.max(1, keys.length)) * Math.PI * 2) * 180,
  }))
  return <svg className="bl-graph" viewBox={`0 0 ${GRAPH_W} ${GRAPH_H}`} role="img" aria-label="主题簇">
    {keys.map((key, clusterIndex) => {
      const center = centers[clusterIndex]
      const members = clusters.get(key)
      return members.map((chapter, memberIndex) => {
        const angle = (memberIndex / Math.max(1, members.length)) * Math.PI * 2
        const x = center.x + Math.cos(angle) * 56
        const y = center.y + Math.sin(angle) * 44
        return <g key={chapter.id} className={nodeClass(selected, chapter.id, currentReadingId)} transform={`translate(${x} ${y})`} role="button" tabIndex={0}
          onClick={() => onSelect({ kind: 'chapter', id: chapter.id })} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onSelect({ kind: 'chapter', id: chapter.id }) }}>
          <circle r={9} /><text y={15}>{chapter.title}</text>
        </g>
      })
    })}
  </svg>
}

function RadialView({ book, chapters, selected, path, currentReadingId, onSelect }) {  const [mode, setMode] = useState('order')
  const radius = 220; const center = 310
  const pathNodes = new Set(path?.nodeIds || [])
  return <div className="bl-radial-wrap"><div className="bl-radial-modes" role="tablist">{[['order', '阅读顺序'], ['theme', '主题弧线'], ['concept', '概念密度']].map(([key, label]) => <button key={key} className={mode === key ? 'active' : ''} onClick={() => setMode(key)}>{label}</button>)}</div><svg className="bl-radial" viewBox="0 0 620 620" aria-label="径向脉络图"><circle className="bl-radial-track" cx={center} cy={center} r={radius} />{chapters.map((chapter, index) => {
    const angle = (Math.PI * 2 * index / Math.max(1, chapters.length)) - Math.PI / 2; const conceptCount = book.concepts.filter((concept) => concept.occurrences.some((item) => item.chapterId === chapter.id)).length; const themeStrength = (chapter.keywords || []).slice(0, 8).reduce((total, item) => total + item.weight, 0); const offset = mode === 'theme' ? Math.min(55, themeStrength * 2) : mode === 'concept' ? Math.min(55, conceptCount * 3) : 0; const nodeRadius = radius - offset; const x = center + Math.cos(angle) * nodeRadius; const y = center + Math.sin(angle) * nodeRadius; const dimmed = pathNodes.size > 0 && !pathNodes.has(chapter.id)
    return <g key={chapter.id} className={`bl-node ${selected?.id === chapter.id ? 'selected' : ''} ${currentReadingId === chapter.id ? 'reading' : ''} ${pathNodes.has(chapter.id) ? 'path' : ''} ${dimmed ? 'dimmed' : ''}`} transform={`translate(${x} ${y})`} role="button" tabIndex="0" onClick={() => onSelect({ kind: 'chapter', id: chapter.id })} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onSelect({ kind: 'chapter', id: chapter.id }) }}><circle r={mode === 'concept' ? 8 + Math.min(16, conceptCount) : 9 + Math.min(12, (chapter.keywords?.length || 0) / 2)} /><text textAnchor={x < center ? 'end' : 'start'} x={x < center ? -16 : 16} y="4">{chapter.title}</text></g>
  })}<text className="bl-radial-center" x={center} y={center - 6} textAnchor="middle">{book.title}</text><text className="bl-radial-sub" x={center} y={center + 18} textAnchor="middle">{chapters.length} 个可见章节</text></svg></div>
}

/** 流程靶图：章节沿阅读顺序成环排布，中心为全书，点节点联动右侧卡与阅读器。 */
function LoopView({ book, chapters, selected, currentReadingId, onSelect }) {
  const center = 310; const radius = 205; const count = Math.max(1, chapters.length)
  const conceptCount = (chapterId) => book.concepts.filter((concept) => concept.occurrences.some((item) => item.chapterId === chapterId)).length
  return <div className="bl-loop-wrap"><svg className="bl-loop-svg" viewBox="0 0 620 620" role="img" aria-label="流程靶图">
    <circle className="bl-loop-track" cx={center} cy={center} r={radius} />
    {chapters.map((chapter, index) => {
      const angle = (Math.PI * 2 * index / count) - Math.PI / 2
      const x = center + Math.cos(angle) * radius
      const y = center + Math.sin(angle) * radius
      const active = selected?.id === chapter.id
      const reading = currentReadingId === chapter.id
      return <g key={chapter.id} className={`bl-loop-node ${active ? 'selected' : ''} ${reading ? 'reading' : ''}`} transform={`translate(${x} ${y})`} role="button" tabIndex="0" onClick={() => onSelect({ kind: 'chapter', id: chapter.id })} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onSelect({ kind: 'chapter', id: chapter.id }) }}>
        <rect className="bl-loop-card" x={-66} y={-27} width={132} height={54} rx={10} />
        <text className="bl-loop-title" y={-3} textAnchor="middle">{chapter.title.slice(0, 11)}</text>
        <text className="bl-loop-sub" y={14} textAnchor="middle">{conceptCount(chapter.id)} 概念</text>
      </g>
    })}
    <text className="bl-loop-center" x={center} y={center - 4} textAnchor="middle">{book.title.slice(0, 12)}</text>
    <text className="bl-loop-center-sub" x={center} y={center + 18} textAnchor="middle">{chapters.length} 章 · 循环推进</text>
  </svg></div>
}

function WordCloud({ book, selected, onSelect }) {
  const [chapterIds, setChapterIds] = useState(() => selected?.kind === 'chapter' ? [selected.id] : [])
  useEffect(() => { if (selected?.kind === 'chapter') setChapterIds((current) => current.includes(selected.id) ? current : [...current.slice(-2), selected.id]) }, [selected?.kind, selected?.id])
  const { selected: compared, shared } = compareKeywordSets(book.chapters, chapterIds)
  const groups = compared.length > 0 ? compared.map((chapter) => ({ id: chapter.id, title: chapter.title, words: chapter.keywords || [] })) : [{ id: 'all', title: '全书', words: aggregateKeywords(book.chapters) }]
  function toggle(id) { setChapterIds((current) => current.includes(id) ? current.filter((value) => value !== id) : current.length < 3 ? [...current, id] : [...current.slice(1), id]) }
  return <div className="bl-word-workspace"><div className="bl-word-select">{book.chapters.map((chapter) => <label key={chapter.id} className={chapterIds.includes(chapter.id) ? 'active' : ''}><input type="checkbox" checked={chapterIds.includes(chapter.id)} onChange={() => toggle(chapter.id)} /><span>{chapter.title}</span></label>)}</div><div className={`bl-word-columns columns-${groups.length}`}>{groups.map((group) => <section key={group.id}><h2>{group.title}</h2><div className="bl-word-cloud" aria-label={`${group.title}关键词云`}>{group.words.slice(0, 70).map((word, index) => <button key={word.term} className={shared.has(word.term) ? 'shared' : ''} style={{ '--bl-weight': Math.min(2.1, 0.82 + word.weight / Math.max(group.words[0]?.weight || 1, 1) * 1.28), '--bl-row': index % 6 }} onClick={() => { const concept = book.concepts.find((item) => item.label === word.term); if (concept) onSelect({ kind: 'concept', id: concept.id }) }}>{word.term}</button>)}</div></section>)}</div></div>
}

function RelationLegend({ filters, setFilters }) {
  return <div className="bl-legend">{Object.entries(RELATION_LABELS).map(([key, label]) => <button key={key} className={`${key} ${filters.has(key) ? 'active' : ''}`} onClick={() => setFilters((current) => { const next = new Set(current); next.has(key) ? next.delete(key) : next.add(key); return next })}><i />{label}</button>)}</div>
}

function ConceptWall({ concepts, chapters, selectedId, onSelect }) {
  const groups = groupConceptsByChapter(concepts, chapters)
  const [expanded, setExpanded] = useState(new Set())
  const toggle = (title) => setExpanded((current) => { const next = new Set(current); if (next.has(title)) next.delete(title); else next.add(title); return next })
  if (!groups.length) return null
  return <div className="bl-concept-wall">
    {groups.map((group) => {
      const open = expanded.has(group.title)
      const items = open ? group.items : group.items.slice(0, 6)
      return <section key={group.title} className="bl-wall-group">
        <h3>{group.title} · {group.items.length}</h3>
        <div className="bl-wall-chips">
          {items.map((concept) => <button key={concept.id} className={`bl-wall-chip ${selectedId === concept.id ? 'active' : ''}`} onClick={() => onSelect({ kind: 'concept', id: concept.id })}>
            <span>{concept.label}</span>{isPairConcept(concept.label) && <span className="bl-pair-badge">辨</span>}<small>{concept.frequency}次</small>
          </button>)}
        </div>
        {group.items.length > 6 && <button className="bl-wall-more" onClick={() => toggle(group.title)}>{open ? '收起' : `展开全部 ${group.items.length} 项`}</button>}
      </section>
    })}
  </div>
}

function DetailPanel({ book, selection, onSelect }) {
  const profile = book.profile || DEFAULT_PROFILE
  if (!selection) return <aside className="bl-detail"><span className="bl-eyebrow">{profile.genre} · {profile.structureStrength}</span><h2>本书概览</h2><div className="bl-stats"><strong>{book.chapters.length}<span>章节</span></strong><strong>{book.concepts.length}<span>概念</span></strong><strong>{book.relations.length}<span>关系</span></strong></div><p className="bl-muted">{profile.hint}</p><ConceptWall concepts={book.concepts} chapters={book.chapters} selectedId={null} onSelect={onSelect} /></aside>
  if (selection.kind === 'chapter') {
    const chapter = selection.value
    const stage = readingStage(chapter.index, book.chapters.length)
    const conceptCount = book.concepts.filter((concept) => concept.occurrences.some((item) => item.chapterId === chapter.id)).length
    const related = book.relations.filter((item) => item.source === chapter.id || item.target === chapter.id).slice(0, 12)
    return <aside className="bl-detail">
      <span className="bl-eyebrow">第 {chapter.index + 1} 章</span>
      <h2>{chapter.title} <span className={`bl-stage ${stage}`}>{STAGE_LABELS[stage]}</span></h2>
      <p className="bl-detail-lead">{chapter.summary || '本章暂无可用的抽取式摘要。'}</p>
      <div className="bl-detail-meta-row">
        <div><span>篇幅</span><strong>{chapter.wordCount || 0} 字</strong></div>
        <div><span>关键词</span><strong>{(chapter.keywords || []).length}</strong></div>
        <div><span>涉及概念</span><strong>{conceptCount}</strong></div>
      </div>
      <section className="bl-detail-section"><h3>本章步骤</h3><div className="bl-step-list">
        {(chapter.paragraphs || []).map((paragraph, index) => { const role = paragraphRole(paragraph.text); const active = selection.paragraphId === paragraph.id; return <button key={paragraph.id} className={`bl-step-item ${active ? 'active' : ''}`} onClick={() => onSelect({ kind: 'text', chapterId: chapter.id, paragraphId: paragraph.id })}><span className="bl-step-num">{index + 1}</span><span className="bl-step-title">{ROLE_LABELS[role]}</span><span className="bl-step-hint">{paragraph.text.slice(0, 28)}</span></button> })}
      </div></section>
      <section className="bl-detail-section"><h3>关键词</h3><div className="bl-chips">{(chapter.keywords || []).slice(0, 10).map((word) => <span key={word.term}>{word.term}</span>)}</div></section>
      <section className="bl-detail-section"><h3>关联章节</h3><div className="bl-relations">{related.map((item) => { const otherId = item.source === chapter.id ? item.target : item.source; const other = book.chapters.find((c) => c.id === otherId); return <button key={item.id} onClick={() => other && onSelect({ kind: 'chapter', id: otherId })}><i className={item.type} /><span>{other?.title}</span><small>{RELATION_LABELS[item.type]}{item.inferred ? ' · 推断' : ''}</small></button> })}</div></section>
      <button className="bl-primary" onClick={() => onSelect({ kind: 'chapter', id: chapter.id })}><BookOpen size={16} />回到原文</button>
    </aside>
  }
  if (selection.kind === 'concept') return <aside className="bl-detail"><span className="bl-eyebrow">概念</span><h2>{selection.value.label}{isPairConcept(selection.value.label) && <span className="bl-pair-badge">辨析</span>}</h2><div className="bl-stats"><strong>{selection.value.frequency}<span>出现</span></strong><strong>{selection.value.chapterCount}<span>章节</span></strong></div><h3>出现索引</h3><div className="bl-occurrences">{selection.value.occurrences.slice(0, 20).map((item, index) => <button key={`${item.paragraphId}-${index}`} onClick={() => onSelect({ kind: 'occurrence', id: selection.value.id, occurrence: item })}><span>{book.chapters.find((chapter) => chapter.id === item.chapterId)?.title}</span><small>{item.excerpt}</small></button>)}</div></aside>
  const relation = selection.value
  const source = book.chapters.find((item) => item.id === relation.source); const target = book.chapters.find((item) => item.id === relation.target)
  return <aside className="bl-detail"><span className="bl-eyebrow">{RELATION_LABELS[relation.type]}{relation.inferred ? ' · 推断关系' : ''}</span><h2>{source?.title} → {target?.title}</h2><h3>关系依据</h3><div className="bl-chips">{relation.evidence.map((item) => <span key={item}>{item}</span>)}</div><p className="bl-muted">强度 {Math.round(relation.weight * 100)}%</p><button className="bl-primary" onClick={() => onSelect({ kind: 'comparison', id: relation.id })}><Columns3 size={16} />并排对比原文</button></aside>
}

function Reader({ book, selection, open, onOpen, onBook, onSelect, onVisibleChapter, annotationColors }) {
  const chapterIds = selectionChapterIds(selection)
  const chapters = chapterIds.map((id) => book.chapters.find((item) => item.id === id)).filter(Boolean)
  const shown = chapters.length ? chapters : [book.chapters[0]].filter(Boolean)
  const [selectionRange, setSelectionRange] = useState(null)
  useEffect(() => { setSelectionRange(null) }, [selection?.kind, selection?.id])
  useEffect(() => { if (open && shown[0]) onVisibleChapter(shown[0].id) }, [open, shown[0]?.id])
  async function annotate(kind) {
    if (!selectionRange) return
    try {
      const annotation = await api(`/books/${book.id}/annotations`, { method: 'POST', body: { ...selectionRange, kind, color: annotationColors[kind], note: kind === 'comment' ? window.prompt('批注内容') || '' : '' } })
      onBook((current) => ({ ...current, annotations: [...(current.annotations || []), annotation], concepts: kind === 'concept' ? [...current.concepts, userConceptFromAnnotation(annotation)] : current.concepts }))
      window.getSelection()?.removeAllRanges(); setSelectionRange(null)
    } catch (reason) { window.alert(messageOf(reason)) }
  }
  return <section className={`bl-reader ${open ? 'open' : ''}`}>
    <button className="bl-reader-handle" onClick={() => onOpen(!open)}><PanelBottomOpen size={17} /><span>{shown[0]?.title || '原文阅读器'}</span><small>{open ? '收起' : '展开'}</small></button>
    {open && <><div className="bl-reader-tools"><strong>原文阅读器</strong>{selectionRange && <div className="bl-selection-tools"><button onClick={() => annotate('highlight')} title="高亮"><Highlighter size={16} /></button><button onClick={() => annotate('underline')} title="划线"><Underline size={16} /></button><button onClick={() => annotate('comment')} title="批注"><AlignLeft size={16} /></button><button onClick={() => annotate('concept')} title="标记为概念"><Sparkles size={16} /></button></div>}<button onClick={() => onOpen(false)} title="关闭"><X size={16} /></button></div><div className={`bl-reader-content ${shown.length > 1 ? 'compare' : ''}`} onScroll={(event) => { const containerTop = event.currentTarget.getBoundingClientRect().top; const articles = [...event.currentTarget.querySelectorAll('article[data-chapter-id]')]; const nearest = articles.sort((left, right) => Math.abs(left.getBoundingClientRect().top - containerTop) - Math.abs(right.getBoundingClientRect().top - containerTop))[0]; if (nearest) onVisibleChapter(nearest.dataset.chapterId) }}>{shown.map((chapter) => { const stage = readingStage(chapter.index, book.chapters.length); return <article key={chapter.id} data-chapter-id={chapter.id}><h2>{chapter.title} <span className={`bl-stage ${stage}`}>{STAGE_LABELS[stage]}</span></h2>{chapter.paragraphs.map((paragraph) => <Paragraph key={paragraph.id} paragraph={paragraph} chapter={chapter} concepts={book.concepts} annotations={book.annotations || []} focus={focusParagraph(selection) === paragraph.id} onRange={setSelectionRange} onConcept={(id) => onSelect({ kind: 'concept', id })} />)}</article> })}</div></>}
  </section>
}

function Paragraph({ paragraph, chapter, concepts, annotations, focus, onRange, onConcept }) {
  const ref = useRef(null)
  const conceptMatches = concepts.flatMap((concept) => concept.occurrences.filter((item) => item.paragraphId === paragraph.id).map((item) => ({ ...item, conceptId: concept.id }))).sort((a, b) => a.offset - b.offset)
  const paragraphAnnotations = annotations.filter((item) => item.paragraphId === paragraph.id)
  const boundaries = new Set([0, paragraph.text.length])
  for (const item of conceptMatches) { boundaries.add(item.offset); boundaries.add(Math.min(paragraph.text.length, item.offset + item.length)) }
  for (const item of paragraphAnnotations) { boundaries.add(item.start); boundaries.add(Math.min(paragraph.text.length, item.end)) }
  const points = [...boundaries].filter((value) => value >= 0 && value <= paragraph.text.length).sort((a, b) => a - b)
  const parts = []
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index]; const end = points[index + 1]; if (end <= start) continue
    const text = paragraph.text.slice(start, end)
    const concept = conceptMatches.find((item) => item.offset <= start && item.offset + item.length >= end)
    const annotation = paragraphAnnotations.find((item) => item.start <= start && item.end >= end)
    const annotationProps = annotation ? { className: `bl-annotation ${annotation.kind}`, 'data-color': annotation.color || 'brand', title: annotation.note || annotation.kind } : {}
    if (concept) parts.push(<button {...annotationProps} className={`bl-concept-anchor ${annotationProps.className || ''}`} key={`${start}-${end}`} aria-label={`概念：${text}`} onClick={() => onConcept(concept.conceptId)}>{text}</button>)
    else if (annotation) parts.push(<mark {...annotationProps} key={`${start}-${end}`}>{text}</mark>)
    else parts.push(text)
  }
  const role = paragraphRole(paragraph.text)
  return <p ref={ref} id={paragraph.id} className={`${focus ? 'focus' : ''} role-${role}`} onMouseUp={() => {
    const selection = window.getSelection(); if (!selection || selection.isCollapsed || !ref.current?.contains(selection.anchorNode) || !ref.current.contains(selection.focusNode)) return
    const range = selection.getRangeAt(0); const before = document.createRange(); before.selectNodeContents(ref.current); before.setEnd(range.startContainer, range.startOffset); const start = before.toString().length; const length = range.toString().length
    if (length > 0) onRange({ chapterId: chapter.id, paragraphId: paragraph.id, start, end: start + length })
  }}><span className={`bl-role-tag ${role}`}>{ROLE_LABELS[role]}</span>{parts}{paragraphAnnotations.length > 0 && <span className="bl-annotation-count">{paragraphAnnotations.length}</span>}</p>
}

function SearchResults({ results, onSelect }) {
  return <div className="bl-search-results">{results.length ? results.slice(0, 18).map((item) => <button key={`${item.kind}-${item.id}-${item.paragraphId || ''}`} onClick={() => onSelect(item)}><span>{item.kind === 'chapter' ? '章节' : item.kind === 'concept' ? '概念' : '原文'}</span><strong>{item.label}</strong><small>{item.excerpt}</small></button>) : <p>没有匹配结果</p>}</div>
}

function visibleChapters(book) {
  if (book.userState?.progressiveReveal === false) return book.chapters
  const progress = book.userState?.progress || 0
  // 尚未开始阅读时（进度 0）先展示完整结构地图，避免中间画布只剩一个节点；有进度后再渐进揭示。
  if (progress <= 0) return book.chapters
  const count = Math.max(1, Math.ceil(book.chapters.length * progress))
  return book.chapters.slice(0, count)
}

function resolveSelection(book, selected) {
  if (!selected) return null
  if (selected.kind === 'chapter') return { kind: 'chapter', value: book.chapters.find((item) => item.id === selected.id) }
  if (selected.kind === 'concept' || selected.kind === 'occurrence') return { kind: 'concept', value: book.concepts.find((item) => item.id === selected.id), occurrence: selected.occurrence }
  if (selected.kind === 'relation' || selected.kind === 'comparison') return { kind: 'relation', value: book.relations.find((item) => item.id === selected.id), comparison: selected.kind === 'comparison' }
  if (selected.kind === 'text') return { kind: 'chapter', value: book.chapters.find((item) => item.id === selected.chapterId), paragraphId: selected.paragraphId }
  return null
}

function selectionChapterIds(selection) {
  if (!selection?.value) return []
  if (selection.kind === 'chapter') return [selection.value.id]
  if (selection.kind === 'concept') return [selection.occurrence?.chapterId || selection.value.firstChapterId]
  return selection.comparison ? [selection.value.source, selection.value.target] : [selection.value.source]
}
function focusParagraph(selection) { return selection?.occurrence?.paragraphId || selection?.paragraphId || selection?.value?.anchors?.[0]?.paragraphId }

function searchBook(book, query) {
  const needle = query.trim().toLowerCase(); if (!needle) return []
  const results = []
  for (const chapter of book.chapters) {
    if (chapter.title.toLowerCase().includes(needle)) results.push({ kind: 'chapter', id: chapter.id, label: chapter.title, excerpt: chapter.summary })
    for (const paragraph of chapter.paragraphs) { const index = paragraph.text.toLowerCase().indexOf(needle); if (index >= 0) results.push({ kind: 'text', id: paragraph.id, chapterId: chapter.id, paragraphId: paragraph.id, label: chapter.title, excerpt: paragraph.text.slice(Math.max(0, index - 36), index + needle.length + 60) }) }
  }
  for (const concept of book.concepts) if (concept.label.toLowerCase().includes(needle)) results.unshift({ kind: 'concept', id: concept.id, label: concept.label, excerpt: `${concept.frequency} 次出现` })
  return results
}

function aggregateKeywords(chapters) {
  const map = new Map(); for (const chapter of chapters) for (const item of chapter.keywords || []) map.set(item.term, (map.get(item.term) || 0) + item.weight)
  return [...map].map(([term, weight]) => ({ term, weight })).sort((a, b) => b.weight - a.weight)
}
function connectedNodeIds(links, nodeId) {
  const result = new Set()
  if (!nodeId) return result
  for (const link of links) {
    const source = typeof link.source === 'object' ? link.source.id : link.source
    const target = typeof link.target === 'object' ? link.target.id : link.target
    if (source === nodeId) result.add(target)
    if (target === nodeId) result.add(source)
  }
  return result
}
function confidenceLabel(value) { return value === 'high' || value === 'user-confirmed' ? '高置信' : value === 'medium' ? '中置信' : '待校正' }
function userConceptFromAnnotation(annotation) { return { id: `concept-user-${annotation.id}`, label: annotation.text, frequency: 1, chapterCount: 1, firstChapterId: annotation.chapterId, source: 'user', occurrences: [{ chapterId: annotation.chapterId, paragraphId: annotation.paragraphId, offset: annotation.start, length: annotation.end - annotation.start, excerpt: annotation.text }] } }
function viewIcon(key) {
  const icons = { chapters: Network, tree: Columns3, graph: GitFork, timeline: Waypoints, cluster: GitMerge, radial: Waypoints, loop: RefreshCw, concepts: GitFork, words: Cloud }
  const Icon = icons[key] || Network
  return <Icon size={17} />
}
function cssToken(name, element = document.documentElement) { const style = getComputedStyle(element); return style.getPropertyValue(name).trim() || style.color }
function messageOf(reason) { return reason?.message || String(reason || '未知错误') }

function routeBookId() {
  const match = window.location.pathname.match(/\/ui\/([^/?#]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

// 回退通道：后端 fs 落盘不可用时（纯浏览器/离线场景），优先走宿主原生下载桥，再回退浏览器锚点。
function fallbackDownloadHtml(id, title) {
  const safe = String(title || 'book-loom').replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim().replace(/\s+/g, '-') || 'book-loom'
  const url = `${API}/books/${encodeURIComponent(id)}/export.html`
  const name = `book-loom-${safe}.html`
  const bridge = window.__bookLoomSave
  if (typeof bridge === 'function') {
    Promise.resolve(bridge({ url, name, mediaType: 'text/html', mode: 'download' })).catch((reason) => {
      window.alert(`导出失败：${messageOf(reason)}`)
    })
    return
  }
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  document.body.append(anchor)
  anchor.click()
}

async function api(path, options = {}) {
  const init = { method: options.method || 'GET', headers: {} }
  if (options.raw) { init.body = options.raw; init.headers['content-type'] = options.contentType || 'application/octet-stream' }
  else if (options.body !== undefined) { init.body = JSON.stringify(options.body); init.headers['content-type'] = 'application/json' }
  const response = await fetch(`${API}${path}`, init)
  const payload = await response.json().catch(() => ({ success: false, code: 'INVALID_RESPONSE', message: `HTTP ${response.status}` }))
  if (!response.ok || !payload.success) { const error = new Error(payload.message || `HTTP ${response.status}`); error.code = payload.code; error.data = payload.data; throw error }
  return payload.data
}
