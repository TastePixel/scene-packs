// Track metadata contains drawing bounds only. No per-object canvas is allocated.
function createStage(sceneKey){
  const paint=worlds[sceneKey]
  const [width,height]=paint.scene.size
  const categories=[...new Set(paint.items.map(({obj})=>info[obj.type].category))]
  const layers=paint.items.map(({obj,opts,def})=>{
    const {bounds:[l,t,r,b],actions}=def
    const s=obj.scale??1
    const x=Math.floor(obj.x+(obj.flipX?-r:l)*s),y=Math.floor(obj.y+t*s)
    const clips=Object.fromEntries(actions.filter(k=>k!=='still').map(k=>[k,verbs[k]]))
    const active=obj.action??actions[0]??'still'
    const link=sceneKey==='workshop'&&active==='spin'?'spin-'+obj.seed:links[sceneKey]?.[obj.id]
    return {id:obj.id,name:info[obj.type].label,type:categories.indexOf(info[obj.type].category),link,
      tile:{width:Math.ceil((r-l)*s)+2,height:Math.ceil((b-t)*s)+2},origin:{x,y},
      motion:{clips,active,n:24,ms:11000,pad:0},draw:def.draw,options:{...opts,x:obj.x-x,y:obj.y-y}}
  })
  const revision='tp-pentiment-2.0.0-'+sceneKey
const fixed='still'
const choices=['day','dusk','rain']
const copy=o=>JSON.parse(JSON.stringify(o))
const ids=new Map()
const fields=['ms','pose','power','dx','dy','angle','opacity']
const ranges={ms:[40,5000],power:[0,2],dx:[-1000,1000],dy:[-1000,1000],angle:[-180,180],opacity:[0,100]}
const settings={x:[-8192,8192],y:[-4608,4608],scale:[.25,3],rate:[.25,3],phase:[0,60000],rotation:[-180,180]}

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
function drawPose(ctx,t,f){
  const active=t.cfg.active
  const a=t.options
  const time=(a.offset??0)+(.65+(active==='still'?0:11*f.pose/t.motion.n*f.power))*(a.speed??1)
  t.draw(ctx,{...a,action:active==='still'?t.motion.active:active,time})
}
function glow(ctx,x,y,w,h,color){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(1,'#fe926200')
  ctx.fillStyle=g
  ctx.fillRect(-1,-1,2,2)
  ctx.restore()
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
  const k=ctx.canvas.width/width
  ctx.save()
  ctx.scale(k,k)
  ctx.clearRect(0,0,width,height)
  for(const t of layers){
    t.inverse=null
    if(solo?solo!==t.id:!t.cfg.visible)continue
    const state=stateAt(t,ms)
    let f=pose||state.frame
    // Untouched clips play continuously. A user-defined track holds its selected poses.
    if(!pose&&t.cfg.active!==fixed&&!t.cfg.tracks[t.cfg.active]&&t.cfg.loop){
      f={...f,pose:f.pose+(state.local-state.start)/f.ms}
    }
    ctx.save()
    ctx.translate(t.cfg.x,t.cfg.y)
    transform(ctx,t,f)
    t.inverse=ctx.getTransform().inverse().scale(k)
    t.last=f
    drawPose(ctx,t,f)
    ctx.restore()
  }
  if(!plain&&!solo)season(ctx,ms)
  ctx.restore()
}
let sample
function hit(x,y){
  if(!sample){
    const probe=document.createElement('canvas')
    probe.width=probe.height=1
    sample=probe.getContext('2d',{willReadFrequently:true})
  }
  for(let j=layers.length-1;j>=0;j--){
    const t=layers[j],m=t.inverse
    if(!m||!t.last.opacity)continue
    const u=Math.floor(m.a*x+m.c*y+m.e),v=Math.floor(m.b*x+m.d*y+m.f)
    if(u<0||v<0||u>=t.tile.width||v>=t.tile.height)continue
    sample.clearRect(0,0,1,1)
    sample.save();sample.translate(-u,-v);drawPose(sample,t,t.last);sample.restore()
    if(sample.getImageData(0,0,1,1).data[3]>60)return t
  }
}
return {key:sceneKey,group,sync,width,height,layers,ids,categories,frames,span,stateAt,duration,draw,hit,renderFrame,padding,save,load,resetItem,
  get weather(){return weather},set weather(v){check(choices.includes(v));weather=v}}
}
