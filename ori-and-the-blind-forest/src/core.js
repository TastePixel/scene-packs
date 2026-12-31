// Ori and the Blind Forest · Moon Studios. Six drawings based on the selected stills.
globalThis.TastePixelScenes = (() => {
'use strict'
const scenes=Object.create(null)
const names={'waterfall-pool':'瀑布与碧潭','vine-crossing':'垂藤交锋','sulphur-pool':'金色洞池','thorn-pit':'荆棘深坑','mossy-boulder':'白苔斜桥','thorn-ledge':'荆棘窄道'}
const sizes=Object.fromEntries(Object.keys(names).map((id,i)=>[id,i?[3840,2160]:[1920,1080]]))
const featured=Object.fromEntries(Object.keys(names).map(id=>[id,['hero','sein']]))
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
  const layers=[],categories=[],ratio=sizes[sceneKey][0]/1920
  function add(id,name,category,x,y,w,h,paint,clips={},options={}){
    if(!/^[\w-]+$/.test(id)||layers.some(l=>l.id===id)) throw Error('图层 ID 异常 '+id)
    if(!categories.includes(category))categories.push(category)
    const ox=Math.floor(x*ratio),oy=Math.floor(y*ratio)
    const tile=canvasTile(Math.ceil((x+w)*ratio)-ox,Math.ceil((y+h)*ratio)-oy)
    const active=Object.keys(clips)[0]||'still', n=options.frames??24
    function draw(c,k,pose,{power=1}={}){
      c.save()
      c.translate(-ox,-oy);c.scale(ratio,ratio);c.lineJoin=c.lineCap='round'
      paint(c,pose/n,k==='still'?active:k,power)
      c.restore()
    }
    draw(tile.getContext('2d'),active,0)
    layers.push({id,name,type:categories.indexOf(category),origin:{x:ox,y:oy},tile,
      link:options.link||'',motion:{clips,active,n,ms:options.duration||3200,timings:options.timings,paint:draw,pad:Math.ceil((options.pad??0)*ratio)}})
  }
  scenes[sceneKey](add)
  const [width,height]=sizes[sceneKey]
  return {width,height,layers,categories}
}
