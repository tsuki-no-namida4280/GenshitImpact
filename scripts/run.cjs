'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { randomUUID, createHash } = require('node:crypto')
const { spawn } = require('node:child_process')
const { createStudioFlow } = require('../server.cjs')
const root = path.resolve(__dirname, '..')
const profiles = {
  '--personal': {port:4377, folder:path.join(root,'data'), label:'GenShit-Impact', testing:false},
  '--test-board': {port:4378, folder:path.join(root,'data-test'), label:'Codex 測試', testing:true},
  '': {port:Number(process.env.PORT || 4377), folder:path.resolve(process.env.DATA_DIR || path.join(root,'data')), label:'GenShit-Impact', testing:false}
}
const args = process.argv.slice(2)
const action = ['host','stop'].includes(args[0]) ? args.shift() : 'start'
const flags = args.filter(arg => arg !== '--open')
if(flags.length>1 || (flags.length && (!flags[0] || !Object.hasOwn(profiles,flags[0])))){
  console.error('請指定單一入口 --personal 或 --test-board。')
  process.exit(1)
}
const {port,folder,label,testing} = profiles[flags[0] ?? '']
const fingerprint = id => createHash('sha256').update(id).digest('hex')
const marker = path.join(folder, 'studioflow-' + port + '.running')
const host = '127.0.0.1'
const local = 'http://' + host + ':' + port
const delay = n => new Promise(resolve => setTimeout(resolve, n))
function key(){
  try { return fs.readFileSync(marker, 'utf8').trim() }
  catch { return '' }
}
async function check(){
  try{
    const res = await fetch(local + '/api/instance', {signal: AbortSignal.timeout(1200), redirect:'manual'})
    const id = key()
    return res.ok && id && (await res.text()) === fingerprint(id) ? 'ours' : 'other'
  }catch{return 'offline'}
}
if(action === 'host'){
  const id = randomUUID()
  const server = createStudioFlow({dataDir:folder, instance:fingerprint(id), testing})
  server.on('error',e=>{ console.error(e.message); process.exitCode=1 })
  server.listen(port,host,()=>{
    fs.writeFileSync(marker,id)
    const interval = setInterval(()=>{
      if(key()===id)return
      clearInterval(interval)
      server.close()
      server.closeAllConnections()
    },600)
  })
}else{
  async function launch(){
    const state = await check()
    if(state==='other')throw Error('連接埠 '+port+' 已由其他服務使用，未開啟或停止該服務。')
    if(action==='stop'){
      if(state==='offline'){ console.log('此資料夾沒有啟動中的本機服務。');return }
      fs.unlinkSync(marker)
      for(let i=0;i<20;i++){
        await delay(200)
        if(await check()==='offline'){ console.log(label+' 已停止。');return }
      }
      throw Error('仍有其他服務使用此連接埠。')
    }
    if(state==='offline'){
      const child = spawn(process.execPath,[__filename,'host',...flags],{cwd:root,windowsHide:true,detached:true,stdio:'ignore'})
      child.unref()
      for(let i=0;i<35;i++){
        await delay(200)
        if(child.exitCode!==null||await check()==='ours')break
      }
      if(await check()!=='ours')throw Error('啟動失敗，請檢查連接埠 '+port+' 和資料夾寫入權限。')
    }
    console.log(label+'　'+local)
    if(args.includes('--open') && process.platform==='win32'){
      spawn('explorer.exe',[local],{stdio:'ignore',windowsHide:true}).unref()
    }
  }
  launch().catch(e=>{ console.error(e.message); process.exitCode=1 })
}
