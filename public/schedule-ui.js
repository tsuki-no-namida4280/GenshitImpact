'use strict'
let dense=false,showHours=true,folded=true,focusMode=false,backView=null,rangeClick=false
const prefs={density:'標準',notes:true,roles:true,weekends:true,zoom:'全天',from:9,to:18}
const expandedRows=new Set()
let preferenceOwner
function restoreDisplay(){
 if(preferenceOwner===me)return
 preferenceOwner=me
 let saved={}
 try{saved=JSON.parse(localStorage.getItem('schedule-display-'+me)||'{}')}catch{}
 Object.assign(prefs,{density:'標準',notes:true,roles:true,weekends:true,zoom:'全天',from:9,to:18},saved)
 folded=saved.folded??true
 showHours=saved.showHours??true
 dense=prefs.density==='緊湊'
}
function saveDisplay(){
 localStorage.setItem('schedule-display-'+me,JSON.stringify({...prefs,folded,showHours}))
 board()
}
function displaySettings(){
 const options=(values,current)=>values.map(v=>'<option '+(v===current?'selected':'')+'>'+v+'</option>').join('')
 const check=(k,t)=>'<label class="setting"><input type="checkbox" id="pref-'+k+'" '+(prefs[k]?'checked':'')+'>'+t+'</label>'
 pop('顯示設定','<label>排程密度<select id="density">'+options(['舒適','標準','緊湊'],prefs.density)+'</select></label>'+
  '<label>單日時間軸<select id="zoom">'+options(['全天','工作時段','自動適應','自訂'],prefs.zoom)+'</select></label>'+
  '<div id="zoom-pair" class="row"><select aria-label="顯示起點" id="zoom-a">'+options(seq(14,8),prefs.from)+'</select>時 至<select aria-label="顯示終點" id="zoom-b">'+options(seq(14,9),prefs.to)+'</select>時</div>'+
  '<small>放大時可左右捲動查看其他時段。工作時段預設為 09:00–18:00。</small>'+
  check('notes','顯示單日工作備註')+check('roles','顯示成員職稱')+check('weekends','一週和雙週顯示週末')+
  '<small>設定只套用到這台裝置目前的成員身分。</small>'+btn('套用','applyDisplay()','primary'))
 $('zoom').onchange=()=>$('zoom-pair').hidden=$('zoom').value!=='自訂'
 for(const id of ['zoom-a','zoom-b'])$(id).onchange=()=>$('zoom-b').setCustomValidity('')
 $('zoom').onchange()
}
function applyDisplay(){
 const from=+$('zoom-a').value,to=+$('zoom-b').value
 if($('zoom').value==='自訂'&&from>=to){$('zoom-b').setCustomValidity('終點需晚於起點');$('zoom-b').reportValidity();return}
 for(const k of ['notes','roles','weekends'])prefs[k]=$('pref-'+k).checked
 Object.assign(prefs,{density:$('density').value,zoom:$('zoom').value})
 if(from<to)Object.assign(prefs,{from,to})
 dense=prefs.density==='緊湊'
 closeBox();saveDisplay();fitTimeline(true)
}
function fitTimeline(reset=false){
 const grid=app.querySelector('.view-window:not(.sliding) .scroller'),sheet=grid?.querySelector('.sheet')
 if(!sheet||span!==1)return
 const jobs=list.filter(t=>t.d===d&&t.p>=0&&(!mine||t.p===me))
 let a=8,b=22
 if(prefs.zoom==='工作時段'){a=9;b=18}
 if(prefs.zoom==='自訂'){a=prefs.from;b=prefs.to}
 if(prefs.zoom==='自動適應'&&jobs.length){
  a=Math.min(...jobs.map(t=>t.a),18);b=Math.max(...jobs.map(t=>t.b),a+4)
 }
 const key=[d,a,b,grid.clientWidth].join()
 const unchanged=!reset&&sheet.dataset.scale===key
 sheet.dataset.scale=key
 const width=sheet.querySelector('.names').offsetWidth
 sheet.style.width=b-a===14?'':Math.ceil(width+(grid.clientWidth-width)*14/(b-a))+'px'
 if(!unchanged)grid.scrollLeft=(sheet.offsetWidth-width)*(a-8)/14
 const info=app.querySelector('.zoom-info')
 if(info)info.textContent=jobs.some(t=>t.a<a||t.b>b)?'↔ 其他時段有工作':prefs.zoom
}
const panel=document.createElement('aside'),menu=document.createElement('div'),peek=document.createElement('div')
panel.id='inspector';menu.id='quick';peek.id='peek'
for(const el of [panel,menu,peek]){el.hidden=true;document.body.append(el)}
const monthDays=(date=d)=>{
 const x=dt(date),y=x.getFullYear(),m=x.getMonth()
 return seq(new Date(y,m+1,0).getDate(),dayNum(new Date(y,m,1)))
}
function shiftPeriod(dir){
 if(span!==31)return change(d+span*dir,span)
 const x=dt(d);x.setDate(1);x.setMonth(x.getMonth()+dir);change(dayNum(x),span)
}
function stats(jobs){
 const hours=new Set()
 let overlap=false
 for(const t of jobs)for(let i=t.a;i<t.b;i++){if(hours.has(i))overlap=true;hours.add(i)}
 return {h:hours.size,overlap,hot:jobs.some(t=>t.hot),hours}
}
function overview(ps,days,n){
 const month=n===31
 const dayHead=days.map(day=>{
  const groups=ps.map(p=>get(p,day)).filter(group=>group.length)
  const total=groups.reduce((sum,jobs)=>sum+stats(jobs).h,0)
  const title=md(day)+' · '+groups.length+' 人 · '+total+' 小時 · '+groups.flat().filter(t=>t.hot).length+' 項急件'
  return btn(dt(day).getDate()+'<small>'+week(day).slice(-1)+'</small>','change('+day+',1)','wd '+(day===localDay()?'today ':'' )+([0,6].includes(dt(day).getDay())?'weekend':''),title)
 }).join('')
 const rows=ps.map(p=>{
  const cells=days.map(day=>{
   const jobs=get(p,day),{h,overlap,hot}=stats(jobs)
   const level=h>8?5:Math.ceil(h/2)
   const label=name(p)+' '+md(day)+' · '+(h?h+' 小時':'未排程')+(overlap?' · 重疊':'')
   return '<button class="heat l'+level+(day===localDay()?' today':'')+'" data-row="'+p+'" data-day="'+day+'" aria-label="'+esc(label)+'" onclick="inspectDay('+p+','+day+')"><span>'+(h?h+(month?'':'h'):'·')+(hot?'<i>⚡</i>':'')+(overlap?'<i>!</i>':'')+'</span>'+(month?'':'<u style="--fill:'+Math.min(100,h*100/8)+'%"></u>')+'</button>'
  }).join('')
  return '<div class="r"><div class="names">'+face(p)+'<b>'+esc(name(p))+'</b>'+btn('•••','rowActions('+p+')','row-actions',name(p)+'的排程操作')+'</div><div class="weekrow">'+cells+'</div></div>'
 }).join('')
 return '<div class="scroller"><div class="sheet overview '+(month?'month':'fort')+'" style="--span:'+days.length+'"><div class="r sheethead"><div class="names">'+btn(ic('search')+'內容組 '+ps.length+' 人','findTeammate()','row-launch','定位成員')+'</div><div class="wkhead">'+dayHead+'</div></div><div class="tracks">'+rows+'</div></div></div>'
}
function toggleRows(){
 dense=!dense;prefs.density=dense?'緊湊':'標準';saveDisplay()
}
function toggleWeekRow(p){
 if(expandedRows.has(p))expandedRows.delete(p);else expandedRows.add(p)
 board()
}
function labBar(){
 const count=list.filter(t=>t.p<0).length
 return '<div class="lab-bar">'+btn(ic('tray')+'待辦工作 <b>'+count+'</b> '+(folded?'▸':'▾'),'folded=!folded;saveDisplay()','tray-toggle')+
 (span===1&&backView?btn('‹ 返回'+labels[ranges.indexOf(backView.span)],'returnOverview()','flat blue'):'')+
 (span===14?btn(showHours?'顯示工作名稱':'顯示工時摘要','showHours=!showHours;saveDisplay()','soft'):'')+
 (span===1&&prefs.zoom!=='全天'?btn(prefs.zoom,'displaySettings()','zoom-info soft'):'')+
 (!prefs.weekends&&[7,14].includes(span)?btn('週末已收合','prefs.weekends=true;saveDisplay()','soft'):'')+
 (span===31||span===14&&showHours?'<div class="key">佔用時數　少 <i></i> 多　<span>！重疊</span></div>':'')+
 '<div class="grow"></div>'+btn('顯示設定','displaySettings()','flat')+btn(dense?'標準列高':'緊湊列高','toggleRows()','flat')+btn(focusMode?'離開專注':'專注模式','focusMode=!focusMode;board()','flat')+'</div>'
}
function openDay(p,day){
 if(span!==1){
  const grid=app.querySelector('.scroller')
  backView={span,d,p,top:grid.scrollTop,left:grid.scrollLeft}
 }
 person=p;tab='day';change(day,1);jumpToMember(p)
}
function returnOverview(){
 const prev=backView;backView=null;change(prev.d,prev.span)
 const g=app.querySelector('.scroller');g.scrollTop=prev.top;g.scrollLeft=prev.left
}
let person=null,tab='day',dock='',pinned=false,lockDay=null
function inspectDay(p,day){
 const grid=app.querySelector('.scroller')
 const keep=daysOf(span).includes(day)&&span!==1
 const {scrollLeft,scrollTop}=grid
 pinned=false;person=p;tab='day';d=day;panel.hidden=false;paint()
 if(keep){
  const next=app.querySelector('.scroller')
  next.scrollLeft=scrollLeft;next.scrollTop=scrollTop
 }
}
function showPerson(p){
 person=p;tab='day';panel.hidden=false;syncPanel()
}
function dismissPanel(){panel.hidden=true;dock='';pinned=false;syncPanel()}
function setDock(side){
 dock=side;panel.style.left='';panel.style.top='';syncPanel()
 if(side)requestAnimationFrame(()=>requestAnimationFrame(()=>{
  const cell=app.querySelector('.heat[data-row="'+person+'"][data-day="'+d+'"]')
  if(cell)exposeTile(cell.closest('.scroller'),cell)
 }))
}
function syncPanel(){
 restoreDisplay()
 document.body.classList.toggle('no-weekends',!prefs.weekends)
 document.body.classList.toggle('no-notes',!prefs.notes)
 document.body.classList.toggle('no-roles',!prefs.roles)
 requestAnimationFrame(()=>fitTimeline())
 document.body.classList.toggle('compact',dense)
 document.body.classList.toggle('folded',folded)
 document.body.classList.toggle('focused',!section&&focusMode)
 if(section)panel.hidden=true
 const side=panel.hidden?'':dock
 document.body.dataset.dock=side
 panel.dataset.side=side
 if(panel.hidden||!people[person])return
 const p=person,day=pinned?lockDay:d,jobs=get(p,day),{h,hours,overlap}=stats(jobs)
 let gaps=''
 for(let i=8;i<22;){
  if(hours.has(i)){i++;continue}
  let j=i+1;while(j<22&&!hours.has(j))j++
  gaps+=btn(when(i,j),'newAt('+p+','+day+','+i+','+Math.min(j,i+2)+')','gap-btn')
  i=j
 }
 const stat='<div class="metrics"><div><b>'+h+'</b> 小時</div><div><b>'+jobs.length+'</b> 項工作</div><div><b>'+jobs.filter(t=>t.hot).length+'</b> 急件</div></div>'
 const cards=jobs.map(t=>btn('<em>'+when(t.a,t.b)+'</em><b>'+esc(t.title)+'</b>'+(t.hot?'⚡':t.done?'✓':''),'openTask('+t.id+')','job-link')).join('')
 const content=tab==='day'?stat+(overlap?'<small class="alertbtn">有重疊時段，已合併計算工時</small>':'')+'<h4>工作安排</h4>'+(cards||'<small>這天還沒有安排工作</small>')+'<h4>未排程時段</h4>'+(gaps||'無'):
 tab==='week'?seq(7,Math.floor(day/7)*7).map(v=>{const tasks=get(p,v),hours=stats(tasks).h;return btn(md(v)+' '+week(v)+'<u style="--fill:'+Math.min(100,hours*12.5)+'%"></u>'+hours+'h','pinned=false;inspectDay('+p+','+v+')','week-link')}).join(''):
 '<h4>所屬團隊</h4>內容組<h4>職稱</h4>'+esc(people[p][1])+'<h4>本月排程</h4>'+monthDays(day).reduce((v,x)=>v+stats(get(p,x)).h,0)+' 小時'
 panel.innerHTML='<div class="handle">'+ic('dot')+' 成員資訊<div class="grow"></div>'+btn(pinned?'取消固定':'固定','pinned=!pinned;lockDay=d;syncPanel()','flat')+btn(dock?'浮動':'靠右',"setDock(\'"+(dock?'':'right')+"\')",'flat')+btn(ic('x'),'dismissPanel()','sq','關閉資訊')+'</div>'+
 '<div class="profile">'+face(p)+'<div><h3>'+esc(name(p))+'</h3><small>'+esc(people[p][1])+'</small></div><div class="grow"></div>'+md(day)+' '+week(day)+'</div>'+
 '<div class="segments">'+['當日','本週','基本資料'].map((s,i)=>{const k=['day','week','bio'][i];return btn(s,"tab=\'"+k+"\';syncPanel()",tab===k?'active':'')}).join('')+'</div><div class="details">'+content+'</div><div class="actions">'+btn(ic('calendar')+'單日','openDay('+p+','+day+')')+btn('＋ 工作','newAt('+p+','+day+',9)')+btn('⚡ 急件','newAt('+p+','+day+',9,11,true)','danger')+'</div>'
}
function newAt(p,day,a,b=Math.min(22,a+2),rush=false){
 editor(0,p,a,rush,day);$('end').value=b;preview()
}
function workModes(){
 const modes=document.createElement('div')
 modes.className='segments'
 modes.innerHTML=btn('普通工作','switchKind(false)',form.rush?'':'active')+btn('⚡ 緊急工作','switchKind(true)',form.rush?'active rush':'')
 $('what').before(modes)
}
function switchKind(rush){
 if(rush===form.rush)return
 const previous=form.previousChecks
 const checks=[...dlg.querySelectorAll('[name=interrupted]')].map(box=>[box.value,box.checked])
 const f=workDraft();f.title=$('what').value;f.note=$('note').value
 if(f.p===null){
  if($('owner-list').hidden)$('owner-toggle').click()
  $('owner-list').querySelector('input').placeholder='請先選擇普通工作的負責人'
  return
 }
 f.hot=rush
 editor(0,f.p,f.a,rush,f.d,'',null,f)
 if(!rush)form.previousChecks=checks
 if(rush)for(const box of dlg.querySelectorAll('[name=interrupted]'))box.checked=previous?.find(([id])=>id===box.value)?.[1]??true
 $('what').dispatchEvent(new Event('input',{bubbles:true}))
}
new ResizeObserver(()=>{
 const v=app.querySelector('.view-window')
 if(v)fitTimeline()
 if(v)document.body.style.setProperty('--space',Math.max(180,innerHeight-v.getBoundingClientRect().top-12)+'px')
}).observe(app)

let moving=null,stretch=null,hoverTimer
function position(el,x,y){
 el.style.left=Math.max(4,Math.min(x,innerWidth-el.offsetWidth-5))+'px'
 el.style.top=Math.max(4,Math.min(y,innerHeight-el.offsetHeight-5))+'px'
}
panel.onpointerdown=e=>{
 if(e.button||!e.target.closest('.handle')||e.target.closest('button'))return
 e.preventDefault()
 const r=panel.getBoundingClientRect()
 moving={x:e.clientX-r.left,y:e.clientY-r.top}
 panel.setPointerCapture(e.pointerId)
}
panel.onpointermove=e=>{
 if(!moving)return
 dock='';panel.dataset.side='';document.body.dataset.dock=''
 position(panel,e.clientX-moving.x,e.clientY-moving.y)
 panel.dataset.snap=e.clientX<45?'left':e.clientX>innerWidth-45?'right':''
}
panel.onlostpointercapture=()=>{
 if(!moving)return
 moving=null
 if(panel.dataset.snap)setDock(panel.dataset.snap)
 panel.dataset.snap=''
}
window.addEventListener('resize',()=>{
 if(!dock&&!panel.hidden)position(panel,panel.offsetLeft,panel.offsetTop)
 menu.hidden=peek.hidden=true
})
app.addEventListener('click',e=>{
 const names=e.target.closest('.tracks .names')
 if(!names||e.target.closest('button'))return
 const p=+names.parentNode.querySelector('[data-row]').dataset.row
 if(pinned&&person!==p){jumpToMember(p);return}
 showPerson(p)
})
function hidePeek(){clearTimeout(hoverTimer);peek.hidden=true}
app.addEventListener('pointerover',e=>{
 const el=e.target.closest('.tracks .names,.heat')
 if(!el||el.contains(e.relatedTarget)||e.buttons||e.target.closest('button.row-actions'))return
 hidePeek()
 hoverTimer=setTimeout(()=>{
  if(!el.matches(':hover')||drag||stretch||dlg.open||!menu.hidden)return
  const cell=el.closest('[data-row]')||el.parentNode.querySelector('[data-row]')
  const p=+cell.dataset.row,day=el.matches('.heat')?+cell.dataset.day:d
  const jobs=get(p,day)
  peek.innerHTML='<b>'+esc(name(p))+' · '+md(day)+'</b><small>'+esc(people[p][1])+'　'+jobs.length+' 項 · '+stats(jobs).h+' 小時</small>'+jobs.map(t=>'<div>'+when(t.a,t.b)+'　'+esc(t.title)+'</div>').join('')
  peek.hidden=false
  position(peek,e.clientX+20,e.clientY+16)
 },430)
})
app.addEventListener('pointerout',e=>{const el=e.target.closest('.names,.heat');if(el&&!el.contains(e.relatedTarget))hidePeek()})
document.addEventListener('scroll',()=>{hidePeek();menu.hidden=true},true)
document.addEventListener('pointerdown',e=>{hidePeek();if(!menu.contains(e.target))menu.hidden=true},true)
app.addEventListener('contextmenu',e=>{
 const r=e.target.closest('[data-row]')
 if(!r||drag||stretch)return
 e.preventDefault()
 const p=+r.dataset.row,day=+r.dataset.day,id=e.target.closest('.tile')?.dataset.id
 const a=span===1?hourAt(r,e.clientX):id?byId(+id).a:9
 const args=[p,day,a,Math.min(a+2,22)].join(',')
 menu.innerHTML='<small>'+esc(name(p))+' · '+md(day)+'　'+at(a)+'</small>'+
 btn('＋ 新增普通工作','newAt('+args+')','flat')+btn('⚡ 插入急件','newAt('+args+',true)','flat alertbtn')+
 (id?btn('編輯原工作','openTask('+id+')','flat'):'')+btn('查看當日排程','openDay('+p+','+day+')','flat')
 menu.hidden=false;position(menu,e.clientX,e.clientY)
})
menu.onclick=()=>menu.hidden=true
app.addEventListener('pointerdown',e=>{
 const r=e.target.closest('.track')
 if(!r||e.button||e.target.closest('.tile')||drag||viewMotion)return
 stretch={r,start:hourAt(r,e.clientX),x:e.clientX,id:e.pointerId}
})
document.addEventListener('pointermove',e=>{
 const g=stretch
 if(!g||g.id!==e.pointerId)return
 if(!g.block){
  if(Math.abs(g.x-e.clientX)<6)return
  g.r.setPointerCapture(g.id)
  g.block=document.createElement('div');g.block.className='range-block';g.r.append(g.block)
 }
 const h=hourAt(g.r,e.clientX)
 g.a=Math.min(g.start,h);g.b=Math.max(g.start,h)+1
 const overlap=get(+g.r.dataset.row,d).some(t=>t.a<g.b&&t.b>g.a)
 Object.assign(g.block.style,{left:unit(g.a)+'%',width:(g.b-g.a)*100/14+'%'})
 g.block.textContent=when(g.a,g.b)+' · '+(g.b-g.a)+' 小時'+(overlap?' · 重疊':'')
})
function releaseRange(){
 stretch?.block?.remove();stretch=null
}
document.addEventListener('pointerup',e=>{
 const g=stretch
 if(!g||e.pointerId!==g.id)return
 releaseRange()
 if(!g.block)return
 rangeClick=true;setTimeout(()=>rangeClick=false,0)
 newAt(+g.r.dataset.row,d,g.a,g.b)
})
window.addEventListener('pointercancel',releaseRange)
window.addEventListener('blur',releaseRange)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(stretch){rangeClick=true;releaseRange();document.addEventListener('pointerup',()=>setTimeout(()=>rangeClick=false,0),{once:true})}
  menu.hidden=true;hidePeek()
 }
})

