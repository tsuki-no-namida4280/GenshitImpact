function notePreview(t){
 return t.note?.trim()?'<span class="task-note">'+esc(t.note.trim().replace(/\s*\n\s*/g,' · '))+'</span>':''
}
const locationHalo='<span class="location-halo" aria-hidden="true"></span>'
function queue(){
 let items=list.filter(t=>t.p===-1).reverse().sort((a,b)=>!!b.source-!!a.source)
 return '<div class="rail" id="queue"><div class="qhead"><div class="row">'+ic('tray')+'<b>待辦工作</b><span class="count">'+items.length+'</span></div><small>拖到下方安排時間</small></div><div class="queue">'+(items.map(t=>'<button class="item '+(t.source?'interrupted':'')+'" data-id="'+t.id+'" title="'+esc(t.title+(t.note?'\n'+t.note:''))+'" onclick="openTask('+t.id+')">'+ic('dot')+'<div><small><i class="dot" style="'+theme(t.k)+'"></i>'+esc(t.source||'待接手')+' · '+(t.b-t.a)+' 小時</small><b>'+esc(t.title)+'</b>'+notePreview(t)+'</div>'+locationHalo+'</button>').join('')||'<small>沒有待接手的工作</small>')+'</div>'+btn(ic('plus'),'editor(0,-1)','sq','新增待辦')+'</div>'
}
function openTask(id){if(skip)return;if(section&&byId(id))jumpToWork(id);editor(id)}
const unit=x=>(x-8)*100/14
function scale(){
 return '<div class="topscale">'+['上午','下午','晚上'].map((s,i)=>'<span class="part">'+ic(['dawn','sun','moon'][i])+s+'</span>').join('')+'<div class="hr">'+seq(15,8).map(h=>'<span class="hour" style="left:'+unit(h)+'%">'+(d===localDay()&&clockHour()>=8&&clockHour()<22&&Math.abs(nowPos()-h)<0.58?'':at(h))+'</span>').join('')+(d===localDay()&&clockHour()>=8&&clockHour()<22?'<span class="nowtime" style="left:clamp(24px,'+unit(nowPos())+'%,calc(100% - 24px))">'+pad(clockHour())+':'+pad(new Date().getMinutes())+'</span>':'')+'</div></div>'
}
const daysOf=span=>span===31?monthDays():seq(span,span===1?d:Math.floor(d/7)*7)
const clockHour=()=>new Date().getHours()
const nowPos=()=>clockHour()+new Date().getMinutes()/60
const get=(p,day)=>list.filter(t=>t.p===p&&t.d===day).sort((a,b)=>a.a-b.a)
function tile(t,style,cls,canDrag,span){
 const label=t.done?ic('check')+(span===14?'':'完成　'):t.hot?ic('bolt')+(span===14?'':'急件　'):''
 const tip=esc(t.title+'　'+when(t.a,t.b)+(t.note?'　'+t.note:'')+(t.done?'　已完成':''))
 return '<button class="tile '+cls+(t.done?' checked':t.hot?' hot':(t.d===localDay()&&t.a<=clockHour()&&t.b>clockHour()?' live':''))+'" style="'+theme(t.k)+';'+style+'" data-id="'+t.id+'" title="'+tip+'" aria-label="'+tip+'" onclick="openTask('+t.id+')"><small>'+label+when(t.a,t.b)+'</small><b>'+(span===7&&cls==='lane'?'<em>'+pad(t.a)+'–'+pad(t.b)+'</em>':t.hot&&cls==='lane'?'⚡ ':'')+esc(t.title)+'</b>'+notePreview(t)+locationHalo+(canDrag?'<span class="resize l" data-size="l"></span><span class="resize rg" data-size="r"></span>':'')+'</button>'
}
function row(p,days){
 const span=days.length
 const jobs=days.map(day=>get(p,day))
 let use=[],lanes=[]
 jobs[0].forEach(t=>{let i=use.findIndex(end=>end<=t.a);if(i<0)i=use.length;use[i]=t.b;lanes.push(i)})
 const clash=jobs.some(j=>j.some((t,i)=>j.slice(i+1).some(x=>x.a<t.b)))
 const more=span===7&&jobs.some(group=>group.length>2)
 const cap=more&&!expandedRows.has(p)
 const count=span===1?Math.max(1,use.length):Math.max(1,...jobs.map(j=>cap?Math.min(3,j.length):j.length))
 // Keep the note visible even when overlapping tasks share a row.
 const hasNotes=jobs.some(group=>group.some(t=>t.note?.trim()))
 const minLane=span!==1?(prefs.density==='舒適'?32:22):hasNotes&&prefs.notes&&!dense?(count===1?59:41):26
 const ht=Math.max(span===7?dense?35:46:span===14?38:base(),count*minLane+8+(more&&!cap?22:0)),step=(ht-8-(more&&!cap?22:0))/count
 let html=span===1?'<div class="track" data-row="'+p+'" data-day="'+d+'">'+jobs[0].map((t,i)=>tile(t,'left:calc('+unit(t.a)+'% + 2px);width:calc('+((t.b-t.a)*100/14)+'% - 4px);top:'+(5+step*lanes[i])+'px;height:'+(step-2)+'px',count>1?'lane':t.b-t.a<2?'tiny':'',true,span)).join('')+'</div>':'<div class="weekrow">'+days.map((day,j)=>'<div class="wc '+(day===localDay()?'today':'')+'" data-row="'+p+'" data-day="'+day+'">'+(cap?[...jobs[j]].sort((a,b)=>Number(!!b.hot)-Number(!!a.hot)).slice(0,2):jobs[j]).map((t,i)=>tile(t,'top:'+(5+step*i)+'px;height:'+(step-2)+'px',count>1?'lane':'',false,span)).join('')+(more&&jobs[j].length>2?btn(cap?'＋ '+(jobs[j].length-2)+' 項':'收合','toggleWeekRow('+p+')','week-more'):'')+'</div>').join('')+'</div>'
 return '<div class="r" style="--rh:'+ht+'px"><div class="names">'+face(p)+'<div><b>'+esc(name(p))+(p===me?'<span class="who">我</span>':'')+'</b><small>'+esc(people[p][1])+'</small></div>'+(clash?'<span class="overlap" title="時段重疊">重疊</span>':'')+btn('•••','rowActions('+p+')','row-actions',name(p)+'的排程操作')+'</div>'+html+'</div>'
}
function base(){return dense?44:prefs.density==='舒適'?78:60}
function teamRows(days){
 return seq(people.length).filter(i=>!people[i][3]||i===me||days.some(dt=>get(i,dt).length>0))
}
function findTeammate(){
 const members=teamRows(daysOf(span))
 pop('定位成員','<input type="search" id="row-query" aria-label="搜尋姓名或職稱" placeholder="搜尋姓名或職稱" autocomplete="off"><div class="row-results"></div>')
 const input=$('row-query'),results=dlg.querySelector('.row-results')
 input.oninput=()=>{
  const q=input.value.trim().toLowerCase()
  const hits=members.filter(i=>[name(i),people[i][1]].some(v=>v.toLowerCase().includes(q)))
  results.innerHTML=hits.map(i=>btn(face(i)+esc(name(i))+'<small>'+esc(people[i][1])+'</small>','jumpToMember('+i+')','flat')).join('')||'<small>找不到符合的成員</small>'
  results.scrollTop=0
 }
 input.onkeydown=e=>{
  if(e.isComposing)return
  const first=results.querySelector('button')
  if(e.key==='Enter'){e.preventDefault();first?.click()}
  if(e.key==='ArrowDown'){e.preventDefault();first?.focus()}
 }
 input.oninput()
 input.focus()
}
function jumpToMember(i){
 closeBox()
 if(mine&&i!==me){mine=false;paint()}
 const grid=app.querySelector('.scroller')
 const row=grid.querySelector('[data-row="'+i+'"]')?.closest('.r')
 if(!row)return
 const {top,bottom}=visibleGrid(grid),rect=row.getBoundingClientRect()
 grid.scrollTop+=rect.top-top-Math.max(0,(bottom-top-rect.height)/2)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const mark={outline:'2px solid #457bea',outlineOffset:'-2px'}
 row.animate(reduced?[mark,mark]:[mark,{...mark,offset:.68},{...mark,outlineColor:'transparent'}],2200)
 row.querySelector('.names').animate([{background:'#dbeaff'},{background:'#dbeaff',offset:reduced?1:.68},{background:'#fff'}],2200)
}
function schedule(span){
 const days=daysOf(span)
 const ps=mine?[me]:teamRows(days)
 if(span===31||span===14&&showHours)return overview(ps,days,span)
 const scalehead=span===1?scale():'<div class="wkhead">'+days.map(dt=>btn(md(dt)+'<small>'+(dt===localDay()?'今天':week(dt))+'</small>','change('+dt+',1)','wd '+(dt===localDay()?'today':''))).join('')+'</div>'
 return '<div class="scroller"><div class="sheet '+(span===7?'wk':span===14?'two':'')+'" style="--span:'+span+'"><div class="r sheethead"><div class="names">'+btn(ic('search')+'內容組 <small>'+ps.length+' 人</small>','findTeammate()','row-launch','定位成員')+'</div>'+scalehead+'</div><div class="tracks">'+ps.map(p=>row(p,days)).join('')+(span===1&&d===localDay()&&clockHour()>=8&&clockHour()<22?'<div class="needle" style="left:calc(var(--names) + (100% - var(--names)) * '+(nowPos()-8)+' / 14)"></div>':'')+'</div></div></div>'
}
const ranges=[1,7,14,31]
const labels=['單日','一週','雙週','月覽']
const steps=[['前一天','下一天'],['上一週','下一週'],['前兩週','後兩週'],['上個月','下個月']]
function period(days){
 if(days.length>14)return dt(d).getFullYear()+' 年 '+(dt(d).getMonth()+1)+' 月'
 return days.length===1?md(d)+'　'+week(d):md(days[0])+' – '+md(days.at(-1))
}
function periodControls(index){
 const days=daysOf(ranges[index])
 const [prev,next]=steps[index]
 return btn('今天','change(localDay(),span)','period-step')+
  btn(ic('left'),'shiftPeriod(-1)','period-step',prev)+
  btn(ic('right'),'shiftPeriod(1)','period-step',next)+
  '<label class="datepick"><h1>'+period(days)+'</h1><input type="date" aria-label="跳到日期" value="'+dateValue(d)+'" onclick="this.showPicker?.()" onchange="if(this.value)change(dayNum(new Date(this.value+\'T12:00:00\')),span)"></label>'
}
function switcher(index){
 return '<div class="switch" role="group" aria-label="排程檢視"><span class="thumb" style="transform:translateX('+(index*100)+'%)"></span>'+
  labels.map((title,i)=>'<button type="button" aria-pressed="'+(i===index)+'" onclick="chooseView('+i+')">'+title+'</button>').join('')+'</div>'
}
function board(landedId){
 syncPanel()
 clearAim()
 if(pointerPosition)requestAnimationFrame(refreshAim)
 const i=ranges.indexOf(span)
 const tab='<div class="period">'+periodControls(i)+'</div>'+switcher(i)
 const tower='<div class="toolbar"><div class="row datebar">'+tab+'</div><div class="row teamopts">'+btn(ic('search')+'搜尋工作<kbd aria-hidden="true">Ctrl K</kbd>','workFinder.open()','find-launch','搜尋工作')+btn(ic('user')+(mine?'看全隊':'只看我的'),'mine=!mine;paint()',mine?'soft':'')+btn(ic('bolt')+'插入急件','editor(0,mine?me:null,smartStart(),true)','danger')+btn(ic('plus')+'新增工作','editor()','primary')+'</div></div>'
 const html=tower+labBar()+queue()+'<div class="view-window">'+schedule(span)+'</div>'
 const scroller=app.querySelector('.view-window:not(.sliding)>.scroller')
 if(!scroller||scroller.dataset.view!==d+'/'+span||scroller.firstElementChild.classList.contains('overview')!==(span===31||span===14&&showHours)){
  app.innerHTML=html
  app.querySelector('.scroller').dataset.view=d+'/'+span
  return
 }
 refreshSchedule(scroller,html,landedId)
}

// Keep the same scroll surface through saves, timer ticks and incoming edits.
function refreshSchedule(scroller,html,landedId){
 const template=document.createElement('template')
 template.innerHTML=html
 const next=template.content
 const updatePart=selector=>{
  const old=app.querySelector(selector),fresh=next.querySelector(selector)
  if(!old.isEqualNode(fresh))old.replaceWith(fresh)
 }
 const tracks=scroller.querySelector('.tracks')
 const rows=new Map([...tracks.children].filter(el=>el.matches('.r')).map(el=>[el.querySelector('[data-row]').dataset.row,el]))
 const dest=landedId&&byId(landedId)
 const top=scroller.querySelector('.sheethead').getBoundingClientRect().bottom
 const anchor=(dest&&rows.get(String(dest.p)))||[...rows.values()].find(r=>r.getBoundingClientRect().bottom>top)
 const key=anchor?.querySelector('[data-row]').dataset.row
 const oldY=anchor?.getBoundingClientRect().top
 const railX=app.querySelector('.queue').scrollLeft
 updatePart('.toolbar');updatePart('.lab-bar')
 updatePart('#queue')
 app.querySelector('.queue').scrollLeft=railX
 updatePart('.sheethead')
 // Reuse unchanged rows, including work blocks being read by other editors.
 let cursor=tracks.firstElementChild
 for(const fresh of [...next.querySelector('.tracks').children]){
  const id=fresh.querySelector('[data-row]')?.dataset.row
  const old=id===undefined?tracks.querySelector('.needle'):rows.get(id)
  const node=old?.isEqualNode(fresh)?old:fresh
  if(old===cursor&&cursor&&node!==old)cursor.replaceWith(node)
  else if(node!==cursor)tracks.insertBefore(node,cursor)
  cursor=node.nextElementSibling
 }
 while(cursor){const extra=cursor;cursor=cursor.nextElementSibling;extra.remove()}
 const row=key===undefined?null:tracks.querySelector('[data-row="'+key+'"]')?.closest('.r')
 if(row)scroller.scrollTop+=row.getBoundingClientRect().top-oldY
 if(dest)revealWork(dest.id)
}

function visibleGrid(scroller){
 const rect=scroller.getBoundingClientRect()
 return {top:scroller.querySelector('.sheethead').getBoundingClientRect().bottom,
  bottom:Math.min(innerHeight,rect.top+scroller.clientTop+scroller.clientHeight),
  left:scroller.querySelector('.sheethead .names').getBoundingClientRect().right,
  right:Math.min(innerWidth,rect.left+scroller.clientLeft+scroller.clientWidth)}
}
function exposeTile(scroller,tile){
 scroller.scrollIntoView({block:'nearest',inline:'nearest'})
 const bounds=visibleGrid(scroller),row=tile.closest('.r')
 const task=tile.getBoundingClientRect(),person=row.getBoundingClientRect()
 // Reveal the entire row when it fits. In very busy rows keep the actual tile visible.
 const focus=person.height<=bounds.bottom-bounds.top?person:task
 if(focus.top<bounds.top)scroller.scrollTop+=focus.top-bounds.top
 else if(focus.bottom>bounds.bottom)scroller.scrollTop+=focus.bottom-bounds.bottom
 if(task.width<=bounds.right-bounds.left){
  if(task.left<bounds.left)scroller.scrollLeft+=task.left-bounds.left
  else if(task.right>bounds.right)scroller.scrollLeft+=task.right-bounds.right
 }
}

// Paint only. A pulse never changes row geometry or the user's pointer target.
const locationEffects=new Set()
function trackPulse(el,frames){
 const effect=el.animate(frames,{id:'work-location',duration:4000,easing:'ease-in-out'})
 locationEffects.add(effect)
 effect.onfinish=effect.oncancel=()=>locationEffects.delete(effect)
}
function pulseWork(tile,passive){
 if(!passive)for(const effect of locationEffects)effect.cancel()
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 const frame=(offset,alpha,radius)=>({
  offset,'--halo-display':'block','--halo-alpha':alpha,'--halo-blur':radius+'px',
  '--halo-position':Math.round(offset*100)+'%',overflow:'visible',zIndex:4
 })
 const steady=frame(0,1,9)
 trackPulse(tile,quiet?[steady,{...steady,offset:1}]:[
  frame(0,1,9),frame(.15,1,17),frame(.32,.78,8),frame(.5,1,17),
  frame(.66,.82,9),frame(.82,1,15),frame(1,0,12)
 ])
 const cell=tile.closest('.wc')
 const day=cell&&tile.closest('.scroller').querySelectorAll('.wd')[[...cell.parentNode.children].indexOf(cell)]
 const label=tile.closest('.r')?.querySelector('.names')||tile.closest('.rail')?.querySelector('.qhead')
 const tint={backgroundColor:'#dceaff'}
 for(const el of [label,day])if(el)trackPulse(el,quiet?[tint,tint]:[tint,{...tint,offset:.75},{}])
}
function avoidWorkToast(tile){
 const toast=$('toast')
 if(!tile||toast.hidden)return
 const rect=tile.getBoundingClientRect(),area=toast.getBoundingClientRect()
 if(rect.bottom>area.top&&rect.top<area.bottom&&rect.right>area.left&&rect.left<area.right)
  toast.classList.add('above-drop')
}
// Remote changes draw attention in place. Only deliberate local actions scroll the board.
function revealWork(id,{passive=false,focus=false,keep=false}={}){
 if(!passive&&byId(id)?.p<0&&(folded||focusMode)){
  folded=false;focusMode=false;board()
 }
 const tile=app.querySelector('.tile[data-id="'+id+'"],.item[data-id="'+id+'"]')
 if(!tile){
  const t=byId(id)
  if(t&&!passive){const cell=app.querySelector('.heat[data-row="'+t.p+'"][data-day="'+t.d+'"]');if(cell){exposeTile(cell.closest(".scroller"),cell);cell.focus({preventScroll:true})}}
  return
 }
 if(!passive){
  const scroller=tile.closest('.scroller')
  if(scroller)exposeTile(scroller,tile)
  else tile.scrollIntoView({block:'nearest',inline:'nearest'})
  if(focus)tile.focus({preventScroll:true})
 }
 if(!keep||!tile.getAnimations().some(a=>a.id==='work-location'))pulseWork(tile,passive)
 avoidWorkToast(tile)
}
function jumpToWork(id){
 const t=byId(id)
 if(dlg.open)closeBox()
 if(!t){say('這項工作已移除。');return}
 $('toast').hidden=true
 section=0
 if(t.p>=0){d=t.d;span=1;if(t.p!==me)mine=false}
 paint()
 revealWork(id,{focus:true})
}

// Only mount the neighbouring schedules during a gesture. All share the same data and date.
let viewMotion=null
function startViews(){
 if(viewMotion){
  cancelAnimationFrame(viewMotion.frame)
  return viewMotion
 }
 const panel=app.querySelector('.view-window'),bar=app.querySelector('.switch')
 const at=ranges.indexOf(span),current=panel.firstElementChild
 panel.classList.add('sliding')
 const pages=ranges.map((n,i)=>{
  if(i===at)return current
  panel.insertAdjacentHTML('beforeend',schedule(n))
  const page=panel.lastElementChild
  page.scrollTop=current.scrollTop
  return page
 })
 for(const page of pages)page.inert=true
 const motion=viewMotion={panel,bar,pages,pos:at,index:at,buttons:[...bar.querySelectorAll('button')],thumb:bar.querySelector('.thumb')}
 drawViews(motion,at)
 return motion
}
function drawViews(m,pos){
 m.pos=Math.max(0,Math.min(3,pos))
 m.thumb.style.transform='translateX('+(m.pos*100)+'%)'
 m.pages.forEach((p,i)=>p.style.transform='translate3d('+((i-m.pos)*100)+'%,0,0)')
 const nearest=Math.round(m.pos)
 if(nearest===m.index)return
 m.index=nearest
 m.buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===nearest))
 app.querySelector('.period').innerHTML=periodControls(nearest)
}
function settleView(m,index){
 const from=m.pos,start=performance.now()
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.min(265,125+Math.abs(index-from)*85)
 span=ranges[index]
 function frame(now){
  if(m!==viewMotion)return
  const t=duration&&from!==index?Math.min(1,Math.max(0,(now-start)/duration)):1
  drawViews(m,from+(index-from)*(1-(1-t)**3))
  if(t<1){m.frame=requestAnimationFrame(frame);return}
  m.pages.forEach((p,i)=>{
   if(i!==index)p.remove()
   else{p.style.removeProperty('transform');p.inert=false}
  })
  m.panel.classList.remove('sliding')
  m.pages[index].dataset.view=d+'/'+span
  m.bar.classList.remove('scrubbing')
  viewMotion=null
  syncPanel();app.querySelector('.lab-bar').outerHTML=labBar();refreshAim()
  syncLater()
 }
 frame(start)
}
function chooseView(i){
 if(!viewMotion&&span===ranges[i])return
 settleView(startViews(),i)
}
let slide=null
app.addEventListener('pointerdown',e=>{
 const bar=e.target.closest('.switch')
 if(!bar||section||e.button!==0||slide||drag)return
 const r=bar.querySelector('button').getBoundingClientRect()
 slide={bar,id:e.pointerId,x:e.clientX,step:r.width,center:r.left+r.width/2,initial:ranges.indexOf(span)}
})
function scrub(e){
 const s=slide
 if(!s||s.id!==e.pointerId)return
 if(!s.motion){
  if(Math.abs(e.clientX-s.x)<4)return
  s.bar.setPointerCapture(s.id)
  s.bar.classList.add('scrubbing')
  s.motion=startViews()
  // Preserve the pointer's grab point when pulling the active thumb.
  const hit=(s.x-s.center)/s.step
  s.origin=Math.round(hit)===s.initial?s.motion.pos:hit
 }
 drawViews(s.motion,s.origin+(e.clientX-s.x)/s.step)
}
document.addEventListener('pointermove',scrub)
function endSlide(e,cancel=false){
 const s=slide
 if(!s||(e.pointerId!=null&&e.pointerId!==s.id))return
 if(!cancel&&s.motion)scrub(e)
 slide=null
 if(!s.motion)return
 if(s.bar.hasPointerCapture(s.id))s.bar.releasePointerCapture(s.id)
 s.bar.classList.remove('scrubbing')
 settleView(s.motion,cancel?s.initial:s.motion.index)
}
document.addEventListener('pointerup',e=>endSlide(e))
for(const type of ['pointercancel','blur','lostpointercapture'])window.addEventListener(type,e=>endSlide(e,true))
document.addEventListener('keydown',e=>{if(e.key==='Escape')endSlide(e,true)})
function paint(){
 if(viewMotion){cancelAnimationFrame(viewMotion.frame);viewMotion=null}
 slide=null
 header();if(section)wall();else board()
}
let form
function rowActions(p){
 pop(esc(name(p))+' · '+md(d),btn(ic('plus')+'新增工作','editor(0,'+p+')')+
  btn(ic('bolt')+'插入急件','editor(0,'+p+',smartStart(),true)','danger')+
  btn(ic('calendar')+'查看當日排程','change(d,1);jumpToMember('+p+')','soft'))
}
function setupRushOwner(){
 const select=$('person')
 select.hidden=true
 const grid=select.parentElement
 grid.classList.add('rush-time')
 grid.insertAdjacentHTML('beforebegin','<div class="rush-owner"><button type="button" id="owner-toggle" aria-controls="owner-list" aria-expanded="false"></button><div id="owner-list" hidden><input type="search" aria-label="搜尋負責人" placeholder="搜尋姓名或職稱" autocomplete="off"><div class="row-results"></div></div></div>')
 const toggle=$('owner-toggle'),panel=$('owner-list'),input=panel.querySelector('input'),results=panel.lastElementChild
 const options=[...select.options].filter(o=>o.value!=='').map(o=>Number(o.value))
 function render(){
  const q=input.value.trim().toLowerCase()
  const hits=options.filter(i=>[name(i),people[i][1]].some(v=>v.toLowerCase().includes(q)))
  results.innerHTML=hits.map(i=>'<button type="button" class="flat" data-owner="'+i+'">'+face(i)+esc(name(i))+'<small>'+esc(people[i][1])+'</small></button>').join('')||'<small>找不到符合的成員</small>'
  results.scrollTop=0
 }
 function expand(open){
  panel.hidden=!open
  toggle.setAttribute('aria-expanded',String(open))
  if(open){input.value='';render();input.focus()}else toggle.focus()
 }
 toggle.onclick=()=>expand(panel.hidden)
 input.oninput=e=>{e.stopPropagation();render()}
 panel.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();expand(false)}
  if(e.target===input&&e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click()}
 }
 results.onclick=e=>{
  const button=e.target.closest('[data-owner]')
  if(!button)return
  expand(false)
  if(select.value===button.dataset.owner)return
  select.value=button.dataset.owner
  select.dispatchEvent(new Event('input',{bubbles:true}))
  preview()
 }
}
function showRushOwner(p){
 const ready=p!==null
 $('owner-toggle').innerHTML='<small>負責人</small>'+(ready?face(p)+'<strong>'+esc(name(p))+'</strong><small>'+esc(people[p][1])+'</small>':'請選擇負責人')+'<span aria-hidden="true">▾</span>'
 const submit=dlg.querySelector('.under .primary')
 submit.disabled=!ready
 submit.textContent=ready?'確認插入至'+name(p)+'的排程':'確認插入'
}
function smartStart(){return d===localDay()&&clockHour()>=8&&clockHour()<22?Math.min(20,clockHour()):14}
function editor(id=0,p=me,a=smartStart(),rush=false,day=d,seed='',fromPending=null,draft=null){
 const t=draft||fromPending||(id?byId(id):null)
 editing(id?'工作 · '+id:(rush?'插入急件':'新增工作'))
 form=t?{...t}:{id:0,p,d:day,a,b:Math.min(22,a+2),k:p!=null&&p>=0?people[p][2]:2,hot:rush,title:seed,note:'',done:false,source:''}
 const f=form,isPending=f.p<0
 const opt=(v,c,l)=>'<option value="'+v+'" '+(v===c?'selected':'')+'>'+l+'</option>'
 const tm=(sel,begin,end)=>seq(end-begin+1,begin).map(v=>opt(v,sel,at(v))).join('')
 const fields='<input id="what" class="title" aria-label="工作內容" maxlength="90" placeholder="寫下想讓大家知道的事" value="'+esc(f.title)+'">'+
 (isPending?'<div class="row"><label for="duration">工作長度</label><select id="duration" style="width:134px">'+seq(14,1).map(n=>opt(n,f.b-f.a,n+' 小時')).join('')+'</select></div>':
 '<div><div class="pair" style="margin-bottom:7px"><input type="date" id="taskday" aria-label="工作日期" value="'+dateValue(f.d)+'" style="width:155px;padding:4px"><span id="len" class="hint"></span></div><div class="formgrid"><select id="person" aria-label="成員">'+(rush&&f.p===null?'<option value="">請選擇負責人</option>':'')+people.map((x,i)=>x[3]&&i!==f.p&&i!==me?'':opt(i,f.p,esc(x[0]))).join('')+'</select><select id="start" aria-label="開始">'+tm(f.a,8,21)+'</select><select id="end" aria-label="結束">'+tm(f.b,9,22)+'</select></div></div>')+
 '<textarea id="note" rows="2" aria-label="補充" placeholder="補充說明或連結（選填）">'+esc(f.note)+'</textarea><div class="swatches" id="sw"></div><div id="impact" class="inform" hidden></div>'
 const transfer=id&&!isPending&&!fromPending?btn(ic('tray')+'移到待辦','confirmWorkAction(sendQueue)','flat')+btn(ic('next')+'隔日續做','confirmWorkAction(toNext)','flat'):''
 const interrupt=id&&!isPending&&!f.hot&&!f.done?btn(ic('bolt')+'插入急件','editor(0,'+f.p+','+(f.d===localDay()&&f.a<=clockHour()&&f.b>clockHour()?clockHour():f.a)+',true,'+f.d+')','flat alertbtn'):''
 const actions=transfer||interrupt?'<div class="optionrow">'+transfer+interrupt+'</div>':''
 const bottom='<div class="row under">'+(id&&!isPending?btn(ic('check')+(f.done?'取消完成':'標為完成'),'submitWork(true)','flat blue')+'<div class="grow"></div>':'')+btn('取消','closeBox()')+btn(rush?'確認插入':id?'儲存':isPending?'加入待辦':'新增工作','submitWork()','primary')+'</div>'
 pop((rush?'<span class="alertbtn">'+ic('bolt')+' 插入急件</span>':isPending?'待辦工作':id?'編輯工作':'新增工作'),fields+actions+(id?'<div class="pair">'+btn('刪除','removeTask('+id+')','delete-work small')+(f.idea?btn('原始點子','linkedIdea()','flat blue small'):'')+(isPending?btn('安排時間','assignPending()','flat blue small'):'')+'</div>':'')+bottom)
 color(f.k);form.rush=rush
 if(!id&&!isPending&&!fromPending&&!f.idea)workModes()
 if(rush)setupRushOwner()
 if(!isPending)for(let key of ['person','start','end','taskday'])$(key).onchange=preview
 preview();$('what').focus();if(rush)$('what').select()
}
function color(k){
 form.k=k
 $('sw').innerHTML=form.hot?'<span class="alertbtn ct">'+ic('bolt')+' 急件</span>':['杏黃','薄荷','藍色','紫色','青色'].map((label,i)=>btn('','color('+i+')','swatch '+(k===i?'selected':''),label).replace('<button ','<button style="'+theme(i)+'" ')).join('')
}
function preview(){
 const f=form,box=$('impact')
 box.hidden=true
 if(f.p<0)return
 if($('taskday').value)f.d=dayNum(new Date($('taskday').value+'T12:00:00'));f.p=$('person').value===''?null:+$('person').value;f.a=+$('start').value;f.b=+$('end').value
 $('len').textContent=f.a<f.b?(f.b-f.a)+' 小時':''
 if(f.rush){
  showRushOwner(f.p)
  if(f.p===null)return
 }
 const hit=get(f.p,f.d).filter(t=>t.id!==f.id&&t.a<f.b&&t.b>f.a)
 if(f.a>=f.b){box.hidden=false;box.innerHTML='請選擇晚於開始時間的結束時間。';return}
 if(!hit.length&&!f.rush)return
 box.hidden=false;box.className='inform amber'
 if(!f.rush){box.innerHTML='和「'+esc(hit[0].title)+'」時段重疊，仍可並排顯示。';return}
 const candidates=hit.filter(t=>!t.done&&!t.hot)
 box.setAttribute('aria-live','polite')
 box.className=candidates.length?'inform amber':'inform'
 box.innerHTML='<b>'+esc(name(f.p))+' · '+(candidates.length?'可中斷的工作（'+candidates.length+'）':hit.length?'沒有可中斷的工作':'此時段沒有重疊工作')+'</b>'+(candidates.length?''+candidates.map(t=>'<label class="row" style="margin:6px 0;align-items:start"><input style="width:16px;flex:none;margin:4px 0" type="checkbox" name="interrupted" value="'+t.id+'" checked><span>'+esc(t.title)+'<br>'+(t.a<f.a?when(t.a,f.a)+' 保留，':'')+'後段 '+(t.b-Math.max(f.a,t.a))+' 小時移到待辦</span></label>').join('')+'<small>取消勾選可保留原工作，並排顯示。</small>':'')+(candidates.length<hit.length?'<p>已完成的區段及其他急件保留在原位。</p>':'')
}
function workDraft(){
 const f={...form}
 delete f.rush;delete f.previousChecks
 f.title=$('what').value.trim();f.note=$('note').value.trim()
 if(f.p<0){f.a=8;f.b=f.a+(+$('duration').value)}
 return f
}
function validWork(f){
 if(f.p===null){$('owner-toggle').focus();return false}
 if(f.p>=0&&!$('taskday').value){$('taskday').focus();return false}
 if(!f.title){$('what').placeholder='請先輸入工作內容';$('what').focus();return false}
 if(f.a>=f.b){$('end').focus();return false}
 return true
}
function submitWork(toggle=false){
 const f=workDraft()
 if(!validWork(f))return
 if(f.idea&&list.some(t=>t.idea===f.idea&&t.id!==f.id)&&!f.id){say('這則點子已排入工作');return}
 if(toggle)f.done=!f.done
 save()
 let n=0
 if(form.rush){
  for(const box of dlg.querySelectorAll('input[name=interrupted]:checked')){
   const t=byId(+box.value)
   if(!t||t.p!==f.p||t.d!==f.d||t.hot||t.done||t.a>=f.b||t.b<=f.a)continue
   const orig=t.p
   let later={...t,id:uid(),p:-1,sample:false,a:Math.max(f.a,t.a),source:name(orig)+' · 待續'}
   if(t.a<f.a){t.b=f.a;delete t.sample}else list=list.filter(x=>x.id!==t.id)
   list.push(later);n++
  }
 }
 const old=byId(f.id)
 if(!old||!same(old,f))delete f.sample
 if(old)Object.assign(old,f);else{f.id=uid();list.push(f)}
 let msg=form.rush?'已插入急件至'+name(f.p)+'的排程'+(n?'，'+n+' 段工作已回到待辦':''):f.p<0?'已更新待辦':toggle&&f.done?'已完成「'+f.title+'」':name(f.p)+' · '+when(f.a,f.b)+'　'+f.title
 if(f.idea){section=0;span=1}
 if(f.p>=0){mine=mine&&f.p===me;d=f.d}
 finish(msg,{locate:f.id})
}
function confirmWorkAction(action){
 const draft=workDraft(),original=byId(draft.id)
 const changed=!$('taskday').value||['title','note','d','p','a','b','k'].some(key=>draft[key]!==original[key])
 if(!changed)return action(original.id)
 const modal=$('work-confirm'),queue=action===sendQueue
 modal.classList.remove('deleting')
 $('work-discard').hidden=false
 const label=queue?'移到待辦':'隔日續做'
 $('work-confirm-title').textContent=label+'前，要儲存修改嗎？'
 $('work-confirm-detail').textContent=queue
  ?'儲存後，待辦卡會保留修改後的內容與工時。不儲存會沿用原本的資料。'
  :'儲存後，原工作和續做時段都會套用修改。不儲存會沿用原本的資料。'
 $('work-discard').textContent='不儲存，'+label
 $('work-save').textContent='儲存並'+label
 $('work-discard').onclick=()=>{modal.close();action(original.id)}
 $('work-save').onclick=()=>{
  modal.close()
  if(validWork(draft))action(original.id,draft)
 }
 modal.showModal()
}
function sendQueue(id,draft){
 const t=byId(id);save()
 if(draft)Object.assign(t,draft)
 delete t.sample;t.source=name(t.p)+' · 待續';t.p=-1;t.done=false;finish('已移到待辦，拖到任一成員的時段即可接手',{locate:id})
}
function toNext(id,draft){
 const t=byId(id);save()
 if(draft){Object.assign(t,draft);delete t.sample;mine=mine&&t.p===me}
 d=nextDay(t.d);list.push({...t,id:uid(),d,done:false,source:'',sample:false,continuationOf:t.id});span=1
 finish('已保留原時段，另排到 '+md(d)+' '+week(d)+'，可拖曳調整時段或換人',{locate:list.at(-1).id})
}
app.addEventListener('pointerdown',e=>{
 if(section||e.button!==0||dlg.open||drag||viewMotion||span===31||span===14&&showHours)return
 const box=e.target.closest('[data-id]');if(!box)return
 const t=byId(+box.dataset.id),side=e.target.dataset.size
 const r=box.getBoundingClientRect()
 const dx=e.clientX-r.left,dy=e.clientY-r.top
 drag={box,t,side,x:e.clientX,y:e.clientY,dx,dy,width:r.width,height:r.height,
  pointer:e.pointerId,offset:dx/r.width*(t.b-t.a),running:false}
})
function startDrag(g){
 g.running=true
 app.setPointerCapture(g.pointer)
 document.body.classList.add('dragging')
 if(!g.side){
  // Render outside the scroll containers. Preserve the exact grab point in pixels.
  const ghost=g.box.cloneNode(true)
  for(const attr of ['data-id','onclick','title','aria-label'])ghost.removeAttribute(attr)
  ghost.inert=true
  ghost.classList.add('carry')
  Object.assign(ghost.style,{left:'0',top:'0',width:g.width+'px',height:g.height+'px'})
  const badge=document.createElement('span')
  badge.className='drop-hint'
  badge.hidden=true
  document.body.append(ghost,badge)
  g.ghost=ghost;g.badge=badge
  g.scroller=app.querySelector('.scroller')
  g.frame=requestAnimationFrame(time=>followEdge(g,time))
 }
 g.box.classList.add('hold')
}
function dropHint(g,x,y,label,cell){
 const badge=g.badge
 if(!badge)return
 if(badge.textContent!==label)badge.textContent=label
 badge.hidden=false
 const left=Math.min(innerWidth-badge.offsetWidth-6,Math.max(6,x-badge.offsetWidth/2))
 const bottom=Math.max(y-g.dy+g.height,cell?.bottom??0)+6
 const above=Math.min(y-g.dy,cell?.top??innerHeight)-badge.offsetHeight-6
 badge.style.left=left+'px'
 badge.style.top=(bottom+badge.offsetHeight<innerHeight?bottom:Math.max(4,above))+'px'
}
// Align only the first row so a short drag can land on a partly hidden member.
function nextEdgeStop(s,dir,top,bottom){
 const rows=[...s.querySelectorAll('.tracks>.r')]
 if(dir<0)rows.reverse()
 const limit=Math.max(1,(bottom-top)*.75)
 for(const row of rows){
  const rect=row.getBoundingClientRect()
  const remaining=dir<0?top-rect.top:rect.bottom-bottom
  if(remaining>1)return Math.max(0,Math.min(s.scrollHeight-s.clientHeight,
   Math.round(s.scrollTop+dir*Math.min(limit,remaining))))
 }
 return dir<0?0:s.scrollHeight-s.clientHeight
}
function followEdge(g,time){
 if(g!==drag)return
 const s=g.scroller,{clientX:x,clientY:y}=g.point
 const {top,bottom,left,right}=visibleGrid(s)
 const zone=Math.min(48,(bottom-top)/4)
 let speed=0
 if(zone>0&&x>=left&&x<right&&y>=top-18&&y<=bottom+10){
  if(y<top+zone&&s.scrollTop>0)speed=-Math.min(1,(top+zone-y)/zone)
  if(y>bottom-zone&&s.scrollTop+s.clientHeight<s.scrollHeight)speed=Math.min(1,(y-bottom+zone)/zone)
 }
 const dir=Math.sign(speed),depth=Math.abs(speed)
 const edge=g.edge
 if(!dir)g.edge=null
 else if(dir!==edge?.dir){
  g.edge={dir,resume:time+135,align:true}
 }else if(time>=edge.resume){
  const dt=Math.min(34,time-g.last)/1000
  if(edge.align){
   edge.stop??=nextEdgeStop(s,dir,top,bottom)
   const prev=s.scrollTop
   const step=Math.max(1,Math.round((115+depth*235)*dt))
   s.scrollTop+=dir*Math.min(step,Math.abs(edge.stop-prev))
   if(Math.abs(s.scrollTop-edge.stop)<1||s.scrollTop===prev){
    edge.align=false
    edge.resume=time+300
   }
  }else{
   // Ease into continuous scrolling. Pull inward for fine control, even after a long hold.
   const t=Math.min(1,(time-edge.resume)/1400)
   const ramp=t*t*(3-2*t)
   const pixelsPerSecond=115+depth*(135+750*ramp)
   s.scrollTop+=dir*pixelsPerSecond*dt
  }
 }
 g.last=time
 // The hovered row can change even when the pointer stays still.
 if(s.scrollTop!==g.scrollY||s.scrollLeft!==g.scrollX)moveDrag(g.point)
 g.frame=requestAnimationFrame(t=>followEdge(g,t))
}
function clearDrop(){
 const box=app.querySelector('.dragbox')
 box?.closest('.r')?.classList.remove('drop-row')
 box?.remove()
 app.querySelector('.drop-day')?.classList.remove('drop-day')
 $('queue')?.classList.remove('over')
}
function moveDrag(e){
 const g=drag
 if(!g||g.pointer!==e.pointerId)return
 const t=g.t
 if(!g.running){
  if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)return
  startDrag(g)
 }
 if(g.ghost){
  g.point={clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId}
  g.scrollY=g.scroller.scrollTop;g.scrollX=g.scroller.scrollLeft
  g.ghost.style.transform='translate3d('+(e.clientX-g.dx)+'px,'+(e.clientY-g.dy)+'px,0)'
 }
 let hit=document.elementFromPoint(e.clientX,e.clientY)
 if(folded&&!focusMode&&t.p>=0&&!g.side&&hit?.closest('.tray-toggle')){
  document.body.classList.add('drag-tray')
 }
 g.q=!!hit?.closest('#queue,.tray-toggle')&&t.p>=0&&!g.side;g.target=null
 let row=g.side?g.box.closest('.track'):hit?.closest('[data-row]')
 if(!row){
  clearDrop()
  if(g.q){$('queue').classList.add('over');dropHint(g,e.clientX,e.clientY,'移到待辦')}
  else if(g.badge)g.badge.hidden=true
  return
 }
 let r=row.getBoundingClientRect(),h=(e.clientX-r.left)*14/r.width+8,l=t.b-t.a
 let a=span===1?Math.max(8,Math.min(22-l,Math.round(h-g.offset))):t.p===-1?Math.min(9,22-l):t.a,b=a+l
 if(g.side==='l'){b=t.b;a=Math.max(8,Math.min(b-1,Math.round(h)))}
 if(g.side==='r'){a=t.a;b=Math.min(22,Math.max(a+1,Math.round(h)))}
 g.target={p:+row.dataset.row,d:+row.dataset.day,a,b}
 const displayed=when(a,b)
 dropHint(g,e.clientX,e.clientY,name(g.target.p)+' · '+(span===1?'':md(g.target.d)+' ')+displayed,r)
 let preview=row.querySelector('.dragbox')
 if(!preview){
  clearDrop()
  row.closest('.r').classList.add('drop-row')
  if(span!==1)app.querySelectorAll('.wd')[g.target.d-daysOf(span)[0]]?.classList.add('drop-day')
  preview=document.createElement('div');preview.className='dragbox'
  row.append(preview)
 }
 preview.style.left=(span===1?unit(a):0)+'%'
 preview.style.width=(span===1?100*(b-a)/14:100)+'%'
 if(g.side)preview.textContent=b-a<2?pad(a)+'–'+pad(b):displayed
}
document.addEventListener('pointermove',moveDrag)
function cancelDrag(){
 if(!drag)return
 const g=drag
 drag=null
 cancelAnimationFrame(g.frame)
 if(app.hasPointerCapture(g.pointer))app.releasePointerCapture(g.pointer)
 g.ghost?.remove();g.badge?.remove()
 g.box.classList.remove('hold');clearDrop();document.body.classList.remove('dragging','drag-tray')
}
document.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.pointer)return
 if(drag.running)moveDrag(e)
 let g=drag,t=g.t;cancelDrag()
 if(!g.running)return
 skip=true;setTimeout(()=>skip=false,0)
 if(g.q){sendQueue(t.id);return}
 if(!g.target){syncLater();return}
 save();Object.assign(t,g.target);t.source='';delete t.sample
 const overlap=get(t.p,t.d).some(o=>o.id!==t.id&&o.a<t.b&&o.b>t.a)
 // Move immediately. Server acknowledgement reuses the same row; rollback still uses snapshot.
 board(t.id)
 finish(name(t.p)+'　'+md(t.d)+'　'+when(t.a,t.b)+(overlap?' · 時段重疊，已並排顯示':''),{locate:t.id,landed:true})
})
window.addEventListener('blur',cancelDrag);window.addEventListener('pointercancel',cancelDrag)
app.addEventListener('lostpointercapture',e=>{if(drag?.pointer===e.pointerId)cancelDrag()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag()})
function hourAt(track,x){
 const rect=track.getBoundingClientRect()
 return Math.max(8,Math.min(21,Math.floor(8+(x-rect.left)*14/rect.width)))
}
let aim=null,pointerPosition=null
function refreshAim(){
 if(!pointerPosition)return
 const {x,y}=pointerPosition
 aimAt(document.elementFromPoint(x,y),x)
}
function leaveSchedule(){
 pointerPosition=null
 clearAim()
}
function clearAim(){
 if(!aim)return
 aim.row.classList.remove('aim-row')
 aim.label.classList.remove('aim-time')
 aim.cell.classList.remove('aim-cell')
 aim.sheet.style.removeProperty('--aim-left')
 aim.sheet.classList.remove('aim-day')
 aim.preview?.remove()
 aim=null
}
function aimAt(target,x){
 const cell=target?.closest('.track,.wc')
 if(!cell||drag||viewMotion||section||dlg.open||$('finder').open)return clearAim()
 const daily=cell.classList.contains('track')
 const index=daily?hourAt(cell,x)-8:[...cell.parentNode.children].indexOf(cell)
 const blank=!target.closest('.tile')
 if(aim?.cell===cell&&aim.index===index&&aim.blank===blank)return
 clearAim()
 const row=cell.closest('.r'),sheet=row.closest('.sheet')
 const label=sheet.querySelectorAll(daily?'.hour':'.wd')[index]
 row.classList.add('aim-row')
 label.classList.add('aim-time')
 aim={row,sheet,cell,label,index,blank}
 if(!daily){
  if(blank)cell.classList.add('aim-cell')
  return
 }
 sheet.classList.add('aim-day')
 sheet.style.setProperty('--aim-left',index*100/14+'%')
 if(!blank)return
 const preview=document.createElement('span')
 preview.className='slot-preview'
 preview.setAttribute('aria-hidden','true')
 preview.innerHTML=ic('plus')+'<b>'+at(index+8)+'</b>'
 cell.append(preview)
 aim.preview=preview
}
app.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||e.buttons)return leaveSchedule()
 pointerPosition={x:e.clientX,y:e.clientY}
 aimAt(e.target,e.clientX)
})
app.addEventListener('pointerleave',leaveSchedule)
app.addEventListener('pointerdown',leaveSchedule,true)
window.addEventListener('blur',leaveSchedule)
window.addEventListener('resize',refreshAim)
document.addEventListener('scroll',refreshAim,true)
app.addEventListener('click',e=>{
 if(skip||section||e.target.closest('button'))return
 const r=e.target.closest('[data-row]');if(!r)return
 if(span!==1){openDay(+r.dataset.row,+r.dataset.day);return}
 if(!rangeClick)editor(0,+r.dataset.row,hourAt(r,e.clientX))
})

function removeTask(id){
 const t=byId(id),modal=$('work-confirm')
 if(!t||busy)return
 modal.classList.add('deleting')
 $('work-confirm-title').textContent=t.p<0?'刪除這筆待辦？':'刪除這個時段？'
 const where=t.p<0?'待辦 · '+(t.b-t.a)+' 小時':name(t.p)+' · '+md(t.d)+' '+when(t.a,t.b)
 const title=document.createElement('strong')
 title.textContent=t.title
 const detail=document.createElement('span')
 detail.textContent=where
 $('work-confirm-detail').replaceChildren(title,detail,'刪除後可用「復原上一步」取回已儲存的內容。')
 $('work-discard').hidden=true
 $('work-discard').onclick=null
 $('work-save').textContent='確認刪除'
 $('work-save').onclick=()=>{
  if(busy||!modal.open)return
  modal.close()
  save()
  list=list.filter(x=>x.id!==id)
  finish('刪除了「'+t.title+'」')
 }
 modal.showModal()
}
function assignPending(){
 const x={...form,title:$('what').value,note:$('note').value}
 const l=+$('duration').value;x.a=Math.min(22-l,smartStart());x.b=x.a+l;x.p=me;x.d=d
 editor(x.id,me,x.a,false,d,'',x)
}
function linkedIdea(){const id=form.idea;closeBox();go(1);showIdea(id)}
function convertIdea(id,pending){
 const topic=topics.find(x=>x.id===id)
 if(!topic)return
 const t=list.find(x=>x.idea===id)
 if(t){openTask(t.id);return}
 editor(0,pending?-1:me,smartStart(),false,d,topic.title)
 form.idea=id
 $('note').value=[topic.body,topic.link].filter(Boolean).join('\n')
}
