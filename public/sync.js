'use strict'
const client = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
const copy = v => structuredClone(v)
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b)
const model = () => ({people,list,topics})
let snapshot, rev = -1, events = [], peersList = [], stream, working = '', unread = false
let busy = false, waiting = 0, pushing = false, online = false
const readKey = () => 'sf-last-' + me
function post(path,body){
 return fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)})
}
async function read(){
 const res=await fetch('/api/state',{cache:'no-store',signal:AbortSignal.timeout(10000)})
 if(!res.ok)throw Error('無法取得共用看板。')
 if(res.headers.get('X-StudioFlow-Board')==='test'){
  document.body.classList.add('test-board')
  document.title='[Codex 測試] GenShit-Impact'
 }
 return res.json()
}
function restore(data){
 const state=copy(data)
 people.splice(0,people.length,...state.people)
 list=state.list
 topics=state.topics
 if(!people[me])me=0
}
function update(s){
 rev=s.rev
 events=s.events
 restore(s.data)
 workFinder.refresh()
 unread=events.some(x=>x.rev>Number(localStorage.getItem(readKey())||0)&&x.client!==client)
}
function save(){
 snapshot=copy(model())
}
function edited(old,now){
 const left=new Map(old.map(x=>[x.id,x])),right=new Map(now.map(x=>[x.id,x]))
 return [...new Set([...left.keys(),...right.keys()])].filter(k=>!same(left.get(k),right.get(k)))
}
// Apply only entries changed by this operation. A concurrent edit to the same entry needs review.
function rebase(start,mine,remote){
 const combined=copy(remote)
 if(!same(start.people,remote.people)&&!same(start.list,mine.list))return null
 if(!same(start.people,mine.people)){
  if(!same(remote.people,start.people)||!same(remote.list,start.list))return null
  combined.people=mine.people
 }
 for(const field of ['list','topics']){
  for(const key of edited(start[field],mine[field])){
   const current=remote[field].find(e=>e.id===key)
   const prior=start[field].find(e=>e.id===key)
   const changed=mine[field].find(e=>e.id===key)
   if(!same(current,prior))return null
   if(changed){
    if(field==='list'&&changed.idea&&!prior&&!changed.continuationOf&&remote.list.some(e=>e.idea===changed.idea&&!start.list.some(o=>o.id===e.id)))return null
    if(current)combined[field][combined[field].findIndex(e=>e.id===key)]=changed
    else combined[field].push(changed)
   }else combined[field]=combined[field].filter(e=>e.id!==key)
  }
 }
 return combined
}
function describe(t){
 return t? t.title+' · '+(t.p<0?'待辦':name(t.p)+' '+md(t.d)+' '+when(t.a,t.b))+(t.done?' ✓':''):'已移除'
}
function summary(message,old,now){
 const ids=edited(old.list,now.list)
 if(!ids.length)return message
 if(ids.length>6)return message+'（'+ids.length+' 個工作塊）'
 return message+'\n'+ids.map(id=>{
  const a=old.list.find(t=>t.id===id),b=now.list.find(t=>t.id===id)
  return a?describe(a)+' → '+describe(b):'新增 '+describe(b)
 }).join('\n')
}
function lock(on){
 busy=on
 for(const el of [app,dlg,$('member-editor'),$('head'),$('toast'),$('drafts')])el.inert=on
}
function conflict(s,old,wanted){
 const info=edited(old.list,wanted.list).map(id=>{
  const t=wanted.list.find(x=>x.id===id),current=s.data.list.find(x=>x.id===id)
  return '<div class="inform">最新　'+esc(describe(current))+'<br>你編輯的內容　'+esc(describe(t))+(t?.note?'<br>'+esc(t.note):'')+'</div>'
 }).join('')
 const text=edited(old.topics,wanted.topics).map(id=>{const topic=wanted.topics.find(t=>t.id===id);return [topic?.title,topic?.body,topic?.comments?.at(-1)?.text].filter(Boolean).join('\n')}).join('\n')
 update(s);closeBox();paint()
 pop('同時編輯衝突','<p>另一位同事先儲存了修改。已保留最新版本，請對照後重新編輯。</p>'+info+(text?'<textarea readonly rows="4">'+esc(text)+'</textarea>':'')+btn('查看最新看板','closeBox()','primary'))
 return false
}
async function finish(message,{undoing=false,locate,landed=false,keepOpen=false}={}){
 if(busy)return false
 const old=snapshot,wanted=copy(model())
 let data=wanted,version=rev,base=old
 lock(true)
 try{
  for(let attempt=0;attempt<4;attempt++){
   const res=await post('state',{rev:version,actor:me,client,data,message:summary(message,base,data).slice(0,2048)})
   const s=await res.json()
   if(res.status===409){
    data=rebase(old,wanted,s.data)
    if(!data||attempt===3)return conflict(s,old,wanted)
    version=s.rev;base=s.data
    continue
   }
   if(!res.ok)throw Error(s.error||'同步失敗')
   before=undoing?null:{prior:base,after:s.data}
   const pending=s.events.filter(e=>e.rev>rev&&e.client!==client)
   update(s)
   if(!keepOpen)closeBox()
   paint();say(message,!undoing)
   if(locate)revealWork(locate,{keep:landed})
   if(pending.length)showChanges(pending,false)
   return true
  }
 }catch(e){
  restore(old);paint()
  const message='未能儲存，請確認連線後再試。'+e.message
  if(dlg.open){
   $('save-error')?.remove()
   const active=$('member-editor').open?$('member-editor'):dlg
   active.querySelector('.pad')?.insertAdjacentHTML('afterbegin','<div class="inform amber" role="alert" id="save-error">'+esc(message)+'</div>')
  }else say(message)
  return false
 }finally{lock(false);syncLater()}
}
function undo(){
 if(!before||busy)return
 const changes=rebase(before.after,before.prior,model())
 if(!changes){say('同事已修改這筆資料，無法直接復原。');return}
 const ids=edited(list,changes.list)
 save();restore(changes)
 const t=ids.length===1&&byId(ids[0])
 if(t&&!section&&t.p>=0){
  if(!daysOf(span).includes(t.d))d=t.d
  if(t.p!==me)mine=false
 }
 finish('已復原上一步',{undoing:true,locate:t?.id})
}
function presenceUI(){
 const node=$('presence');if(!node)return
 const others=peersList.filter(x=>people[x.actor]&&x.client!==client)
 const count=others.filter(x=>x.editing).length
 node.innerHTML=btn('<div class="stacked">'+others.slice(0,4).map(x=>face(x.actor)).join('')+'</div><small><i class="light '+(online?'connected':'')+'"></i>'+(online?(count?count+' 人編輯中':(others.length+1)+' 人在線'):'重新連線中')+'</small>','peers()','presence flat','在線成員')
}
function peers(){
 const roster=peersList.filter(x=>people[x.actor])
 pop('在線成員',roster.map(x=>'<div class="row">'+face(x.actor)+'<b>'+esc(name(x.actor))+(x.client===client?'（你）':'')+'</b><small>'+esc(editLabel(x.editing))+'</small></div>').join('')||'正在連線…')
}
function editLabel(text){
 const item=typeof text==='string'&&text.startsWith('工作 · ')?byId(Number(text.slice(5))):null
 return item?'編輯「'+item.title+'」':text||'瀏覽中'
}
function editing(text){
 working=text
 if(stream&&online)post('presence',{client,actor:me,editing:working}).catch(()=>{})
}
function checkEditing(){
 const old=$('also');old?.remove()
 if(!dlg.open||!working.startsWith('工作 · '))return
 const other=peersList.find(x=>x.client!==client&&x.editing===working)
 if(other)dlg.querySelector('.pad').children[0].insertAdjacentHTML('afterend','<div id="also" class="inform amber">'+esc(name(other.actor))+' 也在編輯這項工作。</div>')
}
function syncLater(){if(waiting>rev)setTimeout(receive,0)}
function deferSync(){return busy||drag||viewMotion||(dlg.open&&!noticesOpen())}
async function receive(){
 if(pushing||waiting<=rev||deferSync())return
 pushing=true
 try{
  const s=await read()
  if(s.rev<=rev||deferSync())return
  const changes=s.events.filter(e=>e.rev>rev&&e.client!==client)
  update(s);paint()
  if(noticesOpen())renderNotices(true)
  showChanges(changes)
  syncLater()
 }catch{online=false;presenceUI()}
 finally{pushing=false}
}
function connect(){
 stream?.close()
 stream=new EventSource('/api/live?client='+client+'&actor='+me)
 stream.onopen=()=>{online=true;presenceUI();if(working)editing(working)}
 stream.onerror=()=>{online=false;presenceUI()}
 stream.addEventListener('presence',e=>{peersList=JSON.parse(e.data);presenceUI();checkEditing()})
 stream.addEventListener('change',e=>{
  const event=JSON.parse(e.data);waiting=Math.max(waiting,event.rev)
  if(event.client!==client&&event.rev>rev){
   if(dlg.open&&!noticesOpen()){
    if(!$('newer'))dlg.querySelector('.pad')?.insertAdjacentHTML('beforeend','<small id="newer" role="status" class="blue"></small>')
    const hint=$('newer')
    if(hint){
     hint.textContent=(event.added?'同事新增了工作':'團隊有新異動')+'，關閉視窗後會同步更新。'
     trackPulse(hint,[{backgroundColor:'#dceaff'},{backgroundColor:'transparent'}])
    }
   }
   receive()
  }
 })
}
function members(){
 pop('內容組成員','<p class="muted">目前 '+people.length+' 人，上限 '+teamLimit+' 人。點選姓名可切換身分，所有成員都能改排程。</p><div class="members">'+people.map(([nm,role],i)=>'<div class="pair">'+btn(face(i)+esc(nm)+' <small>'+esc(role)+'</small>'+(i===me?' ✓':''),'switchMember('+i+')','flat '+(i===me?'blue':''))+'<div class="row">'+btn('編輯','personForm('+i+')','small flat')+(i===me?'':btn(people[i][3]?'顯示':'隱藏','hideRow('+i+')','small flat'))+'</div>'+'</div>').join('')+'</div><div class="pair">'+(people.length<teamLimit?btn(ic('plus')+'新增成員','personForm(-1)','soft'):'')+(list.some(t=>t.sample)||topics.some(t=>t.sample)?btn('移除範例資料','clearSamples()','flat alertbtn'):'')+'</div>')
 drafts.render()
}
function hideRow(i){
 if(!people[i][3]&&list.some(t=>t.p===i&&!t.done&&t.d>=localDay())){
  alert('這位同事仍有排程。請先完成工作、改派或移到待辦。');return
 }
 save()
 people[i][3]=!people[i][3]
 finish((people[i][3]?'隱藏':'顯示')+name(i)+' 的排程列')
}
function switchMember(i){
 me=i;localStorage.setItem('sf-actor',String(i));unread=events.some(e=>e.client!==client&&e.rev>Number(localStorage.getItem(readKey())||0));before=null;closeBox();connect();paint();drafts.render();say('已切換為 '+name(me))
}
const memberEditor=$('member-editor')
memberEditor.addEventListener('cancel',event=>{if(busy)event.preventDefault()})
function personForm(i){
 const rows=dlg.querySelector('.members')
 const top=rows.scrollTop
 const bottom=top>0&&rows.scrollHeight-rows.clientHeight-top<2
 memberEditor.onclose=()=>{
  if(rows.isConnected)rows.scrollTop=bottom?rows.scrollHeight:top
 }
 memberEditor.querySelector('#save-error')?.remove()
 $('member-heading').textContent=i<0?'新增成員':'編輯成員'
 $('member').value=people[i]?.[0]||''
 $('role').value=people[i]?.[1]||''
 memberEditor.dataset.index=i
 memberEditor.showModal()
}
memberEditor.querySelector('form').addEventListener('submit',async event=>{
 event.preventDefault()
 if(busy)return
 const i=Number(memberEditor.dataset.index)
 const nm=$('member').value.trim()
 if(!nm||people.some((p,j)=>j!==i&&p[0]===nm)){alert('請輸入尚未使用的姓名。');return}
 const top=dlg.querySelector('.members').scrollTop
 save()
 const p=[nm,$('role').value.trim(),people[i]?.[2]??2,!!people[i]?.[3]]
 if(i<0)people.push(p);else people[i]=p
 if(!await finish((i<0?'新增成員 ':'更新成員 ')+nm,{keepOpen:true}))return
 memberEditor.close()
 members()
 dlg.querySelector('.members').scrollTop=top
 const row=dlg.querySelector('.members').children[i<0?people.length-1:i]
 row.querySelector('.row button').focus({preventScroll:true})
 if(i<0)row.scrollIntoView({block:'nearest'})
})
function clearSamples(){
 if(!confirm('將移除全隊的範例工作和範例點子，包括範例上的修改和留言。自行新增的工作、點子及成員都會保留。'))return
 save();list=list.filter(t=>!t.sample);topics=topics.filter(t=>!t.sample)
 for(const t of list)if(t.idea&&!topics.some(x=>x.id===t.idea))delete t.idea
 finish('已移除範例工作和點子')
}
dlg.addEventListener('close',()=>{if(!dlg.open){editing('');syncLater()}})
window.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!dlg.open&&!$('finder').open&&!e.target.closest('input,textarea,[contenteditable]')){e.preventDefault();undo()}
})
async function init(){
 try{
  let s=await read()
  if(!s.data){
   if(!people[me])me=0
   demo()
   const reply=await post('state',{rev:0,client,actor:me,data:model(),message:'建立內容組範例排程'})
   s=await reply.json()
   if(!s.data)throw Error(s.error||'初始化失敗')
  }
  update(s);paint();connect();drafts.load()
  setInterval(()=>{if(waiting>rev)receive()},3000)
  setInterval(()=>{if(!busy&&!drag&&!viewMotion&&!dlg.open&&!section&&span===1&&d===localDay())board()},60000)
 }catch(e){
  console.error(e)
  app.innerHTML='<div style="padding:40px"><h2>暫時無法開啟排程</h2><p>'+esc(location.protocol==='file:'?'請先執行「啟動 GenShit-Impact.cmd」，再開啟 http://127.0.0.1:4377/。':e.message)+'</p>'+btn('重新載入','location.reload()')+'</div>'
 }
}
init()
