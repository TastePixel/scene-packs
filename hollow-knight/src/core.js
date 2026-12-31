// Hollow Knight © Team Cherry. TastePixel 根据十八张用户提供的静帧绘制，补绘动作。
globalThis.TastePixelScenes = (() => {
'use strict'
const scenes = Object.create(null)
const names = {'dirtmouth':'德特茅斯','lake-of-unn':'乌恩之湖','city-of-tears':'泪水之城','crystal-peak':'水晶山峰','false-knight':'假骑士','white-palace':'白色宫殿',
  'grimm':'格林剧团', 'hive':'蜂巢', 'mushrooms':'真菌荒地', 'jellyfish':'雾之峡谷', 'monochrome':'黑白洞窟', 'arena':'愚人斗兽场', 'map':'荒地地图', 'charms':'护符收藏', 'dialogue':'遗物商人', 'blue-cave':'蓝蝶洞窟', 'paintmaster':'绘画大师', 'moss-charger':'巨型苔藓冲锋者'
}
const featured = {
  'dirtmouth':['hero','elder','wanderer','zote','moth-0'],
  'lake-of-unn':['hero','sentinel','lake-fly','foam'],
  'city-of-tears':['hero','arc','sentry','rain'],
  'crystal-peak':['hero','wake','miner','crystal-fly'],
  'false-knight':['false-knight','hero','arc','mace','mace-trail','gauntlet'],
  'white-palace':['hero','guard','wing-1','wing-2','vine-3'],
  'grimm':['grimm', 'hero'],
  'hive':['bee-lancer', 'guardian', 'hero', 'bee-0', 'pollen-1'],
  'mushrooms':['hero', 'crescent', 'spring-0', 'rebound', 'spore-2', 'plume'],
  'jellyfish':['jelly', 'watcher', 'hero', 'bubbles', 'nurse-0'],
  'monochrome':['giant', 'hero'],
  'arena':['gladiator', 'hero'],
  'map':['station'],
  'charms':['shell'],
  'dialogue':['lemm'],
  'blue-cave':['butterfly-1', 'hero', 'butterfly-0'],
  'paintmaster':['painter', 'hero'],
  'moss-charger':['charger', 'hero']
}
function path(c,svg,fill,stroke,width=3){
  const p = new Path2D(svg)
  if(fill){ c.fillStyle=fill; c.fill(p) }
  if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke(p) }
}
function oval(c,x,y,rx,ry,fill,stroke,width=3,angle=0){
  c.beginPath()
  c.ellipse(x,y,rx,ry,angle,0,Math.PI*2)
  if(fill){ c.fillStyle=fill; c.fill() }
  if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke() }
}
function glow(c,x,y,w,h,color){
  c.save()
  c.translate(x,y)
  c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color)
  c.fillStyle=color
  const css=c.fillStyle
  g.addColorStop(1,css.startsWith('#')?css.slice(0,7)+'00':css.startsWith('rgba')?css.replace(/[^,]+\)$/, '0)'):'transparent')
  c.fillStyle=g
  c.fillRect(-1,-1,2,2)
  c.restore()
}
function linear(c,x,y,a,b,colors){
  const g=c.createLinearGradient(x,y,a,b)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
}
function rand(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function canvasTile(w,h){
  const tile=document.createElement('canvas')
  tile.width=w; tile.height=h
  return tile
}
function build(sceneKey){
  const layers=[],categories=[]
  function add(id,name,category,x,y,w,h,paint,clips={},options={}){
    if(!/^[\w-]+$/.test(id)||layers.some(l=>l.id===id)) throw Error('图层 ID 异常 '+id)
    if(!categories.includes(category))categories.push(category)
    const ox=Math.floor(x),oy=Math.floor(y)
    const tile=canvasTile(Math.ceil(x+w)-ox,Math.ceil(y+h)-oy)
    const active=Object.keys(clips)[0]||'still', n=options.frames??24
    function draw(c,k,pose,{power=1}={}){
      c.save()
      c.translate(-ox,-oy);c.lineJoin=c.lineCap='round'
      paint(c,pose/n,k==='still'?active:k,power)
      c.restore()
    }
    draw(tile.getContext('2d'),active,0)
    layers.push({id,name,type:categories.indexOf(category),origin:{x:ox,y:oy},tile,
      link:options.link||'',motion:{clips,active,n,ms:options.duration||3200,paint:draw,pad:options.pad??0}})
  }
  scenes[sceneKey](add)
  if(['dirtmouth','lake-of-unn','city-of-tears','crystal-peak','false-knight','white-palace'].includes(sceneKey))cast(sceneKey,add)
  if(!['charms','dialogue'].includes(sceneKey))hud(sceneKey,add)
  const wide=sceneKey==='moss-charger'
  return {width:wide?2500:1920,height:wide?1047:1080,layers,categories}
}
