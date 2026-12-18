'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const { spawn } = require('node:child_process')
const { createStudioFlow } = require('../server.cjs')
const port = Number(process.env.PORT || 4377)
const root = path.resolve(__dirname, '..')
const folder = path.resolve(process.env.DATA_DIR || path.join(root, 'data'))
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
    const res = await fetch(local + '/api/state', {signal: AbortSignal.timeout(1200), redirect:'error'})
    const data = await res.json()
    return res.ok && typeof data.rev === 'number' && Array.isArray(data.events)
  }catch{return false}
}
if(process.argv[2] === 'host'){
  const server = createStudioFlow({dataDir:folder})
  const id = randomUUID()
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
    fs.mkdirSync(folder,{recursive:true})
    if(process.argv[2]==='stop'){
      if(!key()){ console.log('此資料夾沒有啟動中的本機服務。');return }
      fs.unlinkSync(marker)
      for(let i=0;i<20;i++){
        await delay(200)
        if(!await check()){ console.log('GenShit-Impact 已停止。');return }
      }
      throw Error('仍有其他服務使用此連接埠。')
    }
    if(!await check()){
      const child = spawn(process.execPath,[__filename,'host'],{cwd:root,windowsHide:true,detached:true,stdio:'ignore'})
      child.unref()
      for(let i=0;i<35;i++){
        await delay(200)
        if(child.exitCode!==null||await check())break
      }
      if(!await check())throw Error('啟動失敗，請檢查連接埠或執行 node server.cjs 查看原因。')
    }else if(!key())throw Error('另一個 GenShit-Impact 已在運作，請先關閉該版本或換用另一個連接埠。')
    console.log('GenShit-Impact　'+local)
    if(process.argv.includes('--open') && process.platform==='win32'){
      spawn('explorer.exe',[local],{stdio:'ignore',windowsHide:true}).unref()
    }
  }
  launch().catch(e=>{ console.error(e.message); process.exitCode=1 })
}
