'use strict'

function noticesOpen(){return dlg.open&&!!dlg.querySelector('.notices')}
const noticeActor=e=>e.client==='local-sample-expansion'?'範例資料匯入':name(e.actor)

// The observer keeps their current date, filters and scroll position, even for an off-screen change.
function showChanges(changes,notify=true){
 const latest=changes[0]
 if(!latest)return
 const records=new Map(list.map(t=>[t.id,t]))
 const seen=new Set(),affected=[]
 for(const e of changes){
  for(const ref of (e.targets||[]).slice().reverse()){
   if(!records.has(ref.id)||seen.has(ref.id))continue
   seen.add(ref.id)
   affected.push({task:records.get(ref.id),ref,event:e})
  }
 }
 const first=affected.find(x=>x.ref.action==='add'&&x.task.p>=0)||
   affected.find(x=>x.ref.action==='add')||affected[0]
 if(notify&&!noticesOpen()&&!$('finder').open){
  if(first){
   const {task:t,ref,event}=first
   const verb=ref.action==='add'?'新增':'更新'
   const where=t.p<0?'待辦':name(t.p)+' · '+md(t.d)+' '+when(t.a,t.b)
   say(name(event.actor)+' '+verb+'「'+t.title+'」 · '+where)
   $('toast').insertAdjacentHTML('beforeend',btn(t.p<0?'查看待辦':'查看工作','jumpToWork('+t.id+')'))
  }else say(noticeActor(latest)+' · '+latest.message.split('\n')[0])
 }
 for(const {task} of affected)revealWork(task.id,{passive:true})
}

// v0.1.6 stored plain text. Walk the summaries backwards, accepting only a unique full
// description at that revision. Never guess by title or reuse a later task after deletion.
function noticeTargets(){
 const links=new Map(),positions=new Map()
 const place=(key,id)=>{
  if(!positions.has(key))positions.set(key,new Set())
  positions.get(key).add(id)
 }
 for(const t of list)place(describe(t),t.id)
 for(const e of events){
  const refs=e.targets?e.targets.slice():[]
  for(const line of e.message.split('\n').slice(1)){
   const parts=line.split(' → ')
   const add=parts.length===1&&line.startsWith('新增 ')
   if(!add&&parts.length!==2)continue
   const dest=add?line.slice(3):parts[1]
   const ids=positions.get(dest)
   const id=ids?.size===1?[...ids][0]:null
   if(id&&!e.targets&&!refs.some(x=>x.id===id))refs.push({id,action:add?'add':'edit'})
   if(id)positions.delete(dest)
   if(!add)place(parts[0],id||null)
  }
  links.set(e.rev,refs)
 }
 return links
}

function noticeLink(ref,records){
 const item=records.get(ref.id)
 if(!item)return '<small class="notice-gone">'+(typeof ref.id==='string'?'點子':'工作')+'已移除</small>'
 const idea=typeof ref.id==='string',pending=item.p<0
 const action=idea?'查看點子':pending?'查看待辦':'查看工作'
 const where=idea?item.category:pending?(item.source||'待接手')+' · '+(item.b-item.a)+' 小時':name(item.p)+' · '+md(item.d)+' '+when(item.a,item.b)
 return '<button type="button" class="notice-jump" '+(idea?'data-idea':'data-work')+'="'+esc(ref.id)+'">'+
  ic(idea?'spark':pending?'tray':item.hot?'bolt':'calendar')+
  '<span><b>'+esc(item.title)+'</b><small>'+esc(where)+'</small></span>'+action+ic('arrow')+'</button>'
}
function noticeText(e,refs){
 const [first,...details]=e.message.split('\n')
 if(!refs.length||!details.length)return e.message
 // Keep the historical change legible next to the link to its current location.
 const lines=details.map(line=>{
  const [from,to]=line.split(' → ')
  return from===to?'更新內容 · '+from:line
 })
 if(first.includes(' · ')||first.includes('　')||first==='已更新待辦')return lines.join('\n')
 return [first,...lines].join('\n')
}
function renderNotices(live=false){
 const panel=dlg.querySelector('.notices')
 const top=dlg.scrollTop,edge=panel.previousElementSibling.getBoundingClientRect().bottom
 const anchor=top>8&&[...panel.children].find(el=>el.getBoundingClientRect().bottom>edge)
 const anchorY=anchor&&anchor.getBoundingClientRect().top
 const active=document.activeElement,entry=active.closest('[data-rev]')
 const index=entry?[...entry.querySelectorAll('button')].indexOf(active):-1
 const links=noticeTargets()
 const records=new Map([...list,...topics].map(x=>[x.id,x]))
 panel.innerHTML=events.map(e=>{
  const refs=links.get(e.rev)
  const stamp=new Date(e.at).toLocaleString('zh-TW',{hour12:false})
  const text=noticeText(e,refs)
  const avatar=e.client==='local-sample-expansion'?ic('calendar'):face(e.actor)
  return '<article data-rev="'+e.rev+'"><div class="row">'+avatar+'<b>'+esc(noticeActor(e))+
   '</b><small>'+stamp+'</small></div><p>'+esc(text)+'</p>'+
   refs.map(ref=>noticeLink(ref,records)).join('')+'</article>'
 }).join('')||'<p class="muted">目前沒有異動</p>'
 if(entry)panel.querySelector('[data-rev="'+entry.dataset.rev+'"]')?.querySelectorAll('button')[index]?.focus({preventScroll:true})
 if(anchor){
  const row=panel.querySelector('[data-rev="'+anchor.dataset.rev+'"]')
  if(row)dlg.scrollTop+=row.getBoundingClientRect().top-anchorY
 }
 else if(live&&panel.firstElementChild)trackPulse(panel.firstElementChild,[{backgroundColor:'#e3edff'},{backgroundColor:'transparent'}])
 localStorage.setItem(readKey(),String(rev));unread=false;header()
}
function notices(){
 pop('通知與異動','<div class="notices"></div>',true)
 renderNotices()
 dlg.querySelector('.notices').onclick=e=>{
  const link=e.target.closest('.notice-jump')
  if(!link)return
  if(link.dataset.work)jumpToWork(+link.dataset.work)
  else{
   closeBox();go(1);showIdea(link.dataset.idea)
   const heading=dlg.querySelector('h2')
   if(heading)trackPulse(heading,[{backgroundColor:'#dceaff'},{backgroundColor:'transparent'}])
  }
 }
}

