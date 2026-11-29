const React = require('react')
const { useCallback, useEffect, useState } = React
import {
  BookOpen, BookOpenText, CircleAlert, ExternalLink, FileDown, LoaderCircle, Waypoints, X,
} from 'lucide-react'
import { STYLES } from './styles.js'

const API = '/api/dsh-book-loom'

// 主区只做入口：书库清单 + 外部打开专属网页 / 导出离线 HTML。
// 三栏互动地图工作台不在面板内自绘，而是在独立网页（/ui、/ui/:bookId）中打开。

// 外部浏览器可访问的绝对基址：优先宿主注入的 transport streamBaseUrl；
// 纯浏览器 / 离线环境退回当前同源相对路径。
function externalBase() {
  const base = window.__DSH_TRANSPORT__?.streamBaseUrl
  return typeof base === 'string' && base ? base.replace(/\/+$/, '') : ''
}

function externalUrl(path) {
  const base = externalBase()
  return base ? `${base}${API}${path}` : `${API}${path}`
}

function messageOf(reason) { return reason?.message || String(reason || '未知错误') }

async function entryApi(path, options = {}) {
  const init = { method: options.method || 'GET', headers: {} }
  if (options.body !== undefined) { init.body = JSON.stringify(options.body); init.headers['content-type'] = 'application/json' }
  const response = await fetch(`${API}${path}`, init)
  const payload = await response.json().catch(() => ({ success: false, code: 'INVALID_RESPONSE', message: `HTTP ${response.status}` }))
  if (!response.ok || !payload.success) { const error = new Error(payload.message || `HTTP ${response.status}`); error.code = payload.code; error.data = payload.data; throw error }
  return payload.data
}

function EntryPanel() {
  const [state, setState] = useState({ books: [], jobs: [] })
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [exportingId, setExportingId] = useState('')

  const load = useCallback(async () => {
    try { setState(await entryApi('/state')) } catch (reason) { setError(messageOf(reason)) }
  }, [])

  useEffect(() => { load() }, [load])

  async function handleExport(id, title) {
    setError(''); setNote(''); setExportingId(id)
    try {
      const saved = await entryApi(`/books/${encodeURIComponent(id)}/export.file`)
      const mb = (saved.size / 1024 / 1024).toFixed(1)
      setNote(`离线网页已保存：${saved.fileName}（${mb} MB）${saved.path}`)
    } catch (reason) {
      setError(`导出失败：${messageOf(reason)}`)
    } finally {
      setExportingId('')
    }
  }

  // 优先由 sidecar 调系统默认浏览器打开专属页；后端不可用时兜底在渲染进程新开窗口。
  async function openExternal(path) {
    try {
      if (path === '/ui') await entryApi('/ui/open')
      else {
        const match = path.match(/^\/ui\/([^/]+)$/)
        if (match) await entryApi(`/books/${match[1]}/open`)
      }
    } catch {
      window.open(externalUrl(path), '_blank', 'noopener,noreferrer')
    }
  }
  const runningJobs = (state.jobs || []).filter((job) => job.status === 'running' || job.status === 'queued' || job.stage)

  return <main className="bl-entry">
    <header className="bl-entry-header">
      <div><BookOpenText size={22} /><h1>书脉</h1></div>
      <button className="bl-command" onClick={() => openExternal('/ui')} title="在独立网页中导入与管理"><ExternalLink size={16} /><span>网页中导入 / 管理</span></button>
    </header>

    {error && <div className="bl-banner" role="alert"><CircleAlert size={16} /><span>{error}</span><button onClick={() => setError('')} title="关闭"><X size={15} /></button></div>}
    {note && <div className="bl-banner bl-success" role="status"><FileDown size={16} /><span>{note}</span><button onClick={() => setNote('')} title="关闭"><X size={15} /></button></div>}

    {runningJobs.map((job) => <section key={job.id} className={`bl-job ${job.status}`}><div><LoaderCircle className="bl-spin" size={18} /><strong>{job.filename}</strong><span>正在解析</span></div></section>)}

    {state.books.length === 0 ? <section className="bl-empty">
      <div className="bl-empty-mark"><Waypoints size={34} /></div>
      <h2>还没有导入书籍</h2>
      <p>在独立网页中导入 EPUB、Markdown、TXT 或含文本层的 PDF，再回到这里打开互动地图。</p>
      <button className="bl-primary" onClick={() => openExternal('/ui')}><ExternalLink size={16} />打开书脉网页</button>
    </section> : <section className="bl-book-grid">
      {state.books.map((item) => <article className="bl-book-card" key={item.id}>
        <button className="bl-book-open" onClick={() => openExternal(`/ui/${encodeURIComponent(item.id)}`)}>
          <span className="bl-cover"><BookOpen size={25} /></span>
          <strong>{item.title}</strong>
          <small>{item.chapterCount} 章 · {item.conceptCount} 个概念</small>
          <progress value={item.progress || 0} max="1" />
        </button>
        <div className="bl-entry-actions">
          <button className="bl-command" onClick={() => openExternal(`/ui/${encodeURIComponent(item.id)}`)} title="在独立网页打开本书互动地图"><ExternalLink size={15} /><span>打开网页</span></button>
          <button className="bl-command" disabled={exportingId === item.id} onClick={() => handleExport(item.id, item.title)} title="导出离线自包含 HTML"><FileDown size={15} /><span>{exportingId === item.id ? '导出中…' : '导出 HTML'}</span></button>
        </div>
      </article>)}
    </section>}
  </main>
}

function installStyles(ctx) {
  const style = document.createElement('style')
  style.dataset.bookLoom = 'true'
  style.textContent = STYLES
  document.head.append(style)
  ctx.effect(() => () => style.remove(), 'dsh-book-loom: styles')
}

export function createBookLoomPlugin() {
  const inject = ['slots', 'layout']
  function apply(ctx) {
    installStyles(ctx)
    ctx.slots.inject('main', () => {
      const dispose = ctx.slots.register({ name: 'main', key: 'book-loom' }, () => <EntryPanel />)
      return () => { ctx.layout.selectPanel(null); dispose() }
    })
    ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
      name: 'sidebar.panellist', id: 'book-loom', order: 24, label: '书脉',
    }, ({ size }) => <BookOpenText size={size} />))
  }
  return { inject, apply }
}
