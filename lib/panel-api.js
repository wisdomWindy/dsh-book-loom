import fs from 'node:fs/promises'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { URL, fileURLToPath } from 'node:url'
import { API_PREFIX } from './constants.js'
import { codedError, publicError } from './util.js'

const BUNDLE_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'standalone.js')

function readOrigin(webServer) {
  try { return typeof webServer.getOrigin === 'function' ? webServer.getOrigin() : '' } catch { return '' }
}

export function registerPanelRoutes(ctx, runtime) {
  const webServer = ctx.get('webServer')
  if (!webServer || typeof webServer.register !== 'function') {
    ctx.logger.warn('dsh-book-loom: webServer unavailable; panel API not registered')
    return () => {}
  }
  const origin = readOrigin(webServer)
  return webServer.register({
    kind: 'prefix',
    path: API_PREFIX,
    handler: (request, response) => handleRequest({ origin }, runtime, request, response),
  })
}

export async function handleRequest(config, runtime, request, response) {
  const base = config?.origin || `http://${request.headers.host || '127.0.0.1'}`
  try {
    assertLocalRequest(request)
    const url = new URL(request.url || API_PREFIX, `http://${request.headers.host || '127.0.0.1'}`)
    const route = url.pathname.slice(API_PREFIX.length) || '/'

    if (request.method === 'GET' && route === '/health') {
      const state = await runtime.state()
      return sendJson(response, 200, { success: true, data: { ok: true, bookCount: state.books.length } })
    }
    if (request.method === 'GET' && route === '/state') {
      return sendJson(response, 200, { success: true, data: await runtime.state() })
    }
    if (request.method === 'GET' && route === '/ui/standalone.js') {
      const body = await fs.readFile(BUNDLE_PATH)
      return sendJs(response, body)
    }
    if (request.method === 'GET' && /^\/ui(?:\/[^/]+)?$/.test(route)) {
      return sendHtml(response, STANDALONE_HTML)
    }
    if (request.method === 'GET' && /^\/books\/[^/]+\/export\.html$/.test(route)) {
      const bookId = segment(route, 2)
      const book = await runtime.book(bookId)
      const stateSnapshot = await runtime.state()
      const html = await buildExportHtml(book, stateSnapshot)
      const slug = slugify(book.title || book.filename || 'book')
      const ascii = slug.replace(/[^a-z0-9-]/g, '') || 'book'
      response.setHeader('Content-Disposition', `attachment; filename="book-loom-${ascii}.html"; filename*=UTF-8''${encodeURIComponent(slug)}`)
      return sendHtml(response, html)
    }
    if (request.method === 'GET' && /^\/books\/[^/]+\/export\.file$/.test(route)) {
      const bookId = segment(route, 2)
      const result = await writeExportHtml(runtime, bookId)
      return sendJson(response, 200, { success: true, data: result })
    }
    if (request.method === 'GET' && route === '/ui/open') {
      const url = `${base}${API_PREFIX}/ui`
      openInSystemBrowser(url)
      return sendJson(response, 200, { success: true, data: { url } })
    }
    if (request.method === 'GET' && /^\/books\/[^/]+\/open$/.test(route)) {
      const bookId = segment(route, 2)
      await runtime.book(bookId)
      const url = `${base}${API_PREFIX}/ui/${encodeURIComponent(bookId)}`
      openInSystemBrowser(url)
      return sendJson(response, 200, { success: true, data: { url } })
    }
    if (request.method === 'POST' && route === '/import') {
      const filename = requiredQuery(url, 'filename')
      const mime = request.headers['content-type'] || ''
      const buffer = await readBinary(request, runtime.config.maxRequestBytes)
      const job = runtime.importBook(buffer, { filename, mime, encoding: url.searchParams.get('encoding') || undefined })
      return sendJson(response, 202, { success: true, data: job })
    }
    if (request.method === 'POST' && route === '/previews') {
      const filename = requiredQuery(url, 'filename')
      const mime = request.headers['content-type'] || ''
      const buffer = await readBinary(request, runtime.config.maxRequestBytes)
      const preview = await runtime.createPreview(buffer, { filename, mime, encoding: url.searchParams.get('encoding') || undefined })
      return sendJson(response, 201, { success: true, data: preview })
    }
    if (request.method === 'GET' && /^\/previews\/[^/]+$/.test(route)) {
      return sendJson(response, 200, { success: true, data: runtime.preview(segment(route, 2)) })
    }
    if (request.method === 'POST' && route.endsWith('/edit')) {
      const body = await readJson(request, runtime.config.maxRequestBytes)
      return sendJson(response, 200, { success: true, data: runtime.editPreview(segment(route, 2), body) })
    }
    if (request.method === 'POST' && route.endsWith('/confirm')) {
      return sendJson(response, 202, { success: true, data: await runtime.confirmPreview(segment(route, 2)) })
    }
    if (request.method === 'DELETE' && /^\/previews\/[^/]+$/.test(route)) {
      return sendJson(response, 200, { success: true, data: runtime.cancelPreview(segment(route, 2)) })
    }
    if (request.method === 'DELETE' && route.startsWith('/jobs/')) {
      return sendJson(response, 200, { success: true, data: runtime.cancel(segment(route, 2)) })
    }
    if (request.method === 'GET' && route.startsWith('/books/')) {
      return sendJson(response, 200, { success: true, data: await runtime.book(segment(route, 2)) })
    }
    if (request.method === 'POST' && route.endsWith('/progress')) {
      const body = await readJson(request, runtime.config.maxRequestBytes)
      const book = await runtime.updateProgress(segment(route, 2), body.progress, body.progressiveReveal)
      return sendJson(response, 200, { success: true, data: book.userState })
    }
    if (request.method === 'POST' && route.endsWith('/settings')) {
      const body = await readJson(request, runtime.config.maxRequestBytes)
      const book = await runtime.updateSettings(segment(route, 2), body)
      return sendJson(response, 200, { success: true, data: book.userState })
    }
    if (request.method === 'POST' && route.endsWith('/annotations')) {
      const body = await readJson(request, runtime.config.maxRequestBytes)
      return sendJson(response, 201, { success: true, data: await runtime.annotate(segment(route, 2), body) })
    }
    if (request.method === 'DELETE' && route.includes('/annotations/')) {
      const parts = route.split('/').filter(Boolean)
      return sendJson(response, 200, { success: true, data: await runtime.removeAnnotation(parts[1], parts[3]) })
    }
    if (request.method === 'DELETE' && /^\/books\/[^/]+$/.test(route)) {
      const bookId = segment(route, 2)
      const body = await readJson(request, runtime.config.maxRequestBytes)
      if (body.confirm !== bookId) throw codedError('CONFIRMATION_REQUIRED', 'Book deletion requires its id as confirmation', 409)
      return sendJson(response, 200, { success: true, data: await runtime.removeBook(bookId) })
    }
    if (request.method === 'DELETE' && route === '/books') {
      const body = await readJson(request, runtime.config.maxRequestBytes)
      if (body.confirm !== 'DELETE_ALL_BOOKLOOM_DATA') throw codedError('CONFIRMATION_REQUIRED', 'Full cleanup requires the explicit confirmation phrase', 409)
      return sendJson(response, 200, { success: true, data: await runtime.clearAll() })
    }
    throw codedError('NOT_FOUND', 'BookLoom API route not found', 404)
  } catch (error) {
    const status = Number.isInteger(error?.status) ? error.status : 500
    return sendJson(response, status, { success: false, ...publicError(error) })
  }
}

function assertLocalRequest(request) {
  const remote = request.socket?.remoteAddress || ''
  const loopback = remote === '' || remote === '127.0.0.1' || remote === '::1' || remote.startsWith('::ffff:127.')
  if (!loopback) throw codedError('FORBIDDEN', 'BookLoom API accepts loopback requests only', 403)
  const origin = request.headers.origin
  if (!origin || origin === 'null' || origin.startsWith('file://')) return
  try {
    if (new URL(origin).host !== request.headers.host) throw new Error('origin mismatch')
  } catch {
    throw codedError('FORBIDDEN', 'Cross-origin BookLoom request rejected', 403)
  }
}

function segment(route, index) {
  const value = route.split('/').filter(Boolean)[index - 1]
  if (!value) throw codedError('INVALID_ARGUMENT', 'Missing route identifier')
  return decodeURIComponent(value)
}

function requiredQuery(url, key) {
  const value = url.searchParams.get(key)
  if (!value) throw codedError('INVALID_ARGUMENT', `Missing query parameter: ${key}`)
  return value
}

async function readJson(request, maxBytes) {
  const buffer = await readBinary(request, maxBytes)
  if (buffer.byteLength === 0) return {}
  try { return JSON.parse(buffer.toString('utf8')) } catch { throw codedError('INVALID_JSON', 'Request body must be valid JSON') }
}

function readBinary(request, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    let settled = false
    request.on('data', (chunk) => {
      if (settled) return
      size += chunk.length
      if (size > maxBytes) {
        settled = true
        reject(codedError('BODY_TOO_LARGE', `Request body exceeds ${maxBytes} bytes`, 413))
        request.destroy()
      } else chunks.push(chunk)
    })
    request.on('end', () => { if (!settled) resolve(Buffer.concat(chunks)) })
    request.on('error', (error) => { if (!settled) reject(error) })
  })
}

function sendJson(response, status, value) {
  if (response.writableEnded) return
  const body = JSON.stringify(value)
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  response.end(body)
}

function sendHtml(response, body) {
  if (response.writableEnded) return
  response.writeHead(200, {
    'content-type': 'text/html; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  response.end(body)
}

function sendJs(response, body) {
  if (response.writableEnded) return
  response.writeHead(200, {
    'content-type': 'application/javascript; charset=utf-8',
    'content-length': body.length,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  response.end(body)
}

// 独立 HTML 互动页外壳：DSH 宿主设计令牌在外部浏览器里没有定义，这里给一套暗色回退值；
// 真正的工作台由 standalone.js（或内联 bundle + 内嵌快照）挂载到 #book-loom-root。
function renderShell(scriptHtml, title = '书脉 BookLoom') {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
  :root {
    --dsw-alias-bg-base: #07060F;
    --dsw-alias-bg-2: #0D0B1C;
    --dsw-alias-bg-elevated: #16122B;
    --dsw-alias-bg-hover: #1E1838;
    --dsw-alias-bg-selected: #26204A;
    --dsw-alias-bg-inset: #0A0817;
    --dsw-alias-bg-brand: #8F7BF6;
    --dsw-alias-bg-danger: #3A2326;
    --dsw-alias-border-secondary: #2E2757;
    --dsw-alias-border-primary: #463C78;
    --dsw-alias-border-focus: #8F7BF6;
    --dsw-alias-border-danger: #5A2E33;
    --dsw-alias-label-primary: #F0EDFB;
    --dsw-alias-label-secondary: #A9A1CC;
    --dsw-alias-label-tertiary: #6E6794;
    --dsw-alias-label-brand: #8F7BF6;
    --dsw-alias-label-link: #6E8FE6;
    --dsw-alias-label-success: #5FD3E6;
    --dsw-alias-label-warning: #B08CF0;
    --dsw-alias-label-error: #F26D6D;
    --dsw-alias-label-on-color: #17112B;
    --dsw-alias-on-brand: #17112B;
    --dsw-alias-line-structure: #3B3560;
    --dsw-alias-line-theme: #585186;
    --dsw-alias-shadow: rgba(3,2,12,.6);
  }
  html, body, #book-loom-root { height: 100%; margin: 0; }
  body { background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: 13px/1.45 ui-sans-serif, system-ui, sans-serif; }
  #book-loom-root { min-height: 100%; }
</style>
</head>
<body>
<div id="book-loom-root"></div>
${scriptHtml}
</body>
</html>`
}

const STANDALONE_HTML = renderShell(`<script src="${API_PREFIX}/ui/standalone.js"></script>`)

// 由 sidecar 直接把离线 HTML 写到插件数据目录的 exports/，绕开宿主下载通道；
// 返回文件名、绝对路径与字节数，供前端在面板内提示落盘位置。
async function writeExportHtml(runtime, bookId) {
  const book = await runtime.book(bookId)
  const stateSnapshot = await runtime.state()
  const html = await buildExportHtml(book, stateSnapshot)
  const exportsDir = path.join(runtime.store.root, 'exports')
  await fs.mkdir(exportsDir, { recursive: true })
  const slug = slugify(book.title || book.filename || 'book')
  const base = `book-loom-${slug}`
  let index = 0
  let fileName = `${base}.html`
  let destination = path.join(exportsDir, fileName)
  while (await pathExists(destination)) {
    index += 1
    fileName = `${base} (${index}).html`
    destination = path.join(exportsDir, fileName)
  }
  await fs.writeFile(destination, html, 'utf8')
  const stat = await fs.stat(destination)
  return { fileName, path: destination, size: stat.size }
}

async function pathExists(target) {
  try { await fs.access(target); return true } catch { return false }
}

// 导出离线自包含 HTML：全书快照内嵌为 JSON，bundle 内联，可脱离 DSH 后端在浏览器打开。
async function buildExportHtml(book, stateSnapshot) {
  const bundle = await fs.readFile(BUNDLE_PATH, 'utf8')
  const safeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c')
  const snapshot = `<script>window.__BOOK_LOOM_EMBEDDED__=true;window.__BOOK_LOOM_STATE__=${safeJson(stateSnapshot)};window.__BOOK_LOOM_BOOK__=${safeJson(book)};</script>`
  return renderShell(`${snapshot}<script>${bundle}</script>`, book.title || book.filename || '书脉 BookLoom')
}

// 由 sidecar 直接用系统默认浏览器打开本地专属页，绕开宿主渲染进程的窗口拦截与会话表面限制。
function openInSystemBrowser(url) {
  const platform = process.platform
  let command, args
  if (platform === 'win32') { command = 'cmd.exe'; args = ['/c', 'start', '', url] }
  else if (platform === 'darwin') { command = 'open'; args = [url] }
  else { command = 'xdg-open'; args = [url] }
  try {
    const child = spawn(command, args, { detached: true, stdio: 'ignore', shell: false })
    child.on('error', () => {})
    child.unref()
  } catch { /* 拉起失败时由前端兜底 */ }
}

function slugify(value) {
  const text = String(value || '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-+|-+$/g, '')
  return text || 'book'
}
