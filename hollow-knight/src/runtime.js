// 各场景共用播放时钟和项目格式，使用画布自身的像素坐标。
function createStage(sceneKey){
  const {width,height,layers,categories}=build(sceneKey)
  const revision='tp-hollow-knight-1.1.0-'+sceneKey
const fixed='still'
const choices=['day','dusk','rain']
const copy=o=>JSON.parse(JSON.stringify(o))
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const ids=new Map()
const fields=['ms','pose','power','dx','dy','angle','opacity']
const ranges={ms:[40,5000],power:[0,2],dx:[-1000,1000],dy:[-1000,1000],angle:[-180,180],opacity:[0,100]}
const settings={x:[-2800,2800],y:[-1500,1500],scale:[.25,3],direction:[0,7],rate:[.25,3],travel:[0,600],phase:[0,60000],rotation:[-180,180]}

function frameDefaults(item,key){
  const {motion,id}=item
  const n=key===fixed?1:motion.n
  return Array.from({length:n},(_,pose)=>({ms:key===fixed?1000:Math.round((pose+1)*motion.ms/n)-Math.round(pose*motion.ms/n),pose,power:1,dx:0,dy:0,angle:0,opacity:100}))
}
function defaults(t){
  const {id,motion}=t
  const active=motion.active??fixed
  if(!Object.hasOwn(t.names,active))throw Error(id+' 缺少默认动作 '+active)

  return {x:t.origin.x,y:t.origin.y,visible:true,flip:false,scale:1,rotation:0,rate:1,
    loop:true,travel:id==='hero'?60:0,direction:0,active,phase:0,tracks:{}}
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
function drawPose(ctx,t,f,direction=t.cfg.direction) {
  const key=t.cfg.active
  if(key===fixed||f.power===0||f.pose===0&&key===t.motion.active)ctx.drawImage(t.tile,0,0)
  else t.motion.paint(ctx,key,f.pose,{power:f.power,direction})
}
function getSprite(t,f,direction){
  const c=t.cfg
  if(c.active===fixed)return {tile:t.tile,pad:0}
  const tag=[c.active,direction,f.pose,f.power].join(':')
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
    drawPose(ctx,t,f,direction)
    ctx.restore()
    t.stamp=tag
  }
  return t.cache
}
function transform(ctx,t,f,time=0,route=true) {
  const c=t.cfg
  let x=f.dx,y=f.dy,mirror=c.flip,direction=c.direction
  if(route&&c.active==='walk'&&c.travel){
    const cycle=time/(span(t)*6)
    const q=(cycle+.25)%1,sign=c.flip?-1:1
    const dist=Math.round((1-4*Math.min(q,1-q))*c.travel)
    if(t.id==='hero'){
      const d=c.direction*Math.PI/4
      x+=Math.round(dist*Math.cos(d))*sign;y+=Math.round(dist*Math.sin(d))
      if((Math.cos(d)<0)!==(q>=.5))mirror=!mirror
    }else{
      x+=dist*sign
      if(q>=.5)mirror=!mirror
    }
  }
  ctx.translate(x,y)
  ctx.globalAlpha*=f.opacity/100
  const cx=Math.floor(t.tile.width/2),cy=Math.floor(t.tile.height/2)
  ctx.translate(cx,cy);ctx.rotate((f.angle+c.rotation)*Math.PI/180)
  ctx.scale(c.scale*(mirror?-1:1),c.scale);ctx.translate(-cx,-cy)
  return direction
}
function renderFrame(ctx,t,f,time=0,route=false){
  ctx.save();ctx.imageSmoothingEnabled=true
  const direction=transform(ctx,t,f,time,route)
  drawPose(ctx,t,f,direction)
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
  } else glow(ctx,960,820,1020,410,'#fe926235')
}
function group(t){
  return !t.link?[]:layers.filter(l=>l.link===t.link)
}
// Keep unique details on their own tracks. Map shared clips only when the partner has them.
function sync(t,k,now=0){
  for (const part of group(t)){
    const c=part.cfg
    if(Object.hasOwn(part.names,k))c.active=k
    else if(t.link==='knight'&&part.id!=='hero')c.active='still'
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
    if(!solo && t.link==='knight' && t.id!=='hero' && t.cfg.active==='still' && ids.get('hero').cfg.active!=='still' && ids.get('hero').cfg.active!==t.motion.active)continue
    const current=stateAt(t,ms),f=pose||current.frame
    ctx.save()
    ctx.translate(t.cfg.x,t.cfg.y)
    const direction=transform(ctx,t,f,current.time,!solo)
    const sprite=getSprite(t,f,direction)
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
