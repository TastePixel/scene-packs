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

// 各场景共用播放时钟和项目格式，使用画布自身的像素坐标。
function createStage(sceneKey){
  const {width,height,layers,categories}=build(sceneKey)
  const revision='tp-gris-1.0.0-'+sceneKey
const fixed='still'
const choices=['day','dusk','rain']
const copy=o=>JSON.parse(JSON.stringify(o))
const ids=new Map()
const fields=['ms','pose','power','dx','dy','angle','opacity']
const ranges={ms:[40,5000],power:[0,2],dx:[-1000,1000],dy:[-1000,1000],angle:[-180,180],opacity:[0,100]}
const settings={x:[-2800,2800],y:[-1500,1500],scale:[.25,3],rate:[.25,3],phase:[0,60000],rotation:[-180,180]}

function frameDefaults(item,key){
  const {motion}=item
  const n=key===fixed?1:motion.n
  return Array.from({length:n},(_,pose)=>({ms:key===fixed?1000:Math.round((pose+1)*motion.ms/n)-Math.round(pose*motion.ms/n),pose,power:1,dx:0,dy:0,angle:0,opacity:100}))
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

// Feet provide a stable pivot while the knees, skirt lining and hair move separately.
function hero(add,x,y,h,dir=1,pose='stand',cloth='#352437',hair='#4799a2'){
  const tracks={stand:'迎风站立',run:'迈步',jump:'跃起',float:'悬停',swim:'游动',dive:'俯冲'}
  const clips={[pose]:tracks[pose],...(['swim','dive','float'].includes(pose)?{float:tracks.float,swim:tracks.swim,dive:tracks.dive}:{stand:tracks.stand,run:tracks.run,jump:tracks.jump})}
  const s=h/100
  add('hero','格里斯','角色',Math.floor(x-h*1.42),Math.floor(y-h*1.46),Math.ceil(h*2.84)+1,Math.ceil(h*1.86)+1,(c,u,k,power)=>{
    c.translate(x,y);c.scale(dir*s,s)
    const a=u*Math.PI*2,S=Math.sin(a)*power,C=Math.cos(a)*power
    const run=k==='run',jump=k==='jump',swim=k==='swim',dive=k==='dive',air=k==='float'
    const lift=run?3*Math.sin(2*a):jump?-13*(1-Math.cos(a)):air||swim||dive?6*S:0
    c.translate(0,-30+lift)
    c.rotate((run?.26:jump?.17:swim?.78:dive?2.49:0)+.03*S)
    const ink='#211829',face='#ffe5db',wind=(swim?45:run?29:jump?16:5)+S*4
    for(const side of [1,-1]){
      const bend=side*C, stride=run||swim?bend:0
      const kx=run?9+13*stride:jump?(side>0?13:-8):swim?-3+8*stride:side*1.6
      const ky=run?9-3*stride:jump?10:14
      const fx=run?-6+23*stride:jump?(side>0?-3:-17):swim?-7+11*stride:side*1.3
      const fy=run?25-7*side*S:jump?20+side*5:swim?24:30
      path(c,`M${-2*side} -8 L${kx-1} ${ky} L${fx} ${fy} L${kx+1} ${ky} L${3*side} -8Z`,side>0?ink:'#653e50')
    }
    const edge=-20-wind,tip=-20-1.24*wind,back=-14-1.45*wind,flare=jump||swim?-19:run?-18:0
    c.translate(0,1.2*S)
    path(c,`M${tip} ${-9+flare} Q${edge-4} 12 15 3 L18 -3 2 -48 Z`,swim||air?'#83b6ce':cloth==='#15192b'?'#45658b':run?'#a7a4a8':'#b18594',ink,.42)
    path(c,`M0 -53 Q${edge*.62} ${-36+2*S} ${back} ${-26+flare+3*S} C${tip-1} ${-23+flare} ${tip} ${7+flare} 15 1 Q8 -6 8 -26 Q8 -39 0 -53`,cloth,ink,.45)
    path(c,`M-3 -34 Q-6 -20 ${-12-wind*.4} -13 L-4 -22Z`,'#120e2199')
    path(c,`M${back} ${-26+flare+3*S} Q${tip+10} ${-21+flare} ${tip+8} ${-9+flare} Q${tip-1} ${-11+flare} ${back} ${-26+flare+3*S}`,'#f9dad34f')
    c.translate(0,-54);c.rotate(.07*S)
    path(c,'M-2 4 L-2 -9 9 -13 9 -8 11 -6 9 -5 7 -1 3 -1 1 4Z',face,ink,.5)
    path(c,`M6 -10 Q12 -11 9 -15 Q6 -18 2 -17 C-3 -23 -14 -19 ${-13-2*S} -13 Q${-17-2*S} -6 -9 -5 Q-4 -1 2 -7 L1 -3 Q6 -4 6 -10`,hair,ink,.55)
    path(c,'M-12 -14 Q-8 -19 -2 -15 Q2 -12 6 -14 M-10 -10 Q-5 -13 -2 -9 M-8 -6 Q-4 -10 1 -8',null,'#0a264c83',.55)
    path(c,'M2 -6 Q3 -15 10 -13 L10 -10 8 -11 9 -9 5 -10 5 -6 2 -4Z',ink)
    oval(c,7.7,-7.2,.46,.52,ink)
  },clips,{frames:24,duration:pose==='run'?1152:2304})
}

// The broken sculptures share the same grain, fissures and botanical line work.
function stoneWash(c,seed,x,y,rx,ry,color,opacity=.23,rough=.07){
  const random=rand(seed)
  c.save()
  for(let j=0;j<9;j++){
    const p=new Path2D()
    function edge(a,b,m,n,d){
      if(!d){p.lineTo(m,n);return}
      const k=(random()-.5)*rough*Math.pow(2,d)*.15
      const l=(a+m)/2+k*rx,q=(b+n)/2+(random()-.5)*rough*ry*Math.pow(2,d)*.15
      edge(a,b,l,q,d-1);edge(l,q,m,n,d-1)
    }
    const size=1-random()*.2
    let a=x+rx*size,b=y
    p.moveTo(a,b)
    for(let i=1;i<=32;i++){
      const m=x+rx*size*Math.cos(i*Math.PI/16),n=y+ry*size*Math.sin(i*Math.PI/16)
      edge(a,b,m,n,4)
      a=m;b=n
    }
    c.globalAlpha=opacity/8
    c.fillStyle=color
    c.fill(p)
  }
  c.restore()
}
function stoneFacet(c,shape,colors,bounds,cracks='',tone='#23283178',weight=1.25){
  const [x,y,w,h]=bounds
  path(c,shape,linear(c,x,y,x+w,y+h,colors),tone,weight)
  c.save()
  c.clip(new Path2D(shape))
  const r=rand(Math.floor((x+y)*193))
  for(let i=0;i<6;i++){
    const a=x+w*r(),b=y+h*r()
    path(c,'M'+a+' '+b+'l'+(r()-.3)*w+' '+(r()-.4)*h+'l'+(r()-.5)*w+' '+(r()-.5)*h+'Z',i%2?'#0c272e12':'#fffcf318')
  }
  if(w+h>190){
    stoneWash(c,x,y%2?x+w/4:x+w*.7,y+h*.3,w*.53,h*.54,'#fffaf7',.14,.14)
    stoneWash(c,y,x+w*.65,y+h*.9,w*.34,h*.46,'#122d42',.08,.2)
  }
  if(cracks)path(c,cracks,null,tone,weight*.65)
  c.restore()
}
function stoneFragment(add,n,x,y,w,h,palette,animated=false){
  const r=rand((n+71)*8374236)
  const u=.15+r()*.6,v=.08+r()*.28
  const shape='M0 '+v*h+'L'+u*w+' 0 '+w+' '+(.05+r()*.26)*h+' '+w*(1-r()*.14)+' '+h*.78+' '+w*(.28+r()*.42)+' '+h+' '+w*.09+' '+h*.83+'Z'
  const cracks='M0 '+v*h+'L'+w*.58+' '+h*.42+' '+w+' '+h*.17+' M'+w*.58+' '+h*.42+'L'+w*.5+' '+h+'M'+w*.58+' '+h*.42+'L'+u*w+' 0'
  add('chip-'+n,'石屑 '+n,'碎片',x-3,y-3,w+6,h+6,(c,t,k,p)=>{
    const a=t*Math.PI*2
    c.translate(x+w/2+Math.sin(a)*p*2,y+h/2+Math.sin(a)*p*5)
    c.rotate((1-Math.cos(a))*.064*p)
    c.translate(-w/2,-h/2)
    stoneFacet(c,shape,palette,[0,0,w,h],cracks,'#1d272e99',1.15)
    path(c,'M0 '+v*h+'L'+u*w+' 0 '+w*.58+' '+h*.42+'Z','#21232e29')
  },animated?{hover:'浮旋'}:{},{frames:24,duration:3600+n*170,pad:20})
}
function stoneLeaf(c,x,y,X,Y,a,b,line='#24545290'){
  const w=Math.hypot(X-x,Y-y)
  c.save()
  c.translate(x,y)
  c.rotate(Math.atan2(Y-y,X-x))
  c.scale(w/100,w/100)
  path(c,'M0 0Q38 -37 100 0Q55 37 0 0Z',linear(c,0,0,90,0,[a,b]),line,1)
  path(c,'M0 0Q34 2 100 0',null,line,.78)
  path(c,'M0 0Q38 -37 100 0Z','#ffffff23')
  c.restore()
}
function stoneBranch(add,n,x,y,w,h,stem,leaves,colors,thick=5){
  add('leaf-'+n,'叶枝 '+n,'植被',x,y,w,h,(c,u,k,p)=>{
    const a=Math.sin(2*Math.PI*u)*p
    path(c,stem,null,'#20242770',thick+1.65)
    path(c,stem,null,colors[0],thick)
    for(const [i,[a0,b0,a1,b1]] of leaves.entries()){
      const f=(Math.sin(2*Math.PI*u+i*.42)-Math.sin(i*.42))*p
      stoneLeaf(c,a0,b0,a1+f*3,b1+a*6,colors[0],colors[1],colors[2])
    }
  },{breeze:'迎风摇曳'},{frames:28,pad:20,duration:3700+n*250})
}
function stoneMotes(add,n,x,y,w,h,count,bright='#ffffff'){
  const r=rand(8393+n)
  const dots=Array.from({length:count},()=>[x+w*r(),y+h*r(),.5+Math.pow(r(),4)*2.8,r()*6.28])
  add('motes-'+n,'星尘 '+n,'光影',x-6,y-6,w+12,h+12,(c,u,k,p)=>{
    for(const [a,b,s,q] of dots){
      const d=u*Math.PI*2
      const i=a+Math.sin(d)*p*7,j=b+Math.sin(d+q)*p*7
      c.globalAlpha=.62+.38*Math.cos(d+q)
      if(s>2)glow(c,i,j,s*3,s*3,'#d6caff99')
      oval(c,i,j,s*.46,s,bright,null,0,.7)
    }
  },{glitter:'明灭'},{duration:4600+n*160,frames:24,pad:23})
}
// The palm appears at two different scales, with distinct fractures and reflections.
function stonePalm(add,rose){
  const s=rose ? .7 : 1,tx=rose?307:0,ty=rose?221:0
  const cols=rose?['#276795','#8587a6','#d3a3c2','#71a9be','#245877']:['#b04d60','#b94a51','#615b68','#577578','#749fa4']
  const line=rose?'#36587f99':'#2a2028b9'
  function chunk(id,name,box,d,cracks,shift,highlight){
    const [x,y,w,h]=box
    add(id,name,'地形',x*s+tx-3,y*s+ty-3,w*s+6,h*s+6,c=>{
      c.translate(tx,ty);c.scale(s,s)
      stoneFacet(c,d,linearPalette(shift),box,cracks,line,1.3)
      if(highlight)path(c,highlight,'#ffe3e22e',line,.55)
    })
  }
  function linearPalette(shift){return shift.map(i=>cols[i])}
  chunk('stone-index','石掌食指',[754,628,342,110],'M766 709L803 678Q854 656 916 657L970 646 1079 642 1088 696 1023 720 923 716 892 724 814 726Z','M886 656L897 723M1041 643L980 716M942 648L964 678 956 716',rose?[2,2,2,1]:[0,2,3])
  chunk('stone-palm','石掌',[648,630,511,232],'M651 689L697 699 696 672 698 642Q717 621 738 668L748 719 760 746 786 666Q809 669 813 695L803 747 824 759 870 756 901 745 940 742 955 718Q958 692 984 684L1044 644 1080 642 1082 647 1126 637 1138 654 1150 647 1138 706 1087 811 1022 831 977 841 945 854 906 847 769 834 708 792Z','M651 689L673 727 701 724 697 699M698 642L704 730 722 739 748 719 699 730M722 739L754 810 708 749 733 798M760 746L803 747 824 759 842 777 902 778 926 762 970 751 970 778 976 805 969 846M786 666L795 706 814 695M761 748L813 827 976 838 951 854M754 811L813 827 787 842M901 778L914 798M940 742L970 742 970 751 1018 732 1138 654M1041 644L1082 647 1079 680M1027 730L1097 776M1118 668L1094 772 1088 808M970 781L1038 824M976 805L995 796',[0,1,2,3,4],'M979 751L1138 654 1111 738 1088 808 1023 829 976 805Z')
  chunk('stone-wrist','断腕',[1087,647,204,184],'M1092 816L1158 654Q1235 650 1275 726L1190 824 1177 815 1095 821Z','M1100 816L1138 818 1129 759M1154 665L1231 671 1177 753 1177 815M1177 753L1240 786M1274 725L1240 765',[3,4,3])
  if(!rose){
    chunk('stone-arm','石雕手臂',[1194,714,464,380],'M1198 831L1282 720Q1448 857 1650 1022L1610 1100 1432 1100Z','M1220 851L1244 782 1265 771 1286 721M1335 766L1265 771 1324 948M1413 826L1422 974 1377 1041M1510 900L1468 1043 1554 1097',[3,4,4,3],'M1261 747L1336 766 1413 826 1422 976 1345 983 1204 837Z')
  }
}

// Ink borders and small lights shared by the underwater and cave scenes.
const azTurn=2*Math.PI
function azEdge(c,pts,fill,rough=12,seed=38){
  const r=rand(seed)
  c.beginPath()
  c.moveTo(...pts[0])
  function split(x,y,a,b,depth,d){
    if(depth<=0||Math.hypot(a-x,b-y)<2){c.lineTo(a,b);return}
    const X=(x+a)/2+d*(r()-.5),Y=(y+b)/2+d*(r()-.5)
    split(x,y,X,Y,depth-1,d*.62)
    split(X,Y,a,b,depth-1,d*.62)
  }
  for(let j=1;j<pts.length;j++)split(...pts[j-1],...pts[j],9,rough)
  c.closePath();c.fillStyle=fill;c.fill()
}
function azWash(c,pts,rgb,rough=25){
  for(let n=0;n<9;n++)azEdge(c,pts,rgb,rough,598+n)
}
// Bright, out-of-focus points interspersed with elongated pinpricks.
function azStars(add,id,x,y,w,h,n,color='#f2ffff',speed=1){
  const r=rand(n*123+Math.floor(x))
  const dots=Array.from({length:n},()=>[.5+(r()-.5)*r(),.5+(r()-.5)*r(),.25+Math.pow(r(),4)*1.9,r()*azTurn])
  add('glints-'+id,'流光 '+id,'光影',x-14,y-20,w+28,h+40,(c,u,k,p)=>{
    const z=u*azTurn
    for(const [a,b,s,t] of dots){
      const X=x+a*w+Math.sin(z+t)*3*p,Y=y+b*h-Math.sin(t+z)*6*p
      c.globalAlpha=Math.max(.07,Math.min(.97,.54+.41*Math.sin(t+z*2)*p))
      oval(c,X,Y,s*.7,s*1.14,color,null,0,.57*Math.sin(t))
      if(s>1.65){c.globalAlpha*=.45;glow(c,X,Y,4*s,4*s,'#87cbff')}
    }
  },{spark:'浮光闪烁'},{frames:22,duration:Math.round(4200/speed)})
}
function azLamp(add,id,x,y,s,color='#f5f4c3',hue='#82d9ff'){
  const a=s*.5,R=s<60?s*6:s*.83
  add('light-'+id,'方灯 '+id,'光影',x-R-14,y-R-14,2*R+28,2*R+28,(c,u,k,p)=>{
    const phase=u*azTurn,pulse=Math.sin(phase)*p*.13,drift=Math.sin(phase+.4)*p*2
    c.translate(x,y+drift)
    if(k==='rise'){
      const shift=(1-Math.cos(phase))*p
      c.translate(0,-Math.min(9,s*.15)*shift);c.rotate(.055*shift)
      glow(c,0,0,R,R,color+'81')
    }
    c.globalAlpha=Math.min(1,.74+pulse)
    glow(c,0,0,R,R,hue+'9e')
    glow(c,0,0,R*.77,R*.77,color+'58')
    c.globalAlpha=(s>100?.68:.85)+pulse*.5
    const r=rand(103)
    c.shadowColor=hue;c.shadowBlur=14+pulse*19
    const g=linear(c,-a,-a,a,a,[color+'e0',color+'ac',color+'dd',color+'bb'])
    c.fillStyle=g;c.fillRect(-a,-a,s,s)
    c.shadowBlur=0
    c.strokeStyle=color;c.lineWidth=s>100?1.4:.65;c.strokeRect(-a,-a,s,s)
    if(s>100){
      c.save();c.clip(new Path2D('M-'+a+' -'+a+'h'+s+'v'+s+'h-'+s+'Z'))
      azWash(c,[[-a,-a],[-a,.57*a],[.38*a,.76*a],[.95*a,-.36*a],[.3*a,-a]],color+'1e',a*.2)
      for(let i=0;i<s*s/9;i++)oval(c,s*(r()-.5),s*(r()-.5),.8,1.2,r()<.5?'#fffde62e':'#64474410')
      c.restore()
    }
    for(let i=0;i<24;i++){
      const t=r()*azTurn,b=a*(1.1+.24*r())+8*Math.sin(phase+t)*p
      c.globalAlpha=.54+.4*Math.sin(phase+t)
      oval(c,b*Math.sin(t),b*Math.cos(t),r()*1.7+.2,r()+.6,color)
    }
  },{breathe:'灯光明灭',rise:'升起发光'},{frames:24,duration:3800+id*290,pad:60})
}
function azSprig(add,id,x,y,h,color='#000711',tips='cap',flip=false){
  const s=Math.abs(h)/100
  add('stem-'+id,'细枝 '+id,'植被',x-52*s,h>0?y-h*1.08:y-2,s*104,109*s+4,(c,u,k,p)=>{
    c.translate(x,y);c.scale(s,h/100)
    c.transform(1,0,Math.sin(u*azTurn)*.025*p,1,0,0)
    if(flip)c.scale(-1,1)
    path(c,'M0 0V-95M0 -54Q-24 -54 -24 -73V-79M0 -30Q18 -30 18 -44V-53M0 -48Q33 -48 33 -59V-65',null,color,1.65)
    for(const [a,b,f] of [[0,-95,1],[-24,-79,.48],[18,-53,.69],[33,-65,.8]]){
      c.save();c.translate(a,b);c.scale(f,f)
      if(tips==='cap')path(c,'M-13 0Q0 -12 13 0Z',color)
      if(tips==='box'){c.fillStyle=color;c.fillRect(-4,-6,8,8)}
      if(tips==='seed')oval(c,0,1,5,6,color)
      c.restore()
    }
  },{lean:'枝条摇动'},{frames:18,duration:4200+id%7*410,pad:8})
}
function azLeaves(add,id,x,y,h,angle,color){
  const a=x+Math.sin(angle)*h,b=y-h*Math.cos(angle),s=h*.55
  add('frond-'+id,'叶片 '+id,'植被',Math.min(x,a)-s,Math.min(y,b)-s,Math.abs(a-x)+2*s,Math.abs(y-b)+2*s,(c,u,k,p)=>{
    c.translate(x,y);c.rotate(angle+.075*Math.sin(u*azTurn)*p)
    c.scale(h/100,h/100)
    if(k==='grow'){
      const bend=(1-Math.cos(azTurn*u))*p
      c.transform(1+.08*bend,0,-.065*bend,1-.14*bend,0,0)
    }
    path(c,'M0 0C-24 -24 -18 -76 0 -100Q39 -55 0 0Z',linear(c,-18,-40,19,-40,[color+'d5',color+'96',color]),color,1)
    path(c,'M0 0Q-2 -59 0 -100M-1 -42Q4 -66 14 -70',null,color,1.7)
  },{lean:'轻摇',grow:'迎流舒展'},{frames:20,duration:3600+(id%9)*240,pad:3})
}
function azFloaters(add,id,x,y,w,slope,n){
  const r=rand(239+id),specks=Array.from({length:n},()=>[r(),r()*azTurn,r()*1.9+.7])
  add('spores-'+id,'荧光孢子 '+id,'光影',x-20,y-Math.max(0,-slope)-47,w+40,Math.abs(slope)+81,(c,u,k,p)=>{
    for(const [a,t,s] of specks){
      const X=x+a*w+Math.cos(u*azTurn+t)*2*p,Y=y+slope*a+13*Math.sin(t)+p*7*Math.sin(u*azTurn+t)
      c.globalAlpha=.53+Math.sin(u*azTurn+t)*.41
      glow(c,X,Y,s*5,s*5,'#cadb6e80')
      path(c,'M'+X+' '+Y+'l'+(-s)+' '+(-s*2)+'h'+(2*s)+'Z','#f3ffb5')
    }
  },{bob:'上下浮游'},{frames:18,duration:3200+id*271})
}
function azShelf(add,id,x,y,w,h,n,tone,line,amount=.14){
  add('shelf-'+id,'层岩 '+id,'地形',x-3,y-3,w+12,h+10,c=>{
    const r=rand(id*639)
    c.translate(x,y)
    for(let i=n-1;i>=0;i--){
      const t=i/n,b=h*(t+1/n),a=t*h,d=w*(1-t)*amount,l=d*(.8+r()*.4),right=w-d*(.75+r()*.45)
      const edge=new Path2D()
      edge.moveTo(l,a+4)
      const swing=Math.min(7,(h/n)*.38)
      for(let j=1;j<=12;j++){
        const p0=l+(right-l)*(j-1)/12,p1=l+(right-l)*j/12
        const m=a+4+swing*(.5+Math.sin(j*.65+i*.3))
        if(r()<.14)edge.bezierCurveTo(p0-10,m+2,p0+23,m+5,p1,m+4)
        else edge.bezierCurveTo(p0+12,m,p1-10,m+(r()-.5)*swing,p1,m)
      }
      const body=new Path2D(edge)
      body.lineTo(right-(t<1?5:0),b+7);body.lineTo(l+7,b+7);body.closePath()
      c.fillStyle=tone;c.fill(body)
      c.strokeStyle=line;c.lineWidth=1+r()*1.6;c.stroke(edge)
      if(i===0||r()>.65){
        const ledge=new Path2D(edge)
        ledge.bezierCurveTo(right-15,a-4,l+10,a-4,l,a+4)
        c.fillStyle=line;c.fill(ledge)
      }
    }
  })
}

// Fractured stone, turned shafts and ink washes for the architectural scenes.
function twFill(c,x,y,w,h,color) {
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}
function twLine(c,d,color='#42283880',w=1){path(c,d,null,color,w)}
function twCracks(c,x,y,w,h,step,seed){
  const r=rand(seed)
  c.save()
  c.beginPath();c.rect(x,y,w,h);c.clip()
  let prev=[]
  for(let j=-1;j<Math.ceil(h/step)+2;j++){
    const row=[]
    for(let i=-1;i<Math.ceil(w/step)+2;i++){
      const p=[x+(i+r()*.9)*step,y+(j+r()*.9)*step]
      row.push(p)
      const n=row.length-1
      if(prev.length&&n){
        const a=prev[n-1],b=prev[n],d=row[n-1]
        path(c,'M'+a+' L'+b+' '+p+' '+d+'Z',r()>.5?'#fcf5e509':'#1f12200b','#43132626',.65)
        if(r()<.13)path(c,'M'+a+'L'+[a[0]+step*.04,a[1]+step*.1]+' '+[a[0]+(b[0]-a[0])*.44,a[1]+(b[1]-a[1])*.44]+'Z','#32102390')
      }
    }
    prev=row
  }
  c.restore()
}
function twCloud(c,x,y,w,h,color,seed=1){
  const r=rand(seed)
  c.save();c.translate(x,y);c.scale(w,h)
  for(let j=0;j<9;j++){
    const rr=.94+r()*.07
    const p=new Path2D()
    let n=0
    for(let i=0;i<=1080;i++){
      const a=i*Math.PI/540
      n=n*.90+(r()-.5)*.016
      const d=rr+n+Math.sin(5*a)*.06+Math.cos(12*a)*.032+Math.sin(27*a)*.02
      p.lineTo(d*Math.cos(a),d*Math.sin(a))
    }
    c.globalAlpha=.15;c.fillStyle=color;c.fill(p)
  }
  c.restore()
}
function twDust(add,id,x,y,w,h,n,seed=2,color='#fff'){
  add('stars-'+id,'浮光 '+id,'光影',x,y,w,h,(c,u,k,p)=>{
    const r=rand(seed),t=u*Math.PI*2
    for(let i=0;i<n;i++){
      const a=r()*Math.PI*2,b=t+a
      const xx=x+16+r()*(w-32)+4*p*Math.sin(b),yy=y+16+r()*(h-32)+5*p*Math.cos(b)
      const s=.3+Math.pow(r(),4)*2.1
      c.globalAlpha=.55+.42*Math.sin(b)
      if(s>1.5)glow(c,xx,yy,6,6,'#9ebfffaa')
      oval(c,xx,yy,s,s*.55,color,null,1,.9)
    }
  },{gleam:'闪烁'},{duration:4500+seed*47,frames:18})
}
function twColumn(c,x,y,w,h,fill,ink='#5f253c80'){
  c.save()
  c.translate(x,y);c.scale(w/40,h/300)
  path(c,'M0 0H40L36 16V42L30 56V80L34 98V121L26 140V159L35 182V200L28 212V245L35 253V300H5V253L12 245V212L5 200V182L14 159V140L6 121V98L10 80V56L4 42V16Z',fill,ink,.9)
  path(c,'M4 42H36L10 70V56ZM14 145L26 142V159L35 182L5 200L28 212L12 231V212L5 200V182L14 159Z','#320f211a')
  for(const [a,b] of [[0,40],[17,33],[40,37],[54,25],[80,26],[98,32],[115,33],[120,33],[142,15],[158,16],[181,34],[187,30],[199,34],[213,20],[244,20],[255,36],[262,33],[297,36]]){
    twFill(c,20-b/2,a,b,3,fill)
    twLine(c,'M'+(20-b/2)+' '+a+'h'+b+'m0 3h-'+b,ink,.9)
  }
  c.restore()
}
function twArch(c,x,y,w,h,r,fill,ink='#5b273c88'){
  const center=x+w/2,base=y+h
  const d='M'+x+' '+y+'h'+w+'v'+h+'H'+(center+r)+'v-'+r+'a'+r+' '+r+' 0 0 0 -'+2*r+' 0v'+r+'H'+x+'Z'
  path(c,d,fill,ink,.9)
  c.save();c.clip(new Path2D(d))
  twCracks(c,x,y,w,h,Math.max(19,w*.47),Math.round(x+y))
  twLine(c,'M'+(center-r*1.23)+' '+(base-r)+'a'+r*1.23+' '+r*1.23+' 0 0 1 '+2.46*r+' 0',ink,.6)
  c.restore()
}
function twTier(c,x,y,w,h,n,fill,ink='#451d3569',gap=.68){
  const step=w/n,r=step*gap/2,top=Math.min(h*.43,r*2.6)
  for(let i=0;i<n;i++)twArch(c,x+step*i,y,step,top,r,fill,ink)
  for(let i=0;i<=n;i++)twColumn(c,x+i*step-(1-gap)*step*.5,y+top,step*(1-gap),h-top,fill,ink)
  for(const a of [y,y+top,y+h-1]){
    twFill(c,x-step*.19,a-1,w+step*.38,2,fill)
    twLine(c,'M'+(x-step*.19)+' '+a+'h'+(w+step*.38),ink,.9)
  }
}
function twFlower(add,i,x,y,h,color,dx=0){
  const w=Math.max(24,Math.round(h*.32))
  const a=Math.min(x,x+dx)-w-12
  add('sprig-'+i,'枝灯 '+i,'植被',a,y-h-22,Math.abs(dx)+2*w+24,h+24,(c,u,k,p)=>{
    const t=Math.sin(u*Math.PI*2)*p,r=rand(i+571)
    c.translate(x,y);c.transform(1,0,t*(k==='gust'?.068:.021),1,0,0)
    const top=-h*.55,x2=dx
    const pen=Math.max(1,h*.017)
    twLine(c,'M0 0 V'+(top*.48)+' Q0 '+(top*.72)+' '+x2*.5+' '+top*.72+'T'+x2+' '+top+'V-'+h,color,pen)
    for(let j=0;j<5;j++){
      const left=(j%2===0?1:-1),b=x2+left*(.12+r()*.75)*w,q=-h*(.57+r()*.42)
      const z=top-(j%3)*h*.065
      twLine(c,'M'+x2+' '+z+'Q'+b+' '+z+' '+b+' '+(z-12)+'V'+q,color,pen*.32)
      const s=2+r()*h*.017
      twFill(c,b-s,q-s,s*2,s*2,j===2?color:'#535052ad')
    }
    twFill(c,x2-2,-h,4,4,color)
  },{sway:'随风轻摆',gust:'阵风'},{duration:3800+i*192,frames:18,pad:44})
}
function twShard(add,id,x,y,w,h,color,seed){
  add('shard-'+id,'悬石 '+id,'碎片',x-15,y-19,w+30,h+38,(c,u,k,p)=>{
    const t=2*Math.PI*u
    c.translate(x+w*.5+1.6*p*Math.sin(t),y+h*.5+5*p*Math.cos(t))
    c.rotate(.044*p*Math.sin(t));c.translate(-w*.5,-h*.5)
    const d='M0 '+h*.4+'L'+w*.22+' 0 '+w+' '+h*.3+' '+w*.89+' '+h*.66+' '+w*.39+' '+h+' '+w*.06+' '+h*.66+'Z'
    path(c,d,color,'#901c3577',.95)
    c.clip(new Path2D(d))
    path(c,'M0 '+h*.4+'L'+w*.55+' '+h*.55+' '+w+' '+h*.3+'V'+h+'H0Z','#500e324f')
    path(c,'M0 '+h*.4+'L'+w*.55+' '+h*.55+' '+w*.39+' '+h+'H0Z','#ffaaa638')
    twCracks(c,0,0,w,h,w*.64,seed)
  },{lift:'升降'},{duration:3600+seed*70,frames:20})
}

function sandEdge(c,x1,y1,x2,y2,r,rough){
  if(Math.hypot(x2-x1,y2-y1)<3){c.lineTo(x2,y2);return}
  const h=rough*(r()-.5),a=(x1+x2)/2,b=(y1+y2)/2+h
  sandEdge(c,x1,y1,a,b,r,rough*.62)
  sandEdge(c,a,b,x2,y2,r,rough*.62)
}
function sandMotes(add,id,x,y,w,h,col,n,size){
  const r=rand(x+y)
  const dots=Array.from({length:n},()=>[r()*w,r()*h,r()*6.28,(.4+r()**5*2)*size])
  add('drift-'+id,'风尘 '+id,'光影',x-48,y-45,w+96,h+90,(c,u,k,p)=>{
    const a=2*Math.PI*u
    for(const [dx,dy,t,s] of dots){
      c.globalAlpha=.54+.43*Math.sin(a+t)
      oval(c,x+dx+p*14*Math.sin(a+t),y+dy+p*8*Math.cos(t+a),s,s*.58,col,null,0,t)
    }
  },{gust:'随风飘散'},{frames:24,duration:3200})
}
function sandChip(add,id,x,y,d,col,size=1){
  add('chip-'+id,'赤岩碎块 '+id,'碎片',x-size*62-23,y-size*62-24,size*124+46,size*124+48,(c,u,k,p)=>{
    const a=2*Math.PI*u
    c.translate(x,y+Math.sin(a)*p*6)
    c.rotate(.1*p*Math.sin(a));c.scale(size,size)
    path(c,d,col,'#81233661',1.2)
    c.clip(new Path2D(d))
    path(c,'M-56 -42 L5 -4 45 -32 5 44 -40 50Z','#430a2230')
    path(c,'M-56 -42 L5 -4 15 -57Z','#ffbea92f')
  },{turn:'悬转'},{frames:20,duration:3400+id*43})
}

// +scene broken-hand
scenes['broken-hand']=add=>{
  add('sky','云天','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,520,0,710,950,['#fffdf5','#faf5f3','#e5e3e3','#fbf7f6'])
    c.fillRect(0,0,1920,1080)
    stoneWash(c,944,236,410,620,256,'#c6c4c5',.28,.12)
    path(c,'M72 430Q348 442 522 222L602 127 760 43 786 94 936 154 1073 132 1190 61 1252 2 1317 62 1545 81 1791 13 1913 0 1920 730H0Z',linear(c,981,29,1002,495,['#8889912a','#b4b6be25','#cbcdd200']))
    stoneWash(c,205,366,448,204,163,'#bec5ce',.12,.18)
    stoneWash(c,13,1354,480,890,480,'#c4c2c7',.36,.096)
    stoneWash(c,65,1514,872,690,310,'#b2b4bd',.28,.09)
    stoneWash(c,11,2024,580,393,610,'#a7aeb4',.24,.09)
    glow(c,1010,415,795,745,'#fffff37d')
    glow(c,365,891,544,435,'#fffef9')
    glow(c,0,476,455,432,'#ddcdca66')
  })
  for(let j=0;j<3;j++){
    const y=882+j*41,r=rand(j*1342+11)
    add('ridge-'+j,'灰色山脊 '+(j+1),'地形',0,y-45,1920,1125-y,c=>{
      let s='M-2 1081'
      for(let x=-2;x<=1935;x+=12)s+='L'+x+' '+(y+10*Math.sin(x*.01)+5*Math.sin(x*.028)+r()*8)
      path(c,s+'V1082Z',linear(c,0,y,0,1080,['#c7c8cb32','#fcf9f9']), '#9898a046',.72)
      for(let i=0;i<2;i++)path(c,s,null,'#7d7e8b3b',.55),c.translate(0,6+j*3)
    })
  }
  const light=['#fffdf9','#f9f7f7','#c7c9ce'],shadow=['#e0dfe0','#babcbe','#81858b']
  const block=(id,name,box,d,palette,cracks,alpha='#23242cb5',wt=1.8)=>{
    add(id,name,'地形',...box,c=>stoneFacet(c,d,palette,box,cracks,alpha,wt))
  }
  block('arch','半埋拱门',[5,870,335,130],'M10 994Q178 792 336 980L267 988Q197 904 84 993Z',light,'M199 888L201 916M110 908L132 933M247 907L230 938','#59585e46',1)
  block('fallen','倒塌的石柱',[1190,805,380,164],'M1194 963L1196 912 1224 916Q1254 892 1274 890L1290 901 1315 884 1321 886 1318 881 1415 814 1460 811Q1468 876 1494 904L1488 919 1559 956Z',shadow,'M1264 888Q1311 929 1324 968L1286 897M1224 913L1250 968M1321 886L1489 919M1395 820Q1432 924 1492 964M1416 814Q1422 892 1517 971M1440 812Q1448 867 1501 921M1383 963L1453 821','#25293472',1.18)
  block('east','远处瓦砾',[1660,881,260,110],'M1663 971L1748 914 1782 904 1795 892 1810 904 1818 925 1836 912 1929 959 1929 984Z',shadow,'M1750 914L1721 957M1810 904L1800 945 1784 905M1821 965L1818 925 1800 945','#32363a67',1.3)
  block('west','西侧瓦砾',[286,918,405,134],'M288 1040L339 1004 374 1018 385 986 489 944 527 981 548 982 613 1011 669 996 688 1041Z',light,'M489 944L511 982 548 982 556 1038M511 982L421 1010 447 1042M372 1018L421 1010M548 982L599 1038 609 1011','#37383e5f',1.3)
  block('slab','东侧瓦砾',[1430,905,365,150],'M1438 1025L1578 966 1666 920 1699 934 1764 990 1784 1044Z',shadow,'M1441 1038L1665 924 1682 956 1699 934 1739 988M1682 956L1612 1006 1577 966 1617 1046M1662 963L1699 1042M1537 1049L1543 983 1570 1047')
  const fingers=[
    [[774,635,153,387],'M776 938L825 741 870 646 918 718 897 776 862 911 907 984 799 1007Z',shadow,'M808 804L850 782 879 768 898 773 841 756 825 741M841 756L905 700 915 731M854 671L877 657M801 907L862 911'],
    [[858,710,173,298],'M862 923L893 884 920 820 953 784 968 750 990 713 1027 766 963 884 912 978Z',light,'M888 886L937 902 1008 791M968 749L971 785 1001 754 996 722M862 899L930 939 937 902','#31374086',1.15],
    [[926,782,130,287],'M929 1053L932 996 971 868 1008 789 1020 785 1021 794 1035 791Q1067 809 1030 925L1014 998 1019 1054Z',shadow,'M943 993L1016 999M982 904Q1016 911 1030 925M957 919L1037 834 1050 808 1018 845 1021 794'],
    [[648,488,287,589],'M651 796C646 676 656 636 650 530Q648 486 685 497Q703 501 714 524L734 575 744 649 742 676 750 706 760 823Q763 852 809 910L872 910L929 1055 753 1061Z',light,'M650 508Q670 517 652 600L648 679M651 703L713 524 698 553 701 507M742 676L716 678M673 840L712 852 758 829 726 846 679 870M809 910L852 982 918 1030M801 1024L831 928M839 976L805 988M857 1008L908 1021'],
    [[501,591,341,485],'M527 688L509 620Q503 599 538 599C567 607 597 637 626 699Q640 726 651 776L709 919 749 948 826 1050 687 1054 608 963Z',light,'M509 616Q523 619 530 689L514 638 589 682 596 712 619 690M593 640L598 755 586 907 597 819 706 905M650 775L610 795M710 917L700 984 673 1049 636 1001 608 963 676 1009M711 950L731 937M758 952L734 1015 773 1049'],
    [[1070,832,197,248],'M1109 1085L1081 939Q1073 878 1111 845L1119 858 1127 841Q1160 833 1171 866L1233 1006 1230 1019 1257 1065 1221 1086Z',light,'M1081 920L1128 991 1126 846M1096 858Q1102 920 1152 949L1183 939 1191 913 1163 849M1128 991L1189 1077M1233 1010L1202 1088M1196 929L1154 945']
  ]
  fingers.forEach((v,i)=>block('finger-'+i,'断指 '+(i+1),...v))
  add('rings','石指环','建筑',858,758,170,199,c=>{
    for(const [x,y,w] of [[955,768,61],[929,793,69],[925,798,66],[914,817,70],[873,895,69]]){
      c.save();c.translate(x,y);c.rotate(.52)
      path(c,'M0 0h'+w+'v7H0Z','#e7e5e5','#878589',.9);c.restore()
    }
  })
  block('dark','掌心阴影',[601,961,116,84],'M606 1015L696 971 714 1041Z',['#292c31','#57585a'],'')
  hero(add,732,1050,125,1,'run','#39393f','#3ca6a7')
  add('ground','白色沙地','地形',0,894,1920,186,c=>{
    path(c,'M-1 1038Q368 1035 670 1049Q936 1049 1112 1052L1112 1076Q1242 1078 1444 1041L1920 1037V1080H0Z','#fdf9f7','#a6a3a4',.85)
    glow(c,786,1051,470,41,'#fffdfa')
    glow(c,173,1033,308,135,'#fffffcf7')
  })
  block('shard','前景碎石',[1203,957,387,123],'M1207 1084L1252 1042 1260 1048 1268 1032 1354 966 1435 1003 1464 1007 1580 1068 1581 1088Z',light,'M1232 1083L1260 1048 1321 1071 1308 1026 1347 1002 1354 966 1380 1038 1453 1012 1395 1084M1380 1038L1437 1088M1509 1083L1453 1012M1308 1026L1327 1055 1347 1002')
  block('side','前景碎石 2',[1590,965,330,115],'M1591 1082L1660 1052 1721 1049 1726 1017 1833 974 1875 1014 1922 1033V1081Z',light,'M1750 1081L1721 1049 1793 1034 1833 974 1855 1010 1793 1034 1814 1088M1855 1010L1875 1014M1652 1055L1667 1083')
  ;[[334,1043,26,37],[465,1021,14,21],[494,1054,13,9],[537,1037,26,10],[1074,1056,20,22],[1662,1028,39,37],[1778,1045,39,24],[1841,1057,52,40],[895,1045,61,49],[823,1053,45,38]].forEach((b,i)=>stoneFragment(add,i+1,...b,light))
  stoneMotes(add,1,928,1026,83,32,76)
}

// -scene broken-hand

// +scene water-steps
scenes['water-steps']=add=>{
  add('cobalt','水下天光','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,100,0,1660,840,['#032838','#015486','#045a81','#001a2d']);c.fillRect(0,0,1920,1080)
    glow(c,1510,0,660,550,'#049acc')
    glow(c,0,600,790,420,'#008acbba')
    azWash(c,[[842,-50],[983,57],[1146,194],[1305,174],[1308,299],[1512,377],[1700,344],[1770,0]],'#00b3b421',63)
    path(c,'M1142 463Q1148 311 1283 361L1893 695V1080H1380Z','#00001556')
    path(c,'M0 0H192V242H0',linear(c,0,0,120,220,['#02a9af84','#00d2ee4d']),'#e8f9ff',1.5)
    path(c,'M-16 441L0 0H580L-3 547Z','#00010b23')
    path(c,'M127 1080V480C127 151 546 164 800 -80',null,linear(c,100,600,460,0,['#9cecf4','#bcebf9','#044c96']),61)
    for(const [j,a] of [655,743,790,838].entries()){
      path(c,'M'+a+' -2Q540 '+(207-j*25)+' 337 213Q88 335 95 568',null,'#b8eafa90',1)
    }
    path(c,'M0 389Q57 357 57 284V68Q57 14 87 36Q121 43 129 -9M8 242V140Q8 79 29 70Q70 57 71 -5M8 158V47Q8 21 22 24V0',null,'#8aeff9b6',4)
    path(c,'M197 1013C197 758 378 779 378 669V615M378 688Q419 656 419 636V540M419 600Q406 602 406 573M378 634Q344 624 344 587M378 629Q356 622 356 594V520M356 593Q382 595 382 568V443M356 543Q390 543 390 520V443',null,'#acffffaa',3.2)
    path(c,'M199 1080Q180 857 288 787',null,'#adffff9a',10)
  })
  add('depth','深蓝水层','地形',0,519,1920,561,c=>{
    c.fillStyle=linear(c,0,570,1638,1040,['#10d5ef71','#15c9ea80','#119fe578','#00b7c234'])
    c.fillRect(0,522,1920,558)
  })
  azShelf(add,1,300,631,589,359,17,'#05628780','#4fe3f297',.42)
  add('shaft','斜射光束','光影',135,0,1690,1080,c=>{
    c.fillStyle=linear(c,733,378,1063,701,['#57edff00','#009cf846','#57cbfe50','#00b9ff3a','#12d0fe00'])
    c.fillRect(135,0,1690,1080)
  })
  for(const [i,a,y,f] of [[1,1459,116,1],[2,1637,605,.63]]){
    add('kelp-'+i,'三角海草 '+i,'植被',a-122,y-92,240,1392-y,(c,u,k,p)=>{
      c.translate(a,y);c.transform(1,0,.011*p*Math.sin(azTurn*u),1,0,0)
      const light=i===1
      path(c,'M0 '+(light?1110:680)+'V23',null,light?'#a4985259':'#001019',2)
      const r=rand(i*72)
      for(let j=0;j<(light?17:10);j++){
        const h=j*62+15,b=(r()*.8+.24)*55*(j%2?1:-1),s=8+r()*43
        const color=light?linear(c,0,0,0,940,['#c2d9f158','#67dae68b','#52caacaf']):'#000d11'
        path(c,'M0 '+(h+95)+'Q'+b+' '+(h+95)+' '+b+' '+(h+68)+'V'+h,null,light?'#95743d58':'#00161d',1.7)
        path(c,'M'+b+' '+h+'l'+(-s/2)+' '+(-1.63*s)+'h'+s+'Z',color)
        path(c,'M'+(b+13)+' '+(h+7)+'l'+(-s*.3)+' '+(-s*1.05)+'h'+(s*.6)+'Z',color)
      }
    },{sway:'水草摆动'},{frames:25,duration:6050+i*520})
  }
  azShelf(add,2,112,922,899,166,8,'#010913','#016082',.08)
  azShelf(add,3,477,980,502,89,4,'#010813','#063c52',.05)
  azStars(add,1,438,482,1211,583,370,'#ccf4ff')
  azStars(add,2,898,702,530,352,122,'#eafcff',1.3)
  hero(add,966,602,93,1,'float','#376786','#4eb4c8')
  add('waterline','水面波纹','光影',-3,510,1753,31,(c,u,k,p)=>{
    c.beginPath();c.moveTo(0,521)
    for(let x=0;x<=1740;x+=10){
      const y=521+8*Math.exp(-((x-965)**2)/6800)+Math.sin(x/93)*1.4+p*Math.sin(u*azTurn+x/81)*2
      c.lineTo(x,y)
    }
    c.strokeStyle='#caefff';c.lineWidth=2;c.stroke()
  },{ripple:'水波起伏'},{duration:4300})
  add('cliff','洞壁剪影','地形',1505,0,415,1080,c=>{
    path(c,'M1516 0C1483 122 1666 74 1682 193S1727 503 1714 618C1700 773 1806 764 1722 914S1599 982 1571 1080H1920V0Z','#000001')
  })
}

// -scene water-steps

// +scene open-water
scenes['open-water']=add=>{
  add('pelagic','水下天光','远景',0,0,1440,900,c=>{
    c.fillStyle=linear(c,115,0,1260,803,['#0056a4','#008bd3','#00bcde','#088aba']);c.fillRect(0,0,1440,900)
    glow(c,1102,-63,692,527,'#58efff')
    path(c,'M0 571L637 0H789L247 596Z','#73cbf11a')
    path(c,'M0 0H600L438 342L0 251Z','#00539424')
    azWash(c,[[390,-45],[534,189],[698,49],[746,209],[922,396],[1363,488],[1488,402],[1457,-16]],'#9de4fc0b',58)
    glow(c,663,420,350,374,'#65d1f583')
    path(c,'M1236 462L1313 432L1342 414L1371 450H1440V900H731Z','#02629a46')
  })
  azShelf(add,1,-82,393,1095,190,10,'#0d6ca334','#70e4ff2c',.04)
  azShelf(add,2,547,368,709,269,11,'#1987bd23','#7bffff2a',.012)
  azShelf(add,3,529,473,933,371,14,'#00568c4a','#64dbfa40',.18)
  azShelf(add,4,-107,618,902,245,8,'#006a998d','#54caf678',.04)
  azShelf(add,5,172,685,970,222,5,'#084567b1','#69cfff7d',.06)
  azStars(add,1,637,-60,857,255,246,'#ecffff')
  azStars(add,2,1034,-52,370,356,126,'#d6ffff')
  const shoal=[[181,394],[264,249],[323,198],[448,374],[521,396],[584,134],[539,256],[711,425],[708,342],[792,103],[825,113],[783,144],[931,429],[969,384],[985,199],[1012,308],[1081,481],[1063,170],[1105,251],[1202,143],[829,3],[1230,131]]
  shoal.forEach(([x,y],i)=>{
    add('fry-'+i,'游鱼 '+(i+1),'生灵',x-44,y-17,88,34,(c,u,k,p)=>{
      const ph=azTurn*u,dir=i%4===0?-1:1
      c.translate(x+10*Math.sin(ph)*p*dir,y+2*Math.sin(ph*2)*p)
      if(k==='bank'){c.scale(Math.sign(Math.cos(ph))*Math.max(.21,Math.abs(Math.cos(ph))),1);c.rotate(.34*p*Math.sin(ph))}
      c.scale(dir,1);c.rotate(.08*Math.sin(ph)*p)
      c.globalAlpha=[.92,.61,.57,.32,.53][i%5]
      const body=linear(c,-12,0,8,0,[i%3?'#9bd6ec':'#e72848',x<800?'#e84c61':'#deeeff'])
      const t=Math.sin(ph*3)*1.84*p
      c.scale(1,i%3?.53:1)
      path(c,'M-2 -4Q11 -5 9 1Q9 5 -5 3L-11 '+(4+t)+'L-11 '+(-4+t)+'Z',body)
      oval(c,6,.2,1.6,1.8,i%2?'#98234e':'#101c35')
    },{fins:'摆尾游动',bank:'侧身转向'},{duration:2620+i%8*171,frames:21})
  })
  for(const [i,x,y,s] of [[1,408,270,1.2],[2,427,565,.97],[3,605,622,1],[4,755,725,1.05],[5,927,587,.92],[6,997,671,1.08],[7,479,178,.78]]){
    add('ray-'+i,'扇鳍鱼 '+i,'生灵',x-57,y-31,88,67,(c,u,k,p)=>{
      c.translate(x+8*Math.sin(u*azTurn)*p,y+5*Math.sin(azTurn*u*2)*p);c.scale(s,s)
      c.globalAlpha=i===7?.18:.69
      const a=Math.sin(azTurn*u)*p*4
      path(c,'M-17 0L8 -1Q9 8 -3 9L-10 '+(15+a)+'Q-18 10 -17 0',linear(c,-17,9,11,-1,['#e79ecf','#9587bb','#00336c']))
      path(c,'M-10 '+(14+a)+'Q-16 '+(19+a)+' -17 2Q-15 11 -3 8Z','#baf5ef')
    },{glide:'滑翔'},{duration:3890+i*123,frames:23})
  }
  add('diver','潜水身影','角色',679,419,95,96,(c,u,k,p)=>{
    const a=azTurn*u
    c.translate(724+Math.sin(a)*p*5,461-Math.sin(a*2)*p*4)
    if(k==='turn')c.rotate(azTurn*u + Math.sin(a)*p*.3)
    path(c,'M-18 -1Q0 -4 18 -1L0 '+(25+2*Math.sin(a)*p)+'Z',linear(c,0,0,0,25,['#004561','#075477']))
    path(c,'M-2 0L-4 -9M1 0L2 -10',null,'#367b9d',1.4)
    oval(c,-5,-10,1.4,1.4,'white');oval(c,4,-6,1.1,1.2,'white')
  },{dive:'下潜',turn:'翻转潜游'},{duration:3040,frames:24})
  add('chasm','洞壁剪影','地形',0,0,1440,900,c=>{
    path(c,'M0 0H45V59Q89 78 123 106L191 243Q163 285 158 354Q152 367 152 301H145V393Q139 421 136 386V344Q100 407 102 449C103 512 59 453 61 519L151 640L294 706L326 900H0ZM1440 550Q1405 535 1400 540L1397 332Q1393 327 1390 340L1383 550H1344L1343 486Q1339 476 1338 491V551Q1290 551 1247 644L1162 900H1440Z','#000209')
    const g=linear(c,0,335,0,537,['#139ebc9a','#00000000']);path(c,'M1381 540L1391 334Q1394 328 1397 334L1400 540Z',g)
    for(const [x,y,b,d] of [[16,71,114,81],[100,674,169,180],[233,756,161,91],[1210,690,80,122],[1238,663,58,86]])
      path(c,'M'+x+' '+y+'c0 -'+d+' '+b+' -'+d+' '+b+' 0',null,'#433f35',1)
  })
  const reefs=[[-38,88,239,187],[-24,517,146,71],[65,646,248,132],[0,743,363,165],[240,718,261,107],[297,820,321,96],[445,873,152,47],[899,605,361,139],[987,603,311,133],[801,705,394,154],[812,784,248,123],[992,707,519,206],[1130,645,340,123]]
  reefs.forEach(([x,y,w,h],i)=>azShelf(add,i+6,x,y,w,h,Math.max(4,Math.ceil(h/13)),i===7?'#00354b':'#000104',i%4===1?'#158dc2':'#064061',.17))
  azStars(add,3,1341,520,78,49,25)
}

// -scene open-water

// +scene rose-tower
scenes['rose-tower']=add=>{
  const ash='#97979f',grey='#90959d',ink='#67224271'
  add('sky','天光','远景',0,0,1920,1080,c=>{
    twFill(c,0,0,1920,1080,linear(c,0,0,1920,120,['#e4bda9','#ffefe9','#fffcf6','#fdf1e9','#ecc4ac']))
    glow(c,952,96,900,850,'#ffffffea')
    twCloud(c,1330,116,514,411,'#fffefa7e',42)
    twCloud(c,433,200,320,458,'#f6b6c439',44)
  })
  add('haze','云霞','远景',192,288,1500,792,c=>{
    twCloud(c,806,943,356,450,'#de53676e',43)
    twCloud(c,1053,965,330,347,'#fe648699',31)
    glow(c,950,865,668,540,'#ff8458ac')
    glow(c,509,852,270,348,'#ffc3c57e')
  })
  const spires=[496,652,1279,1436]
  spires.forEach((x,i)=>{
    add('spire-'+i,'尖塔 '+(i+1),'建筑',x-41,501,82,525,c=>{
      const fill=linear(c,x,514,x,1024,['#818198','#b3adb3','#8c969f','#a7a5a7','#8996a1'])
      if(i===3)path(c,'M1416 636L1431 630L1447 615L1456 613L1454 647H1416Z',grey,ink,1)
      else{
        path(c,'M'+(x-21)+' 531 q13 -29 24 -12 q15 -14 17 11 l-7 30 h-27Z',fill,ink,1)
        path(c,'M'+(x+1)+' 519q12 -18 19 12l-2 7Z','#461835')
      }
      const y=i===3?646:531
      const d='M-20 0H20L13 25V64L20 79V118H24L14 142V171L20 199V224L32 245V275L26 304V318L33 357H-33L-26 318V304L-32 275V245L-20 224V199L-14 171V142L-24 118H-20V79L-13 64V25Z'
      c.save()
      c.translate(x,531);c.beginPath();c.rect(-36,y-531,72,358);c.clip()
      path(c,d,fill,ink,1)
      for(const [z,w] of [[0,43],[26,27],[66,28],[78,42],[103,44],[115,46],[119,50],[143,29],[169,29],[194,39],[227,41],[247,63],[272,63],[300,57],[320,58],[324,58],[352,69]]){
        twLine(c,'M-'+(w*.5)+' '+z+' h'+w,ink,z%2?2:1)
      }
      c.clip(new Path2D(d));twCracks(c,-35,0,70,360,40,i+492);c.restore()
      twArch(c,x-32,889,64,62,18,fill,ink)
      for(const sign of [-1,1])twColumn(c,x+sign*25-7,947,14,74,fill,ink)
    })
  })
  for(const [i,x,y,h,dx] of [[1,514,775,120,26],[2,669,775,186,28],[3,803,907,253,-10],[4,850,957,145,-21],[5,1296,776,92,43],[6,1286,1019,88,-5],[7,495,1018,89,0],[8,1435,1019,90,0],[9,986,98,78,31]])twFlower(add,i,x,y,h,'#ac2141ca',dx)
  add('staircase','塔阶','建筑',459,950,1016,130,c=>{
    twFill(c,463,1020,1007,60,linear(c,487,1019,1350,1031,['#abadad','#777f91','#a1a2a5']))
    const d='M724 1020L750 994H762V981H775V967H789L801 954H1133L1145 967H1156V981H1169V994H1180L1207 1020Z'
    path(c,d,grey,ink,1)
    for(const [y,w] of [[955,335],[967,380],[981,408],[994,436],[1020,1008]])twLine(c,'M'+(966-w*.5)+' '+y+' h'+w,ink,1)
    for(const x of [575,1358])oval(c,x,1086,46,46,'#ffb9ac',ink,1)
    oval(c,966,1058,21,21,'#726775')
    oval(c,966,1058,15,15,'#412637')
    oval(c,966,1058,7,7,'#df7885')
    twCracks(c,463,1020,1007,60,76,32)
  })
  const rows=[[802,752,327,203,6],[830,576,272,79,5],[855,498,222,78,8],[881,419,169,79,6],[907,367,116,51,4],[933,209,65,145,1]]
  add('inner','塔内廊','建筑',791,208,346,750,c=>{
    const shadow=linear(c,945,217,950,953,['#c34146','#8c2147','#451729','#42202a'])
    for(const [x,y,w,h] of rows)twFill(c,x+6,y,w-12,h,shadow)
    for(const [x,y,w,h] of rows.slice(0,5)){
      c.save();c.beginPath();c.rect(x+6,y,w-12,h);c.clip()
      path(c,'M'+x+' '+(y+h)+'v-'+h+' l'+Math.min(w,h*1.1)+' '+h+'Z','#95859299')
      for(let i=1;i<w/19;i++)twFill(c,x+i*19,y+6,2,h,'#903b5448')
      c.restore()
    }
    path(c,'M959 354V250Q966 236 973 250V354ZM959 954V819Q966 802 973 819V954Z','#fff8e1')
    twFill(c,960,832,12,121,'#cf6f71')
    path(c,'M804 954Q809 893 776 882Q766 870 768 813L785 861Q864 874 853 954Z','#9d1232')
  })
  rows.forEach(([x,y,w,h,n],i)=>{
    add('gallery-'+i,'拱廊 '+(i+1),'建筑',x-14,y-4,w+28,h+10,c=>{
      let fill=linear(c,x,y,x+w,y+h,[ash,'#9696a0','#83838d',grey])
      if(i===5)fill=linear(c,x,y,x,y+h,['#f0b8b0','#cf8b8d','#914e67'])
      if(i===4)fill='#b4889a'
      if(i===3)fill='#aa8793'
      twTier(c,x+6,y,w-12,h,n,fill,ink,.74)
    })
  })
  add('oculus','圆窗','建筑',798,650,336,132,c=>{
    const slab='M817 654H1114L1099 679V695L1090 706L1094 729L1108 743L1129 778H801L821 744L837 737L841 707L831 693V679Z'
    path(c,slab,linear(c,822,674,1107,701,['#84828e','#a0a1a7','#85898e']),ink,1)
    c.clip(new Path2D(slab))
    for(const y of [657,679,692,705,719,733,752,778])twLine(c,'M787 '+y+'h348',ink,1)
    twCracks(c,798,652,335,126,44,876)
    for(const [r,f] of [[40,'#787680'],[34,'#6a6874'],[28,'#514353'],[25,'#391b2c'],[19,'#efaca3']])oval(c,966,706,r,r,f,ink,.8)
    path(c,'M951 727L987 690Q1000 731 951 727','#5e505e')
  })
  add('bell','钟楼','建筑',892,9,145,362,c=>{
    const d='M894 367L923 354H1009L1026 367ZM923 210L933 196V103L947 78V54L954 40V14H985L981 41L987 54L982 78L998 102V196L1009 210V222H923Z'
    path(c,d,linear(c,924,12,933,358,['#e9baae','#dcb7af','#dfafb0','#bd969f']),'#a64f5a74',1)
    for(const [a,y,w] of [[950,14,38],[951,40,30],[945,55,42],[945,59,42],[945,78,38],[932,106,68],[932,130,68],[931,196,69],[922,210,88],[922,222,88]])twFill(c,a,y,w,2,'#c0797657')
    oval(c,966,164,20,20,'#dc9c93');oval(c,966,164,13,13,'#c0756e');oval(c,966,164,7,7,'#fffaf2')
  })
  hero(add,970,354,26,1,'stand','#8a193b')
  for(const [i,x,y] of [[1,496,1019],[2,652,1019],[3,1263,1019],[4,1288,1019],[5,1435,1019],[6,907,954]]){
    add('pot-'+i,'陶罐 '+i,'建筑',x-22,y-31,44,33,c=>{
      path(c,'M'+(x-10)+' '+(y-25)+'h20q9 16 0 25h-19q-9 -9 -1 -25Z',i%2?grey:'#ab8d87',ink,1)
      twFill(c,x-12,y-23,24,1,ink)
    })
  }
  add('light','暮色','光影',1150,510,600,570,c=>glow(c,1460,1039,269,412,'#ff8e8ecd'))
  twDust(add,1,0,0,1080,480,247,6)
  twDust(add,2,600,365,624,360,60,9)
}

// -scene rose-tower

// +scene lantern-perch
scenes['lantern-perch']=add=>{
  add('forest-mist','洞内雾气','远景',0,0,2688,1242,c=>{
    c.fillStyle=linear(c,0,0,2688,0,['#000810','#28454a','#5e7461','#416255','#0a2525','#142723']);c.fillRect(0,0,2688,1242)
    glow(c,1310,386,1110,951,'#839579')
    glow(c,1387,1126,916,457,'#326294')
    azWash(c,[[641,1147],[1023,1034],[1149,983],[1372,919],[1613,734],[1831,714],[2041,863],[2197,1010],[2135,1268],[661,1242]],'#5490b90c',42)
    glow(c,15,944,239,214,'#d7f73e19')
    glow(c,2675,1069,284,302,'#fffba945')
    for(const x of [590,639,1816,1851,2043]){
      c.fillStyle='#2b92a640';c.fillRect(x,0,x%2?9:29,1188)
    }
    path(c,'M867 1144L2178 1119V1242H867Z','#13437097','#c1f2f894',1)
  })
  add('overhang','洞顶','地形',0,0,1767,480,c=>{
    path(c,'M0 0H45L47 112L86 138L151 201L165 84L108 0H352L325 37Q254 139 258 264Q394 410 286 426L0 476ZM438 0Q428 78 464 86L485 99Q500 294 507 95L528 73L537 0ZM1710 0Q1704 103 1729 72L1738 0Z','#000104')
    for(const [x,y] of [[110,229],[740,95],[765,172],[786,267],[826,68],[846,131]]){
      path(c,'M'+x+' 0V'+y,null,'#010305',5)
    }
  })
  add('wall-left','洞壁剪影 1','地形',212,419,810,782,c=>{
    path(c,'M262 844Q290 763 393 727C578 632 674 458 815 468Q916 442 979 503Q996 606 975 619Q1043 731 970 758L960 853Q946 857 946 767L921 768L912 942L903 936L898 791Q769 769 764 880L760 1096L711 1101L695 908Q654 934 610 924L579 931L570 1092H516L516 897Q465 916 454 964L447 1041L436 1042Q425 976 414 1024L391 1105H353L333 1011Q308 974 311 918L295 1082L283 1081L282 937Z','#000104')
  })
  add('wall-right','洞壁剪影 2','地形',1864,0,824,1129,c=>{
    path(c,'M2688 63Q2572 36 2502 34Q2393 9 2343 37Q2218 -13 2146 9Q1913 28 1893 157L1907 551Q1906 592 1925 585L1942 695L1951 695L1959 607L1974 784L1982 784L1997 599Q2027 597 2028 558Q2049 477 2126 497Q2151 501 2183 554Q2188 570 2213 578Q2250 623 2246 710L2258 767C2300 824 2327 924 2240 946Q2190 997 2189 1079L2393 1102L2356 939L2372 778L2393 659Q2470 814 2444 673L2498 671Q2549 745 2688 742Z','#000002')
  })
  add('ground','洞底山脊','地形',0,918,2688,324,c=>{
    path(c,'M0 948L48 945Q123 1063 362 1064Q443 1005 515 1044L610 1109Q669 1120 719 1095Q800 1089 875 1144L932 1130Q985 1173 1098 1101L1215 1049Q1334 960 1464 1062Q1521 1108 1574 1087Q1683 1085 1719 1133Q1874 1165 1931 1134L2082 1133Q2138 1117 2186 1035Q2228 972 2345 1065C2513 1009 2511 1122 2639 1201L2688 1198V1242H0Z','#000103')
  })
  ;[[1,1172,885,185,193],[2,1549,929,188,189],[3,926,1054,75,96],[4,1337,838,223,189],[5,1474,992,76,111]].forEach(([i,x,y,w,h])=>{
    add('urn-'+i,'石瓮 '+i,'建筑',x-w*.55,y-8,w*1.1,h+52,c=>{
      c.translate(x,y);c.scale(w/160,h/165)
      path(c,'M-38 0H38C33 72 92 79 61 159L35 197H-28C-109 138 -30 81 -38 0Z',i<3?linear(c,0,0,0,190,['#000713','#031828','#073256de']):'#000104')
      for(const [a,b] of [[0,40],[11,39],[35,42],[67,50]])path(c,'M-'+b+' '+a+'h'+(2*b),null,'#000104',2.7)
    })
  })
  add('pole','灯柱','建筑',1301,444,171,406,c=>{
    path(c,'M1338 838V464M1338 522H1379Q1419 518 1438 479',null,'#010514',6.6)
  })
  const plants=[[341,170,137],[839,454,81],[971,523,142],[427,718,94],[651,790,-165],[272,1042,40],[480,1047,56],[919,1054,120],[1194,1069,257],[1345,838,63],[1541,933,156],[1686,1110,105],[2006,1134,85],[2025,576,-124],[2463,1059,95],[1908,139,103],[1918,1145,39],[2043,1146,51],[1584,1089,54],[2672,37,90]]
  plants.forEach(([x,y,h],i)=>azSprig(add,i+1,x,y,h,'#00030b','cap',i%2===0))
  const leaves=[[738,1081,124,-.16],[726,1075,98,-.54],[705,1087,78,-1.45],[1477,991,47,-.69],[1485,987,34,.69],[1539,927,51,.54],[1541,925,34,-.69]]
  leaves.forEach(([x,y,h,a],i)=>azLeaves(add,i+1,x,y,h,a,'#000104'))
  azLamp(add,1,1338,317,337,'#fff290','#fff8ad')
  azLamp(add,2,2653,1029,27,'#fff586','#f8ff81')
  const clusters=[[1964,67,143,-48,46],[2132,31,298,8,106],[2311,48,371,-14,99],[699,500,112,-38,27],[790,477,139,0,71],[2372,1089,136,-20,41],[1248,1032,153,-7,43],[337,755,196,-103,14],[463,1044,77,-6,8],[1121,1074,136,-48,13]]
  clusters.forEach(([x,y,w,t,n],i)=>azFloaters(add,i+1,x,y,w,t,n))
  hero(add,1357,151,111,1,'stand','#15192b','#10465f')
  azStars(add,1,1318,69,73,67,8)
}

// -scene lantern-perch

// +scene tilted-tower
scenes['tilted-tower']=add=>{
  add('sky','绯色天空','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,137,616,1820,45,['#fff4e8','#ffd8cd','#ffc2b9','#eca5a6']);c.fillRect(0,0,1920,1080)
    const r=rand(102)
    for(let i=0;i<22;i++)stoneWash(c,122+i,210+r()*1650,r()*400,140+r()*200,165,i%2?'#ffd2c4':'#fff0db',.10)
    glow(c,1443,238,505,465,'#fff6ef81')
  })
  add('sun','落日','光影',387,91,962,960,c=>{
    oval(c,864,587,403,398,'#fffdf8f7')
    glow(c,861,548,457,451,'#ffffffad')
    for(const r of [404,414,421,428]){
      oval(c,864,586,r,r,null,'#fffefaee',r===414?2.6:1.6)
    }
  })
  add('storm','赤云','远景',1090,418,830,607,c=>{
    const r=rand(67)
    for(let i=0;i<45;i++){
      const x=1270+r()*780,y=744+131*Math.sin(x/174)+r()*106
      stoneWash(c,i,x,y,112,90+r()*50,i%2?'#d50032':'#eb1207',.27,.22)
    }
    glow(c,1612,825,410,209,'#fe004b91')
  })
  add('city','破碎斜塔','建筑',1010,391,910,689,c=>{
    c.translate(1231,575);c.rotate(.338)
    const g=linear(c,-5,-130,515,281,['#5d0711','#6b141c','#ac113e','#43041c'])
    const shape=new Path2D('M-73 50H0V-2 L58 -55 V-81 L53 -87H57 V-120L63 -123L64 -156 L76 -189 116 -201 161 -177 166 -159 172 -156 V-132L181 -127 174 -114V-97L181 -91L175 -80 179 -53H183L179 -48 V48 H274L286 58 298 49 519 50 532 68 520 83 542 102 579 99 605 145 665 120 698 65 800 60 V500H-73Z')
    function arch(x,y,w,h){
      shape.moveTo(x,y+h);shape.lineTo(x+w,y+h);shape.lineTo(x+w,y+w*.5);shape.arc(x+w/2,y+w*.5,w/2,0,Math.PI,true);shape.closePath()
    }
    for(let i=0;i<3;i++)arch(77+i*36,-28,10,32)
    arch(110,-98,10,49)
    for(let i=0;i<6;i++)arch(-35+i*72,97,i?11:18,260)
    c.fillStyle=g;c.fill(shape,'evenodd');c.clip(shape,'evenodd')
    for(let j=-181;j<268;j+=28)path(c,`M-74 ${j} h750`,null,'#27011936',1.3)
    path(c,'M54 -113L190 -119 165 -39 120 20V63L93 33V-72Z M20 48L60 -54V-7Z M-65 199V137Q-33 38 -3 136V177H-30V106H-46V208Z','#39021056')
    glow(c,322,217,285,198,'#e4296569')
    for(let j=-105;j<340;j+=33)for(const x of [57,177,0,-73]){c.fillStyle='#32001f77';c.fillRect(x-2,j,7,4)}
  })
  add('hills','近处山脊','地形',0,427,1920,653,c=>{
    path(c,'M0 450 Q440 382 864 704 C1188 957 1374 851 1579 913 Q1686 943 1716 1000L1920 1008V1080H0Z',linear(c,782,591,1131,1120,['#430005','#b10720','#730423']))
    const r=rand(2004)
    for(let j=0;j<32;j++){
      const x=782+r()*1012
      stoneWash(c,j,x,1268-440*Math.sin((x-778)*.0022)+r()*98,125,82,j%2?'#f2305a':'#b51536',.185,.3)
    }
  })
  add('cliff','左侧断崖','地形',0,0,1036,1080,c=>{
    path(c,'M0 0H186L514 354 548 351 569 370 595 362 608 398 597 441 624 446 620 461 695 538 962 504 1030 526 996 597 422 1080H0Z',linear(c,391,100,108,1052,['#1c0003','#4e0500','#6f0c03']))
    path(c,'M0 20L205 143 352 310 302 398 203 448 467 443 301 506 261 642 91 653 0 628Z','#010001')
    path(c,'M506 357L548 390 590 369 605 432 703 541 563 563 353 625 309 551Z',linear(c,404,610,616,380,['#8b09086a','#6c0701']))
    path(c,'M375 376L400 359 421 367 423 400 391 412 372 401Z M399 318L402 307 409 317Z M412 320L423 324 420 332Z','#080003')
  })
  hero(add,956,771,38,1,'run','#8f1221','#8a2120')
  sandMotes(add,1,542,42,1351,412,'#ffffffef',619,.95)
  sandMotes(add,2,1034,103,558,485,'#fffbffff',130,.76)
  for(let i=1;i<=7;i++){
    const x=1396+(i%3)*13,y=445+11*i
    add('star-'+i,'塔窗星点 '+i,'光影',x-21,y-21,44,44,(c,u,k,p)=>{
      const angle=Math.PI*2*u+(i-1)*2,r=1.5+p*.68*Math.cos(angle)
      glow(c,x,y,r*5,r*3,'#9589fca1')
      oval(c,x,y,r*1.6,r*.7,'#e8f8ff',null,0,.31)
    },{spark:'闪烁'},{frames:18,duration:2268})
  }
}

// -scene tilted-tower

// +scene wind-platforms
scenes['wind-platforms']=add=>{
  const ink='#7c1d2b',red='#b5333b'
  add('sky','天光','远景',0,0,1920,1080,c=>{
    twFill(c,0,0,1920,1080,linear(c,0,0,0,1080,['#fff0db','#ffeed5','#ffe5cd','#ffd6bd']))
    glow(c,200,890,712,645,'#fff8dfce');glow(c,472,886,420,313,'#e848724d')
    glow(c,1654,160,430,448,'#ffe2c484')
  })
  add('haze','云霞','远景',206,0,1714,1080,c=>{
    twCloud(c,1408,831,530,670,'#f38d978d',9)
    twCloud(c,983,832,496,505,'#fb7a679f',53)
    twCloud(c,580,798,235,296,'#fc839680',29)
    glow(c,1265,700,960,850,'#ff8e6890');glow(c,1562,469,480,700,'#ce343680')
  })
  add('lifting-bag','气囊','建筑',190,0,841,455,c=>{
    path(c,'M214 -8C316 189 478 136 539 446H697C728 215 942 169 1006 -8Z','#d6949084','#a735466a',1)
    for(const d of ['M377 -2Q571 250 560 444','M391 -2Q584 237 579 445','M616 -2V446','M620 -2V446','M858 -2Q668 232 677 445','M872 -2Q685 234 681 445'])twLine(c,d,'#9d283587',1.6)
  })
  add('basket','吊篮','建筑',449,436,386,513,c=>{
    for(const y of [444,450,490,519])twFill(c,537,y,163,3,y<470?ink:'#b25a4d')
    for(let i=0;i<=8;i++){
      const x=540+i*19.5
      twLine(c,'M'+x+' 448V522','#822b3677',1.4)
      if(i%2===0&&i<8)twLine(c,'M'+x+' 452l39 38m0 -38l-39 38','#af6053',3.2)
    }
    twFill(c,540,520,156,48,linear(c,540,520,542,568,['#662124','#892321']))
    for(const y of [520,529,549,565])twFill(c,539,y,159,2,'#eea48a79')
    twLine(c,'M540 565Q541 641 503 747M696 565Q699 661 734 747',ink,1.7)
    twLine(c,'M463 750H809M466 750V942M544 750L618 821L690 750M617 751V890','#ad363f',6)
    twFill(c,457,746,355,7,'#a53d43')
    twFill(c,457,747,355,2,'#e7a491')
    for(const [x,y,h] of [[466,756,140],[618,754,146]])twColumn(c,x-7,y,14,h,'#a33939',ink)
  })
  const stones=[[0,0,80,218],[0,218,60,84],[143,68,87,96],[223,108,113,95],[169,184,23,24],[148,207,16,14],[186,160,13,9],[308,421,28,34],[313,460,7,7],[1680,487,26,83],[1691,472,15,13]]
  for(const [i,[x,y,w,h]] of stones.entries())twShard(add,i+1,x,y,w,h,i===7?'#a10628':'#d92732',i+1)
  add('rock','岩座','地形',384,895,468,185,c=>{
    const d='M389 1084V1047L471 927L544 899H711L850 1039L838 1083Z'
    path(c,d,linear(c,410,1006,844,1006,['#d02826','#ff3164','#c3244d','#8b1838']),ink,.9)
    path(c,'M471 927L552 969L659 968L711 899L544 899Z','#ff6b855e',ink,.65)
    path(c,'M711 899L659 968L732 1084H845V1039Z','#5f0b373d',ink,.65)
    twLine(c,'M552 969L569 1080M389 1047L477 1064L469 928','#9b283294',.75)
  })
  add('minaret','风塔','建筑',1332,0,386,1080,c=>{
    const d='M1376 -3H1690V477L1673 539L1682 710L1668 730L1695 747L1688 1084H1358L1362 498L1347 371L1355 258L1351 72L1373 53Z'
    path(c,d,linear(c,1390,0,1430,1080,['#ed3739','#ad220e','#9f251b','#7f1f15','#c91526']),ink,.9)
    c.save();c.clip(new Path2D(d));twCracks(c,1348,-10,355,1100,95,145)
    path(c,'M1381 401L1673 705V742L1380 948Z','#4309084f')
    for(let i=0;i<65;i++){
      twFill(c,1393+4.2*i,418+4.2*i,5,5,'#ee684738')
      twFill(c,1393+4.2*i,966-4.2*i,5,5,'#ff7e6435')
    }
    for(let j=0;j<3;j++){
      const x=1381+109*j
      path(c,'M'+x+' 1080V'+(693-j*21)+'q0 -40 35 -40t35 40V1084Z','#40080649')
      twTier(c,x,618-j*19,104,237,1,'#b72c23a1','#6c0e1d55',.82)
      twTier(c,x,838+j*19,104,213,1,'#ac231cb0','#88141d78',.71)
    }
    glow(c,1657,401,301,600,'#e751258d')
    twCloud(c,1430,986,190,206,'#7b160c95',34)
    c.restore()
    for(let i=0;i<2;i++)twArch(c,1375+i*152,-14,152,306,66,linear(c,1369,24,1397,312,['#e82c3c','#ca2e32','#c91d24']),'#8c102352')
    for(const y of [1,80,155])twFill(c,1349,y,354,4,'#7e162f45')
  })
  add('bridge','栈桥','建筑',826,417,1094,663,c=>{
    for(const [x,y,w] of [[931,423,500],[1026,577,348],[1656,728,196],[845,1036,79],[931,1036,517],[1688,1035,242],[1696,880,224]]){
      twFill(c,x,y,w,7,linear(c,0,y,0,y+7,[ink,'#f79c77',ink,ink]))
    }
    twLine(c,'M1202 427L1367 580M1044 581L1370 901M1845 730L1920 802M1690 965V882H1920M1704 964a58 58 0 0 1 116 0m-130 0a73 73 0 0 1 146 0m13 0a73 73 0 0 1 146 0',ink,5)
    twLine(c,'M1765 882V904M985 1040L1029 1080M1112 1040L1074 1080',ink,5)
  })
  add('flag','燕尾旗','建筑',1080,570,94,236,(c,u,k,p)=>{
    const t=Math.PI*2*u,a=6*p*Math.sin(t),b=5*p*Math.sin(t+1.3)
    if(k==='gust'){c.translate(1098,583);c.transform(1,0,.24+.15*Math.sin(t)*p,.93,0,0);c.translate(-1098,-583)}
    path(c,'M1098 583H1150 C1145 640 '+(1158+a)+' 730 '+(1147+b)+' 779 L'+(1126+b)+' 741 L'+(1101+b)+' 776C'+(1117+a)+' 682 1090 632 1098 583Z',linear(c,1107,583,1135,775,['#a02b13','#67100e','#420717']))
    path(c,'M1104 587L1129 744L1111 673Z','#7810175e')
  },{flutter:'迎风飘扬',gust:'阵风'},{pad:122,frames:24,duration:2250})
  for(const [i,x] of [1372,1525,1680].entries()){
    add('pillar-'+i,'石柱 '+(i+1),'建筑',x-27,275,54,805,c=>{
      const fill=linear(c,x,280,x,1032,['#c3302b','#bb2c2c','#d93936','#b32331','#dc2635'])
      if(i===2){
        twColumn(c,x-22,716,44,373,fill,ink)
        twColumn(c,x-21,272,42,189,fill,ink)
      }else twColumn(c,x-23,283,46,808,fill,ink)
    })
  }
  for(const [i,x] of [1200,1844].entries()){
    add('needle-'+i,'风标 '+(i+1),'建筑',x-52,0,104,1080,c=>{
      const fill=linear(c,x,70,x,1010,['#d44633','#ae271e','#771a23','#3a111d'])
      twFill(c,x-1.5,i?133:0,3,1080,fill)
      for(const y of [148,248,286,315,363,451,480,538,657,802,955,1023])oval(c,x,y,3,4,fill)
      twColumn(c,x-10,i?537:354,20,157,fill,ink)
      if(i)path(c,'M1804 294L1844 274L1883 294ZM1818 337a26 26 0 0 1 52 0Z',fill)
      else twLine(c,'M1152 78H1248M1165 78L1200 115M1201 99L1222 78',red,3)
    })
  }
  hero(add,1077,422,75,-1,'stand','#ab3429','#8da1a7')
  add('point','光环','光影',1088,435,115,118,(c,u,k,p)=>{
    const v=p*Math.sin(2*u*Math.PI)
    oval(c,1145,496,37+v*4,37+v*4,null,'#fff7daaf',1)
    glow(c,1145,496,20+4*v,20+4*v,'#fff9d9f4')
    oval(c,1145,496,3.5,3.5,'#fff4d8')
  },{shine:'光晕呼吸'},{frames:20,duration:2850})
  twDust(add,1,224,0,1110,416,135,4)
  twDust(add,2,1140,0,600,450,141,3)
}

// -scene wind-platforms

// +scene ink-chase
scenes['ink-chase']=add=>{
  const ink='#68334291',grey='#939fa2',dark='#46202e'
  add('sky','天光','远景',0,0,1920,1080,c=>{
    twFill(c,0,0,1920,1080,linear(c,346,0,532,1052,['#fbe2d3','#ffdfce','#f8d6c3','#fff6ec']))
    twCloud(c,1212,919,545,500,'#fffff4d4',53)
    twCloud(c,276,254,460,458,'#ef8e8e49',71)
    glow(c,207,139,268,308,'#f5afb176')
  })
  twDust(add,1,0,0,908,586,137,1)
  add('ruins','塔内廊','建筑',248,0,1672,1080,c=>{
    const fill=linear(c,829,78,1163,665,['#711939',dark,'#371c23','#5b2a38'])
    twFill(c,500,0,1176,49,fill)
    twFill(c,916,45,1004,225,fill)
    for(let i=0;i<8;i++){
      const x=907+i*130.5
      path(c,'M'+x+' 0h130.5v1000h-48v-170a17 17 0 0 0 -34 0V1000h-48V0Z',fill)
      twFill(c,x+48,342,33,333,linear(c,0,303,0,652,['#fbd1c1','#efcdbb','#ffede4']))
      oval(c,x+64.5,342,16.5,17,'#fbd1c1')
    }
    path(c,'M499 217H633V652H513V287H499Z',fill)
    twFill(c,565,276,32,379,'#f2d6c4');oval(c,581,276,16,16,'#f2d6c4')
    twFill(c,265,608,247,28,'#a7908a')
    oval(c,372,527,86,108,'#ac827f',ink,1)
  })
  for(const [i,[x,y,w,h]] of [[205,576,51,58],[319,505,59,128],[382,555,89,79],[1330,923,54,70],[1384,952,35,42]].entries()){
    add('jar-'+i,'陶罐 '+(i+1),'建筑',x-w*.61,y-3,w*1.22,h+8,c=>{
      c.translate(x,y);c.scale(w/100,h/100)
      let fill=linear(c,-40,17,51,78,['#b58e8e','#ad9096','#747080'])
      path(c,'M-39 0H39V12C36 22 76 51 27 99H-27C-74 51 -36 23 -39 12Z',fill,ink,1.4)
      for(const j of [3,6,12,32,87])twLine(c,'M-39 '+j+'H39',ink,.9)
    })
  }
  twFlower(add,1,239,547,189,'#cc4163',-93)
  twFlower(add,2,837,766,236,'#bc3654',56)
  add('pursuit','墨鸟','生灵',0,175,812,475,(c,u,k,p)=>{
    const t=u*Math.PI*2,s=p*Math.sin(t),n=p*Math.sin(t+.9)
    const thrust=k==='charge'?s*24:s*5
    c.translate(thrust,3*n)
    const f=linear(c,0,240,592,510,['#c8392e','#881025','#44051d','#100409'])
    c.save()
    c.translate(593,506);c.transform(1,(k==='charge'?.018:.037)*s,0,1,0,0);c.translate(-593,-506)
    const stream=new Path2D('M-51 207C76 236 146 265 232 299C353 337 361 384 489 408L645 468C561 473 559 506 628 540C520 493 559 614 376 495C329 473 328 520 246 479C208 444 147 503 94 452C82 365 1 363 -40 366Z M47 237Q115 291 63 245Z M90 330C125 265 238 437 134 398C83 373 155 348 90 330Z M175 317C225 328 218 363 237 399C240 460 138 310 175 317Z M280 420Q294 352 317 384C338 414 269 482 280 420Z M334 452Q362 411 450 421Q462 435 409 442Q317 503 334 452Z M-22 300Q125 370 79 381L-16 333Z')
    c.fillStyle=f;c.fill(stream,'evenodd')
    path(c,'M-41 497Q72 445 175 458C244 458 362 557 407 503C343 604 221 418 -21 550C-7 525 131 455 -41 497Z M-21 426Q101 380 45 424Q-28 460 -21 426Z M98 482Q217 442 171 470C137 484 151 464 98 482Z M218 516Q140 527 187 550C162 547 134 499 218 516Z M303 490Q392 508 332 521Q294 528 303 490Z',f)
    path(c,'M374 499C462 544 507 504 427 471Q499 472 540 431C485 529 581 479 580 538Q621 560 640 552Q593 598 490 573Q545 604 413 558Q502 590 463 549Z','#110206')
    c.restore()
    c.save()
    c.translate(624,517);c.rotate(.04*n);c.translate(-624,-517)
    path(c,'M504 476Q566 401 632 463Q729 481 731 520L758 511L721 538L722 570L713 548Q678 577 581 550C694 567 632 409 504 476Z M529 451Q541 420 606 459 Q540 437 547 484Z','#100507')
    glow(c,708,528,11,10,'#db617e')
    oval(c,708,528,4.4,4.5,'#ffefe9')
    c.restore()
    path(c,'M262 545Q306 564 365 522Q289 551 262 545Z M74 596Q141 586 191 561Q138 597 74 596Z M368 537Q380 525 396 541Q362 530 390 550Z','#29081a')
  },{rush:'疾飞',charge:'俯冲'},{frames:24,duration:1920,pad:64})
  add('west','西侧拱门','建筑',96,624,567,456,c=>{
    const f=linear(c,100,635,540,967,['#8a919e','#969e9f','#9da6a4','#899ba1'])
    twArch(c,108,635,552,279,114,f,ink)
    twFill(c,108,798,164,282,f);twFill(c,498,798,162,282,f)
    for(const y of [636,798,802,863,895])for(const [x,w] of y===636?[[104,562]]:[[104,170],[495,168]])twLine(c,'M'+x+' '+y+'h'+w,ink,2)
    twCracks(c,108,639,552,66,92,39)
    twCracks(c,109,706,161,180,78,3)
  })
  add('overpass','高架桥','建筑',484,0,1436,357,c=>{
    const f=linear(c,517,35,1775,281,['#ac9ca3','#7d8895','#a0a6a5','#9ea9a9'])
    twArch(c,499,49,162,230,48,f,ink)
    const d='M660 49H893V218Q896 76 768 97Q660 102 660 215Z'
    path(c,d,f,ink,1)
    twFill(c,890,49,1030,205,f);twCracks(c,890,49,1030,206,121,19)
    for(let i=0;i<8;i++)twArch(c,890+i*130.5,244,130.5,153,49,f,ink)
    for(const y of [48,51,210,214,243,248])twLine(c,y<60?'M495 '+y+'H1921':'M495 '+y+'h169M888 '+y+'H1920',ink,2)
    for(let i=0;i<13;i++)twColumn(c,497+i*110,-110,36,160,f,ink)
    path(c,'M1388 185H1398Q1403 184 1403 177V117Q1403 100 1421 100H1449Q1473 100 1473 80V-2H1483V83Q1483 106 1454 106H1420Q1407 106 1407 117V178Q1407 188 1387 186Z','#c23954')
  })
  for(const [i,[x,y,h]] of [[256,320,315],[514,278,357],[646,278,357],...[905,1036,1166,1297,1427,1558,1688,1819].map(x=>[x,341,295])].entries()){
    add('pillar-'+i,'石柱 '+(i+1),'建筑',x-24,y-4,48,h+16,c=>{
      const fill=linear(c,x,253,x,634,['#93959e','#776b7f','#857c8a','#998e93'])
      if(i===0)twColumn(c,x-17,y,34,h,fill,ink)
      else twColumn(c,x-21,y,42,h,fill,ink)
    })
  }
  hero(add,1240,633,61,-1,'run','#4a2330','#4d445c')
  add('lower','下层拱廊','建筑',490,620,1430,460,c=>{
    const f=linear(c,598,685,1521,1031,['#9b9faa','#9cabae','#a3a6a4','#8b9c9c'])
    const p=new Path2D()
    p.moveTo(500,764);p.lineTo(893,764)
    for(let i=0;i<32;i++){p.lineTo(893+4*i,760-4*i);p.lineTo(897+4*i,760-4*i)}
    p.lineTo(1836,635);p.lineTo(1836,768);p.lineTo(500,768);p.closePath()
    c.fillStyle=f;c.fill(p);c.strokeStyle=ink;c.lineWidth=1;c.stroke(p)
    c.save();c.clip(p);twCracks(c,895,635,941,135,130,91);c.restore()
    twFill(c,500,766,553,229,f);twCracks(c,500,765,549,229,142,42)
    twTier(c,1037,766,782,229,6,f,ink,.76)
    twFill(c,501,995,1419,85,f);twCracks(c,501,995,1419,85,111,51)
    for(const y of [766,770,865,890,895,926,956,995,999])twLine(c,'M496 '+y+'H'+(y===995||y===999?1920:y<850?1836:1055),ink,1.55)
  })
  add('tree','枝灯 3','植被',1430,584,222,433,c=>{
    const f=linear(c,1464,974,1561,701,['#32050e','#bd183a','#ff6685'])
    path(c,'M1458 994C1519 917 1443 874 1538 804Q1561 789 1556 734L1561 610H1575L1580 776Q1576 800 1536 826Q1501 845 1509 903L1507 992Z',f,ink,1.4)
    twLine(c,'M1502 991Q1471 931 1506 868T1565 797V609',ink,2)
    twFill(c,1557,584,24,26,grey)
    twLine(c,'M1561 750H1524Q1496 750 1496 723V589M1564 705Q1533 705 1533 688V646M1568 786Q1589 782 1589 750V613','#b52b49',3)
  })
  twFlower(add,4,1558,952,297,'#dd5066',76)
  twFlower(add,5,1104,637,87,'#a43456',11)
  for(const [i,x,y,h] of [[1,730,50,194],[2,1260,302,162],[3,1362,306,124],[4,179,645,61]]){
    add('leaves-'+i,'垂藤 '+i,'植被',x-76,y-23,152,h+65,(c,u,k,p)=>{
      const t=2*Math.PI*u
      c.translate(x,y);c.rotate(p*.07*Math.sin(t))
      const r=rand(537+i)
      for(let j=-4;j<=4;j++){
        const d=j*8,b=h*(.41+r()*.63),f=i===1?'#9f636d92':'#655044bd'
        twLine(c,'M0 0Q'+d+' -30 '+d+' 15V'+b,dark,.85)
        if(i===2||i===3)path(c,'M'+d+' '+b+'l-8 -22h15Z',f,ink,.85)
        else oval(c,d,b,5,10,f,ink,1,.2*Math.sin(t+j))
      }
    },{sway:'随风轻摆'},{frames:22,duration:3000+381*i})
  }
  for(const [i,x,y,h] of [[1,127,637,75],[2,806,764,36],[3,1321,632,33],[4,1475,635,95],[5,518,48,81],[6,1654,46,63]]){
    add('stone-'+i,'瓦砾 '+i,'碎片',x-18,y-h-1,h*1.16+24,h+4,c=>{
      c.translate(x,y);c.scale(h*.01,h*.01)
      path(c,'M-12 0L-15 -60L14 -83L43 -100L84 -65L94 -31L103 -8V0Z',grey,ink,1)
      path(c,'M43 -100L52 -37L-4 -5H97L82 -72Z','#59404b79',ink,1)
      twLine(c,'M-13 -60L33 -29L42 -11M3 -8L14 -82',ink,1.2)
    })
  }
  add('wings','飞羽','生灵',710,589,130,85,(c,u,k,p)=>{
    for(let j=0;j<3;j++){
      const t=u*2*Math.PI+j*2
      c.save();c.translate(758+14*j+10*p*Math.sin(t),629+j*3+p*7*Math.sin(2*t));c.rotate(Math.cos(t)*.28)
      path(c,'M0 0L12 2L9 5Z','#d40427');c.restore()
    }
  },{fly:'疾飞'},{frames:22,duration:1570})
  twDust(add,2,0,398,573,682,133,8)
}

// -scene ink-chase

// +scene forest-friend
scenes['forest-friend']=add=>{
  add('sky','云天','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,791,6,1222,1001,['#faede1','#faf6ed','#faf7eb','#f2e2da'])
    c.fillRect(0,0,1920,1080)
    stoneWash(c,2,354,975,1149,470,'#efbec7',.39,.18)
    stoneWash(c,4,1382,1021,425,193,'#8ac8a7',.47,.18)
  })
  for(const [j,[x,w,h,s]] of [[448,30,490,.62],[519,282,605,.53],[951,36,660,.63],[1043,49,741,.72],[1204,23,837,.81],[1845,79,1088,.81]].entries()){
    add('tree-'+j,'玫红树干 '+(j+1),'植被',x-8,-2,w+16,h+3,c=>{
      c.globalAlpha=s
      path(c,'M'+x+' -3h'+w+'v'+h+'h-'+(w-5)+'Z',linear(c,x,-3,x+w,h,['#e67582','#dc677c','#b34f65']),'#7d273c9f',1.45)
      for(let i=1;i<=w/22;i++)path(c,'M'+(x+19*i)+' -4l4 '+h,null,'#792c461d',1.1)
    })
  }
  function pipe(id,x,y,w,h,color,line){
    add(id,'方芽树 '+id.slice(-1),'植被',x,y,w,h,c=>{
      c.translate(x,y)
      c.scale(w/100,h/100)
      const r=rand(x)
      for(let i=0;i<8;i++){
        const a=10+i*11,b=4+r()*42,d=55+(i%3)*8
        path(c,'M94 104V'+(d+13)+'Q94 '+d+' 78 '+d+'H'+(a+7)+'Q'+a+' '+d+' '+a+' '+(d-7)+'V'+b,null,color,i%3===0?1.2:.6)
        path(c,'M'+(a-3)+' '+(b-2)+'h6v4h-6Z',line,'#7d3b431f',.3)
      }
    })
  }
  pipe('bud1',1622,163,237,565,'#c43e5580','#58756f6b')
  pipe('bud2',778,87,171,456,'#b1304464','#4c565774')
  add('sapling','弯曲的红树','植被',739,-4,306,595,c=>{
    path(c,'M745 588V189C745 77 772 51 848 51H950Q1012 49 1016 -9H1032Q1024 77 947 77H856C800 77 778 96 778 193V582Z',linear(c,931,25,767,552,['#e85062','#be314a','#9c1737']),'#5e2637bd',2.5)
    path(c,'M766 548V180Q766 100 798 81M757 191L773 175 756 137M815 85L845 54M953 53L960 75',null,'#48243587',1.4)
  })
  add('bark','暗红树皮','植被',-1,-1,303,437,c=>{
    path(c,'M0 0H296L256 390 40 435 0 406Z',linear(c,17,4,174,401,['#271021','#562337','#8f3547','#a52249']))
    for(const x of [79,142])path(c,'M'+x+' 349Q183 91 '+(327+x*.2)+' -38',null,'#bf986688',6.8)
    stoneWash(c,9,73,240,201,134,'#d72861',.54,.17)
  })
  add('hills','远坡','地形',1061,629,865,451,c=>{
    path(c,'M1065 699Q1156 694 1358 765C1513 807 1654 895 1922 882V1084H1183Z',linear(c,1240,728,1259,1053,['#ab666b81','#75b69b4d','#8530474d']))
    const r=rand(1178)
    for(let j=0;j<48;j++)path(c,'M1081 '+(690+r()*37)+'C1244 698 1594 '+(879+r()*22)+' 1927 '+(870+r()*42),null,'#844b5f16',r()*2)
    path(c,'M1568 1081Q1649 922 1716 936Q1766 925 1792 981Q1833 955 1852 985L1924 1013V1084Z','#60304192')
    glow(c,1630,920,254,218,'#f9e8e043')
  })
  add('shrub','圆叶灌木','植被',729,415,207,226,(c,u,k,p)=>{
    const d=Math.sin(u*6.283)*p
    c.transform(1,0,.027*d,1,-14*d,0)
    path(c,'M778 588V490M795 577Q793 514 779 490M793 538Q794 461 841 456M806 543Q821 501 862 506M901 605Q901 489 850 477Q856 458 805 472M876 539L853 478M760 507L784 585',null,'#654a3a95',2.6)
    const r=rand(556)
    for(const [x,y,size] of [[773,470,12],[760,492,8],[784,484,9],[836,456,11],[855,478,15],[873,473,12],[812,537,13],[900,574,13],[908,588,5]]){
      const a=x+Math.sin(u*6.28+r()*4)*p*2
      const col=linear(c,a,y-size,a+4,y+size,['#abc400','#607b34','#207842'])
      oval(c,a,y,size,size,col,'#5a383eaa',2.6)
      oval(c,a-4,y-.25*size,size*.5,size*.75,'#fff29c33')
    }
  },{sway:'迎风摇曳'},{frames:23,duration:3352,pad:12})
  add('slope','赭色斜坡','地形',0,320,1920,760,c=>{
    const edge='M-7 341C152 365 302 412 461 418S672 503 927 619C1164 725 1419 857 1541 969Q1597 1009 1707 1086'
    path(c,edge+'H-7Z',linear(c,425,806,1357,1119,['#dda180','#dcad95','#cfa997','#96ad8e','#76a28c']))
    c.save();c.clip(new Path2D(edge+'H-7Z'))
    glow(c,278,917,346,397,'#f2c6a595')
    glow(c,1085,1076,316,247,'#d087957e')
    stoneWash(c,225,210,990,320,389,'#fff1d3',.11,.1)
    const f=linear(c,376,408,1472,849,['#86223d','#9e3144','#401221','#150b17','#142527','#0b0e20'])
    c.strokeStyle=f;c.lineWidth=31;c.stroke(new Path2D(edge))
    c.restore()
    const r=rand(5668)
    for(let i=0;i<1050;i++){
      c.save()
      const dy=r()**2*158-4
      c.translate(-dy*.34,dy)
      c.globalAlpha=(1-dy/169)*(.08+r()*.14)
      c.strokeStyle=f
      c.lineDashOffset=r()*150
      c.setLineDash([r()*144,18+r()*142,38,19+r()*46])
      c.lineWidth=r()*2+.2
      c.stroke(new Path2D(edge))
      c.restore()
    }
    path(c,'M696 526Q747 484 766 548Z','#66233dcc','#43182f',2)
    glow(c,775,619,194,131,'#82c5a550')
    glow(c,1302,839,210,165,'#0c09187b')
  })
  add('wanderer','方块伙伴','生灵',1203,542,240,308,(c,u,k,p)=>{
    const a=u*Math.PI*2,d=Math.sin(a)*p,b=(1-Math.cos(a))*p
    const lift=k==='hop'?b*16:b*2.6
    const outline='#312b3dc2'
    c.translate(1315,822)
    for(const j of [-1,1])path(c,'M'+j*18+' -27l'+(j*10+d*4)+' '+(j*10+34-lift)+'L'+(j*17+8*d)+' '+(j*10+31-lift)+'Z','#633447',outline,1.2)
    c.translate(0,-lift)
    c.rotate(.03*d)
    path(c,'M-15 -42L-26 -23 -19 -22 -14 -12 -10 -11 -8 -5 9 -6 14 -10 19 -21 25 -22 17 -43Z','#7b9c9c',outline,1.8)
    path(c,'M-20 -22H19M-13 -12H13',null,outline,2.3)
    path(c,'M-59 -124L54 -128 57 -36 -53 -32Z',linear(c,-49,-110,58,-61,['#98b5aa','#80a4aa','#638b8e']),outline,1.4)
    path(c,'M10 -125L54 -128 57 -36 12 -32Z','#274e6c66',outline,1)
    path(c,'M-48 -124L-29 -78 -32 -36M-21 -123L-11 -88 11 -100 34 -65 48 -125M12 -32L34 -65',null,'#54415682',.83)
    for(let x of [-45,-5])oval(c,x,-43,3.7,Math.max(.7,5-p*Math.pow(Math.sin(a),12)*4),'#322639')
    for(let j=0;j<3;j++)path(c,'M'+(-39+j*10)+' -126v-13h-2l2 4 3 -4h-3',null,'#8e3544',1.2)
  },{step:'小步走',hop:'蹦跳'},{frames:24,duration:1320,link:'companion',pad:23})
  add('bloom','头顶花朵','植被',1240,577,156,142,(c,u,k,p)=>{
    const a=u*6.283,d=Math.sin(a)*p,lift=(1-Math.cos(a))*p*(k==='hop'?16:2.6)
    c.translate(1315,822-lift)
    c.rotate(.03*d)
    c.translate(0,-125)
    c.rotate(.07*d)
    path(c,'M0 1V-66M0 -9L-24 -28M0 -9L21 -30M-1 -35L-14 -60',null,'#5e2636',1.9)
    for(const [x,y,m,n] of [[-17,-23,-55,-63],[1,-43,1,-99],[-2,-45,-24,-86],[12,-23,53,-62]]){
      stoneLeaf(c,x,y,m+3*d,n,'#a72b36','#e34c4fae','#682534d0')
    }
  },{step:'小步走',hop:'蹦跳'},{frames:24,duration:1320,link:'companion',pad:85})
  for(let j=0;j<7;j++){
    const [x,y]=[[1177,611],[1186,676],[1181,691],[1264,621],[1211,630],[1109,694],[1167,703]][j]
    add('crumb-'+j,'苔屑 '+(j+1),'碎片',x-9,y-9,18,18,(c,u,k,p)=>{
      const phase=u*2*Math.PI
      c.translate(x+Math.sin(phase)*p*7,y+Math.sin(phase+j)*p*6)
      c.rotate(phase+j*.84)
      path(c,'M-3 -4L4 -3 5 3 -4 4Z','#4d6053bd')
    },{hover:'浮旋'},{frames:20,duration:1770+j*180,pad:19})
  }
  add('hero','格里斯','角色',776,240,342,402,(c,u,k,p)=>{
    const a=u*Math.PI*2,S=Math.sin(a)*p,C=Math.cos(a)*p
    const jump=k==='jump',run=k==='run'
    const ink='#341b28'
    c.translate(892,443+(jump?-26*(1-C):run?8*Math.sin(2*a):3*S))
    for(const j of [-1,1]){
      const stride=run?j*C:jump?j*.56:j*.03
      const kneeX=29+stride*78,kneeY=85+stride*11-j*11*S
      const toeX=88+stride*76,toeY=134+stride*16-j*19*S
      path(c,'M23 36L'+(kneeX-3)+' '+kneeY+'Q'+(kneeX+21)+' '+(kneeY+21)+' '+toeX+' '+toeY+'Q'+(kneeX+35)+' '+(kneeY+24)+' '+(kneeX+5)+' '+kneeY+'L56 49Z',j===-1?'#281722':'#844952',ink,.7)
    }
    const w=run?9*S:jump?18:4*S,b=run?6*C:jump?-11:8*S
    c.translate(0,2*S)
    path(c,'M-39 58Q-9 119 116 81L94 19Z',linear(c,17,78,113,55,['#ebc6bc','#8a5c68','#bd817c']),ink,1.2)
    path(c,'M-39 58Q-8 119 118 74L99 45Z','#bb9297',ink,1)
    path(c,'M58 22Q148 14 128 -34Q159 -14 '+(134+w)+' '+(36+b)+'Q109 89 44 93Z',linear(c,114,-27,88,77,['#9e6973','#ffd2c4','#aa7e80']),ink,1.15)
    path(c,'M-7 -76C-22 -35 -11 41 -39 58C7 100 '+(113+w)+' '+(78+b)+' '+(127+w)+' '+(7+b)+'Q'+(123+w)+' '+(-36+b)+' 136 -34C120 -51 102 -33 68 -42Q35 -51 -7 -76Z',linear(c,4,-47,111,86,['#31151d','#451a26','#33131e']),ink,1.6)
    path(c,'M36 -18L90 17 34 -11Z','#0f0911')
    path(c,'M-9 -61L-16 -80 -9 -84 -2 -71Z','#f0b9b0',ink,1)
    const r=rand(6532)
    for(let j=0;j<22;j++)oval(c,7+107*r(),-27+r()*76,.36+r()*.54,.56+r(),j%3?'#e1d3ffa1':'#71cbf9a6')
    c.translate(-10,-81)
    c.rotate(.066*S)
    path(c,'M-26 -18L-26 -9 -29 -5 -26 -4 -25 2 -18 9 -6 5 6 -16Z','#ffe6dc',ink,1.2)
    path(c,'M-31 -14Q-30 -25 -21 -27Q-14 -48 13 -38Q34 -40 '+(30+w*.4)+' -24Q37 -4 13 -3L3 -6Q2 5 -10 1L-15 -10Z',linear(c,-20,-41,6,-5,['#8f93a8','#76a3aa','#47747d']),ink,1.45)
    path(c,'M-31 -7Q-34 -21 -24 -24Q-16 -33 -9 -21L-4 -15 -9 -16 -11 -9 -9 -1 -17 -4 -16 -16 -20 -10 -23 -18 -23 -10Z',linear(c,-12,-26,-14,-11,['#382333','#2c4051','#180e1c']),ink,1)
    for(let j=0;j<4;j++){
      c.save();c.translate(j*2,j*4)
      path(c,'M-20 -29Q-15 -43 -1 -35C8 -29 17 -36 '+(30+w*.26-j*3)+' -22',null,'#2b2e3ca3',.97)
      c.restore()
    }
    path(c,'M-25 -6L-21 -4M-25 0L-23 0M-24 3L-21 2M-24 -8L-20 -7',null,'#742936',1.4)
    oval(c,-20,-6,1.1,1.4,ink)
  },{run:'迈步',jump:'跃起',float:'悬停'},{frames:24,duration:1216,pad:50})
  stoneMotes(add,1,755,146,471,608,95)
  stoneMotes(add,2,814,759,852,266,119)
}

// -scene forest-friend

// +scene hands-and-vines
scenes['hands-and-vines']=add=>{
  add('sky','云天','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,390,0,1090,1040,['#eef2ce','#f9f5dd','#e7f3ce'])
    c.fillRect(0,0,1920,1080)
    stoneWash(c,2,390,673,546,480,'#f3b299',.59)
    stoneWash(c,3,1555,150,588,247,'#bff6eb',.9,.102)
    stoneWash(c,6,706,885,501,455,'#ff8767',.78)
    stoneWash(c,76,325,1050,652,357,'#fc978e',.81)
    stoneWash(c,48,873,1170,519,452,'#f55149',.87)
    glow(c,647,985,571,590,'#db3f4dd0')
    glow(c,938,950,329,315,'#da3a40b9')
    glow(c,1896,165,1004,640,'#86eadf99')
  })
  const leaf=['#739e84','#508997','#2e4746b3'],mist=['#8abfbd','#85d8c7','#38796972'],red=['#9c635c','#827e64','#3729329d']
  function vine(id,b,pathData,veins,paints){
    add('trunk-'+id,'粗藤 '+id,'植被',...b,c=>stoneFacet(c,pathData,paints,b,veins,'#20373095',1.2))
  }
  vine(1,[-2,-3,1306,672],'M-3 186C179 281 85 649 530 594C693 565 601 298 766 220C899 157 1129 184 1249 -4H1293C1148 211 943 190 827 258C675 358 777 600 538 643C112 702 157 361 -3 276Z','M15 207C151 291 126 629 445 631M678 431C719 236 806 226 974 172',['#433b30','#343230','#608378','#95c3ad'])
  stoneBranch(add,1,510,188,527,226,'M998 308Q964 219 700 266L636 264M701 266Q674 281 666 295M979 298Q892 248 778 307M833 284L820 307',[[656,264,527,259],[672,293,615,334],[779,305,696,381],[826,301,802,330],[946,271,933,205],[965,278,977,249]],leaf,6)
  stoneBranch(add,2,1130,8,488,425,'M1153 255Q1170 186 1336 186Q1465 200 1548 81L1567 24M1455 153L1412 175M1548 83Q1556 195 1520 216M1394 173L1343 279M1541 179Q1587 199 1580 219',[[1337,186,1234,152],[1337,184,1279,100],[1412,175,1309,186],[1523,217,1484,287],[1554,187,1573,259]],mist,5)
  vine(2,[199,-6,1438,469],'M210 -5C390 155 403 383 659 429C918 467 985 283 1194 216C1341 172 1602 162 1618 -4H1580C1533 156 1297 98 1159 165C945 272 886 406 649 387C413 363 430 134 283 -5Z','M309 107C514 503 759 466 876 362M551 371Q715 470 944 316M959 298Q1210 143 1391 150',['#59574b','#608c81','#a5d6c5','#d0e5cb'])
  for(let i=0;i<2;i++){
    add('support-'+i,'石拱柱 '+(i+1),'建筑',1726+i*152,653,80,435,c=>{
      c.translate(i*152,0)
      stoneFacet(c,'M1737 664H1788V774L1796 798 1782 819V868L1774 922V1021L1791 1065V1082H1733L1750 1021V922L1743 860V826L1731 798 1743 771V687Z',['#90c7be','#5d9e9a','#2a3444'],[1730,668,68,416],'M1736 776L1791 805M1744 817L1782 835 1745 851M1743 912L1774 951M1747 959L1775 983')
      for(const y of [682,759,792,836,869,922,1040,1069])path(c,'M1731 '+y+'h65v6h-65Z',y<791?'#78bab2':'#495359','#344246',1)
    })
  }
  add('upper-hand','伸出的手','地形',976,305,948,395,c=>{
    const g=['#c9deda','#74c6c2','#93d8c9']
    stoneFacet(c,'M984 361L1091 331 1197 323 1281 358 1366 384 1429 429 1329 448 1199 392 1098 391 1082 398 1039 401 1007 388 1002 380 985 376Z',g,[984,329,456,113],'M998 367L1096 348 1165 338 1216 340M1092 332L1099 390 1096 348M1145 394L1211 334M1007 388L1019 365','#58767197')
    stoneFacet(c,'M1027 443L1050 431 1129 405 1139 434 1135 449 1069 465 1047 463Q1026 458 1027 443M1134 405L1152 405 1149 424 1141 421Z',g,[1027,403,124,65],'M1077 442L1072 463M1100 410L1137 450','#45686296')
    stoneFacet(c,'M1157 403L1227 395 1364 385 1526 493 1616 531 1591 572 1627 533 1718 521 1712 570 1728 521 1778 510 1784 537 1794 509 1896 486 1901 501 1921 486V671Q1875 590 1841 673H1812L1815 683 1736 682 1731 671Q1673 636 1660 682L1570 686 1567 666 1561 688 1501 677 1476 637 1498 678 1340 577 1291 559 1238 548 1217 506 1227 544Q1172 522 1171 491Q1177 446 1247 482L1340 531 1333 491 1228 446 1202 446 1204 430 1198 446 1184 445Z',g,[1157,392,778,305],'M1180 439L1227 395M1355 386L1398 483 1381 541 1445 591 1560 657 1567 666M1526 493L1560 657 1660 637 1675 527M1381 541L1340 531 1330 575M1291 559L1306 508M1227 544L1217 474M1697 521L1683 661M1712 570L1731 671M1778 510L1816 679M1784 537L1855 518 1896 486M1811 612L1920 591M1778 656L1824 578 1890 630M1560 657L1561 688','#40635a8d',1)
    glow(c,1690,531,319,149,'#97dfbe77')
  })
  stoneBranch(add,3,1215,176,291,240,'M1496 195Q1412 229 1404 288',[[1407,276,1278,395],[1371,243,1216,290]],mist,3)
  stonePalm(add,false)
  const chips=[[2,670,84,92],[0,771,42,46],[257,637,83,75],[340,661,20,31],[348,635,39,36],[389,686,34,35],[354,723,18,24],[370,745,9,13],[389,739,49,57],[518,685,36,41],[472,575,78,85],[544,618,51,49],[572,657,10,11],[586,651,9,12],[752,632,34,34],[1104,837,84,84],[1635,746,34,37]]
  chips.forEach((b,i)=>stoneFragment(add,i+1,...b,i===14?['#e68a90','#846474']:i>=15?['#b9d4c3','#649698']:['#abb7a3','#40616e'],true))
  vine(3,[-3,795,1396,288],'M-3 831Q234 795 528 999C780 1118 1130 1110 1367 878L1393 909Q1263 1024 1188 1083H537C350 954 245 836 -3 890Z','M-3 862Q221 816 620 1083',['#97987e','#955251','#57272f','#356964'])
  stoneFragment(add,18,60,793,54,95,['#95b6a1','#6a9594'],true)
  stoneBranch(add,4,120,677,365,311,'M442 972Q435 814 285 811Q250 812 222 781M265 809L230 814M425 878L426 847M420 894L440 870',[[233,790,151,704],[237,812,213,812],[427,860,396,793],[433,882,445,846]],['#979f7f','#5c7a6d','#202225c0'],5)
  stoneBranch(add,5,455,711,308,350,'M750 1041C747 993 563 888 552 848M712 1050Q653 969 598 971M612 918Q562 891 534 878M669 1006L626 1009',[[556,854,478,752],[550,887,478,864],[607,967,495,958],[642,1008,605,1007]],red,5)
  stoneBranch(add,6,1054,758,639,344,'M1673 994Q1608 939 1502 1021C1372 1114 1287 985 1194 981Q1114 980 1121 1071M1220 981L1144 947M1378 1048L1321 1039Q1324 974 1367 930M1491 898Q1469 802 1395 829Q1338 863 1301 827M1150 989L1112 997M1659 983L1624 949',[[1159,952,1082,919],[1109,1004,1076,1040],[1361,951,1379,878],[1339,969,1382,934],[1312,835,1254,787],[1445,819,1392,789],[1632,952,1584,929],[1340,1040,1254,984]],['#76755e','#83a48f','#313232ae'],5)
  vine(4,[474,886,1450,198],'M494 1081C705 977 947 1009 1016 1088ZM1495 1081Q1750 885 1925 905V979Q1757 949 1612 1088Z','M581 1083Q783 994 990 1089M1650 1014Q1718 939 1920 945',['#491920','#1c1617','#38201f'])
  hero(add,900,584,105,1,'jump','#812535','#7393a4')
  stoneMotes(add,1,449,82,1143,579,230)
  stoneMotes(add,2,260,670,831,352,112)
}

// -scene hands-and-vines

// +scene red-bird
scenes['red-bird']=add=>{
  const ink='#8b44399b'
  add('sky','天光','远景',0,0,1920,1080,c=>{
    twFill(c,0,0,1920,1080,linear(c,0,0,1920,812,['#e8e6c7','#fcf0dd','#fdf2e5','#dbdbbc','#ebe6cf']))
    glow(c,450,716,852,874,'#fff8e6f5')
    twCloud(c,76,950,504,532,'#cfd7b765',12)
    twCloud(c,962,1121,694,476,'#fffefa',23)
    twCloud(c,1752,1165,401,397,'#ffd6c976',33)
    glow(c,1088,866,775,485,'#fffdf9')
  })
  twDust(add,1,0,414,838,666,231,6)
  add('tail','尾羽','生灵',1172,549,363,415,(c,u,k,p)=>{
    const t=u*Math.PI*2
    c.translate(1268,929);c.transform(1,0,.035*p*Math.sin(t),1,0,0);c.translate(-1268,-929)
    const red=linear(c,1250,622,1478,931,['#650f0d','#d6271c','#f00448'])
    path(c,'M1218 901Q1314 964 1428 855L1399 893Q1461 869 1485 839Q1447 894 1404 909L1484 871L1496 925L1428 899Q1379 949 1218 901Z',red)
    path(c,'M1259 803C1236 749 1282 709 1331 701Q1373 696 1394 677Q1375 705 1332 724Q1301 727 1323 767Q1276 741 1259 803Z',red)
    path(c,'M1351 665Q1429 626 1441 585Q1406 640 1394 652Q1415 652 1441 585Z',red)
    for(const d of ['M1276 924Q1258 838 1224 818','M1282 933Q1403 894 1405 783L1404 725','M1399 898Q1512 734 1399 673','M1468 912Q1368 841 1361 769','M1415 791Q1373 744 1396 769'])twLine(c,d,red,2.5)
  },{fan:'展尾'},{frames:24,duration:3560})
  add('bird','朱鸟','生灵',741,545,578,424,(c,u,k,p)=>{
    const t=2*Math.PI*u,f=p*Math.sin(t)*(k==='call'?1:.28),n=p*Math.sin(t-.7)*(k==='fan'?1:.26)
    const body=linear(c,801,697,1266,925,['#ae3b10','#c44411','#d2592f','#bc1416','#e74a35'])
    c.save();c.translate(1163,917);c.transform(1,f*.02,n*.012,1,0,0);c.translate(-1163,-917)
    const d='M783 761L796 739Q779 686 840 664C900 639 938 707 966 695Q994 658 1024 666Q953 708 996 707C1115 679 1165 875 1293 926C1234 934 1161 971 1091 818Q1138 939 1175 934Q1106 938 1061 897C1028 865 1012 865 975 882Q1024 835 959 832Q931 824 946 855C878 832 898 780 860 751Q839 738 822 748Q815 755 806 747Z'
    path(c,d,body)
    c.save();c.clip(new Path2D(d))
    twCloud(c,1032,900,121,110,'#f34a6593',51)
    twCloud(c,1258,920,98,68,'#ef1554c0',54)
    path(c,'M834 695Q834 689 856 681ZM873 689Q905 692 922 708ZM850 707Q861 705 862 712Z M934 732Q904 759 923 780ZM922 781Q922 795 934 806ZM1034 745Q1028 800 1075 873Q1055 849 1060 807Z','#fff2dacc')
    glow(c,871,793,117,160,'#e16b334d')
    c.restore()
    glow(c,816,728,11,11,'#fff3eaab')
    const blink=Math.max(.15,1-Math.pow(Math.max(0,Math.cos(t-3)),65))
    oval(c,816,728,3.8,blink*5,'#fff')
    c.restore()
    c.save();c.translate(986,707);c.rotate(f*.117);c.translate(-986,-707)
    path(c,'M1051 744C1003 723 967 588 917 611Q903 613 905 628Q893 618 883 620C959 555 986 686 1051 744Z M882 648Q845 597 826 609Z',body)
    c.restore()
    c.save();c.translate(1077,808);c.rotate(n*.122);c.translate(-1077,-808)
    path(c,'M1090 796Q1123 898 1152 922Q1108 923 1089 880Q1101 927 1136 940Q1091 926 1078 875Z','#d5502b')
    twLine(c,'M815 760Q824 778 846 773M880 751Q835 769 845 818M817 802Q849 844 884 792M901 891Q902 923 946 905M981 899Q993 881 1014 871',body,3)
    c.restore()
  },{call:'鸣叫',fan:'展尾'},{frames:24,duration:2650})
  for(const [i,[x,y,h,a]] of [[1418,390,17,.1],[1456,389,12,.2],[1437,510,6,.4],[1349,615,15,.9],[1380,625,21,.4],[1397,594,14,.5],[1333,677,6,1.5],[1321,850,25,1.9]].entries()){
    add('ink-'+i,'墨滴 '+(i+1),'碎片',x-34,y-36,68,72,(c,u,k,p)=>{
      const t=Math.PI*2*u+i*.8
      oval(c,x+p*6*Math.sin(t),y+p*8*Math.cos(t),h*.14,h*.48,i<3?'#2f1619':'#952020',null,1,a+.3*Math.sin(t))
    },{drift:'飘移'},{frames:16,duration:3380+i*58})
  }
  add('foundation','石台','建筑',457,923,1053,157,c=>{
    const fill=linear(c,473,941,1496,940,['#acb7ac','#b4b598','#dbb4a3','#e7ac9d','#ffa2ae'])
    twFill(c,467,934,1028,56,fill);twFill(c,489,994,983,86,fill)
    path(c,'M463 989H1499L1474 1007H487Z',fill,ink,1)
    for(const y of [934,990,995,1003])twLine(c,'M464 '+y+' H1498',ink,1)
    twCracks(c,490,936,980,144,94,38)
    for(const [x,fill] of [[629,'#805e34'],[1333,'#ed5948']]){
      oval(c,x,1051,31,31,fill);oval(c,x,1051,15,15,'#fff6e9')
      path(c,'M'+x+' 1020v16q17 4 12 23l16 6q15 -36 -28 -45Z','#fff5d46c')
    }
    oval(c,987,1176,185,185,'#fac0b434',ink,.8);oval(c,987,1176,156,156,'#dc938576')
  })
  const stones=[[558,87,'#ac8060'],[622,22,'#bc856f'],[901,25,'#ac7153'],[1028,20,'#d69470'],[1279,17,'#99252c'],[739,14,'#91634e']]
  for(const [i,[x,h,f]] of stones.entries())add('rock-'+i,'瓦砾 '+(i+1),'碎片',x-h*.75,930-h,h*1.6,h+9,c=>{
    c.translate(x,934);c.scale(h/100,h/100)
    const d='M-54 0L-45 -13L-51 -40L-39 -63L-47 -76L-12 -100L50 -65L39 -40L53 -24L60 0Z'
    path(c,d,f,ink,1);c.clip(new Path2D(d))
    twCracks(c,-60,-100,120,105,50,78+i)
  })
  for(const [i,[x,y,w]] of [[599,870,36],[657,617,38],[722,789,32],[775,777,37],[833,883,29],[951,629,39],[1069,745,30],[1187,830,35],[1305,848,38],[1364,769,35],[1424,845,38],[1481,739,36]].entries()){
    add('pillar-'+i,'石柱 '+(i+1),'建筑',x-w*.65,y-3,w*1.3,944-y,c=>{
      const color=linear(c,x,y,x,934,i<5?['#ce8d76','#aa7369','#c5a993']:i<8?['#f5b19b','#ae7567','#f1b29f']:['#e59592','#e5666c','#e9a49b'])
      path(c,'M'+(x-w*.43)+' '+(y+24)+'V'+y+'L'+(x+w*.43)+' '+(y+22)+'Z',color,ink,1)
      twColumn(c,x-w*.5,y+22,w,912-y,color,ink)
    })
  }
  add('trailing','垂藤','植被',643,881,110,143,(c,u,k,p)=>{
    c.translate(719,931);c.rotate(.15*p*Math.sin(u*2*Math.PI))
    twLine(c,'M-37 -14C-14 -55 30 23 -10 33Q-32 42 -14 72','#8e6646',1.5)
    for(const [x,y] of [[-56,-21],[-26,-6],[10,-9],[3,23],[-16,46],[-26,64]])oval(c,x,y,7,6,'#ab8b53',ink,.8)
  },{sway:'随风轻摆'},{frames:20,duration:3270})
  hero(add,478,932,56,1,'stand','#845234','#928779')
  add('blush','暮色','光影',800,612,886,468,c=>glow(c,1304,922,376,295,'#ffb5ab73'))
  twDust(add,2,369,634,940,445,81,4)
}

// -scene red-bird

// +scene open-palm
scenes['open-palm']=add=>{
  add('sky','云天','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,556,0,1231,1080,['#caeff4','#b4dde7','#fdf7f5','#fbf9f7','#b6e5ea'])
    c.fillRect(0,0,1920,1080)
    stoneWash(c,7,1234,274,615,640,'#f6c9db',.86)
    stoneWash(c,24,421,849,496,380,'#fffaf7',.96,.12)
    stoneWash(c,42,1611,806,327,428,'#8accdd',.54)
    glow(c,918,899,518,341,'#fffcf9')
    glow(c,777,564,471,447,'#ffdbed8a')
    path(c,'M575 0H1084L683 703 392 683Z',linear(c,827,0,525,690,['#fffdfa00','#fff5ee2e']))
    path(c,'M1084 0H1590L952 995 626 783Z',linear(c,1137,0,702,850,['#ffacc560','#ffdeef11']))
    path(c,'M1470 0H1860L1331 874 1050 946Z',linear(c,1468,294,1316,760,['#3cadd22c','#3390b408']))
  })
  add('ink','倒悬的墨迹','光影',750,-4,434,600,c=>{
    const wash=linear(c,783,0,1102,148,['#2267a3','#1d548b','#154883','#355591','#995788','#b36297'])
    const d='M818 -4Q777 53 799 113Q777 224 821 178L854 179 842 236 872 180 876 244 888 213 899 167Q861 292 936 311C875 251 943 211 955 239C975 272 935 287 945 338C968 365 892 395 913 428C933 464 977 423 970 482L988 481 1011 360Q1000 329 1041 341Q1066 330 1033 315L1052 295Q1006 251 1018 213L1067 199 1091 136Q1141 177 1121 104L1156 66 1127 -1Z'
    c.save();c.globalAlpha=.88
    path(c,d,wash)
    for(let j=0;j<5;j++){
      path(c,'M809 185Q762 151 855 -3M826 146Q874 194 895 -3M927 0C844 248 1068 239 1019 368M933 -3Q926 207 1031 118C1108 281 922 181 904 261M1014 324C885 423 866 468 988 425Q928 441 954 593',null,linear(c,799,0,994,565,['#266ab588','#002f77a6','#bf699575','#633d7f00']),4+j*1.6)
      c.translate(5,-2)
    }
    stoneWash(c,87,910,61,116,98,'#123f77',.45,.18)
    stoneWash(c,101,985,329,62,57,'#b26690',.41,.1)
    c.restore();c.globalCompositeOperation='destination-in'
    c.fillStyle=linear(c,839,155,880,514,['#000','#000c','#0000'])
    c.fillRect(750,-4,434,600)
  })
  add('stairs','断裂的长阶','建筑',82,517,579,563,c=>{
    let d='M92 1082'
    for(let x=96;x<648;x+=4)d+='h4v-4'
    d+='L652 539 646 575 644 614 629 621 621 646 595 667 590 679 583 700V837H364V1084Z'
    stoneFacet(c,d,['#b7e9ef','#61b2d1','#4384ad'],[163,558,395,523],'M442 738L460 813M595 667L605 578 628 607 642 554M615 588L639 601M318 842L358 935M451 732L479 747','#2a537892',1.05)
    stoneFacet(c,'M360 833L368 813H582V944H518Q518 855 449 860Q394 859 377 939H360Z',['#66acc5','#5799b8'],[351,787,238,173],'M559 871L523 913 508 891','#204963ac',1.1)
    stoneFacet(c,'M517 940H584L577 967 580 1011 570 1027 571 1081H525L529 1024 521 998 524 967Z',['#a0cde3','#ffffff'],[518,937,68,144],'M533 993L574 1033','#9fc9e1aa')
    for(const [x,y,w] of [[143,1036,221],[234,939,130],[360,812,225],[449,717,137],[585,588,58],[525,965,55],[520,996,61]])path(c,'M'+x+' '+y+'h'+w+'v4H'+x+'Z','#ffffff29','#356082ae',.9)
    glow(c,465,1043,383,192,'#fff8f6dc')
  })
  add('bush','圆叶灌木','植被',312,748,126,142,c=>{
    path(c,'M377 793C400 802 415 777 419 825Q417 862 391 868M345 833Q327 814 328 834M376 792Q370 761 344 793M412 823Q423 810 396 805M403 846Q378 841 380 861M405 855Q392 840 389 854',null,'#2c4d56bb',1.6)
    for(const [x,y,r] of [[412,823,8],[401,849,8],[389,854,6],[390,868,8],[358,806,5],[349,787,7],[362,781,8],[370,794,6],[329,823,4],[391,810,4],[374,789,7]])oval(c,x,y,r,r,linear(c,x-r,y-r,x+r,y+r,['#90a192','#1d515b']), '#315359a0',.92)
  })
  for(let i=0;i<5;i++){
    const x=423+i*8,y=860,len=[128,96,103,84,48][i]
    add('bell-'+i,'三角风铃 '+(i+1),'植被',x-13,856,26,12+len,(c,u,k,p)=>{
      c.translate(x,y)
      c.rotate((Math.sin(u*6.283+i*.62)-Math.sin(i*.62))*.08*p)
      path(c,'M0 0V'+len,null,'#324055be',.75)
      for(let j=len;j>22;j-=18)path(c,'M-6 '+j+'h12l-6 -16Z',j>100?'#597981':'#334453','#203749',.6)
    },{swing:'轻摆'},{duration:2900+i*112,frames:21,pad:40})
  }
  add('shoulder','石雕肩背','地形',1585,153,345,929,c=>{
    stoneFacet(c,'M1794 163L1926 184V1086H1900L1883 995 1821 858 1829 839 1819 851 1750 726 1590 505Z',['#7db4c5','#6fabc1','#70bad4'],[1604,181,310,900],'M1921 299L1833 395 1780 430 1794 582 1916 634M1794 582L1675 556M1817 853L1885 743 1917 679M1770 773L1850 765 1918 728M1886 993L1916 1009 1891 1016M1833 395L1774 255','#23446793',.97)
    glow(c,1749,237,175,222,'#ffe2e485')
    stoneWash(c,112,1822,462,124,156,'#80dae7',.15,.22)
  })
  add('arm','石雕手臂','地形',1102,588,710,500,c=>{
    const tone='#163e5ca4'
    stoneFacet(c,'M1108 794L1181 708Q1322 902 1544 1013L1653 601 1778 767 1727 1006 1715 1000 1724 1012 1696 1086 1390 1085Z',['#24799b','#3387a0','#d1a5b8','#356485','#295273'],[1117,739,652,368],'M1198 743L1185 885 1200 826 1237 795M1544 1013L1579 1084M1595 858L1593 881 1614 888 1610 915 1722 1007M1614 888L1758 894M1721 1015L1664 1028 1688 1079',tone)
    c.clip(new Path2D('M1108 794L1181 708Q1322 902 1544 1013L1653 601 1778 767 1727 1006 1715 1000 1724 1012 1696 1086 1390 1085Z'))
    path(c,'M1288 1061L1497 754H1682L1481 1140Z','#18548066')
    stoneWash(c,73,1320,956,121,96,'#ffc8d2',.49,.1)
    stoneWash(c,33,1422,1056,92,63,'#75bece',.35,.18)
  })
  stonePalm(add,true)
  add('locks','垂落发缕','地形',1280,280,271,659,(c,t,k,p)=>{
    const n=Math.sin(t*6.283)*5*p
    const wash=linear(c,1311,461,1452,842,['#135d8a','#367ba1','#7387a9','#cf98b3'])
    c.transform(1,0,n/500,1,-n*.85,0)
    path(c,'M1310 406C1315 552 1294 644 1384 720C1433 778 1387 817 1364 848C1342 894 1409 936 1424 899Q1419 878 1412 893C1370 899 1385 854 1401 840C1491 803 1452 709 1418 675Q1376 620 1390 423L1396 425C1381 609 1417 641 1475 751Q1498 812 1468 851C1535 793 1507 735 1438 606L1450 572Q1434 499 1447 350Z',wash,'#183f678e',1.1)
    path(c,'M1324 417Q1330 679 1384 731M1363 406C1358 668 1376 688 1417 747C1448 829 1323 841 1382 902M1435 604L1482 725 1501 768M1383 722L1402 685 1420 731 1443 723M1311 538L1338 501 1364 555M1450 572L1428 593',null,'#1f3b6c80',.85)
    path(c,'M1313 518L1329 530 1362 568 1384 570 1389 422 1310 405Z','#0940773a')
    path(c,'M1398 833Q1438 750 1429 738L1456 744Q1461 807 1398 833Z','#f382aa66')
  },{swing:'轻摆'},{frames:26,duration:6400,pad:24})
  add('face','石雕侧脸','角色',1213,-8,597,491,c=>{
    const ink='#2a436899'
    stoneFacet(c,'M1232 228L1270 227 1277 218 1300 216 1347 130 1337 118 1351 101 1329 93 1356 28 1364 -6H1790L1744 192 1688 251 1578 441 1473 422Q1411 470 1387 469C1335 470 1351 411 1307 409Q1297 404 1301 390Q1277 387 1277 372C1280 324 1211 371 1227 312L1232 290Z',['#bf487c','#bb5886','#997da4','#398db1','#3d9db8','#72aec0'],[1248,121,333,416],'M1231 242L1341 206 1372 103M1339 131L1358 149 1392 147M1499 422L1539 348 1578 311M1437 354L1425 459M1233 299L1268 256 1285 288 1286 315M1360 247L1436 177',ink,1.2)
    c.save()
    c.clip(new Path2D('M1232 228L1300 216 1347 130 1364 -6H1790L1578 441 1473 422Q1411 470 1387 469C1335 470 1351 411 1307 409Q1297 404 1301 390Q1277 387 1277 372C1280 324 1211 371 1227 312L1232 290Z'))
    path(c,'M1232 253L1428 164 1511 110 1277 453 1219 321Z',linear(c,1273,191,1255,370,['#1263a8b5','#1d648365']))
    path(c,'M1354 483L1516 197 1652 187 1470 534Z','#f6acc44d')
    stoneWash(c,762,1453,242,120,122,'#ffcec4',.43,.13)
    glow(c,1322,391,165,154,'#0879a490')
    c.restore()
    path(c,'M1231 252L1276 250 1325 216 1278 226 1231 227Z','#c63564')
    path(c,'M1231 297L1268 257 1231 280Z','#13274c')
    path(c,'M1273 254Q1305 332 1270 330Q1235 333 1258 338L1268 335 1249 336M1278 373Q1286 360 1334 363Q1309 369 1300 389Q1284 380 1278 373Z','#36577886',ink,1.1)
    path(c,'M1279 378Q1282 403 1310 373L1335 362 1315 394 1300 403 1300 388Z','#2643686b',ink,.98)
    path(c,'M1278 379Q1302 382 1311 374L1334 363M1306 411Q1323 408 1327 415',null,'#212445a1',1)
  })
  add('hair','卷曲的石发','地形',1393,-16,548,787,c=>{
    const ink='#6542658e'
    const grad=linear(c,1509,38,1623,675,['#efbfcb','#e6c6d8','#c692ae','#72abc4','#4783a4'])
    path(c,'M1450 -10L1931 -10V283Q1882 243 1788 258L1751 300C1682 379 1636 465 1691 442Q1688 478 1642 446C1661 618 1749 696 1656 748C1617 771 1561 732 1588 699Q1607 687 1607 710Q1587 697 1594 716C1644 783 1666 586 1613 576C1583 663 1524 633 1550 600Q1569 624 1577 590Q1579 571 1553 559L1523 530 1529 518 1516 523C1499 487 1531 400 1583 331Q1505 313 1502 290L1482 295 1443 258 1409 187 1421 97Z',grad,ink,1.14)
    for(let j=0;j<6;j++){
      c.save();c.translate(j*18,-j*4)
      path(c,'M1433 56Q1370 250 1576 329M1490 37C1660 46 1678 227 1742 235Q1863 266 1870 402',null,'#a33a5d8c',1.14)
      c.restore()
    }
    for(let j=0;j<5;j++){
      c.save();c.translate(j*20,-j*4)
      path(c,'M1478 -7C1515 95 1683 123 1581 341C1543 420 1472 509 1613 576',null,j>1?'#24739d9f':'#633a6892',.95)
      c.restore()
    }
    path(c,'M1487 10C1728 221 1499 319 1521 524Q1506 454 1574 336Q1676 120 1487 10M1538 471Q1591 563 1667 575Q1587 435 1676 374C1770 312 1838 169 1686 90Q1800 251 1636 356Q1542 456 1615 519Z','#fff4e936')
    path(c,'M1532 514Q1564 563 1651 606C1772 687 1632 815 1587 712M1609 571Q1664 693 1631 736M1636 393Q1584 485 1652 562M1577 592Q1559 641 1547 619M1671 412Q1661 470 1691 443M1890 185L1826 156 1770 219',null,'#20355885',1.2)
    path(c,'M1638 615Q1654 719 1631 736Q1694 696 1638 615','#19437198')
    glow(c,1749,154,184,205,'#fff5ef6b')
  })
  stoneBranch(add,1,1179,666,59,145,'M1198 791L1198 733M1198 765Q1215 770 1215 740M1198 756Q1207 756 1207 695',[[1198,732,1198,715],[1207,706,1206,682],[1216,747,1218,733]],['#398a87','#275472','#284465'],2)
  add('sprouts','花苞','植被',1061,648,84,67,c=>{
    const r=rand(127)
    for(let j=0;j<16;j++){
      const x=1073+51*r(),y=673+20*r()
      oval(c,x,y,r()*3+.5,r()*3+.5,['#275e64','#438757','#c47aa7'][j%3])
      path(c,'M'+x+' '+y+'l2 5',null,'#5a5164',.7)
    }
  })
  add('spires','头顶细塔','建筑',1282,-8,281,241,c=>{
    for(const [x,y,d] of [[1300,221,40],[1289,224,11],[1388,123,50],[1513,81,25],[1530,63,33]]){
      path(c,'M'+x+' '+y+'v-'+d+'h3v5h-6v-5h3M'+x+' '+(y-5)+'q-11 0 -11 -8v-7h-3v-4h6v4h-4',null,'#a02657a3',1.3)
    }
  })
  hero(add,958,671,68,1,'jump','#782546','#7881a7')
  stoneMotes(add,1,18,63,787,532,184)
  stoneMotes(add,2,426,684,376,306,62)
}

// -scene open-palm

// +scene light-tree
scenes['light-tree']=add=>{
  add('vault','水下天光','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,0,1660,910,['#031a2b','#001b2b','#001c28','#002747','#031225']);c.fillRect(0,0,1920,1080)
    glow(c,1009,-37,749,478,'#009ed0')
    path(c,'M-123 918L773 -9H1185L73 1078H-168Z',linear(c,263,355,544,645,['#294fb200','#106fb155','#0f65a243']))
    path(c,'M356 1080L1392 -25H1692L510 1080Z',linear(c,728,430,934,659,['#1a7bb71d','#027ad658','#062fb800']))
    path(c,'M0 128Q68 129 92 359T130 656L221 858L-8 1080Z','#013669')
    azWash(c,[[255,1100],[438,939],[586,805],[790,834],[1022,921],[1292,930],[1645,787],[1851,1150]],'#147fc225',64)
    azWash(c,[[586,1110],[830,855],[973,771],[1128,845],[1390,703],[1629,609],[1937,847],[1931,1133]],'#b62e5214',48)
    for(const [i,x] of [628,687,751,834,850,864,890,997,1049,1101,1157,1178,1207,1235,1266,1282].entries()){
      c.fillStyle=linear(c,x,0,x+15,0,['#0bb7e25a','#5edef018']);c.fillRect(x,0,[7,18,6,11,3,7,5][i%7],941)
    }
  })
  add('trunk','光树树干','植被',574,0,657,876,c=>{
    const g=linear(c,0,840,0,-44,['#dffbff','#90c7e8','#2b6a9b99','#279ac247'])
    path(c,'M881 864Q892 634 760 551Q642 528 625 1H689Q698 403 735 465Q766 519 887 552Q909 564 910 526V0H940V417Q971 414 974 364V0H997V370Q996 429 968 477V793Q983 699 1101 644Q1198 588 1199 453H1224Q1225 598 1124 650C1042 682 983 732 991 861H881Z',g,'#ccedfcbb',1.5)
    for(const [i,d] of [
      'M899 865C917 458 681 685 662 159V0','M905 865Q908 657 822 581Q640 469 684 0','M764 551Q704 531 699 367T687 0','M694 392Q679 281 617 236Q587 215 598 129V0','M624 244V47Q632 23 656 1','M721 488Q685 448 693 300Q701 251 753 249V145Q783 155 782 119V0','M890 811Q869 837 870 805V601Q858 529 831 485V287Q838 239 858 259V124','M918 637V398Q895 398 894 356V295Q855 298 855 244V128','M958 567V442Q1034 386 1034 312V112M1001 407V326Q1018 282 1020 218V78','M972 729Q974 663 1057 582L1070 0','M973 795Q1059 664 1122 655T1209 565V455M1045 694C1050 622 1180 628 1175 548V454M1158 625Q1198 624 1198 585V463'].entries())
      path(c,d,null,i===0?'#022444':i%2?'#9adef687':'#bcf7ff9c',i===0?5:1.9)
  })
  for(const [i,x,y,w,h] of [[1,784,-5,299,338],[2,1129,352,205,205]]){
    add('canopy-'+i,'方形树冠 '+i,'植被',x-4,y-4,w+8,h+8,(c,u,k,p)=>{
      c.globalAlpha=.8+.18*Math.sin(azTurn*u)*Math.min(1,p)
      c.fillStyle=linear(c,x,y,x+w,y+h,['#1ff3ff47','#257ebf99','#13c3ed93']);c.strokeStyle='#c4f6ff';c.lineWidth=1.6
      c.fillRect(x,y,w,h);c.strokeRect(x,y,w,h)
      if(i===2)path(c,'M1200 558V454M1214 558V454M1216 515Q1263 505 1263 454M1200 515Q1156 507 1156 454M1215 545Q1308 523 1308 454M1180 455V476Q1190 476 1190 454M1214 476Q1238 477 1238 455',null,'#b9ffff',4)
    },{gleam:'树冠闪光'},{duration:4400+i*1300,frames:19})
  }
  azStars(add,1,439,-81,953,331,462)
  azStars(add,2,594,56,655,660,181,'#acebff')
  azSprig(add,1,1030,943,240,'#b7e7fc96','box')
  azSprig(add,2,716,1008,302,'#79daf2ab','box',true)
  azSprig(add,3,727,948,180,'#7eddfac9','box')
  azSprig(add,4,229,857,191,'#5ccff9be','box')
  add('plinth','台座','建筑',754,851,370,229,c=>{
    const g=linear(c,824,933,1009,876,['#a2d8e3','#548dad','#80b8d2'])
    path(c,'M762 1080V1072H787V1053H805V1031H826L839 944L814 919H854V879H878V859H997V879H1016V919H1059L1033 944L1046 1031H1068V1053H1088V1072H1110V1080',g,'#b4f9ff',1)
    for(const [x,y,w] of [[878,859,120],[854,879,165],[810,919,249],[815,1031,245],[789,1053,289]])path(c,'M'+x+' '+y+'h'+w,null,'#b2f9ff',3)
    oval(c,937,990,21,21,'#417191');oval(c,929,990,9,10,'#81bad7')
  })
  hero(add,959,857,36,1,'run','#44192a','#692844')
  add('lake','深蓝水层','地形',206,940,1450,140,c=>{
    c.fillStyle=linear(c,265,954,1556,970,['#0297c284','#74dbe59e','#3ea4e67b']);c.fillRect(206,944,1450,136)
    path(c,'M206 943H1656',null,'#e7feffad',1.3)
    glow(c,911,1065,448,179,'#8cfbffa3')
  })
  add('wall-left','洞壁剪影 1','地形',0,0,407,1080,c=>{
    path(c,'M0 0H402Q401 92 377 98L333 96Q297 249 251 224L245 303Q239 368 233 248H168V312Q161 320 155 230Q112 226 74 193H0ZM0 445Q101 398 194 439H285Q296 598 213 585L191 567Q126 650 152 778L199 815Q224 765 236 850Q260 913 279 1080H0Z',linear(c,0,157,33,1038,['#000001','#001e33','#000007']))
  })
  add('wall-right','洞壁剪影 2','地形',1457,0,463,1080,c=>{
    path(c,'M1475 0Q1443 125 1534 158L1551 519Q1625 631 1693 636L1687 753Q1671 791 1754 872L1703 908Q1623 902 1578 1080H1920V0Z',linear(c,1740,450,1772,1020,['#000001','#350214','#180108']))
  })
  for(const [i,x,y] of [[1,113,421],[2,211,435],[3,151,810],[4,1671,907],[5,1786,935],[6,880,913]])
    azStars(add,i+2,x,y-12,66,27,38,'#a4e4ff')
  azLeaves(add,1,602,1046,86,.86,'#3c2034')
  azLeaves(add,2,593,1059,51,-.37,'#3b1532')
}

// -scene light-tree

// +scene glowing-leaves
scenes['glowing-leaves']=add=>{
  add('depth','水下天光','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,200,0,1701,914,['#003e5d','#00628b','#03365a','#003b4a']);c.fillRect(0,0,1920,1080)
    glow(c,120,591,750,526,'#0286a2')
    path(c,'M293 0Q371 473 213 720Q212 395 233 478Q234 679 264 670Q300 426 298 713L500 649Q346 544 424 318L394 0','#0e435e96')
    path(c,'M650 0Q754 400 990 442V121Q1054 230 1091 169V611L1128 95Q1338 107 1454 323L1372 126V0Z','#00172e64')
    path(c,'M952 497L958 227L1099 432Z','#974a5e2a')
    azWash(c,[[554,903],[829,597],[957,523],[1059,437],[1218,381],[1487,309],[1756,316],[1879,379],[1937,1124],[593,1106]],'#d5788608',46)
    path(c,'M1021 108Q998 279 1059 242L1070 429Q1110 366 1082 687Q1101 784 1109 522Q1127 436 1133 473Q1169 548 1142 116ZM1325 315Q1307 415 1327 607L1293 594L1257 130Z','#07112779')
    path(c,'M523 917Q648 633 731 701Q884 479 965 612L1240 832Q1483 835 1519 924Q1466 315 1666 609L1742 693Q1819 527 1920 614V1028Z','#270f255e','#1b203b',1.1)
    path(c,'M1512 644Q1537 504 1675 946M1696 809L1739 689',null,'#10082169',1.5)
  })
  add('roof','洞顶','地形',0,0,1920,1090,c=>{
    path(c,'M0 0H1920V1080H1862L1854 199Q1808 185 1748 155Q1723 143 1688 150L1528 144Q1479 146 1462 130Q1439 165 1418 132Q1381 151 1344 89L1327 321Q1311 380 1301 208Q1256 221 1233 134Q1168 112 1134 166L976 132Q922 172 866 126L798 185L701 107Q625 143 516 106L477 0Z',linear(c,130,0,1790,151,['#00334c','#00152d','#000210']))
    path(c,'M0 609L314 756Q384 721 427 656C464 595 557 571 557 479Q562 372 528 362L508 274Q437 113 502 0H878Q870 126 767 215Q690 213 693 384C708 576 559 671 713 757L776 1080H0Z','#001e3b9c')
  })
  const leaves=[[354,592,45,-1.42],[372,591,49,-.9],[358,584,45,-.58],[388,586,42,-.55],[396,585,38,-.31],[466,538,38,-.04],[468,550,38,.73],[1652,750,54,-.78],[1646,749,61,-.29],[1655,749,47,.83],[1702,769,131,.05],[1705,773,124,.5],[1720,785,100,1.45]]
  add('stalks','叶柄','植被',300,490,1550,371,c=>{
    path(c,'M462 652Q458 560 466 512M466 648Q438 553 340 591M1645 812Q1646 695 1632 709M1657 815Q1648 693 1688 733M1703 819Q1703 735 1706 664M1708 814Q1708 769 1757 778',null,'#b7ffff65',1.2)
    glow(c,1691,751,151,105,'#4cffff21')
    glow(c,368,555,115,123,'#20fcff24')
  })
  leaves.forEach(([x,y,h,a],i)=>azLeaves(add,i+1,x,y,h,a,i<7?'#00b6e0':'#97ffff'))
  ;[[761,490],[801,356],[826,596],[846,435],[889,315],[912,302],[939,270]].forEach(([x,y],i)=>{
    add('drape-'+i,'垂藤 '+(i+1),'植被',x-57,109,114,y-48,(c,u,k,p)=>{
      c.translate(x,129);c.rotate(.033*p*Math.sin(u*azTurn))
      const d=y-129
      path(c,'M0 0Q11 '+(.6*d)+' 0 '+d,null,'#002b40',1.8)
      const r=rand(i*532+6)
      for(let j=0;j<5;j++){
        const a=(j===4?0:(j%2?1:-1)*r()*27),b=d*(1-j*.17)
        path(c,'M4 '+(b-43)+'Q'+a+' '+(b-31)+' '+a+' '+b,null,'#002b40',1.7)
        path(c,'M'+a+' '+b+'q20 17 0 43q-23 -23 0 -43','#002e4dcc','#00273b',1.6)
      }
    },{drift:'垂藤轻摆'},{frames:21,duration:3590+i*272,pad:12})
  })
  for(const [i,x,y] of [[1,779,667],[2,800,631]]){
    add('bud-'+i,'光芽 '+i,'光影',x-40,y-46,80,153,(c,u,k,p)=>{
      c.globalAlpha=.72+.23*Math.sin(azTurn*u)*Math.min(1,p)
      path(c,'M'+x+' '+y+'v101',null,'#bddfff',1.4)
      glow(c,x,y,34,34,'#cedfff9c');oval(c,x,y,6,6.5,'#efffff')
    },{pulse:'灯光明灭'},{duration:3700+i*840})
  }
  add('ridge','洞底山脊','地形',0,510,1920,570,c=>{
    path(c,'M0 1080Q412 955 591 787Q714 692 855 737L873 636L882 731L905 555L925 766L991 712L1158 565Q1324 492 1319 728L1303 800L1598 823Q1685 699 1753 840Q1825 916 1920 935V1080Z',linear(c,234,691,1551,1000,['#002d42','#32466b','#30051f','#360004']))
    azWash(c,[[371,1087],[810,875],[942,854],[1031,970],[1217,946],[1310,1124]],'#338bc40a',95)
    glow(c,1338,889,266,239,'#71204143')
    const r=rand(19)
    for(let n=0;n<36;n++){
      const x=1345+141*r(),y=792+10*Math.sin(x*.015)+28*r()
      path(c,'M'+x+' '+y+'l3 -4l3 5Z',r()>.7?'#f45e76':'#c51d4a')
    }
  })
  azSprig(add,1,1325,719,193,'#300014','box')
  const arcs=['M1190 591Q1249 387 1206 273','M1237 576Q1241 452 1415 215','M1253 570C1272 148 1721 212 1689 578','M1250 575Q1269 376 1425 553']
  arcs.forEach((d,i)=>add('curl-'+i,'弧形枝 '+(i+1),'植被',1164,171,i===2?584:330,469,(c,u,k,p)=>{
    c.translate(1237,579);c.rotate(Math.sin(azTurn*u)*.017*p);c.translate(-1237,-579)
    path(c,d,null,linear(c,1204,534,1410,218,['#3c0624','#1d0417']),i===3?4:5.4)
  },{sway:'枝条摇动'},{duration:4690+i*154,frames:20}))
  azStars(add,1,1045,429,19,37,6)
}

// -scene glowing-leaves

// +scene cave-lantern
scenes['cave-lantern']=add=>{
  add('air','洞内雾气','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,0,1630,1000,['#00091a','#1e4764','#486686','#253550','#180717']);c.fillRect(0,0,1920,1080)
    glow(c,1003,794,1162,951,'#4877a0')
    glow(c,910,459,546,529,'#5387aa')
    path(c,'M-3 396Q162 405 229 471Q367 505 493 691Q555 712 646 812Q731 892 917 841Q1049 846 1095 812Q1298 790 1374 920Q1618 944 1920 743V1080H0Z','#00204d32')
    azWash(c,[[815,1091],[879,902],[1018,831],[1298,842],[1327,913],[1472,897],[1593,1074]],'#0435510d',40)
    path(c,'M1025 1048L1511 1043V1080H1032Z','#316489','#a8e5ee54',1.1)
  })
  add('ceiling','洞顶','地形',0,0,1920,490,c=>{
    path(c,'M0 0H1140Q1172 92 1220 47Q1254 77 1260 156Q1286 220 1314 188Q1360 165 1361 189Q1374 200 1392 195Q1435 195 1418 248C1415 280 1466 256 1441 388L1478 402L1473 268Q1487 223 1492 295L1497 297Q1498 274 1528 286Q1572 286 1566 194Q1615 168 1650 235Q1722 280 1822 280L1852 300H1920V0H0Z',linear(c,1153,0,1721,111,['#280b16','#230906','#2e1215']))
    path(c,'M0 490Q21 468 9 283Q17 233 54 280C131 358 79 136 134 185C190 224 127 51 214 63Q291 3 309 48Q352 80 365 0H486Q505 70 550 89Q573 105 594 107Q611 76 612 120Q625 184 634 99Q677 59 704 80Q748 66 783 0H0Z',linear(c,115,30,663,0,['#00010a','#0f0513']))
  })
  add('arch','洞壁剪影 1','地形',0,241,520,669,c=>{
    path(c,'M0 377Q5 451 82 425C150 413 192 523 293 531L309 489C227 438 249 352 277 344Q354 293 369 252Q489 233 495 288L487 461Q474 502 453 451C418 386 446 300 385 392C368 423 332 441 323 529Q337 552 355 553Q391 746 356 713Q338 716 339 658Q302 604 248 654C154 704 120 631 71 772Q29 965 0 875Z','#000106')
  })
  add('isle','悬岩','地形',305,639,480,441,c=>{
    path(c,'M366 904Q316 908 336 871Q333 837 420 814L504 755Q618 615 729 678Q775 736 728 825Q650 847 640 878L620 1041L667 1080H507L602 1040L587 859C522 821 539 951 452 887Q442 865 412 886Z','#000007')
  })
  add('rim','洞壁剪影 2','地形',1263,319,657,681,c=>{
    path(c,'M1920 491Q1821 472 1770 429Q1688 380 1593 417L1536 395L1474 385L1472 357Q1452 368 1448 363Q1436 401 1379 398Q1246 420 1285 622L1311 765Q1348 807 1352 716Q1412 613 1472 776Q1479 862 1506 866L1521 978L1536 979L1548 798L1574 789Q1592 937 1599 788Q1620 769 1706 828L1747 824Q1810 904 1830 882L1920 994Z',linear(c,1314,453,1906,757,['#2a060f','#390c0a','#140008']))
    glow(c,1596,517,268,344,'#75200d22')
  })
  add('ground','洞底山脊','地形',0,893,1920,187,c=>{
    path(c,'M0 1016Q84 1000 119 968L162 963Q187 909 238 979L231 1048Q366 1061 416 1000L461 987L568 1050Q614 1029 675 1052L728 1022L770 1059Q910 982 966 986L1073 1033Q1168 1002 1184 1054Q1281 1083 1306 1053L1409 1052L1448 1002Q1483 978 1512 950Q1546 935 1553 969L1559 896L1576 978Q1647 1018 1671 1072L1920 1066V1080H0Z','#000108')
  })
  azSprig(add,1,549,842,-104,'#00030d','cap',true)
  azLeaves(add,1,731,1018,65,-.14,'#00010a')
  azLeaves(add,2,732,1019,63,.36,'#00010a')
  azLeaves(add,3,730,1023,49,1.5,'#00010a')
  azLeaves(add,4,931,976,24,-.86,'#00010a')
  azLeaves(add,5,931,976,32,-.46,'#00010a')
  azLeaves(add,6,939,976,23,.63,'#00010a')
  add('post','灯柱','建筑',897,641,117,358,c=>{
    path(c,'M949 991L956 665H968L965 991Z','#010412')
    path(c,'M961 746Q935 742 935 721V658M937 708Q928 706 928 698V649M959 722Q945 723 945 708V653',null,'#000514',1.9)
  })
  azLamp(add,1,958,573,196,'#fcfbd6','#b4eaff')
  azLamp(add,2,412,194,22)
  azLamp(add,3,110,914,29)
  azLamp(add,4,1595,337,29)
  azLamp(add,5,1725,992,28)
  azStars(add,1,593,310,618,501,205)
  azStars(add,2,801,422,313,264,147)
  azFloaters(add,1,445,772,188,-115,21)
  hero(add,862,363,77,1,'swim','#201936','#235289')
}

// -scene cave-lantern

// +scene desert-tree
scenes['desert-tree']=add=>{
  add('sky','绯色天空','远景',0,0,1440,900,c=>{
    c.fillStyle=linear(c,0,0,140,900,['#fbe4dd','#fffaf7','#fff1ef']);c.fillRect(0,0,1440,900)
    glow(c,614,93,485,335,'#ffffffcc')
    stoneWash(c,32,61,400,189,524,'#ffcfb8',.09)
  })
  const peaks=[[714,98,703,528],[1294,613,232,190],[340,437,258,215],[477,471,218,165],[989,310,462,361]]
  peaks.forEach(([x,y,w,h],i)=>{
    add('peak-'+i,'粉色山峰 '+(i+1),'远景',Math.max(0,x-w-4),y-3,2*w+8,h+6,c=>{
      path(c,`M${x-w} ${y+h} L${x} ${y} ${x+w} ${y+h}Z`,linear(c,x,y,x,y+h,['#dc60702e','#eb737524','#efaeb000']))
      if(!i)stoneWash(c,46,692,325,206,62,'#ffeae1',.31)
    })
  })
  add('haze','山间薄雾','远景',0,200,1440,630,c=>{
    const r=rand(11)
    for(let i=0;i<15;i++)stoneWash(c,55+i,110*i,690+r()*50,160,135+r()*90,'#fff7f1',.62)
    for(let i=0;i<23;i++){
      const x=i*72-20,y=671+82*r()
      path(c,`M${x-136} ${y+102} L${x} ${y} ${x+136} ${y+102}Z`,linear(c,0,y,0,y+102,['#d4859023','#fea0a000']))
    }
  })
  ;['#f6b7b4','#ed938e','#e47c76','#d75655','#c82938'].forEach((color,i)=>{
    add('horizon-'+i,'沙脊 '+(i+1),'地形',0,728+i*19,1440,177-i*19,c=>{
      const r=rand(33+i),y=766+i*22
      c.beginPath();c.moveTo(0,y)
      sandEdge(c,0,y,1440,y-2,r,i?44:12)
      c.lineTo(1440,917);c.lineTo(0,917);c.fillStyle=color;c.fill()
    })
  })
  add('needle','风向标','建筑',1298,520,55,170,c=>{
    path(c,'M1322 670 V540 M1304 559 H1342 M1310 553 V565 M1338 553 V565 M1319 544 H1326',null,'#b247504f',1)
    path(c,'M1306 607 L1322 596 1338 607Z M1312 620 Q1320 599 1333 620Z','#af37494a')
  })
  add('west','东侧红岩','地形',1091,654,310,200,c=>{
    path(c,'M1094 829 Q1210 718 1338 663 Q1362 676 1384 827 L1203 849Z',linear(c,1111,705,1361,797,['#ec7670','#9e3341']))
    path(c,'M1111 817 L1224 744 1316 702 1338 663 1350 696 1363 744 1271 712 1199 746Z','#eb969733')
  })
  ;[[130,691,.48],[89,705,1],[35,691,.51],[12,637,.19],[37,757,.84],[393,839,.105],[403,834,.088],[386,834,.073],[1018,829,.11],[1010,834,.065]].forEach(([x,y,s],i)=>sandChip(add,i+1,x,y,'M-34 -25 L-10 -32 39 -1 25 20 -6 31 -27 16Z',i<5?'#e8a3a9':'#c72c34',s))
  add('slope','朱红山坡','地形',330,676,680,215,c=>{
    path(c,'M334 878 L719 680 Q733 689 803 810 L825 818 L847 891Z',linear(c,426,751,775,856,['#f52a39','#cd111d','#b71724']))
    path(c,'M401 857 L719 680 Q693 739 601 782 L548 807Z','#ff4b422f')
    path(c,'M714 875 Q766 810 809 810 L831 843 933 778 958 766 979 788 976 879Z',linear(c,726,783,1000,844,['#ed3340','#930b20']))
    path(c,'M934 777 L978 789 959 767Z M834 839 L895 811 950 826 918 872 856 870Z','#f02f3a50')
  })
  add('sand','前景沙丘','地形',0,806,1440,94,c=>{
    const r=rand(15)
    c.beginPath();c.moveTo(0,863);sandEdge(c,0,863,399,854,r,19)
    sandEdge(c,399,854,777,892,r,38);sandEdge(c,777,892,1440,862,r,54)
    c.lineTo(1440,900);c.lineTo(0,900);c.fillStyle=linear(c,12,800,1440,900,['#a00212','#cb1820','#750814','#b71e1d']);c.fill()
    glow(c,1330,889,51,45,'#fc453070')
  })
  ;[[1041,757,862],[1059,793,862],[1415,659,825]].forEach(([x,y,z],i)=>{
    add('spur-'+i,'细杆 '+(i+1),'植被',x-15,y-3,43,z-y+9,c=>{
      path(c,`M${x} ${y}V${z} M${x} ${y+31} q14 0 11 -18 M${x} ${y+25}h-6v-18`,null,i===2?'#5e1026':'#b3483b',1.5)
      if(i===2)path(c,'M1411 672H1419L1415 679Z M1409 684H1421Q1415 700 1409 684 M1406 824L1415 802 1424 824Z','#702333')
    })
  })
  add('tree','孤树主干','植被',619,422,212,269,c=>{
    path(c,'M715 682V607Q692 600 693 576V424H696V569Q695 597 715 596Q714 559 764 532Q805 510 801 424H806Q814 506 777 526C746 547 728 551 724 599V682Z',linear(c,720,425,720,683,['#dc4156','#89142c','#cb0f25']))
    path(c,'M694 544 Q629 547 629 494V425 M730 568 Q735 554 757 554H783Q826 554 826 514V425 M694 513H680Q675 513 675 507V425 M709 424V553Q709 557 695 557',null,'#ac1834',2)
  })
  const xs=[606,618,630,642,659,675,684,693,709,729,740,753,764,779,785,801,813,826,840]
  xs.forEach((x,i)=>{
    const y=[494,462,493,477,512,496,467,472,540,536,521,494,484,478,468,472,451,502,471][i]
    const end=[630,630,630,630,675,675,675,693,709,710,730,754,754,765,778,801,801,806,826][i]
    add('twig-'+i,'树梢 '+(i+1),'植被',Math.min(x,end)-11,414,Math.abs(x-end)+23,y-403,(c,u,k,p)=>{
      const dx=p*(k==='wind'?5:1.2)*Math.sin(6.283*u+i*.15),tip=x+dx
      path(c,`M${end} ${y} Q${x} ${y} ${x} ${y-9} L${tip} 424 M${tip} ${446+i%4*7} q-4 1 -4 -4 V424 M${tip} 439 q4 0 4 -3V424`,null,'#be2943',i%4===0?1.6:1.1)
    },{breeze:'轻摆',wind:'迎风弯曲'},{frames:24,duration:3200,link:'tree'})
  })
  hero(add,691,695,55,-1,'stand','#b6263e','#976976')
  sandMotes(add,1,65,82,1345,682,'#c546495c',176,.81)
}

// -scene desert-tree

// +scene walking-stone
scenes['walking-stone']=add=>{
  const wine='#620c20',rose='#d92f3c',ink='#91303877'
  add('sky','天光','远景',0,0,1440,900,c=>{
    twFill(c,0,0,1440,900,linear(c,0,0,0,900,['#f9e9dd','#fff4eb','#fff8f4']))
    twCloud(c,180,89,288,340,'#f5b4b72e',44)
    twCloud(c,1022,125,367,360,'#f3c1b523',1)
    glow(c,1256,668,289,442,'#fbd7d66e')
    twCloud(c,7,488,247,401,'#ffdecd39',53)
  })
  add('sun','白日','光影',1150,185,428,428,(c,u,k,p)=>{
    const tt=Math.cos(u*2*Math.PI)*p
    glow(c,1364,399,177+16*tt,177+16*tt,'#fffefade')
    oval(c,1364,399,81,81,'#fffdf8a1')
  },{shine:'光晕呼吸'},{frames:16,duration:4650})
  add('dunes','远丘','地形',0,799,1440,101,c=>{
    const r=rand(79)
    for(let i=0;i<6;i++){
      const y=840+i*12
      let d='M0 902'
      for(let x=0;x<1450;x+=4)d+='L'+x+' '+(y+Math.sin(.014*x+i)*3+Math.cos(.062*x+i)*2+r()*3)
      path(c,d+'V902Z',['#ffc3c5','#fa9099','#ed7980','#ff5866','#dc3c41','#de252f'][i])
    }
    glow(c,999,896,612,96,'#ffbbabc9')
  })
  for(const [i,[x,y,w,h,f]] of [[0,380,49,69,'#fac5c3'],[52,383,22,24,'#d5a6a6']].entries())
    twShard(add,i+1,x,y,w,h,f,5+i*6)
  add('bridge','栈桥','建筑',0,388,427,463,c=>{
    twLine(c,'M0 598H420M0 619H392M0 609L12 598L33 619L57 598L81 619L101 598L125 619L147 598L167 619L192 598L214 619L238 598L260 619L282 598M326 598L347 619L368 598L389 619L412 598',wine,2)
    for(const [x,y,r] of [[39,642,21],[84,663,42],[91,657,34],[216,647,21],[302,663,44],[309,665,37]]){
      twLine(c,'M'+x+' '+y+'a'+r+' '+r+' 0 0 1 '+(2*r)+' 0',wine,1.4)
    }
    for(const [x,y,h] of [[40,559,130],[83,598,143],[127,388,224],[170,598,159],[215,493,280],[259,598,98],[302,598,207],[390,525,327]]){
      twLine(c,'M'+x+' '+y+'v'+h,wine,x===127?1.8:1.45)
      for(let j=y+9;j<y+h;j+=54)oval(c,x,j,2,3,wine)
      if(y!==598)path(c,'M'+(x-4)+' '+(y+22)+'l4 -12l4 12l-4 8Z',wine)
    }
    twLine(c,'M112 546H148M104 465H151M31 567H49M143 513V544M128 450Q111 458 128 491M155 618L215 663H302M169 664L216 620M234 662H258',wine,1.3)
  })
  for(const [i,x,y,r] of [[1,127,618,16],[2,237,663,13]]){
    add('dial-'+i,'吊环 '+i,'建筑',x-51,y-2,102,98,(c,u,k,p)=>{
      const t=2*Math.PI*u
      c.translate(x,y);c.rotate((k==='swing'?.22:.033)*Math.sin(t)*p)
      const yy=(i===1?45:35)+(k==='pull'?7:1)*Math.sin(t)*p
      twLine(c,'M0 0V'+(yy-r),wine,1.2)
      oval(c,0,yy,r,r,null,wine,1.7)
      oval(c,0,yy,i===1?6:11,i===1?6:11,null,wine,1.2)
      if(i===1)oval(c,0,yy,2,2,wine)
      else{
        twLine(c,'M0 '+(yy+13)+'v17',wine,1)
        oval(c,0,yy+35,5,5,null,wine,1.2)
      }
    },{swing:'摇荡',pull:'升降'},{frames:20,duration:2960+i*45})
  }
  const legs=[[596,696,535,890,514],[630,721,576,879,546],[670,749,602,889,603],[678,749,646,880,628],[710,772,694,894,670],[747,778,765,890,794],[794,758,806,890,855],[827,732,836,889,875],[851,708,887,891,947],[887,669,945,889,1017]]
  for(const [i,[x,y,end,foot,m]] of legs.entries()){
    const x0=Math.min(x,end,m)-46,ww=Math.max(x,end,m)-x0+54
    add('leg-'+(i+1),'石足 '+(i+1),'生灵',x0,y-82,ww,999-y,(c,u,k,p)=>{
      const phase=u*2*Math.PI+i*.69
      const a=Math.sin(phase)*p,b=Math.cos(phase)*p
      const color=linear(c,x,y,end,foot,[i<5?'#85111b':'#dd071f',i<5?'#b22b28':'#f53645',i<5?'#8b1d21':'#dd4352'])
      const l=end+(k==='walk'?14:3)*a,y2=foot-(k==='walk'?12:3)*Math.max(0,b)
      const knee=m+(k==='walk'?10:3)*b
      const r=rand(88+i)
      for(let j=0;j<6;j++){
        const offset=r()*6-3
        c.globalAlpha=j===0?.83:.25
        const d='M'+(x+offset)+' '+y+'Q'+(knee+offset)+' '+(y+59)+' '+(l+offset*.35)+' '+y2+' Q'+(knee+(i<5?-13:13)+offset)+' '+(y+62)+' '+(x+(i<5?-11:11)+offset)+' '+(y-9)+'Z'
        path(c,d,color,color,j===0?1.4:.54)
      }
    },{walk:'迈步',idle:'屈伸'},{frames:24,duration:2160})
  }
  add('palace','行宫','建筑',439,28,560,771,c=>{
    const outline='M712 38Q520 133 471 250Q430 431 467 562L482 585L477 602Q506 667 615 722L676 770L734 793Q789 769 888 681Q980 616 981 556Q1001 421 972 269Q934 131 712 38Z'
    path(c,outline,linear(c,668,38,763,792,['#610316','#400013','#8a071e','#bb2633','#d31b3a']))
    c.clip(new Path2D(outline))
    const fill=linear(c,473,172,929,574,['#b31326','#7f0616','#530414','#83141e'])
    path(c,'M444 271L714 38L658 174L599 301V371L540 447L439 449Z',fill)
    path(c,'M475 245L710 37L612 252L592 295V367H473Z','#ea1d2f49')
    path(c,'M596 301L742 110L712 38L461 246L490 301Z','#ef273028')
    path(c,'M580 374L970 54L1021 290L879 264L745 442Z','#29091655')
    for(const [x,y,w,h] of [[672,103,94,202],[763,59,101,148],[693,245,87,195],[845,345,105,174],[766,184,79,250]]){
      const f=linear(c,x,y,x+w,y+h,['#9c1221','#760b1c','#640818'])
      twFill(c,x+1,y+24,w-2,h-24,'#2d000ad4')
      twArch(c,x,y,w,125,w*.41,f,'#51021487')
      for(const a of [x-7,x+w-10])twColumn(c,a,y+120,17,h-120,f,'#360917ad')
    }
    path(c,'M760 305L760 90H876L864 141H818Z M852 297L869 146H983L981 188Z M593 306L666 210V366L590 381Z','#36001280')
    path(c,'M440 475L595 372L689 366L766 443L934 443V561L789 632L603 706L457 621Z',linear(c,500,315,857,657,['#921020','#b4111a','#991813','#7b0b11']))
    twCloud(c,881,472,104,70,'#d73e1336',16)
    for(const [x,y,w,h] of [[812,452,38,98],[861,474,35,61],[641,546,37,109],[691,543,79,114],[768,544,41,67]]){twFill(c,x+4,y+15,w-8,h-18,'#4b02088f');twTier(c,x,y,w,h,1,'#ad131c','#730e1862',.79)}
    twCracks(c,439,38,554,752,85,713)
    path(c,'M463 602V562H501L494 570L517 558L606 601H636L686 642L741 653L801 603L785 706L712 794Z','#ce2a397d')
    twFill(c,472,561,169,40,'#6a0517')
    twTier(c,479,541,163,61,7,'#ab1a20','#78101a91')
    const hill='M654 782Q684 705 734 688Q740 665 783 651Q825 632 819 594Q847 555 914 528Q967 486 989 501L989 615L748 815Z'
    path(c,hill,linear(c,941,492,731,777,['#cd0c48','#de103c','#df243c']),'#ff9a9c7a',1)
    twCloud(c,918,630,114,104,'#ff005339',29)
    glow(c,460,562,234,278,'#ff44468f')
    glow(c,875,461,235,163,'#dd390632')
    twLine(c,'M462 301H594M462 306H593M461 319H594M593 370H678M663 213L677 142M681 145Q704 121 739 151M711 38L732 130','#4203138d',3)
  })
  for(const [i,x,y] of [[1,714,0],[2,865,115]]){
    add('finial-'+i,'风标 '+i,'建筑',x-17,y,35,66,c=>{
      twLine(c,'M'+x+' '+y+'v52m-12 -46h24',wine,2)
      path(c,'M'+x+' '+y+'l-5 12l5 10l5 -10Z',wine)
    })
  }
  add('slope','斜坡','地形',0,645,740,255,c=>{
    const d='M-10 654L36 670L244 767L394 841L413 849L431 837L447 841L460 853Q510 845 590 878L706 904H-5Z'
    path(c,d,linear(c,190,686,201,901,['#830119','#a30625','#c5142c','#eb2639']))
    c.clip(new Path2D(d))
    twCracks(c,0,661,651,245,122,77)
    for(let i=0;i<9;i++){
      const x=-22+i*49
      oval(c,x+24,892,25,68,'#64051993')
      twArch(c,x,786,51,84,21,'#b40d29',ink)
      twColumn(c,x-4,848,8,66,'#b61327',ink)
    }
    glow(c,300,884,172,141,'#ff526471')
  })
  add('orb','光环','光影',214,793,137,107,(c,u,k,p)=>{
    const t=p*Math.sin(2*Math.PI*u)
    glow(c,281,861,39+7*t,39+7*t,'#fff0dca3')
    oval(c,281,861,3.1,3.1,'#fff3da')
  },{shine:'光晕呼吸'},{frames:16,duration:2310})
  for(const [i,x,y] of [[1,1114,779],[2,885,833],[3,1158,842],[4,1332,882]]){
    add('spike-'+i,'石笋 '+i,'地形',x-33,y-29,74,932-y,c=>{
      path(c,'M'+(x-23)+' 903L'+(x-4)+' '+y+'l7 2L'+(x+34)+' 906Z',linear(c,x,y,x,900,['#ea1730','#f46964','#f9736b9e']))
      if(i===1)path(c,'M1107 774L1111 754L1117 770ZM1118 767L1120 774L1123 770Z',rose)
    })
  }
}

// -scene walking-stone
return {names,featured,keys:Object.keys(scenes),create(key){if(!Object.hasOwn(scenes,key))throw Error('Unknown scene');return createStage(key)}}
})()
