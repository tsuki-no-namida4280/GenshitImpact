'use strict'

// Search the same in-memory snapshot as the calendar. No query is sent to the server.
const workFinder=(()=>{
 const modal=$('finder'),input=$('find-text'),results=$('find-results')
 const field=$('find-field'),state=$('find-state'),kind=$('find-kind'),sort=$('find-sort'),mode=$('find-match')
 const from=$('find-from'),to=$('find-to'),dates=$('find-dates'),members=$('find-members')
 const users=$('find-users'),periodBox=$('find-period'),chosen=new Set()
 const kinds=['企劃','拍攝','剪輯','設計','社群','急件','其他']
 const presets=['不限日期','今天','明天','本週','下週','本月','目前檢視']
 const batch=40
 let hits=[],limit=batch,lastId=null,terms=[],preset=0
 const norm=s=>String(s??'').normalize('NFKC').toLowerCase()
 const dayOf=s=>dayNum(new Date(s+'T12:00:00'))
 const memberOf=t=>t.p>=0?t.p:people.findIndex(p=>t.source===p[0]+' · 待續')
 const personText=t=>t.p>=0?name(t.p):(t.source||'待接手')
 const kindOf=t=>kinds[t.k]||'其他'
 const workTime=t=>t.p<0?(t.b-t.a)+' 小時':when(t.a,t.b)
 const asDate=n=>dateValue(n).replaceAll('-','/')
 const labelDay=n=>asDate(n)+' '+week(n)

 function range(i){
  const today=localDay(),mon=Math.floor(today/7)*7
  const start=dt(today),end=dt(today)
  start.setDate(1);end.setMonth(end.getMonth()+1,0)
  const view=daysOf(span)
  return [[null,null],[today,today],[today+1,today+1],[mon,mon+6],[mon+7,mon+13],
   [dayNum(start),dayNum(end)],[view[0],view.at(-1)]][i]
 }
 function setRange(i){
  const [a,b]=range(i)
  from.value=a==null?'':dateValue(a)
  to.value=b==null?'':dateValue(b)
  preset=i
 }
 function overlaps(){
  const busy=new Set(),byPerson=new Map()
  for(const t of list){
   if(t.p<0)continue
   const key=t.d+'/'+t.p
   if(!byPerson.has(key))byPerson.set(key,[])
   const hours=byPerson.get(key)
   for(let h=t.a;h<t.b;h++){
    if(hours[h]){busy.add(hours[h]);busy.add(t.id)}
    hours[h]=t.id
   }
  }
  return busy
 }
 function statuses(t,clash){
  const tags=t.p<0?['待辦',t.source?'待續':'待接手']:['已排程']
  tags.push(t.done?'已完成':'未完成')
  if(t.hot)tags.push('急件')
  if(t.note?.trim())tags.push('有備註')
  if(t.idea)tags.push('來自點子')
  if(t.continuationOf)tags.push('隔日續做')
  if(clash.has(t.id))tags.push('時段重疊')
  return tags
 }

 // A complete date token must not match a different month or day (2/1 vs 12/16).
 function token(word,t){
  const date=word.match(/^(?:(\d{4})[年./-])?(\d{1,2})[月./-](\d{1,2})日?$/)
  if(date){
   const when=dt(t.d)
   return t.p>=0&&(!date[1]||+date[1]===when.getFullYear())&&+date[2]===when.getMonth()+1&&+date[3]===when.getDate()
  }
  const month=word.match(/^(?:(\d{4})[年./-])?(\d{1,2})月$/)
  if(month)return t.p>=0&&(!month[1]||dt(t.d).getFullYear()===+month[1])&&dt(t.d).getMonth()+1===+month[2]
  const time=word.match(/^(\d{1,2})[:點時](\d{2})?$/)
  if(time)return t.p>=0&&+time[1]>=t.a&&+time[1]<t.b&&(!time[2]||+time[2]<60)
  const length=word.match(/^(\d+)(?:小時|h)$/)
  if(length)return t.b-t.a===+length[1]
  return false
 }
 function match(t,groups,person,tags,source,today){
  if(!groups.length)return true
  const who=person>=0?name(person)+' '+people[person][1]:''
  const text=norm(field.value==='person'?who:field.value?t[field.value]:[t.title,t.note,who,t.p<0?t.source:'',source].join('\n'))
  const meta=[...tags,kindOf(t),t.done?'完成':'',t.hot?'緊急':'',t.continuationOf?'續做':'',tags.includes('時段重疊')?'重疊':'']
  if(t.p>=0){
   const dow=week(t.d)
   if(t.p===me)meta.push('我','我的')
   meta.push(dow,dow.replace('週','星期'),dow.replace('週','周'),dateValue(t.d).slice(0,7),String(dt(t.d).getFullYear()),when(t.a,t.b).replace('–','-'))
   if(t.a<12)meta.push('上午','早上')
   if(t.a<18&&t.b>12)meta.push('下午')
   if(t.a<14&&t.b>12)meta.push('中午')
   if(t.b>18)meta.push('晚上')
   const offset=t.d-today
   if(Math.abs(offset)<=1)meta.push(['昨天','今天','明天'][offset+1])
   const weeks=Math.floor(t.d/7)-Math.floor(today/7)
   if(weeks===0)meta.push('這週','本周')
   if(Math.abs(weeks)<=1)meta.push(['上週','本週','下週'][weeks+1])
   if(dateValue(t.d).slice(0,7)===dateValue(today).slice(0,7))meta.push('本月')
  }
  return groups.some(group=>group.every(w=>text.includes(w)||(!field.value&&(meta.includes(w)||token(w,t)))))
 }

 function search(){
  let groups=norm(input.value).split(/[,、|;]+/).map(s=>s.trim().split(/\s+/).filter(Boolean)).filter(g=>g.length)
  mode.hidden=!groups.some(g=>g.length>1)
  if(mode.value==='any')groups=groups.flat().map(w=>[w])
  terms=[...new Set(groups.flat())].sort((a,b)=>b.length-a.length)
  const lo=from.value?dayOf(from.value):-Infinity,hi=to.value?dayOf(to.value):Infinity
  if(lo>hi)return null
  const clash=overlaps(),today=localDay(),ideas=new Map(topics.map(x=>[x.id,x.title]))
  const found=[]
  for(const t of list){
   if((from.value||to.value)&&(t.p<0||t.d<lo||t.d>hi))continue
   const person=memberOf(t)
   if(chosen.size&&!chosen.has(person))continue
   if(kind.value&&kind.value!==kindOf(t))continue
   const tags=statuses(t,clash)
   if(state.value&&!tags.includes(state.value))continue
   const source=ideas.get(t.idea)||''
   if(match(t,groups,person,tags,source,today))found.push({t,tags,source,person})
  }
  const rank=t=>t.p<0?1:t.d===today?0:t.d>today?2:3
  found.sort((a,b)=>{
   const x=a.t,y=b.t
   if(sort.value==='member'&&a.person!==b.person)return a.person-b.person
   if(sort.value==='near'&&rank(x)!==rank(y))return rank(x)-rank(y)
   if((x.p<0)!==(y.p<0))return x.p<0?1:-1
   if(x.p<0)return Number(!!y.source)-Number(!!x.source)
   const order=sort.value==='desc'||(sort.value==='near'&&x.d<today)?-1:1
   return (x.d-y.d)*order||x.a-y.a||x.p-y.p
  })
  return found
 }

 function snippet(value,max=80){
  const text=String(value??'').replace(/\s+/g,' ').trim(),lower=norm(text)
  const pos=terms.reduce((n,w)=>{const i=lower.indexOf(w);return i<0?n:Math.min(i,n)},Infinity)
  const start=Number.isFinite(pos)?Math.max(0,pos-10):0
  const cut=text.slice(start,start+max)
  let html=start?'…':'',i=0
  const hay=norm(cut)
  while(i<cut.length){
   const word=terms.find(w=>hay.startsWith(w,i))
   if(word){html+='<mark>'+esc(cut.slice(i,i+word.length))+'</mark>';i+=word.length}
   else html+=esc(cut[i++])
  }
  return html+(text.length>start+max?'…':'')
 }
 function result({t,tags,source,person}){
  const pending=t.p<0
  const hints=tags.filter(x=>!['已排程','未完成','待辦','待接手','待續','有備註'].includes(x))
  if(pending)hints.unshift('待辦')
  const info=source&&terms.some(w=>norm(source).includes(w))?'點子 · '+source:t.note
  const owner=person>=0?face(person):'<span class="face tray-icon">'+ic('tray')+'</span>'
  const title=[t.title,t.note,personText(t),pending?'待辦':labelDay(t.d),workTime(t)].filter(Boolean).join('\n')
  return '<button type="button" class="find-result" data-task="'+t.id+'" title="'+esc(title)+'">'+
   '<span class="find-when"><b>'+(pending?'待辦區':labelDay(t.d))+'</b><small>'+workTime(t)+'</small></span>'+
   '<span class="find-desc" style="'+theme(t.hot?5:t.k)+'"><b>'+snippet(t.title)+'</b><small>'+
   '<span class="find-kind">'+kindOf(t)+'</span>'+hints.map(x=>'<span class="find-tag">'+x+'</span>').join('')+
   (info?'<span class="find-note">'+snippet(info)+'</span>':'')+'</small></span>'+
   '<span class="find-who">'+owner+'<span><b>'+snippet(personText(t))+'</b><small>'+snippet(person>=0?people[person][1]:'尚未指派')+'</small></span></span>'+ic('arrow')+'</button>'
 }
 function showResults(keep=false){
  const oldTop=results.scrollTop
  const focus=results.contains(document.activeElement)?document.activeElement.dataset.task:null
  hits=search()
  const invalid=hits===null
  if(invalid)hits=[]
  const waiting=hits.filter(x=>x.t.p<0).length
  $('find-count').textContent='全隊 · 找到 '+hits.length+' 筆工作'+(waiting?'　含 '+waiting+' 筆待辦':'')
  if(!keep){lastId=null;limit=batch}
  if(lastId)limit=Math.max(limit,hits.findIndex(x=>x.t.id===lastId)+1)
  results.innerHTML=hits.length?hits.slice(0,limit).map(result).join('')+
    (hits.length>limit?'<button type="button" class="flat blue" id="find-more">再顯示 '+Math.min(batch,hits.length-limit)+' 筆</button>':''):
    '<div class="find-empty">'+ic('search')+'<b>'+(invalid?'結束日期不能早於起始日期':'找不到符合的工作')+'</b>'+
    '<small>'+(invalid?'請調整日期範圍。':from.value||to.value?'未排定日期的待辦不列入日期篩選。':'試試較短的關鍵字，或清除篩選條件。')+'</small></div>'
  if(keep&&lastId)results.querySelector('[data-task="'+lastId+'"]')?.classList.add('last-hit')
  results.scrollTop=keep?oldTop:0
  if(focus)results.querySelector('[data-task="'+focus+'"]')?.focus({preventScroll:true})
  $('find-reset').disabled=!(input.value||chosen.size||from.value||to.value||state.value||kind.value||field.value||sort.value!=='near')
 }
 function filters(){
  const interval=from.value||to.value
  const label=preset>=0&&interval?presets[preset]:interval?(from.value||'不限')+' – '+(to.value||'不限'):'日期'
  dates.innerHTML=ic('calendar')+label
  dates.title=interval?(from.value||'不限')+' 至 '+(to.value||'不限'):'選擇日期'
  dates.classList.toggle('selected',!!interval)
  members.innerHTML=ic('users')+(chosen.size===1?esc(name([...chosen][0])):chosen.size?chosen.size+' 位成員':'成員')
  members.classList.toggle('selected',!!chosen.size)
  for(const select of [kind,state,field])select.classList.toggle('selected',!!select.value)
  users.innerHTML=people.map(([nm,role],p)=>'<button type="button" data-person="'+p+'" aria-pressed="'+chosen.has(p)+'" title="'+esc(role)+'">'+face(p)+esc(nm)+'</button>').join('')
  $('find-presets').innerHTML=presets.map((label,i)=>'<button type="button" data-period="'+i+'" aria-pressed="'+(i===preset)+'">'+label+'</button>').join('')
 }
 function expand(panel){
  users.hidden=panel!==users;periodBox.hidden=panel!==periodBox
  members.setAttribute('aria-expanded',!users.hidden)
  dates.setAttribute('aria-expanded',!periodBox.hidden)
 }
 function reset(){
  chosen.clear();input.value=state.value=kind.value=field.value=''
  sort.value='near';mode.value='all';setRange(0);expand(null);filters();showResults();input.focus()
 }
 function open(){
  if(dlg.open||drag||busy||modal.open||viewMotion||slide)return
  $('toast').hidden=true
  if(preset>0)setRange(preset)
  expand(null);filters()
  modal.showModal()
  showResults(true)
  results.querySelector('.last-hit')?.scrollIntoView({block:'nearest'})
  input.focus();input.select()
 }
 function jump(id){
  const t=byId(id)
  if(!t){showResults();return}
  lastId=id
  // "目前檢視" referred to the range before navigating to a single result.
  if(preset===presets.indexOf('目前檢視'))preset=-1
  modal.close()
  jumpToWork(id)
 }
 $('find-close').innerHTML=ic('x')
 $('find-close').onclick=()=>modal.close()
 modal.addEventListener('click',e=>{
  if(!e.composedPath().some(el=>[users,periodBox,members,dates].includes(el)))expand(null)
 })
 $('find-reset').onclick=reset
 members.onclick=()=>expand(users.hidden?users:null)
 dates.onclick=()=>expand(periodBox.hidden?periodBox:null)
 for(const k of kinds.slice(0,5))kind.add(new Option(k,k))
 users.onclick=e=>{
  const el=e.target.closest('[data-person]')
  if(!el)return
  const p=+el.dataset.person
  if(chosen.has(p))chosen.delete(p);else chosen.add(p)
  filters();showResults()
  users.querySelector('[data-person="'+p+'"]').focus({preventScroll:true})
 }
 $('find-presets').onclick=e=>{
  const el=e.target.closest('[data-period]')
  if(!el)return
  setRange(+el.dataset.period);filters();showResults()
 }
 for(const el of [from,to])el.onchange=()=>{preset=from.value||to.value?-1:0;filters();showResults()}
 for(const el of [kind,state,sort,field,mode])el.onchange=()=>{filters();showResults()}
 input.oninput=e=>{if(!e.isComposing)showResults()}
 input.addEventListener('paste',e=>{
  const value=e.clipboardData?.getData('text/plain')||''
  if(!/[\r\n]/.test(value))return
  e.preventDefault()
  const parts=value.split(/[\r\n]+/).map(x=>x.trim()).filter(Boolean)
  const room=input.maxLength-input.value.length+input.selectionEnd-input.selectionStart
  input.setRangeText(parts.join('、').slice(0,room),input.selectionStart,input.selectionEnd,'end')
  showResults()
 })
 input.addEventListener('compositionend',()=>showResults())
 results.onclick=e=>{
  const el=e.target.closest('[data-task]')
  if(el)jump(+el.dataset.task)
  else if(e.target.id==='find-more'){
   const previous=limit
   limit+=batch;showResults(true)
   results.children[previous]?.focus()
  }
 }
 modal.addEventListener('keydown',e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();modal.close();return}
  if(e.target===input&&e.key==='Enter'){
   e.preventDefault()
   if(hits.length)jump(hits[0].t.id)
  }
  if((e.key==='ArrowUp'||e.key==='ArrowDown')&&(e.target===input||results.contains(e.target))){
   e.preventDefault()
   if(e.target===input)results.querySelector('button')?.focus()
   else if(e.key==='ArrowUp')(e.target.previousElementSibling||input).focus()
   else e.target.nextElementSibling?.focus()
  }
 })
 window.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.isComposing&&!dlg.open){
   e.preventDefault()
   if(modal.open){input.focus();input.select()}else open()
  }
 })
 return {open,refresh(){if(modal.open){filters();showResults(true)}}}
})()
