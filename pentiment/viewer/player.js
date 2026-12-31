import { VillageRenderer } from '../core/renderer.js'
import { validateScene } from '../core/scene.js'
import { catalog, houseParts } from '../catalog.js'
import { cycleSeconds } from '../core/motion.js'
import { orchard } from '../scenes/remix.js'

const get=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
const view=new VillageRenderer(canvas)
const slider=get('scrub'), panel=get('panel'), play=get('play')
const timeLabel=document.querySelector('output')
const marks=Array.from(document.querySelectorAll('[data-time]'))
const sceneKeys=['ship','manuscript','village','scriptorium','workshop','glossary']
const drafts=new Map()
const villageMarks=[['握爪',0],['松爪',3.18],['起身',5.6],['伸手',8.44]]
const sceneMarks=[['开场',0],['原画',.65],['中段',5.5],['尾声',10.5]]
let chapter,doc,anchors,zoom=1,bones=false,drag=null,time=0,seed=1518
let moveFrame=0,loadVersion=0
function chapterKey(){
  const key=location.hash.slice(1)
  return sceneKeys.includes(key)?key:'village'
}
function chapterScene(key){return key==='village'?village:scenes[key]}
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
let pending=0,origin=0,lastPaint=0,priorPaper=.59
const actionNames={stand:'站立',kneel:'单膝跪地',shake:'握爪',sit:'坐下',idle:'日常',still:'静止',graze:'吃草',
  shine:'闪烁',bless:'赐福',float:'飘浮',reach:'伸手',text:'书写',blow:'吹奏',surge:'涌动',gaze:'仰望',nod:'点头',
  sway:'摇摆',juggle:'杂耍',flourish:'挥杖',twirl:'转动',wave:'挥手',laugh:'大笑',flutter:'飘扬',hide:'掩面',
  play:'演奏',peek:'探头',dangle:'倒悬',flame:'跳动',pray:'祈祷',point:'指向',groom:'梳毛',wag:'摇尾',
  breathe:'呼吸',turn:'转身',flicker:'摇曳',drift:'漂浮',paint:'绘画',write:'抄写',talk:'交谈',burn:'燃烧',
  listen:'倾听',watch:'观望',spin:'纺线'
}
const colorNames={ink:'墨线',fur:'毛色',coat:'外衣',tunic:'下摆',hair:'头发',cap:'帽子',tongue:'舌头',leaf:'叶色',button:'纽扣',sleeve:'袖子',cuff:'袖口',apron:'围裙',grass:'草地',ridge:'远坡',hill:'近坡',wheat:'麦田',timber:'木梁',grain:'木纹',glint:'高光',plaster:'灰泥',glass:'玻璃',door:'门',stone:'墙基',tower:'石塔',steps:'台阶',blade:'草叶',light:'亮部',bark:'树皮',fruit:'果子',wool:'羊毛',
  paper:'纸色',rubric:'朱字',foam:'云沫',gold:'金色',robe:'长袍',silk:'丝绸',scarlet:'绯红',edge:'边线',blue:'蓝色',
  mist:'雾色',chalk:'粉笔',cloud:'云色',far:'远山',haze:'薄雾',ocean:'海水',deep:'深水',dark:'暗部',sail:'帆布',
  shadow:'阴影',oak:'橡木',skin:'肤色',hose:'长袜',hood:'兜帽',brocade:'织锦',flower:'花朵',ochre:'赭石',
  green:'绿色',red:'红色',brass:'黄铜',shine:'光晕',jade:'青绿',plumes:'羽毛',wood:'木材',trim:'镶边',cover:'封皮',
  clay:'陶土',iron:'铁器',wax:'蜡烛',fire:'火焰',glaze:'釉色',paint:'颜料',cloth:'布料',cloak:'斗篷',habit:'修服',
  beard:'胡须',wall:'墙面',floor:'地面',reed:'芦苇',skirt:'裙摆'
}
const partNames=['灰泥墙','石墙','梁柱','上层廊台','木门','台阶','光影']

function redraw(){
  view.draw(time)
  slider.value=time
  slider.style.setProperty('--pct',time/cycleSeconds*100+'%')
  const seconds=time.toFixed(1)
  if(timeLabel.value!==seconds)timeLabel.value=seconds
  const active=chapter==='village'
    ?(time<2.35||time>=9.42?0:time<3.52?1:time<7.09?2:3)
    :sceneMarks.findLastIndex(([,seconds])=>time>=seconds)
  marks.forEach((button,i)=>button.classList.toggle('current',active===i))
}
function tick(now){
  pending=0
  if(now-lastPaint>=1000/30-1){
    time=((now-origin)/1000+cycleSeconds)%cycleSeconds
    lastPaint=now
    redraw()
  }
  schedule()
}
function schedule(){
  if(!pending && playing && !drag && view.animated && !document.hidden)pending=requestAnimationFrame(tick)
}
function run(value){
  playing=value
  cancelAnimationFrame(pending)
  pending=0
  lastPaint=0
  origin=performance.now()-time*1000
  play.setAttribute('aria-label',playing&&view.animated?'暂停':'播放')
  play.disabled=!view.animated
  schedule()
}
function seek(seconds){
  run(false)
  time=Math.max(0,Math.min(cycleSeconds,seconds))
  redraw()
}
function resolution(){
  const quality=get('quality').value
  const cap=quality==='hd'?1920:quality==='low'?768:zoom===1?1152:992
  const width=quality==='auto'?Math.min(cap,Math.max(320,Math.ceil(canvas.clientWidth*devicePixelRatio/16)*16)):cap
  if(canvas.width!==width){
    canvas.width=width
    canvas.height=width*9/16
  }
  view.maxCachePixels=quality==='hd'?1600000:400000
}
function refresh(){
  resolution()
  const [fx,fy]=focuses[chapter]??[960,540]
  view.setScene(doc,{zoom,bones,focusX:fx*doc.size[0]/1920,focusY:fy*doc.size[1]/1080})
  redraw()
  run(playing)
  get('wide').setAttribute('aria-pressed',zoom===1)
  get('near').setAttribute('aria-pressed',zoom>1)
  get('rig').setAttribute('aria-pressed',bones)
  const s=view.stats
  get('stats').textContent=canvas.width+' × '+canvas.height+' · 画布及缓存 '+(s.bytes/1048576).toFixed(2)+' MiB'
}
function current(){
  return doc.objects.find(obj=>obj.id===get('selected').value)
}
function option(select,text,value){
  select.append(new Option(text,value))
}
// Group shared assets once, keeping the current chapter first.
function populateAssets(){
  const menu=get('assetType')
  const available=new Set(Object.keys(catalog))
  menu.replaceChildren()
  for(const key of [chapter,...sceneKeys.filter(k=>k!==chapter),null]){
    const group=document.createElement('optgroup')
    group.label=key?chapterScene(key).name:'其他素材'
    const types=key?chapterScene(key).objects.map(o=>o.type):available
    for(const type of types)if(available.delete(type))option(group,catalog[type].label,type)
    if(group.childElementCount)menu.append(group)
  }
}
function refreshOrder(){
  const index=doc.objects.indexOf(current())
  get('arrange').hidden=index<0
  get('order').textContent='层 '+(index+1)+' / '+doc.objects.length
  get('lower').disabled=index<=0
  get('raise').disabled=index<0||index===doc.objects.length-1
}
function checkbox(parent,name,checked,set){
  const label=document.createElement('label')
  const control=document.createElement('input')
  control.type='checkbox'
  control.checked=checked
  control.onchange=()=>{set(control.checked);refresh()}
  label.append(control,name)
  get(parent).append(label)
}
function edit(){
  const obj=current()
  get('action').replaceChildren()
  get('swatches').replaceChildren()
  get('add').disabled=doc.objects.length>=256
  get('copy').disabled=!obj||doc.objects.length>=256
  refreshOrder()
  get('properties').hidden=!obj
  get('position').hidden=!obj
  get('config').title=obj?'编辑'+get('selected').selectedOptions[0].textContent:'编辑场景'
  if(obj)for(const key of ['x','y','scale'])get(key).value=obj[key]??1
  get('parts').hidden=obj?.type!=='house'
  if(!obj)return
  const def=catalog[obj.type]
  for(const name of def.actions)option(get('action'),obj.type==='zephyr'&&name==='blow'?'吹拂':actionNames[name]??name,name)
  if(!def.actions.length)option(get('action'),'静态','')
  get('action').disabled=def.actions.length<2
  get('action').value=obj.action??def.actions[0]??''
  get('flip').checked=!!obj.flipX
  for(const [key,base] of Object.entries(def.colors)){
    const label=document.createElement('label')
    const swatch=document.createElement('input')
    const tone=obj.colors?.[key]??doc.style?.colors?.[obj.type]?.[key]??base
    swatch.type='color'
    swatch.value=tone.slice(0,7)
    swatch.onchange=()=>{
      obj.colors??={}
      obj.colors[key]=swatch.value+tone.slice(7)
      refresh()
    }
    label.append(swatch,colorNames[key]??key)
    get('swatches').append(label)
  }
  if(obj.type==='house'){
    get('timber').replaceChildren()
    houseParts.forEach((part,i)=>checkbox('timber',partNames[i],(obj.parts??houseParts).includes(part),checked=>{
      const parts=new Set(obj.parts??houseParts)
      if(checked)parts.add(part)
      else parts.delete(part)
      obj.parts=[...parts]
    }))
  }
}
function list(selected=get('selected').value){
  get('selected').replaceChildren()
  get('actors').replaceChildren()
  get('places').replaceChildren()
  const counts=new Map()
  for(const obj of doc.objects){
    const def=catalog[obj.type]
    const index=(counts.get(obj.type)??0)+1
    counts.set(obj.type,index)
    const name=def.label+(index>1?' '+index:'')
    option(get('selected'),name,obj.id)
    checkbox(def.actions.length?'actors':'places',name,obj.visible!==false,checked=>{obj.visible=checked})
  }
  if(doc.objects.some(o=>o.id===selected))get('selected').value=selected
  get('actorLabel').hidden=!get('actors').childElementCount
  get('placeLabel').hidden=!get('places').childElementCount
  get('paper').checked=!!doc.style?.paper
  edit()
}
function replace(data,key=chapter,saved=null){
  const next=structuredClone(validateScene(data))
  loadVersion++
  const resume=drag?.resume??playing
  if(drag)endDrag(false)
  run(false)
  chapter=key
  doc=next
  anchors=saved?.anchors??new Map(doc.objects.map(o=>[o.id,{x:o.x,y:o.y}]))
  zoom=1
  time=chapter==='village'?0:.65
  bones=false
  priorPaper=saved?.paper??(doc.style?.paper||.59)
  document.title=doc.name+' · 手稿画室'
  document.querySelector('h1').textContent=doc.name
  canvas.setAttribute('aria-label',doc.name+'，可拖动物件调整位置')
  get('scene').value=chapter
  get('remix').hidden=chapter!=='village'
  marks.forEach((button,i)=>{
    const [label,seconds]=(chapter==='village'?villageMarks:sceneMarks)[i]
    button.textContent=label
    button.dataset.time=seconds
    button.title=seconds+' 秒'
  })
  populateAssets()
  list(saved?.selection??doc.objects.find(o=>o.type==='hound')?.id??'')
  showPanel('')
  refresh()
  run(resume)
}
function switchChapter(){
  const key=chapterKey()
  if(chapter===key)return
  if(doc)drafts.set(chapter,{doc,anchors,paper:priorPaper,selection:get('selected').value})
  const saved=drafts.get(key)
  drafts.delete(key)
  replace(saved?.doc??chapterScene(key),key,saved)
}
function showPanel(key){
  panel.hidden=!key
  panel.dataset.tab=key
  for(const name of ['config','layers'])get(name).setAttribute('aria-expanded',name===key)
  get('scene-tools').hidden=key!=='config'
  get('warning').hidden=true
  panel.scrollTop=0
  if(key==='layers'&&get('parts').hidden){
    const house=doc.objects.find(o=>o.type==='house')
    if(house){get('selected').value=house.id;edit()}
  }
}
for(const key of ['config','layers'])get(key).onclick=()=>showPanel(panel.dataset.tab===key?'':key)
get('close').onclick=()=>showPanel('')
document.addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!panel.contains(e.target)&&!e.target.closest('#layers,#config'))showPanel('')
})
get('quality').onchange=refresh
get('selected').onchange=edit
for(const key of ['x','y','scale']){
  get(key).onchange=()=>{
    const n=get(key).valueAsNumber
    if(Number.isFinite(n)){
      current()[key]=key==='scale'?Math.min(32,Math.max(.01,n)):Math.min(1e6,Math.max(-1e6,n))
      refresh()
    }
    edit()
  }
}
get('flip').onchange=()=>{current().flipX=get('flip').checked;refresh()}
get('action').onchange=()=>{current().action=get('action').value;refresh()}
get('paper').onchange=()=>{
  doc.style??={}
  if(doc.style.paper)priorPaper=doc.style.paper
  doc.style.paper=get('paper').checked?priorPaper:0
  refresh()
}
function insertItem(obj){
  if(doc.objects.length>=256)return
  let n=1
  do{obj.id=obj.type+'_'+n++}while(doc.objects.some(o=>o.id===obj.id))
  obj.visible=true
  anchors.set(obj.id,{x:obj.x,y:obj.y})
  doc.objects.push(obj)
  list(obj.id)
  refresh()
}
get('copy').onclick=()=>{
  const obj=structuredClone(current())
  const delta=Math.min(200,doc.size[0]*.12)
  obj.x=Math.round(obj.x+(obj.x>doc.size[0]/2?-delta:delta))
  insertItem(obj)
}
get('add').onclick=()=>{
  const type=get('assetType').value
  const [l,t,r,b]=catalog[type].bounds
  const centre=view.point(canvas.width/2,canvas.height/2)
  const fit=Math.min(1,.7*doc.size[0]/zoom/(r-l),.7*doc.size[1]/zoom/(b-t))
  const scale=Math.max(.01,Math.floor(fit*100)/100)
  insertItem({type,x:Math.round(centre.x-(l+r)*scale/2),y:Math.round(centre.y-(t+b)*scale/2),scale})
}
function moveItem(step){
  const index=doc.objects.indexOf(current())
  if(index<0||index+step<0||index+step>=doc.objects.length)return
  const [obj]=doc.objects.splice(index,1)
  doc.objects.splice(index+step,0,obj)
  list(obj.id)
  refresh()
}
get('raise').onclick=()=>moveItem(1)
get('lower').onclick=()=>moveItem(-1)
get('remove').onclick=()=>{
  const obj=current()
  if(!obj)return
  const index=doc.objects.indexOf(obj)
  anchors.delete(obj.id)
  doc.objects.splice(index,1)
  list(doc.objects[Math.min(index,doc.objects.length-1)]?.id)
  refresh()
}
function isolate(actors){
  for(const obj of doc.objects)obj.visible=actors===null||Boolean(catalog[obj.type].actions.length)===actors
  if(actors===false)zoom=1
  list()
  refresh()
}
get('figures').onclick=()=>isolate(true)
get('background').onclick=()=>isolate(false)
get('showAll').onclick=()=>isolate(null)
get('reset').onclick=()=>replace(chapterScene(chapter))
get('remix').onclick=()=>replace(orchard(seed++))
get('rig').onclick=()=>{bones=!bones;refresh()}
get('wide').onclick=()=>{zoom=1;refresh()}
get('near').onclick=()=>{zoom=2.2;refresh()}
get('load').onclick=()=>get('file').click()
get('file').onchange=async event=>{
  const file=event.target.files[0]
  if(!file)return
  const version=++loadVersion
  try{
    if(file.size>512*1024)throw Error('场景文件超过 512 KB')
    const data=await file.text()
    if(version===loadVersion)replace(JSON.parse(data))
  }catch(error){
    if(version!==loadVersion)return
    get('warning').textContent='导入失败，'+error.message
    get('warning').hidden=false
  }finally{
    event.target.value=''
  }
}
get('save').onclick=()=>{
  const blob=new Blob([JSON.stringify(doc,null,2)],{type:'application/json'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download=chapter+'-scene.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

function pixel(e){
  const r=canvas.getBoundingClientRect()
  return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]
}
canvas.onpointerdown=e=>{
  if(e.button!==0||drag)return
  const coords=pixel(e)
  const obj=view.pick(...coords,time)
  if(!obj)return
  drag={start:view.point(...coords),obj,x:obj.x,y:obj.y,pointer:e.pointerId,resume:playing}
  get('selected').value=obj.id
  edit()
  canvas.setPointerCapture(e.pointerId)
  canvas.classList.add('dragging')
  run(false)
}
canvas.onpointermove=e=>{
  if(!drag||drag.pointer!==e.pointerId)return
  const p=view.point(...pixel(e))
  const {obj,x,y,start}=drag
  if(!drag.moved&&Math.hypot(p.x-start.x,p.y-start.y)<1)return
  drag.moved=true
  obj.x=Math.round(x+p.x-start.x)
  obj.y=Math.round(y+p.y-start.y)
  if(!moveFrame)moveFrame=requestAnimationFrame(()=>{
    moveFrame=0
    if(drag)view.dragActor(obj,time)
  })
}
function endDrag(commit=true){
  if(!drag)return
  const {resume,pointer,moved}=drag
  drag=null
  canvas.classList.remove('dragging')
  if(canvas.hasPointerCapture(pointer))canvas.releasePointerCapture(pointer)
  cancelAnimationFrame(moveFrame)
  moveFrame=0
  if(commit){
    if(moved){edit();refresh()}
    run(resume)
  }
}
canvas.onlostpointercapture=e=>{if(drag?.pointer===e.pointerId)endDrag()}
canvas.ondblclick=()=>{
  for(const obj of doc.objects)Object.assign(obj,anchors.get(obj.id))
  edit()
  refresh()
}
play.onclick=()=>run(!playing)
marks.forEach(button=>button.onclick=()=>seek(Number(button.dataset.time)))
slider.oninput=()=>seek(Number(slider.value))
slider.onpointerdown=()=>run(false)
document.addEventListener('visibilitychange',()=>run(playing))
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||drag)return
  if(e.key==='Escape')showPanel('')
  if(e.target.matches('input:not([type=range]),summary,select'))return
  if(e.key===' '){
    if(e.target.matches('button:focus-visible'))return
    e.preventDefault()
    if(!e.repeat)run(!playing)
  }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    seek(time+(e.key==='ArrowRight'?1:-1)/30)
  }
})
const screenButton=get('screen')
screenButton.hidden=!document.fullscreenEnabled
screenButton.onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.querySelector('main').requestFullscreen()
  }catch{screenButton.title='当前浏览器不允许全屏'}
}
document.addEventListener('fullscreenchange',()=>{
  screenButton.setAttribute('aria-label',document.fullscreenElement?'退出全屏':'进入全屏')
})
for(const key of sceneKeys)option(get('scene'),chapterScene(key).name,key)
get('scene').onchange=()=>{
  location.hash=get('scene').value
  switchChapter()
}
window.addEventListener('hashchange',switchChapter)
switchChapter()
new ResizeObserver(()=>{const w=canvas.width;resolution();if(w!==canvas.width)refresh()}).observe(canvas)
