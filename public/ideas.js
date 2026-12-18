(() => {
  'use strict'
  const categories = ['穿搭', '剪輯', '企劃', '設計', '社群', '拍攝']
  const tabs = ['全部', '火花', '熱點', '已轉工作', '已封存']
  let tab = '全部', category = '', query = '', busy = false, sort = '最新'

  function seedTopics() {
    const items = [
      ['同一件外套，不同身高怎麼穿？', 6, true, '留言區最多人問衣長。找三位同事穿同一款外套，用分割畫面比較袖長和比例。', [0,1,3,4,5,7], [[1,'開頭就標上身高和平常穿的尺寸。'],[4,'攝影棚就能拍，一個下午夠用。'],[3,'我可以剪成三格，讓觀眾一起比較。']]],
      ['把片頭和字幕做成共用套件', 2, false, '先收三種最常用的字卡和片尾，讓接手剪輯的同事也能快速套用。', [1,3,4,5], [[3,'我有兩套字卡可以先上傳。']]],
      ['60 秒職場微短劇', 0, false, '第一集想拍「只改一個字」。用倒數計時，跟著剪輯師在交件前來回修改。', [2,4,7], [[7,'最後三秒可以接客戶的語音，留個懸念。']]],
      ['同一張照片，兩種封面', 5, false, '大標留白和滿版照片，哪一種在手機上比較好讀？用下一支短片測試。', [0,1,2,6,7], [[6,'限時動態可以先開投票。']]],
      ['直播投票決定下一套造型', 7, true, '把觀眾最想看的兩件單品放上畫面，下一段直接示範票數高的那件。', [2,3,5,6], []],
      ['外拍多留 30 秒給幕後', 4, false, '保留收音、架燈和等光的片段，剪成一支從清晨到日落的幕後花絮。', [0,2,3,5,7], [[5,'可以對照最後的成片，做成前後兩格。']]]
    ]
    return items.map(([title,who,hot,body,votes,comments],art) => ({
      id:'spark'+art, title, who, category:categories[art], hot, body, votes, art, archived:false,
      comments:comments.map(([p,text])=>({p,text})), link:'', asset:null
    }))
  }

  const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const dot = (x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
  const words = (x,y,s,text,c='white')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${s}" font-family="Arial,sans-serif" font-weight="800">${text}</text>`
  const jacket = (x,y,z,c,c2,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${z})">
    <path fill="${c2}" d="M-56 32l-18 -2 -2 18 17 3zM56 32l18 -2 2 18 -17 3zM-40 50h80v12h-80z"/>
    <path fill="${c}" d="M-40 -53 Q-59 -48 -61 -27L-78 37Q-76 44 -52 43L-40 1V55Q0 60 40 55V1L52 43Q76 44 78 37L61 -27Q59 -48 40 -53L19 -62H-19Z"/>
    <path d="M-43 -49Q-38 -40 -40 3M43 -49Q38 -40 40 3M-51 5l-18 -5M-48 -16l-16 -5M-54 24l-21 -5M51 5l18 -5M48 -16l16 -5M54 24l21 -5${repeat(4,i=>'M-40 '+(-29+i*22)+'q40 6 80 0')}" stroke="${c2}" fill="none" stroke-width="2.5"/>
    <path d="M-26 -67Q0 -75 26 -67L27 -55Q0 -43 -27 -55Z" fill="${c2}"/><path d="M-25 -66Q0 -60 25 -66L22 -58Q0 -54 -22 -58" fill="#202731"/>
    <path d="M0 -52V57 M-30 34l10 -15 M30 34l-10 -15" stroke="${c2}" stroke-width="4"/><rect x="14" y="-41" width="15" height="7" rx="1" fill="white"/></g>`
  const covers = [
    dot(309,203,175,'#bcd1ff')+jacket(130,126,.84,'#fcf4da','#dfd5b9',-9)+jacket(300,112,1.17,'#254796','#142d70',0)+jacket(477,117,.99,'#ff995f','#d96e43',8),
    `<g transform="translate(224 7) rotate(-9)">
    ${['#90b2ff','#b894f6','#ddf887','#7183fc'].map((c,i)=>`<g transform="translate(${[0,43,25,8][i]} ${40+40*i})">
      <rect width="362" height="35" rx="5" fill="${c}"/>${repeat(50,j=>`<rect x="${7+j*7}" width="4" y="${16-Math.round(Math.abs(Math.sin(j*5+i)*12))}" height="${3+Math.round(Math.abs(Math.sin(j*5+i)*24))}" fill="#101334" opacity=".53"/>`)}</g>`).join('')}
    <path d="M121 22V240" stroke="#ff5b69" stroke-width="3"/><path d="M112 18h18v15l-9 8-9-8z" fill="#ff5b69"/></g>
    <rect x="56" y="49" width="175" height="129" rx="9" stroke="white" fill="#222647"/>
    ${words(71,151,110,'Aa','#f6f3ff')}`,
    `<path d="M159 0h142L125 210H-17zM513 0h225L500 210H335z" fill="#ffad47"/>
    <g transform="translate(390 108) rotate(-12)"><path d="M-16 -109h32v27h-32zM62 -83l16-13 19 22-15 13" fill="#633a35"/>
    ${dot(7,13,95,'#b74829')}${dot(0,0,95,'#f65c32')}${dot(0,0,79,'#fff9de')}
    ${repeat(60,i=>`<path d="M0 -74v${i%5?4:11}" transform="rotate(${i*6})" stroke="#433131" stroke-width="${i%5?1.3:3.5}"/>`)}
    <path d="M0 -62V0L36 20" stroke="#f34b2d" fill="none" stroke-width="7" stroke-linecap="round"/>${dot(0,0,8,'#342535')}</g>
    ${words(64,147,129,'60','#332538')}${words(220,146,78,'s','#332538')}${words(76,173,14,'ONE-MINUTE STORIES','#332538')}`,
    `<path d="M0 190L241 0h362v210H0z" fill="#e9b3b3"/>
    ${[0,1].map(i=>`<g transform="translate(${i?300:125} ${i?-13:8}) rotate(${i?10:-10} 78 115)">
      <rect width="183" height="242" y="5" x="8" fill="#a86e78" opacity=".36"/><rect width="183" height="242" fill="${i?'#173f38':'#fff4d8'}"/>
      <g transform="translate(12 60)"><path d="M12 152Q-2 24 98 8Q152 94 12 152M54 146Q85 16 156 45Q164 114 54 146" fill="${i?'#9db596':'#3e785b'}"/>
      <path d="M17 149Q60 83 88 33M34 152L142 53" stroke="#fff4d8" stroke-width="1.6" fill="none"/></g>
      ${words(12,52,40,'Edition',i?'#fff4d8':'#173f38')}
      ${words(12,72,9,'EVERYDAY    /    NO. 0'+(i+1),i?'#fff4d8':'#173f38')}</g>`).join('')}`,
    `<path d="M0 110Q127 -18 303 111T600 85V210H0Z" fill="#9479ee"/>${dot(300,106,66,'#302a64')}${words(256,125,55,'VS','#f9f6ff')}
    <g transform="translate(140 99) rotate(-13)"><path d="M-29 -52l-27 8-31 49 35 19 13-24v73h78V0l14 23 34-18-32-49-26-8z" fill="#f4fa67"/>
    <path d="M-26 -53q26 45 52 0" fill="#e1e263" stroke="#b3b742" stroke-width="6"/><path d="M-39 56h78" stroke="#b3b742" stroke-width="4"/></g>
    ${jacket(462,104,1.03,'#fff8f2','#d7c7bd',12)}${words(280,42,12,'LIVE','#302a64')}`,
    dot(420,86,54,'#fffad3')+`<path fill="#829e90" d="M0 164L94 92 136 104 261 36 292 68 321 82 361 126 518 79 600 138V210H0Z"/>
    <path fill="#43776f" d="M0 117L103 78 211 147 312 98 428 146 600 55V210H0Z"/>
    <path fill="#225047" d="M0 147Q103 105 238 178L600 124V210H0Z"/>
    <path fill="#79bcb1" d="M0 188Q177 217 302 178Q430 141 600 158V210H0Z"/>
    <path stroke="white" stroke-width="2" fill="none" d="M126 48V23h30M444 23h30v25M126 162v24h30M444 186h30v-24M281 105h38m-19 -19v38"/>
    ${dot(423,36,5,'#ff5337')}${words(432,40,12,'REC')}`
  ]
  const colors = ['#91acfd','#191d37','#ffc66d','#efc4c2','#cab9ff','#b3ddf1']
  function banner(t, full=false) {
    const i = Number.isInteger(t.art) && covers[t.art] ? t.art : 0
    let frame = `<svg viewBox="0 0 600 210" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="600" height="210" fill="${colors[i]}"/>${covers[i]}</svg>`
    if(/^\/api\/files\/[a-f0-9]{64}\.(?:png|jpg|gif|webp|avif|webm|mp4|mov)$/.test(t.asset?.url)){
      const url=esc(t.asset.url)
      frame = t.asset.video ? `<video src="${url}" preload="metadata" ${full?'controls':'muted'}></video>` : `<img src="${url}" alt="提案圖片">`
    }
    return `<div class="cover">${frame}${full?'':`<span class="badge ${t.hot?'fire':''}">${ic(t.hot?'fire':'spark')}${t.hot?'熱點':'火花'} · ${esc(t.category)}</span>`}</div>`
  }
  const linked = t => list.find(job=>job.idea===t.id)
  const act = (action,label,cls='',tip='') => `<button type="button" data-spark="${action}" class="${cls}" ${tip?'aria-label="'+esc(tip)+'" title="'+esc(tip)+'"':''}>${label}</button>`
  const vote = t => act('vote',ic('heart')+t.votes.length,'flat '+(t.votes.includes(me)?'liked':''),t.votes.includes(me)?'收回投票':'投票')
  const select = (id,items,value,tip) => `<select id="${id}" aria-label="${tip}">${items.map(k=>`<option ${k===value?'selected':''}>${esc(k)}</option>`).join('')}</select>`
  function card(t) {
    return `<article class="idea" data-topic="${esc(t.id)}">
      ${banner(t)}
      <div class="body"><h2><button class="spark-open" data-spark="read">${esc(t.title)}</button></h2>
        <p>${esc(t.body)}</p>
        <div class="pair"><div class="row">${face(t.who)}${esc(name(t.who))}</div>
        <div class="row">${vote(t)}${act('read',ic('chat')+t.comments.length,'flat','留言討論')}${linked(t)?act('task','查看工作','flat blue go'):act('read','打開'+ic('arrow'),'flat blue go')}</div></div>
      </div></article>`
  }
  function refresh() {
    const cards=topics.filter(t=>{
      if(!!t.archived !== (tab==='已封存')) return false
      if(tab==='火花'&&t.hot || tab==='熱點'&&!t.hot || tab==='已轉工作'&&!linked(t))return false
      if(category && t.category!==category)return false
      return [t.title,t.body,t.category,name(t.who),...t.comments.map(c=>c.text)].join(' ').toLowerCase().includes(query.trim().toLowerCase())
    })
    if(sort==='票數最多')cards.sort((a,b)=>b.votes.length-a.votes.length)
    $('spark-grid').innerHTML=cards.map(card).join('') || '<div class="spark-empty">'+ic('spark')+'<h3>這裡還沒有點子</h3>'+act('reset','顯示全部','flat blue')+'</div>'
  }
  function wall() {
    const focus=document.activeElement?.id==='spark-search'
    const cursor=focus && document.activeElement.selectionStart
    app.innerHTML=`<section class="ideas">
      <div class="ideaTop pair"><h1>火花與熱點</h1><div class="row">
      <label class="search row">${ic('search')}<input type="search" id="spark-search" value="${esc(query)}" placeholder="搜尋點子、留言或成員"></label>
      ${act('write',ic('plus')+'分享點子','primary')}</div></div>
      <div class="filters">${tabs.map(k=>act('filter',k,tab===k?'on':'')).join('')}<div class="grow"></div>
      ${select('spark-cat',['全部分類',...categories],category||'全部分類','分類')}${select('spark-sort',['最新','票數最多'],sort,'排序')}</div>
      <div class="gallery" id="spark-grid"></div></section>`
    $('spark-search').oninput=e=>{query=e.target.value;refresh()}
    $('spark-cat').onchange=e=>{category=e.target.selectedIndex?e.target.value:'';refresh()}
    $('spark-sort').onchange=e=>{sort=e.target.value;refresh()}
    if(focus){$('spark-search').focus();$('spark-search').setSelectionRange(cursor,cursor)}
    refresh()
  }
  function safeLink(raw){
    try{
      const url=new URL(raw)
      return ['https:','http:'].includes(url.protocol) ? url.href : ''
    }catch{return ''}
  }
  function showIdea(id){
    const t=topics.find(x=>x.id===id)
    if(!t){say('找不到這則點子');return}
    const url=safeLink(t.link)
    pop(esc(t.title),`<div class="spark-read" data-topic="${esc(id)}">
      ${banner(t,true)}
      <div class="pair"><div class="row">${face(t.who)}<b>${esc(name(t.who))}</b><small>${t.hot?'熱點':'火花'} · ${esc(t.category)}</small></div>
      <div class="row">${vote(t)}${act('archive',t.archived?'取消封存':'封存','flat')}</div></div>
      <p>${esc(t.body)}</p>
      ${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="blue">參考來源 · ${esc(new URL(url).hostname)} ↗</a>`:''}
      <div class="spark-actions">${linked(t)?act('task','查看工作'+ic('arrow'),'soft'):act('pending',ic('tray')+'加入待辦','')+act('schedule',ic('calendar')+'排入日程','primary')}</div>
      <h3>討論　${t.comments.length}</h3>
      <div class="comments">${t.comments.map(c=>`<div class="row">${face(c.p)}<span><b>${esc(name(c.p))}</b>${esc(c.text)}</span></div>`).join('')}</div>
      <div class="row"><input id="spark-reply" maxlength="1000" placeholder="補充想法…">${act('reply','送出','primary')}</div>
      </div>`,true)
    $('spark-reply').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)dlg.querySelector('[data-spark="reply"]').click()}
    if(typeof editing==='function')editing('討論 · '+t.title.slice(0,36))
  }
  function compose(){
    pop('分享點子',`<form id="spark-post" class="cols">
      <input id="spark-title" aria-label="點子標題" placeholder="想分享什麼？" class="title" required maxlength="90">
      <div class="row">${select('spark-type',['火花','熱點'],'火花','類型')}${select('spark-kind',categories,category||'企劃','分類')}</div>
      <textarea id="spark-body" aria-label="內容" rows="4" maxlength="4000" placeholder="寫下你的想法…"></textarea>
      <input id="spark-link" aria-label="來源網址" type="url" placeholder="貼上參考連結（選填）" maxlength="2000">
      <label><span class="label">圖片或影片 · 25 MB 以內</span><input type="file" id="spark-file" accept="image/jpeg,image/png,image/gif,image/webp,image/avif,video/mp4,video/webm,video/quicktime"></label>
      <small class="alertbtn" id="spark-error" role="alert"></small>
      <div class="row under">${act('cancel','取消')}<button id="spark-publish" class="primary" type="submit">發布</button></div>
      </form>`,true)
    $('spark-post').onsubmit=publish
    $('spark-title').focus()
    if(typeof editing==='function')editing('新增點子')
  }
  async function publish(e){
    e.preventDefault()
    if(busy)return
    const form=e.target, file=$('spark-file').files[0], title=$('spark-title').value.trim()
    const field=$('spark-link').value.trim(),link=safeLink(field),err=$('spark-error'),submit=$('spark-publish')
    if(!title){err.textContent='請填寫點子標題';return}
    if(field&&!link){err.textContent='請使用 http 或 https 網址';return}
    if(file&&(!file.size || file.size>25*1024*1024 || !/^((image\/(jpeg|png|gif|webp|avif))|(video\/(mp4|webm|quicktime)))$/.test(file.type))){
      err.textContent='請選擇 25 MB 以內的 JPG、PNG、GIF、WebP、AVIF、MP4、WebM 或 MOV 檔案。';return
    }
    const kind=$('spark-kind').value
    const t={id:'spark'+uid(),title,hot:$('spark-type').value==='熱點',who:me,category:kind,art:categories.indexOf(kind),archived:false,body:$('spark-body').value.trim(),comments:[],votes:[],link,asset:null}
    busy=true;submit.disabled=true;submit.textContent='發布中…'
    try{
      if(file){
        const res=await fetch('/api/files',{method:'POST',headers:{'Content-Type':file.type},body:file})
        const data=await res.json()
        if(!res.ok || !data.url)throw Error(data.error||'上傳失敗')
        t.asset={url:data.url,video:file.type.startsWith('video/')}
      }
      if(!form.isConnected || !dlg.open)return
      save();topics.unshift(t)
      query='';category='';tab='全部';sort='最新'
      await finish('發布了「'+t.title+'」')
    }catch(error){err.textContent=error.message}
    finally{busy=false;submit.disabled=false;submit.textContent='發布'}
  }
  async function interact(e){
    const button=e.target.closest('[data-spark]')
    const article=e.target.closest('[data-topic]')
    if(busy)return
    if(!button){
      if(article?.classList.contains('idea'))showIdea(article.dataset.topic)
      return
    }
    const t=topics.find(x=>x.id===article?.dataset.topic)
    const action=button.dataset.spark
    if(action==='write')return compose()
    if(action==='cancel')return closeBox()
    if(action==='reset'){query='';category='';tab='全部';return wall()}
    if(action==='filter'){tab=button.textContent;return wall()}
    if(!t)return
    if(action==='read')return showIdea(t.id)
    if(action==='task')return openTask(linked(t).id)
    if(action==='schedule'||action==='pending')return convertIdea(t.id,action==='pending')
    const inside=dlg.contains(button), draft=$('spark-reply')?.value||''
    let text=''
    if(action==='reply'){
      if(!draft.trim())return $('spark-reply').focus()
      save(); t.comments.push({p:me,text:draft.trim()});text='留言回覆'
    } else if(action==='vote'){
      save()
      const voted=t.votes.includes(me)
      t.votes=voted?t.votes.filter(p=>p!==me):t.votes.concat(me)
      text=voted?'收回對這則點子的投票':'投票支持'
    } else if(action==='archive'){
      save();t.archived=!t.archived;text=t.archived?'封存':'重新開放'
    } else return
    busy=true
    try{
      if(await finish(text+'「'+t.title+'」')&&inside&&action!=='archive'){
        showIdea(t.id)
        if(action==='vote')$('spark-reply').value=draft
        if(action==='reply')$('spark-reply').focus()
      }
    }finally{busy=false}
  }
  document.addEventListener('click',interact)
  Object.assign(window,{seedTopics,wall,showIdea,composeIdea:compose})
})()
