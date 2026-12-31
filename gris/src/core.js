// GRIS © Nomada Studio. TastePixel 根据用户回传的 17 幅静帧分层绘制并补作动作。
globalThis.TastePixelScenes = (() => {
'use strict'
const scenes=Object.create(null)
const names={"broken-hand":"碎裂的巨手","water-steps":"水中阶梯","open-water":"深海潜游","rose-tower":"云中高塔","lantern-perch":"灯顶驻足","tilted-tower":"红日与斜塔","wind-platforms":"风中高台","ink-chase":"墨影追逐","forest-friend":"林间小伙伴","hands-and-vines":"藤蔓与双手","red-bird":"红鸟与花园","open-palm":"蓝色掌心","light-tree":"水下光树","glowing-leaves":"幽蓝萤叶","cave-lantern":"洞窟方灯","desert-tree":"红沙孤树","walking-stone":"行走的红岩"}
const sizes={"broken-hand":[1920,1080],"water-steps":[1920,1080],"open-water":[1440,900],"rose-tower":[1920,1080],"lantern-perch":[2688,1242],"tilted-tower":[1920,1080],"wind-platforms":[1920,1080],"ink-chase":[1920,1080],"forest-friend":[1920,1080],"hands-and-vines":[1920,1080],"red-bird":[1920,1080],"open-palm":[1920,1080],"light-tree":[1920,1080],"glowing-leaves":[1920,1080],"cave-lantern":[1920,1080],"desert-tree":[1440,900],"walking-stone":[1440,900]}
const featured={"broken-hand":["hero"],"water-steps":["hero"],"open-water":["diver"],"rose-tower":["sprig-3","hero"],"lantern-perch":["hero"],"tilted-tower":["hero"],"wind-platforms":["flag","point","hero"],"ink-chase":["pursuit"],"forest-friend":["wanderer","bloom","hero"],"hands-and-vines":["hero"],"red-bird":["bird","tail","hero"],"open-palm":["hero"],"light-tree":["hero"],"glowing-leaves":["frond-11"],"cave-lantern":["light-1"],"desert-tree":["twig-3","hero"],"walking-stone":["leg-1","dial-1"]}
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
  const [width,height]=sizes[sceneKey]
  add('paper','水彩纸纹','光影',0,0,width,height,c=>grain(c,width,height))
  return {width,height,layers,categories}
}
// A repeatable paper tooth. Mask the fibres with low-frequency pigment blooms.
function grain(c,w,h){
  const r=rand(1611),t=canvasTile(512,512),ink=t.getContext('2d'),img=ink.createImageData(512,512)
  for(let i=0;i<img.data.length;i+=4){
    let z=(r()+r()+r()-1.5)
    img.data[i]=img.data[i+1]=img.data[i+2]=z>0?255:5
    img.data[i+3]=Math.min(37,Math.abs(z)*(r()>.99?43:10))
  }
  ink.putImageData(img,0,0)
  c.fillStyle=c.createPattern(t,'repeat')
  c.fillRect(0,0,w,h)
  for(let i=0;i<260;i++)glow(c,r()*w,r()*h,10+r()*70,10+r()*95,r()<.5?'#fff2e906':'#45224005')
  for(let i=0;i<850;i++)oval(c,r()*w,r()*h,r()*1.5,r()*2,r()<.5?'#230f3810':'#fffffd0b')
}
