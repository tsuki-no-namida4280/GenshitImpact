'use strict'

const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { DatabaseSync } = require('node:sqlite')

const { teamLimit } = require('./public/team.js')
const MB = 1024 * 1024
const PUBLIC_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
}
const MEDIA = {
  'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp',
  'image/gif': 'gif', 'image/avif': 'avif',
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov'
}
for (const [type, ext] of Object.entries(MEDIA)) PUBLIC_TYPES['.' + ext] = type

function requireInput(valid, error, status = 400) {
  if (!valid) throw Object.assign(new Error(error), { status })
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}

async function readBytes(req, max) {
  const chunks = []
  let size = 0
  const message = max === 25 * MB ? '附件上限為 25 MB。' : '送出的資料過大。'
  const tooLarge = Number(req.headers['content-length'] || 0) > max
  for await (const chunk of req) {
    size += chunk.length
    if (size <= max && !tooLarge) chunks.push(chunk)
  }
  requireInput(size <= max, message, 413)
  return Buffer.concat(chunks)
}

function contentType(req) {
  return (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase()
}

async function readJSON(req, max) {
  requireInput(contentType(req) === 'application/json', '請使用 JSON 格式。', 415)
  const bytes = await readBytes(req, max)
  try {
    const body = JSON.parse(bytes.toString('utf8'))
    if (isObject(body)) return body
  } catch {}
  requireInput(false, '資料格式有誤。')
}

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const integer = (x, low, high) => Number.isSafeInteger(x) && x >= low && x <= high
const text = (x, max) => typeof x === 'string' && x.length <= max
const label = (x, max) => text(x, max) && x.trim().length > 0

function checkClient(client, actor) {
  requireInput(label(client, 160) && integer(actor, 0, teamLimit - 1), '請確認成員身分。')
}

function checkItems(items) {
  requireInput(Array.isArray(items) && items.length <= 20000, '工作或點子清單格式有誤。')
  const keys = new Set()
  for (const item of items) {
    requireInput(isObject(item) && (Number.isSafeInteger(item.id) || label(item.id, 160)), '每筆資料都需要識別碼。')
    const key = String(item.id)
    requireInput(!keys.has(key), '資料識別碼重複。')
    keys.add(key)
  }
}

function checkState({ rev, data, actor, client, message }) {
  checkClient(client, actor)
  requireInput(integer(rev, 0, Number.MAX_SAFE_INTEGER) && text(message, 2048), '請提供版本與異動說明。')
  requireInput(isObject(data) && Array.isArray(data.people) && integer(data.people.length, 1, teamLimit), `請提供 1 到 ${teamLimit} 位成員。`)
  requireInput(actor < data.people.length, '找不到目前成員。')
  for (const person of data.people) {
    requireInput(Array.isArray(person) && label(person[0], 100) && text(person[1], 120)
      && integer(person[2], 0, 6), '成員姓名、職稱或顏色有誤。')
  }
  checkItems(data.list)
  checkItems(data.topics)
  const member = p => integer(p, 0, data.people.length - 1)
  for (const idea of data.topics) {
    requireInput(label(idea.id, 160) && label(idea.title, 90) && text(idea.body, 4000)
      && member(idea.who) && label(idea.category, 60) && text(idea.link, 2000)
      && typeof idea.hot === 'boolean' && typeof idea.archived === 'boolean'
      && (idea.asset == null || (isObject(idea.asset) && text(idea.asset.url, 150)
      && /^\/api\/files\/[a-f0-9]{64}\.(?:png|jpg|gif|webp|avif|webm|mp4|mov)$/.test(idea.asset.url)
      && typeof idea.asset.video === 'boolean'))
      && Array.isArray(idea.votes) && idea.votes.every(member)
      && new Set(idea.votes).size === idea.votes.length
      && Array.isArray(idea.comments) && idea.comments.every(c => isObject(c) && member(c.p) && label(c.text, 1000)),
      '請檢查點子、留言及投票資料。')
  }
  for (const t of data.list) {
    requireInput(integer(t.id, 1, 2 ** 52 - 1), '工作識別碼必須為正整數。')
    requireInput(integer(t.p, -1, data.people.length - 1) && integer(t.d, -1000000, 1000000),
      '請確認工作日期與負責人。')
    requireInput(integer(t.a, 8, 21) && integer(t.b, t.a + 1, 22), '工作區間必須是 08:00 至 22:00 之間的整點。')
    requireInput(label(t.title, 500) && integer(t.k, 0, 6) && typeof t.done === 'boolean'
      && (t.note == null || text(t.note, 50000)) && (t.source == null || text(t.source, 1024))
      && (t.hot == null || typeof t.hot === 'boolean'), '工作內容格式有誤。')
  }
}

// Store the actual changes for navigation, independent of the client-provided summary.
function eventTargets(previous, data) {
  if (!previous) return []
  const targets = []
  for (const field of ['list', 'topics']) {
    const prior = new Map(previous[field].map(item => [item.id, item]))
    for (const item of data[field]) {
      const old = prior.get(item.id)
      prior.delete(item.id)
      if (!old || JSON.stringify(old) !== JSON.stringify(item)) {
        targets.push({ id: item.id, action: old ? 'edit' : 'add' })
      }
    }
    for (const id of prior.keys()) targets.push({ id, action: 'remove' })
  }
  // A bulk sample reset can touch thousands of items. Keep that notification summary-only.
  return targets.length <= 24 ? targets : []
}

function openBoard(folder) {
  const db = new DatabaseSync(path.join(folder, 'studioflow.sqlite'))
  db.exec(`
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS board (
      id INTEGER PRIMARY KEY CHECK (id=1), rev INTEGER NOT NULL, data TEXT, events TEXT NOT NULL
    );
    INSERT OR IGNORE INTO board VALUES (1, 0, NULL, '[]');
  `)
  const get = db.prepare('SELECT rev, data, events FROM board WHERE id=1')
  const update = db.prepare('UPDATE board SET rev=rev+1, data=?, events=? WHERE id=1 AND rev=?')
  const read = () => {
    const { rev, data, events } = get.get()
    return { rev, data: JSON.parse(data), events: JSON.parse(events) }
  }
  function change(body) {
    const { rev, actor, data, client, message } = body
    const current = read()
    if (rev !== current.rev) return { status: 409, state: current }
    checkState(body)
    const event = { rev: rev + 1, at: new Date().toISOString(), actor, client, message,
      targets: eventTargets(current.data, data) }
    const events = [event, ...current.events.slice(0, 79)]
    const result = update.run(JSON.stringify(data), JSON.stringify(events), rev)
    if (!result.changes) return { status: 409, state: read() }
    return { status: 200, state: { rev: event.rev, data, events } }
  }
  return { read, change, close: () => db.close() }
}

function liveEditors() {
  const streams = new Map()
  const frame = (name, value) => 'event: ' + name + '\ndata: ' + JSON.stringify(value) + '\n\n'
  const broadcast = payload => {
    for (const res of streams.keys()) {
      if (res.writableLength > MB) res.destroy()
      else res.write(payload)
    }
  }
  const refresh = () => broadcast(frame('presence', [...streams.values()]))
  const beat = setInterval(() => broadcast(': keepalive\n\n'), 15000)
  beat.unref()
  function connect(res, params, rev) {
    const client = params.get('client')
    const actor = Number(params.get('actor'))
    requireInput(params.get('actor'), '請選擇成員。')
    checkClient(client, actor)
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'X-Accel-Buffering': 'no',
      'Connection': 'keep-alive'
    })
    res.write(frame('change', { rev, client: '' }))
    streams.set(res, { client, actor, editing: '' })
    res.on('close', () => {
      streams.delete(res)
      refresh()
    })
    refresh()
  }
  function edit({ client, actor, editing }) {
    checkClient(client, actor)
    requireInput(text(editing, 600), '編輯狀態有誤。')
    for (const peer of streams.values()) {
      if (peer.client === client) Object.assign(peer, { actor, editing })
    }
    refresh()
  }
  return {
    connect, edit,
    changed: ({ rev, client, targets }) => {
      const added = targets.some(t => typeof t.id === 'number' && t.action === 'add')
      broadcast(frame('change', added ? { rev, client, added } : { rev, client }))
    },
    close: () => clearInterval(beat)
  }
}

function validMedia(buf, ext) {
  const at = (s, start = 0) => buf.toString('latin1', start, start + s.length) === s
  switch (ext) {
    case 'png': return at('\x89PNG\r\n\x1a\n') && at('IHDR', 12)
    case 'jpg': return at('\xff\xd8\xff')
    case 'gif': return at('GIF89a') || at('GIF87a')
    case 'webp': return at('RIFF') && at('WEBP', 8)
    case 'avif': return at('ftyp', 4) && (at('avif', 8) || at('avis', 8))
    case 'mp4':
    case 'mov': return at('ftyp', 4) && buf.length >= 16
    case 'webm': return at('\x1a\x45\xdf\xa3')
    default: return false
  }
}

async function upload(req, folder) {
  const ext = MEDIA[contentType(req)]
  requireInput(typeof ext === 'string', '僅支援 PNG、JPEG、GIF、WebP、AVIF、MP4、MOV 與 WebM。', 415)
  const buf = await readBytes(req, 25 * MB)
  requireInput(validMedia(buf, ext), '檔案內容與格式不符。', 415)
  const file = createHash('sha256').update(buf).digest('hex') + '.' + ext
  try {
    await fs.promises.writeFile(path.join(folder, file), buf, { flag: 'wx' })
  } catch (err) {
    if (err.code !== 'EEXIST') throw err
  }
  return { url: '/api/files/' + file }
}

function serveFile(req, res, folder, file) {
  const mime = PUBLIC_TYPES[path.extname(file).toLowerCase()]
  requireInput(mime && !/[\\:\x00-\x1f]/.test(file)
    && file.split('/').every(part => part && !part.startsWith('.')), '找不到檔案。', 404)
  const target = fs.realpathSync(path.join(folder, file))
  const relative = path.relative(folder, target)
  requireInput(!relative.startsWith('..') && !path.isAbsolute(relative), '找不到檔案。', 404)
  const info = fs.statSync(target)
  requireInput(info.isFile(), '找不到檔案。', 404)
  const length = info.size
  const headers = { 'Content-Type': mime, 'Accept-Ranges': 'bytes', 'Content-Length': length }
  let range
  if (req.headers.range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
    const start = match?.[1] ? +match[1] : Math.max(length - Number(match?.[2]), 0)
    const end = match?.[1] && match[2] ? Math.min(+match[2], length - 1) : length - 1
    if (!(start >= 0 && start <= end)) {
      res.setHeader('Content-Range', 'bytes */' + length)
      requireInput(false, '讀取範圍超出檔案大小。', 416)
    }
    range = { start, end }
    headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + length
    headers['Content-Length'] = end - start + 1
  }
  res.writeHead(range ? 206 : 200, headers)
  if (req.method === 'HEAD') return res.end()
  const stream = fs.createReadStream(target, range)
  stream.on('error', () => res.destroy())
  res.on('close', () => stream.destroy())
  stream.pipe(res)
}

function createStudioFlow({
  instance = '', testing = false,
  dataDir = process.env.DATA_DIR || path.join(__dirname, 'data'),
  publicDir = path.join(__dirname, 'public')
} = {}) {
  const root = fs.realpathSync(publicDir)
  fs.mkdirSync(path.join(dataDir, 'files'), { recursive: true })
  const uploads = fs.realpathSync(path.join(dataDir, 'files'))
  const board = openBoard(dataDir)
  const live = liveEditors()
  async function route(req, res) {
    const { host, origin } = req.headers
    requireInput(host && /^\/[A-Za-z0-9_%/?.=&+:~-]*$/.test(req.url), '網址格式不正確。')
    if (['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.localAddress)) {
      requireInput(/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host), '請使用本機網址。', 403)
    }
    requireInput(!origin || origin === 'http://' + host, '不接受其他來源的請求。', 403)
    if (req.method === 'POST') {
      const source = req.headers['sec-fetch-site']
      requireInput(!source || source === 'same-origin' || source === 'none', '不接受跨網站修改。', 403)
    }
    const url = new URL(req.url, 'http://localhost')
    let pathname
    try { pathname = decodeURIComponent(url.pathname) }
    catch { requireInput(false, '網址格式不正確。') }
    if (req.method === 'GET' || req.method === 'HEAD') {
      if (pathname === '/api/instance' && instance) return res.end(instance)
      if (pathname === '/api/state') {
        if (testing) res.setHeader('X-StudioFlow-Board', 'test')
        return json(res, 200, board.read())
      }
      if (pathname === '/api/live' && req.method === 'GET') return live.connect(res, url.searchParams, board.read().rev)
      if (/^\/api\/files\/[a-f0-9]{64}\.(?:png|jpg|gif|webp|avif|webm|mp4|mov)$/.test(pathname)) {
        return serveFile(req, res, uploads, path.basename(pathname))
      }
      if (!pathname.startsWith('/api/')) {
        return serveFile(req, res, root, pathname === '/' ? 'index.html' : pathname.slice(1))
      }
    } else if (req.method === 'POST') {
      if (pathname === '/api/state') {
        const body = await readJSON(req, 8 * MB)
        const { status, state } = board.change(body)
        json(res, status, state)
        if (status === 200) live.changed(state.events[0])
        return
      }
      if (pathname === '/api/presence') {
        live.edit(await readJSON(req, 8192))
        return json(res, 200, { ok: true })
      }
      if (pathname === '/api/files') return json(res, 200, await upload(req, uploads))
    } else requireInput(false, '沒有提供這種操作。', 405)
    json(res, 404, { error: '找不到要求的資源。' })
  }
  const server = http.createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('X-Frame-Options', 'DENY')
    route(req, res).catch(err => {
      if (res.headersSent || res.destroyed) return res.destroy()
      if (!req.complete) res.setHeader('Connection', 'close')
      if (err.status) return json(res, err.status, { error: err.message })
      if (['ENOENT', 'ENOTDIR', 'EACCES', 'ENAMETOOLONG'].includes(err.code))
        return json(res, 404, { error: '找不到檔案。' })
      console.error(err)
      json(res, 500, { error: '伺服器暫時無法完成這項操作。' })
    })
  })
  server.once('close', () => { live.close(); board.close() })
  return server
}

module.exports = { createStudioFlow }

if (require.main === module) {
  const host = process.env.HOST || '127.0.0.1'
  const port = Number(process.env.PORT || 4377)
  const server = createStudioFlow()
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? '連接埠已被占用，請確認 GenShit-Impact 是否已經啟動。' : error.message)
    process.exitCode = 1
  })
  server.listen(port, host, () => {
    const address = host.includes(':') ? '[' + host + ']' : host
    console.log('GenShit-Impact 已啟動　http://' + address + ':' + server.address().port)
  })
}
