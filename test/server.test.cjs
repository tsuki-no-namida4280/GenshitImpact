'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')
const { once } = require('node:events')
const { createStudioFlow } = require('../server.cjs')

async function tempServer(t) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studioflow-test-'))
  let server, base
  async function stop() {
    if (!server.listening) return
    const closed = once(server, 'close')
    server.close()
    server.closeAllConnections()
    await closed
  }
  async function start() {
    server = createStudioFlow({ dataDir })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    base = 'http://127.0.0.1:' + server.address().port
  }
  await start()
  t.after(async () => {
    await stop()
    fs.rmSync(dataDir, { recursive: true, force: true, maxRetries: 3 })
  })
  const request = (route, init) => fetch(base + route, init)
  const post = (body, route = '/api/state', headers) => request(route, {
    method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', ...headers }
  })
  const state = async () => (await request('/api/state')).json()
  return { request, post, state, async restart() { await stop(); await start() } }
}

function change(rev = 0) {
  return {
    rev, client: 'tab1', actor: 0, message: '插入急件',
    data: {
      people: [['小林', '剪輯', 2], ['小陳', '編導', 0]],
      list: [
        { id: 1, title: '剪片', d: -3, p: 0, a: 8, b: 13, k: 2, done: true },
        { id: 2, title: '字幕', d: 0, p: -1, a: 14, b: 22, k: 0, done: false, source: '待接手' }
      ],
      topics: [{ id: 'post-01', title: '短片企劃', who: 0, body: '', hot: true, category: '企劃', comments: [], votes: [], link: '', archived: false }]
    }
  }
}

test('同版並行寫入只接受一筆，另筆回傳最新狀態，重開後保留結果', async t => {
  const api = await tempServer(t)
  assert.deepEqual(await api.state(), { rev: 0, data: null, events: [] })
  const second = change()
  second.data.list[1].p = 1
  second.actor = 1
  second.client = 'tab2'
  const results = await Promise.all([api.post(change()), api.post(second)])
  assert.deepEqual(results.map(r => r.status).sort(), [200, 409])
  const [a, b] = await Promise.all(results.map(r => r.json()))
  assert.deepEqual(a, b)
  assert.equal(a.rev, 1)
  assert.deepEqual(a.data, results[0].ok ? change().data : second.data)
  await api.restart()
  assert.deepEqual(await api.state(), a)
  for (let i = 1; i <= 81; ++i) {
    const res = await api.post(change(i))
    assert.equal(res.status, 200)
    await res.json()
  }
  const { events, rev } = await api.state()
  assert.equal(rev, 82)
  assert.equal(events.length, 80)
  assert.equal(events[0].rev, 82)
  assert.equal(events.at(-1).rev, 3)
  assert.equal(events[0].message, '插入急件')
  assert.ok(Number.isFinite(Date.parse(events[0].at)))
})

test('通知依實際異動保留識別碼，支援同名工作、急件分段、待辦與點子', async t => {
  const api = await tempServer(t)
  const body = change()
  await api.post(body)
  body.rev++
  body.targets = [{ id: 88, action: 'add' }]
  body.data.list[0].note = '只更改備註'
  body.data.list[1].p = 0
  body.data.list.push({ ...body.data.list[0], id: 3, hot: true, done: false })
  body.data.topics[0].votes.push(1)
  const { events } = await (await api.post(body)).json()
  assert.deepEqual(events[1].targets, [])
  assert.deepEqual(events[0].targets, [
    { id: 1, action: 'edit' }, { id: 2, action: 'edit' },
    { id: 3, action: 'add' }, { id: 'post-01', action: 'edit' }
  ])
  body.rev++
  body.data.list.shift()
  await api.post(body)
  await api.restart()
  const saved = await api.state()
  assert.deepEqual(saved.events[0].targets, [{ id: 1, action: 'remove' }])
  assert.deepEqual(saved.events[1], events[0])
})

test('不允許重複或非正整數工作 ID、非整點、無效成員，並保留有效重疊', async t => {
  const api = await tempServer(t)
  for (const wrong of [{ id: '1' }, { id: 0 }, { id: 1.25 }, { id: -1 }, { id: 2 ** 52 },
    { id: 2 }, { a: 8.5 }, { b: 8 }, { b: 23 }, { p: 3 }, { d: 2.1 }]) {
    const body = change()
    Object.assign(body.data.list[0], wrong)
    assert.equal((await api.post(body)).status, 400, JSON.stringify(wrong))
  }
  const duplicate = change()
  duplicate.data.topics.push({ id: 'post-01' })
  assert.equal((await api.post(duplicate)).status, 400)
  const overlap = change()
  overlap.data.list.push({ ...overlap.data.list[0], id: 3, title: '輸出' })
  assert.equal((await api.post(overlap)).status, 200)
  assert.equal((await api.state()).data.list.length, 3)
})

test('SSE 同步編輯者、版本異動與離線', { timeout: 10000 }, async t => {
  const api = await tempServer(t)
  const res = await api.request('/api/live?client=tab1&actor=0')
  assert.equal(res.status, 200)
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffered = ''
  async function event(name) {
    while (!buffered.includes('\n\n')) {
      const chunk = await reader.read()
      assert.equal(chunk.done, false)
      buffered += chunk.value
    }
    const i = buffered.indexOf('\n\n')
    const [type, json] = buffered.slice(0, i).split('\n')
    buffered = buffered.slice(i + 2)
    assert.equal(type, 'event: ' + name)
    return JSON.parse(json.slice(6))
  }
  assert.equal((await event('change')).rev, 0)
  assert.deepEqual(await event('presence'), [{ client: 'tab1', actor: 0, editing: '' }])
  const res2 = await api.request('/api/live?client=tab2&actor=1')
  assert.equal((await event('presence')).length, 2)
  const peer = { client: 'tab2', actor: 1, editing: '剪片' }
  assert.deepEqual(await (await api.post(peer, '/api/presence')).json(), { ok: true })
  assert.deepEqual((await event('presence'))[1], peer)
  assert.equal((await api.post(change())).status, 200)
  assert.deepEqual(await event('change'), { rev: 1, client: 'tab1' })
  const added = change(1)
  added.data.list.push({ ...added.data.list[0], id: 3 })
  assert.equal((await api.post(added)).status, 200)
  assert.deepEqual(await event('change'), { rev: 2, client: 'tab1', added: true })
  await res2.body.cancel()
  assert.equal((await event('presence')).length, 1)
  await reader.cancel()
})

test('附件能夠存取和分段播放，拒絕 HTML、SVG、偽裝格式及超大檔', async t => {
  const api = await tempServer(t)
  const upload = (type, body) => api.request('/api/files', { method: 'POST', body, headers: { 'content-type': type } })
  const gif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==', 'base64')
  const file = await (await upload('image/gif', gif)).json()
  assert.deepEqual(Buffer.from(await (await api.request(file.url)).arrayBuffer()), gif)
  const mp4 = Buffer.from('000000186674797069736f6d0000020069736f6d69736f32', 'hex')
  const { url } = await (await upload('video/mp4', mp4)).json()
  const range = bytes => api.request(url, { headers: { range: 'bytes=' + bytes } })
  const fragment = await range('4-7')
  assert.equal(fragment.status, 206)
  assert.equal(fragment.headers.get('content-range'), 'bytes 4-7/24')
  assert.equal(await fragment.text(), 'ftyp')
  assert.equal(await (await range('-4')).text(), 'iso2')
  assert.equal((await range('100-')).status, 416)
  for (const type of ['text/html', 'image/svg+xml', 'image/jpeg']) {
    assert.equal((await upload(type, '<svg>')).status, 415)
  }
  assert.equal((await upload('image/png', Buffer.alloc(25 * 1024 * 1024 + 1))).status, 413)
})

test('隔離靜態檔目錄並拒絕跨來源寫入', async t => {
  const api = await tempServer(t)
  assert.equal((await api.request('/')).status, 200)
  for (const path of ['/server.cjs', '/data/studioflow.sqlite', '/..%2fserver.cjs', '/..%5cserver.cjs', '/.env']) {
    assert.equal((await api.request(path)).status, 404)
  }
  const blocked = await api.post(change(), '/api/state', { origin: 'https://example.com' })
  assert.equal(blocked.status, 403)
  assert.equal(blocked.headers.has('access-control-allow-origin'), false)
  assert.equal((await api.state()).rev, 0)
})

test('拒絕資料不完整的點子，不覆蓋原有內容', async t => {
  const { post, state } = await tempServer(t)
  const payload = change()
  payload.data.topics[0].comments.push({ p: -1, text: '失效成員' })
  assert.equal((await post(payload)).status, 400)
  assert.equal((await state()).rev, 0)
})

test('第 25 與第 30 位成員可更新工作及在線狀態，拒絕超額名單', async t => {
  const api = await tempServer(t)
  const req = change()
  for (const count of [25,30]) {
    req.data.people = Array.from({length:count},(_,i)=>['測試成員'+i,'企劃',0])
    req.actor = req.data.list[0].p = count-1
    assert.equal((await api.post(req)).status,200)
    req.rev++
    assert.equal((await api.post({actor:req.actor,client:req.client,editing:'編輯工作'},'/api/presence')).status,200)
  }
  req.data.people.push(['超額','企劃',1])
  assert.equal((await api.post(req)).status,400)
  assert.equal((await api.state()).data.people.length,30)
})
