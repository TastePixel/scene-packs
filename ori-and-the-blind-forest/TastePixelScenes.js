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

// 各场景共用播放时钟和项目格式，使用画布自身的像素坐标。
function createStage(sceneKey){
  const {width,height,layers,categories}=build(sceneKey)
  const revision='tp-ori-and-the-blind-forest-1.1.0-'+sceneKey
const fixed='still'
const choices=['day','dusk','rain']
const copy=o=>JSON.parse(JSON.stringify(o))
const ids=new Map()
const fields=['ms','pose','power','dx','dy','angle','opacity']
const ranges={ms:[40,5000],power:[0,2],dx:[-1000,1000],dy:[-1000,1000],angle:[-180,180],opacity:[0,100]}
const settings={x:[-4096,4096],y:[-2304,2304],scale:[.25,3],rate:[.25,3],phase:[0,60000],rotation:[-180,180]}

function frameDefaults(item,key){
  const {motion}=item
  const n=key===fixed?1:motion.n, ms=motion.timings?.[key]??motion.ms
  return Array.from({length:n},(_,pose)=>({ms:key===fixed?1000:Math.round((pose+1)*ms/n)-Math.round(pose*ms/n),pose,power:1,dx:0,dy:0,angle:0,opacity:100}))
}
function defaults(t){
  const {id,motion}=t
  const active=motion.active??fixed
  if(!Object.hasOwn(t.names,active))throw Error(id+' 缺少默认动作 '+active)

  return {x:t.origin.x,y:t.origin.y,visible:true,flip:false,scale:1,rotation:0,rate:1,
    loop:true,active,phase:0,tracks:{}}
}

for(const [n,t] of layers.entries()){
  t.order=n;ids.set(t.id,t)
  t.names={...t.motion.clips,still:'静止'}
  t.defaults=Object.fromEntries(Object.keys(t.names).map(k=>[k,frameDefaults(t,k)]))
  t.initial=defaults(t)
  t.cfg=copy(t.initial)
}
let weather='day'
const frames=(t,key=t.cfg.active)=>t.cfg.tracks[key]||t.defaults[key]
const duration=fs=>fs.reduce((n,f)=>n+f.ms,0)
const span=t=>duration(frames(t))
function stateAt(t,ms){
  const c=t.cfg,list=frames(t),total=duration(list)
  const elapsed=Math.max(0,(ms-(t.started??0))*c.rate+c.phase)
  const time=c.loop?elapsed:Math.min(elapsed,total-1)
  const local=time%total
  let start=0,index=0
  while(index<list.length-1&&start+list[index].ms<=local)start+=list[index++].ms
  return {index,frame:list[index],time,local,start,total}
}
function resetItem(t){
  t.cfg=copy(t.initial)
  t.stamp='';t.started=0
}
function save(){
  const items={}
  for(const t of layers)if(JSON.stringify(t.cfg)!==JSON.stringify(t.initial))items[t.id]=copy(t.cfg)
  return {version:revision,weather,items}
}
function check(condition){if(!condition)throw Error('项目数据不匹配')}
function num(n,range,integer=true){
  check(Number.isFinite(n)&&n>=range[0]&&n<=range[1]&&(!integer||Number.isInteger(n)))
  return n
}
function bool(value){check(typeof value==='boolean');return value}
function readItem(t,input) {
  const c=copy(t.initial)
  for(const k of Object.keys(settings))c[k]=num(input[k],settings[k],k!=='rate'&&k!=='scale')
  for(const k of ['loop','flip','visible'])c[k]=bool(input[k])
  check(input.tracks&&typeof input.tracks==='object'&&!Array.isArray(input.tracks))
  check(typeof input.active==='string'&&Object.hasOwn(t.names,input.active))
  c.active=input.active
  for(const [key,entries] of Object.entries(input.tracks)){
    check(Object.hasOwn(t.names,key)&&Array.isArray(entries)&&entries.length>=1&&entries.length<=32)
    c.tracks[key]=entries.map(o=>{
      const f={}
      for(const k of fields)f[k]=num(o[k],k==='pose'?[0,t.defaults[key].length-1]:ranges[k],k!=='power')
      return f
    })
  }
  return c
}
function load(raw){
  check(raw.version===revision&&choices.includes(raw.weather)&&raw.items&&typeof raw.items==='object'&&!Array.isArray(raw.items))
  const next=new Map()
  for(const [id,cfg] of Object.entries(raw.items)){
    check(ids.has(id))
    next.set(id,readItem(ids.get(id),cfg))
  }
  weather=raw.weather
  for(const t of layers){t.cfg=next.get(t.id)||copy(t.initial);t.stamp='';t.started=0}
}
function padding(t,key=t.cfg.active){
  if(key===fixed)return 0
  return t.motion.pad??96
}
function drawPose(ctx,t,f) {
  const key=t.cfg.active
  if(key===fixed||f.power===0||f.pose===0&&key===t.motion.active)ctx.drawImage(t.tile,0,0)
  else t.motion.paint(ctx,key,f.pose,{power:f.power})
}
function getSprite(t,f){
  const c=t.cfg
  if(c.active===fixed)return {tile:t.tile,pad:0}
  const tag=[c.active,f.pose,f.power].join(':')
  if(tag!==t.stamp){
    const pad=padding(t)
    if(!t.cache||t.cache.pad!==pad) {
      const tile=document.createElement('canvas')
      tile.width=t.tile.width+pad*2;tile.height=t.tile.height+pad*2
      t.cache={pad,tile}
    }
    const tile=t.cache.tile,ctx=tile.getContext('2d')
    ctx.clearRect(0,0,tile.width,tile.height)
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(pad,pad)
    drawPose(ctx,t,f)
    ctx.restore()
    t.stamp=tag
  }
  return t.cache
}
function transform(ctx,t,f){
  const c=t.cfg
  ctx.translate(f.dx,f.dy)
  ctx.globalAlpha*=f.opacity/100
  const cx=Math.floor(t.tile.width/2),cy=Math.floor(t.tile.height/2)
  ctx.translate(cx,cy);ctx.rotate((f.angle+c.rotation)*Math.PI/180)
  ctx.scale(c.scale*(c.flip?-1:1),c.scale);ctx.translate(-cx,-cy)
}
function renderFrame(ctx,t,f){
  ctx.save();ctx.imageSmoothingEnabled=true
  transform(ctx,t,f)
  drawPose(ctx,t,f)
  ctx.restore()
}
function season(ctx,ms){
  if(weather==='day')return
  ctx.fillStyle=weather==='rain'?'#30497455':'#31144460'
  ctx.fillRect(0,0,width,height)
  if(weather==='rain'){
    ctx.strokeStyle='#d8edff66';ctx.lineWidth=1.6;ctx.beginPath()
    for(let j=0;j<170;j++){
      const y=(j*131+ms*(.62+j%4*.09))%(height+80)-50
      const x=(j*547+width-y*.11)%width
      ctx.moveTo(x,y);ctx.lineTo(x-3,y+27)
    }
    ctx.stroke()
  } else glow(ctx,width*.5,height*.76,width*.54,height*.38,'#fe926235')
}
function group(t){
  return !t.link?[]:layers.filter(l=>l.link===t.link)
}
// Keep unique details on their own tracks. Map shared clips only when the partner has them.
function sync(t,k,now=0){
  for (const part of group(t)){
    const c=part.cfg
    if(Object.hasOwn(part.names,k))c.active=k
    else c.active=part.initial.active
    c.loop=t.cfg.loop;c.rate=t.cfg.rate;c.phase=t.cfg.phase;part.started=now
  }
}
function draw(ctx,ms=0,{solo=null,pose=null,plain=false}={}){
  ctx.save();ctx.imageSmoothingEnabled=true
  ctx.clearRect(0,0,width,height)
  for(const t of layers) {
    t.inverse=null
    if(solo?solo!==t.id:!t.cfg.visible)continue
    const current=stateAt(t,ms),f=pose||current.frame
    ctx.save()
    ctx.translate(t.cfg.x,t.cfg.y)
    transform(ctx,t,f)
    const sprite=getSprite(t,f)
    t.inverse=ctx.getTransform().inverse()
    t.last=sprite
    t.lastOpacity=f.opacity
    ctx.drawImage(sprite.tile,-sprite.pad,-sprite.pad)
    ctx.restore()
  }
  if(!plain&&!solo)season(ctx,ms)
  ctx.restore()
}
function hit(x,y){
  x=Math.floor(x)+.5;y=Math.floor(y)+.5
  for(let j=layers.length-1;j>=0;j--){
    const t=layers[j],m=t.inverse
    if(!m||!t.lastOpacity)continue
    const {tile,pad}=t.last
    const u=Math.floor(m.a*x+m.c*y+m.e)+pad,v=Math.floor(m.b*x+m.d*y+m.f)+pad
    if(u>=0&&v>=0&&u<tile.width&&v<tile.height&&tile.getContext('2d').getImageData(u,v,1,1).data[3]>120)return t
  }
}
return {key:sceneKey,group,sync,width,height,layers,ids,categories,frames,span,stateAt,duration,draw,hit,renderFrame,padding,save,load,resetItem,
  get weather(){return weather},set weather(v){check(choices.includes(v));weather=v}}
}

// A periodic field of directional brush marks, generated once at load time.
let mineral
function stoneField(){
  if(mineral)return mineral
  const random=rand(9893),tile=canvasTile(768,768),brush=tile.getContext('2d')
  const grid=Float32Array.from({length:256*256},()=>random()*2-1)
  function field(x,y,n){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
    const a=i&(n-1),b=(i+1)&(n-1),l=(j&(n-1))<<8,h=((j+1)&(n-1))<<8
    return (grid[l+a]*(1-u)+grid[l+b]*u)*(1-v)+(grid[h+a]*(1-u)+grid[h+b]*u)*v
  }
  const img=brush.createImageData(768,768)
  for(let j=0,k=0;j<768;j++)for(let i=0;i<768;i++,k+=4){
    const u=i/768,v=j/768,d=field(8*u,8*v,8),x=u+d*.023,y=v+field(16*u,16*v,16)*.018
    let z=field(x*16,y*16,16)*.46+field(x*32,y*32,32)*.32+field(x*64,y*64,64)*.2+field(x*128,y*128,128)*.15+(random()-.5)*.19
    const t=128+z*92
    img.data[k]=t;img.data[k+1]=t;img.data[k+2]=t;img.data[k+3]=255
  }
  brush.putImageData(img,0,0)
  for(let i=0;i<7500;i++){
    const x=random()*768,y=random()*768,w=1+random()**3*18
    oval(brush,x,y,w,.4+random()*w*.34,random()<.5?'#efefef15':'#16161617',null,0,field(x/64,y/64,16)*1.9)
  }
  return mineral=tile
}
function surface(c,svg,x,y,w,h,seed,intensity=1){
  const r=rand(seed)
  c.save()
  c.clip(new Path2D(svg))
  c.translate(x,y)
  c.globalCompositeOperation='overlay'
  c.globalAlpha*=Math.min(1,.85*intensity)
  const p=c.createPattern(stoneField(),'repeat')
  p.setTransform(new DOMMatrix().translate(r()*768,r()*768).scale(.62+r()*.44,.46+r()*.52))
  c.fillStyle=p;c.fillRect(0,0,w,h)
  c.restore()
}
function haze(c,x,y,rx,ry,color,seed){
  const r=rand(seed)
  c.save()
  c.globalAlpha*=.58
  glow(c,x,y,rx,ry,color)
  c.globalAlpha*=.42
  for(let i=0;i<14;i++){
    const t=r()*Math.PI*2,d=Math.sqrt(r())*.66,s=.19+r()*.4
    glow(c,x+Math.cos(t)*rx*d,y+Math.sin(t)*ry*d,rx*s,ry*s,color)
  }
  c.restore()
}

// Local origin is the point of contact. Limb joints move relative to the pelvis.
function ori(add,x,y,height,face,pose,lightX,lightY,slope=0){
  const clips={idle:'驻足呼吸',fall:'腾空下落',run:'轻跑',leap:'起跳落地'}
  const actions={[pose]:clips[pose],...clips},s=height/100,link='ori-sein'
  const tau=2*Math.PI, {sin,cos}=Math
  const duration={idle:2600,run:1000,fall:1650,leap:1450}
  const opts={link,frames:24,duration:duration[pose],timings:duration,pad:Math.ceil(.67*height)}
  function arc(k,u,v){
    if(k==='leap'){
      const t=Math.max(0,Math.min(1,(u-.125)/.66))
      return (4*Math.sin(2*tau*u)*(u<.125||u>.785?1:0)-204*t*(1-t))*v
    }
    return k==='fall'?v*10*sin(u*tau):0
  }
  add('hero','奥日','角色',x-height*.86,y-height*1.71,height*1.72,height*1.98,(c,u,k,v)=>{
    const a=tau*u,run=k==='run',jump=k==='leap',air=k==='fall'||jump&&u>=.125&&u<.785
    const hill=run&&slope>0, wave=sin(a)*v, beat=sin(2*a)*v, turn=cos(a)*v
    const curl=jump&&!air?Math.max(0,cos(a-.65))*v:0
    const py=(air?-38:hill?-28:run?-23:-25)+(run?2.3*beat:wave)+5*curl
    const shoulder=air?1:hill?12:run?4+beat:6
    const neck=py+(air?-13:hill?-20:run?-21:-22)+2*curl
    const wind=sin(a-.6)*v
    c.translate(x,y+arc(k,u,v)*s);c.scale(face*s,s)
    const white='#fffefd',cold='#ccdcff'
    const coat=(x1,y1,x2,y2,near=true)=>linear(c,x1,y1,x2,y2,near?[cold,'#efeaff',white,white]:['#ccdbff','#e7efff','#f6faff'])
    const stroke=(d,w,ink)=>path(c,d,null,ink,w)
    glow(c,shoulder,neck+2,62,64,'#8ed5ff67')
    glow(c,shoulder,neck+3,40,45,'#dae2ff59')
    if(!air){c.save();c.rotate(Math.atan(hill?slope:0));glow(c,0,0,31,3,'#fcffff83');c.restore()}
    c.lineCap=c.lineJoin='round'
    c.shadowColor='#d1edff90';c.shadowBlur=2.4*s
    // Draw the tail behind the pelvis, with delayed motion at the tip.
    c.save();c.translate(-2,py);c.rotate((hill?.35:0)+.075*wind)
    const tail=coat(-12,6,-12,-9)
    if(air){
      stroke('M0 3 C-26 3 -13 -25 -20 -40 Q-24 -53 -10 -51',3.1,tail)
      path(c,'M-17 -49 Q-17 -56 -9 -52 L-6 -55 Q-6 -47 -17 -49',white)
    }else if(hill){
      stroke('M-1 0 Q-13 17 -28 6 Q-32 2 -30 -2',4,tail)
      path(c,'M-30 6 Q-39 -2 -28 -4 Q-24 -3 -27 1 Q-31 0 -30 6',white)
    }else{
      const h=run?-11+3*wind:-26+4*wave
      c.beginPath();c.moveTo(-1,1);c.bezierCurveTo(-10,11,-20,4,-24,h+6);c.quadraticCurveTo(-30,h-6,-36,h)
      c.strokeStyle=tail;c.lineWidth=3.2;c.stroke()
      c.translate(-36,h)
      path(c,'M6 -3 C-1 -7 -6 -2 -4 2 Q-1 6 1 1 Q1 -2 6 -3',white)
    }
    c.restore()
    // Knee, ankle and toe in contact space. Each foot travels through one stride.
    const steps=[[17,-15,9,-9,15,0],[10,-13,3,-7,8,0],[3,-11,-5,-6,0,0],[-3,-10,-12,-7,-7,0],[-7,-11,-16,-6,-14,0],[-7,-11,-18,-12,-20,-5],[-4,-10,-14,-12,-16,-2],[0,-10,-10,-12,-14,-3],[7,-12,-5,-13,-8,-5],[13,-15,1,-11,-2,-3],[18,-17,7,-10,4,-2],[19,-16,11,-9,10,-1]]
    function stride(q){
      const f=12*q,i=Math.floor(f),z=f-i
      return steps[i].map((p,j)=>{
        const l=steps[(i+11)%12][j],r=steps[(i+1)%12][j],rr=steps[(i+2)%12][j]
        return p+.5*z*((r-l)+z*(2*l-5*p+4*r-rr+z*(3*(p-r)+rr-l)))
      })
    }
    function foot(side){
      const near=side>0
      let [kx,ky,ax,ay,tx,ty]=run?stride((u+(near?0:.5))%1):air?
        (near?[12,-32+3*wave,4,-23+4*wave,9,-16+5*wave]:[-3,-20,-1,-11+wave,-3,-1+wave]):
        (near?[14,-15,8,-7,17,0]:[-4,-12,-15,-10,-15,0])
      if(hill){
        const back=Math.max(0,-tx/16)
        kx-=5*back;ax-=7*back;tx-=6*back
        ky+=kx*slope-4;ay+=ax*slope-1;ty+=tx*slope
      }
      const ink=near?'#f7f7ff':'#dae3ff'
      const dx=kx-2*side,dy=ky-py
      c.save();c.translate(2*side,py)
      c.rotate(Math.atan2(dy,dx));c.scale(Math.hypot(dx,dy)/16,1)
      path(c,'M-3 0 Q-1 -6 6 -5 Q13 -4 18 -2 Q20 1 17 3 Q8 6 0 4Z',ink)
      c.restore()
      c.beginPath();c.moveTo(kx,ky)
      c.quadraticCurveTo(kx-.65*(kx-ax),ky+.38*(ay-ky),ax,ay)
      c.strokeStyle=ink;c.lineWidth=4.4;c.stroke()
      c.save();c.translate(ax,ay);c.rotate(Math.atan2(ty-ay,tx-ax))
      c.scale(Math.hypot(tx-ax,ty-ay)/10,1)
      path(c,'M-2 -1 Q1 -4 6 -1 L11 -1 Q13 1 9 1.3 Q2 3 -1 2Z',ink)
      c.restore()
    }
    foot(-1)
    function arm(side){
      const near=side>0,w=-side*turn
      const dx=run?-side*4+20*w:side*(air?20:19)+wave*2
      const dy=run?18+w*4-6*Math.abs(turn)-(hill&&near?9:0):air?14+2*side*wave:near?16+wave:10-wave
      const ink=near?'#f8f8ff':'#e1eaff'
      c.save();c.translate(shoulder+side*2,neck+3)
      c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(dx*.43,dy*.09,dx*.98,dy*.42+(run?6*w:0),dx,dy)
      c.strokeStyle=ink;c.lineWidth=6.2;c.stroke()
      c.translate(dx,dy);c.scale(dx<0?-1:1,1);c.rotate(-.24+wave*.1)
      path(c,'M-3 -3 C-5 -2 -7 1 -5 5 Q-4 7 -3 5 L-2 3 Q-1 6 -3 7 Q-4 9 -1 9 Q1 9 2 6 Q4 10 5 6 Q7 2 3 -3Z',ink)
      c.restore()
    }
    arm(-1)
    c.save();c.translate(0,py);c.rotate(Math.atan2(shoulder,py-neck))
    const torso=coat(-9,2,6,-14)
    c.scale(1,Math.hypot(shoulder,py-neck)/21)
    path(c,'M-3 -26 Q-9 -19 -8 -4 Q-8 8 4 5 C12 2 5 -10 6 -20 L3 -26Z',torso)
    c.restore()
    foot(1);arm(1)
    c.save()
    c.translate(shoulder+(air?4:hill?13:run?9:7),neck+(air?-10:run?-11:-19))
    c.rotate((air?.32:run?-.05:-.38)+.055*wave)
    // The far ear tilts back while the narrow front feeler stays above the brow.
    c.save();c.translate(-11,7)
    c.rotate((air?.56:hill?-.11:run?-.02:-.49)+.08*wind)
    path(c,'M-2 3 C-12 -6 -29 -11 -29 -46 Q-15 -37 -11 -29 Q-4 -14 -2 3Z',coat(-21,2,-25,-38))
    path(c,'M-7 -6 Q-20 -16 -25 -37 Q-11 -21 -7 -6','#edcbf26b')
    c.restore()
    c.save();c.rotate((air?.09:hill?-.06:run?.03:-.69)+.04*wind)
    path(c,'M1 -8 Q1 -23 -7 -43 L-8 -26 Q-11 -27 -13 -31 Q-13 -19 -5 -12 L-7 -7Z',white)
    if(!air&&!run)c.rotate(.37)
    path(c,'M6 -9 C9 -16 6 -22 10 -30 C9 -23 14 -18 9 -7Z',white)
    c.restore()
    path(c,'M9 4 Q11 -8 7 -11 C0 -17 -15 -14 -17 -3 Q-21 5 -10 10 C-5 13 6 13 9 9 Q12 7 9 4Z',coat(-17,10,3,-7))
    oval(c,9.3,5.6,1.39,.87,'#6676a9')
    stroke('M7 9 Q6 10 3 9.6',.6,'#747fab7a')
    const eye=k==='idle'?(u===.875?.5:3.05):4.2
    c.shadowBlur=0
    oval(c,0,0,k==='idle'?2.69:3.68,eye,'#34437d',null,0,.33)
    if(eye>1){
      oval(c,-.32,-.23,eye*.61,eye*.70,'#243464',null,0,.25)
      oval(c,.9,-.63,1.23,1.55,'#ffffff')
      oval(c,-1.2,2.1,.77,.55,'#96d7ff')
    }
    c.restore()
  },actions,opts)
  add('sein','赛安','角色',lightX-height*.95,lightY-height*1.48,height*1.9,height*2.48,(c,u,k,v)=>{
    const t=tau*u,angle=sin(t)*v,reach=k==='run'?17:k==='fall'?5:9
    c.translate(lightX+s*angle*reach,lightY+s*(v*(k==='run'?3:5)*sin(2*t)+arc(k,u,v)*.68))
    c.scale(s,s)
    glow(c,0,0,56,57,'#378effab')
    glow(c,0,0,25,25,'#47eaffec')
    glow(c,0,0,14,14,'#f4fffe')
    c.rotate(angle+(k==='leap'?v*sin(t*2)*.8:0))
    for(let i=0;i<3;i++){
      c.rotate(tau/3)
      path(c,'M-7 3 Q-16 -8 0 -7 Q8 -7 5 -14 Q12 -7 0 -4 Q-10 -4 -7 3','#d4feffcd')
    }
    oval(c,0,0,4.5+angle,4.3+angle,"#fff")
  },actions,opts)
}

// The same brittle, translucent spines recur on the seed pod and the bramble banks.
const vTau=Math.PI*2
function vSpike(c,x,y,a,s,ink,edge,shade,bend=0){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
  c.transform(1,0,bend,1,0,0)
  path(c,'M-.62 .06Q-.17 -.1 0 -1Q.13 -.18 .65 .11Q0 -.04 -.62 .06',linear(c,0,-1,0,.07,[edge,ink,shade]))
  path(c,'M0 -1 Q.12 -.22 .59 .1L.18 .17Z',shade)
  path(c,'M-.49 .03Q-.18 -.07 0 -1Q-.04 -.17 -.49 .03',edge)
  c.restore()
}
function vSpore(add){
  add('spore','荆刺孢子','生物',1600,230,366,348,(c,u,k,p)=>{
    const beat=Math.sin(u*vTau)*p, unfurl=(1-Math.cos(u*vTau))*.5*p
    c.translate(1779,458)
    glow(c,0,-2,161,134,'#fe45dd8c')
    c.scale(1+.03*beat,1-.04*beat)
    c.rotate(k==='roll'?-vTau*u*p:.045*beat)
    c.translate(0,-31)
    const r=rand(394)
    for(let i=0;i<16;i++){
      const a=vTau*i/16-.19+.13*r()
      const len=13+19*r()+([0,2,13].includes(i)?27:0)+(k==='open'?10*unfurl:0)
      vSpike(c,Math.sin(a)*78,-Math.cos(a)*52,a,len,'#ea74cb','#fff6ff','#833d89',r()*.45-.2)
    }
    oval(c,0,6,90,62,linear(c,0,-63,0,71,['#da9ed7','#7c315d','#301333','#a41e73']))
    for(let i=0;i<32;i++){
      const a=i%13*vTau/13+.16*r(),d=i<13?.87:i<23?.58:.32
      const x=d*82*Math.sin(a),y=4-d*62*Math.cos(a)
      const w=10+r()*19
      oval(c,x,y,w,w*.9,linear(c,x,y-w,x+w*.2,y+w,['#cc84cc','#60245f','#320d44','#6f254c']),null,0,a)
      glow(c,x-3,y+5,w*.9,w*.69,i%3?'#fa528aa1':'#d477c28a')
      glow(c,x-3,y-w*.78,w*.72,4,'#ffe7ff9a')
      if(i<13) vSpike(c,x,y,a+.41*r(),12+r()*16+unfurl*4,'#7c3b72','#ffb6ed','#330f3c',r()*.5)
    }
    for(let j=0;j<120;j++){
      const a=r()*vTau,d=Math.sqrt(r()),x=Math.sin(a)*82*d,y=Math.cos(a)*61*d
      glow(c,x,y,7+r()*24,3+r()*14,r()<.4?'#4530739f':'#ad428249')
    }
    c.globalCompositeOperation='lighter'
    for(let j=0;j<40;j++){
      const a=r()*2.8-1.4,d=.9+.16*r()
      oval(c,Math.sin(a)*80*d,-Math.cos(a)*63*d,4+r()*8,1+r()*3,'#9dacff40',null,0,a)
    }
    glow(c,-18,12,56,46,'#ff405c55')
    glow(c,24,24,31+7*beat,31,'#ff729453')
    glow(c,0,-50,102,42,'#89acf875')
    glow(c,4,28,56,38,'#fc6e978f')
    for(let j=0;j<28;j++){
      const a=r()*2.6-1.3
      glow(c,Math.sin(a)*81,-Math.cos(a)*59,7+9*r(),5+r()*7,'#898bff82')
    }
    glow(c,0,62,102,27,'#df036b52')
    c.globalCompositeOperation='source-over'
    glow(c,-14,-6,107,89,'#71265079')

  },{open:'舒展尖刺',roll:'原地滚动'},{frames:24,duration:2580,pad:35})
}

// Fractured basalt, with sparse flecks of reflected light on the upper facets.
function vStone(c,x,y,w,h,base,light,r,angle=0){
  c.save();c.translate(x,y);c.rotate(angle)
  const shape=new Path2D()
  for(let i=0;i<10;i++){
    const a=i*vTau/10, len=.7+r()*.38
    shape.lineTo(w*len*Math.sin(a),-h*len*Math.cos(a))
  }
  shape.closePath()
  c.clip(shape)
  c.fillStyle=linear(c,w*.3,-h,w*.06,h,[light,base,'#010107ba']);c.fill(shape)
  for(let j=0;j<14;j++){
    const u=w*(2*r()-1),v=h*(2*r()-1),s=.12+r()*.81
    c.fillStyle=r()>.48?'#00000d25':'#b3bbff0d'
    c.beginPath();c.moveTo(u,v);c.lineTo(u+w*s,v-h*s*.23)
    c.lineTo(u+w*s*(1-r()*.42),v+h*s*(r()-.3));c.lineTo(u-w*r()*.4,v+h*r()*.48);c.fill()
  }
  c.restore()
}
function vShelf(c,d,box,fill,seed,factor=1){
  const [x,y,w,h]=box,r=rand(seed)
  c.save()
  path(c,d,fill);c.clip(new Path2D(d))
  for(let i=0;i<Math.ceil(w*h/2400);i++){
    const a=x+r()*w,b=y+r()*h,z=r()**2*55+12
    c.save();c.globalAlpha*=factor*(.12+r()*.48)
    vStone(c,a,b,z,z*(.38+r()*.64),'#0d0c14','#8277aa75',r,r()*2-1)
    c.restore()
  }
  c.restore()
  surface(c,d,x,y,w,h,seed,factor*.7)
}
function vWeb(add,i,x,y,rx,ry,alpha,twist=0){
  add('web-'+i,'蛛网 '+i,'植被',x-rx*1.3,y-ry*1.32,rx*2.6,ry*2.64,c=>{
    const r=rand(447*i)
    c.save();c.translate(x,y);c.scale(rx/100,ry/100);c.globalAlpha=alpha*.85
    const strands=14,points=[]
    for(let j=0;j<strands;j++){
      const a=j*vTau/strands+twist+.18*r(),d=75+42*r()
      points.push([d*Math.cos(a),d*Math.sin(a),r()*11-5])
    }
    const ink='#bbc1ff85'
    for(let j=0;j<strands;j++){
      const [ax,ay,o]=points[j], [bx,by]=points[(j+1)%strands]
      path(c,'M0 0Q'+(ax*.5+o)+' '+(ay*.5+o)+' '+ax+' '+ay,null,ink,.4+r())
      for(let m=1;m<12;m++){
        if(r()<.15)continue
        const scale=m/10, sag=.7+.19*r()
        c.beginPath();c.moveTo(ax*scale,ay*scale)
        c.quadraticCurveTo((ax+bx)*sag*.5*scale,(ay+by)*sag*.5*scale,bx*scale,by*scale)
        c.strokeStyle=ink;c.lineWidth=.3+.8*r();c.stroke()
        if(r()<.11)oval(c,ax*scale,ay*scale,1,1,'#bfe6ff')
      }
    }
    for(let j=0;j<28;j++){
      const [ax,ay]=points[Math.floor(r()*strands)], [bx,by]=points[Math.floor(r()*strands)]
      c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(ax*.2,by*.2,bx,by)
      c.strokeStyle='#a0afff55';c.lineWidth=.37;c.stroke()
    }
    if(i>=3 && i<=6){
      for(let j=0;j<84;j++){
        const a=vTau*r(),z=58+26*r(),x=Math.cos(a)*z,y=Math.sin(a)*z
        glow(c,x,y,12,13,'#758aff35')
      }
    }
    c.restore()
    vDefocus(c,3,.25)
  })
}
// The curved seams between individual knots carry the highlights.
function vBriars(add,i,points,scale,shade,mid,light,alpha=1){
  const x=points.map(v=>v[0]),y=points.map(v=>v[1]),pad=80*scale
  const a=Math.min(...x),b=Math.min(...y)
  add('bramble-'+i,'棘藤 '+i,'植被',a-pad,b-pad,Math.max(...x)-a+pad*2,Math.max(...y)-b+pad*2,c=>{
    const r=rand(302*i+603),knots=[]
    for(let j=1;j<points.length;j++){
      const [ox,oy]=points[j-1],dx=points[j][0]-ox,dy=points[j][1]-oy
      const steps=Math.ceil(Math.hypot(dx,dy)/(17*scale))
      for(let v=0;v<steps;v++)knots.push([ox+dx*v/steps,oy+dy*v/steps,Math.atan2(dy,dx)])
    }
    for(let l=1;l>=0;l--){
      for(const [px,py,angle] of knots){
        c.save();c.globalAlpha=alpha*(l?.67:1)
        c.translate(px,py);c.rotate(angle);c.scale(scale,scale)
        c.translate(r()*8-4,l*18+r()*18-9)
        const bright=r()<.2?mid:light
        const rr=8+r()*11
        oval(c,0,0,rr,rr,linear(c,0,-rr,0,rr,[bright,mid,shade,shade]))
        oval(c,-2,1,rr*.65,rr*.65,shade)
        glow(c,-1,3,rr*.62,rr*.58,mid)
        for(let j=0;j<4;j++){
          const a=-1.3+j*.78+r()*.5
          c.save();c.rotate(a);c.translate(0,-rr+4)
          const len=9+r()*25
          vSpike(c,0,1,r()*.7-.3,len,mid,bright,shade,r()*.53-.22)
          path(c,'M-8 1 Q-1 -5 8 2 Q3 0 1 5 Q-1 0 -8 1',r()>.57?bright:mid)
          c.restore()
        }
        for(let j=0;j<11;j++)oval(c,r()*32-16,r()*23-14,r()*3,r()*2,r()<.5?'#07001650':'#ffe2e020',null,0,r()*3)
        c.restore()
      }
    }
    vDefocus(c,5,.38)
  })
}
function vDrape(add,i,x,y,len,color,scale=1){
  add('leaf-strand-'+i,'悬叶 '+i,'植被',x-50*scale,y-15,100*scale,len+42,(c,u,k,p)=>{
    c.translate(x,y);c.transform(1,0,p*.037*Math.sin(u*vTau),1,0,0)
    const r=rand(i*394)
    c.beginPath()
    for(let y=0;y<len;y+=5)c.lineTo(Math.sin(y*.055+i)*6,y)
    c.strokeStyle=color;c.lineWidth=2.4*scale;c.stroke()
    for(let y=4;y<len;y+=7*scale){
      for(const dir of [-1,1]){
        const x=Math.sin(y*.055+i)*6
        c.save();c.translate(x,y);c.scale(dir*scale,scale)
        c.rotate(r()*.89-.3)
        const d=8+r()*13
        path(c,'M0 0 Q'+d+' -5 '+d+' 13 Q4 10 0 0',color)
        path(c,'M0 0 Q'+d+' -5 '+d+' 13 Q11 4 0 0','#ceccff10')
        c.restore()
      }
    }
  },{sway:'藤叶摇曳'},{duration:3700+i*163,frames:20,pad:8})
}
function vFungus(add,i,x,y,h,cap){
  add('mushroom-'+i,'洞穴菇 '+i,'植被',x-h,y-h*1.16,h*2,h*1.3,(c,u,k,p)=>{
    c.save();c.translate(x,y);c.scale(h,h);c.transform(1,0,.05*p*Math.sin(u*vTau),1,0,0)
    path(c,'M-.13 0Q-.17 -.29 -.08 -.57L.17 -.6Q.07 -.33 .23 -.05Z',linear(c,-.16,0,.21,0,['#ab6478','#4f283b','#a4536e']))
    oval(c,-.09,-.48,.52,.11,'#4a2139')
    path(c,'M-.62 -.46 C-.64 -.87 -.42 -1.09 -.01 -.99 C.26 -.97 .43 -.75 .44 -.51 Q-.04 -.59 -.62 -.46',linear(c,0,-1,0,-.46,['#c790aa',cap,'#873e55']))
    glow(c,-.35,-.75,.19,.22,'#ffd4dc57')
    c.restore()
  },{nod:'菌盖轻摆'},{duration:4100+i*120,frames:14,pad:4})
}
function vSparks(add,i,x,y,w,h,col,num,link=''){
  add('mist-drops-'+i,'荧光孢尘 '+i,'特效',x,y,w,h,(c,u,k,p)=>{
    const r=rand(i*915)
    for(let j=0;j<num;j++){
      const t=(r()+u)%1,size=r()*2.3+.48
      const a=x+16+r()*(w-32)+p*6*Math.sin(vTau*t+j),b=y+h-14-t*(h-28)
      c.save();c.globalAlpha=Math.sin(t*Math.PI)*(.38+.62*r())
      glow(c,a,b,size*4,size*4,col+'69')
      oval(c,a,b,size*.7,size,col,null,0,.46)
      c.restore()
    }
  },{rise:'向上飘散'},{duration:3940+i*891,frames:31,pad:12,link})
}

// Put a layer out of focus without losing its independent silhouette.
function vDefocus(c,spread,mix,opaque=false){
  const w=c.canvas.width,h=c.canvas.height
  const fog=canvasTile(Math.ceil(w/spread),Math.ceil(h/spread))
  const ctx=fog.getContext('2d')
  ctx.imageSmoothingQuality='medium'
  ctx.filter='blur(0.82px)'
  ctx.drawImage(c.canvas,0,0,fog.width,fog.height)
  c.save();c.resetTransform()
  if(mix===1&&!opaque)c.clearRect(0,0,w,h)
  c.globalAlpha=mix
  c.drawImage(fog,0,0,w,h)
  c.restore()
}

// +scene waterfall-pool
// Coordinates follow the grassy lip of the island, with the waterline at y=648.
scenes['waterfall-pool']=add=>{
  const tau=2*Math.PI, {sin,cos}=Math
  const wash=(c,y,b,...colors)=>linear(c,0,y,0,b,colors)
  function fern(c,x,y,w,h,col,seed,lean=0){
    const r=rand(seed)
    for(let i=0;i<w/1.8;i++){
      const a=x+(r()-.5)*w,l=h*(.2+.8*r()),s=lean*l+(r()-.5)*l*.48
      c.beginPath();c.moveTo(a-3,y)
      c.bezierCurveTo(a+s*.75,y-l*.4,a+s*.3-4,y-l*.7,a+s,y-l)
      c.quadraticCurveTo(a+s*.48+6,y-l*.56,a+3,y)
      c.fillStyle=col[i%col.length];c.fill()
    }
  }
  function stone(c,d,box,fill,seed){
    const [x,y,w,h]=box,r=rand(seed)
    path(c,d,fill)
    surface(c,d,x,y,w,h,seed,.74)
    const boundary=new Path2D(d)
    // Chipped ledges, kept on the same layer as the rock.
    c.save();c.resetTransform()
    const chips=[]
    for(let i=0;i<w*h/33;i++){
      const a=x+r()*w,b=y+r()*h,s=4+r()*15
      if(c.isPointInPath(boundary,a,b)&&(!c.isPointInPath(boundary,a+s,b+s)||!c.isPointInPath(boundary,a-s,b-s))){
        chips.push([a,b,s])
      }
    }
    c.restore()
    for(const [a,b,s] of chips){
      c.save();c.translate(a,b);c.rotate(r()*2);c.scale(s,s*(.31+.56*r()))
      path(c,"M-1 0L-.47 -.66L.36 -.81L1 -.1L.69 .68L-.41 .6Z",b>630?"#031d1df0":b<420?"#211a0ebf":"#25330999")
      path(c,"M-1 0L-.47 -.66L.36 -.81L.1 -.45Z","#93b69c0e");c.restore()
    }
    c.save();c.clip(new Path2D(d))
    for(let j=0;j<3;j++){
      const size=28/Math.pow(2.3,j)
      for(let i=0;i<w*h/size/size*.8;i++){
        const a=x+w*r(),b=y+h*r(),s=(.3+r())*size
        c.save();c.translate(a,b);c.rotate((r()-.5)*1.5);c.scale(s,s*(.4+.5*r()))
        path(c,'M-1 0L-.57 -.69L.22 -.94L.78 -.53L1 .24L.3 .63L-.48 .58Z',r()>.55?'#79b4a406':'#00050922')
        path(c,'M-.98 0L-.54 -.68L.31 -.81L-.29 -.5Z','#c3e3ac05')
        c.restore()
      }
    }
    c.restore()
  }
  function meadow(c,pts,seed){
    const r=rand(seed)
    for(let j=1;j<pts.length;j++){
      const [x,y]=pts[j-1],[a,b]=pts[j]
      for(let row=5;row>=0;row--){
        for(let i=0;i<a-x;i+=.7){
          const u=x+i,v=y+i*(b-y)/(a-x)+row*5+r()*6+sin(u*.1)*1.3
          const pal=[['#f3eca3','#ffffbb','#b2c548','#e6e889'],['#adc335','#bfbc32','#7c9321','#b7b433'],['#86911a','#6d7714','#414f01','#647d0b'],['#44510c','#415907','#2c4905','#5f740a'],['#213908','#293608','#394b0a','#172c08'],['#142107','#25350b','#112808','#0f1805']]
          oval(c,u,v,r()*9+.4,r()*3+.2,pal[row][r()*4|0],null,0,(r()-.5)*1.65)
          if(!row&&r()<.1){
            const s=2+r()*8
            path(c,'M'+u+' '+v+'q-1 -3 '+(r()*6-3)+' -'+s,null,'#eee395',.8)
            glow(c,u,v-s,8,7,'#fff8dc85')
            oval(c,u,v-s,2,.9,r()<.5?'#fffdf3':'#ffc3fd')
          }
        }
      }
    }
  }
  add('canopy','霭中天光','远景',0,0,1920,650,c=>{
    c.fillStyle=linear(c,0,0,1920,100,['#141c0b','#425125','#79d9df','#b0dca0','#a5c8c8','#808869','#3d7a20','#193514','#0f1003'])
    c.fillRect(0,0,1920,650)
    glow(c,813,487,648,463,'#88ffef')
    glow(c,972,64,375,591,'#fffecdce')
    glow(c,65,316,172,371,'#ffc55da8')
    glow(c,790,389,247,225,'#c7ffff9c')
    const r=rand(79)
    for(let i=0;i<58;i++){
      const x=r()*1470,y=r()*658
      glow(c,x,y,r()*160+24,r()*110+15,r()>.5?'#edff9f40':'#32815332')
    }
  })
  const wood=[
    'M561 -30Q574 244 539 362L497 561L390 545L358 -30Z',
    'M734 -10Q762 74 747 157Q677 141 658 81Q654 153 749 174Q766 362 728 565L782 568L806 283Q839 257 904 323Q904 275 805 262Q760 195 789 -10Z',
    'M994 -15Q965 242 879 500L827 564L914 544L1004 236Q1068 156 1047 -45Z',
    'M1139 -26L1136 142Q1126 417 1017 538L1131 522L1234 -52Z'
  ]
  wood.forEach((d,i)=>{
    const [x,w]=[[330,270],[620,312],[767,330],[967,335]][i]
    add('mist-trunk-'+i,'雾中树干 '+(i+1),'远景',x,0,w,595,c=>{
      c.filter='blur('+(i===1?4:10)+'px)'
      path(c,d,wash(c,15,565,'#1046268d','#155d35a0','#45997829'))
    })
  })
  for(const [i,x,y,w,h] of [[1,496,299,260,167],[2,1082,366,290,120],[3,1132,252,220,171],[4,493,171,38,61]]){
    add('draped-'+i,'悬苔横枝 '+i,'植被',x-13,y-93,w+29,h+118,c=>{
      const r=rand(i*651),col=i===1?'#306726':'#455f25a8'
      c.filter='blur(2px)'
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.37,y-10,x+w*.48,y+10,x+w,i===3?y-75:y+9);c.strokeStyle=col;c.lineWidth=14;c.stroke()
      c.filter='none'
      for(let j=0;j<w*.8;j++){
        const t=r(),a=x+w*t,b=y+(i===3?-74*t*t:11*t)+r()*5,l=r()*(.3+.7*Math.abs(sin(t*7)))*h
        c.globalAlpha=.1+r()*.44
        path(c,'M'+a+' '+b+'q-8 9 '+(r()*12-5)+' '+l+'l5 -'+l+'Z',r()<.3?'#809739':col)
      }
    })
  }
  add('sun-shafts','林隙光束','光影',397,0,1080,707,c=>{
    c.save();c.transform(1,0,-.42,1,0,0)
    for(const [a,w,cl] of [[770,90,'#78eaf783'],[866,44,'#ffffd284'],[1020,100,'#fffcce89'],[1131,97,'#f4ffff85'],[1360,101,'#ebef9b60']]){
      c.fillStyle=linear(c,a-w,0,a+w,0,['#ffffff00',cl,'#ffffff00'])
      c.fillRect(a-w,0,w*2,630)
    }
    c.restore()
    glow(c,938,496,453,140,'#cafad34b')
    glow(c,876,481,460,219,'#06999055')
    const r=rand(382)
    for(let j=0;j<110;j++){
      glow(c,540+r()*788,16+r()*533,20+r()*63,19+r()*66,j%3?'#97effc2c':'#45896529')
    }
    glow(c,1047,426,270,205,'#f7fdff6d')
    c.globalCompositeOperation='destination-in'
    c.fillStyle=linear(c,0,445,0,614,['#fff','#ffffff00'])
    c.fillRect(0,0,1920,720)
  })
  add('old-oak','古树盘根','远景',1051,0,869,643,c=>{
    c.filter='blur(3px)'
    path(c,'M1074 578Q1089 500 1174 521L1207 500C1208 448 1281 402 1395 399Q1356 274 1432 222L1440 94Q1507 40 1480 -30L1977 -36L1963 641H1054Z',linear(c,1060,350,1660,99,['#3a8f5e89','#1b6329','#163814','#20290a']))
    path(c,'M1177 603C1356 453 1414 445 1480 408C1583 309 1636 125 1515 -31H1811L1686 612Z','#162b1790')
    path(c,'M1185 573Q1198 358 1394 414Q1231 381 1185 573M1264 449Q1429 328 1500 396Q1295 382 1194 540','#365620a1')
    const r=rand(943)
    for(let j=0;j<62;j++){
      const a=1380+r()*221,b=r()*402
      oval(c,a,b,r()*38,2+r()*4,r()<.63?'#6a8b3a1a':'#17311a33',null,0,r()*.5)
    }
    glow(c,1516,547,297,180,'#7b96395e')
    c.filter='none'
    path(c,'M1192 463Q1242 429 1345 416L1296 439L1317 423L1230 468L1251 436Z M1199 426L1324 410L1272 433Z M1200 511Q1213 427 1318 427Q1226 449 1197 552Z M1406 280L1387 298L1479 275L1410 277L1361 326L1404 321Z','#1c582da3')
    for(let j=0;j<30;j++)oval(c,1241+r()*137,405+r()*25,r()*54,r()*5,j%2?'#3e681d33':'#2c4d253e',null,0,r()*.6-.5)
    glow(c,1293,541,263,111,'#25856188')
  })
  add('bank','对岸林影','远景',0,475,1920,170,c=>{
    c.filter='blur(5px)'
    path(c,'M-12 491H423L592 587Q632 560 680 585L831 590Q917 556 1079 589Q1278 568 1379 522H1922V642H0Z','#1163418c')
    glow(c,945,550,364,64,'#cdf6987d')
  })
  add('surface','潭面倒影','水流',0,584,1920,64,c=>{
    c.fillStyle=wash(c,587,649,'#1b81638a','#90b949','#1f735c','#aefcef','#23eded');c.fillRect(0,584,1920,64)
    glow(c,366,635,405,40,'#7fe6fc');glow(c,1255,622,267,20,'#fff694')
    const r=rand(866)
    for(let i=0;i<1050;i++){
      const x=100+r()*1550,y=589+r()*58
      oval(c,x,y,r()*83,.2+r()*1.4,['#142d1642','#dff5ff34','#07676332','#ffd33949','#3ac9cb76'][i%5],null,0,r()*.02-.01)
    }
  })
  add('deep','碧潭深水','水流',0,646,1920,434,c=>{
    c.fillStyle=wash(c,646,1080,'#10dfe8','#0d9198','#086370','#022443','#001326');c.fillRect(0,646,1920,434)
    glow(c,439,765,592,766,'#1fc5a962');glow(c,195,677,287,309,'#71ffff8e')
    c.save();c.transform(1,0,-.37,1,0,0)
    for(const [x,w] of [[493,89],[577,50],[717,101],[973,153],[1089,64],[1337,113]]){
      c.fillStyle=linear(c,x-w,0,x+w,0,['#68ffff00','#a2ffff3f','#68ffff00']);c.fillRect(x-w,646,2*w,434)
    }
    c.restore()
    const r=rand(384)
    for(let i=0;i<17;i++){const x=r()*680;fern(c,x,1120,14,52+r()*195,['#1a554449','#33795736','#165d5b39'],x)}
    for(let i=0;i<800;i++)oval(c,200+r()*1530,646+r()*434,r()*1.2,r()*1.6,'#eaffff24')
  })
  add('under-arch','水底石拱','地形',765,635,1155,445,c=>{
    stone(c,'M772 644L807 693L777 708L804 762L784 815L826 957L869 1061L900 971L851 924L837 863L849 819Q881 853 953 838L1001 841L1014 774Q1090 754 1128 790L1120 816Q1180 863 1147 923L1240 905L1256 825L1270 737L1310 636L1172 639L1043 655L979 646Z',[775,644,542,390],wash(c,635,989,'#102308','#04201f','#073842','#06292a'),866)
    stone(c,'M1547 641L1519 736L1531 851Q1399 838 1381 806L1262 864L1181 842L1097 915Q997 905 910 949L856 927L787 1087H1941V640Z',[793,640,1127,430],linear(c,1111,676,1359,1020,['#06383e','#052434','#001226','#000314']),298)
    glow(c,915,666,168,115,'#083e1966')
    glow(c,1430,874,369,220,'#00112cde')
    for(const [x,y,h] of [[990,941,110],[1193,883,213],[1394,873,111],[1313,856,64],[1602,909,155]]){
      fern(c,x,y,84,h,['#062d2c77','#04232c9d','#0c433a55','#00142680'],x)
    }
    glow(c,1058,991,258,150,'#00102cc1')
    path(c,'M800 773Q748 700 797 716Q756 753 832 770L800 773M1074 737L1183 730L1113 745Z','#071d28')
    path(c,'M816 757Q757 713 790 672M799 836Q773 806 800 770M819 899Q766 747 848 749M996 780Q1126 728 1160 806',null,'#081f28b0',6)
    path(c,'M847 1060Q827 940 1118 909L1239 836L1282 819L1370 843L1528 804L1616 653H1930V1090H855Z',linear(c,1476,752,1554,1007,['#00182332','#010d1ba8','#000008d5']))
    glow(c,1820,1048,676,352,'#000003fa')
    glow(c,1338,1082,606,133,'#00040891')
    fern(c,1398,946,179,142,['#00152373','#00152268','#04253545','#05161c32'],974)
    glow(c,1395,952,230,112,'#000918ec')
  })
  add('left-wall','水下左崖','地形',0,642,312,438,c=>{
    path(c,'M0 642H83L179 878L160 961L115 993L126 966L103 1005L80 1038L26 1053L0 999Z','#53857791')
    stone(c,'M-8 645L249 646L199 693L213 729L206 758L247 789L227 819L249 855L226 935L178 947L153 930L113 868L40 844L-2 813Z',[0,645,254,308],wash(c,645,935,'#062920','#021b10','#062825','#0c423c'),15)
    glow(c,7,952,287,300,'#0d4938bb')
    path(c,'M0 780Q105 901 207 907L101 885L0 829Z','#001d20a6')
    path(c,'M0 688Q60 704 106 686Q134 776 101 818Q112 718 0 777Z','#04110da3')
    fern(c,224,891,52,167,['#133225','#06292c','#3c5a2d'],534)
    fern(c,134,1117,280,141,['#000e0e','#05222a','#2e4930','#083832'],346)
  })
  add('sunk-star','水草中的星光','特效',1335,734,146,178,(c,t,k,p)=>{
    fern(c,1414,868,68,118,['#374b2996','#7e783489','#3c523e98'],83,p*sin(t*tau)*.09)
    glow(c,1412,872,73,37,'#011326d3');glow(c,1412,842,63,57,'#f4ab374d');glow(c,1412,842,23+5*p*sin(t*tau),23,'#f8ce68b6')
    oval(c,1412,842,5,6,'#ffecab99')
  },{flicker:'水下明灭'},{duration:3800})
  add('bubbles','入水气泡','水流',200,643,310,203,(c,t,k,p)=>{
    const r=rand(338)
    for(let j=0;j<200;j++){
      const u=(r()+t)%1,x=337+(r()-.5)*(114+u*127)+p*7*cos(tau*t+j),y=651+u*(47+r()*143),w=1+4*r()
      c.globalAlpha=(1-u)*.47
      glow(c,x,y,w*2,w*2,'#dbffffb0')
      oval(c,x,y,w*.5,w,'#d9ffff47')
    }
  },{bubble:'卷入深水'},{duration:1770,link:'falls'})
  add('amber-wall','琥珀色峭壁','地形',0,0,250,575,c=>{
    path(c,'M0 0H209L165 75Q113 246 111 327L132 472L174 564L0 542Z',linear(c,0,0,162,452,['#080d05','#353006','#866e23','#1b2609']))
    path(c,'M-10 546Q128 404 52 210Q73 382 46 411L50 387L1 485Z','#d28e355a')
    fern(c,88,0,167,-161,['#0d170986','#191602a2','#1a1f0b46'],130)
    glow(c,95,265,169,260,'#f6da865f')
  })
  add('mist-rock','瀑后岩台','地形',117,0,527,626,c=>{
    c.filter='blur(2px)'
    path(c,'M150 0H432L454 319Q444 450 620 612L204 609Z',linear(c,311,70,510,581,['#22270c','#152e25','#35522e']))
    for(let i=0;i<8;i++)oval(c,476+i*7,453+i*12,27,6,'#365831',null,0,.21)
  })
  for(const [i,x,w,h] of [[1,148,204,573],[2,370,132,557]]){
    add('cascade-'+i,'瀑布水帘 '+i,'水流',x-63,0,w+126,650,c=>{
      c.fillStyle=linear(c,x,0,x+w,0,i===1?['#7cb3b165','#92c7ebbf','#a5e9ff','#6cd4fe','#427cc9']:['#5ba3ca','#75b4d7','#94d8dc','#51a2a2'])
      c.fillRect(x,0,w,h)
      c.fillStyle=wash(c,0,h,'#a791644d','#5c9cdc61','#69eeff70','#104b93a4');c.fillRect(x,0,w,h)
      const r=rand(867+i)
      for(let j=0;j<w*2;j++){
        const a=x+r()*w,b=r()*h
        oval(c,a,b,r()*7,20+r()*190,r()>.5?'#efffff0a':'#0c488109',null,0,.03*r())
      }
      glow(c,x+w*.61,h*.6,w*.64,h*.38,'#67f0ff8d')
      glow(c,x+w*.44,h*.1,w*.63,h*.27,'#5793b970')
      glow(c,x+w*.35,h*.62,w*.41,h*.45,'#b1f7ff94')
      for(let j=0;j<60;j++){
        const a=x+r()*w,b=r()*h
        glow(c,a,b,8+r()*30,40+r()*185,r()>.42?'#66389114':'#a8ffd025')
      }
      glow(c,x+w*.45,h,w*.7,111,'#d9faffc5')
      c.globalCompositeOperation='destination-in'
      c.fillStyle=linear(c,x-54,0,x+w+54,0,['#ffffff00','#fff','#fff','#fff','#fff','#ffffff00'])
      c.fillRect(0,0,1920,650)
      c.fillStyle=linear(c,0,h-27,0,637,['#fff','#ffffff00'])
      c.fillRect(0,0,1920,650)
    })
    add('cascade-stream-'+i,'瀑布流线 '+i,'水流',x-8,0,w+16,h+18,(c,t,k,p)=>{
      const r=rand(383+i)
      for(let j=0;j<108;j++){
        const a=x+4+r()*(w-8),u=(r()+t*(1+j%2))%1,b=u*(h+167)-83
        c.globalAlpha=.07+.33*r()*p
        oval(c,a,b,.4+r()*2,4+r()*113,'#d5fbff74',null,0,.02*r())
        if(j%8===0)oval(c,a,b,1+r(),4+r()*23,'#e3ffff')
      }
    },{stream:'飞流直下'},{duration:1430,frames:26,link:'falls'})
  }
  add('pool-rushes','瀑前芦苇','植被',334,506,160,129,c=>{
    fern(c,416,623,114,106,['#394f29','#778348','#63652e','#204931'],244)
  })
  for(const [i,x,y,w,h] of [[1,247,590,145,64],[2,497,577,110,91],[3,361,622,119,34]]){
    add('foam-'+i,'落水飞沫 '+i,'水流',x-w-30,y-h-34,w*2+60,h+116,(c,t,k,p)=>{
      const r=rand(i*76)
      c.save();c.clip(new Path2D('M0 403H700V648H0Z'))
      glow(c,x,y,w,h,'#eefcffde')
      for(let j=0;j<105;j++){
        const u=(r()+t)%1,a=x+(r()-.5)*w*1.61,b=y+13-u*r()*(1-Math.abs(a-x)/w)*h
        c.globalAlpha=(1-u)*(.64+.23*p)
        glow(c,a,b,10+r()*29,8+r()*40,'#e2f5ffae')
        oval(c,a,b-r()*h*.32,r()*1.3,2,'#c5efffb9')
      }
      c.restore()
    },{mist:'激起白雾'},{duration:1680+i*70,link:'falls'})
  }
  add('fallen-shore','苔岸断木','地形',0,497,430,181,c=>{
    stone(c,'M-9 520L88 541L165 563L230 599L345 618L407 629L362 636L251 626L239 646L101 649L-7 672Z',[0,522,420,149],wash(c,524,660,'#9b9d23','#526511','#182a04','#09180a'),384)
    const r=rand(942)
    for(let i=0;i<114;i++){
      const x=112+r()*251,y=567+(x-112)*.25+r()*17
      oval(c,x,y,r()*38,r()*2,r()<.5?'#04080183':'#e4d7715a',null,0,.27)
    }
    path(c,'M98 548Q258 620 404 629Q327 629 158 586Z','#eef37fae')
    meadow(c,[[0,520],[46,532],[123,551],[162,573]],546)
    glow(c,41,538,150,30,'#ffffbc91')
  })
  add('islet','花岛苔床','地形',759,577,425,78,c=>{
    path(c,'M773 646Q793 616 881 608Q1001 593 1159 646Z',wash(c,604,647,'#c0bc6f','#9daf3f','#3b470d','#152719'))
    meadow(c,[[783,637],[825,625],[868,607],[908,604],[954,604],[1000,608],[1056,616],[1108,634],[1151,639]],37)
    glow(c,963,613,124,20,'#fff79c9c')
  })
  add('island-shore','石门前草坡','地形',1445,507,475,169,c=>{
    stone(c,'M1438 555Q1519 519 1652 543L1985 545V665L1582 656Q1534 592 1502 605L1463 583Z',[1445,530,475,115],wash(c,534,649,'#7f9322','#324004','#121d01','#03090a'),227)
    meadow(c,[[1470,546],[1547,534],[1609,539],[1685,544],[1754,558],[1825,547],[1920,551]],276)
    glow(c,1737,552,115,23,'#fefff060')
  })
  add('timber','斜卧树干','地形',1125,498,455,175,c=>{
    path(c,'M1145 649Q1207 615 1298 585L1377 555L1364 571L1450 536L1511 521L1499 514L1557 506L1538 520L1552 518L1530 531L1545 537L1515 538L1532 550L1473 561L1479 583L1384 609L1366 605L1363 617L1322 617L1293 648Z',linear(c,1367,556,1389,617,['#b6b443','#726224','#342d08','#0d1c02','#040901']))
    const r=rand(62)
    c.save();c.translate(1165,646);c.rotate(-.325)
    for(let i=0;i<289;i++){
      const x=r()*363+10,y=(r()-.22)*40
      oval(c,x,y,r()*42,r()*2.7,y<0?'#fded9893':r()<.42?'#5563109c':'#0809039d',null,0,r()*.32-.16)
    }
    c.restore()
    path(c,'M1277 625L1310 603L1334 604L1364 585L1369 596L1351 594L1337 616Z M1412 565L1466 545L1451 560L1476 560L1412 576Z','#0a1504')
    path(c,'M1204 626L1275 596L1243 608L1351 573M1370 567L1465 533L1551 510',null,'#f2dc8a',2)
  })
  add('grotto','石门上岩窟','地形',1574,0,346,609,c=>{
    path(c,'M1638 546Q1662 421 1794 395L1909 352V556H1862L1851 453L1797 431L1768 542L1751 531L1763 469L1724 496L1683 546Q1728 481 1744 445Q1700 466 1668 552Z','#211f09')
    stone(c,'M1584 347L1648 218L1693 162L1751 143L1720 75L1641 -5L1932 -5V448L1895 447L1858 410L1772 412L1690 381L1674 324L1689 261Z',[1598,0,322,448],linear(c,1574,222,1843,110,['#70522d','#1a1b0c','#111307','#020905']),456)
    path(c,'M1578 355Q1704 155 1722 111L1759 155L1693 205L1662 275L1634 300L1603 361L1635 292Z','#603a2373')
    fern(c,1685,314,72,-112,['#73692580','#9b802685','#2b300b8b'],120)
    fern(c,1772,150,89,-180,['#79752845','#87682066','#2e30095d'],759)
  })
  add('keystone','林边符文石门','道具',1740,393,158,173,c=>{
    path(c,'M1748 556L1776 541L1794 538L1794 410H1876V550Z',linear(c,1786,441,1874,440,['#342923','#a39081','#232e1d','#3f5850','#54625a','#141911','#090b08']))
    path(c,'M1807 540V425H1861V540Z','#49605473','#12150f',4)
    path(c,'M1816 430L1834 485L1852 432M1834 427V542M1818 493L1834 510L1853 485M1818 502L1836 529L1851 506',null,'#1e2721',3)
    oval(c,1834,457,17,29,null,'#2b3229',2)
    oval(c,1834,457,12,22,null,'#a3a78a74',1.5)
    oval(c,1834,466,3,4,'#12160d')
    oval(c,1834,511,11,14,'#172015')
    path(c,'M1834 486V533',null,'#607368',3)
    for(let i=0;i<5;i++)path(c,'M'+(1771+i*5)+' '+(554-i*3)+'l54 -3',null,i%2?'#c6b9a8':'#716759',2)
  })
  add('hollow','右侧树洞','地形',1655,0,265,671,c=>{
    const r=rand(16)
    path(c,'M1658 -3Q1800 80 1849 334Q1936 420 1861 527L1797 561L1740 648H1940V-7Z',linear(c,1758,162,1930,20,['#000802','#221b08','#0b0e02','#524319']))
    for(let i=0;i<150;i++){
      const x=1670+207*r(),y=-5+r()*28
      path(c,'M'+x+' '+y+'q'+(32+r()*95)+' 96 '+(51+67*r())+' '+(32+r()*143),null,r()<.4?'#b98d433e':'#0105045b',1+r()*6)
    }
    fern(c,1876,650,93,168,['#101606','#070a05','#020401'],284,-.1)
  })
  for(const [i,x,y,h] of [[1,52,530,22],[2,890,609,25],[3,1029,617,22],[4,1142,646,21]]){
    add('bloom-'+i,'白花丛 '+i,'植被',x-31,y-h-10,64,h+19,(c,t,k,p)=>{
      const r=rand(i*112)
      for(let j=0;j<10;j++){
        const a=x+(r()-.5)*22,b=y-h*(r()+.15),dx=sin(t*tau+j*.2)*p*3+(r()-.5)*13
        path(c,'M'+a+' '+y+'q-6 -12 '+dx+' '+(b-y),null,'#e0df82',1.1)
        oval(c,a+dx,b,2.5,1.4,'#fffcd2',null,0,dx*.18)
      }
    },{wave:'迎风摇花'},{duration:3200+i*120})
  }
  add('lake-ripples','潭面光纹','水流',0,580,1920,90,(c,t,k,p)=>{
    const r=rand(356)
    for(let i=0;i<126;i++){
      const a=374+r()*1154,b=590+r()*52
      if(a>760&&a<1310&&b>605)continue
      c.globalAlpha=(.43+.39*sin(t*tau+i))*p
      oval(c,a+sin(t*tau+i)*12,b,r()*39+2,.5+r()*.95,i%3?'#ffffd8':'#008a77')
    }
    c.globalAlpha=1
    c.beginPath()
    for(let x=0;x<=1920;x+=6){
      const y=647+p*(sin(x*.089+t*tau)*2+sin(x*.191-t*tau)*2+sin(x*.156+t*tau)*1.2)*Math.exp(-Math.pow((x-295)/210,2))+p*sin(x*.022+t*tau)*1.4
      c.lineTo(x,y)
    }
    c.strokeStyle=linear(c,0,0,1920,0,['#74e4ff47','#e0ffff','#77eaff','#faffbb','#ffd477','#54cfff50','#d4fffd00'])
    c.lineWidth=2;c.shadowColor='#8affff';c.shadowBlur=7;c.stroke()
  },{wave:'泛起波光'},{duration:2410})
  for(const [i,x,y,w,h] of [[1,599,74,290,431],[2,858,228,314,334],[3,1100,5,320,328]]){
    add('sun-dust-'+i,'阳光微尘 '+i,'特效',x-24,y-23,w+48,h+46,(c,t,k,p)=>{
      const r=rand(i*541)
      for(let j=0;j<52;j++){
        const u=(t+r())%1,a=x+r()*w+4*sin(t*tau+j)*p,b=y+h*(1-u),s=r()*1.9
        c.globalAlpha=sin(u*Math.PI)*(.64+.35*cos(t*tau+j))
        glow(c,a,b,7*s,7*s,'#feffb9bc')
        oval(c,a,b,s,s*1.3,'#ffffd9')
      }
    },{float:'随光浮升'},{duration:13350+i*619,frames:32})
  }
  ori(add,949,606,27,1,'idle',937,570)
}

// -scene waterfall-pool

// +scene vine-crossing
scenes['vine-crossing']=add=>{
  const tau=Math.PI*2, line=(c,d,f,w)=>path(c,d,null,f,w)
  function striation(c,d,fill,x,y,w,h,angle,seed){
    c.save();c.clip(new Path2D(d));c.fillStyle=fill;c.fillRect(x,y,w,h)
    const r=rand(seed)
    for(let i=0;i<w*h/130;i++){
      const u=x+w*r(),v=y+h*r(),s=3+r()**4*38
      oval(c,u,v,s,.5+r()**2*s*.38,r()<.53?'#030b0866':'#f4bf5028',null,1,angle+.6*(r()-.5))
    }
    c.restore()
    surface(c,d,x,y,w,h,seed,.88)
  }
  function fray(c,x,y,w,h,seed,dark=false){
    const r=rand(seed)
    for(let i=0;i<w*.7;i++){
      const a=x+w*r(),b=y+r()*10,l=h*(.16+r()*.84),s=r()*5
      const f=dark?['#121704','#2d3108','#1f290a','#0b0c00']:['#987524','#775013','#a78625','#b18a28','#59410a']
      c.globalAlpha=.35+r()*.55
      path(c,`M${a-s} ${b}q${s*1.7} ${l*.42} ${s*.4} ${l}q${s*1.25} ${-l*.32} ${s*1.2} ${-l}Z`,f[Math.floor(r()*f.length)])
    }
    c.globalAlpha=1
  }
  function gnarl(c,d,color,seed){
    const r=rand(seed),p=new Path2D(d)
    c.save(); c.clip(p)
    c.fillStyle=color;c.fill(p)
    for(let j=0;j<2900;j++){
      const x=r()*1920,y=r()*750
      oval(c,x,y,4+r()**3*60,2+r()**4*28,r()<.6?'#00070838':'#79772313',null,1,Math.sin(x/200)-.65+r()*.5)
    }
    c.restore()
    surface(c,d,0,0,1920,880,seed)
  }
  add('fen','沼泽深处','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,0,0,1080,['#050b00','#40490e','#95af72','#808f2f','#41581e']);c.fillRect(0,0,1920,1080)
    glow(c,1000,203,840,980,'#bdf6ec');glow(c,387,412,360,346,'#a3eaff');glow(c,1840,724,555,520,'#dcf35d')
    glow(c,1151,920,550,345,'#669049')
    const r=rand(57)
    for(let i=0;i<65;i++)glow(c,r()*1920,r()*1010,r()*250+20,r()*210+40,r()<.5?'#bcefd719':'#14130021')
  })
  add('far-root','雾中盘根','远景',0,0,1920,1080,c=>{
    const layer=c; c=canvasTile(960,540).getContext("2d"); c.scale(.5,.5); c.filter='blur(5px)'
    path(c,'M-50 -30H648Q562 179 365 328Q318 372 210 332L244 411Q433 471 525 539L583 896H-40Z',linear(c,236,90,272,744,['#071100','#2e3813','#497343','#34573f']))
    path(c,'M426 -70Q331 135 354 312C369 544 540 361 572 485S478 754 545 896L962 888L1304 287Q1210 293 1118 321L1054 291C1027 176 927 76 719 -44Z',linear(c,567,90,911,762,['#3d451d','#263114','#233717','#3f5d23','#3e682e']))
    path(c,'M1485 -36Q1627 254 1514 480L1265 796L1954 860V-50Z',linear(c,1555,120,1796,784,['#0e2106','#315134','#446728','#83a644']))
    layer.drawImage(c.canvas,0,0,1920,1080); c=layer
    glow(c,1035,243,329,471,'#fff29a62');glow(c,1061,208,260,309,'#a2efffc7');glow(c,401,81,273,430,'#f8d33222')
    glow(c,692,601,260,261,'#75993148');haze(c,769,402,256,365,'#020e047d',73);glow(c,50,542,508,356,'#051b0f6f')
    const r=rand(527)
    for(let i=0;i<44;i++){
      const u=463+r()*161
      line(c,`M${u} ${416+r()*66}l${2+r()*12} ${34+r()*124}`,'#413f0d53',1+r()*5)
    }
    c.filter='blur(7px)'
    path(c,'M902 58Q1016 73 977 131Q998 120 995 115L1050 156L981 127L983 162L954 105L914 97L953 126Z','#61671c8f')
  })
  add('sun-stream','雾中斜照','光影',0,0,1589,1080,c=>{
    c.translate(989,-55);c.rotate(.43)
    const r=rand(845)
    for(let i=0;i<41;i++)glow(c,(r()-.5)*950,273+r()*250,20+r()*69,440+r()*520,i%3?'#f5dc4905':'#fff9a505')
  })
  add('rear-mangrove','弧形树干','地形',698,0,1162,1080,c=>{
    c.filter='blur(5px)'
    path(c,'M1316 -80H1735C1614 209 1593 359 1576 524Q1574 645 1694 712L1513 785L1612 1038L897 1023Q971 842 843 820Q792 787 848 621Q1007 440 1129 259L1212 151Z',linear(c,1007,345,1527,750,['#121900','#192a09','#132411','#234627','#537626']))
    for(let i=0;i<11;i++)line(c,`M${1297+i*27} 102q-75 202 -191 373t-287 292`,i%2?'#51581c42':'#040e0245',3+i%5*6)
    c.filter='none'
    glow(c,1143,679,347,417,'#8eaf612f')
    const r=rand(711)
    for(let i=0;i<32;i++){
      const x=1221+r()*98
      line(c,`M${x} 257Q${x-413} 456 ${x-281} 835`,i%2?'#0a19093a':'#4c5d1240',1+r()*12)
    }
  })
  add('bog-mist','下层绿雾','光影',0,689,1920,391,c=>{
    c.fillStyle=linear(c,0,700,0,1080,['#95af3500','#53922b28','#51791d6f','#173619d7']);c.fillRect(0,689,1920,391)
    glow(c,1888,927,618,234,'#b7d44062')
    const r=rand(657)
    for(let i=0;i<170;i++)oval(c,r()*1920,901+r()*172,10+r()**2*175,.5+r()*4,r()<.46?'#96c03418':'#15290c18')
  })
  add('arching-vines','缠绕横藤','植被',0,0,1570,260,c=>{
    const r=rand(22)
    for(const [j,d] of [
      'M-13 210Q97 185 201 94T371 38Q612 157 790 -19',
      'M0 19Q162 96 216 88Q307 69 330 92L365 94L381 142Q433 226 746 192Q844 171 981 39L1064 36Q1257 200 1417 86L1513 64',
      'M70 -23Q328 162 532 196T871 133L990 40Q1131 33 1245 74Q1315 139 1400 106T1545 97',
      'M239 39C365 248 535 162 673 204Q816 258 985 30L1064 13L1196 88Q1256 102 1316 165T1541 158',
      'M91 58Q159 157 233 125Q339 136 364 122L384 158L423 186L621 207Q768 249 980 42'
    ].entries()) {
      line(c,d,linear(c,369,89,1402,94,['#191b05','#080f02','#352a08','#78671a']),j===1?7:2+r()*3)
      c.save();c.translate(0,-2);line(c,d,'#98a24752',1);c.restore()
    }
  })
  add('fork','右侧分叉古木','地形',660,0,1260,879,c=>{
    gnarl(c,'M979 -21L1084 131Q1192 244 1171 267L1074 389Q1025 425 1043 578Q1049 643 1032 682L1109 766L1325 826L1481 764Q1562 675 1622 598Q1573 528 1613 384L1650 288L1734 184L1858 116L1962 122V-27H1714L1598 69L1516 124L1447 153L1409 171L1273 133L1162 57L1133 -23Z',linear(c,1170,155,1534,703,['#162004','#191905','#080f00','#172008','#243a0c']),436)
    path(c,'M990 -16Q1056 75 1164 198L1083 117L1112 188L1200 247L1162 248L1084 367L1208 254L1288 190L1298 165L1199 221L1145 119Z','#0a1105ba')
    path(c,'M1497 -18L1616 -5L1545 64L1453 121L1597 97L1512 129L1440 189L1311 158L1422 169L1434 111L1491 77Z','#060b02')
    for(const d of ['M1211 119Q1260 178 1328 172L1370 169L1396 193Q1423 202 1528 168','M1354 174Q1436 152 1515 112L1575 83','M1365 389Q1452 303 1612 191','M1113 12L1170 79L1274 142L1360 173'])line(c,d,'#93832a9d',4)
    for(const d of ['M1304 51Q1361 72 1456 31T1614 6','M1234 75Q1314 186 1505 107L1573 93','M1368 130Q1431 156 1474 126Q1533 129 1553 122'])line(c,d,'#72682e',3)
    for(let j=0;j<6;j++){
      line(c,`M${1670+j*13} 154C${1643+j*14} 296 ${1635+j*16} 421 ${1434+j*25} 617`,'#161705b0',2+j%2)
    }
    fray(c,1581,-38,317,224,84,true);fray(c,1271,156,50,93,161)
    const r=rand(762)
    for(let i=0;i<53;i++){
      const x=1203+r()*348,y=43+Math.sin((x-1190)/98)*65+r()*18
      oval(c,x,y,r()*2+1,r()*3+1,'#ff8653a6',null,0,r()*3)
    }
    for(let j=0;j<101;j++){
      const u=1025+r()*565,v=90+(u-1053)*.11+r()*25
      oval(c,u,v,r()*5,1+r()*3,'#78802032',null,1,r()*5)
    }
    glow(c,1016,155,339,346,'#ffd97357');glow(c,1240,134,272,141,'#ffb53429')
  })
  for(const [i,[x,y,l,w]] of [[307,0,135,40],[670,0,105,59],[906,0,81,58],[1399,202,311,8],[1247,130,321,10],[366,275,658,12],[642,-37,634,9]].entries()){
    add('liana-'+i,'垂藤 '+(i+1),'植被',x-w-89,y,w*2+178,l+74,(c,t,k,p)=>{
      const sway=Math.sin(t*tau)*p*(i===5?15:9)
      c.translate(x,y);c.transform(1,0,sway/l,1,0,0)
      const d=i===5?'M-43 0Q30 167 27 258L39 411L40 471L66 582L67 658':`M0 0q${i%2?-22:12} ${l*.23} 0 ${l*.47}t1 ${l*.44}l-4 ${l*.09}`
      line(c,d,linear(c,0,0,0,l,['#18210b','#58330f','#0e1205','#39300a','#996717']),i<3?6:w*.72)
      line(c,d,linear(c,0,0,0,l,['#8f6e1888','#ecaa3e80','#0d160000','#fcb637']),1.5)
      if(i===6||i===5){c.save();c.translate(2,0);line(c,d,'#846a1c8d',3);c.restore()}
      if(i<3)fray(c,-w/2,5,w,l,434+i)
      if(i===6)fray(c,-24,l*.78,31,l*.25,67)
      if(i===3)line(c,'M-4 85Q23 176 -12 213T-1 310','#d1a83896',3)
    },{sway:'垂藤摇摆'},{frames:24,duration:5420-i*137,pad:14})
  }
  add('high-stump','左上枯木台','地形',0,0,522,730,c=>{
    gnarl(c,'M-12 -30H268L196 84L104 199L153 221L291 208L359 243L451 253L464 276L427 325L412 371L391 376L382 419L340 387L296 401L270 358L229 361L196 335Q120 449 100 551L62 645L20 674L-15 715Z',linear(c,211,147,209,432,['#121a02','#393810','#0d1202','#020500']),348)
    striation(c,'M-3 216L111 234L189 225L279 209L329 240L396 250L440 241L466 276L427 323L385 301L273 285L151 321L0 303Z',linear(c,81,224,431,260,['#131e09','#272610','#685019','#ab5c11','#eda232','#753807']),-1,181,477,161,.03,90)
    const r=rand(451)
    for(let i=0;i<53;i++){
      const x=84+r()*321,y=223+Math.abs(x-281)*.15+r()*42
      line(c,`M${x} ${y}l${r()*57} ${r()*16-5}`,r()<.5?'#2516009c':'#ffc35644',.6+r()*4)
    }
    fray(c,83,272,70,93,42,true);fray(c,253,286,56,197,44)
    for(let i=0;i<15;i++){
      const x=119+r()*38,y=234+r()*9
      path(c,`M${x} ${y}q-9 -12 ${r()*62-34} ${-r()*46}Q${x+12} ${y-32} ${x} ${y}`,r()<.6?'#313803':'#192704')
    }
    line(c,'M9 225L56 218L139 240L227 232L280 219L312 221L371 249L421 246L448 260','#d696327b',4)
    for(let i=0;i<182;i++){
      const x=8+r()*433,y=245+r()*47
      oval(c,x,y,1+r()*16,r()*3,x<250?'#07150953':'#66300a53',null,0,(r()-.5)*.67)
    }
    glow(c,382,269,125,67,'#ffb2268c')
  })
  add('antler','弯角尖刺','植被',171,126,228,156,c=>{
    for(const [x,y,a,s] of [[249,224,-.7,.91],[271,235,.35,.9],[289,225,-.28,1.08],[314,240,.43,.9]]){
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
      path(c,'M-18 4C-16 -1 5 -6 -8 -18Q-15 -31 -12 -38Q-8 -29 -4 -28Q8 -31 23 -50Q23 -28 9 -21Q-4 -14 25 0L10 -2L2 -8Z',linear(c,0,-47,0,1,['#fff4a5','#fff4d5','#fd8d2e','#351604','#260d06']),'#a2521780',1)
      c.restore()
    }
    glow(c,276,203,94,58,'#ffe1454a')
  })
  function pier(c,x,y,w,h,seed){
    c.save();c.translate(x,y);c.scale(w/240,h/225)
    striation(c,'M-27 223L-3 177L19 120L8 47L-4 33L6 7L29 -4L181 -6L209 -2L236 10L248 32L230 53L249 99L238 142L227 213L-5 223Z',linear(c,0,0,0,142,['#867133','#343614','#172610','#10230d','#050e04']),-10,-10,263,238,-.15,seed)
    const r=rand(seed)
    for(let i=0;i<8;i++)line(c,`M${-5+r()*16} ${i*19+17}q111 -12 233 ${-r()*18}`,i%2?'#090f069b':'#9493523b',3+r()*8)
    c.restore()
  }
  for(const [i,[x,y,w,h]] of [[55,959,224,183],[380,967,225,145],[768,963,261,154]].entries())add('column-'+i,'沼泽石柱 '+(i+1),'地形',x-22,y-15,w+44,h+40,c=>pier(c,x,y,w,h,635+i))
  add('sentinel','沼泽高台','地形',1087,579,628,501,c=>{
    striation(c,'M1197 722L1234 703L1334 677L1445 664L1496 672L1562 737L1620 765L1601 812L1583 853Q1576 1007 1648 1105H1162L1206 927L1193 836L1176 774Z',linear(c,1200,706,1550,952,['#895b18','#242309','#0d1300','#25260b','#536727']),1157,655,517,440,-1.33,57)
    const r=rand(609)
    for(let i=0;i<128;i++){
      const x=1201+r()*344,y=695+(x-1354)**2*.0013+r()**2*64
      const shade=linear(c,x,y-15,x+13,y+24,['#efb34a','#ab7a21','#7f5516','#2a2107','#171703'])
      oval(c,x,y,r()*32+3,r()*19+4,shade,null,1,r()*1.4-.7)
    }
    const humps=[[1250,732,63],[1311,732,72],[1372,719,62],[1430,725,74],[1524,776,71],[1314,797,74],[1435,807,69]]
    for(const [x,y,w] of humps){
      const shade=linear(c,x-23,y-w*.51,x+10,y+w*.64,['#c28c29','#654316','#2c260b','#111806','#070e02'])
      oval(c,x,y,w,w*.64,shade,null,1,.24*(r()-.5))
      for(let i=0;i<195;i++){
        let a=r()*6.28,d=w*Math.sqrt(r()),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.64
        oval(c,px,py,1+r()**2*11,1+r()**2*9,r()<.55?'#08110044':'#ffc25220',null,0,r()*3)
      }
    }
    haze(c,1361,877,216,211,'#020800b0',465)
    haze(c,1417,748,119,61,'#070a03a0',823)
    fray(c,1237,763,141,218,873,true)
    fray(c,1519,774,62,110,832)
    glow(c,1237,737,90,117,'#ffc54894')
    glow(c,1393,667,133,74,'#ef17b7ad')
  })
  add('thorns','石台边刺','植被',664,931,888,149,c=>{
    const r=rand(725)
    for(let i=0;i<100;i++){
      let x=r()*791+709,y=1180-Math.sqrt(Math.max(0,180**2-((x-915)*.9)**2))
      if(x>1027)y=1102+r()*40
      c.save();c.translate(x,y+r()*41);c.rotate(r()*2-1)
      path(c,'M-23 7Q-3 -12 -9 -42Q2 -21 27 2Z',linear(c,0,-40,0,0,['#ffbf35','#957018','#342405','#110d01']));c.restore()
    }
  })
  add('spitter','紫焰喷射兽','生物',1243,492,288,258,(c,t,k,p)=>{
    const q=Math.sin(t*tau)*p
    c.translate(1389,672);c.transform(1,0,q*.045,1+.047*q,0,0)
    glow(c,0,-23,120,80,'#ff21cec2')
    for(let j=0;j<5;j++){
      c.save();c.translate((j-2)*21,1);c.rotate((j-2)*.24+.05*q)
      path(c,'M-8 0Q-15 -38 5 -32Q-4 -16 25 -12L21 3Z',linear(c,0,-32,0,0,['#f9acff','#ab1686','#551960','#641079']));c.restore()
    }
    path(c,'M-40 5Q-32 -29 -16 -45L-28 -43Q-2 -70 -7 -91Q-30 -123 -3 -108C34 -87 34 -30 59 -20L53 -13L38 -24L41 2Z',linear(c,-28,-27,43,-49,['#ff97ed','#cc36b0','#531451','#220c2a','#771e83','#fe65cc']),'#ff7beb',1.3)
    for(let j=0;j<4;j++)glow(c,2+9*Math.sin(j),-88+j*19,6,7,'#fff1fc')
    for(let j=0;j<5;j++)line(c,`M${45-j*21} -2Q${19-j*8} -38 -1 -63`,'#ff60ceaa',1+j%2)
    oval(c,-10,-99,12,5,'#743890','#ff9ee5',2,.64)
    glow(c,-9,-95,35+q*7,25,'#ff6debcc')
  },{shoot:'蓄力喷吐'},{link:'salvo',frames:32,duration:2560})
  add('plasma','紫焰弹道','特效',811,229,652,437,(c,t,k,p)=>{
    const a=(.45+t)%1,u=.45+(a-.45)*Math.min(1,p),px=v=>1378-493*v,py=v=>570-595*v+379*v*v
    const r=rand(1993)
    c.globalAlpha=Math.min(1,a*9,(1-a)*9)
    for(let i=0;i<37;i++){
      let f=i/37,v=Math.max(0,u-f*.5),x=px(v),y=py(v)
      glow(c,x,y,31-f*10,24,'#ff4bc627')
      oval(c,x+(r()-.5)*18,y+(r()-.5)*15,2+r()*14,1+r()*6,'#ff99e62e',null,0,Math.atan((645-810*v)/493))
      if(i<23)oval(c,x+(r()-.5)*39,y+r()*28,r()*3,r()*3,'#f6a5eaab')
    }
    glow(c,px(u),py(u),61,53,'#fa52eba8');glow(c,px(u),py(u),39,29,'#ffc3ff')
    oval(c,px(u),py(u),18,14,'#fff9ff','#ff91f5',2,.35)
  },{shoot:'蓄力喷吐'},{link:'salvo',frames:32,duration:2560,pad:15})
  add('dive','坠落光丝','特效',869,438,180,427,(c,t,k,p)=>{
    const r=rand(161)
    for(let i=0;i<47;i++){
      let x=940+r()*36
      const y=506+(r()+t*p)%1*149
      path(c,`M${x} ${y}v110`,null,linear(c,x,y,x,y+110,['#7cddff00','#7cddff28','#ccf4ff66']),r()*3)
      if(i%3===0)oval(c,x,y,1.2,2.8,'#ddffffb3',null,0,.71)
    }
    glow(c,959,727,68,85,'#6d9bff80')
  },{trail:'坠光流动'},{frames:24,duration:1272})
  ori(add,960,789,101,1,'fall',1066,566)
  for(const [i,[x,y,s]] of [[522,960,1],[1020,963,.71],[1831,1070,.95]].entries())add('fire-'+i,'沼焰 '+(i+1),'特效',x-107,y-128,212,175,(c,t,k,p)=>{
    const v=Math.sin(t*tau+i)*p
    glow(c,x,y-28,97,93,'#df29db70');glow(c,x,y-3,85,23,'#fc2cb799')
    const r=rand(811)
    for(let j=0;j<17;j++){
      const a=(r()+t)%1
      glow(c,x+Math.sin(j*8+a*2)*41,y-a*81,3+r()*17,1+r()*19,'#e558db30')
    }
    c.translate(x,y);c.scale(s,s*(1+v*.18));c.transform(1,0,.16*v,1,0,0)
    path(c,'M-61 -1Q-17 -22 -23 -43Q-28 -59 -63 -83Q-6 -67 4 -40Q11 -67 36 -68Q8 -39 41 -31Q17 -12 66 0Z',linear(c,0,0,0,-80,['#90245d','#fa31cf','#cc2cdfa3','#a720f700']))
    line(c,'M-43 3Q-7 -15 2 -5L28 -3','#ffcdff',2)
  },{flicker:'沼焰升腾'},{frames:18,duration:1540-i*43})
  add('flies','沼泽浮萤','光影',481,442,293,315,(c,t,k,p)=>{
    const r=rand(328)
    for(let i=0;i<13;i++){
      const a=i+tau*t,x=520+r()*220+p*Math.sin(a)*15,y=470+r()*253+p*Math.cos(a)*11
      glow(c,x,y,6+i%4,6+i%4,i%2?'#cee0ff9b':'#ffe44c91')
      oval(c,x,y,1,1,'#fff4d7')
    }
  },{wander:'散点浮游'},{duration:5344})
  add('near-swamp','沼泽前景','植被',0,45,1920,1035,c=>{
    const layer=c; c=canvasTile(960,540).getContext("2d"); c.scale(.5,.5); c.filter='blur(4px)'
    path(c,'M-50 408Q19 716 201 798L420 926Q250 818 198 747Q89 686 47 536Z','#102210b3')
    path(c,'M29 978Q94 866 105 902L146 979L207 861L232 969L360 985L227 1069L35 1092Z','#051509ab')
    path(c,'M1972 52Q1681 340 1755 749L1702 881L1610 893L1594 913L1735 928Q1776 876 1953 896Z','#0e1e0ed4')
    layer.drawImage(c.canvas,0,0,1920,1080); c=layer
    const r=rand(519)
    for(let j=0;j<32;j++){
      const x=745+r()*146,y=1109+r()*66
      path(c,`M${x} ${y}q-8 -123 ${r()*132-95} ${-r()*224-76}Q${x+3} ${y-114} ${x+19} ${y}Z`,'#1d35124c')
    }
    haze(c,645,548,318,507,'#0a321b4d',187)
    haze(c,1378,1024,201,251,'#000805bc',453)
    for(let i=0;i<19;i++){
      const x=1166+r()*374,y=1032+r()*40
      oval(c,x,y,21+r()*49,14+r()*32,linear(c,x,y-26,x,y+14,['#5b6323','#122707','#0f1b03','#060e01']),null,0,-r()*.44)
    }
    path(c,'M1597 1090L1677 1042L1749 1052L1783 1064L1918 1050L1944 1107Z','#162b17')
    fray(c,149,326,45,86,338,true)
    haze(c,272,897,356,245,'#00365b5c',620)
    haze(c,464,987,306,234,'#080c0a35',124)
  })
  add('vine-blur','近处暗藤','植被',1120,0,800,1010,c=>{
    c.filter='blur(13px)'
    for(const [x,y,w] of [[1670,712,37],[1834,970,43],[1247,963,29]])line(c,`M${x+203} -28Q${x+200} 375 ${x} ${y}`,'#050c0440',w)
  })
}

// -scene vine-crossing

// +scene sulphur-pool
scenes['sulphur-pool']=add=>{
  const tau=Math.PI*2,{cos,sin}=Math
  const wash=(c,y0,y1,...cols)=>linear(c,0,y0,0,y1,cols)
  function fracture(c,d,paint,x,y,w,h,seed,light){
    const r=rand(seed)
    path(c,d,paint)
    c.save();c.clip(new Path2D(d))
    // Large fractured plates with directional edges, overpainted with fine mineral grain.
    for(let j=0;j<3;j++){
      const s=82/(2.75**j)
      for(let i=0;i<w*h/(s*s)*.95;i++){
        const ox=x+r()*w,oy=y+r()*h,k=s*(.37+r())
        c.save();c.translate(ox,oy);c.rotate((r()-.5)*1.7);c.scale(k,k*(.29+r()*.72))
        path(c,'M-1 0L-.35 -.76L.23 -.83L.69 -.49L1 .27L.32 .79L-.59 .65Z',r()<.72?'#00030724':light)
        path(c,'M-1 0L-.35 -.76L.23 -.83L-.44 -.59Z',light)
        path(c,'M.32 .79L.9 .25L1 .15L.95 .4L.32 .91L-.56 .68Z','#0000051f')
        c.restore()
      }
    }
    c.restore()
    surface(c,d,x,y,w,h,seed,.62)
  }
  function lichen(c,x,y,w,h,color,seed){
    const r=rand(seed)
    for(let i=0;i<w*.22;i++){
      const a=x+(r()-.5)*w,b=y+r()*13,len=h*(.11+r()*.68),t=(r()-.5)*.28
      c.save();c.translate(a,b);c.rotate(t)
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-3,len*.25,4,len*.78,0,len);c.quadraticCurveTo(8,len*.55,2+r()*7,0);c.fillStyle=color;c.fill()
      for(let j=0;j<len*.3;j++){
        oval(c,r()*5,r()*len,1+r()*3,r()*6,color,null,0,(r()-.5)*.6)
      }
      c.restore()
    }
  }
  add('sulphur-light','金色洞口','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,105,1883,399,['#030606','#252815','#0c1107','#3b380b','#ffcb3a'])
    c.fillRect(0,0,1920,1080)
    glow(c,875,1070,550,638,'#dbb32880')
    glow(c,1747,709,451,705,'#fffc8d')
    glow(c,1159,856,447,632,'#f6b700d4')
    const r=rand(73)
    for(let i=0;i<63;i++){
      const x=r()*1900,y=r()*900
      haze(c,x,y,75+r()*181,37+r()*119,i%2?'#664c0931':'#24220920',i+251)
    }
    surface(c,'M0 0H1920V1080H0Z',0,0,1920,1080,630,.36)
  })
  add('shadow-hall','洞外树影','远景',1130,0,790,750,c=>{
    c.filter='blur(10px)'
    path(c,'M1441 -51L1607 55Q1588 163 1704 238L1809 356Q1761 265 1774 183L1800 304L1874 411L1812 382Q1707 248 1641 253L1536 141Z M1420 235L1441 390Q1584 264 1764 412Q1651 361 1600 392L1539 597L1501 530L1488 423L1390 558Z','#97561071')
    path(c,'M1188 99L1433 119L1498 248L1602 122Q1540 427 1423 562L1380 686H1245Z',wash(c,99,675,'#3426009d','#79410873','#efa71100'))
    glow(c,1854,354,211,297,'#ffde49b2')
    path(c,'M1618 640Q1709 421 1928 381V513Q1835 467 1672 649Z','#fee98f67')
  })
  add('distant-ridge','荒谷石影','远景',0,0,1239,1080,c=>{
    c.filter='blur(10px)'
    path(c,'M-23 -21L1109 -30L1167 651L1022 503Q948 405 775 373L597 348L528 397L472 488L598 795L758 937H105Z',linear(c,259,158,925,729,['#14180b','#202407','#253115','#13200d']))
    path(c,'M56 6L284 -66L285 431Q271 619 404 725L718 890L593 1007H270Z','#12150189')
    path(c,'M237 -21C304 459 496 672 799 712Q373 682 324 17Z','#00010056')
    path(c,'M416 25C275 168 382 475 663 652Q483 467 555 361C452 194 391 156 541 -8Z','#445b142a')
    glow(c,546,344,343,394,'#4451154a')
    glow(c,802,764,391,450,'#6174177d')
  })
  add('forest-ribs','远处盘根','远景',174,0,618,871,c=>{
    c.filter='blur(4px)'
    const r=rand(604)
    for(let i=0;i<25;i++){
      const a=194+r()*287,b=191+r()*251,w=70+r()*184,h=80+r()*185
      c.beginPath();c.moveTo(a,b);c.bezierCurveTo(a+w*.75,b+h*.1,a+w*.78,b+h*.4,a+w,b+h)
      c.bezierCurveTo(a+w*.75,b+h*.64,a+w*.59,b+h*.56,a+w*.56,b+h*.8)
      c.bezierCurveTo(a+w*.42,b+h*.45,a+w*.29,b+h*.28,a,b)
      c.fillStyle=i%2?'#06100679':'#3946175b';c.fill()
    }
    path(c,'M210 476Q414 404 398 563Q373 447 250 482Q419 502 436 669Q393 561 307 565Q439 590 478 712L528 755Q503 589 330 406Z M311 613Q491 512 498 690Q459 564 380 609Q477 623 467 708L578 812Q519 589 458 562Z','#0d120891')
    path(c,'M293 769L408 753L526 735L591 799L533 762L431 775L546 791L641 837L479 802Z','#98622a76')
    path(c,'M272 721Q432 689 447 804L488 768L535 821L442 829Q452 701 272 721M325 709L289 681L326 709Q436 690 455 746L512 732L448 759Q433 733 385 713Z','#06090986')
    glow(c,465,456,200,203,'#20300b91')
  })
  add('roof-left','洞顶左脊','地形',0,0,907,578,c=>{
    const d='M-21 -61L900 -37L766 114L756 170L641 213L622 254L576 273L494 265L435 301L407 338L362 307L309 270L238 341L142 524L-24 565Z'
    fracture(c,d,linear(c,116,431,604,63,['#4e4b11','#252305','#101405','#0b0f02']),0,0,881,566,714,'#87961a12')
    path(c,'M57 438L142 163L131 76L251 121L265 199L341 178L286 219L221 257L181 422Z','#a798181e')
    path(c,'M188 326L223 123L273 84L174 82L125 242Z M373 264L424 229L485 118L556 86L509 175L476 227Z','#0309026e')
    lichen(c,323,229,117,161,'#0a100490',87)
    lichen(c,426,222,104,92,'#17180292',77)
  })
  add('side-pillar','黄石裂壁','地形',0,0,417,964,c=>{
    const wall='M-19 -32L327 -14L344 64L241 93L214 165L178 183L161 265L212 299L209 336L261 482L227 553L255 681L309 717L344 863L399 962H-32Z'
    fracture(c,wall,linear(c,0,577,253,510,['#070801','#131202','#826011','#192205']),0,0,364,951,129,'#dda73112')
    path(c,'M208 278L188 230L155 347L187 436L194 353L219 343L209 389L240 475L226 421L261 485L211 297Z M184 461L208 482L245 606L207 570Z',wash(c,222,603,'#9a9228','#bc790c','#4e2600','#905513'))
    path(c,'M135 507L170 436L141 361L189 264L164 356L192 339L189 415L213 518L186 466L172 541Z M161 568L204 550L260 601L225 619L251 668L219 646L198 720Z','#0b0c00c7')
    path(c,'M181 155Q255 197 165 255L159 189L135 200L142 306L100 290L145 320Q145 241 86 222L101 316L62 229L53 112L178 68L236 76L167 149Z','#10150496')
    path(c,'M52 -21L183 60L161 76L105 94L64 174L101 200L85 309L32 437L43 542L9 673L-6 711V-11Z','#050602a3')
    surface(c,wall,0,0,378,951,834,1.1)
    glow(c,162,432,84,139,'#efa52148')
  })
  add('great-root','洞壁粗根','植被',0,48,477,798,c=>{
    path(c,'M18 92Q59 309 144 307L137 371L107 402L123 489L152 537Q205 672 308 749L383 759L455 819Q367 780 293 774Q179 695 129 581L51 480L98 472L73 361L37 261Z',linear(c,107,576,270,516,['#050604','#1c1b0b','#402e11','#110f05']))
    path(c,'M0 55L96 412Q36 274 23 217L18 306L53 377L3 344ZM77 340L84 436L54 464L107 586L172 629L117 594L85 541L70 619L73 542L41 516L32 403L69 405Z','#02030ac5')
    path(c,'M60 128Q70 284 113 314L144 385L82 330L110 432M138 502Q189 685 316 757L411 784',null,'#49391b73',6)
    glow(c,85,481,144,422,'#070907bd')
  })
  add('column','池岸巨岩','地形',881,199,805,731,c=>{
    const d='M987 390L1385 224L1463 259L1513 330L1557 349L1512 470L1553 513L1519 519L1536 545L1525 601L1490 644L1516 644L1507 704L1444 751L1454 772L1415 806L1367 820L1320 852L1198 855L1161 815L1136 759L1113 730L989 636L931 654L958 558L989 538L1014 579Z'
    fracture(c,d,linear(c,1083,766,1491,460,['#42330c','#2c2d0b','#544100','#75620b','#443300']),948,220,634,633,437,'#eab62817')
    path(c,'M987 597L1151 605L1203 572L1137 616L1221 621L1233 693L1186 654L1176 689L1118 651L1069 699L1068 651L1016 650Z M1424 602L1463 542L1477 571L1503 619L1504 593L1538 545L1523 616L1485 645L1499 654L1453 712L1463 658Z','#180f014f')
    path(c,'M1342 772L1410 708L1452 639L1441 679L1427 706L1432 696L1445 730L1423 722L1425 759L1457 735L1431 765L1383 808Z','#160e0487')
    path(c,'M1452 752Q1481 700 1505 694L1460 721L1454 734L1442 729Z','#d697209e')
    glow(c,1212,701,319,221,'#080a02eb');glow(c,1337,522,245,311,'#0a1206ad')
    glow(c,1540,654,132,189,'#eab7233e')
    glow(c,1259,809,155,67,'#312204a1')
  })
  add('ribbed-roof','垂落岩穹','地形',523,0,1188,721,c=>{
    const d='M874 -29L1698 -10L1637 92L1558 122L1548 132L1489 137L1446 159L1413 168L1429 197L1407 215L1420 245L1395 288L1384 352L1364 395L1368 438L1293 442L1238 477L1229 496L1217 561L1223 604L1198 632L1198 576L1169 605L1150 598L1130 569L1089 580L1096 596L1022 574L1017 527L985 538L958 519L935 546L898 564L855 541L816 549L793 495L779 489L755 442L752 385L760 352L742 317L770 227L793 150L799 84Z'
    fracture(c,d,linear(c,859,648,1044,22,['#32370a','#111600','#040700','#050500']),736,0,933,656,682,'#7b76130d')
    path(c,'M754 428L760 346L787 291L788 379L879 461L883 498L854 514L825 468L836 496L814 473L791 490L765 427Z M1001 406L1039 423L1089 501L1128 537L1176 520L1155 543L1210 479L1254 433L1201 539L1152 556L1076 523L1063 560L1005 536Z','#4647184a')
    path(c,'M1215 448L1265 401L1267 423L1282 394L1282 433L1336 390L1326 356L1391 224L1371 355L1352 372L1348 420L1325 417L1303 431L1309 404L1289 436L1281 414L1250 443Z','#4d481866')
    path(c,'M1165 564L1137 583L1089 573L1093 558L1041 554L1018 512L1039 538L1132 552L1165 516L1193 542L1167 602Z','#95800e49')
    path(c,'M799 127L860 63L834 184L868 219L821 276L819 338L795 278L779 251L794 209L758 274L769 190Z',wash(c,50,349,'#35400b6e','#98721a69','#12070093','#44240040'))
    path(c,'M749 312L762 260L771 305L766 355L788 370L792 399L767 433L760 402Z','#b3540b95')
    surface(c,d,737,0,942,647,42,.62)
    glow(c,1117,160,586,311,'#0000008e');glow(c,1067,388,392,214,'#02030070')
    lichen(c,1308,382,73,103,'#1c2101bf',237)
    lichen(c,1027,531,65,87,'#201b03a7',587)
    lichen(c,905,532,81,60,'#2219089c',98)
  })
  for(const [i,x,y,w,h] of [[1,1512,-5,241,193],[2,768,132,183,226],[3,855,511,130,185],[4,1207,463,139,295]]){
    add('root-'+i,'岩缝悬根 '+i,'植被',x-w*.46,y,w+12,h+42,(c,t,k,p)=>{
      const r=rand(i*169)
      c.translate(x,y);c.scale(w/168,h/237);c.transform(1,0,.018*sin(t*tau)*p,1,0,0)
      path(c,'M22 -10L63 36L16 84L6 133L-13 162L-4 202L-4 183L-24 214L-14 166L-3 109L2 149L4 109L-5 57L1 21ZM35 49L7 117L19 147L-4 232L18 163L29 193L26 144L14 120L28 89L61 68L31 104L55 89L72 53Z',linear(c,0,0,31,1,['#261806','#362212','#100e06','#151302']))
      for(let j=0;j<27;j++){
        const a=r()*77-21,b=r()*76,l=r()*121+28
        path(c,'M'+a+' '+b+'q'+(r()*28-14)+' '+l*.56+' '+(r()*42-22)+' '+l,null,j%2?'#0b09028d':'#48340a6e',.5+r()*2)
      }
    },{sway:'悬根轻荡'},{duration:5380+i*236})
  }
  add('near-roof','近处黑岩','地形',1391,0,529,592,c=>{
    const d='M1371 -90L1977 -43V248L1850 242L1810 196L1735 159L1711 126L1669 100L1642 177L1625 165L1613 255L1575 282L1595 349L1556 422L1510 439L1504 452L1459 453L1498 419L1527 356L1541 289L1506 218L1511 166L1463 130L1442 45Z'
    fracture(c,d,linear(c,1664,358,1739,14,['#191702','#050601','#060500']),1395,0,525,462,512,'#a2881012')
    path(c,'M1595 243L1577 295L1606 338L1555 376L1571 313L1511 295L1518 266L1551 285L1532 226L1585 271L1568 198L1595 193Z','#635f203c')
    path(c,'M1518 277L1548 301L1545 318L1571 311L1556 377L1498 425Z M1551 375L1510 445L1538 432L1573 366Z','#43401099')
    path(c,'M1535 426L1499 443L1469 514L1477 464L1433 498L1492 424L1513 432L1548 360L1519 424Z','#180f03')
    lichen(c,1572,257,72,207,'#131002c9',779)
    lichen(c,1641,94,48,130,'#191402cc',224)
    lichen(c,1490,413,79,146,'#19150298',52)
    glow(c,1582,366,124,223,'#b8a84120')
  })
  add('right-arch','洞口曲枝','植被',1080,342,494,496,c=>{
    c.globalAlpha=.49
    path(c,'M1405 438L1482 403L1543 361L1532 399L1467 422L1418 485L1364 508L1341 606L1280 621L1263 650L1240 706L1271 716L1250 744L1249 788L1206 747L1228 679L1264 602L1264 547L1330 503Z',linear(c,1221,578,1305,638,['#171706','#40320c','#736025','#655414']))
    path(c,'M1379 470L1315 551L1300 628L1223 741L1186 765L1190 814L1179 775L1139 801L1163 771L1126 782L1178 755L1142 743L1193 728L1214 674L1248 642L1270 594L1261 638L1231 668L1203 745L1286 616L1327 516Z','#0d1007d4')
    path(c,'M1404 448L1378 496L1340 538L1321 581L1345 516L1297 594L1318 533Z','#8e721c99')
    glow(c,1212,706,164,165,'#b7a55026')
  })
  add('hills','薄雾石岸','远景',1643,324,277,406,c=>{
    c.filter='blur(11px)'
    path(c,'M1717 677L1739 559L1781 585L1823 529L1928 480V708Z',wash(c,506,671,'#5f3900bc','#6f5605b7','#a87c1700'))
    glow(c,1882,528,160,187,'#9f660637')
  })
  add('amber-air','金雾光晕','光影',443,354,1477,644,c=>{
    glow(c,1032,765,298,385,'#bcc24c2a')
    glow(c,774,707,279,216,'#2c93904e')
    glow(c,850,770,356,274,'#83bc473e')
    glow(c,1422,774,410,244,'#ffaf0a27')
    glow(c,1774,690,507,326,'#ecfe5d68')
    glow(c,1614,605,482,221,'#fffcb82a')
    haze(c,1466,765,360,140,'#382503df',71)
    haze(c,1169,840,176,120,'#ffd645cb',674)
    haze(c,1424,610,229,173,'#e2bf4586',788)
  })
  add('sulphur-water','金池倒影','水流',1032,696,888,384,c=>{
    c.fillStyle=wash(c,694,1081,'#ffde4400','#f8dc4396','#fff281','#d6bc19','#746002','#594804')
    c.fillRect(1032,694,888,388)
    glow(c,1624,834,536,182,'#fffb94')
    glow(c,1498,1012,361,101,'#e0cd55a0')
    glow(c,1170,917,271,179,'#746300a8')
    const r=rand(849)
    for(let j=0;j<210;j++){
      const a=1173+r()*761,b=702+r()*219
      oval(c,a,b,r()*193,.2+r()**2*2.6,b>829?'#f3b92039':(j%2?'#b695332e':'#ffffc12c'),null,0,(r()-.5)*.035)
    }
    glow(c,1397,913,512,83,'#ffda40a0')
    glow(c,1819,977,395,210,'#ffec3285')
    c.fillStyle=wash(c,948,1011,'#45350090','#584c1a7f','#453a0e26');c.fillRect(1032,948,888,132)
    c.globalCompositeOperation='destination-in'
    c.fillStyle=wash(c,695,798,'#00000000','#00000077','#000');c.fillRect(1032,692,888,388)
    c.fillStyle=linear(c,1032,0,1410,0,['#00000000','#0000009d','#000']);c.fillRect(1032,694,888,388)
  })
  add('sulphur-foam','金池水线','水流',1095,830,825,135,(c,t,k,p)=>{
    const r=rand(370)
    for(let j=0;j<54;j++){
      c.globalAlpha=(.54+.4*sin(tau*t+j))*p
      oval(c,1200+r()*735+23*p*sin(tau*t+j),835+r()*95,13+r()*112,.2+r()*1.4,'#fff992')
    }
    c.globalAlpha=1
    c.beginPath()
    for(let a=1110;a<=1924;a+=4)c.lineTo(a,948+sin(t*tau+a*.017)*.63*p)
    c.strokeStyle='#fff989';c.lineWidth=3.5;c.shadowBlur=12;c.shadowColor='#fff860';c.stroke();c.stroke()
  },{wash:'硫黄池波纹'},{duration:3580})
  add('stone-float','白色浮石','道具',1342,776,408,213,(c,t,k,p)=>{
    const n=sin(t*tau)*p
    c.translate(1546+3*n,881+5*n);c.rotate(.018*sin(tau*t)*p);c.translate(-1546,-881)
    glow(c,1539,880,171,74,'#fff984be')
    const d='M1432 905L1435 878L1448 861L1501 851L1536 855L1582 847L1596 853L1626 851L1657 865L1650 886L1631 912L1614 911L1605 923L1441 922Z'
    path(c,d,wash(c,850,926,'#fffdf0','#dde5a1','#b4bd71','#908d4c','#ab9e41'))
    path(c,'M1435 890L1442 867L1505 854L1543 858L1560 852L1617 853L1649 861L1600 874L1528 880L1470 871L1461 909Z','#f1fbb460')
    path(c,'M1456 886L1478 864L1524 871L1511 893L1499 891L1480 917L1471 899L1464 912ZM1526 901L1540 874L1552 886L1567 882L1562 901L1547 911L1537 908L1523 918Z M1571 870L1567 909L1608 915L1653 875L1652 887L1617 916L1569 917L1559 912Z','#5f642553')
    path(c,'M1444 869L1490 857L1523 859L1546 855L1587 849L1629 853L1648 863',null,'#ffffcf9e',6)
    surface(c,d,1424,842,247,86,192,1.28)
    c.save();c.clip(new Path2D(d))
    const r=rand(774)
    for(let j=0;j<116;j++){
      const a=1430+228*r(),b=849+70*r()
      oval(c,a,b,1+r()*17,1+r()*5,b<870?'#ffffcf6b':r()<.5?'#fffad037':'#74854433',null,0,r()*1.5-.7)
    }
    c.restore()
    glow(c,1458,898,35,36,'#b9ededcc')
    glow(c,1603,863,69,27,'#ffffd897')
    glow(c,1529,922,143,16,'#e5d73e70')
  },{float:'浮石沉浮'},{duration:3370,link:'raft'})
  add('raft-wake','浮石涟漪','水流',1324,883,428,66,(c,t,k,p)=>{
    for(let i=0;i<4;i++){
      const a=(t+i/4)%1
      c.globalAlpha=sin(a*Math.PI)*.68
      oval(c,1541,915+p*sin(t*tau)*4,112+78*a,4+11*a,null,'#fff893',1.3)
    }
  },{float:'环流扩散'},{duration:3370,link:'raft'})
  add('sloping-shelf','斜岩平台','地形',589,715,716,365,c=>{
    const plane='M723 842L745 763L756 744L782 742L841 761L920 778L991 802L1047 807L1093 800L1142 830L1179 824L1196 833L1199 874L1213 919L1230 928L1249 944L1245 968L1225 962L1188 981L1197 1010L1163 1011L1161 1067L1113 1087H594Z'
    fracture(c,plane,linear(c,896,762,856,933,['#dd8e17','#8e5603','#261c03','#0d1103','#060704']),604,733,649,347,910,'#e8d7361a')
    path(c,'M701 869L770 780L753 762L794 752L928 793L909 810L767 791L761 825L826 821L848 846L935 845L960 897L1023 892L1037 905L1098 857L1123 901L1109 951L1087 1033L1003 1129L605 1098Z','#070a03a4')
    path(c,'M753 761L776 744L800 752L810 764L845 779L896 783L946 791L973 811L1011 817L1053 816L1112 829L1167 840L1197 835L1193 823L1146 829L1098 803L1052 804L1039 815L994 799L933 783L860 766L785 744L758 742Z',linear(c,756,761,1202,812,['#fffba1','#e69a21','#ffd922','#ffd84c','#ffed65','#ffa51e']))
    path(c,'M771 763L864 778L901 788L867 787L919 804L947 803L912 813L964 826L908 815L854 790Z M969 814L1031 815L1081 822L1112 833L1088 829L1029 833Z','#584009a3')
    path(c,'M868 778L909 800L926 799L943 783L961 792L934 817L961 823L948 847L975 828L1001 843L981 810L928 789Z','#39360b9d')
    path(c,'M1201 855L1186 838L1181 887L1162 920L1136 938L1141 965L1091 953L1133 984L1088 1069L1167 1042L1191 1059L1221 995L1203 972L1226 950L1244 939L1213 917Z','#36250897')
    const r=rand(348)
    for(let i=0;i<165;i++){
      const x=766+r()*409,y=744+(x-766)*.218+r()**2*22
      oval(c,x,y,r()*28,1+r()*3,i%3?'#361c0136':'#ffc3524f',null,0,.25+(r()-.5)*.54)
    }
    surface(c,plane,730,732,551,341,725,1.06)
    glow(c,798,754,112,26,'#ffeb6759')
    glow(c,1209,887,109,147,'#ffcd208d')
    glow(c,1081,790,176,87,'#c0ef4c90')
  })
  add('moss-shelf','青苔石窝','植被',996,753,184,109,c=>{
    const r=rand(667)
    path(c,'M1013 812Q1031 800 1053 799L1059 790L1084 795L1109 790L1149 815L1152 835L1074 819Z',wash(c,789,828,'#cced36','#6f8a12','#494709','#242507'))
    for(let j=0;j<260;j++){
      const a=1025+r()*117,b=794+Math.pow((a-1082)/18,2)+r()*19
      oval(c,a,b,r()*12,r()*6,b<804?'#cff7436a':b<813?'#6a8a188b':'#363905a7',null,0,(r()-.5)*1.02)
    }
    glow(c,1084,796,57,36,'#afff83a7')
  })
  add('light-bloom','萤绿花苞','植被',1003,676,162,165,(c,t,k,p)=>{
    const s=sin(t*tau)*p
    c.translate(1082,789);c.rotate(.13*s)
    glow(c,-2,0,75,63,'#caff29bd')
    glow(c,-5,-7,41+5*s,55+4*s,'#e4ff4aea')
    glow(c,0,-2,23+3*s,21,'#fff')
    for(let j=-3;j<=3;j++){
      c.save();c.rotate(j*(.61+.06*s));c.scale(.7,.75+.24*sin(j+1))
      path(c,'M-2 3Q-3 -6 -8 -8Q-17 -10 -12 -22Q-10 -15 -4 -14Q0 -11 0 -4Q4 -14 8 -14Q15 -18 14 -24Q17 -12 7 -10L3 1Z',j%2?'#fdffb8de':'#f9ffcead')
      c.restore()
    }
    oval(c,0,-4,7+s*2,8+s*2,'#fff')
  },{shine:'花芯发光'},{duration:2740,link:'bloom'})
  add('pollen','萤光花粉','特效',997,666,168,163,(c,t,k,p)=>{
    const r=rand(253)
    for(let j=0;j<54;j++){
      const u=(t+r())%1,a=1080+(r()-.5)*u*116+sin(u*tau+j)*p*7,b=789-u*(35+r()*68)
      c.globalAlpha=(1-u)**.7
      glow(c,a,b,6,6,'#eaff79c0')
      oval(c,a,b,.3+1.5*r(),r()*3.6,'#f4ffdd',null,0,(r()-.5)*2)
    }
  },{shine:'花粉飘散'},{duration:2740,link:'bloom'})
  add('scree','碎石坡','地形',0,686,768,394,c=>{
    const d='M-38 870L75 830L158 862L225 824L262 757L295 743L325 691L397 733L430 748L478 735L508 745L580 785L653 778L692 825L717 828L754 891L686 987L590 1090H-56Z'
    fracture(c,d,linear(c,545,911,565,732,['#020200','#090700','#172409','#152a19']),0,685,748,398,75,'#e2c53f13')
    path(c,'M251 828L285 761L329 692L386 730L354 727L285 804L291 793L270 840ZM394 748L417 746L434 746L454 741L496 744L489 764L468 765L448 777L442 764L418 758Z M488 758L521 758L572 778L525 763L500 774Z','#59452a74')
    path(c,'M96 917L154 778L168 825L255 828L230 858L369 821L445 859L542 859L577 825L606 849L641 849L673 909L739 965L722 1087H-33V950Z','#020401be')
    glow(c,534,785,188,94,'#30552337')
    const r=rand(531)
    for(let j=0;j<330;j++){
      const x=418+r()*280,y=771+(x-490)*.28+r()*45
      c.fillStyle=r()<.5?'#1b2c08':'#41421a'
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-1,y-10,x-8,y-23*r());c.quadraticCurveTo(x+3,y-4,x+2,y);c.fill()
    }
  })
  add('ochre','赭石前坡','地形',15,848,1246,232,c=>{
    const d='M36 973L112 937L265 905L397 909L468 912L571 897L617 911L702 915L749 899L821 892L863 889L941 870L1004 874L1109 862L1148 878L1196 860L1208 907L1218 958L1210 1004L1216 1093H33Z'
    fracture(c,d,wash(c,863,1041,'#654208','#2e250a','#110d05','#030403'),38,855,1180,232,434,'#baa22714')
    path(c,'M398 907L658 901L720 916L830 908L983 868L1104 893L1164 879L1187 872L1146 899L983 913L725 931L638 915Z','#a6731e43')
    path(c,'M382 943L519 926L614 933L676 928L819 942L892 932L868 948L961 950L1012 919L1059 950L1112 946L1137 981L1155 1007L913 1084H316Z','#08060399')
  })
  add('cliff-sprig','洞底细枝','植被',305,622,254,242,(c,t,k,p)=>{
    c.translate(373,810);c.transform(1,0,.053*sin(t*tau)*p,1,0,0)
    path(c,'M9 16Q5 -15 -31 -44Q-9 -34 -7 -32Q-9 -53 -25 -76Q-1 -58 -3 -27Q11 -26 18 -1Q20 -28 65 -60Q72 -82 83 -93Q72 -84 69 -62Q87 -72 97 -95L123 -105L132 -131L126 -102L104 -93L85 -69L108 -72Q73 -63 61 -50L87 -47L54 -45Q26 -18 29 20Z','#121a09')
    path(c,'M100 -102Q90 -122 89 -127Q104 -122 100 -102M84 -136Q87 -128 84 -122Q76 -122 84 -136M128 -133Q118 -139 121 -150Q134 -147 128 -133M136 -142Q138 -158 146 -147Z','#0d1307')
  },{bend:'嫩枝摆动'},{duration:6440})
  add('foreground-root','前景枯枝','植被',0,492,1230,588,c=>{
    c.filter='blur(5px)'
    path(c,'M-8 718Q115 724 145 825L171 802Q135 726 221 632L251 586L226 682Q253 633 299 610L398 616L303 624Q218 672 215 751L265 722L228 762Q206 802 222 825L351 851L269 933L328 899L362 923L381 910L374 958L461 1012L541 1035Q594 976 656 898Q659 963 723 929L756 951L796 939Q816 997 865 971L949 990L925 1002L1037 995L962 1042L1092 1001L1192 1006L1213 1098L-5 1103Z','#030200ed')
    path(c,'M-5 716L27 680L48 556L87 520L66 587L112 548L78 607L44 705L116 679L62 723L50 806H0Z','#020202fa')
  })
  for(const [i,a,b,w,h] of [[1,203,70,497,612],[2,1347,246,504,454]]){
    add('soot-'+i,'漂浮煤尘 '+i,'特效',a-16,b-24,w+32,h+48,(c,t,k,p)=>{
      const r=rand(i*143)
      for(let j=0;j<7;j++){
        const u=(t+r())%1,x=a+r()*w+9*sin(t*tau+j)*p,y=b+(1-u)*h
        c.globalAlpha=sin(Math.PI*u)
        glow(c,x,y,5+8*r(),6+4*r(),'#170800ba')
        oval(c,x,y,1+r(),r()*3,'#0606038c')
      }
    },{drift:'煤尘上升'},{duration:14600+i*746,frames:32})
  }
  ori(add,773,745,59,-1,'idle',778,671)
}

// -scene sulphur-pool

// +scene thorn-pit
scenes['thorn-pit']=add=>{
  add('ravine','蓝雾深渊','远景',0,0,1920,1080,c=>{
    const box=[0,0,1920,1080]
    c.fillStyle=linear(c,0,0,0,1080,['#030205','#171639','#30358f','#16205b','#030616','#00020a']);c.fillRect(...box)
    glow(c,1245,438,436,336,'#e0deff')
    glow(c,1298,431,259,222,'#f4f4ff')
    glow(c,956,627,430,331,'#2d8efeca')
    glow(c,10,581,646,405,'#7473ce88')
    glow(c,920,1070,370,192,'#000003')
    haze(c,924,579,388,292,'#2e70d48c',731)
    haze(c,1194,240,353,331,'#808fff49',180)
    surface(c,'M0 0H1920V1080H0Z',...box,43,.26)
    vDefocus(c,10,1,true)
  })
  add('bent-cedars','枯枝剪影','远景',596,43,1037,744,c=>{
    const ink='#20205099',r=rand(472)
    function bough(x,y,len,angle,n){
      const a=x+len*Math.sin(angle),b=y-len*Math.cos(angle)
      path(c,'M'+x+' '+y+'L'+a+' '+b,null,'#16173788',n*.8)
      path(c,'M'+(x-n)+' '+y+'Q'+(x*.31+a*.69+6)+' '+(b*.56+y*.44)+' '+a+' '+b+'Q'+(x*.31+a*.69+8)+' '+(b*.56+y*.44)+' '+(x+n)+' '+y,ink)
      if(n>1){bough(a,b,len*.78,angle-r()*.97,n-1);bough(a,b,len*.76,angle+r()*.85,n-1)}
    }
    bough(1402,523,121,-.31,7);bough(1342,445,66,-1.36,5);bough(675,599,104,-.16,6)
    path(c,'M1083 685Q1106 555 1220 540L1350 512Q1299 518 1234 524Q1314 500 1418 457L1496 487V772L1360 602L1379 553Q1327 593 1301 611L1247 662L1307 583Q1217 589 1188 678L1207 621Z',linear(c,1090,671,1382,450,['#26529280','#081834d9','#0e142c']))
    path(c,'M1080 663Q1105 551 1242 535Q1175 552 1139 590L1148 568Z','#d0d8ff74')
    vDefocus(c,9,1)
  })
  add('rear-rocks','雾中石群','远景',147,186,846,663,c=>{
    const r=rand(931)
    vShelf(c,'M188 222L493 242Q616 336 660 488L695 562L547 726L284 712Z',[210,218,490,500],linear(c,385,258,547,730,['#05040c','#1b1e3a','#353e80']),118,.62)
    for(let j=0;j<42;j++){
      const a=520+r()*215,b=596+(a-613)**2*.007+r()*115
      vStone(c,a,b,20+r()*48,25+r()*39,'#1e2662','#6a78ba',r,r()-.5)
    }
    haze(c,733,698,241,145,'#4463be98',41)
    vDefocus(c,6,1)
  })
  vWeb(add,1,396,560,110,230,.2,-.9)
  vWeb(add,2,798,490,106,146,.29,1)
  add('blue-grotto','岩顶垂根','地形',0,0,1920,717,c=>{
    const r=rand(642),d='M0 0H1920V203L1810 358Q1776 352 1671 372L1474 488L1340 475L1330 355L1295 310L1218 267L1168 188L1110 193L1077 143L1040 185Q985 349 915 339L880 391Q818 336 754 359L722 303L665 324L598 215L529 196L427 285L336 259L317 175L0 180Z'
    vShelf(c,d,[0,0,1920,484],linear(c,0,0,0,466,['#010004','#090711','#13132a','#111327','#424790']),106,.85)
    for(let n=0;n<90;n++){
      const x=470+r()*750,y=r()*142,h=71+r()*223,t=r()*41-20
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+t*2,y+h*.2,x-2*t,y+h*.61,x+t,y+h)
      c.strokeStyle=r()>.22?'#0602108f':'#3833605c';c.lineWidth=.7+4*r();c.stroke()
    }
    for(let j=0;j<481;j++){
      const x=433+917*r(),y=93+r()*164+53*Math.sin(x/110)
      const a=r()*56-22,t=r()*143
      path(c,'M'+x+' '+y+'q'+a+' '+(t*.4)+' '+(-a*.22)+' '+t+'q'+a+' '+(-t*.77)+' 4 '+(-t),r()<.8?'#05071275':'#35386367')
    }
    glow(c,806,358,391,277,'#0e1035c2')
    glow(c,1148,224,302,216,'#151938b8')
    glow(c,995,426,424,253,'#536de064')
    glow(c,1557,368,260,256,'#0b0d21d6')
    path(c,'M1214 130L1422 178L1568 329L1456 478L1349 497Q1352 328 1214 130','#08081397')
    glow(c,1197,442,243,208,'#909bfa8a')
    glow(c,1789,414,398,242,'#1c1d34ea')
    glow(c,1185,291,153,151,'#b2c5ff56')
    vDefocus(c,8,1)
  })
  add('arch','蛛巢岩拱','地形',0,0,581,694,c=>{
    const d='M0 0H493L447 105L389 145Q380 213 342 254L320 326L357 369L323 446L296 554L273 644L151 615L97 517L0 456Z'
    vShelf(c,d,[0,0,590,683],linear(c,135,23,306,640,['#010105','#04040e','#171528','#4b4279']),22,.91)
    glow(c,57,448,186,267,'#7167a451')
    glow(c,114,60,314,173,'#000008d1')
    const r=rand(190)
    for(const [x,y,s] of [[83,267,40],[181,271,31],[250,254,39],[314,204,28],[11,293,29]]){
      oval(c,x,y,s,s*1.37,'#040618',null,0,r()-.4)
      glow(c,x,y,s*1.56,s*1.63,'#030523')
    }
    glow(c,103,293,280,123,'#474d9c59')
    vDefocus(c,8,1)
  })
  for(const [i,x,y,s] of [[3,40,300,95],[4,128,283,79],[5,222,268,99],[6,295,224,69],[7,1693,245,105]])
    vWeb(add,i,x,y,s,s*.8,i===7?.28:.62)
  for(const [i,x,y,h] of [[1,910,33,188],[2,838,68,128],[3,869,80,81],[4,1320,8,157],[5,1392,4,103],[6,1864,111,102]])
    vDrape(add,i,x,y,h,'#482c277a',.83)
  add('spindle','菌菇岩柱','地形',31,502,315,578,c=>{
    const d='M31 1080L87 998L94 741Q111 699 97 615L121 570L173 569L218 551L265 577L274 654L298 821L345 937L318 1080Z'
    vShelf(c,d,[32,522,311,558],linear(c,87,841,277,823,['#242044','#0b0811','#13101e','#433865']),272)
    const r=rand(62)
    for(let j=0;j<42;j++){
      const x=147+r()*66,y=598-r()*28
      path(c,'M'+x+' '+y+'q'+(r()*21-16)+' -25 '+(r()*62-28)+' '+(-21-r()*68)+'q14 48 5 70','#75625c25')
    }
    vDefocus(c,6,.54)
  })
  vFungus(add,1,249,585,40,'#aa504c')
  vFungus(add,2,142,730,53,'#984f4f')
  vWeb(add,8,210,696,60,150,.43)
  add('old-bank','岩谷底床','地形',0,714,1920,366,c=>{
    const d='M0 1080V810L189 751L399 790L532 747L685 844L869 838L889 917L1031 869L1150 865L1247 783L1440 733L1646 743L1920 795V1080Z'
    vShelf(c,d,[0,730,1920,350],linear(c,0,764,0,1080,['#242760','#090c22','#000004']),117,.35)
  })
  for(const [i,x,y,s] of [[1,550,720,.9],[2,882,711,1],[3,1058,686,.92],[4,1180,766,1.1]]){
    vBriars(add,i,[[x-125*s,y+35],[x-62*s,y-18],[x,y],[x+38*s,y-19],[x+112*s,y+21]],s,'#0c1657','#283776','#695dae',.57)
  }
  add('well-light','深坑天光','光影',418,231,1061,725,c=>{
    glow(c,1036,627,415,311,'#38afffe0')
    glow(c,963,638,172,154,'#f0f8ffa6')
    haze(c,954,661,246,152,'#85d8ff91',37)
    for(const [a,d,col] of [[909,-85,'#f3c2b6c9'],[916,-28,'#ffd9ecc7'],[934,-11,'#ecb696d1'],[947,42,'#bde4ffc7'],[940,77,'#edd9ffc7']]){
      path(c,'M'+a+' 715q-20 -47 '+d+' -107q16 -29 33 3L1018 728Z',linear(c,a,603,a,715,[col,'#89b3fa10']))
    }
    glow(c,944,624,204,167,'#9bdcff90')
    vDefocus(c,19,1)
  })
  add('azure-trail','坠落光迹','特效',888,363,155,365,(c,u,k,p)=>{
    const r=rand(58)
    for(let j=0;j<17;j++){
      const x=962+r()*26,y=393+93*r()+p*Math.sin(u*vTau+j)*21
      path(c,'M'+x+' '+y+'q'+(r()*19-7)+' 63 '+(r()*10-5)+' '+(652-y),null,linear(c,x,y,x,653,['#92d4ff00','#5eb8ff5d','#fcfeffb0']),r()*4+.7)
    }
    c.globalCompositeOperation='lighter'
    glow(c,964,566,35,130,'#54dfff6c')
    glow(c,964,632,66,95,'#afe6ff81')
    glow(c,969,539,32,113,'#5dcaff78')
  },{stream:'蓝光流动'},{duration:1420,frames:19,link:'descent'})
  vSparks(add,1,883,314,121,311,'#a4e7ff',19,'descent')
  vSparks(add,2,326,458,394,267,'#a1bdff',23)
  ori(add,967,699,80,-1,'fall',999,517)
  add('west-cliff','左侧棘岩','地形',0,701,913,379,c=>{
    const d='M0 1080L88 1001L218 908L280 814L355 781L535 801L671 749L782 787L823 813L866 957L839 1080Z'
    vShelf(c,d,[0,741,894,339],linear(c,557,738,593,1080,['#542545','#291536','#15091c','#080510']),193,.6)
    glow(c,698,805,128,77,'#d5443c9d')
    const r=rand(345)
    for(let j=0;j<620;j++){
      const x=119+r()*705,y=868+213*r()
      if(x<240 && y<976)continue
      const len=r()*46
      path(c,'M'+x+' '+y+'q'+(-8-r()*31)+' '+(-len*.72)+' '+(r()*66-24)+' '+(-len),null,'#62306246',r()*6+.5)
      if(j%3===0)vSpike(c,x,y,-1+r()*2,18,'#692f55','#904374','#38102d')
    }
    vDefocus(c,6,.76)
  })
  add('east-cliff','右侧棘岩','地形',1140,105,780,975,c=>{
    const d='M1328 1080Q1272 970 1227 908L1215 840L1250 711L1391 614L1402 500L1416 474L1494 469L1604 486L1688 445L1776 389L1816 298L1920 198V1080Z'
    vShelf(c,d,[1180,211,740,869],linear(c,1331,470,1608,896,['#aeb1e2','#17152a','#0a0711','#020207']),88,.45)
    glow(c,1322,686,162,146,'#fc48848b')
    glow(c,1769,476,231,127,'#ff279754')
    glow(c,1776,429,233,235,'#9260d876')
    glow(c,1544,1000,375,204,'#000000da')
    const r=rand(462)
    for(let j=0;j<465;j++){
      const x=1334+r()*488,y=624+207*r()-(x-1350)*.28
      if(x<1380 && y<700)continue
      path(c,'M'+x+' '+y+'q'+(r()*36-16)+' -21 '+(r()*64-31)+' -48',null,'#0b0b144f',2+r()*7)
    }
    glow(c,1752,307,239,188,'#1a193688')
    vDefocus(c,6,.62)
  })
  add('edge-snow','崖边白苔','植被',1379,416,541,167,c=>{
    const r=rand(690)
    path(c,'M1399 516L1410 476Q1456 461 1533 482L1757 490L1920 476V551L1710 533L1499 501L1451 528Z',linear(c,1583,458,1580,538,['#dad9ff','#a18cbb','#230f3320']))
    for(let j=0;j<185;j++){
      const x=1405+r()*528,y=472+(x-1405)*.045+r()*25
      vStone(c,x,y,4+r()*17,2+r()*5,'#241e5926',x<1570?'#dad9ff98':'#eb76d583',r,r()*.5-.17)
    }
    glow(c,1713,506,202,69,'#fa37b397')
    vDefocus(c,5,.51)
  })
  vFungus(add,3,1483,475,32,'#b96b9e')
  vFungus(add,4,1510,487,19,'#be80a1')
  vBriars(add,5,[[68,1041],[224,913],[348,860],[568,859],[776,929],[781,1083]],1.36,'#090619','#35163e','#a0566a',.76)
  vBriars(add,6,[[1256,955],[1283,796],[1399,682],[1541,570],[1610,594]],1.18,'#0c0817','#351536','#a6548b',.85)
  vBriars(add,7,[[90,1052],[249,879],[314,788],[414,799],[538,765],[611,788]],.93,'#171127','#6a305a','#f3d6a7')
  vBriars(add,8,[[595,800],[713,757],[797,786],[843,864],[851,1003],[849,1063]],1.15,'#0a0618','#57305b','#dfc3a7')
  vBriars(add,9,[[1318,998],[1209,873],[1225,766],[1270,693],[1384,617],[1451,596]],1.18,'#27133f','#7f2759','#ffcfa6')
  vBriars(add,10,[[1224,832],[1248,730],[1314,657],[1406,604]],.98,'#521132','#de5564','#ffdf9d')
  add('amber-knot','赤色棘核','植被',534,648,385,293,c=>{
    const r=rand(908)
    for(let j=0;j<25;j++){
      const x=700+r()*66,y=761+r()*72
      oval(c,x,y,13+r()*7,13+r()*11,linear(c,x,y-18,x,y+15,['#985483','#6d283e','#2c0a23']))
    }
    for(let j=0;j<18;j++){
      const a=j*.28-2
      vSpike(c,712+62*Math.sin(a),810-46*Math.cos(a),a,15+r()*30,'#a86b51','#ffe3ae','#562e3c')
    }
    glow(c,732,772,114,98,'#fe833d62')
    glow(c,705,761,77,37,'#fff1a84e')
    for(let i=0;i<45;i++){
      const x=655+r()*124,y=774+r()*74
      oval(c,x,y,4+r()*10,r()*12,'#24072064','#fca07845',2,r())
    }
    vDefocus(c,8,.74)
  })
  add('prism','刺尖反光','光影',1133,471,453,443,(c,u,k,p)=>{
    c.globalCompositeOperation='lighter'
    const z=Math.sin(u*vTau)*p
    glow(c,1311,709,172,174,'#ff608479')
    glow(c,1337,657,88+12*z,57,'#ffb87779')
    glow(c,1404,604,46,31,'#ffffcf9a')
  },{flare:'暖光明灭'},{duration:3300,frames:17})
  vWeb(add,9,272,851,72,64,.68)
  vWeb(add,10,112,1034,65,73,.34)
  add('web-strands','横斜蛛丝','植被',108,89,1006,991,c=>{
    for(const [x,y,dx,dy] of [[148,299,86,455],[936,490,-277,594],[1067,121,-244,429],[326,286,-127,589]]){
      const r=rand(x)
      for(let i=0;i<14;i++){
        const a=x+r()*29,b=y+r()*117
        path(c,'M'+a+' '+b+'q'+(dx*.41+r()*26)+' '+(dy*.54)+' '+dx+' '+dy,null,'#8aa5ff26',.4+2*r())
      }
    }
  })
  vSpore(add)
  vSparks(add,3,1681,299,182,161,'#e693ff',23)
}

// -scene thorn-pit

// +scene mossy-boulder
scenes['mossy-boulder']=add=>{
  add('valley','青雾峡谷','远景',0,0,1920,1080,c=>{
    const box=[0,0,1920,1080]
    c.fillStyle=linear(c,0,0,0,1080,['#000403','#0e403d','#197682','#3899b5','#194342','#071b1b']);c.fillRect(...box)
    glow(c,911,439,544,362,'#267380')
    glow(c,1138,160,330,314,'#469597')
    haze(c,618,544,271,387,'#336588a8',490)
    haze(c,750,722,275,198,'#55b5d7bb',491)
    haze(c,166,687,390,267,'#71baddcc',492)
    haze(c,167,769,369,281,'#206174cb',612)
    surface(c,'M0 0H1920V1080H0Z',...box,76,.38)
    vDefocus(c,10,1,true)
  })
  add('distance','远处的岩层','远景',70,0,1518,1059,c=>{
    const d='M117 30L1143 0Q1037 56 945 189L906 232L851 227L806 274L601 310L450 262L386 282L307 236L212 174Z'
    vShelf(c,d,[117,0,1025,315],linear(c,487,59,483,309,['#010a0d','#141b20','#394f63']),636,.46)
    path(c,'M183 177Q223 254 320 319L391 365L438 450L417 390L481 423L441 380Q666 382 727 441L813 435L954 463L1011 410Q1151 290 1243 301L1368 58L1085 29Q897 222 734 252L417 269Z','#00182550')
    path(c,'M697 751Q807 670 935 648L872 685L897 681L812 729L903 841L782 748L671 755Z','#06212b48')
    path(c,'M898 725Q1031 676 1259 651L1222 701L1004 760L1155 715L1001 805V778L974 809L997 740Z','#0e35483e')
    path(c,'M695 755L759 709L900 667Q815 725 695 755M694 924L959 860L890 871Z','#b7e9ff26')
    const r=rand(303)
    for(let j=0;j<45;j++){
      const x=680+r()*181
      path(c,'M'+x+' 441q'+(-r()*70)+' '+(r()*80+116)+' '+(-r()*91)+' 207',null,'#acd3ec09',r()*9)
    }
    haze(c,676,882,165,117,'#5c7159ad',401)
    haze(c,889,599,492,350,'#2e8ca887',402)
    vDefocus(c,9,1)
  })
  add('overhang','左侧悬岩','地形',0,0,277,480,c=>{
    const d='M0 0H232L208 71L216 139L202 187L221 281L207 352L209 455L153 429L115 422L51 365L0 317Z'
    vShelf(c,d,[0,0,249,457],linear(c,0,225,225,183,['#060607','#09090b','#28243c']),111,.7)
    glow(c,44,85,133,160,'#10153e76')
    vDefocus(c,6,.57)
  })
  for(const [i,x,y,s] of [[1,58,333,109],[2,78,361,71]])vDrape(add,i,x,y,s,'#1b1515',.82)
  add('basalt','洞顶玄岩','地形',599,0,741,316,c=>{
    const d='M630 0H1299L1198 26L1050 63L1036 115L972 127L915 161L871 152Q769 201 685 184L653 153Z'
    vShelf(c,d,[630,0,684,251],linear(c,684,182,855,51,['#74698d','#222330','#0d0e18','#050606']),421,.92)
  })
  for(const [i,x,y,len] of [[3,731,142,144],[4,750,145,92],[5,949,115,56],[6,964,114,94],[7,979,110,72],[8,1015,79,80],[9,1110,25,84],[10,1152,15,68],[11,1238,12,77],[12,1254,17,100]])
    vDrape(add,i,x,y,len,'#0b1521d8',i%2?.83:.61)
  vWeb(add,1,71,47,76,103,.43)
  vWeb(add,2,786,19,132,96,.39)
  vWeb(add,3,913,-48,161,100,.34)
  vWeb(add,4,1481,356,169,219,.17)
  vWeb(add,5,1010,728,105,210,.25)
  add('silk-ribbon','斜绷蛛丝','植被',359,61,598,782,c=>{
    const r=rand(480)
    for(let j=0;j<32;j++){
      const x=908-r()*63,y=127+r()*79,ex=x-(j<19?340:221)-r()*113
      path(c,'M'+x+' '+y+'Q'+((x+ex)*.45)+' '+(270+r()*238)+' '+ex+' '+(611+r()*167),null,linear(c,x,y,ex,670,['#97adff00','#b59fff19','#919dff00']),r()*5+.35)
    }
    vDefocus(c,6,.65)
  })
  add('moss-boulder','白苔巨石','地形',86,408,566,672,c=>{
    const d='M135 1033L178 896L162 822L193 754L183 694Q192 585 330 583L428 574L523 624Q591 682 535 770L553 909L504 1017L489 1080H156Z'
    vShelf(c,d,[134,551,500,529],linear(c,176,791,552,742,['#5679c8','#101050','#0a0c28','#1d1e4c','#7783d1']),513,.83)
    glow(c,397,622,236,201,'#c1ceff9d')
    glow(c,358,951,239,142,'#374bb8a3')
    glow(c,280,867,145,144,'#010219bc')
    const r=rand(259)
    for(let j=0;j<200;j++){
      const x=193+r()*333,y=622+r()*163
      path(c,'M'+x+' '+y+'q'+(-r()*61+14)+' '+(40+r()*56)+' '+(r()*21-21)+' '+(54+129*r()),null,'#7776d327',r()*2+1)
    }
  })
  // Build loose scalloped tufts from flecks with distinct warm and cool edges.
  function tuft(i,x,y,s,ink,shade){
    add('wool-'+i,'绒苔 '+i,'植被',x-s*1.48,y-s*1.52,s*3,s*3,c=>{
      const r=rand(i*108)
      for(let j=0;j<59;j++){
        const a=r()*vTau,d=Math.sqrt(r())*s*.83,px=x+Math.sin(a)*d,py=y+Math.cos(a)*d*.86,z=s*(.12+r()*.4)
        c.save();c.globalAlpha=.74
        oval(c,px,py,z,z*.84,linear(c,px-z*.1,py-z,px+z*.2,py+z,[ink,shade,shade]),null,0,r()-.5)
        c.restore()
      }
      for(let j=0;j<90;j++){
        const a=r()*vTau,d=Math.sqrt(r())*s,px=x+Math.sin(a)*d,py=y+Math.cos(a)*d*.83
        c.save();c.globalAlpha=.31*r()
        oval(c,px,py,s*.32*r(),s*.23*r(),r()<.5?ink:shade,null,0,r()*2)
        c.restore()
      }
      glow(c,x-s*.04,y-s*.63,s,s*.72,ink+'b9')
      glow(c,x,y+s*.52,s*1.38,s*.92,shade+'91')
      vDefocus(c,5,.72)
    })
  }
  for(const [i,x,y,s,ink,shade] of [
    [1,258,672,62,'#d7defe','#536acf'],[2,443,613,51,'#ffffff','#8791e1'],
    [3,375,630,71,'#ecefff','#667ad4'],[4,500,667,66,'#eaefff','#596bc9'],
    [5,536,697,42,'#a9afff','#6175dc'],[6,332,718,75,'#a3afff','#323881'],
    [7,413,731,55,'#a8b0fc','#3b4da5'],[8,262,742,62,'#879dff','#2f3d92'],
    [9,216,828,39,'#8192ff','#374dba'],[10,450,936,52,'#6266ba','#20295b'],
    [11,529,888,32,'#8a90df','#444178']
  ])tuft(i,x,y,s,ink,shade)
  vWeb(add,6,259,817,111,154,.33)
  vWeb(add,7,436,815,133,170,.23)
  vSparks(add,1,115,403,463,262,'#89cdff',22)
  add('ravine-bed','荆谷底床','地形',0,828,1115,252,c=>{
    const d='M0 935Q88 1037 177 971L321 974L444 984L537 942L731 973L920 947L1105 929V1080H0Z'
    vShelf(c,d,[0,911,1105,169],linear(c,0,903,0,1080,['#003641','#112131','#080b19']),400,.62)
  })
  vBriars(add,1,[[-18,889],[55,996],[160,991],[276,974],[371,1013],[545,970],[710,980],[868,991],[936,916]],1,'#1b1c34','#514358','#a58e66',.73)
  vBriars(add,2,[[430,1017],[516,973],[601,991],[703,953],[842,998]],.85,'#17202f','#703329','#c38d62',.69)
  add('bridge-post','下撑木桩','道具',1002,505,202,385,c=>{
    const d='M1020 555L1065 546L1168 847L1136 868Z'
    path(c,d,linear(c,1073,747,1135,722,['#060914','#232037','#0b1017','#15152b']))
    surface(c,d,1010,524,176,362,115)
    path(c,'M1038 559L1142 821L1067 598L1100 728Z','#000512')
  })
  add('plank','倾斜断木','道具',886,440,520,231,c=>{
    const d='M916 589L1003 563L1096 533L1110 530L1141 511L1246 493L1367 472L1361 516L1126 578L1110 570L1093 583L934 606L923 599Z'
    path(c,d,linear(c,1014,541,1033,595,['#95c4e3','#6679ac','#21204e','#090924','#0d1327']))
    path(c,'M917 589L1000 561L1132 515L1106 532L1080 550L1028 563L996 577L925 600Z',linear(c,923,582,1105,542,['#4c80c1','#d6f8ff','#5883df','#2a274d']))
    path(c,'M977 592L1050 561L1086 569L1173 536L1126 562Z','#181737')
    surface(c,d,889,444,511,217,123,1.3)
    const r=rand(200)
    for(let j=0;j<105;j++){
      const x=924+r()*254,y=589-(x-924)*.31+r()*14
      oval(c,x,y,r()*13,r()*2.6,r()<.62?'#b4deff71':'#32224946',null,0,-.33)
    }
  })
  add('blue-shale','右侧页岩','地形',715,40,1205,1040,c=>{
    const d='M741 1080L884 966L932 884L1099 850L1172 767L1208 645L1188 520L1245 470L1280 461L1363 444L1527 394L1563 337L1574 240L1591 217L1652 189L1757 187L1823 161L1920 116V1080Z'
    vShelf(c,d,[729,60,1191,1020],linear(c,1291,408,1655,891,['#716da4','#1f1a2c','#0a0911','#030208','#010103']),983,.65)
    path(c,'M1387 488Q1519 434 1652 413L1920 310V626L1741 606L1612 547L1532 552L1594 531Z',linear(c,1621,413,1622,559,['#130e1c','#010008','#161326']))
    path(c,'M1377 480L1621 431L1865 392L1733 438L1892 421L1662 455L1795 483L1523 465L1595 502Z','#040310')
    path(c,'M1320 625L1431 530L1360 577L1517 531L1499 540L1756 525L1522 548L1387 604Z','#03010a')
    path(c,'M1918 928L1771 729L1903 780L1742 668L1822 714L1679 659L1605 648L1480 672L1517 623L1729 623L1922 585Z','#05050bc9')
    glow(c,1323,490,197,102,'#7830ab9e')
    glow(c,1389,447,138,161,'#9731fd77')
    glow(c,1603,361,111,137,'#ae88ff64')
    glow(c,1510,426,123,76,'#fffaffb4')
    glow(c,1514,917,543,257,'#000002')
    const r=rand(993)
    for(const [x,y,w,dy] of [[1212,486,351,-99],[1572,236,293,-57],[1538,384,172,-49]]){
      for(let j=0;j<200;j++){
        const dx=r()*w,yy=y+dx/w*dy+r()*42
        vStone(c,x+dx,yy,4+r()*17,1+r()*8,'#3a264f4e',y>400?'#f5eaffc6':'#c6c7ff6b',r,r()*.38-.36)
      }
    }
    glow(c,1483,428,121,66,'#fff8ffd9')
    glow(c,1333,471,126,87,'#c782e6ca')
    path(c,'M1201 514Q1262 442 1358 460L1401 427L1534 384L1499 419L1363 488Z',linear(c,1346,394,1353,497,['#fffafdcb','#f9dbffb8','#ac64c882']))
    glow(c,1300,473,92,35,'#fff9ffb4')
    for(let j=0;j<140;j++){
      const x=1201+r()*365,y=500-(x-1201)*.27+r()*36
      oval(c,x,y,4+r()*27,2+r()*7,r()<.4?'#35174153':'#ebd0ff56',null,0,r()*.34-.45)
    }
    vDefocus(c,6,.64)
  })
  for(const [i,x,y,h] of [[1,1183,462,154],[2,1205,402,86]]){
    add('beam-'+i,'斜木桩 '+i,'道具',x-45,y-15,150,h+42,c=>{
      c.translate(x,y)
      const d='M-24 8L-7 -6L11 -5L73 '+h+'L46 '+(h+10)+'Z'
      path(c,d,linear(c,-17,15,21,0,['#0c0412','#352640','#0e1020','#4c3855']))
      path(c,'M-21 8L-5 0L13 2L-7 18Z','#787ea6')
      path(c,'M-9 13L10 37L35 107L8 65Z','#111124')
      glow(c,53,h-2,32,24,'#a264cb9f')
      surface(c,d,-30,0,114,h+20,783)
    })
  }
  vBriars(add,3,[[920,965],[1038,921],[1122,867],[1219,734],[1181,637],[1209,578]],1.05,'#110a20','#39263b','#ab745a')
  vBriars(add,4,[[851,1009],[930,905],[1000,876],[1054,880],[1130,802],[1210,729]],.84,'#130d29','#5b424e','#dcae76',.94)
  vFungus(add,1,1799,174,29,'#663051')
  vFungus(add,2,1825,190,18,'#663639')
  tuft(12,1636,340,33,'#bdc5ff','#6269c0')
  tuft(13,1718,302,26,'#b4bfff','#4b55a3')
  add('diagonal-thread','前景长丝','植被',1578,0,342,852,c=>{
    for(let j=0;j<8;j++){
      path(c,'M'+(1636+j*6)+' 0L'+(1908+j*6)+' 702',null,linear(c,1677,0,1912,649,['#8e9fff0b','#8390ff14','#6679ff05']),3+j)
    }
  })
  for(const [i,x,y,a] of [[1,1232,414,.8],[2,1455,400,.27]]){
    add('firebud-'+i,'萤芽 '+i,'光影',x-82,y-82,164,164,(c,u,k,p)=>{
      c.translate(x,y);c.rotate(a+Math.sin(vTau*u)*p*.13)
      glow(c,0,0,69,75,'#ffe1a055')
      glow(c,0,0,37,47,'#ffd6b9c1')
      glow(c,0,0,23,32,'#fffed6')
      path(c,'M0 21Q-12 5 0 -23Q16 2 0 21','#ffffec')
      path(c,'M-3 12Q-18 -7 -5 -19L-2 -26Q-14 -9 -3 12M5 3Q18 -18 1 -37Q10 -14 5 3','#fffcbca8')
    },{dance:'萤光摇曳'},{duration:2120+i*321,frames:22})
  }
  add('pod','紫光花苞','植被',1267,295,223,248,(c,u,k,p)=>{
    const t=u*vTau,beat=Math.sin(t)*p
    c.translate(1378,429)
    glow(c,-8,-16,99,93,'#9041f6b0')
    c.rotate(-.24)
    for(let i=0;i<8;i++){
      const j=[0,7,1,6,2,5,3,4][i],x=(j-3.5)*12
      c.save();c.translate(0,17)
      c.rotate((k==='flower'?(1-Math.cos(t))*.012:.003*beat)*x*p)
      c.scale(1+beat*.034,1-beat*.036)
      path(c,'M0 0Q'+(x*1.72)+' -24 '+x+' -51Q'+(x*.82)+' -69 0 -69Q'+(x*1.8)+' -65 '+(x*1.1)+' -8Z',linear(c,x,-67,0,3,['#fff7ff','#b47df5','#5939af','#300551']),'#f5b9ff9c',1.2)
      c.restore()
    }
    for(let a=0;a<5;a++)path(c,'M-14 13Q'+(-77+a*5)+' -31 '+(-56+a*4)+' '+(-37+a*5)+'Q-67 17 -14 13','#9745b3','#e6b2ff77',1.3)
    glow(c,-27,2,52,24,'#ba44ff95')
    glow(c,-21,-8,17,13,'#f4c1ffbf')
    path(c,'M-16 1L-33 28L-32 34L-9 15L-19 36L-4 32L2 10L18 18L25 30L32 28L25 11L1 -1Z','#56105e')
    glow(c,-23,5,26,21,'#ab25ed83')

  },{flower:'花瓣展开',pulse:'花苞呼吸'},{frames:25,duration:3200,link:'blossom'})
  vSparks(add,2,1281,263,126,171,'#d69bff',29,'blossom')
  vSparks(add,3,828,437,257,191,'#9effff',18)
  ori(add,942,582,68,-1,'run',942,491,.24)
}

// -scene mossy-boulder

// +scene thorn-ledge
scenes['thorn-ledge']=add=>{
  const tau=Math.PI*2
  const stroke=(c,d,w,color)=>path(c,d,null,color,w)
  function softened(ctx,x,y,w,h,radius,draw){
    const panel=canvasTile(w,h),c=panel.getContext('2d')
    c.translate(-x,-y);c.lineJoin=c.lineCap='round';draw(c)
    ctx.save();ctx.filter='blur('+radius+'px)';ctx.drawImage(panel,x,y);ctx.restore()
  }
  function bark(c,d,g,box,seed,axis,brightness=.7){
    const [x,y,w,h]=box
    c.save();c.clip(new Path2D(d));c.fillStyle=g;c.fillRect(x,y,w,h)
    const r=rand(seed)
    for(let j=0;j<3;j++){
      for(let i=0;i<w*h/250;i++){
        const px=x+r()*w,py=y+r()*h,angle=axis+.3*Math.sin(px*.02+py*.03)+r()*.76-.38
        const l=r()**2*(3-j)*20+3
        const b=r()<.49
        c.globalAlpha=(.035+r()*.14)*(b?.6:brightness)
        oval(c,px,py,l,l*(r()**2*.36+.025),b?'#000500':'#98a14e',null,0,angle)
      }
    }
    c.restore()
    surface(c,d,x,y,w,h,seed,.9)
  }
  function leaves(c,x,y,w,h,n,color,seed){
    const r=rand(seed)
    for(let j=0;j<n;j++){
      c.save();c.translate(x+w*r(),y+h*r())
      const f=.25+r()*.95
      c.rotate(1.65*(r()-.47));c.scale(f,f);c.globalAlpha=.58+r()*.42
      path(c,'M0 0Q-14 5 -9 20Q-4 32 5 40Q17 15 0 0Z',color)
      c.restore()
    }
  }
  function fringe(c,x,y,w,h,seed){
    const r=rand(seed)
    for(let j=0;j<w/3;j++){
      const u=x+w*r(),l=h*(r()*.6+.25)*(.4+.6*Math.abs(Math.sin(u/54)))
      c.save();c.translate(u,y+r()*h*.2);c.rotate(.17*(r()-.5));c.scale(r()+.4,l*.02)
      path(c,'M-4 0L0 50L1 23L5 9L3 0Z',r()<.55?'#020908':'#090e08b0')
      c.restore()
    }
  }
  add('rift','林间天隙','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,69,0,950,['#000000','#030b09','#071b1d','#0f2a33','#152825','#060d0b'])
    c.fillRect(0,0,1920,1080)
    glow(c,931,593,622,315,'#1b6db7'); glow(c,475,652,519,333,'#1946547f')
    glow(c,1815,514,686,887,'#0b845a');glow(c,1769,482,349,390,'#d5f3a6')
    glow(c,1730,493,152,226,'#fff3bd');glow(c,1634,751,196,255,'#8be2da')
    const r=rand(416)
    for(let j=0;j<180;j++)glow(c,1312+r()*663,r()*910,30+r()*178,23+r()*135,j%2?'#a8eab10f':'#00463612')
    softened(c,1240,-21,780,941,7,c=>{
    path(c,'M1792 -41Q1596 180 1641 342L1677 318L1651 302L1612 304L1630 391L1677 418L1657 401L1674 396L1710 423L1680 436L1656 485L1705 534L1596 515L1621 662L1593 760H1321V-30Z','#0449388c')
    path(c,'M1741 784Q1822 548 1810 381L1781 259L1832 169L1972 111V995Z','#07433149')
    leaves(c,1545,123,159,326,255,'#1a644d75',933)
    leaves(c,1708,235,176,312,270,'#828c4663',292)
    leaves(c,1585,330,203,270,360,'#ffffce61',135)
    glow(c,1709,446,182,269,'#fff4a74a')
    })
    c.save();c.translate(1688,274);c.rotate(.51)
    for(let i=0;i<22;i++)glow(c,(r()-.5)*261,245,5+r()*27,r()*450+94,'#ffffd214')
    c.restore()
  })
  add('hollow','幽暗树洞','远景',0,0,1700,915,c=>{
    softened(c,-40,120,1696,730,9,c=>{
    const r=rand(311)
    for(let j=0;j<20;j++){
      const x=r()*1382,y=212+r()*310,h=r()*354
      stroke(c,`M${x} ${y}q${r()*100} ${h*.43} ${-r()*90} ${h}`,r()*21+4,'#01171d13')
    }
    path(c,'M1230 180Q955 599 904 595Q1070 611 1041 800L1606 731L1498 301Z','#07252261')
    })
    glow(c,637,581,305,205,'#24689042')
    stroke(c,'M-4 144L80 196Q103 250 82 347L58 427L61 457',2,'#030a08ca')
    stroke(c,'M235 174Q197 297 218 352L235 410L222 450',1.3,'#010604c7')
    fringe(c,76,142,73,238,937)
    fringe(c,218,235,69,179,145)

  })
  add('oak','洞口巨木','地形',761,0,1159,656,c=>{
    bark(c,'M841 -20L879 168Q940 324 1054 297L1185 192Q1156 277 1217 345C1272 414 1273 507 1063 545Q1394 550 1465 528Q1366 456 1342 381Q1315 236 1371 162L1380 152Q1611 139 1629 121L1740 72L1946 57V-32Z',linear(c,1032,74,1335,518,['#050704','#0b2014','#031616','#113331','#172117']),[779,-26,1170,610],337,1.08,.6)
    path(c,'M1169 276L1193 346C1302 408 1241 491 1167 507C1231 461 1236 436 1216 389L1171 345L1114 340L1178 338Z','#091f1e')
    stroke(c,'M1399 164Q1323 327 1386 416T1537 535',8,'#2635139b')
    leaves(c,1147,181,121,154,257,'#17423762',332)
    leaves(c,1359,106,220,98,411,'#12423096',329)
    glow(c,1372,336,178,258,'#00874547')
    const r=rand(970)
    for(let j=0;j<29;j++){
      const x=1251+r()*109,y=317+r()*120
      stroke(c,`M${x} ${y}q57 129 119 166`,r()*6+1,r()<.5?'#58682152':'#00000036')
    }
    const accent=linear(c,1407,92,1774,90,['#081305','#0a2213','#011606'])
    path(c,'M1160 0H1920V129L1798 122Q1707 146 1614 115Q1543 178 1446 131Q1365 192 1160 218Z',accent)
    fringe(c,1313,67,576,109,19)
    glow(c,1138,392,189,316,'#095d4b50')
  })
  add('cavern-roof','洞顶岩层','地形',0,0,1920,524,c=>{
    bark(c,'M-20 -35V451Q40 405 40 344L102 275L162 237L227 316L248 310L268 354L281 343L288 380L303 357L328 374L368 345L424 361L496 314L578 307L639 335L667 320L719 356L728 345L759 365L798 357L817 401L833 375Q899 380 930 329L969 307L986 335L1003 344L1008 374L1018 350L1051 365L1069 331L1101 344L1137 324L1148 278L1162 326L1187 305L1179 193L1236 214L1229 178L1280 169L1320 156L1399 80L1405 -39Z',linear(c,623,51,659,390,['#000100','#010400','#060c04','#131703','#352500']),[0,-59,1460,535],548,-.39,.45)
    glow(c,529,350,102,89,'#fcac2831')
    fringe(c,120,191,207,179,82)
    fringe(c,593,215,38,225,503)
    fringe(c,971,219,132,139,201)
    fringe(c,1016,171,156,208,289)
    leaves(c,854,132,286,134,203,'#0c180cc3',222)
    leaves(c,287,94,582,115,354,'#101503b1',218)
    glow(c,252,293,182,136,'#0f464146')
    c.fillStyle=linear(c,0,0,0,279,['#000','#000e','#0000']);c.fillRect(0,0,1920,280)
  })
  // Brush each thorn ridge along the arc of its root.
  function thicket(c,array,seed,sign){
    const r=rand(seed)
    for(let j=0;j<array.length-1;j++){
      const [x,y]=array[j],[u,v]=array[j+1],l=Math.hypot(u-x,v-y)
      c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));c.scale(1,sign)
      for(let i=0;i<l/4;i++){
        const a=r()*l,b=r()*23-9
        c.save();c.translate(a,b)
        const s=.39+r()*.85
        c.rotate((r()-.54)*2.23);c.scale(s,s)
        const h=r()*26+29
        path(c,`M-14 -10Q-9 1 -5 7L-6 10Q2 ${h*.42} ${3+r()*8} ${h}Q8 4 21 -2L15 -16L2 -22Z`,linear(c,0,-18,8,h,['#111704','#3e3305','#aa6f17','#fdb542','#fff2ae']))
        stroke(c,`M-5 5Q2 11 6 ${h}`,1.2,'#ffdb7a87')
        oval(c,-1,0,4+r()*3,4+r()*2,'#302905a3')
        c.restore()
      }
      for(let i=0;i<11;i++)oval(c,r()*l,-7-r()*37,4+r()*20,2+r()*15,r()<.53?'#151d09c4':'#3e400879',null,0,r()*4)
      c.restore()
    }
  }
  for(const [i,v] of [[[280,369],[362,343],[404,358],[457,334],[503,378],[549,333]],[[665,350],[710,353],[763,344],[817,356],[870,366]],[[331,638],[387,621],[455,632],[508,660]],[[511,659],[556,651],[650,646],[705,639],[759,624],[837,602]]].entries()){
    const x=v[0][0]-64,y=i<2?201:494
    add('thorn-arc-'+i,'琥珀棘丛 '+(i+1),'植被',x-72,y,v.at(-1)[0]-x+235,266,c=>{
      thicket(c,v,265+i,i<2?1:-1)
      if(i<2){glow(c,x+201,371,229,65,'#ffab293f');glow(c,x+178,290,192,69,'#010800d7')}
    })
  }
  add('underbrush','林下草甸','植被',0,475,944,470,c=>{
    const r=rand(881)
    path(c,'M0 544L118 548L193 542Q263 525 338 608L410 649L542 680L695 648L846 607L887 938H-20Z',linear(c,0,546,0,781,['#102225','#274622','#030a05','#010205']))
    for(let j=0;j<1350;j++){
      const x=r()*860,y=x<280?541+Math.sin((x-190)*.014)*13+r()*44:609+Math.sin((x-295)*.006)*53+r()*66
      oval(c,x,y,5+r()*23,1+r()*11,r()<.5?'#142e18bb':'#778b3658',null,0,r()-.7)
    }
    bark(c,'M-21 551L24 542L92 546L153 551Q178 563 212 571Q314 588 302 642L332 658L336 755Q96 697 -59 776Z',linear(c,0,544,8,679,['#56536b','#1c322f','#07150c','#031008','#010305']),[0,530,375,238],604,.09,.7)
    for(let j=0;j<62;j++) {
      const x=171+r()*136,y=563+r()*21
      path(c,`M${x} ${y}q7 -11 ${r()*40-20} ${-r()*33}L${x+7} ${y+3}`,r()<.7?'#233409':'#64721c')
    }
  })
  add('blue-pod','蓝色棘荚','生物',0,431,211,213,(c,t,k,p)=>{
    const a=t*tau,q=Math.sin(a)*p
    glow(c,71,540,128,94,'#2111ed8a');glow(c,71,536,79,45,'#776ff6b9')
    c.translate(69,555);c.scale(1.2,1.18);c.scale(1,1+.09*q)
    for(let i=-3;i<=3;i++){
      c.save();c.rotate(.32*i+.04*q)
      path(c,'M-15 -6Q-24 -29 -9 -33L8 -58L2 -37Q13 -32 12 -2Z',linear(c,11,-53,9,-2,['#ffe2bc','#aca8f6','#3f52a5','#100d40','#191628']))
      c.restore()
    }
    for(let j=0;j<11;j++)oval(c,Math.cos(j)*21,-5+(j%3)*-6,7,8,'#132142','#526cb1',1)
    glow(c,-6,-36,30+q*4,17,'#cddfffc3')
    oval(c,-6,-36,5,3,'#f2efff')
  },{breathe:'棘荚舒张'},{frames:22,duration:2010})
  add('briar-trunk','承托树根','地形',582,469,1214,611,c=>{
    const d='M606 1113L695 757Q714 667 803 616Q834 558 930 542Q986 524 1039 529Q1083 497 1139 522Q1174 528 1239 514L1359 515L1465 525Q1521 512 1578 519L1668 514Q1756 488 1783 551L1762 574L1744 573L1730 604L1668 618Q1609 600 1582 618L1510 647Q1436 716 1400 868L1396 990L854 1108Z'
    bark(c,d,linear(c,1086,483,1130,935,['#95ab54','#31442c','#203b1a','#0b160d','#010608','#010806']),[555,422,1265,711],996,-.34,.75)
    c.save();c.clip(new Path2D(d))
    const r=rand(61)
    for(let j=0;j<84;j++){
      const x=667+r()*621,y=777+r()*279
      stroke(c,`M${x} ${y}q107 -294 361 -371`,r()**2*52+1,j%3?'#00080a51':'#13422622')
    }
    for(let j=0;j<540;j++){
      const x=771+r()*992,y=626-(x-898)*.107+r()*147
      oval(c,x,y,r()**2*49,r()*13,r()<.49?'#0617076b':'#52753b34',null,0,r()-.87)
    }
    c.restore()
    glow(c,1503,682,287,250,'#34652250')
    surface(c,d,570,450,1211,652,198)
    for(let i=0;i<247;i++){
      const x=729+r()**2*737,y=713+(1393-x)*.21+r()*130
      if(x<810 && y<744)continue
      const w=9+r()**2*41
      oval(c,x,y,w,5+r()*.49*w,linear(c,x,y-20,x+12,y+37,['#436655','#103835','#031916','#021314']),null,0,-.3+r()*.72)
    }
    haze(c,992,729,232,154,'#79d1b545',14)
    fringe(c,1564,574,150,92,333)
    leaves(c,1550,569,118,72,91,'#051708b1',842)
  })
  add('moss-rim','苔面步道','地形',747,471,1062,195,c=>{
    const xs=[[780,612],[845,566],[915,538],[1021,531],[1103,510],[1175,529],[1317,511],[1444,532],[1544,518],[1621,520],[1703,506],[1762,516],[1784,533]]
    const r=rand(703)
    for(let j=0;j<xs.length-1;j++){
      const [x,y]=xs[j],[u,v]=xs[j+1],l=Math.hypot(u-x,v-y)
      c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
      for(let i=0;i<l*2;i++){
        const a=r()*l,s=r()**2*21+2,b=55-i/l*27+r()*13
        const lit=x<1040||x>1490||j===3
        const shade=linear(c,0,-4,2,55,lit?['#ffecd8','#b1a489','#858765','#545b37','#2b411a']:['#798958','#475826','#2a401f','#23331a','#172a13'])
        oval(c,a,b,s,r()*8+2,shade,null,0,r()*.5-.19)
        if(r()<.19)oval(c,a,b,s*r()*.8,r()*4,r()<.45?'#18300f51':'#add68b4b',null,0,r()*.8-.51)
      }
      c.restore()
    }

    for(let i=0;i<1109;i++){
      const x=810+r()*876,y=525+((x-1274)/138)**2+r()**2*68+Math.max(0,934-x)*.43
      const s=1+r()**3*9
      oval(c,x,y,s,s*(.15+r()*.51),r()<.54?'#0e261655':'#d4d56851',null,1,r()*1.3-.88)
    }
    glow(c,954,537,126,45,'#ffeec9a9');glow(c,954,532,53,17,'#fff6dfcd')
    glow(c,1096,517,81,17,'#d0daf990')
  })
  add('pendulous','洞顶悬叶','植被',1412,0,494,612,c=>{
    softened(c,1372,-79,655,567,6,c=>{
    const r=rand(333)
    for(let j=0;j<9;j++){
      const x=1567+r()*172,y=r()*246+53
      stroke(c,`M${x} 22Q${x-57} 97 ${x+33} ${y}`,3+r()*4,'#010c05d9')
      leaves(c,x-9,y-177,46,163,13,'#041006e6',773+j)
    }
    leaves(c,1465,48,189,153,161,'#011005',799)
    })
  })
  add('weeping-leaves','低垂叶串','植被',1425,15,156,607,(c,t,k,p)=>{
    c.translate(1505,33);c.rotate(Math.sin(t*tau)*.036*p)
    c.globalAlpha=.88
    stroke(c,'M0 0Q-30 227 4 406L-3 467',6,'#010f06')
    const r=rand(611)
    for(let i=0;i<24;i++){
      c.save();c.translate((r()-.5)*18-5,152+i*13);c.rotate((i%2?.76:-.76)+Math.sin(t*tau+i*.68)*.18*p);c.scale(.53+r()*.76,.25+r()*.88)
      path(c,'M0 0Q-16 27 2 55Q17 19 0 0','#031408')
      c.restore()
    }
  },{sway:'悬叶轻摇'},{duration:4728,pad:34})
  for(const [i,[x,y,s]] of [[1107,634,1],[1161,645,.64],[1465,615,1.16],[1242,634,.44],[128,741,1.2]].entries()){
    add('fungus-'+i,'绯色层菌 '+(i+1),'植被',x-63,y-56,126,119,c=>{
      c.translate(x,y);c.scale(s,s)
      stroke(c,'M5 -30L2 0Q-1 15 1 27',7,'#372216')
      path(c,'M-32 -28Q-21 -24 -9 -31Q-1 -45 15 -40Q34 -38 37 -43Q38 -28 17 -19Q-19 -11 -32 -28Z',linear(c,-25,-28,41,-30,['#361c2d','#794138','#542b2a','#984946','#532536']))
      stroke(c,'M-29 -28Q-20 -24 -9 -31Q-1 -45 15 -40Q34 -38 37 -43',1.2,'#ff976f5c')
      for(let j=0;j<9;j++)stroke(c,`M-1 -19L${j*6-23} ${-24-j}`,2,'#fbb3991f')
    })
  }
  add('pool-light','窄道冷光','光影',456,348,825,507,c=>{
    c.save()
    glow(c,850,610,351,230,'#4b96da63')
    glow(c,950,508,111,108,'#70baff7a')
    glow(c,1163,557,60,43,'#e3caf14a');c.restore()
  })
  add('forest-light','天隙浮尘','光影',1545,238,251,451,(c,t,k,p)=>{
    const r=rand(297)
    for(let j=0;j<43;j++){
      const a=t*tau+j,b=1573+r()*194+Math.cos(a)*11*p,d=282+r()*368+Math.sin(a)*17*p
      glow(c,b,d,3+j%4,3+j%4,'#efff995b')
      oval(c,b,d,.6,.9,'#ffffcebd')
    }
  },{drift:'光尘轻浮'},{frames:24,duration:4544})
  ori(add,936,536,71,-1,'run',963,434)
  add('shade','近景暗枝','植被',0,478,1920,602,c=>{
    const r=rand(5838)
    for(let j=0;j<182;j++){
      const x=60+r()*903,y=707+(1-Math.sin(x/171))*31+r()*77
      oval(c,x,y,3+r()*47,3+r()**2*23,linear(c,x,y-21,x+5,y+27,['#19260c','#10110b','#010403','#010707']),null,1,-.56+r()*.66)
    }
    leaves(c,153,692,652,96,327,'#080e05a1',552)
    thicket(c,[[44,881],[105,824],[127,761],[113,712]],47,-1)
    for(let i=0;i<31;i++){
      const x=1263+r()*159,y=852+r()*208
      oval(c,x,y,19+r()*55,7+r()*22,linear(c,x,y-19,x+4,y+12,['#244c41','#102f28','#071e19','#02100b']),null,1,-.1+r()*.4)
    }
    softened(c,-70,576,2100,612,18,c=>{
    stroke(c,'M-73 973Q34 678 367 777T879 883Q1137 707 1488 781Q1744 776 1944 866',65,'#000501dd')
    stroke(c,'M78 1119Q71 710 435 836T836 927Q1096 778 1179 829L1287 997L1576 1188',97,'#010300eb')
    path(c,'M-40 914L143 809L205 742Q340 871 480 752L705 731L613 829L917 802L981 728L1229 733L1461 820L1412 973L1934 1038V1140H-40Z','#000000ee')
    leaves(c,64,674,616,154,196,'#000501e1',869)
    stroke(c,'M1311 1193Q1550 731 1753 855',72,'#000403')
    stroke(c,'M1477 1257Q1587 874 1944 897',65,'#010703')
    });glow(c,32,759,195,132,'#db524150')
    c.fillStyle=linear(c,0,907,0,1080,['#0000','#000c']);c.fillRect(0,882,1920,230)
  })
}

// -scene thorn-ledge
return {names,featured,keys:Object.keys(scenes),create(key){if(!Object.hasOwn(scenes,key))throw Error('Unknown scene');return createStage(key)}}
})()
