const icons={
eye:'M2 12q10-16 20 0-10 16-20 0zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hidden:'M3 3l18 18M2 12q2-4 5-5m3-2q7-2 12 7l-3 4M2 12q6 9 14 6m-7-8a3 3 0 0 0 5 5',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
  stack:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  focus:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M9 9h6v6H9z',
  enlarge:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  rain:'M7 14a4 4 0 0 1-1-8 6 6 0 0 1 11 1 4 4 0 0 1 1 7H7zm1 3-2 4m7-4-2 4m7-4-2 4',
  dusk:'M2 17h20M5 21h14m-3-8a4 4 0 0 0-8 0M12 7V1M9 4l3 3 3-3M3 8l2 2m14 0 2-2',

  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',upload:'M12 16V3M7 8l5-5 5 5M4 15v5h16v-5',
  down:'M6 9l6 6 6-6',undo:'M4 10h10a6 6 0 010 12H9M9 5l-5 5 5 5',redo:'M20 10H10a6 6 0 000 12h5M15 5l5 5-5 5',
  saved:'M4 12l5 5L20 6',prev:'M6 5v14M18 5l-9 7 9 7z',next:'M18 5v14M6 5l9 7-9 7z',play:'M7 4v16l13-8z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',
  left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',grid:'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',
  mirror:'M12 2v3m0 4v6m0 4v3M8 6L2 18h6zM16 6l6 12h-6z',
  reset:'M3 10a9 9 0 1 1 1 7M3 4v6h6',copy:'M9 9h12v12H9zM5 15H3V3h12v2',delete:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h5',tiles:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  code:'M7 6l-5 6 5 6m10-12 5 6-5 6m-4-15-3 18',browser:'M2 4h20v16H2zM2 9h20M5 6.5h.5m3 0H9'
}
function icon(id,size=16) {
  const fill=['prev','next','play','pause'].includes(id)?'currentColor':'none'
  return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[id]+'"/></svg>'
}
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)))
const localeData=JSON.parse($('locale-data').textContent)
const {sku,version,author,titles,ui,labels}=localeData
const languageKey='tastepixel-editor-language'
const languages=Array.from($('language').options,option=>option.value)
function preferredLanguage(){
  const query=new URLSearchParams(location.search).get('lang')
  let saved
  try{saved=localStorage.getItem(languageKey)}catch{/* File storage may be disabled. */}
  for(const code of [query,saved,document.documentElement.dataset.language,...(navigator.languages||[]),navigator.language]){
    const base=code?.toLowerCase().split(/[-_]/)[0]
    if(languages.includes(base))return base
  }
  return 'en'
}
let language=preferredLanguage()
function text(key,values={}){
  const template=language==='zh'?key:ui[language]?.[key]??ui.en?.[key]??key
  return template.replace(/\{(\w+)\}/g,(part,name)=>values[name]??part)
}
function label(key,code=language){
  if(code==='zh')return key
  return labels[code]?.[key]??ui[code]?.[key]??labels.en?.[key]??ui.en?.[key]??key
}
// Keep the original keys on the text nodes, separate from controls, values and SVG icons.
const staticLabels=[]
for(const root of document.querySelectorAll('header,main,footer')){
  const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  while(nodes.nextNode()){
    const node=nodes.currentNode,key=node.data.trim()
    if(/[\p{Script=Han}]/u.test(key)&&!node.parentElement.closest('option[lang]')){
      staticLabels.push(()=>node.data=text(key))
    }
  }
  for(const el of root.querySelectorAll('[aria-label],[title],[placeholder]')){
    for(const attr of ['aria-label','title','placeholder']){
      const key=el.getAttribute(attr)
      if(key)staticLabels.push(()=>el.setAttribute(attr,text(key)))
    }
  }
}
function localize(){
  document.documentElement.lang=language
  $('language').value=language
  for(const apply of staticLabels)apply()
  const title=titles[language]||titles.en||sku
  $('heading').textContent=title
  $('credit').textContent=title+' © '+author
  $('load').title=text('导入当前场景的项目 JSON')
  tabs()
  if(!film)return
  // Relabel the current stage in place. Its clock, history and user edits remain untouched.
  localizeScene()
  const expanded=$('library').classList.contains('open')
  toggleList(expanded)
  status($('saveState').dataset.key)
  if(!$('note').hidden)$('note').textContent=text($('note').dataset.key)
  playLabel()
  modeHint()
  refresh(true)
}
$('language').onchange=()=>{
  language=$('language').value
  try{localStorage.setItem(languageKey,language)}catch{/* The selector also works without storage. */}
  localize()
}
let timeout
function notify(s) {
  $('note').dataset.key=s
  $('note').textContent=text(s)
  $('note').hidden=false
  clearTimeout(timeout)
  timeout=setTimeout(()=>$('note').hidden=true,2800)
}
let film,activeWorld,memoryKey,groups,order,focusOrder
const scene=$('scene'),ctx=scene.getContext('2d')
const clone=o=>JSON.parse(JSON.stringify(o))
const fmt=n=>String(n).padStart(2,'0')
const option=(v,name)=>new Option(name,v)
const pressed=(id,on)=>$(id).setAttribute('aria-pressed',String(on))
const initial=JSON.parse($('embedded').textContent)
let item,mode='panorama',time=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
let grid=false,outline=false,lastIndex=-1,prevTime=0,drag,highlight=0,previews=[],fit
let before=null,back=[],future=[]
const project=()=>JSON.stringify(film.save())
const snapshot=()=>({project:project(),item:item.id,time,starts:film.layers.map(t=>t.started||0)})
const current=()=>film.stateAt(item,time)
const frames=()=>film.frames(item)
const key=()=>item.cfg.active
const track=()=>item.cfg.tracks[key()]??=clone(item.defaults[key()])
const bounds=(v,min,max)=>Math.max(min,Math.min(v,max))
const isCompact=()=>matchMedia('(max-width:730px)').matches
function status(msg){
  $('saveState').dataset.key=msg
  $('saveState').innerHTML=icon('saved',14)
  $('saveState').append(text(msg))
}
const worlds=TastePixelScenes
const route=()=>location.hash.slice(1).split('/')
const picker=document.createElement('select')
function tabs(){
  const tabs=$('worldTabs')
  if(worlds.keys.length===1){tabs.hidden=true;return}
  picker.setAttribute('aria-label',text('场景目录'))
  picker.replaceChildren()
  worlds.keys.forEach((key,i)=>picker.add(option(key,fmt(i+1)+'  '+label(worlds.names[key]))))
  picker.onchange=()=>{location.hash=picker.value}
  function step(n){
    const button=document.createElement('button')
    button.innerHTML=icon(n===1?'right':'left')
    button.title=text(n===1?'下一幕':'上一幕')
    button.setAttribute('aria-label',button.title)
    button.onclick=()=>{location.hash=worlds.keys[(picker.selectedIndex+n+worlds.keys.length)%worlds.keys.length]}
    return button
  }
  tabs.replaceChildren(step(-1),picker,step(1))
}
const memory=id=>'tastepixel-'+sku+'-'+version+'-'+id
function localizeScene(){
  const name=label(worlds.names[activeWorld])
  picker.value=activeWorld
  picker.title=name
  scene.setAttribute('aria-label',text('{name}，点选物体，拖动调整位置',{name}))
  document.title=[$('heading').textContent,name,text('场景动作编辑器')].join(' · ')+' | TastePixel'
  const filter=$('filter'),prev=filter.value
  filter.replaceChildren(option('all',text('全部分类')))
  for(const i of order)filter.add(option(i,label(film.categories[i])+' · '+groups[i].length))
  filter.value=prev||'all'
}
const stateByKey=new Map()
function enter(id){
  if(activeWorld){
    if(drag){drag=null;$('stage').classList.remove('grab')}
    commit()
    stateByKey.set(activeWorld,{project:film.save(),target:item.id,back,future,time,starts:film.layers.map(t=>t.started||0)})
  }
  const cached=stateByKey.get(id)
  film=worlds.create(id);activeWorld=id
  memoryKey=memory(id)
  try{
    const raw=cached?.project||initial||JSON.parse(localStorage.getItem(memoryKey))
    if(raw)film.load(raw)
    status(initial?'副本 · 导出保存':raw?'已载入本机项目':'本机自动保存')
  }catch{status('请导出保存');notify('无法读取本机项目，已打开初始场景。')}
  focusOrder=worlds.featured[id]||[]
  item=film.ids.get(cached?.target||focusOrder[0])||film.layers[0]
  back=cached?.back||[];future=cached?.future||[]
  time=cached?.time||0
  if(cached)film.layers.forEach((t,i)=>t.started=cached.starts[i])
  mode='panorama';previews=[];highlight=0;lastIndex=-1
  scene.width=film.width;scene.height=film.height;scene.style.aspectRatio=film.width+'/'+film.height
  $('stage').style.setProperty('--ratio',film.width/film.height)
  $('gridlines').style.backgroundSize=(6400/film.width)+'% '+(6400/film.height)+'%'
  groups=film.categories.map((_,i)=>film.layers.filter(t=>t.type===i).sort((a,b)=>priority(a)-priority(b)))
  order=groups.map((_,i)=>i).sort((a,b)=>priority(groups[a][0])-priority(groups[b][0]))
  localizeScene()
  $('scaleView').value='1';$('edit').scrollTop=0;$('objects').scrollTop=0
  clearFilter();toggleList(false)
  refresh(true);changeMode('panorama')
  play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
}
function linked(){return film.group(item)}
function applyLinked(k){
  if(!$('link').checked)return
  film.sync(item,k,time)
  for(const t of linked())updateRow(t)
}
$('link').onchange=()=>{if($('link').checked)choose(key())}
function openPreview(){
  const [id,target,view]=route()
  const next=worlds.keys.includes(id)?id:worlds.keys[0]
  if(next!==activeWorld)enter(next)
  if(target&&film.ids.has(target))select(film.ids.get(target))
  changeMode(['solo','compare'].includes(view)?view:'panorama')
}
function sourceFor(id){
  return $('engine').textContent.replace(/\/\/ \+scene ([\w-]+)\n[\s\S]*?\/\/ -scene \1\n/g,(text,k)=>k===id?text:'')
}
function exportHTML(){
  const html=editorSource
    .replace(/<html\b[^>]*>/i,'<html lang="'+language+'" data-language="'+language+'">')
    .replace($('engine').textContent,()=>sourceFor(activeWorld))
    .replace(/(<script type="application\/json" id="embedded">)[^<]*/,(_,tag)=>tag+project().replaceAll('<','\\u003c'))
  download('TastePixel-'+activeWorld+'.html',html,'text/html')
}
function exportJS(){
  const source=sourceFor(activeWorld)+'\nglobalThis.TastePixelScene=TastePixelScenes.create("'+activeWorld+'")\nTastePixelScene.load('+project()+')\n'
  download('TastePixel-'+activeWorld+'.js',source,'text/javascript')
}

function persist(){
  if(initial){status('副本 · 导出保存');return}
  try{localStorage.setItem(memoryKey,project());status('已存到本机')}
  catch{status('请导出保存');notify('本机存储不可用，请导出项目 JSON。')}
}
function historyButtons(){
  $('undo').disabled=!back.length
  $('redo').disabled=!future.length
}
function begin(){before??=snapshot()}
function commit(){
  if(before&&before.project!==project()){
    back.push(before)
    if(back.length>45)back.shift()
    future=[]
    persist()
  }
  before=null
  historyButtons()
}
function historyMove(from,to){
  commit()
  if(!from.length)return
  to.push(snapshot())
  const s=from.pop()
  film.load(JSON.parse(s.project))
  item=film.ids.get(s.item);time=s.time
  film.layers.forEach((t,i)=>t.started=s.starts[i])
  play(false);persist();clearFilter();refresh(true)
}
$('undo').onclick=()=>historyMove(back,future)
$('redo').onclick=()=>historyMove(future,back)
const priority=t=>focusOrder.includes(t.id)?focusOrder.indexOf(t.id):100+t.order
function thumbnail(c,t){
  const pen=c.getContext('2d'),tile=t.tile
  const scale=.88*Math.min(c.width/tile.width,c.height/tile.height)
  const w=Math.max(1,Math.round(scale*tile.width)),h=Math.max(1,Math.round(scale*tile.height))
  pen.clearRect(0,0,c.width,c.height);pen.imageSmoothingEnabled=true
  pen.drawImage(tile,Math.floor((c.width-w)/2),Math.floor((c.height-h)/2),w,h)
}
function toggleList(show){
  $('library').classList.toggle('open',show)
  $('fold').textContent=text(show?'收起图层':'展开图层')
  $('fold').setAttribute('aria-expanded',show)
  if(show)reveal()
}
$('fold').onclick=()=>toggleList(!$('library').classList.contains('open'))
function reveal(){
  const list=$('objects'),el=list.querySelector('.chosen')
  if(!el)return
  const delta=el.getBoundingClientRect().top-list.getBoundingClientRect().top
  if(delta<0||delta+el.offsetHeight>list.clientHeight)list.scrollTop+=delta-32
}
function clearFilter(){$('filter').value='all';$('query').value=''}
function updateRow(t){
  const row=$('row-'+t.id)
  if(!row)return
  row.classList.toggle('chosen',t===item)
  row.classList.toggle('muted',!t.cfg.visible)
  row.firstChild.setAttribute('aria-pressed',t===item)
  const action=label(t.names[t.cfg.active])
  row.querySelector('small').textContent=action
  row.firstChild.title=label(t.name)+' · '+action
  const eye=row.lastChild
  eye.innerHTML=icon(t.cfg.visible?'eye':'hidden',16)
  eye.title=text(t.cfg.visible?'隐藏{name}':'显示{name}',{name:label(t.name)})
  eye.setAttribute('aria-label',eye.title)
}
// Include all available names so a search remains useful after changing languages.
const normalized=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
const searchNames=new WeakMap()
function searchable(t){
  if(!searchNames.has(t)){
    const keys=[t.name,film.categories[t.type],...Object.values(t.names)]
    const terms=languages.flatMap(code=>keys.map(key=>label(key,code)))
    searchNames.set(t,normalized([t.id,...terms].join(' ')))
  }
  return searchNames.get(t)
}
function populate(){
  const query=normalized($('query').value.trim()),category=$('filter').value
  const list=$('objects')
  list.replaceChildren()
  let n=0
  for(const i of order){
    const group=groups[i]
    if(category!=='all'&&+category!==i)continue
    const matches=query?group.filter(t=>searchable(t).includes(query)):group
    if(!matches.length)continue
    const heading=document.createElement('div'),count=document.createElement('span')
    heading.className='group'
    count.textContent=matches.length
    heading.append(label(film.categories[i]),count)
    list.append(heading)
    for(const t of matches){
      const row=document.createElement('div')
      row.className='item';row.id='row-'+t.id
      row.innerHTML='<button class="pick"><canvas width="80" height="80"></canvas><span><b></b><small></small></span></button><button class="icon vision"></button>'
      row.querySelector('b').textContent=label(t.name)
      list.append(row);thumbnail(row.querySelector('canvas'),t)
      row.firstChild.onclick=()=>{select(t);if(isCompact())toggleList(false)}
      row.lastChild.onclick=()=>{begin();t.cfg.visible=!t.cfg.visible;updateRow(t);if(t===item)$('visible').checked=t.cfg.visible;commit();render()}
      updateRow(t);n++
    }
  }
  $('count').textContent=n===film.layers.length?text('{n} 层',{n}):n+' / '+film.layers.length
  if(!n){
    list.innerHTML='<p id="empty"><br><br><button id="clearFilter"></button></p>'
    $('empty').prepend(text('没有匹配的图层'))
    $('clearFilter').textContent=text('清除筛选')
    $('clearFilter').onclick=()=>{clearFilter();populate()}
  }
}
$('query').oninput=$('filter').onchange=()=>{populate();$('objects').scrollTop=0}
function select(t){
  const old=item
  item=t
  if(!$('row-'+t.id)){clearFilter();populate()}
  updateRow(old);updateRow(t)
  highlight=performance.now()+1400
  $('edit').scrollTop=0
  refresh();reveal()
}
function play(on){
  if(on&&!item.cfg.loop&&current().local>=film.span(item)-1)restart()
  playing=on;prevTime=0
  $('play').innerHTML=icon(on?'pause':'play')
  playLabel()
}
function playLabel(){
  $('play').setAttribute('aria-label',$('play').title=text(playing?'暂停':'播放'))
}
function restart(){
  item.started=time+item.cfg.phase/item.cfg.rate
  if($('link').checked)for(const t of linked())t.started=item.started
  for(const view of previews)view.t.started=item.started
}
function cue(i){
  const fs=frames(),index=bounds(i,0,fs.length-1),c=item.cfg
  let start=film.duration(fs.slice(0,index))
  if(c.loop)start+=Math.floor(current().time/film.span(item))*film.span(item)
  item.started=time-(start-c.phase+.01)/c.rate
  if($('link').checked)for(const t of linked())t.started=item.started
  for(const view of previews)view.t.started=item.started
}
function seek(index){
  play(false);cue(index);render(true)
}
function choose(k){
  if(k===key()&&(!linked().length||!$('link').checked)){restart();play(true);render(true);return}
  begin()
  item.cfg.active=k;item.cfg.phase=0;applyLinked(k)
  restart()
  commit();play(true);refresh()
}
function changeMode(next){
  mode=next
  for(const id of ['panorama','solo','compare'])pressed(id,id===mode)
  $('stage').classList.toggle('isolated',mode!=='panorama')
  $('lighting').hidden=mode!=='panorama'
  $('focus').hidden=mode!=='panorama'
  $('grid').hidden=mode==='compare'
  $('gridlines').hidden=!grid||mode==='compare'
  $('multi').hidden=mode!=='compare'
  modeHint()
  if(mode==='compare')makePreviews()
  render(true)
}
function modeHint(){
  $('tip').textContent=text(mode==='panorama'?'点选物体，拖动调整位置':mode==='solo'?'单层预览 · 原地播放':'点击动作单独查看')
}
for(const id of ['panorama','solo','compare'])$(id).onclick=()=>changeMode(id)
for(const id of ['day','dusk','rain'])$(id).onclick=()=>{
  begin();film.weather=id;commit();lighting();render()
}
function lighting(){
  for(const id of ['day','dusk','rain'])pressed(id,film.weather===id)
}
$('grid').onclick=()=>{grid=!grid;pressed('grid',grid);$('gridlines').hidden=!grid}
$('focus').onclick=()=>{outline=!outline;highlight=0;pressed('focus',outline);render()}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await $('preview').requestFullscreen()}
  catch{notify('浏览器无法进入全屏')}
}
$('play').onclick=()=>{play(!playing);render()}
$('prev').onclick=()=>seek((current().index+frames().length-1)%frames().length)
$('next').onclick=()=>seek((current().index+1)%frames().length)
$('scrub').oninput=()=>seek(+$('scrub').value)
// 对跨出原始边界的动作按当前不透明轮廓定位，避免选框停在出发点。
const markerSample=canvas(1,1).getContext('2d',{willReadFrequently:true})
function objectBounds(t){
  const {tile,pad}=t.last
  if(t.tile.width>1200&&t.tile.height>800)return [0,0,t.tile.width,t.tile.height]
  if(tile===t.boxTile&&t.stamp===t.measured&&t.extent)return t.extent
  const k=Math.max(1,Math.ceil(Math.max(tile.width,tile.height)/256))
  const w=Math.ceil(tile.width/k),h=Math.ceil(tile.height/k)
  markerSample.canvas.width=w;markerSample.canvas.height=h
  markerSample.drawImage(tile,0,0,tile.width/k,tile.height/k)
  const a=markerSample.getImageData(0,0,w,h).data
  let x0=w,y0=h,x1=-1,y1=-1
  for(let n=3;n<a.length;n+=4)if(a[n]>72){
    const x=(n>>2)%w,y=Math.floor((n>>2)/w)
    x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
  }
  t.boxTile=tile;t.measured=t.stamp
  t.extent=x1<0?[0,0,t.tile.width,t.tile.height]:[x0*k-pad,y0*k-pad,(x1+1)*k-pad,(y1+1)*k-pad]
  return t.extent
}
function selectBox(){
  const mark=$('mark')
  mark.hidden=mode!=='panorama'||!item.inverse||(!outline&&!drag&&performance.now()>highlight)
  if(mark.hidden)return
  const m=item.inverse.inverse(),[x0,y0,x1,y1]=objectBounds(item)
  const vertices=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y])=>m.transformPoint({x,y}))
  const x=vertices.map(pt=>pt.x),y=vertices.map(pt=>pt.y)
  const left=Math.min(...x)-6,top=Math.min(...y)-6
  mark.style.cssText='left:'+left/film.width*100+'%;top:'+top/film.height*100+'%;width:'+(Math.max(...x)-left+6)/film.width*100+'%;height:'+(Math.max(...y)-top+6)/film.height*100+'%'
}
function point(e){
  const rect=scene.getBoundingClientRect()
  return [(e.clientX-rect.left)/rect.width*film.width,(e.clientY-rect.top)/rect.height*film.height]
}
scene.onpointerdown=e=>{
  if(mode!=='panorama'||e.button!==0||!e.isPrimary)return
  const [x,y]=point(e),t=film.hit(x,y)
  if(!t)return
  const wasPlaying=playing
  play(false);select(t)
  scene.setPointerCapture(e.pointerId)
  const peers=$('link').checked?linked().filter(t=>t!==item).map(t=>[t,t.cfg.x,t.cfg.y]):[]
  drag={peers,id:e.pointerId,x,y,cx:t.cfg.x,cy:t.cfg.y,wasPlaying,moved:false}
}
scene.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const [x,y]=point(e),d=drag
  const dx=Math.round(x-d.x),dy=Math.round(y-d.y)
  if(!d.moved&&Math.hypot(dx,dy)<5)return
  begin()
  d.moved=true
  $('stage').classList.add('grab')
  $('x').value=item.cfg.x=bounds(d.cx+dx,-4096,4096)
  $('y').value=item.cfg.y=bounds(d.cy+dy,-2304,2304)
  for(const [t,sx,sy] of d.peers){t.cfg.x=bounds(sx+dx,-4096,4096);t.cfg.y=bounds(sy+dy,-2304,2304)}
  render()
}
scene.onpointerup=scene.onlostpointercapture=scene.onpointercancel=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const d=drag
  drag=null
  if(e.type==='pointercancel'){item.cfg.x=d.cx;item.cfg.y=d.cy;for(const [t,x,y] of d.peers){t.cfg.x=x;t.cfg.y=y}syncItem()}
  $('stage').classList.remove('grab')
  commit();play(d.wasPlaying);render()
}
function editOrder(op){
  play(false);begin()
  let i=current().index
  const fs=track()
  if(op==='copy'&&fs.length<32){fs.splice(i+1,0,clone(fs[i]));i++}
  if(op==='delete'&&fs.length>1){fs.splice(i,1);i=Math.min(i,fs.length-1)}
  if(op==='left'&&i>0){fs.splice(i-1,0,...fs.splice(i,1));i--}
  if(op==='right'&&i<fs.length-1){fs.splice(i+1,0,...fs.splice(i,1));i++}
  cue(i);commit();refresh()
}
for(const op of ['left','right','copy','delete'])$(op).onclick=()=>editOrder(op)
$('resetClip').onclick=()=>{
  begin();delete item.cfg.tracks[key()];restart();commit();refresh()
}
$('resetItem').onclick=()=>{begin();film.resetItem(item);restart();commit();refresh()}
$('resetAll').onclick=()=>{
  if(!confirm(text('还原全部图层、动作和天气？可用撤销恢复。')))return
  begin();film.load({version:film.save().version,weather:'day',items:{}});time=0;commit();refresh(true)
}

function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
}
// 对整段动作测量一次可见边界，预览、时间轴和精灵图共用固定的绘制原点。
function measure(t){
  const fs=film.frames(t),w=t.tile.width,h=t.tile.height,margin=film.padding(t)
  const span=Math.ceil(Math.hypot(w/2+margin,h/2+margin)*t.cfg.scale+Math.max(...fs.map(f=>Math.max(Math.abs(f.dx),Math.abs(f.dy))))+4)
  const c=canvas(288,288),pen=c.getContext('2d',{willReadFrequently:true})
  const z=142/span,cx=Math.floor(w/2),cy=Math.floor(h/2)
  pen.translate(144,144);pen.scale(z,z);pen.translate(-cx,-cy)
  for(const f of fs)film.renderFrame(pen,t,f)
  const rgba=pen.getImageData(0,0,c.width,c.height).data
  let x0=288,x1=-1,y0=288,y1=-1
  for(let i=3;i<rgba.length;i+=4)if(rgba[i]){
    const u=(i>>2)%288,v=Math.floor((i>>2)/288)
    x0=Math.min(x0,u);x1=Math.max(x1,u+1);y0=Math.min(y0,v);y1=Math.max(y1,v+1)
  }
  if(x1<0)return {x:cx,y:cy,w,h}
  return {x:cx+((x0+x1)/2-144)/z,y:cy+((y0+y1)/2-144)/z,w:(x1-x0+6)/z,h:(y1-y0+6)/z}
}
function paintLocal(c,t,f,box,fill=.8){
  const pen=c.getContext('2d'),z=Math.min(c.width/box.w,c.height/box.h)*fill
  pen.clearRect(0,0,c.width,c.height)
  pen.save();pen.translate(c.width/2,c.height/2);pen.scale(z,z);pen.translate(-box.x,-box.y)
  film.renderFrame(pen,t,f)
  pen.restore()
}
function makePreviews(){
  previews=[]
  const panel=$('multi')
  panel.replaceChildren()
  const actions=Object.keys(item.motion.clips)
  if(!actions.length||actions.length%2)actions.push('still')
  panel.classList.toggle('wide',actions.length>4)
  panel.classList.toggle('single',actions.length===1)
  for(const k of actions){
    const t={...item,cfg:{...item.cfg,active:k,phase:k===key()?item.cfg.phase:0}}
    const btn=document.createElement('button'),c=canvas(620,338)
    btn.dataset.motion=k
    btn.setAttribute('aria-pressed',k===key())
    btn.append(c)
    const caption=document.createElement('small')
    btn.title=caption.textContent=text('{action} · {n} 帧',{action:label(item.names[k]),n:film.frames(t).length})
    btn.append(caption)
    btn.onclick=()=>{choose(k);changeMode('solo')}
    panel.append(btn)
    previews.push({canvas:c,t,box:measure(t),pose:null})
  }
}
function sequence(){
  const fs=frames(),strip=$('strip'),scroll=strip.scrollLeft
  fit=measure(item)
  strip.replaceChildren()
  fs.forEach((f,i)=>{
    const b=document.createElement('button'),pic=canvas(112,98)
    b.className='frame'
    b.setAttribute('aria-label',text('第 {n} 帧，{ms} 毫秒',{n:i+1,ms:f.ms}))
    b.innerHTML='<span class="index">'+fmt(i+1)+'</span>'
    b.append(pic);b.insertAdjacentHTML('beforeend','<small>'+f.ms+' ms</small>')
    b.onclick=()=>seek(i)
    strip.append(b)
    paintLocal(pic,item,f,fit,.92)
  })
  strip.scrollLeft=scroll
  $('duration').textContent=text('{n} 帧 · {seconds} s',{n:fs.length,seconds:(film.span(item)/1000).toFixed(2)})
  $('selected').title=$('selected').textContent=label(item.name)+' / '+label(item.names[key()])
  $('scrub').max=fs.length-1
  $('copy').disabled=fs.length>=32
  $('delete').disabled=fs.length<=1
  $('scrub').disabled=fs.length<=1
  if(mode==='compare')makePreviews()
}
const units={phase:' ms',rate:'×',power:'×',opacity:'%'}
function set(id,val){
  const el=$(id)
  if(el.type==='checkbox')el.checked=val
  else el.value=val
  if(el.type==='range')el.nextElementSibling.textContent=val+(units[id]||'')
}
const objectFields=['visible','flip','scale','rotation','x','y','rate','loop','phase']
const general=['ms','pose','dx','dy','angle','power','opacity']
function syncItem(){
  const k=key(),cfg=item.cfg
  $('objectName').textContent=label(item.name)
  $('objectName').title=label(item.name)+' · '+item.id
  $('phase').max=Math.min(60000,Math.max(film.span(item),cfg.phase))
  $('linked').hidden=linked().length<2
  $('linkName').textContent=text('联动动作和拖动 · {n} 层',{n:linked().length})
  $('size').textContent=label(film.categories[item.type])+' · '+item.tile.width+' × '+item.tile.height
  $('power').parentElement.hidden=k==='still'
  $('pose').parentElement.hidden=k==='still'
  $('actions').replaceChildren()
  for(const [id,name] of Object.entries(item.names)){
    const btn=document.createElement('button')
    btn.textContent=label(name);btn.dataset.key=id
    btn.setAttribute('aria-pressed',id===k)
    btn.onclick=()=>choose(id)
    $('actions').append(btn)
  }
  for(const id of objectFields)set(id,cfg[id])
  $('pose').replaceChildren(...item.defaults[k].map((_,i)=>option(i,text('姿势 {n}',{n:fmt(i+1)}))))
}
function syncFrame(state){
  lastIndex=state.index
  const i=state.index,n=frames().length
  const strip=$('strip'),active=strip.children[i]
  strip.querySelector('[aria-current=true]')?.removeAttribute('aria-current')
  active.setAttribute('aria-current','true')
  if(!playing||!strip.matches(':hover')){
    const delta=active.getBoundingClientRect().left-strip.getBoundingClientRect().left
    if(delta<0||delta+active.offsetWidth>strip.clientWidth)strip.scrollLeft+=delta-(strip.clientWidth-active.offsetWidth)/2
  }
  $('left').disabled=i===0;$('right').disabled=i===n-1
  $('frameNo').textContent=text('第 {n} 帧',{n:fmt(i+1)})
  $('counter').textContent=fmt(i+1)+' / '+fmt(n)
  $('scrub').value=i
  for(const id of general)set(id,state.frame[id])
  paintLocal($('avatar'),item,state.frame,fit,.94)
}
function render(force=false){
  const state=current()
  if(mode==='panorama')film.draw(ctx,time)
  else if(mode==='solo')paintLocal(scene,item,state.frame,fit,.74)
  else for(const view of previews){
    const f=film.stateAt(view.t,time).frame
    if(view.pose!==f||force){paintLocal(view.canvas,view.t,f,view.box,.87);view.pose=f}
  }
  selectBox()
  if(lastIndex!==state.index||force)syncFrame(state)
}
function refresh(all=false){
  if(all){populate();reveal();historyButtons()}
  else updateRow(item)
  lighting();syncItem();sequence();render(true)
}
function animate(now){
  if(playing&&!document.hidden){
    if(!prevTime)prevTime=now
    if(now-prevTime>=32){
      time+=Math.min(150,now-prevTime)*Number($('scaleView').value)
      prevTime=now
      if(!item.cfg.loop&&mode!=='panorama'&&current().time>=film.span(item)-1)play(false)
      render()
    }
  }else if(!$('mark').hidden&&!outline&&!drag&&now>=highlight)selectBox()
  requestAnimationFrame(animate)
}
function assign(id){
  const el=$(id),isObject=objectFields.includes(id)
  if(el.type==='number'&&el.value===''){render(true);set(id,isObject?item.cfg[id]:current().frame[id]);return}
  const v=el.type==='checkbox'?el.checked:el.type==='color'?el.value:
    el.type==='select-one'?+el.value:bounds(+el.value,+el.min,+el.max)
  const value=el.type==='number'&&id!=='scale'?Math.round(v):v
  const {index:i,time:elapsed}=current()
  begin()
  if(isObject){
    item.cfg[id]=value
    if(id==='loop'){item.cfg.phase=0;set('phase',0);restart();play(true)}
    if(id==='phase')item.started=time
    if(id==='rate')item.started=time-(elapsed-item.cfg.phase)/item.cfg.rate
    if(['rate','loop','phase'].includes(id)&&$('link').checked)for(const t of linked()){
      t.cfg[id]=value;t.started=item.started;if(id==='loop')t.cfg.phase=0
    }
    updateRow(item)
  }else{
    play(false)
    const f=track()[i]
    f[id]=value
    if(id==='ms')cue(i)
  }
  set(id,value)
  if(!['x','y','rate','loop','visible'].includes(id))sequence()
  else if(mode==='compare')makePreviews()
  render(true)
}
for(const id of [...general,...objectFields]){
  const el=$(id)
  if(!objectFields.includes(id)){
    el.onpointerdown=el.onfocus=()=>play(false)
  }
  if(['range','color'].includes(el.type)){
    el.oninput=()=>assign(id)
    el.onchange=el.onblur=commit
  }else el.onchange=()=>{assign(id);commit()}
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeMenu()
  if(e.target.matches('input,select,textarea')||drag)return
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
    e.preventDefault();$(e.shiftKey?'redo':'undo').click()
  }else if(e.metaKey||e.ctrlKey||e.altKey)return
  else if(e.code==='Space'){e.preventDefault();$('play').click()}
  else if(['ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault();$(e.code==='ArrowLeft'?'prev':'next').click()
  }else if(/^[1-6]$/.test(e.key)){
    const k=Object.keys(item.motion.clips)[Number(e.key)-1]
    if(k)choose(k)
  }
})
function closeMenu(){
  $('menu').hidden=true
  $('export').setAttribute('aria-expanded','false')
}
$('export').onclick=()=>{
  $('menu').hidden=!$('menu').hidden
  $('export').setAttribute('aria-expanded',!$('menu').hidden)
}
document.addEventListener('click',e=>{if(!e.target.closest('#exports'))closeMenu()})
function download(name,content,mime){
  closeMenu()
  const blob=content instanceof Blob?content:new Blob([content],{type:mime})
  const link=document.createElement('a')
  link.download=name;link.href=URL.createObjectURL(blob)
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
}
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
    if(file.size>8*1024*1024)throw Error()
    const raw=JSON.parse(await file.text())
    begin()
    film.load(raw);time=0
    commit();clearFilter();refresh(true)
    notify('场景项目已导入')
  }catch{before=null;notify('文件格式或场景不匹配，请选择当前场景导出的 JSON。')}
}
$('json').onclick=()=>download('TastePixel-'+activeWorld+'.json',JSON.stringify(film.save(),null,2),'application/json')
$('js').onclick=exportJS
$('html').onclick=exportHTML
$('sheet').onclick=()=>{
  const fs=frames(),cols=Math.min(8,fs.length),size=256
  const dest=canvas(cols*size,Math.ceil(fs.length/cols)*size),cell=canvas(size,size)
  const pen=dest.getContext('2d'),name=activeWorld+'-'+item.id+'-'+key()+'-'+fs.length+'f-256.png'
  fs.forEach((f,i)=>{
    paintLocal(cell,item,f,fit,.96)
    pen.drawImage(cell,(i%cols)*size,Math.floor(i/cols)*size)
  })
  dest.toBlob(blob=>{if(blob)download(name,blob);else notify('导出失败，请重试。')})
}
localize()
openPreview()
window.addEventListener('hashchange',openPreview)
requestAnimationFrame(animate)
