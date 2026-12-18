
"use strict"
const $=id=>document.getElementById(id),dlg=$('dlg'),app=$('app')
const paths={calendar:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h3m2 0h3M8 17h3',spark:'M10 3l2.4 6.6L19 12l-6.6 2.4L10 21l-2.4-6.6L1 12l6.6-2.4zM19 2v6m-3-3h6M20 17v4m-2-2h4',undo:'M9 4L3 10l6 6M3 10h12a6 6 0 0 1 0 12',bell:'M5 9a7 7 0 0 1 14 0q0 5 2 8H3q2-3 2-8M10 20q2 3 4 0',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',plus:'M12 4v16M4 12h16',bolt:'M14 2L4 14h7l-1 8 10-12h-7z',tray:'M3 12l4-8h10l4 8v7q0 1-1 1H4q-1 0-1-1zM3 12h5l2 3h4l2-3h5',dot:'M9 6h.1M15 6h.1M9 12h.1M15 12h.1M9 18h.1M15 18h.1',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2M12 20v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',dawn:'M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v4m-9 3 2 2m16-2-2 2',moon:'M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11Z',check:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',user:'M8 7a4 4 0 1 1 8 0 4 4 0 0 1-8 0M4 21a8 7 0 0 1 16 0',users:'M5 8a4 4 0 1 0 8 0 4 4 0 0 0-8 0M2 20a7 6 0 0 1 14 0M16 4q7 4 0 8m2 3q4 1 4 5',x:'M6 6l12 12M18 6L6 18',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15.5 15.5L21 21',heart:'M12 21S2 14 2 8.5a5.4 5.4 0 0 1 10-2 5.4 5.4 0 0 1 10 2C22 14 12 21 12 21Z',chat:'M21 11a9 8.5 0 0 1-12 8l-6 2 1.7-5A9 8.5 0 1 1 21 11Z',arrow:'M3 12h18m-7-7 7 7-7 7',fire:'M9 21C0 18 5 10 9 8Q9 12 12 12Q15 8 13 2Q26 13 17 20Q12 23 9 21Z',next:'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M8 15h8m-3-3 3 3-3 3'}
const ic=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='dot'?3.4:1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const btn=(text,fn,c='',name='')=>'<button type="button" class="'+c+'" onclick="'+fn+'" '+(name?'aria-label="'+esc(name)+'" title="'+esc(name)+'"':'')+'>'+text+'</button>'
const tool=(k,fn,name)=>btn(ic(k),fn,'flat sq',name)
const seq=(n,s=0)=>Array.from({length:n},(_,i)=>i+s)
const palette=[['#fff1c9','#75440d','#e3a52d'],['#d9f4e9','#156450','#2ab18a'],['#dfebff','#184b9a','#518bf3'],['#f1e6ff','#7439a3','#ab71e0'],['#e2f4fa','#22667f','#4cabc8'],['#ffe3e0','#ae342a','#ee5d51'],['#fce7f2','#94476e','#da73a3']]
const theme=k=>'--tint:'+palette[k][0]+';--txt:'+palette[k][1]+';--bar:'+palette[k][2]
const people=[['林予安','內容編導',0],['周子晴','內容編導',0],['陳柏翰','影片剪輯',2],['黃思涵','影片剪輯',2],['吳承祐','攝影',1],['張雅筑','平面設計',3],['許家瑜','社群企劃',4],['郭冠廷','直播執行',1]]
const name=p=>people[p]?.[0]||'待辦區',face=p=>'<span class="face" style="'+theme([2,6,3,0,1,6,4,2][p%8])+'">'+esc(name(p)[0])+'</span>'
const pad=h=>String(h).padStart(2,'0'),at=h=>pad(h)+':00',when=(a,b)=>at(a)+'–'+at(b)
const dt=d=>new Date(2026,11,14+d),md=d=>(dt(d).getMonth()+1)+'/'+dt(d).getDate(),week=d=>'週'+'日一二三四五六'[dt(d).getDay()]
const dayNum=x=>Math.round((Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())-Date.UTC(2026,11,14))/86400000)
const localDay=()=>dayNum(new Date())
const dateValue=x=>dt(x).getFullYear()+'-'+pad(dt(x).getMonth()+1)+'-'+pad(dt(x).getDate())
const nextDay=x=>x+((dt(x).getDay()===5)?3:dt(x).getDay()===6?2:1)
const uid=()=>Math.floor(Math.random()*4503599627370400)+64
let me=Number(localStorage.getItem('sf-actor')??2),d=localDay(),span=1,section=0,mine=false,counter=1,list=[],before=null,timer,drag=null,skip=false,topics=[]
function demo(){
function add(p,day,a,b,title,k=people[p]?.[2]??2,done=false,note='',source=''){
 const t={id:counter++,sample:true,p,d:day,a,b,title,k,done,note,source}
 list.push(t);return t
}

const today=[
 [0,9,12,'早春外拍腳本',0,true],[0,13,16,'模特兒與場地確認'],[1,10,15,'週四直播流程稿'],[1,16,18,'門市訪談提綱'],
 [2,9,12,'主片粗剪',2,true],[2,13,18,'羽絨外套主片精修',2,false,'先看第 12 秒的價格字卡，再確認片尾。'],
 [3,9,16,'穿搭教學第一集'],[3,15,18,'開箱短片輸出'],[4,14,20,'樣衣平拍 · 二號棚'],[5,9,12,'封面初稿',3,true],[5,14,17,'羽絨外套封面圖'],[6,10,12,'留言與私訊整理',4,true],[6,13,17,'新品上架文案'],[7,18,22,'直播彩排']]
today.forEach(([p,...r])=>add(p,d,...r))
const sample=[
 ['外拍腳本','場地勘查','場地確認','早春外拍','選片討論','腳本改稿','年節企劃','提案討論','確認分鏡'],
 ['穿搭腳本','直播腳本','週四直播','門市訪談','工廠訪談','大綱討論','紀錄片大綱','定稿','採訪預備'],
 ['主片整理','主片粗剪','主片調色','主片交件','直播切片','字幕調整','外拍粗剪','外拍精剪','輸出'],
 ['開箱字幕','穿搭教學','門市花絮','封面輸出','活動精剪','教學二剪','穿搭教學','音效處理','影片交件'],
 ['商品照','選片','樣衣補拍','早春外拍','人像攝影','外拍調色','棚內拍攝','','門市拍攝'],
 ['橫幅改版','封面排版','封面修訂','型錄排版','樣式提案','型錄排版','封面更新','色稿確認','完稿'],
 ['貼文排程','留言整理','上架文案','直播預告','','社群文案','年節貼文','貼文校對','留言整理'],
 ['商品清單','直播彩排','週四直播','直播回放','器材整理','彩排','場地布置','跨年直播','回放整理']]
sample.forEach((row,p)=>row.forEach((title,j)=>{if(!title)return;const day=d+(j<2?j-2:j-1),h=p===7&&j===2?16:9+(j+p*2)%5;add(p,day,h,h+4+(2*j+p)%3,title,people[p][2],day<d)}))
add(-1,d,9,12,'店員訪談拍攝',1)
add(-1,d,9,11,'退換貨流程圖',3)
add(-1,d,9,14,'品牌年度回顧影片',2)
topics=seedTopics().map(t=>({...t,sample:true}))
}
const byId=id=>list.find(t=>t.id===id)
function say(s,undoable=false){clearTimeout(timer);$('toast').classList.remove('above-drop');$('toast').innerHTML=esc(s)+(undoable?btn('復原','undo()'):'');$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,4300)}
function closeBox(){if(dlg.open)dlg.close();dlg.innerHTML='';editing('')}
let draftChanged=false
dlg.addEventListener('input',()=>{draftChanged=true})
dlg.addEventListener('click',e=>{if(e.target.closest('.swatch'))draftChanged=true})
function dismissDialog(modal){
 if(modal!==dlg){modal.close();return}
 if(!draftChanged){closeBox();return}
 // A backdrop misclick is reversible while the draft and shared version are unchanged.
 const pad=dlg.firstElementChild,prior=working,version=rev,top=dlg.scrollTop
 const field=dlg.querySelector('input:focus,textarea:focus,select:focus')
 dlg.close();editing('')
 say('內容尚未儲存')
 const resume=document.createElement('button')
 resume.type='button';resume.textContent='繼續編輯'
 resume.onclick=()=>{
  if(dlg.firstElementChild!==pad||version!==rev||waiting>rev){say('看板已更新，請重新開啟以查看最新內容。');return}
  $('toast').hidden=true
  dlg.showModal();dlg.scrollTop=top;field?.focus({preventScroll:true});editing(prior)
 }
 $('toast').append(resume)
}
// Both ends must be on the backdrop. Wait for click so it cannot hit the board underneath.
for(const modal of document.querySelectorAll('dialog')){
 let startedOutside=false
 const outside=e=>{
  const r=modal.getBoundingClientRect()
  return e.target===modal&&(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)
 }
 modal.addEventListener('pointerdown',e=>{startedOutside=e.button===0&&outside(e)})
 modal.addEventListener('pointercancel',()=>{startedOutside=false})
 modal.addEventListener('click',e=>{
  const dismiss=startedOutside&&outside(e)
  startedOutside=false
  if(!dismiss||!modal.open||busy||$('spark-publish')?.disabled)return
  e.preventDefault();e.stopPropagation()
  dismissDialog(modal)
 })
}
function pop(title,body,wide=false){
 $('toast').hidden=true
 draftChanged=false
 dlg.className=wide?'reader':''
 dlg.innerHTML='<div class="pad"><div class="pair"><h2>'+title+'</h2>'+tool('x','closeBox()','關閉')+'</div>'+body+'</div>'
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function go(s){section=s;paint();scrollTo(0,0)}
function change(d1,s){d=d1;span=s;paint()}
function header(){
 $('head').innerHTML='<div class="brand"><img src="portrait.png?v=3" width="44" height="44" alt="">GenShit-Impact</div><div class="line"></div><nav>'+btn(ic('calendar')+'團隊排程','go(0)',section===0?'on':'')+btn(ic('spark')+'火花與熱點','go(1)',section?'on':'')+'</nav><div class="grow"></div>'+'<div id="presence" class="row"></div><div class="tools"><div class="line"></div>'+btn(ic('undo')+'復原','undo()','undo-action','復原上一步').replace('<button ',before?'<button ':'<button disabled ')+btn(ic('bell')+'通知','notices()','notice-action '+(unread?'bell':''),'通知與更新')+'</div>'+btn(face(me)+'<span>'+esc(name(me))+' ▾</span>','members()','flat namecard','切換身分或管理成員')
 presenceUI()
}
