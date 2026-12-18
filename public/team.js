'use strict'
const teamLimit=30
const sampleMembers=[
 ['周以辰','企劃',0],['沈安琪','社群編輯',4],['楊子傑','攝影',1],
 ['葉芷晴','影片剪輯',2],['江奕帆','燈光',1],['高若寧','平面設計',3],
 ['李承恩','收音',1],['徐晴文','文案',0],['蔡明哲','後製',2],
 ['何予彤','造型',3],['卓庭宇','直播導播',1],['許佳蓉','製片',0],
 ['簡亦翔','動畫設計',3],['方心瑜','社群企劃',4],['吳柏毅','場務',1],
 ['梁宇珊','剪輯助理',2],['邱映竹','專案管理',4]
]
if(typeof module!=='undefined')module.exports={teamLimit,sampleMembers,monthSamples}
function monthSamples(data,today,nextId){
 const projects=['冬日街拍','穿搭短片','品牌專訪','門市特輯','新品預告','幕後花絮','年度回顧','棚拍企劃','節慶專題','週末選品','人氣單品']
 const jobs=[
  ['腳本發想','採訪大綱','分鏡討論','腳本定稿'],
  ['試拍','器材清點','現場拍攝','畫面確認'],
  ['素材整理','粗剪','字幕校對','成片輸出'],
  ['視覺提案','版型設計','封面製作','色稿確認'],
  ['發文排程','社群文案','留言回覆','成效整理']
 ]
 const special={
  '收音':['麥克風測試','現場收音','音檔整理'],'燈光':['試燈','燈光配置','補光測試'],
  '造型':['服裝搭配','試裝','配件確認'],'場務':['器材點交','道具準備','場地復原'],
  '直播導播':['導播台測試','切換彩排','直播錄製'],'直播執行':['商品核對','直播彩排','回放整理'],
  '專案管理':['進度確認','排程協調','交件檢查'],'製片':['場地預約','預算核對','通告安排']
 }
 const added=[],counts=data.people.map(()=>0)
 for(let offset=-15;offset<=15;offset++){
  const day=today+offset,weekend=((day%7)+7)%7>=5
  const used=new Set(data.list.filter(t=>t.d===day&&t.p>=0).map(t=>t.p))
  const order=data.people.map((_,i)=>i).filter(i=>!used.has(i)&&!data.people[i][3])
  const rank=i=>counts[i]*100+(i*7+offset*11+500)%25
  order.sort((a,b)=>rank(a)-rank(b))
  const amount=offset===0?9:Math.max(weekend?2:4,(weekend?3:10)+(offset+15)%3-used.size)
  for(const p of order.slice(0,amount)){
   const [,role,k]=data.people[p]
   const actions=special[role]||jobs[k]||jobs[0]
   const n=counts[p]++,project=projects[(p*3+n*5)%projects.length]
   const a=9+(p*3+offset+21)%8,b=a+2+(p+n)%3
   added.push({id:nextId(),sample:true,p,d:day,a,b,k,done:offset<0,
    title:project+' · '+actions[(p+n)%actions.length],note:'',source:''})
  }
 }
 return added
}

