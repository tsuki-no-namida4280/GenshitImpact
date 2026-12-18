'use strict'
const floatingPanels=(()=>{
 const dock=$('drafts'),toast=$('toast')
 const panels=[...document.querySelectorAll('dialog'),dock,toast]
 const offsets=new Map()
 let moving=null
 function reset(panel){
  offsets.delete(panel)
  panel.style.removeProperty('translate')
  panel.removeAttribute('data-moved')
 }
 function place(panel,dx,dy){
  const rect=panel.getBoundingClientRect()
  if(!rect.width||!rect.height)return
  const previous=offsets.get(panel)||{x:0,y:0}
  const clamp=(value,min,max)=>Math.max(min,Math.min(value,max))
  const gap=5
  const x=previous.x+clamp(dx,gap-rect.left,document.documentElement.clientWidth-gap-rect.right)
  const y=previous.y+clamp(dy,gap-rect.top,innerHeight-gap-rect.bottom)
  offsets.set(panel,{x,y})
  panel.style.translate=x+'px '+y+'px'
 }
 function release(panel){
  observer.unobserve(panel)
  reset(panel)
 }
 function restoreBounds(){
  for(const panel of offsets.keys())place(panel,0,0)
 }
 const observer=new ResizeObserver(changes=>{
  for(const {target} of changes)if(offsets.has(target))place(target,0,0)
 })
 function start(e){
  if(moving||e.button!==0||!e.isPrimary||busy||drag)return
  const target=e.target
  const panel=e.currentTarget===dock?target.closest('.draft-card'):e.currentTarget
  if(!panel)return
  if(target.closest('button,input,textarea,select,a,label,video,[contenteditable]'))return
  const r=panel.getBoundingClientRect()
  const edge=Math.min(e.clientX-r.left,r.right-e.clientX,e.clientY-r.top,r.bottom-e.clientY)
  if(edge<0&&(!(panel instanceof HTMLDialogElement)||edge < -7))return
  if(panel!==toast&&!panel.matches('.draft-card')&&edge>7&&!target.closest('.pad>.pair:has(h2),.find-input'))return
  if(panel.scrollHeight>panel.clientHeight&&e.clientX>=r.left+panel.clientLeft+panel.clientWidth&&e.clientX<r.right-panel.clientLeft)return
  e.preventDefault()
  panel.setPointerCapture(e.pointerId)
  moving={panel,id:e.pointerId,x:e.clientX,y:e.clientY}
  if(panel===toast)clearTimeout(timer)
 }
 function move(e){
  if(!moving||moving.id!==e.pointerId)return
  const {panel,x,y}=moving
  if(!panel.hasAttribute('data-moving')&&Math.hypot(e.clientX-x,e.clientY-y)<3)return
  if(panel.matches('.draft-card')&&!panel.hasAttribute('data-moved')){
   const r=panel.getBoundingClientRect()
   panel.parentElement.style.height=panel.offsetHeight+'px'
   panel.style.left=r.left+'px'
   panel.style.top=r.top+'px'
   observer.observe(panel)
  }
  panel.setAttribute('data-moving','')
  panel.setAttribute('data-moved','')
  place(panel,e.clientX-x,e.clientY-y)
  moving.x=e.clientX
  moving.y=e.clientY
 }
 function end(e){
  if(!moving||e.pointerId!=null&&e.pointerId!==moving.id)return
  const {panel,id}=moving
  moving=null
  panel.removeAttribute('data-moving')
  if(panel.hasPointerCapture(id))panel.releasePointerCapture(id)
  if(panel===toast)expireToast()
 }
 for(const panel of panels){
  observer.observe(panel)
  panel.addEventListener('pointerdown',start)
  panel.addEventListener('lostpointercapture',end)
  if(panel instanceof HTMLDialogElement){
   panel.addEventListener('beforetoggle',event=>{
    if(event.newState==='open'){
     reset(panel)
     const title=panel.querySelector('.pad>.pair h2,.find-input>.ico')
     if(title)title.setAttribute('title','按住標題列或外框拖移視窗')
    }
   })
  }
 }
 document.addEventListener('pointermove',move)
 document.addEventListener('pointerup',end)
 document.addEventListener('pointercancel',end)
 window.addEventListener('blur',end)
 window.addEventListener('resize',restoreBounds)
 return {reset,release}
})()
