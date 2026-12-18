'use strict'
const drafts=(()=>{
 const dock=$('drafts')
 const entries=new Map()
 const database=new Promise((resolve,reject)=>{
  const request=indexedDB.open('studioflow-drafts',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('drafts',{keyPath:'key'})
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 }).catch(()=>null)
 async function store(method,value){
  const db=await database
  if(!db)throw Error('無法開啟本機草稿')
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('drafts',method==='getAll'?'readonly':'readwrite')
   const request=tx.objectStore('drafts')[method](value)
   tx.oncomplete=()=>resolve(request.result)
   tx.onabort=()=>reject(tx.error)
  })
 }
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('studioflow-drafts'):null
 if(channel)channel.onmessage=({data})=>{
  if(data.drop){entries.delete(data.drop);render()}else load()
 }
 async function load(){
  try{
   for(const item of await store('getAll'))entries.set(item.key,item)
   render()
  }catch{}
 }
 function remember(item){
  if(item.original)item.original=structuredClone(item.original)
  item.key=crypto.randomUUID()
  item.actor=me
  item.time=Date.now()
  entries.set(item.key,item)
  render()
  store('put',item).then(()=>channel?.postMessage({added:item.key})).catch(()=>{
   item.temporary=true
   render()
  })
 }
 function remove(item){
  entries.delete(item.key)
  render()
  store('delete',item.key).then(()=>channel?.postMessage({drop:item.key})).catch(()=>{
   if(!item.temporary)say('無法清除本機草稿，重新載入後可能再次顯示。')
  })
 }
 function capture(modal){
  if(modal.id==='member-editor'){
   const index=Number(modal.dataset.index),original=people[index]
   const title=$('member').value,role=$('role').value
   if(title!==(original?.[0]||'')||role!==(original?.[1]||'')){
    remember({kind:'成員',index,original,title,role})
   }
  }else if($('what')){
   const original=byId(form.id)
   const task={...form,title:$('what').value,note:$('note').value}
   const date=$('taskday')?.value
   const checks=Array.from(dlg.querySelectorAll('[name=interrupted]'),box=>[box.value,box.checked])
   if(task.p<0)task.b=task.a+Number($('duration').value)
   if(!changed&&!original)return
   if(original&&['p','d','a','b','k','title','note'].every(k=>task[k]===original[k])&&date!=='')return
   remember({kind:task.p<0?'待辦':task.rush?'急件':'工作',original,task,date,checks,title:task.title})
  }else if($('spark-post')&&changed){
   const fields=['spark-title','spark-body','spark-link','spark-kind','spark-type'].map(id=>[id,$(id).value])
   remember({kind:'點子',title:$('spark-title').value,fields,file:$('spark-file').files[0]})
  }else if($('spark-reply')?.value){
   remember({kind:'留言',title:dlg.querySelector('h2').textContent,topic:dlg.querySelector('[data-topic]').dataset.topic,text:$('spark-reply').value})
  }
 }
 let changed=false
 dlg.addEventListener('input',()=>{changed=true})
 dlg.addEventListener('click',e=>{if(e.target.closest('.swatch'))changed=true})
 function restoreWork(item){
  const t={...item.task},current=byId(t.id)
  if(item.original&&!same(item.original,current)){
   if(!confirm('原工作已變更或刪除。要把草稿開成一筆新工作嗎？取消會保留草稿。'))return false
   t.id=0;t.done=false
   delete t.idea;delete t.continuationOf;delete t.sample
  }
  if(t.idea&&!topics.some(topic=>topic.id===t.idea))delete t.idea
  const assigning=current?.p<0&&t.p>=0
  editor(t.id,t.p,t.a,t.rush,t.d,t.title,assigning?t:null,t)
  if(item.date==='')$('taskday').value=''
  for(const box of dlg.querySelectorAll('[name=interrupted]')){
   box.checked=item.checks.some(([id,on])=>id===box.value&&on)
  }
  if(t.note)$('note').focus()
  return true
 }
 function resume(item){
  if(busy||drag)return
  if(item.task){
   if(!restoreWork(item))return
  }else if(item.kind==='成員'){
   if(item.index>=0&&!same(item.original,people[item.index])&&!confirm('成員資料已更新。要載入之前的草稿供核對嗎？取消會保留草稿。'))return
   if(item.index<0&&people.length>=teamLimit){alert('成員人數已滿，草稿已保留。');return}
   if(!dlg.open)members()
   personForm(item.index)
   $('member').value=item.title
   $('role').value=item.role
  }else if(item.kind==='點子'){
   composeIdea()
   for(const [id,value] of item.fields)$(id).value=value
   if(item.file){
    const files=new DataTransfer()
    files.items.add(item.file)
    $('spark-file').files=files.files
   }
  }else{
   if(!topics.some(t=>t.id===item.topic)){
    if(!confirm('原點子已移除。要將留言作為新點子開啟嗎？'))return
    composeIdea()
    $('spark-title').value=item.title
    $('spark-body').value=item.text
   }else{
    showIdea(item.topic)
    $('spark-reply').value=item.text
    $('spark-reply').focus()
   }
  }
  changed=true
  remove(item)
 }
 function card(item){
  const node=document.createElement('article')
  node.className='draft-card'+(item.index!==undefined?' member-card':'')
  const t=item.task
  const title=item.title.trim()||item.original?.title||item.original?.[0]||'未命名'+item.kind
  const context=[item.kind]
  if(t&&t.p>=0)context.push(t.p===null?'尚未選擇負責人':name(t.p),item.date?md(t.d)+' '+when(t.a,t.b):'日期未填')
  if(t&&t.p<0)context.push((t.b-t.a)+' 小時')
  if(item.temporary)context.push('僅限本頁，請勿重新整理')
  node.innerHTML='<div class="draft-copy"><span class="draft-grip" aria-hidden="true"></span><strong></strong><small></small></div><div class="row"><button class="draft-drop">放棄編輯</button><button class="primary">繼續編輯</button></div>'
  const heading=node.querySelector('strong')
  heading.textContent='「'+title+'」的內容尚未儲存'
  heading.title=heading.textContent
  node.querySelector('small').textContent=context.join(' · ')
  node.querySelector('.draft-drop').onclick=()=>remove(item)
  node.querySelector('.primary').onclick=()=>resume(item)
  return node
 }
 function render(){
  const roster=dlg.open&&dlg.querySelector('.members')
  const items=[...entries.values()].filter(item=>item.actor===me).sort((a,b)=>b.time-a.time)
  const existing=new Map([...dock.children].map(slot=>[slot.dataset.key,slot]))
  const slots=items.map(item=>{
   const slot=existing.get(item.key)||document.createElement('div')
   existing.delete(item.key)
   if(!slot.firstChild||item.temporary){
    slot.className='draft-slot'
    slot.dataset.key=item.key
    slot.replaceChildren(card(item))
   }
   return slot
  })
  for(const slot of existing.values())floatingPanels.release(slot.firstChild)
  dock.replaceChildren(...slots)
  for(const text of dock.querySelectorAll('.draft-copy'))text.title='按住拖移草稿通知'
  if(roster){
   let box=dlg.querySelector('.member-drafts')
   if(!box){
    box=document.createElement('div')
    box.className='member-drafts'
    roster.parentElement.append(box)
   }
   box.replaceChildren(...items.filter(item=>item.kind==='成員').map(card))
   box.hidden=!box.childElementCount
  }
 }
 return {capture,render,load,reset(){changed=false}}
})()
