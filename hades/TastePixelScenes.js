// Hades © Supergiant Games. TastePixel 根据用户提供的六幅画面绘制，动作由静帧推演。
globalThis.TastePixelScenes = (() => {
'use strict'
const scenes = Object.create(null)
const names = {megaera:'墨纪拉之战','house-dialogue':'冥王圣殿',asphodel:'水仙花平原',champions:'双雄竞技场',elysium:'至福乐土',athena:'雅典娜的祝福'}
const featured = {
  megaera:['hero','blade','slash'],
  'house-dialogue':['cerberus'],
  asphodel:['hero','blast','sparks','smoke'],
  champions:['bow','hero','tracer','impact','damage'],
  elysium:['shade','drops'],
  athena:['owl']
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
  if(['megaera','asphodel','champions'].includes(sceneKey)) hud(sceneKey,add)
  return {width:1920,height:1080,layers,categories}
}

// 各场景共用播放时钟和项目格式，使用画布自身的像素坐标。
function createStage(sceneKey){
  const {width,height,layers,categories}=build(sceneKey)
  const revision='tp-hades-1.0.0-'+sceneKey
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

// The three fights share a frame design. Badges and meters stay separately selectable.
function hud(key,add){
  const arena=key==='champions',lava=key==='asphodel'
  const ink='#08060d',gold='#e8c778',bright='#fff6b6'
  function layer(id,name,x,y,w,h,paint,clips){
    add('hud-'+id,name,'战斗界面',x,y,w,h,paint,clips)
  }
  function words(c,text,x,y,size,align='left',color='white'){
    c.save();c.translate(x,y);c.transform(1,0,-.065,1,0,0)
    c.textAlign=align;c.font='1000 '+size+'px Arial, sans-serif';c.strokeStyle=ink;c.lineWidth=3
    c.strokeText(text,0,0);c.fillStyle=color;c.fillText(text,0,0)
    c.lineWidth=.7;c.strokeStyle=color;c.strokeText(text,0,0);c.restore()
  }
  function cut(c,s,col,line=ink,w=1.5){path(c,s,col,line,w)}
  const gem=(c,x,y,r,color,edge)=>cut(c,'M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z',color,edge,1.6)
  function wreath(c,x,y,size,tint){
    c.save();c.translate(x,y);c.scale(size,size)
    for(let i of [-1,1]){
      c.save();c.scale(i,1)
      cut(c,'M0 0Q11 -1 17 -14Q14 -4 1 2Z',tint)
      for(let j=0;j<4;j++){c.save();c.translate(3+j*3,-j*j*.67);c.rotate(-j*.3);cut(c,'M0 0Q-3 -4 1 -6Q3 -1 0 0M0 1Q4 0 6 2Q2 4 0 1',tint,ink,.6);c.restore()}
      c.restore()
    }c.restore()
  }
  function frame(c,w,h){
    const g=linear(c,0,0,w,0,['#48362c','#a27c39','#514331','#887848','#44322c'])
    for(const [i,col] of [ink,g,ink,'#8a7862','#030205'].entries()){
      c.fillStyle=col;const pad=[-4,-1,1,3,4][i];c.fillRect(pad,pad,w-pad*2,h-pad*2)
    }
    for(const x of [0,w])for(const y of [0,h]){
      c.save();c.translate(x,y);c.scale(x?-1:1,y?-1:1)
      cut(c,'M-3 -3Q1 -5 4 -1L8 2L3 3L1 9L-3 4Z','#827156')
      cut(c,'M-1 -1L4 2L2 4Z',bright,null)
      c.restore()
    }
  }
  const letters={
    A:'M1 19L7 1L13 19M4 13H10',B:'M1 19V1Q20 2 3 10Q21 15 1 19',C:'M12 2L1 10L12 19',
    E:'M12 1L2 10L12 19M2 10L11 9',F:'M2 19V2L13 1M2 10L10 9',
    G:'M12 1L1 10L8 19L13 10H8',H:'M2 1V19M12 1V19M1 11L12 9',I:'M3 1V19',
    M:'M1 19L3 2L9 14L15 1L17 19',N:'M2 19V1L12 18V1',O:'M7 1L1 11L7 19L13 9Z',
    R:'M2 19V1L12 6L3 11L13 19',S:'M12 1L2 8L11 12L2 19',
    T:'M1 2L13 1M7 2V19',U:'M2 1V15L7 19L12 14V1',Y:'M1 1L7 11L12 1M7 11V19',',':'M2 17L0 21'
  }
  function nameplate(id,title,cx,w,amount,ghost=false){
    layer(id,title+' · 首领条',cx-w/2-42,20,w+84,70,(c,u,a,p)=>{
      c.save();c.translate(cx,29)
      const glyphs=Array.from(title), step=l=>l===' '?11:l===','?6:l==='I'?7:l==='M'?21:16
      c.save();c.translate(-glyphs.reduce((s,l)=>s+step(l),0)/2,0)
      for(const letter of glyphs){
        if(letters[letter]){path(c,letters[letter],null,ink,6);path(c,letters[letter],null,'white',2.9)}
        c.translate(step(letter),0)
      }c.restore()
      c.globalAlpha=ghost?.27:.89;c.translate(-w/2,33)
      frame(c,w,15)
      for(const j of [1,-1]){
        c.save();c.translate(j>0?0:w,0);c.scale(j,1)
        cut(c,'M0 1L-36 -5C-43 12 -22 17 -4 15L4 17L4 1Z','#7c7343',ink,2)
        for(let r=0;r<9;r++)cut(c,'M-5 5L'+(-34+2*r)+' '+(-2+2*r),null,ink,.9)
        cut(c,'M-6 0V15H-3V0Z',gold)
        c.restore()
      }
      c.fillStyle='#270e0e';c.fillRect(6,5,w-12,6)
      const fill=(w-12)*(amount-.02*p*(1-Math.cos(u*Math.PI*2)))
      c.fillStyle=linear(c,0,4,0,12,['#ff7368','#c11113','#970c0e']);c.fillRect(6,5,fill,6)
      c.fillStyle='#fff6cf';c.fillRect(6+fill,5,2,6)
      c.restore()
    },{hurt:'生命条回落'})
  }
  if(arena){nameplate('theseus','THESEUS',720,335,.87,true);nameplate('minotaur','THE MINOTAUR',1199,335,.81)}
  else if(!lava)nameplate('megaera','MEGAERA, THE FURY',960,684,.921)
  const boons=arena?['spin','fang','shot','gust','bolt']:lava?['frost','fang','rush','lance','bolt']:['sword','fang','rush','boot','curse']
  const hues={spin:'#8dff32',fang:arena?'#0bbfff':'#ff0035',shot:'#fcee73',gust:'#83ff35',bolt:'#483b4a',frost:'#2666ff',rush:'#8edf28',lance:'#ff89fc',sword:'#554244',boot:'#423642',curse:'#284aff'}
  const labels={spin:'旋风',fang:'獠牙',shot:'箭矢',gust:'疾风',bolt:'雷击',frost:'冰霜',rush:'俯冲',lance:'闪光',sword:'双剑',boot:'疾行',curse:'咒印'}
  layer('loom','祝福栏 · 金属背板',12,230,80,603,c=>{
    cut(c,'M19 273L51 237L82 273V'+(lava||arena?796:710)+'l-31 32 -32 -32Z',linear(c,18,0,82,0,['#120e14','#423621','#120e14']),'#322918',3)
    cut(c,'M24 271L51 247L78 271V'+(lava||arena?790:706)+'l-27 25 -27 -25Z','#100c10','#675735')
  })
  boons.forEach((k,i)=>{
    const x=50,y=300+i*94,hue=hues[k],on=!['sword','boot','bolt'].includes(k)
    layer('boon-'+i,'祝福 · '+labels[k],-3,y-54,107,108,(c,u,a,p)=>{
      c.translate(x,y);gem(c,0,0,49,'#131012','#594226');gem(c,0,0,45,on?gold:'#312522');gem(c,0,0,41,ink);gem(c,0,0,37,on?linear(c,-16,-23,18,20,[hue,'#0a0816',hue]):'#0d0a0c',ink)
      if(on){
        for(let j=0;j<4;j++){gem(c,0,43,3,'#fff3b6');c.rotate(Math.PI/2)}
        glow(c,0,0,33,33,hue+'af')
        c.save();c.globalAlpha=Math.min(1,.2+.16*p*Math.sin(u*Math.PI*2));glow(c,2,0,35,35,'#fff');c.restore()
      }
      if(k==='sword')for(const sign of [1,-1]){
        c.save();c.scale(sign,1);cut(c,'M-16 -16L-8 -14L9 4L14 2L16 6L13 9L18 14L14 18L9 13L6 16L2 14L4 9L-14 -8Z',hue);c.restore()
      }
      if(k==='boot'){cut(c,'M-18 12L3 -8L7 0L1 4L7 9L4 14L-2 8L-14 15ZM4 -12L10 -13L12 -8L7 -6Z',hue);path(c,'M-17 -9H-3M-15 -4H-7M-19 2H-12',null,hue,2)}
      if(k==='bolt')cut(c,'M-15 15L5 -20L2 2L14 -7L7 15H-4L3 5Z',hue)
      if(k==='fang'||k==='curse'){
        for(const sign of [1,-1]){c.save();c.scale(sign,1)
          cut(c,'M0 31L12 16L12 9L29 -2L17 -4L5 2L0 0',hue)
          cut(c,'M0 -25L10 -19L14 -9L9 -14L7 -6L4 -16L2 -8L0 -14',k==='curse'?'#60cfff':'#ffe6f8')
          cut(c,'M0 0L6 -4L4 3L0 6',bright,null);c.restore()}
        glow(c,0,-1,18,17,'#fff9ffbd')
      }
      if(k==='shot'||k==='rush'){
        cut(c,'M-28 -2L-12 -11L18 -8L29 -1L17 7L-6 12Z','#24212a')
        cut(c,'M-16 1L0 -6L18 -3L3 -2L16 2L2 3Z','#fffb99',null);gem(c,17,0,4,'#fff','white')
        path(c,'M-14 -8L-3 -17L1 -16M-18 9L-1 18L6 15',null,hue,3)
      }
      if(k==='frost'||k==='spin'||k==='gust'||k==='lance'){
        c.rotate(-.2);for(let j=0;j<3;j++){
          cut(c,'M-21 -14Q0 -23 23 3Q12 17 -12 22Q21 6 -21 -14',j%2?hue:'white',ink,1)
          c.scale(.76,.76);c.rotate(.54)
        }gem(c,-8,-1,9,'#fff',ink)
      }
    },on?{pulse:'神力闪动'}:{})
  })
  if(arena||lava)layer('level','祝福 · 等级',20,406+(arena?94:0),60,42,c=>{
    c.translate(50,427+(arena?94:0));c.fillStyle=ink;c.fillRect(-23,-16,46,28);words(c,'Lv.2',0,5,19,'center')
  })
  const plusY=arena?535:346
  layer('plus','额外增益',79,plusY-42,81,84,c=>{
    gem(c,119,plusY,37,'#0a0912c9','#4c4643')
    words(c,arena?'+14':'+2',119,plusY+10,26,'center')
  })
  if(arena){
    layer('heat','热度刻度',30,9,85,74,c=>{
      cut(c,'M36 55L34 32L45 36L43 18L53 25L63 11L73 50L60 69L46 68Z','#ff9034','#ffe176',3)
      cut(c,'M39 45L57 32L69 46L56 67L43 57Z','#fff7c2')
      cut(c,'M42 48L62 45L52 55L45 55Z','#ba2822')
      words(c,'4',88,64,24)
    })
    for(const [i,x] of [1,14].entries())layer('extra-'+i,'武器强化 '+x,84,313+i*96,82,79,c=>{
      c.translate(124,347+96*i);gem(c,0,0,37,ink)
      cut(c,i?'M-20 -23L16 22L-8 -20Z':'M-19 -2Q-17 -35 16 -14Q27 -1 -1 15L1 2L-16 11Z','#ed9f37',gold,3)
      c.fillStyle=ink;c.fillRect(-27,19,44,22);words(c,String(x),-14,38,17,'center')
      oval(c,11,29,9,9,'#ffd518',ink);words(c,'↻',10,35,13,'center','#ffde47')
    })
  }
  if(arena||lava)layer('token','纪念物',3,716,93,119,c=>{
    gem(c,50,782,43,ink,gold);c.translate(50,770)
    cut(c,'M-17 0Q-14 -28 10 -20L18 4L9 17L-14 13Z',lava?'#d5b6ff':'#6751a1',ink)
    cut(c,'M-17 1Q0 -16 15 3L7 10L-14 4Z','#151333')
    words(c,arena?'★★':'★',0,37,14,'center','#ffe96e')
  })
  const hp=lava?71:arena?175:66,max=lava?125:arena?252:75
  layer('life','生命值',24,988,462,55,c=>{
    c.translate(51,1004);frame(c,317,30)
    c.fillStyle='#191516';c.fillRect(8,8,301,13);c.fillStyle='#892324';c.fillRect(8,8,301*hp/max,13)
    c.fillStyle='#ff001c';c.fillRect(8+301*hp/max,8,3,13)
    wreath(c,-6,13,.74,'#92111a')
    words(c,hp+' / '+max,332,22,24)
  })
  for(let i=0;i<(arena?3:lava?2:1);i++)layer('return-'+i,'死里逃生 '+(i+1),86+32*i,954,32,47,c=>{
    c.translate(101+32*i,980);oval(c,0,0,12,12,ink,gold,2)
    cut(c,'M-8 0L-3 -7L7 -6L8 3L2 8L-5 5Z','#f7b987');cut(c,'M-9 -4L-3 -10L6 -8L9 -1L2 -4L-2 -1Z','#c3201d')
    path(c,'M-5 1L-2 2M1 1L5 0M-2 5H2',null,ink,1.4)
  })
  layer('cast','血石数量',502,976,128,77,c=>{
    c.translate(532,1015);c.scale(.71,1);gem(c,0,0,22,ink,gold);gem(c,0,0,17,'#ad0403');glow(c,0,3,12,11,'#fffca5');c.scale(1/.71,1)
    words(c,lava||arena?'3 / 3':'1 / 1',24,10,24)
  })
  if(!arena&&!lava)layer('call','神力能量槽',22,1007,362,73,(c,u,a,p)=>{
    c.translate(51,1047);frame(c,317,25)
    for(let j=0;j<4;j++){c.fillStyle='#292626';c.fillRect(8+j*76,8,70,10)}
    c.fillStyle='#fce52b';c.fillRect(9,9,114,8)
    glow(c,40,13,60,9,'#ffaf05')
    for(let j=0;j<34;j++){
      const f=(u*3+j*.29)%1;c.globalAlpha=1-f;glow(c,15+j*2.13+11*f,12-21*f*p,7,6,'#ff6921')
    }
  },{flare:'能量溢出'})
  for(let j=0;j<2;j++)layer('currency-'+j,j?'金币':'仙酒',1780,977+50*j,140,52,c=>{
    c.translate(1891,1003+j*50)
    words(c,String(j?(lava?481:arena?1130:349):(lava?1:arena?11:3)),-30,9,27,'right')
    oval(c,0,0,13,13,j?'#ffda36':'#a4bdd4',ink,2)
    if(j)cut(c,'M-4 -11L0 0L4 -11L6 0L0 8L-6 0Z','#822017')
    else{cut(c,'M-11 -1Q0 -5 10 -3Q10 11 0 11Q-9 11 -11 -1Z','#f6a61b');oval(c,0,-14,7,4,'#5f1e8a',ink)}
  })
}

// Joint coordinates are shared by the character, blade and afterimage tracks.
const underworldBattle=(()=>{
  const ink='#180d13',tau=2*Math.PI, wave=t=>Math.sin(t*tau)
  function hinge(c,x,y,a){c.translate(x,y);c.rotate(a);c.translate(-x,-y)}
  function poly(c,points,f,s=ink,w=1){
    c.beginPath()
    for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
    c.closePath()
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
  }
  function cut(c,pathData,fill,stroke=ink,w=1.5){path(c,pathData,fill,stroke,w)}
  function bone(c,x,y,u,v,b,e,fill,light){
    c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
    const d=Math.hypot(v-y,u-x)
    poly(c,[-2,-b*.55,4,-b,d*.7,-e*.8,d,-e,d+1,e*.5,d-3,e,d*.5,b*.8,2,b,-2,b*.5],fill,ink,.9)
    poly(c,[0,-b*.37,5,-b*.9,d-1,-e*.5,d-5,e*.15,d*.35,0],light,null)
    c.restore()
  }
  function heroPose(t,k,p) {
    const a=wave(t)*p,b=(1-Math.cos(t*tau))*p*.5,step=Math.min(1.5,b)
    if(k==='brace'||k==='dash'){
      const d=k==='dash',dx=d?step*30:-step*5,dy=d?-8*step:-step*10
      return {x:988+dx,y:484+dy*.45,head:1025+dx-(d?0:8)*step,top:466+dy,lx:1005+dx,ly:465+dy,
        k1:975+dx-7*a,h1:489+dy*1.1,k2:1019+dx-6*a,h2:498+dy,
        ankle1:961+dx-12*a,foot1:505+dy-(d?13:3)*a,ankle2:1013+dx+12*a,foot2:523+dy-(d?10:0)*step,
        ex:1021+dx-4*a,ey:483+dy,hand:1030+dx+(d?13:-10)*step,wrist:471+dy-7*step,angle:0,a,b}
    }
    const thrust=k==='thrust',x=1002+(thrust?17:-4)*step,y=509-6*step
    const ex=1020+(thrust?23:-9)*step,ey=503+(thrust?-4:-12)*step
    return {x,y,head:1015+(thrust?17:-11)*step,top:476-5*step,lx:1009+(thrust?22:-10)*step,ly:490-5*step,
      k1:987+3*a,h1:513-7*step,k2:1029-4*a,h2:523-3*step,ankle1:962,foot1:524-3*a,ankle2:1018+4*a,foot2:550,
      ex,ey,hand:ex+34+(thrust?5:-12)*step,wrist:ey+19+(thrust?-24:-39)*step,
      angle:.77+(thrust?-.91:-1.82)*step+.16*a,a,b}
  }
  function zagreus(c,t,k,p){
    const {x,y,head,top,lx,ly,k1,h1,k2,h2,ankle1,foot1,ankle2,foot2,ex,ey,hand,wrist,a,b}=heroPose(t,k,p)
    const dash=k==='dash'||k==='brace'
    const P=(s,f,w=.85)=>cut(c,s,f,ink,w)
    const white='#ffedd1',flesh='#cd8a63',red='#bf1618'
    for(const [kx,ky,ax,ay,side] of [[k1,h1,ankle1,foot1,-1],[k2,h2,ankle2,foot2,1]]){
      bone(c,x,y,kx,ky,7,5,'#831013',red)
      bone(c,kx,ky,ax,ay,5.5,2.8,'#514d58','#c3b9a3')
      c.save();c.translate(ax,ay);c.rotate(side<0?1.25:.3)
      P('M-4 -3L4 -2L6 1L15 4L4 6L-3 4Z','#be2820')
      path(c,'M-4 4L-2 1L10 3L7 5L16 3L11 7L-2 6Z','#ffbd2d')
      path(c,'M0 4L13 4L9 6L6 4L-4 5','#fff68a');c.restore()
    }
    c.save();c.translate(x,y)
    P('M-14 -9L-3 -14L13 -6L17 8L4 4L-1 7L-17 5L-27 11L-24 -3Z','#362124')
    path(c,'M-23 10L-18 3L3 3L17 8L12 5L-4 0L-23 2','#a79661')
    P('M-12 -12Q-25 -16 -30 -10L-45 -18L-33 -8L-36 -4L-27 -6L-31 3Q-24 -4 -17 0L-8 0Z',red)
    c.restore()
    bone(c,lx+15,ly-4,ex+16,ey-6,6,4,flesh,white)
    bone(c,ex+16,ey-6,hand+4,wrist-4,5,3,'#9a1515','#ffe3c1')
    bone(c,x,y,lx,ly,10,13,'#281f21','#695041')
    bone(c,x+2,y-3,lx+9,ly,2,4,'#ad886a','#ffe8ba')
    c.save();c.translate(lx,ly)
    P('M-12 0Q-9 -15 1 -15L17 -12L19 -5L7 2L5 12L-7 11Z',flesh)
    path(c,'M-11 1Q-8 -13 0 -12L13 -8L10 -1L3 2L2 8L-6 7Z',white)
    P('M-5 -9L12 4L8 12L-8 -3Z','#3a2424')
    c.save();c.translate(dash?-5:20,-8)
    P('M-9 0Q-10 -10 0 -8Q9 -8 7 2L6 7L4 5L1 9L-2 6L-6 8Z','#d2b294')
    path(c,'M-8 -3Q0 -11 6 -3L4 3L0 5L-2 3L-6 5Z','#fff6dc')
    P('M-6 -2L-2 0L-4 3L-6 1ZM1 -1L5 -3L4 1L2 1Z','#24191e')
    c.restore();c.restore()
    c.save();c.translate(head,top);c.rotate((dash?.5:.18)+a*.1)
    P('M-8 -3L4 -6L9 0L9 7L12 9L8 10L6 14L-1 15L-8 9Z',flesh)
    path(c,'M-2 0L8 0L6 5L9 9L5 10L3 13L-1 12Z',white)
    P('M-12 6L-11 1L-16 0L-11 -4L-15 -7L-8 -8L-5 -14L-2 -9L6 -15L4 -9L13 -11L10 -5L15 -4L10 0L8 5L5 1L-3 5L-4 2L-8 9Z','#120d16')
    path(c,'M-11 -7L-5 -4L-4 -10L1 -7L8 -12L6 -6L12 -7L6 -2L-2 0L-6 -3Z','#9d0014')
    path(c,'M0 -6L5 -9L5 -7L8 -7L2 -3Z','#ea2017')
    path(c,'M1 6L7 4L6 7ZM4 11L8 10',ink,ink,.7)
    c.restore()
    bone(c,lx-3,ly,ex,ey,7.6,5,flesh,white)
    bone(c,ex-2,ey-1,hand,wrist,5.9,3.5,'#d38469',white)
    for(const d of [0,.45,.81]){
      const m=(u,f)=>u+(f-u)*d
      bone(c,m(ex,hand)-1,m(ey,wrist)-.5,m(ex,hand)+(hand-ex)*.14,m(ey,wrist)+(wrist-ey)*.14,5,4.8,red,'#ed371b')
    }
    oval(c,hand,wrist,6,5,white,ink,1)
    path(c,'M'+hand+' '+wrist+'l3 -3m-1 5l3 -3',null,flesh,1)
  }
  function blade(c,t,k,p){
    const {hand,wrist,angle}=heroPose(t,k,p)
    c.translate(hand,wrist);c.rotate(angle)
    cut(c,'M-12 -2L20 -4L20 3L-9 2Z','#54080b',ink,1)
    cut(c,'M16 -5L76 -5L98 0L76 6L15 4Z',linear(c,18,0,99,0,['#21060a','#f02115','#ff9929']),'#ffdad1',1.5)
    path(c,'M17 3L50 0L95 1L74 5Z','#fff185a8')
    cut(c,'M10 -8L17 -7L29 0L16 7L11 8L15 0Z','#782215',ink,1)
    path(c,'M24 -4L45 -4L54 0L39 1Z','#fffbf3')
  }
  return {hinge,poly,cut,wave,tau,zagreus,blade}
})()

// Two conversations. Letter contours, metalwork, paper and copy remain separate from the portraits.
const hadesDialogue=(()=>{
  const ink='#08050a'
  const sin=u=>Math.sin(u*Math.PI*2)
  const bell=u=>(1-Math.cos(2*Math.PI*u))/2
  const turn=(c,x,y,a)=>{c.translate(x,y);c.rotate(a);c.translate(-x,-y)}
  function pen(c){
    const p=(s,f,k=ink,w=1.6)=>path(c,s,f,k,w)
    return [p,(s,f)=>path(c,s,f), (s,k=ink,w=1.2)=>path(c,s,null,k,w),
      (x,y,w,h,f,k=ink,l=1.3,a=0)=>oval(c,x,y,w,h,f,k,l,a),
      (x,y,i,j,...colors)=>linear(c,x,y,i,j,colors)]
  }
  // The last visible frame eases back into the first one.
  function glint(c,x,y,r){
    glow(c,x,y,2*r,2*r,'#ffbd2f56')
    path(c,`M${x-r} ${y}l${r*.88} -1l${r*.12} -${r*1.35}l1 ${r*1.35}l${r} 1l-${r} 1l-1 ${r*1.35}l-${r*.12} -${r*1.35}Z`,'#fffaba')
  }
  function owl(add){
    add('owl','雅典娜的猫头鹰','立绘',172,398,173,128,(c,t,key,v)=>{
      const [p,f,s,e,g]=pen(c)
      const tilt=key==='tilt',look=sin(t)*v, shut=tilt?0:Math.min(1,(bell(2*t)**16)*v)
      p('M234 465 Q249 451 283 463 L286 486 Q287 503 262 509 Q223 504 234 465','#896649')
      f('M229 472 Q248 489 284 479 L264 505 250 506 Q227 502 229 472','#150c0d')
      for(let i=0;i<5;i++)e(247+i*6,507,2.9,4,'#a78055','#130d10',1,-.1)
      turn(c,259,502,(tilt?.22:.043)*look)
      c.translate(look*(tilt?-1:1.5),-bell(t)*v*2)
      p('M226 443 L290 443 L288 478 Q286 499 259 501 Q225 499 226 473Z',g(226,477,288,483,'#413022','#c09256','#86633e'))
      f('M228 466 Q235 490 251 499 Q229 500 226 472Z','#08070a')
      for(const x of [241,274]){
        e(x,459,17,17,'#100f19')
        for(let i=0;i<12;i++){c.save();turn(c,x,459,i*.23+.18);s('M'+x+' 472v3','#ddbc8c',1);c.restore()}
        e(x,459,12,12,g(x-4,449,x,472,'#19203d','#8199bd','#b4cad2'),'#110e17',1)
        e(x+look*(tilt?.6:2.3),459+look*.65,8.2,8.4,'#020306',null)
        e(x-3+look,455,1.15,1,'#505575',null)
        if(shut>.01){
          c.save(); c.beginPath(); c.arc(x,459,12.5,0,7); c.clip()
          c.fillStyle='#ae8554';c.fillRect(x-13,446,26,1+12*shut);c.fillRect(x-13,471-12*shut,26,13)
          s('M'+(x-12)+' '+(447+12*shut)+'q12 3 24 0',ink,2)
          c.restore()
        }
      }
      e(258,479,11,11,'#faf7a0','#181115',1)
      e(244,479,2.3,2.3,'#f4df92','#171419',.9);e(274,479,2.3,2.3,'#f4df92','#171419',.9)
      e(258,494,2.2,2.2,'#fff59f')
      p('M258 451 Q242 462 258 476 Q274 464 258 451','#606add')
      f('M258 453L258 472 252 461Z','#acbbee')
      p('M208 429 Q222 433 257 431 L314 433 Q290 449 258 450 Q228 445 208 429',g(230,426,239,447,'#866440','#fffeb2','#69412e'))
      p('M220 432 L258 448 L303 433 Q275 431 220 432','#fffaa1','#36201d',1)
      e(258,439,2.9,2.9,'#c0fdf8')
    },{tilt:'歪头观察',blink:'眨眼巡望'},{pad:16})
  }
  function panel(add,athena){
    const gold='#d6b451'
    add('dialogue-panel','黑金对话框与羊皮纸','对话',641,602,1020,418,c=>{
      const [p,f,s,e,g]=pen(c)
      const metal=g(655,705,1638,681,'#473505','#fae98d','#796417','#ddbc49','#f4e487','#4f3c07')
      p('M675 660L1582 650 1610 633 1651 675 1625 989 801 1012 722 1012 649 723Z','#010103','#060406',5)
      p('M678 667L1615 654 1644 674 1621 976 731 976Z',metal,'#030002',5)
      p('M685 680L1635 680 1613 970 738 970Z','#080609','#372606',2)
      p('M691 754L716 741 1136 745 1140 718 1627 721 1609 966 742 966Z','#e4dfdb','#71655f',1.4)
      f('M692 759L717 744 1138 747 1143 720 1626 721 1626 731 1132 745 741 789 759 961 742 962Z','#cbc8ba')
      f('M704 833L741 855 765 891 875 966 863 965 764 897 736 856 705 841Z M1624 764L1585 850 1563 859 1516 926 1464 966 1456 966 1515 917 1557 854 1584 845Z','#8e838252')
      s('M685 671L1573 658 M707 677L1600 665','#a5997d',4)
      s('M692 683L1591 669 M1102 686L1571 677','#cabb91',1.4)
      s('M690 690L1632 681 1618 969 M742 970L1607 974','#523d05',3)
      s('M1220 689L1610 684 M756 971L987 973 1021 971 M1367 972L1506 974','#fae395',1.6)
      s('M772 988L807 982 968 984 1043 990 1293 986 1564 984','#73190c',2)
      f('M797 982l10 7 6-7 5 7 5-7 8 5 5-6 9 6 5-5 8 5 5-6 14 8 5-5 8 6 9-7 7 6 9-6 11 5 6-6 43 5 17-4 22 6 132 1-118-6Z','#ce5a09')
      for(let i=0;i<5;i++){
        c.save(); c.translate(1616-i*27,678); c.rotate(.72-i*.135); c.scale(1-i*.13,1-i*.1)
        p('M25 -14Q-17 -46 -41 -23Q-25 -6 2 -13L-13 3Q20 -9 25 -14',g(-2,-9,-12,-30,'#271d03','#8b6218','#ffdf6e','#876006'),'#060404',3)
        f('M-32 -23Q-15 -25 -2 -17Q-25 -20 -32 -23','#171203')
        c.restore()
      }
      p('M664 693Q632 747 675 759L690 788 714 927 728 980 739 972L691 746Z',metal,'#090606',4)
      s('M681 748C653 770 640 717 667 722Q681 725 675 741Q670 751 661 737Q669 732 670 740','#161007',4)
      e(730,971,6,6,'#ffeb82','#342309',2)
      const rng=rand(724)
      for(let i=0;i<80;i++){const x=706+rng()*915;c.fillStyle=['#13e19355','#c62aca55',ink,'#000'][i%4]; c.fillRect(x,693+rng()*17,2+rng()*12,1+rng()*2)}
    })
    add('dialogue-plaque','铭牌与朱红月桂','对话',638,531,530,227,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M665 638 L1155 606 1156 619 1106 624 1103 739 680 732Z',g(696,665,1144,637,'#413922','#cfb88a','#615843','#a59161'),'#080504',3.5)
      p('M678 643 L1105 622 1099 734 688 725Z',g(690,686,1108,773,'#6f4e07','#dcae2e','#e9d766','#57410b','#ac8508'),'#000',4)
      p('M685 648L1096 631 1094 726 699 720Z','#3c382f','#120c07',2)
      f('M1056 633L1094 631 1094 651 1063 648Z','#070406')
      s('M752 640L1092 624M826 725L963 727','#fff6a3',2)
      s('M698 700Q738 602 923 614 M706 698L672 576 M695 704L711 540 M728 633L768 602','#060408',7)
      s('M705 666L712 545 M696 655L674 583',gold,2)
      for (const [x,y,a,z] of [[948,614,.07,.62],[913,614,-.11,.7],[844,604,-.21,.58],[800,615,-.18,1.15],[739,618,-1.04,.62],[739,641,-.81,1.14],[714,661,-1.42,.76],[716,690,-1.05,.93],[689,689,-1.58,1],[707,723,-.66,.81],[706,731,-2.11,1]]) {
        c.save();c.translate(x,y);c.rotate(a);c.scale(z,z)
        p('M-5 4Q5 -26 65 -4Q40 23 -5 4',g(12,0,64,0,...(x>900?['#ec8825','#ffca21']:['#640102','#f22b04'])),'#050206',4)
        f('M-6 3Q26 -6 45 0Q34 8 -6 3','#070308')
        c.restore()
      }
    })
    const glyph={
      A:'M1 29L9 3 18 29M5 23L14 19',Z:'M2 3L16 3 2 28 16 28',G:'M14 3L2 16 11 28 17 17 12 17',
      R:'M3 29L3 3 14 13 4 21M9 18L17 28',E:'M15 3L2 16 16 28M8 14L14 18',
      U:'M2 3L2 29 16 22 16 3',S:'M14 3L3 14 15 20 4 29',T:'M1 3L18 3 M10 4V29',
      H:'M2 3V29 M16 3V29 M2 20L16 15',N:'M2 29V3L16 28V3'
    }
    add('speaker','发言人姓名与称号','对话',768,641,299,76,c=>{
      const name=athena?'ATHENA':'ZAGREUS'
      const start=914-name.length*11.5
      for(let i=0;i<name.length;i++){
        c.save(); c.translate(start+23*i,651)
        path(c,glyph[name[i]],null,'#e3e1dc',5.3)
        c.restore()
      }
      c.fillStyle='#cd5026'; c.textAlign='center';c.font='600 19px "Avenir Next",Arial,sans-serif'
      c.fillText(athena?'Gᴏᴅᴅᴇss ᴏғ Wɪsᴅᴏᴍ':'Pʀɪɴᴄᴇ ᴏғ ᴛʜᴇ Uɴᴅᴇʀᴡᴏʀʟᴅ',914,708,277)
    })
    const lines=athena?['Here on Olympus is the opposite of everything about that','lifeless squalor you reside in. Fight on and come to us!']:['Greetings, Father. My ransacking was a delight, thank you',"for asking. So, I'll just be on my way again."]
    lines.forEach((line,i)=>add('dialogue-line-'+(i+1),'台词 · 第'+(i+1)+'行','对话',757,809+40*i,817,45,c=>{
      c.translate(764,844+40*i);c.fillStyle='#292725'; c.strokeStyle='#292725'
      c.font='700 32px "Avenir Next",Arial,sans-serif'
      c.scale((i?(athena?729:582):(athena?787:795))/c.measureText(line).width,1)
      c.lineWidth=.6;c.strokeText(line,0,0);c.fillText(line,0,0)
    }))
    add('dialogue-flare','铭牌掠光','特效',704,586,461,90,(c,t,k,v)=>{
      const x=741+382*t
      c.globalAlpha=Math.min(1,.35+bell(t)*v)
      glint(c,x,640-16*t,14)
    },{shine:'金线流光'})
  }
  return {panel,owl,pen,turn,sin,bell,glint}
})()


function hadesSpeaker(add,house){
  const {pen,turn,sin,bell}=hadesDialogue
  add('footspray','扎格列欧斯的投影','光影',890,511,113,64,c=>{
    c.translate(958,house?548:554)
    const [p,f]=pen(c)
    f(house?'M-51 2Q-23 8 -44 -8L-22 -3Q-6 -9 33 -4L24 0H42L-2 6Z':'M-42 4L-31 0 -37 -8 -29 -7 -30 -17 -19 -14 -17 -23 -9 -13 6 -9 17 -4 7 5Z','#05040ad9')
  })
  add('hero','扎格列欧斯 · 远景','角色',900,412,123,159,(c,t,k,v)=>{
    const [p,f,s,e,g]=pen(c)
    c.translate(957,house?485:488)
    if(house)c.scale(-1,1)
    const r=sin(t)*v
    p('M-10 4L-15 21 -15 33 -20 45 -24 48 -13 51 -8 33 1 24 10 44 12 59 6 64 18 60 17 41 13 32 13 13 6 0Z','#4c5572')
    f('M-11 -1L-14 25 -10 30 -3 18 0 24 12 42 16 36 11 15 9 1Z','#850c19')
    s('M-23 47L-17 47M10 62L17 60','#bc3c2d',3)
    c.translate(0,-r*1.8)
    p('M-6 -40L-13 -28 -15 -11 -20 -4 -16 -1 -8 -12 0 -19 12 1 8 18 -7 10 -13 -2 -2 -7 18 -37Z','#7e6a62')
    p('M-6 -41Q3 -46 16 -38L9 -25 14 -9 4 -2 -10 -7 -11 -22Z','#c19a83')
    p('M-11 -7L12 -16 13 -8 10 14 16 39 5 24 -5 16 -12 0','#a41323')
    f('M-13 -17L4 -29 5 -15 14 -10 12 3 1 -3 -11 -5Z','#27171c')
    e(-3,-8,3,4,'#77503e')
    p('M6 -41L0 -24 -12 -16 -12 -25Z','#473844')
    c.save()
    turn(c,8,-32,house?.12*r:.05*r)
    p(house?'M7 -42L18 -40 23 -25 35 -12 32 -4 17 -16 6 -27Z':'M4 -40L16 -36 25 -21 20 -15 17 -1 12 5 12 -5 15 -20 2 -31Z','#d0ae93')
    p(house?'M8 -40L21 -39 21 -33 12 -25Z':'M4 -37L14 -39 23 -31 20 -22 8 -26Z','#adadb0')
    s(house?'M19 -22l6 -6M24 -15l5 -6':'M16 -17l6 2M13 -4l5 2','#a81228',4)
    if(house) {
      turn(c,-5,-33,-.09*r)
      p('M-8 -43L-19 -33 -23 -21 -44 -15 -49 -22 -38 -22 -24 -32 -17 -40Z','#b79f85')
      s('M-20 -31l6 5 M-32 -26l4 7','#b00b11',5)
    }
    c.restore()
    for(let n=0;n<3;n++)e(5+n*4,-37+n*2,4,5,'#827e75')
    turn(c,-3,-43,.06*r)
    p('M-10 -53L6 -49 3 -42 -4 -35 -8 -39Z','#a57664')
    p('M-11 -46L-10 -53 -17 -55 -6 -54 -16 -62 0 -56 -2 -62 6 -56 13 -56 8 -49 2 -43 -6 -47Z','#120d17')
    f('M-11 -51L-4 -50 -6 -54 3 -50 11 -54 9 -50 0 -46Z','#b00918')
    s('M-8 -43L-4 -44','#130b0b')
  },{breathe:house?'摊手回应':'等候神谕'})
}

// Shared brushwork for the two views of Elysium. Coordinates are in the 1920 × 1080 stage.
function elysianBrush(add){
  const ink='#100b19',pi=Math.PI, wave=t=>Math.sin(t*pi*2)
  function at(c,x,y,fn,sx=1,sy=sx,a=0){
    c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()
  }
  function brush(c){
    const p=(d,f=null,s=ink,w=1.7)=>path(c,d,f,s,w)
    const f=(d,color)=>path(c,d,color)
    const l=(d,s,w)=>path(c,d,null,s,w)
    const e=(x,y,w,h,col,s,b=1.5,a)=>oval(c,x,y,w,h,col,s,b,a)
    const g=(x,y,w,h,col)=>glow(c,x,y,w,h,col)
    const v=(y,b,...stops)=>linear(c,0,y,0,b,stops)
    const h=(x,a,...stops)=>linear(c,x,0,a,0,stops)
    const t=(...args)=>at(c,...args)
    return {p,f,l,e,g,v,h,t}
  }
  function obj(id,name,kind,x,y,box,paint,clips,options){
    const [left,top,w,h]=box
    add(id,name,kind,x+left,y+top,w,h,(c,u,k,a)=>{
      c.translate(x,y)
      paint(c,brush(c),u,k,a)
    },clips,options)
  }
  function crown(c){
    const {p,l,f,e}=brush(c)
    p('M-9 1L-13 -4L-9 -3L-14 -12L-6 -10L-7 -14L-1 -11L3 -15L3 -11L12 -15L9 -9L15 -8L9 -5L12 -2L7 4L0 6Z','#171123')
    f('M-10 -8L-5 -7L-7 -11L-1 -7L3 -10L2 -6L11 -11L6 -3L1 -4L-4 -2Z','#482033')
    for(let i=0;i<9;i++){
      const x=i*2.5-10,y=1-Math.abs(x)*.35
      e(x,y,2.6,1.35,i%3===2?'#ff5214':'#c40b23','#390617',.55,x<0?.9:-.9)
    }
    l('M-11 -4Q-1 5 10 -4','#ed1a28',.8)
    p('M-7 1Q-4 7 6 3L1 9L-5 8Z','#130f19',ink,.9)
  }
  // Wings, brow, nose guard and laurel of the bronze wall medallion.
  function relief(c){
    const {p,f,l,e,g,h,t}=brush(c)
    const brass=h(-160,166,'#51583b','#868649','#6d661c','#6d772f','#2f340b','#111311')
    e(2,-2,189,143,'#151523',ink,5,.3)
    e(2,-6,179,134,brass,'#212126',4,.3)
    e(-4,-4,159,123,'#23251d','#878741',4,.33)
    p('M-148 -75Q-96 -170 9 -131Q141 -95 164 24Q126 -40 67 -55Q-47 -92 -148 -75Z','#49481e')
    for(let i=0;i<28;i++){
      const a=i*.105-2.98
      t(165*Math.cos(a)-36*Math.sin(a),47*Math.cos(a)+124*Math.sin(a)-5,()=>p('M0 0Q-12 -17 -7 -25Q7 -16 0 0Z',i<12?'#6a6530':'#403c10','#171718',1.1),1,1,a-1.18)
    }
    p('M-136 -45Q-119 -126 -83 -114L-26 -85L-36 -105Q-8 -102 11 -74L40 -99Q76 -71 95 -35Q139 -22 165 52L120 55L128 97L58 79L48 100L-61 57L-80 84L-122 52L-110 15L-151 20Z',brass,'#151315',4)
    p('M-120 -46Q-97 -92 -72 -70Q-58 -40 -30 -32L-71 -39L-98 -55L-126 -30M22 -44Q-8 -10 1 14Q20 -26 58 -15Q77 -11 86 -2L68 -32L42 -26Z','#262219')
    p('M-28 -85L-6 -67L27 -74L2 -45L-15 -19L-21 29L-42 42L-47 -22Z',h(-50,9,'#5b511e','#9f9835','#473703'))
    f('M-39 -42L-31 -66L-35 -21L-38 23L-43 19Z','#e3c97e')
    l('M-101 -21Q-69 -35 -46 -18L-62 -8L-92 -14M-2 8Q19 -4 40 13Q28 30 -2 8','#11120f',7)
    p('M-112 -6L-59 4L-90 7Q-73 38 -40 49L-53 29L-22 51L-11 28L0 48L24 33L63 24L86 32L78 58L24 68L12 58L-1 70L-50 61L-77 44Z','#262320')
    p('M-144 25Q-202 -10 -185 58Q-180 102 -136 88Q-99 72 -123 49Q-143 31 -156 51Q-168 69 -143 70Q-156 61 -144 55Q-122 60 -143 76Q-175 89 -171 48L-139 59M48 64Q102 55 121 113Q118 155 70 141Q32 132 46 110Q62 89 90 104Q109 123 84 126Q72 124 75 117Q85 124 88 115Q78 103 61 113Q66 130 92 129Q107 128 104 115L78 94L10 98',brass,'#171514',3)
    l('M-143 95Q-108 141 53 132Q167 175 227 115','#0f0c15',14)
    l('M-143 95Q-108 141 53 132Q167 175 227 115','#788357',8)
    l('M-129 99Q-112 123 -32 127M68 138Q140 165 196 129','#a4b392',2)
    p('M-147 81L-184 131L-81 126L-92 109L-137 110Z','#55576f')
    f('M-148 81L-176 123L-140 107Z','#98c5ab')
    p('M-45 137L-32 155L-22 133Z','#8286a5')
  }
  function flame(c,u,a,blue=false){
    const {f,g,t}=brush(c)
    const r=rand(258)
    g(0,0,130,125,blue?'#03f9ff55':'#ff6b225e')
    for(let i=0;i<4;i++){
      const k=1-i*.13
      t(0,4,()=>{
        let d='M-34 24L-51 -11L-39 -7L-49 -43L-28 -34'
        for(let j=0;j<9;j++){
          const x=-26+j*8,y=-32-Math.sin(j*.49)*18-r()*19+wave(u*3+r())*a*8
          d+='L'+x+' '+y
        }
        f(d+'L49 -14L46 6L27 34L4 43Z',(blue?['#11d2ee','#12fff3','#3dffff','#51ffff']:['#f64309','#ff9f10','#ffeb12','#ffff61'])[i])
      },k,k)
    }
    for(let i=0;i<10;i++){
      const x=r()*95-50,y=-42-((u*2+r())%1)*48
      t(x,y,()=>f('M0 0L-2 -9L2 -3Z',blue?'#32fffc':'#ff5a00'),1,1,wave(u+i*.33)*.45)
    }
  }
  function flowers(c,n,w,h,seed,colors){
    const {f,l,e,t}=brush(c),r=rand(seed)
    for(let j=0;j<n;j++){
      const a=r()*6.28,s=Math.sqrt(r()),x=w*s*Math.cos(a),y=h*s*Math.sin(a)
      const fill=colors[Math.floor(r()*colors.length)]
      t(x,y,()=>{
        l('M0 0L2 9M2 6L6 3','#092822a6',.7)
        f('M0 1Q-6 2 -5 -2Q-4 -4 0 -3Q-3 -7 1 -6Q5 -6 3 -2Q9 -4 7 0Q6 3 2 1Q4 4 0 4Z',fill)
        l('M-5 0Q-8 -5 -1 -4M4 0L8 -2','#071a2822',1.5)
        e(1,0,1.1,.9,'#0a233793')
      },.32+r()*.66,.35+r()*.59,r()-.5)
    }
  }
  return {obj,brush,at,ink,pi,wave,crown,relief,flame,flowers}
}

// +scene megaera
scenes.megaera=function(add){
  const {hinge,poly,cut,wave,tau,zagreus,blade}=underworldBattle
  const ink='#090711',fight={cleave:'横扫',thrust:'突刺'}
  const P=(c,s,f,w=1)=>cut(c,s,f,ink,w)
  function stone(c,x,y,w,h,r){
    const b=r()>.5?1:0
    c.save();c.translate(x,y)
    poly(c,[1,0,w-6,0,w,6*b,w,h-3,w-4,h,4,h,0,h-4],r()>.59?'#aba2bb0b':'#04030b16','#07051090',1.25)
    path(c,'M2 2h'+w*.56+'M'+(w-2)+' 7v'+h*.45,null,r()>.83?'#6affff22':'#ffffff14',1)
    if(r()>.59)path(c,'M'+(w-1)+' 9l-7 7l-7 2l-3 11l-9 4l-8 7',null,'#04040b82',1)
    c.restore()
  }
  function dust(c,r,x,y,w,h,num){
    for(let i=0;i<num;i++){
      const u=x+r()*w,v=y+r()*h
      path(c,'M'+u+' '+v+'l'+(1+r()**8*38)+' '+(r()-.5)*3,null,r()>.9?'#dad49922':'#080513a8',.25+1.6*r())
    }
  }
  add('pit','深渊石墙','建筑',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,0,300,440,['#020308','#07010a','#180e19'])
    c.fillRect(0,0,1920,1080)
    glow(c,400,18,253,260,'#401365')
    const r=rand(661)
    for(let i=0;i<85;i++){
      const x=r()*900,y=r()*260,n=r()*46+10
      if(y>370-.41*x)continue
      c.save();c.translate(x,y)
      poly(c,[-n,0,-n,-n*.48,-n*.4,-n,0,-n,n*.6,-n*.77,n,-n*.32,n,n*.3,n*.3,n*.86,-n*.62,n*.44],r()>.5?'#170f1b':'#251c25')
      poly(c,[-n,0,-.2*n,.26*n,.7*n,-.23*n,n,n*.3,n*.3,n*.86,-n*.62,n*.44],r()>.95?'#b025ff':'#0a070c')
      path(c,'M-7 -4l6 -8l6 4m-15 0l4 -5',null,'#07040d',1.7)
      c.restore()
    }
    P(c,'M0 0H95L104 43L143 68L120 145L38 199L0 228Z','#000106')
    P(c,'M0 179L98 139L180 164L171 364L0 425Z','#06111a')
    for(let j=0;j<8;j++)path(c,'M0 '+(254+j*12)+'l173 -81',null,ink,3)
    P(c,'M0 460L991 -44H1180L0 607Z','#05030a')
  })
  add('basalt','冥殿黑曜石','地形',0,0,1920,1080,c=>{
    P(c,'M0 519L1032 0H1920V1080H0Z',linear(c,0,1080,280,0,['#090810','#20211f','#140a29','#04030a']))
    glow(c,1000,205,553,242,'#1c1570a8')
    glow(c,615,277,475,302,'#5a137b92')
    glow(c,1112,759,779,613,'#433429a0')
    glow(c,829,668,490,374,'#254237aa')
    glow(c,1761,250,878,450,'#031019d9')
    c.save();c.clip(new Path2D('M0 538L1071 0H1920V1080H0Z'))
    const r=rand(18)
    for(let j=0;j<28;j++)for(let i=0;i<25;i++){
      const x=(i+j%2*.5)*80-50,y=j*40-30
      path(c,'M'+x+' '+y+'h'+(24+r()*57)+'m-'+(r()*45)+' 0v'+(r()*43),null,'#00001336',r()*1.4)
      if(r()>.62)path(c,'M'+x+' '+y+'h'+(2+r()*31),null,'#050510a1',1)
    }
    dust(c,r,0,0,1920,1080,1500)
    c.restore()
  })
  function corridor(c,x,y,dir,n,style){
    const r=rand(214)
    c.transform(1,.5*dir,-dir,.5,x,y)
    const dye=style===1?linear(c,0,0,n,0,['#130926','#513072','#63116f','#160c1b']):style===2?linear(c,0,0,n,0,['#132515','#7d9a57','#bab39a','#302034','#261a39']):linear(c,0,0,n,0,['#402943','#66516d','#817885','#605350','#23251b'])
    const rim=style===1?linear(c,0,0,n,0,['#645b9e','#b288ed','#ff87fd','#6145a9']):style===2?'#463249':'#bab6c180'
    const w=style===1?60:style===2?149:100
    poly(c,[0,-w,n,-w,n,w,0,w],dye)
    for(let d of [-1,1]){
      c.save();c.scale(1,d)
      for(let i=0;i<n-50;i+=58){
        stone(c,i,w-58,58,58,r)
        if(style!==1){
          poly(c,[i+11,w-46,i+45,w-46,i+45,w-12,i+11,w-12],'#0c0e27a6',ink,.8)
          poly(c,[i+18,w-39,i+38,w-39,i+38,w-19,i+18,w-19],dye,ink,.85)
        }
      }
      if(style!==2){
        if(style===0)c.translate(0,59)
        c.fillStyle=style===1?'#10052646':'#0604169e'
        c.fillRect(0,0,n,40)
        for(let i=0;i<n-140;i+=153){
          c.save();c.translate(i,0)
          const pattern='M1 0h25v7H18V-5H8V3H0M37 0H53V14H119V0H131V7H122V27H47V19H137V1H147M52 22H0V33H153V22H131'
          path(c,pattern,null,ink,8);path(c,pattern,null,rim,4.4)
          c.restore()
        }
      }
      c.restore()
    }
    if(style===2){
      c.fillStyle=linear(c,0,0,n,0,['#182919','#5a9352','#b9bf97','#ad9d8e','#271930'])
      c.fillRect(0,-90,n,180)
      for(let i=0;i<n-120;i+=120)stone(c,i,-89,120,178,r)
      for(let i=0;i<3;i++){c.save();c.translate(619,-60+57*i);P(c,'M-4 0Q11 -4 19 -14L115 0L41 4L24 14L7 8L0 11Z','#260e335f');c.restore()}
    }
    dust(c,r,0,-w,n,w*2,n*.47)
  }
  add('top-border','紫晶回纹地砖','地形',0,0,1260,604,c=>{
    path(c,'M0 474L981 -13',null,'#0b090f',97)
    path(c,'M0 493L1010 -12',null,linear(c,0,0,950,0,['#327ba7','#f224bf','#451546']),4)
    corridor(c,42,540,-1,1090,1)
  })
  add('links','冥河铁链','建筑',0,0,1020,475,c=>{
    c.rotate(-.464);c.translate(-208,411)
    for(let j=0;j<26;j++){
      const z=j*43
      const ring='M'+z+' 0h40a6 6 0 1 0 0 -12h-40a6 6 0 1 0 0 12Z'
      if(j%2===0){path(c,ring,null,'#131316',9);path(c,ring,null,'#343535',5)}
      else path(c,'M'+z+' -6h40',null,'#2b2d29',6)
    }
  })
  add('upper-tiles','东侧回纹带','地形',1110,0,810,380,c=>corridor(c,1245,-26,1,760,0))
  add('crossing','断裂石板交叉口','地形',0,384,1670,696,c=>{
    P(c,'M0 522L168 492L1213 1078H750L0 697Z','#0b081428')
    P(c,'M0 526L1160 1080H939L0 611Z','#19121585')
    P(c,'M160 524L239 640L418 742L607 843L827 894L1182 1083H1341L459 635Z','#132925')
    corridor(c,117,493,1,1250,0)
  })
  add('pathlight','冥绿色过道','地形',0,255,1920,825,c=>{
    corridor(c,191,1155,-1,1440,2)
    glow(c,380,0,280,158,'#cbf58258')
  })
  add('lanternlight','廊灯散光','光影',286,225,1250,855,c=>{
    glow(c,753,976,463,150,'#cffd621f')
    glow(c,958,669,364,234,'#f3dd991b')
    glow(c,1092,509,367,257,'#d5252d4d')
    glow(c,655,940,204,126,'#aec76164')
  })
  add('center-tiles','断柱基座','建筑',600,217,719,379,c=>{
    poly(c,[643,385,955,227,1256,384,948,545],'#4e142954')
    poly(c,[646,384,768,376,965,259,1213,376,1256,384,1174,385,948,510,718,388],'#330e2487')
    poly(c,[723,387,948,269,1174,386,950,504],'#a74e6450')
    c.transform(1,.5,-1,.5,952,273)
    const r=rand(862)
    for(let i=0;i<5;i++)for(let j=0;j<5;j++)stone(c,i*45,j*45,45,45,r)
  })
  function skull(c,x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale)
    P(c,'M-51 14L-61 3L-46 -1Q-39 -26 -15 -26L-6 -37L1 -27Q78 -29 76 24Q49 13 17 29L-31 19L-47 23Z','#462331')
    P(c,'M-45 4L-59 -3L-38 -9L-37 -18L-23 -23L-2 -16L12 -25L9 -14L38 -10L62 3L41 2L53 20L28 16L11 24L-9 17L-35 17L-23 9Z','#99546c')
    P(c,'M-37 -7L-16 -7L-24 0H-39ZM-1 -1L17 -10L15 -2L4 2ZM-11 6L-2 7L2 13L-14 9Z','#27141d')
    path(c,'M-36 -12L-23 -19L-4 -13L-18 -13L-16 1L-20 -9ZM22 -8L47 0L31 0L20 7L31 13L9 6Z','#c76886')
    c.restore()
  }
  function plate(id,x,y,shade){
    add(id,'骷髅钉板','机关',x-181,y-103,362,207,c=>{
      c.translate(x,y)
      for(let j=0;j<6;j++){
        const s=1-j*.098
        c.save();c.scale(s,s)
        poly(c,[0,-90,172,0,0,90,-172,0],['#381826','#803c57','#351022','#8c3a5c','#32192a','#a21840'][j])
        path(c,'M-163 0L0 -85L164 0L0 82Z',null,'#d27d8cad',2)
        c.restore()
      }
      for(let d of [-1,1])for(let z of [-1,1]){
        c.save();c.scale(d,z)
        P(c,'M-34 -48L-95 -50L-98 -54L-101 -40L-135 -22L-64 -36Z','#9a4c66')
        path(c,'M-96 -50Q-86 -35 -42 -37',null,'#f391ad',2)
        c.restore()
      }
      skull(c,-3,-3,1.1)
      for(let n=0;n<9;n++){
        const u=94*Math.cos(tau*n/8),v=46*Math.sin(tau*n/8)
        oval(c,n===8?3:u,n===8?0:v,12,6,'#090512','#de789b',1.6)
        path(c,'M'+(n===8?3:u-7)+' '+(n===8?0:v-2)+'l6 -3',null,'#43d7b8',1.15)
      }
      if(shade)poly(c,[0,-92,172,0,0,91,-172,0],'#10051178')
    })
  }
  plate('trap-west',418,632,false)
  plate('trap-east',1483,91,true)
  plate('trap-south',1324,1091,true)
  add('wing-emblem','半翼烙印','机关',1255,184,665,529,c=>{
    c.translate(1744,438)
    oval(c,0,0,256,136,'#100c26',ink,3)
    for(let i=0;i<36;i++){
      const t=i*tau/36
      c.save();c.scale(1,.53);c.rotate(t)
      P(c,'M204 -16L256 -24L257 16L218 21L205 17Z',linear(c,205,0,256,0,['#2e1236','#674189','#302656']))
      c.restore()
    }
    oval(c,0,0,195,102,'#31152f','#8052be',2)
    for(let i=0;i<2;i++){
      c.save();if(i)c.scale(-1,-1)
      P(c,'M0 0Q-74 35 -51 61L-99 58L-76 47L-147 35L-158 23L-75 20L-136 7L-158 -12Q-100 -13 -67 2L-164 -39L-139 -54L-46 -8L-96 -74L-72 -88L-22 -26L-7 -57L11 -41L3 -16L48 4Z','#59236e')
      path(c,'M-149 -44L-63 -19L-138 -51ZM-107 31L-52 32L-83 37Z','#c246fb')
      c.restore()
    }
    P(c,'M-468 170L-315 170L-347 154Q-273 122 -414 71L-358 87Q-272 86 -284 -12Q-249 59 -191 53L211 -148L223 -122L-177 83Q-159 150 -76 126L-20 176Q-149 129 -179 188L-228 159L-324 191L-428 196L-423 213L-348 210L-344 230L-451 232Z',linear(c,-366,90,-55,109,['#725285','#0b0a18','#57396d']))
    path(c,'M-469 171L-320 172L-273 150L-254 155L-301 188H-433L-425 225H-383L-444 223Z','#af9abd60')
    path(c,'M-316 165L201 -123',null,ink,12)
    path(c,'M-274 141L-218 116M-35 26L-2 10',null,'#9a179f',1.2)
  })
  add('gaol','紫晶牢笼','建筑',27,0,313,369,c=>{
    for(const y of [222,2]){
      poly(c,[69,y+44,190,y-17,294,y+37,171,y+98],'#1d1c37')
      poly(c,[72,y+43,171,y+98,293,y+38,293,y+60,171,y+122,72,y+67],'#080812')
      path(c,'M76 '+(y+64)+'l96 53l119 -59',null,y?'#2f4f46':'#161326',5)
    }
    glow(c,198,170,119,123,'#3d33c9b3')
    for(let i=0;i<10;i++){
      const x=121+i*16,h=x<175?(x-175)*.5:(175-x)*.5
      path(c,'M'+x+' '+(114+h)+'v172',null,ink,5)
      path(c,'M'+x+' '+(114+h)+'v172',null,'#4a4881',1.7)
    }
    for(let i=0;i<4;i++)path(c,'M112 '+(110+35*i)+'l60 30l99 -48',null,'#434287',2.3)
    for(let i of [157,254]){
      c.save();c.translate(i,116-(i-157)*.45)
      poly(c,[0,0,17,8,37,-1,37,170,17,182,0,172],linear(c,0,0,0,176,['#1a112b','#2d345b','#274658']))
      path(c,'M17 8V180M1 163L17 172L36 163',null,'#11192c',1.7)
      c.restore()
    }
    P(c,'M74 53L170 0H265L312 48L166 116Z','#26163c')
    path(c,'M103 46L141 61L142 70L180 83L127 73L122 66ZM184 8L208 16L218 31L278 41L240 37L196 29Z','#8258f5')
  })
  for(let i=0;i<2;i++){
    const x=i?273:222,y=i?382:406
    add('vase-'+i,'冥府陶罐 '+(i+1),'道具',x-57,y-86,114,161,c=>{
      c.translate(x,y);c.scale(i?.8:1,i?.8:1)
      oval(c,0,44,31,12,'#000008cb')
      P(c,'M-13 38Q-43 -25 -9 -28L-12 -58H13L9 -28Q39 -22 14 38L16 42Q0 54 -16 42Z',linear(c,-30,0,30,0,['#101014','#46472c','#131812']))
      oval(c,0,-57,13,8,'#0a090c','#393526',3)
      path(c,'M-25 -16Q-8 -6 25 -15L23 -5Q0 7 -23 -5ZM-14 31Q0 39 15 31V38Q0 47 -13 38Z','#757348')
      for(let k=-2;k<3;k++)path(c,'M'+(k*9-2)+' '+(-7-k*k)+'h4v4',null,'#120f08',2.6)
    })
  }

  add('prison-mark','蝠翼裂印','地形',600,227,279,139,c=>{
    P(c,'M618 352Q655 325 688 325L729 304Q767 322 783 305L733 271Q844 315 808 269L858 238L874 295L808 304L684 341L655 343Z',linear(c,677,266,783,330,['#570c8c','#f65ff4','#481355']))
    path(c,'M768 288L789 294L777 288ZM668 336L693 331L703 327Z','#ffa8ff')
  })
  function pillar(id,x,y){
    add(id+'-shadow','断柱阴影','光影',x-210,y-152,347,160,c=>{
      c.translate(x,y)
      P(c,'M-13 0L-137 -61L-115 -67L-191 -98L-51 -131L124 -59Z','#040312d6')
      for(let j=0;j<9;j++)path(c,'M'+(-35-j*10)+' -53l-42 21',null,'#b7b38260',j%3+1)
      glow(c,-101,-90,109,61,'#f4e28456')
    })
    add(id,'碧焰断柱','建筑',x-148,y-398,298,420,c=>{
      c.translate(x,y)
      const r=rand(3801)
      const green=linear(c,-3,-193,24,-109,['#16320b','#254523','#113112','#293323'])
      P(c,'M-121 -156L-119 -198L-96 -227L-49 -237L31 -204L78 -214L112 -196L120 -153L99 -129L102 -89L92 -74L107 -58L0 0L-107 -55L-105 -83L-99 -94L-95 -140Z',linear(c,-130,0,124,0,['#252815','#525232','#515d2b','#252b12']),2.8)
      for(const side of [-1,1]){
        c.save()
        c.transform(side,-.48,0,1,0,0)
        P(c,'M0 -2L101 -4L96 -32H0Z',linear(c,0,0,93,0,['#394124','#1c2312']))
        P(c,'M0 -37L91 -37L94 -101L0 -103Z',linear(c,0,0,93,0,['#8d9f55','#54602a','#54552e','#343e24']))
        P(c,'M0 -108L90 -108L111 -161L0 -156Z',green)
        P(c,'M0 -108L96 -110L90 -93L0 -95Z','#080e03')
        for(let j=0;j<3;j++){
          c.save();c.translate(11+j*29,-77)
          path(c,'M23 31H0V0H24V22H9V10H15V15',null,ink,5.4)
          c.restore()
        }
        for(let j=0;j<11;j++)P(c,'M'+(j*9+3)+' -108l4 15l5 -15Z','#244309')
        path(c,'M0 0V-150M93 -84L93 -41M63 -14L54 -10L51 -4L42 -4',null,'#13160d',2)
        dust(c,r,1,-107,84,100,45)
        c.restore()
      }
      path(c,'M-4 -77L0 -86L4 -77L1 -61L-3 -68Z','#fffcbb')
      P(c,'M-116 -166L-86 -179L-84 -268L-78 -278L-70 -275L-67 -247L-38 -255L-8 -281L-7 -321L5 -322L8 -305L72 -319L88 -316L83 -223L100 -202L117 -173L76 -158L-4 -127L-63 -145Z',linear(c,7,-315,-24,-113,['#12230a','#22390f','#203911','#547427']),2.5)
      path(c,'M-84 -233L-17 -262L12 -289L13 -303L48 -307L21 -268L9 -237L-30 -226L-69 -224Z','#1c3916')
      path(c,'M-65 -248L-30 -266L-5 -278L-8 -296L8 -306L0 -278L-12 -273L-24 -259Z','#0f1f09')
      path(c,'M-45 -245L28 -270L24 -261L52 -275L38 -278L62 -299L81 -299L80 -236L70 -253L54 -266L35 -251L15 -218L9 -233L34 -266L25 -262L32 -268Z','#000900')
      path(c,'M-81 -263L-77 -239L-67 -231L-75 -250L-76 -263ZM-6 -314L-4 -288L-1 -298L1 -316Z','#97db49')
      P(c,'M-83 -218L-9 -221L80 -232L91 -190L35 -151L-5 -150L-81 -179Z','#194510')
      for(let s of [-1,1]){
        c.save();c.transform(s,-.39,0,1,0,0)
        const v=linear(c,0,-216,0,-152,['#102213','#1c4010','#447d16','#5cfc2d'])
        P(c,'M3 -149L5 -200L24 -214L43 -203L54 -211L77 -203L86 -180L84 -147L66 -143L58 -152L45 -144L37 -158L32 -143L22 -159L19 -141Z',v)
        P(c,'M16 -191L23 -181L43 -189L54 -180L42 -172L39 -159L34 -171L25 -168Z','#040d03')
        path(c,'M8 -153L13 -184L15 -169L25 -157L36 -151L31 -143L21 -154L16 -149ZM47 -145L54 -162L63 -173L71 -168L77 -156L59 -165Z','#8eff57')
        path(c,'M17 -209L12 -195L21 -180L18 -205L32 -195L55 -200M68 -182L76 -176L74 -160M39 -213L46 -201',null,'#0e1a10',1.7)
        c.restore()
      }
      P(c,'M-118 -161L-86 -170Q-25 -149 3 -154L35 -159L100 -194L118 -171L-4 -110L-78 -139Z','#020906')
      P(c,'M-119 -177L-90 -148L-64 -138L-32 -127L-4 -121L50 -143L114 -177L96 -145L1 -101L-57 -124L-98 -141Z',linear(c,-106,0,117,0,['#333723','#889154','#32391c']))
      path(c,'M-88 -142L-63 -139L-24 -122L-2 -117L-4 -111L-55 -126L-66 -127Z','#f3ffdca0')
      for(let j=0;j<40;j++){
        const x=r()*160-80
        path(c,'M'+x+' '+(-118-.45*Math.abs(x)-r()*104)+'l-2 5l4 3',null,'#0c1d118a',r()*2)
      }
    })
    add(id+'-flame','柱口幽火','特效',x-130,y-264,260,191,(c,t,k,p)=>{
      c.translate(x,y)
      const r=rand(92)
      for(let i=0;i<18;i++){
        const h=r()*21+9+6*p*wave(t*2+i*.5)
        const u=i*9-75,v=-160-Math.abs(34-u)*.23
        glow(c,u,v,29,38,'#50ff1135')
        path(c,'M'+u+' '+v+'q-8 -8 -2 -13l-2 '+(-h/2)+'q4 5 8 '+h+'Z',i%3?'#47ee364b':'#9ef15880')
      }
      const b=.64+.18*wave(t*3)*p
      c.globalAlpha=b
      glow(c,-37,-116,75,67,'#b0fffadd')
      path(c,'M-95 -163L-50 -139L-54 -142L-36 -126L-11 -98L-7 -100L-35 -130L-44 -132L-58 -143Z','#ecfffd')
    },{flame:'幽火跳动'},{pad:24})
  }
  pillar('jade',945,456);pillar('fragment',1884,900)
  add('chips','断柱碎屑','特效',800,335,314,190,(c,t,k,p)=>{
    const r=rand(17763)
    for(let j=0;j<62;j++){
      const x=r()*159+899,d=r()*5+1
      const y=462-(x-935)*.27-r()*26-(1-Math.cos(tau*t))*p*2*r()
      poly(c,[x,y,x+d,y,x+d*2,y+d,x-d*.6,y+d+2,x-d,y+d*.6],j%2?'#554329':'#37301d',ink,.65)
    }
    glow(c,941,452-19*wave(t)*p,76,35,'#8b815957')
  },{settle:'碎石落下'})
  add('scorch','深色飞溅','地形',737,393,533,309,c=>{
    const r=rand(118)
    for(let i=0;i<38;i++){
      const x=814+r()*292,y=456+(x-901)*.29+r()**2*121
      oval(c,x,y,6+r()*34,2+r()*12,i%3?'#130307':'#260008',null,0,i%4*.06)
      for(let j=0;j<9;j++)oval(c,x-34+r()*60,y-14+r()*39,1+r()**3*9,.5+r()*1.7,'#130107',null,1,r()-.5)
    }
  })
  add('crusher-shadow','持棍巨人投影','光影',860,351,540,362,c=>{
    P(c,'M1092 418L1137 461L1060 549L1094 603L1176 617L1198 581L1250 568L1193 512L1169 455Z','#0b030e94')
    glow(c,1135,476,236,201,'#e030248d')
  })
  const force={windup:'蓄力',slam:'挥棍'}
  function giantPose(c,t,k,p){
    const b=(1-Math.cos(tau*t))*.5*Math.min(p,1.45)
    hinge(c,1167,483,(k==='windup'?.145:-.23)*b)
    return b
  }
  add('crusher','持棍巨人','角色',929,253,402,355,(c,t,k,p)=>{
    const d=wave(t)*p
    P(c,'M1121 447Q1101 474 1116 502L1143 507L1153 491L1191 504L1214 499L1211 458Z','#7f2c24')
    P(c,'M1158 463L1219 464L1227 500L1217 530L1186 536L1166 523L1153 507Z',linear(c,1154,467,1211,520,['#95352b','#3d2322','#673331']))
    path(c,'M1157 494L1188 502L1210 468L1192 474L1187 485L1174 477Z','#1f171a64')
    c.save();hinge(c,1196,516,.035*d)
    P(c,'M1157 510Q1173 491 1204 509Q1221 519 1212 544Q1209 559 1201 551Q1195 564 1186 558Q1180 564 1171 561L1164 568Q1150 567 1158 553Q1134 558 1149 536Z',linear(c,1163,505,1189,561,['#ffaa43','#f74a23','#ff572e']))
    path(c,'M1177 504Q1200 496 1210 521L1202 530L1183 530L1175 516Z','#ff9140')
    path(c,'M1156 557L1168 530M1170 562L1179 544M1185 557L1192 547M1200 553L1204 545',null,'#a93127',2)
    c.restore()
    const b=giantPose(c,t,k,p)
    P(c,'M1132 391L1181 405L1217 434L1223 467L1212 472L1179 451L1111 469L1083 452L1071 410Z','#f24216')
    P(c,'M1113 403Q1084 411 1087 439Q1103 490 1164 464Q1209 468 1207 438Q1191 421 1178 423L1154 404Z',linear(c,1140,403,1148,475,['#ffcc63','#ff501a','#fc752c','#df270d']))
    path(c,'M1092 435Q1101 451 1127 443L1157 460L1123 435L1139 429L1158 444L1148 426L1178 430L1151 415L1118 415Z','#de3613')
    path(c,'M1121 401Q1147 400 1164 418L1172 427L1134 413L1111 421ZM1173 416L1206 434L1181 428Z','#ffda66')
    P(c,'M1153 475Q1179 451 1202 461L1212 471L1206 480L1177 485L1152 504Z','#613025')
    P(c,'M1203 461L1217 456L1211 486L1201 488Z','#632219')
    path(c,'M1158 494L1179 473L1197 468M1206 462L1203 481',null,'#a34936',1.7)
    c.save();hinge(c,1080,425,-.12*b)
    P(c,'M1062 416Q1052 420 1063 442L1071 460L1097 453L1101 435L1097 414Z','#e82f19')
    P(c,'M1062 433L1075 430L1082 434L1072 437Z','#410e0c')
    path(c,'M1071 440L1078 438L1086 442L1091 437L1086 447L1072 451Z','#e66b30')
    path(c,'M1064 439L1071 440L1076 447L1066 449Z','#ffb27a')
    for(let i=0;i<10;i++){
      const a=i/10*tau
      oval(c,1075+24*Math.cos(a),422+14*Math.sin(a),4.2,4.4,'#f9ae28','#9c411d',1.7)
    }
    P(c,'M1053 423Q1057 398 1073 398Q1091 387 1098 414L1099 432L1094 427L1090 435L1082 428L1076 434L1071 428L1062 433L1064 425L1056 429Z','#ffd139')
    path(c,'M1058 426L1067 415L1065 425M1071 428L1077 411M1082 427L1085 415L1092 428',null,'#ae551b',1.6)
    path(c,'M1066 410Q1074 394 1087 401L1078 402L1076 414L1073 408Z','#fff8ae')
    c.restore()
  },force,{link:'crusher'})
  add('club','赤焰狼牙棒','武器',909,135,360,302,(c,t,k,p)=>{
    const b=giantPose(c,t,k,p)
    hinge(c,1112,389,(k==='windup'?.23:-1.13)*b)
    P(c,'M1041 300L1077 299L1113 354L1138 391Q1124 397 1118 409L1095 418L1060 370L1029 334Z','#f15418')
    path(c,'M1097 365L1111 352Q1127 380 1126 390L1102 385L1087 401L1063 362L1072 376L1088 336Z','#ffb845')
    P(c,'M1023 279L1070 285L1090 315Q1095 352 1052 365Q1004 341 1023 279Z','#67271b')
    P(c,'M1019 300L1024 327L1056 332L1085 309L1087 334L1065 354L1042 347Z','#231314')
    oval(c,1041,359,10,12,null,'#9d371c',7)
    P(c,'M1011 270L1078 242L1114 221L1107 205L1129 215L1131 185L1150 205L1168 205L1171 210L1178 207L1180 220Q1198 241 1182 269L1184 281L1162 275L1156 298L1140 278L1089 274L1018 289Q998 285 1011 270Z','#ff491b')
    path(c,'M1107 212L1114 230Q1152 205 1175 228L1170 212L1144 208L1127 218Z','#fa6732')
    for(const [x,y] of [[1118,256],[1140,238]]){
      oval(c,x,y,7.5,10,'#ec541e','#c2280d',1.3)
      oval(c,x,y+2,1.4,2.6,'#7c1807')
    }
    P(c,'M1034 277L1034 258Q1049 232 1078 242L1078 255Q1095 271 1087 300L1077 318Q1051 328 1038 315L1044 284Z','#fa4c18')
    P(c,'M1039 280L1066 273L1051 256L1061 254L1071 256L1080 268L1083 287L1074 292L1064 308L1043 303Z','#fb581d')
    path(c,'M1044 247L1051 266L1062 265L1053 242M1065 242L1067 253M1036 258L1048 271L1049 266M1037 280L1066 274L1072 278',null,'#8e210c',1.7)
    path(c,'M1043 309L1060 313L1075 305L1081 288L1073 312L1057 318L1040 314Z','#ffa842')
  },force,{link:'crusher',pad:168})
  add('orb','暗紫飞弹','特效',1439,625,181,216,(c,t,k,p)=>{
    const v=wave(t)*p
    c.translate(1529+6*v,712-8*v)
    glow(c,0,60+8*v,94,28,'#b211697a')
    glow(c,0,0,77,68,'#fc089198')
    c.rotate(t*tau)
    oval(c,0,0,31,30,'#49053b','#2b0036',3)
    glow(c,-3,-3,27,27,'#ff05c2')
    for(let i=0;i<7;i++){
      c.rotate(tau/7)
      path(c,'M-11 -13Q-37 -2 -14 19Q-21 5 -12 -3L-18 6L-6 -10Z',i%2?'#ec007e':'#7e004a')
      path(c,'M-14 -8Q-20 -2 -16 4M-26 -1L-25 9',null,i%2?'#ff48da':'#ffbff6',1.4)
    }
    path(c,'M-7 5Q-16 0 -6 -10L-9 -1L2 -4L6 1L1 2L4 5Z','#fff3ff')
  },{spin:'旋光'},{pad:33})
  add('shadow','持杖暗影','角色',1650,680,195,253,(c,t,k,p)=>{
    c.translate(1781,783)
    const d=p*wave(t)
    path(c,'M-31 33L5 9L33 89L-6 69L-10 101Z','#1e081d')
    hinge(c,19,54,.07*d)
    P(c,'M1 -54Q-33 -29 -26 -8L-13 5L-50 48L-40 50L1 16L19 52L24 28L13 2L-7 -4L5 -23Z',linear(c,0,-32,4,37,['#fb963d','#d34719','#6d0b10']))
    path(c,'M-5 -34L-15 -6L0 -14L7 -26L-2 -29Z','#ffb059')
    path(c,'M-13 10L-27 30M16 19L20 33',null,'#ffc58a',3)
    hinge(c,-43,42,.12*d)
    path(c,'M-5 99L-99 0M-92 -10L-79 5Q-65 -10 -84 -11Q-98 -8 -89 1L-100 6',null,'#ffce2d',2)
  },{cast:'举杖'})
  add('hero-shadow','剑士投影','光影',915,448,227,172,c=>{
    P(c,'M1085 550L1131 590L1098 580L1104 590L1049 574L1055 583L1005 566L983 560L1001 549L953 523L1022 521Z','#090307d9')
  })
  add('crimson','血色剑气','特效',853,392,344,236,(c,t,k,p)=>{
    c.translate(989,503);c.rotate(wave(t)*p*.25)
    const r=rand(127)
    for(let i=0;i<46;i++){
      const x=r()*118-34,y=r()*40-18
      path(c,'M'+x+' '+y+'l'+(r()*25-22)+' '+(r()*8-14)+'l13 3l-4 6Z',i%2?'#ed0304':'#7d0300')
    }
  },fight,{link:'sword'})
  add('hero','扎格列欧斯','角色',928,417,202,163,zagreus,fight,{link:'sword'})
  add('blade','冥界之刃','武器',967,320,267,320,blade,fight,{link:'sword',pad:85})
  add('slash','白金弧光','特效',673,366,565,446,(c,t,k,p)=>{
    const v=wave(t)*p,u=(1-Math.cos(t*tau))*.5*Math.min(p,1.24)
    const burst=k==='cleave'
    c.translate(1029,528)
    c.rotate(burst?.74*u+.11*v:-.56+.09*v)
    c.scale(burst?1-.33*u:1-.13*u,burst?1-.39*u:.23+.055*u)
    c.translate(-1029,-528)
    c.globalAlpha=1-u*.64
    glow(c,859,554,134,119,'#ed2800bc')
    path(c,'M893 468L848 481L835 470L842 480Q799 492 803 545L817 567L799 620Q786 637 831 642L815 650L861 645L846 655Q915 645 1017 663L1068 643L1042 629L1000 619L923 645Q852 635 810 576L834 532L904 479Z','#f00005c9')
    path(c,'M878 531L898 480L871 548L848 522L854 540L836 513L866 536L874 478Z','#ffb71d')
    path(c,'M900 467C782 502 764 590 867 642Q954 690 1065 643L1052 645L1060 638L1034 644L1052 633L1032 634L1045 628L1029 632L1040 623L1024 625L1035 616L1027 618L1032 612L1023 615L1028 604L1019 608L1022 599Q929 642 843 590C812 565 821 505 900 467Z','#fffffd','#ff5a20',3.3)
    path(c,'M899 468C775 510 779 600 872 641Q954 684 1065 643L1038 650L1053 637L1032 644L1048 633L1029 636L1040 627L1025 632L1038 621L1021 627L1031 616L1023 617L1031 607L1011 614L1023 599Q925 641 844 591C811 565 819 505 899 468Z','#fff')
    path(c,'M827 525Q803 567 834 604Q811 576 827 525M853 606Q882 631 945 640Q889 628 853 606','#ffb036')
  },fight,{link:'sword',pad:56})
  add('impact','剑尖溅光','特效',687,372,338,330,(c,t,k,p)=>{
    const v=wave(t*2)*p
    c.translate(860,561);c.rotate(.18*v)
    glow(c,0,0,80,76,'#ff7d09db')
    glow(c,-3,-1,25,19,'#ffff74')
    path(c,'M-138 61L-8 2L-72 18L-16 -1L-39 -18L0 -7L-20 -46L10 -26L41 -81L12 -3L19 48L6 4L0 60L-2 6Z','#ffb133')
    path(c,'M-59 25L-3 0L-14 -2L2 -5L-9 -43L8 -25L11 -47L15 -31L32 -71L11 -8L2 1Z','#fffef8')
    const r=rand(633)
    for(let i=0;i<16;i++){
      const y=r()*23-27,x=r()*25-6
      path(c,'M'+x+' '+y+'l'+(r()*18-6)+' '+(-r()*55),null,'#fff5c3',.9+r())
    }
  },fight,{link:'sword'})
  add('vignette','边缘暗影','光影',0,0,1920,1080,c=>{
    c.translate(954,504);c.scale(1,.66)
    const g=c.createRadialGradient(0,0,431,0,0,1306)
    g.addColorStop(0,'#01040d00');g.addColorStop(.73,'#02010936');g.addColorStop(1,'#0100079f')
    c.fillStyle=g;c.fillRect(-1000,-900,2000,1900)
  })
}

// -scene megaera

// +scene house-dialogue
scenes['house-dialogue']=function(add){
  const {pen,turn,sin,bell,glint}=hadesDialogue
  const ink='#070409',black='#020104',red='#a90004',bone='#e6e5e5',ivory='#c4b29c',dark='#271819',skin='#b89b8c',warm='#f1d1c4',shade='#654c3b',gold='#ffbf1b'
  room()
  hound()
  desk()
  hadesSpeaker(add,true)
  portrait()
  hadesDialogue.panel(add,false)
  function portrait(){
    add('mantle','冥王之子 · 长袍','立绘',150,520,528,608,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      const wave=sin(t)*v
      p('M323 679L370 611 420 581 469 551 553 576 640 854 550 952 553 1099 182 1099 255 1000 270 904 302 835Z','#3e0303',ink,4)
      p('M342 681L405 641 396 724 347 884 252 1006 265 928 274 891 296 847 308 782 312 731Z',black)
      f('M278 890L326 896 329 930 276 913 305 925 309 942 273 938 292 973 264 989 262 967 280 984 266 945Z','#770304')
      p('M332 912Q355 940 438 944L512 1102H318Q299 1010 332 912Z','#20171b')
      f('M332 932L354 966 343 948 370 981 348 945 381 984 422 1003 401 936 338 911Z','#352827')
      s('M332 926Q345 971 384 1012L348 957 425 1033 354 973 389 1010',black,1)
      c.save();turn(c,309,955,.017*wave)
      p('M328 928Q293 988 314 1099H467Q342 1057 328 928Z','#6d5249')
      f('M326 940L333 1015 328 1041 316 973Z','#9e7f67')
      p('M313 946L256 997Q204 1046 178 1100H352Q308 1025 313 946Z','#390407')
      f('M306 984L266 1017 204 1089 321 1054Z','#4b0908')
      s('M313 946L256 997Q204 1046 178 1100','#a1541d',2)
      c.restore()
      s('M324 727L303 786 301 811M294 849L270 903','#e3902c',1.8)
      s('M280 865L287 842 297 830','#9b0081',1)
    },{sway:'衣摆轻荡'})
    add('bust','颈肩 · 肤色与颈饰','立绘',303,458,265,339,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M320 739Q309 648 338 632Q350 621 383 619L428 582 430 508 490 477 519 546 530 577 553 607 437 721 341 769Z',skin,ink,3)
      f('M362 624L380 615 424 581 428 530 489 495 502 508 481 565 470 583 463 598 454 603 444 607 436 588 427 598 419 613 404 616Z','#8a7152')
      f('M426 592L430 513 481 506 498 525 490 556 473 582 465 590 459 582 451 585 438 564Z','#b5a191')
      p('M428 492L500 482 497 524Q486 565 467 569L454 567 465 576 455 569 456 580 445 573 454 588 429 567Z',black)
      f('M495 525L491 542 486 547 495 543 484 551 472 560 495 552 504 527 508 546 493 590 520 563 508 519 498 505Z','#ceafa3')
      f('M435 535L458 551 468 550 440 555 451 562 433 558 433 564 447 574 441 580 430 569Z','#171516')
      s('M442 556L435 551M438 555L443 559','#0c4c35',1)
      for(let i=0;i<5;i++)s('M'+(493-i*2)+' '+(533+i*5)+'l-10 10',dark,1)
      f('M334 714Q323 656 357 636L380 628 409 620 421 628 414 645 402 681 346 751Z','#bfa395')
      f('M318 723L315 697Q310 616 364 625L390 628 330 665 327 715Z',black)
      f('M344 687L356 646 369 637 410 641 401 647 375 644Z','#bd9570')
      f('M327 709L336 670 358 641 371 634 402 635 379 638 405 638 376 644 346 688 336 707Z','#734830')
      f('M314 690L323 638 342 625 363 629 341 642 350 639 358 646 347 663 338 694 332 731 334 745 320 743Z',ink)
      f('M405 687L416 640 399 617 417 613 436 589 443 602 459 606 459 626 436 651Z',warm)
      f('M416 673L439 624 450 620 457 609 485 607 476 613 464 615 453 614 452 631 444 634 441 640 432 644Z','#130c0c')
      f('M427 660L438 643 471 637 486 627 462 628 452 623 454 616 487 617 499 594 513 651 393 729Z','#e0c8b4')
      s('M337 642Q359 618 391 622L421 605 433 609M332 708L346 737 340 754M446 624L453 611 492 603','#38231c',1.4)
      s('M405 642l4 1M405 645l3 2M400 639l8 3M489 608l-4 6M342 641l13 -9','#543932',.9)
      s('M368 622L380 623',gold,2)
    })
    add('sash','黑色斜绶与白褶','立绘',286,524,334,387,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M320 730L338 726 343 763 312 763Z','#bd0005')
      s('M317 751L328 734 338 756 330 753 338 756 M324 749L327 753 323 757',black)
      p('M336 753L360 734Q386 698 414 689L476 635 536 583 571 537 607 558 538 665 416 810 320 844Z','#ddd7cd')
      p('M334 768Q355 730 400 708L463 667 454 719 413 745 366 767Z','#cac5bc','#160f0e',1.2)
      p('M316 784L362 733 393 711 431 696 418 758 330 838Z','#d0c3bb')
      f('M312 791L337 762 364 731 395 734 417 744 425 724 438 719 383 789 326 852Z','#604940')
      f('M349 746L363 732 397 727 414 736Z','#ae9383')
      p('M303 835L314 764H339L355 754 337 808 340 822 320 855 337 876 319 875Z',black)
      s('M314 825V802L342 777 320 784 332 758M315 808L320 837M321 845L340 785 333 808 358 757','#473635',1.6)
      p('M312 856Q372 750 430 728L544 641 564 692 466 863 374 874 325 882Z','#1a1319',ink,3)
      f('M408 744L527 652 535 698 470 793 445 797 402 763Z','#302e2b')
      f('M338 831L389 759 384 806Q402 827 461 798L431 833 333 870 326 865Z',black)
      f('M346 851L393 837 435 830 418 855 359 864 335 870 317 860Z','#312022')
      s('M335 826L316 852 321 874 331 877','#8c5d42',2)
      s('M392 705L419 700 M370 726L404 728 M433 675L458 641','#ffffff',1.3)
      s('M300 836L313 811M458 710L493 681','#9951bd',1.2)
    })
    add('scarlet','猩红披风','立绘',389,534,353,390,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      c.save()
      turn(c,588,679,.009*sin(t)*v)
      p('M425 855L499 747 547 613 614 553 673 617 700 744 701 839 569 882 496 899Z','#480203',ink,3.4)
      f('M473 849L526 769 533 731 592 676 632 650 667 710 698 822 582 858 629 822 616 806 536 787 529 781Z','#800205')
      f('M524 777L562 698 605 676 643 686 662 724 670 725 693 838 569 858 567 849 642 818 621 804Z',red)
      f('M608 681L635 679 661 700 656 711 644 710 637 692 590 695Z','#690002')
      f('M426 855L503 755 489 784 450 841 537 783 486 837 542 813 450 862Z','#480203')
      f('M463 873L472 853 548 807 510 843 489 871 549 837 531 855 627 849 487 890Z',black)
      s('M456 837L496 791M486 874L578 805M490 884L614 848 682 841M557 702L634 681','#240001',1.7)
      s('M569 774L578 767 M590 761L595 759 M601 758L609 756','#e2430b',1.6)
      s('M622 855L659 845','#a3098c',1.2)
      c.restore()
    },{fold:'披风起伏'})
    add('dog-bone','肩甲 · 后侧兽骨','立绘',524,496,201,253,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M529 598L550 560Q561 546 585 550L581 523Q604 524 635 545L643 524 679 554 685 580 699 621 681 656 659 711 643 694 629 655 607 656 577 639Z',black,ink,3)
      f('M584 525Q605 529 619 541L605 539ZM644 526L664 542 653 550 641 539ZM548 566L557 552 583 552 586 573 572 568 565 588 544 589Z','#dad9d8')
      f('M587 528L615 541 647 543Q675 548 687 583L687 624 662 569 660 588 642 572 635 569 618 567 617 564 611 552Z','#cecdd0')
      f('M644 547L657 544 665 565 663 553 680 576 686 606 675 585 665 580 653 568 658 570Z',bone)
      f('M626 587Q612 587 618 614L624 621Q637 631 653 612L639 616Q623 603 637 597L650 599 642 590Z','#99928e')
      e(641,604,15,12,black)
      e(639,606,2,2,bone,null)
      s('M562 551L575 560 563 574M584 555L588 573 579 589M665 554L679 591M658 568L678 604','#141117',1.3)
      s('M643 568L650 588','#39d7a9',2)
      s('M673 569L680 585','#fffeae',2)
      for(let j=0;j<6;j++){
        const x=636+j*4,y=646+j*9
        p('M'+x+' '+y+'l0 8 7 5 7 -16 -5 6 -5 -1Z','#c4b7a9')
        s('M'+(x+8)+' '+(y-7)+'l-3 15','#624b40',2)
      }
    })
    add('wolf-skull','肩甲 · 狼首面骨','立绘',454,518,199,288,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      c.translate(0,-v*2.2*sin(t))
      turn(c,574,595,.014*sin(t)*v)
      p('M491 633Q461 597 519 550L534 585 574 582 584 555Q609 567 611 623L602 649 598 668 579 680 561 705 555 743 526 765 508 765 490 746 490 723 501 686Z','#b9b6b6',ink,3.2)
      f('M489 627L487 607Q497 581 517 555L525 582 521 577 517 591 513 584 508 589 500 594 507 593 526 590Q509 615 527 641L497 631 513 655 507 681 493 710Z',black)
      f('M533 587Q561 579 577 593L586 563Q610 584 608 624L598 646 590 639 594 652 579 645 569 646 574 637 546 651 541 645 555 628 538 634Z',bone)
      f('M577 598L584 563 595 589 593 613 601 630Z','#3d3938')
      f('M517 667L526 640 531 679 528 704 507 718 500 730 500 714 507 686Z','#ada9a6')
      f('M548 655L563 675 555 710 542 730 538 752 548 740 552 704 545 701Z','#777c91')
      f('M508 759L494 745 492 731 520 712 541 705 540 748 525 751 535 749 528 758Z','#c6beb9')
      p('M540 646L552 654 571 649 587 655 583 670 562 679 549 677 546 687Z','#aba7a4')
      p('M548 665Q556 666 577 652L581 657Q573 678 558 676L555 673 550 687Z',black)
      p('M487 623L499 627 514 646 511 660 502 672 493 666Z',black)
      e(562,662,1.7,1.7,bone,null)
      e(501,649,1.2,1.2,bone,null)
      p('M498 721L506 727Q514 724 523 725Q532 728 510 749L501 739Z',ink)
      s('M512 716L528 712 530 707M545 652L566 632M530 624L546 592M542 611L545 604M586 650Q592 655 582 677L572 682 559 681 567 685 558 695M546 700L546 670M507 715L521 660M514 652L518 641 504 628M502 673L499 701M550 713L547 740 541 745M536 756L538 741M493 727L492 743M537 636L550 640M565 642L580 644M596 642L599 635','#272226',1.1)
      s('M496 648L500 658 505 660M510 760L522 764 531 761M507 724L511 731','#c34c18',1.6)
      s('M538 620L545 596','#41d39b',1.1)
      s('M566 606L577 608M558 614L567 615','#fffeb8',3)
    },{breath:'骨甲随肩起伏'})
    belt()
    head()
  }

  function skull(c,x,y,w,r){
    const [p,f,s,e,g]=pen(c)
    c.save();c.translate(x,y);c.rotate(r);c.scale(w,w)
    p('M-42 1Q-56 -32 -30 -38Q-6 -51 19 -46Q55 -37 45 0L43 17 31 23 22 36 4 40 -23 38 -32 30 -32 22 -45 18 -39 11Z','#a78b77',ink,2.4)
    f('M32 -34Q49 -19 43 8L39 19 31 21 29 27 20 30 11 33 -16 30 -23 19 15 17 21 1 36 -9Z','#7c665b')
    p('M-39 -18Q-36 -27 -28 -26L-24 -21 -18 -17 -19 -5 -28 -1 -35 -4Z',black)
    p('M3 -21Q19 -25 29 -11L25 -5 25 1 16 5 8 3 3 -9Z',black)
    f('M-20 0L-16 -12 -12 -15 -7 -10 -6 -1 -12 -4Z',black)
    s('M-40 -9L-36 -1 -31 0M-40 -31L-30 -25 -22 -27M9 8Q23 8 29 1M30 -8L31 -3M45 0L37 10 32 9M-23 -33L-17 -29 -12 -31 -13 -40M-34 8L-30 15 -16 22 0 22 8 17 24 11 30 14 39 14',ink,1.8)
    for(let i=-3;i<=2;i++)s('M'+(-8+6*i)+' '+(15-i*i*.32)+'l-2 9',ink,1)
    s('M-31 23L-21 30 5 36M-25 -22L-23 -17M4 -18L11 -21','#d8773a',2.3)
    c.restore()
  }
  function belt(){
    add('hip-belt','颅骨腰扣 · 皮带','立绘',303,814,306,187,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M327 879Q401 844 500 882L556 894 564 916 489 964 335 920Z','#210f0c',black,4)
      for(let i=0;i<12;i++){
        const x=341+i*14
        c.save();c.translate(x,874+i*2)
        p('M-1 -10L9 -6 25 26 3 45 -4 44 7 21Z','#8d7062')
        s('M0 -5L17 23 1 40','#d3b996',1.4)
        c.restore()
      }
      skull(c,348,893,.38,.14)
      skull(c,407,897,.98,.13)
      skull(c,486,913,.59,.09)
    })
    add('brace','抬腕 · 金镯与手掌','立绘',377,805,367,270,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      const w=sin(t)*v
      turn(c,692,895,.035*w)
      p('M557 934L607 912 631 862 683 839 710 883 712 956Q687 982 661 982L567 998 511 1024 455 1005 420 974 414 953Q401 921 429 931L465 940 498 940 515 927 495 924Q487 898 501 891L517 899 535 892 546 899Z',skin,ink,3)
      f('M596 919L638 866 677 851 681 866 659 883 637 886 612 900 628 912Z','#7c4f32')
      f('M521 918L537 897 552 908 558 932 581 928 600 917 628 918 610 925 570 932 549 959 532 970 469 969 465 948 500 945 523 930Z','#dfb29d')
      f('M476 944L507 938 515 926 495 920 489 900 504 900 524 918 535 919 548 922 511 934 493 948Z','#734025')
      f('M502 890L514 895 521 902 544 895 549 904 537 901 519 905Z','#ffe6d4')
      f('M415 931L431 933 450 942 489 949 501 959 490 966 448 959 437 956 453 969 503 983 526 983 518 1000 501 1010 459 1004 441 991 422 963Z','#754129')
      f('M424 961L458 973 489 975 491 981 462 976 436 968 439 974 461 985 524 998 507 1006 479 1007 445 997Z','#ab6041')
      f('M442 994L489 1005 512 1001 532 986 552 971 567 943 562 972 602 966 617 969 664 964 690 944 684 971 662 977 573 992 520 1018 496 1017 469 1005Z','#865122')
      f('M634 870L674 867 684 886 689 887 673 895 678 904 700 890 683 917 672 925 651 903 617 904 630 885Z','#dbbcad')
      f('M420 951L426 945 440 951 442 959 433 959Z','#eb5e29')
      p('M601 891Q637 896 615 990L607 989Q629 905 587 922Z',black)
      p('M614 896Q687 885 662 978L676 972Q698 897 621 890Z','#20100d')
      for(let i=0;i<5;i++)e(627+i*9,895+i*i,4.2,2.6,bronzeTone(i),shade,1,.33*i)
      for(let i=0;i<3;i++)e(607+i*5,920+i*8,2.5,4,'#d99636',shade,.6,-.36)
      s('M416 947Q419 938 432 944L438 955 433 960 419 956M422 955L442 968 489 978 495 975 533 971M436 977Q446 993 500 996L522 999 535 989M445 998Q495 1017 514 1011L529 1003 M489 965L498 970 M425 934L430 940 M438 939L445 951 483 959M510 923L536 923 M555 919L561 935 M624 960L659 958',dark,1.8)
      s('M455 970L465 971M468 992L477 994M485 1011L490 1011','#c43c87',1)
      s('M427 961L441 966M445 985L450 988M469 1003L479 1005','#ee742e',1.1)
      glint(c,655,905,1+4*bell(t*2)*v)
    },{offer:'掌心轻抬'})
    function bronzeTone(i){return i%2?'#a6620c':'#e8b35d'}
  }
  function head(){
    add('hair','黑发与红色桂叶','立绘',306,319,260,232,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M406 520L405 518 382 516 370 482 333 490 357 458 386 437 377 420 344 399 401 392 391 376 416 381 414 346 452 360 480 385 492 370 501 388 508 382 516 417 526 436 509 461 522 503 509 502 516 514 502 517Z',black,ink,3)
      f('M407 373L419 350 468 373 479 394 491 374 509 406 515 441 492 424 459 429 446 439 448 422Z','#242335')
      p('M417 349L458 369 477 390 435 386Z','#353449')
      f('M391 379L453 392 490 416 479 426 462 419 449 429 440 436 440 408Z','#37394f')
      f('M362 398L385 392 401 398 373 397 350 403Z M400 406L426 410 388 444 401 429 379 432 414 417 403 418Z','#3b3a4e')
      f('M485 422L507 426 506 467 490 480 497 450Z','#3b3542')
      for(const [x,y,a,k,n] of [[383,430,-.86,gold,22],[368,454,.12,red,18],[377,477,.33,red,23],[380,497,.51,'#8f0206',25],[387,518,.49,'#8b0001',24],[518,468,3.48,'#8b0001',20],[511,456,.6,red,32],[507,453,.25,'#920001',33],[515,440,.59,'#e20f02',25]]){
        c.save();c.translate(x,y);c.rotate(a);c.scale(n/28,n/28)
        p('M0 0Q-17 -15 0 -37Q14 -20 0 0Z',k)
        s('M0 -2L-1 -19',dark,1);c.restore()
      }
    })
    add('face','扎格列欧斯 · 明暗分面','立绘',361,386,180,195,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M397 470L412 443 446 425 469 419 479 413 494 425 500 450 505 456Q522 445 519 473L515 492 503 502 493 523 474 544Q460 554 442 546L427 537 415 514 400 514 391 495 388 482Z','#a6886e',black,2.5)
      f('M405 488L425 445 446 432 478 421 493 442 493 474 500 488 488 522 467 545 445 537Z','#bea399')
      f('M452 478L460 461 489 451 490 464 483 481 487 500 477 499 473 504 466 496 453 492Z','#e1c9c1')
      f('M475 513L494 497 490 510 475 537 462 544 457 539 464 529 462 523Z',warm)
      f('M396 485L417 453 440 445 468 432 453 439 444 446 445 455 440 466 448 490 451 505 464 503 466 507 451 524 458 529 453 544 442 544 428 535 415 511 404 512Z','#624838')
      f('M428 451L437 443 445 448 441 444 472 434 488 443 466 421Z','#695542')
      f('M399 461L411 452 423 431 456 421 429 437 428 446 432 443 432 452 439 462 446 460 440 473 440 479 445 487 442 505 427 501 429 492 409 490 412 506 405 497 411 511 405 512 397 498Z',black)
      f('M414 451L429 432 451 431 472 421 464 427 480 423 492 439 495 465 488 475 497 470 498 498 505 467 508 434 488 407 445 411Z','#221c1e')
      f('M395 461L414 430 408 444 443 423 431 433 461 414 415 429Z',black)
      f('M389 482L399 480 398 497 408 503 404 507 396 500Z','#7a695c')
      f('M506 457Q516 450 516 473L511 488 507 482 510 476 505 474Z','#725849')
      s('M512 487Q516 476 512 469L509 466 507 471M397 486L403 496 401 501 405 501M491 504L493 499 497 509M433 449L434 454',dark,1.3)
      f('M447 472L453 480 451 489 462 492 464 494 461 496 453 495 451 500 447 502 448 495 443 494Z','#916e53')
      f('M446 470L449 469 450 488 460 490 465 495 456 492 450 492 447 488Z','#eed2c3')
      f('M444 487L450 492 451 503 449 506 444 505 446 500 449 497 445 497Z',black)
      f('M453 494Q459 492 462 498L457 496 455 499Z',dark)
      f('M454 490L456 487 458 490 455 492Z','#fff4dd')
      f('M452 527L466 524 467 527 457 529 452 535 451 533Z',ink)
      s('M477 524L481 519M493 480L496 478M440 458L437 449','#4c3529',1.5)
      s('M412 488L429 492M413 491L428 494M434 452L437 457M400 494L407 508','#80624c',.8)
    })
    add('twin-eyes','异色眼瞳 · 红与绿','神情',384,424,130,89,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      const close=Math.min(.973,Math.pow(bell(t*2),18)*v)
      f('M441 459L461 445 491 445 477 447 464 452 455 462 448 464Z',black)
      f('M446 459L465 444 489 443 471 446 454 459Z','#362f35')
      f('M412 458L426 459 438 465 419 462 401 473Z','#492f2d')
      for(const [x,y,r,l] of [[425,473,'#e3090c','#742119'],[474,462,'#7c9a03','#ecdfd4']]){
        c.save();c.translate(x,y);c.rotate(-.18);c.scale(1,1-close)
        p('M-16 3Q-5 -6 10 -3L7 1 -2 4Z',l,ink,1.3)
        e(-1+1.7*sin(t)*v,0,5.5,3.6,r,ink,.65)
        e(-1+1.7*sin(t)*v,0,2.4,2.5,'#050104',null)
        e(1+1.7*sin(t)*v,-1,1,.9,'#fcf3a5',null)
        s('M-15 2L-8 -3 8 -3 12 -6M-16 1L-9 -3 5 -4',black,1.7)
        c.restore()
      }
      s('M456 466L468 473 480 469M463 464L464 467 473 468M406 479L417 481 429 481','#48352a',1.1)
      f('M451 465L462 470 459 466 453 462Z','#6b5445')
    },{blink:'眨眼移眸'})
    add('rejoinder','嘴唇 · 轻声回应','神情',418,483,83,61,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      const open=bell(t*5)*bell(t)*v
      c.save();c.translate(457,512);c.scale(1,1+.52*open)
      p('M-15 8L-11 0 -3 -2 3 -2 18 1 2 4Z',black,ink,1)
      f('M-8 2L-3 -1 10 0 5 2Z','#d6cbc1')
      f('M-9 9L-3 6 10 4 5 8 -4 8Z','#937665')
      s('M-6 -4L5 -4 14 -1','#4c3628',1.1)
      c.restore()
    },{speak:'轻声回话'})
    add('laurel','桂冠 · 赤金新叶','佩饰',337,349,209,137,(c,t,k,v)=>{
      const [p,f,s,e]=pen(c)
      turn(c,506,433,.024*sin(t)*v)
      p('M482 401Q446 399 433 380Q454 373 482 401Z','#ffd918')
      p('M503 433L479 392Q507 389 503 433Z','#ff9f0a')
      p('M508 441L499 428 503 397 514 420Z','#ffac06')
      p('M508 441Q509 415 539 421Q531 447 513 455Z',red)
      s('M512 449L530 429',dark)
      p('M384 428Q385 415 406 408L403 418Z','#ffb803')
      p('M367 453L369 433 393 436 378 448Z','#ffae06')
      glint(c,459,388,1.5+bell(t)*4*v)
    },{crown:'桂冠闪烁'})
    for(const [i,x,y,a] of [[0,429,270,-.45],[1,415,286,-.44],[2,453,308,-.32],[3,378,342,1.2]])add('petal-'+i,'飘落金叶 '+(i+1),'特效',x-65,y-92,130,184,(c,t,k,v)=>{
      const [p,f]=pen(c)
      c.translate(x+v*11*(sin(t+.18*i)-sin(.18*i)),y+v*24*sin(t))
      c.rotate(a+v*.64*sin(t*2))
      if(i>1)c.scale(.7,.68)
      p(i?'M2 16Q-11 9 -5 -16Q3 -1 2 16Z':'M-8 -16Q13 -4 1 14Q3 -4 -8 -16Z','#ffdb39')
      f('M-3 1L0 11 -5 5Z','#fdb428')
    },{drift:'桂叶回旋'})
  }
  function room(){
    add('hall','圣殿 · 石砖与金线','场景',0,0,1920,1080,c=>{
      const [p,f,s,e,g]=pen(c),r=rand(194)
      c.fillStyle=g(1220,36,812,840,'#25191a','#261f1b','#0d0d08')
      c.fillRect(0,0,1920,1080)
      glow(c,1720,395,595,262,'#a54f594f')
      glow(c,992,557,450,190,'#ffb24342')
      for(let j=0;j<15;j++)for(let i=0;i<9;i++){
        c.save();c.translate(i*286+(j%2)*143,8+j*71.5)
        p('M0 -72L143 0 0 72 -143 0Z',r()>.5?'#89553912':'#160c0829','#0c060477',1)
        f('M-141 0L-80 -30 -32 -21 110 17 0 71 -60 39 -24 49Z','#08060822')
        s('M-129 -4L-68 -35 M-57 -42L-33 -53 M115 -13L141 -1 113 12','#a0714840',.8)
        for(let n=0;n<12;n++)e(r()*210-106,r()*40-20,r()*2,.9,'#08040364',null)
        c.restore()
      }
      p('M0 -150L739 221 -18 607Z',g(174,475,273,-20,'#383626','#141511','#060707'))
      s('M0 465L485 222 53 10M255 325L395 255','#564225',4)
      s('M-10 556L622 240','#080604',62)
      s('M-10 556L622 240','#383827',43)
      for(let i=0;i<29;i++)s('M'+(i*16)+' '+(529-8*i)+'l39 24','#242418',7)
      s('M0 669L547 402M0 749L504 494M0 818L441 594M0 866L445 643M0 955L475 717','#060506',8)
      s('M0 784L511 529 M0 904L494 658','#4a3417',7)
      skull(c,171,44,.5,.24)
      for(let i=0;i<11;i++)e(73+i*8,77+i*4,9,3,i%2?'#59361f':'#6b0003',ink,1,.9)
      e(913,674,247,114,'#332411','#070503',8)
      for(let i=0;i<5;i++)e(913,674,230-15*i,107-7*i,null,i%2?'#996322':'#0b0805',4)
      e(1324,450,311,153,'#1e1613','#050706',16)
      p('M962 475L1357 296 1655 421 1246 622Z','#11100f','#030704',5)
      for(const w of [0,8,15]){
        s('M'+(975+w*2)+' 478L1360 '+(300+w)+' '+(1648-w*2)+' 421 1246 '+(619-w)+'Z',w===8?'#493013':'#442c10',w===8?4:1.3)
      }
      for(let i=0;i<70;i++)e(981+i*3.84,486+i*1.94,4.5,1.6,'#54401c',ink,.45,-.7)
      for(let j=0;j<2;j++)for(let i=0;i<21;i++){
        c.save();c.translate(740+sin(i*.18)*45,260+i*5)
        e(i*13,-1,12,2,'#0d0c09aa',null,1,.12)
        c.restore()
      }
      e(1676,958,97,49,'#342717','#654120',7)
      e(1676,958,75,38,'#1a120c','#0d0708',6)
      e(1676,958,54,28,'#342717')
    })
    add('fresco','墙面 · 冥府马赛克','建筑',1098,0,822,519,c=>{
      const [p,f,s,e,g]=pen(c),r=rand(328)
      c.save()
      const clip=new Path2D('M1112 58V-20H1922V461Z')
      c.clip(clip)
      c.fillStyle='#392931';c.fillRect(1100,0,880,520)
      for(let j=0;j<40;j++){
        c.save();c.translate(1180+r()*789,200*sin(j*1.3))
        const a=['#664142','#202e38','#5d402e','#15332a','#563e45','#415052'][j%6]
        p('M-61 -123C-89 -69 -58 -54 -69 -19Q-130 15 -38 82Q61 160 8 4T-3 -115L-25 -40Z',a,'#100c09',2.5)
        s('M-65 -70Q-67 -32 -34 12T21 69Q43 56 5 5Q-25 -35 -13 -69M-34 12Q-55 56 -8 52L-14 22','#806434',2)
        c.restore()
      }
      p('M1554 -26C1546 82 1664 81 1603 159Q1564 209 1663 265Q1766 367 1772 323Q1665 266 1716 178Q1778 44 1651 3Z','#572e2d','#1b1109',3)
      p('M1545 -48L1709 47 1631 2 1706 104Q1738 160 1705 177L1676 132 1647 84 1584 43Z','#714e47')
      p('M1766 -47L1844 3 1884 92 1850 86 1834 102 1818 85 1763 140 1735 127 1715 79Z','#66665a')
      for(let i=0;i<14;i++)s('M'+(1753+i*5)+' '+(104-i*4)+'l-4 -13 -5 -5','#262119',1.6)
      c.save();c.transform(1,.49,0,1,1110,34)
      for(let i=0;i<100;i++)s('M'+(i*9)+' 30v-480','#0a050524',1.1)
      for(let j=0;j<56;j++)s('M0 '+(20-j*9)+'h847','#08040928',1)
      c.restore()
      c.restore()
      s('M1126 68L1922 465','#0c0809',31)
      s('M1130 65L1920 458','#704822',4)
    })
    for(const [i,x,y,r] of [[0,761,272,1],[1,598,346,1],[2,399,428,1.3],[3,44,806,1.3],[4,1798,1134,1.5]])add('column-'+i,'圣殿石柱 '+(i+1),'建筑',x-150,y-674,300,730,c=>{
      const [p,f,s,e,g]=pen(c)
      c.translate(x,y);c.scale(r,r)
      e(0,-24,57,26,black)
      const top=i>=3?-367:-495
      p('M-46 '+top+'V-48Q-45 -4 0 -8Q46 -10 46 -48V'+top+'Z',g(-48,-50,45,-57,'#201615','#2c2624','#13100f'))
      for(let j=0;j<9;j++)s('M'+(-40+j*10)+' '+(i>=3?-346:-409)+'V-59','#140d0c88',1.7)
      p('M-45 -116Q0 -85 45 -116V-59Q0 -30 -45 -59Z','#130f0a')
      for(let j=-2;j<3;j++){
        c.save();c.translate(17*j,-94-Math.abs(j)*3)
        p('M-7 -4H7V40H-7Z','#433319',ink,2)
        for(let i=0;i<6;i++)s('M-6 '+(i*6-2)+'l6 5 7 -7','#131008',1)
        c.restore()
      }
      s('M-46 -114Q0 -92 46 -114M-46 -51Q0 -28 46 -51',black,3)
      if(i>=3){
        p('M-46 -281L46 -281 70 -368H-70Z','#241814')
        for(let j=-2;j<=2;j++)p('M'+(24*j)+' -295q-21 -12 -10 -42l10 10 12 -10q8 19 -12 42','#15100d')
        e(0,-371,63,32,'#0d0907',black,5)
      }
    })
    add('wall','柱间廊壁','建筑',442,0,297,356,c=>{
      const [p,f,s,e,g]=pen(c)
      for(const [x,y,w] of [[458,288,99],[638,189,86]]){
        c.save();c.translate(x,y);c.transform(1,-.5,0,1,0,0);c.scale(w/100,1)
        p('M0 -300H100V66H0Z','#312d27')
        p('M0 0H100V44H0Z','#16130c')
        for(let i=0;i<7;i++)s('M'+(i*13+11)+' 1v41','#46311a',6)
        f('M1 -20L1 -290H100V-90Z','#241c19')
        c.restore()
      }
    })
    for(let i=0;i<3;i++)add('vine-'+i,'垂挂红藤 '+(i+1),'陈设',[436,606,1830][i],i===2?553:-70,160,390,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      const r=rand(942)
      c.translate([491,674,1888][i],i===2?666:-8)
      turn(c,0,0,.055*sin(t)*v)
      for(let j=0;j<22;j++){
        const x=r()*81-25,y=r()*(i===1?65:154)
        s('M'+x+' '+y+'L8 -85','#260202',.8)
        c.save();c.translate(x,y);c.rotate(-.7+r()*1.4)
        p('M0 18Q-16 -8 0 -29Q13 -9 0 18Z',g(0,-28,0,17,'#110202','#680202'),ink,.9)
        s('M0 16L-2 -9','#250101',.8)
        c.restore()
      }
    },{sway:'枝叶轻摇'})
    add('bones','冥犬的骨盘','陈设',486,310,142,126,c=>{
      const [p,f,s,e,g]=pen(c)
      e(553,406,39,19,'#2b211d')
      p('M507 360Q554 462 599 360Z','#2f211d')
      e(553,353,50,23,'#090504','#392d23',4)
      for(let i=0;i<4;i++){
        c.save();c.translate(527+i*10,354+i*3);c.rotate(i===3?-.85:.41)
        p('M-7 -6Q-15 -7 -13 2L-6 4 12 3Q21 7 18 -4L12 -5 7 -1 -4 -2Z','#625f3c')
        c.restore()
      }
      s('M504 356Q539 393 597 360M511 370Q557 394 592 370','#39281d',4)
    })
    for(let i=0;i<2;i++)add('soul-'+i,'游荡的幽灵 '+(i+1),'角色',143+i*59,541,108,229,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      c.translate(197+i*62,654+11*v*sin(t))
      p('M0 -50Q-14 -50 -10 -17L-8 14Q-24 49 -3 77Q14 82 22 51L13 13 12 -39Z',g(0,-50,0,80,'#2b817c99','#557d5222'),'#080e0a66',1)
      if(!i){e(0,-21,8,14,'#130f0c',null);for(const x of [-3,3])e(x,-26,1,4,'#8c7631',null)}
    },{float:'幽魂漂游'})
    add('firelight','地砖 · 火光游尘','光影',620,320,1099,467,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c),r=rand(89)
      glow(c,990,558,232,142,'#efbf6633')
      for(let i=0;i<105;i++){
        const x=r()*957+709,y=r()*249+406
        c.globalAlpha=.33*bell(t+i*.17)
        glint(c,x,y+sin(t)*v*13,1+4*r())
      }
    },{drift:'金尘浮游'})
    add('wing-shade','柱廊暗角','光影',0,0,1920,1080,c=>{
      const g=c.createRadialGradient(1127,420,75,1020,476,1022)
      g.addColorStop(0,'#00000000');g.addColorStop(.65,'#00000032');g.addColorStop(1,'#0000007a')
      c.fillStyle=g;c.fillRect(0,0,1920,1080)
    })
  }
  function hound(){
    add('hellhound-shadow','冥犬卧影','光影',655,103,547,511,c=>{
      const [p,f,s,e,g]=pen(c)
      s('M790 586Q481 300 1147 124','#030606',34)
      e(955,255,191,78,'#070204',null,1,-.4)
    })
    add('tail','冥犬 · 赤尾','角色',924,8,321,292,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      turn(c,1135,207,.13*sin(t)*v)
      p('M1129 208Q1124 135 1075 123Q1014 119 1002 61Q1028 103 1054 78L1034 74Q1095 49 1145 109Q1184 137 1156 204Z','#280303',black,3)
      f('M1138 198Q1126 125 1068 119Q1016 114 1009 71Q1034 108 1077 82L1064 83Q1097 65 1126 91L1095 88Q1160 113 1151 189Z','#460709')
      f('M1016 90Q1050 110 1081 97L1096 101 1088 93Q1141 107 1143 148Q1110 112 1058 111Z','#561014')
    },{wag:'摇动尾巴'})
    add('hound-body','冥犬 · 胸背与前爪','角色',664,113,545,345,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      p('M909 230Q941 155 1051 176L1069 183Q1114 173 1136 206L1095 321 1053 340 974 367 856 312Z',g(962,176,995,322,'#240405','#53080b','#220201'),black,3)
      f('M991 181L1038 178 1057 191 1001 191 969 204 962 194ZM1072 187L1111 183 1075 196 1044 229Z','#660d0d')
      p('M1036 259Q1018 289 1040 311L1067 286 1062 325 1054 343 1029 339 1008 300Z','#420604')
      for(const [x,y] of [[721,356],[876,412]]){
        c.save();c.translate(x,y)
        p('M0 2Q7 -38 65 -54Q108 -62 127 -107L178 -72Q164 -30 121 -34Q75 -41 43 -6L25 2Z',g(28,24,53,-83,'#440302','#520809','#200003'))
        for(let j=0;j<4;j++){
          c.save();c.translate(11*j,Math.sin(j)*3)
          p('M0 0Q1 -13 15 -20Q8 -11 15 -5Q11 3 5 5Z','#640706','#1c0302')
          p('M0 1Q1 -5 7 0L2 10Z','#3f3738')
          c.restore()
        }
        c.restore()
      }
      c.translate(0,sin(t)*v*2)
      p('M955 195L998 221 1082 215Q1071 277 1038 281L1022 307 987 306 970 263 936 249Z','#400406')
      for(let j=0;j<7;j++){
        c.save();c.translate(888+j*17,242-j*3)
        p('M0 0L11 -10 26 0 11 13Z','#482610')
        c.restore()
      }
    },{rest:'伏地呼吸'})
    for(const [i,x,y,r] of [[0,852,156,-.1],[1,842,326,.28]]){
      add('hound-'+i,i?'冥犬 · 贴地休憩':'冥犬 · 抬首注视','角色',x-161,y-137,305,273,(c,t,k,v)=>{
        const [p,f,s,e,g]=pen(c)
        c.translate(x,y)
        c.rotate(r+(i?.035:.071)*sin(t)*v)
        if(i)c.scale(.92,.88)
        p('M-13 22L20 -11 80 37 38 86 3 58Z','#260102')
        p('M6 68L65 26 78 47 24 85Z','#100604')
        for(let n=0;n<4;n++)e(26+n*12,68-n*8,6,8,'#634316')
        p('M-37 -2L-42 -38Q-59 -49 -61 -91Q-35 -78 -21 -58L7 -71 4 -60 31 -75 24 -58 61 -63 49 -46 69 -41 55 -23 68 -15 51 -6 66 10 46 12 53 27 28 16 6 28 -25 61 -48 70 -54 52Z',g(-33,-47,63,14,'#690306','#620408','#220204'),'#0e0105',2)
        f('M-56 -79L-40 -45 -25 -47ZM27 -41L35 -58 10 -49 2 -30 -14 -16 -2 -19 -8 -11 23 -22 41 -12 20 -26Z','#820506')
        f('M-35 15L-45 55 -27 40 -30 41 -5 15 -26 21 0 2 -30 13Z','#740506')
        p('M7 -27Q20 -37 29 -58Q40 -35 29 -17L28 -31 18 -23 18 -33Z','#2d0204','#360003')
        f('M14 -25L26 -51Q33 -39 27 -22L23 -33Z',black)
        s('M-31 4L-10 -6 10 -14 M-34 2L-30 -8 -32 -28M33 -3L22 8 1 14 -18 42M-45 66L-35 63 -15 44','#2a0203',1.9)
        p('M-13 2L9 -7Q5 9 -13 6Z',black)
        e(-3,0,6,3.1*(1-.86*Math.pow(bell(t),11)),i?'#584346':'#4a605c',null,0,-.42)
        p('M-56 51Q-40 48 -43 64L-53 64 -60 58Z','#2c5619','#0d0408',1.3)
        s('M-58 54L-54 53','#588440',2)
        if(i){
          p('M-44 64L-28 58 -11 28 1 34 -22 60 -16 72Z','#120608')
          for(let n=0;n<3;n++)p('M'+(-20+n*6)+' '+(54-n*9)+'l8 1 -6 -8Z','#a28361')
        }
      },i?{nap:'小憩点头'}:{look:'竖耳抬头'})
    }
    add('cerberus','冥犬 · 正面头颅','角色',823,119,288,296,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      const pant=k==='pant'?bell(t*4)*v:0, alert=k==='watch'?bell(t)*v:0
      turn(c,986,227,-.17*alert)
      c.translate(-5*alert,-7*alert+pant*1.8)
      p('M951 276L1018 263Q1030 302 992 316L967 341 949 347 939 326Z','#280203',black,2)
      c.save();turn(c,974,296,-.074*pant)
      p('M948 329L959 326Q969 371 950 364Q936 363 943 349Z','#704000','#1a0a04',1.7)
      s('M952 335L952 356','#3f2006')
      p('M960 302L999 298Q1006 330 983 329L953 331Z','#41342d',ink)
      e(982,317,12,9,'#726854')
      c.restore()
      p('M927 244L940 209 955 210 967 191 989 199 1013 202 1039 220 1047 249 1038 278 1014 284 990 307 980 316 971 338 959 344 938 336 941 293 929 275Z',g(944,244,1024,322,'#710507','#510306','#1e0003'),'#210002',2)
      for(const [i,x,y,a] of [[-1,942,219,-.42],[1,998,231,.24]]){
        c.save();turn(c,x,y,i*.2*alert);c.translate(x,y);c.scale(i,1)
        p('M-6 -5Q20 -10 51 -26Q46 -2 14 17L-6 14Z',g(15,-15,19,13,'#810402','#470303'),'#260102',1)
        f('M6 3Q23 1 40 -17L30 -1 4 13Z','#310304')
        c.restore()
      }
      f('M951 212L963 225 969 210 974 239 1001 229 982 249 965 267 950 239Z','#750507')
      f('M945 292L945 325 967 331 967 309 985 282 963 295Z','#690205')
      p('M937 258L946 277Q935 276 937 258M971 280L992 266Q991 282 971 280Z',black)
      e(983-2*alert,275,5.7,2.2+alert,'#5a6d64',null,1,-.53)
      e(941-alert,270,1.2,3.9,'#505556',null,1,-.3)
      p('M940 329Q960 326 959 339Q953 345 941 341L937 336Z','#284520')
      f('M940 331L951 330 956 337 953 335 945 337 939 335Z','#3e6731')
      s('M951 251L958 277 967 281 985 260M966 267L972 253 987 245M942 253L952 275M988 280L996 274 1002 266M982 297L998 294 1014 277M957 285L960 290 967 289','#300102',1.4)
    },{pant:'吐舌喘气',watch:'侧头警戒'})
  }
  function desk(){
    add('throne','冥王座 · 三颅顶饰','陈设',1230,0,290,406,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M1321 333L1327 77 1296 57 1294 41 1411 -4 1502 132 1457 158 1457 321Z','#090806',black,4)
      p('M1346 332V122L1411 156 1448 168V313Z','#16120e')
      s('M1354 135L1422 165 1422 282M1355 145L1427 174M1357 161L1403 181M1357 172L1379 182',black,3)
      p('M1293 56L1393 20 1487 128 1455 150 1369 58 1308 83Z','#342914',black,3)
      s('M1298 62L1390 29 1488 133','#73634a',2)
      for(let j=0;j<3;j++){
        const x=[1352,1384,1421][j],y=[27,19,50][j]
        skull(c,x,y,.65,-.14)
        e(x,y-3,33,31,'#0c0a04ac',null)
        for(const a of [-9,8])e(x+a,y-6,2.6,3,'#920000',null)
      }
    })
    add('squire','冥王的空座','陈设',1690,303,152,167,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M1716 381L1780 336 1803 350 1819 436 1785 457 1740 430Z','#302413',black,3)
      e(1794,371,20,41,'#57451d','#190b06',2,-.4)
      e(1770,399,35,18,'#670a04')
      s('M1717 430L1747 414 1723 378 1759 359 M1784 451L1775 416 1813 396 1819 435','#1f5349',6)
    })
    add('dispatch','冥王案 · 石雕台座','陈设',1040,147,518,442,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M1067 268C1093 150 1284 176 1513 378Q1539 390 1523 441L1511 451 1504 501C1400 565 1137 516 1086 455Z','#0a0609',black,3)
      for(let j=0;j<3;j++){
        const x=1106+j*132,y=483+j*24
        e(x,y,35,12,'#241f18',ink,2,.2)
        s('M'+(x-31)+' '+(y-4)+'q9 -13 17 1t30 7l6 -8 11 -2','#0c0907',1.8)
      }
      p('M1069 315C1116 435 1407 407 1516 391L1502 492C1411 550 1135 516 1088 445Z','#211b17',black,4)
      p('M1069 330C1111 439 1431 458 1490 409L1491 456C1421 514 1127 469 1078 394Z','#090608',black,3)
      s('M1084 407C1156 491 1399 528 1500 471','#030204',8)
      s('M1083 439C1164 527 1438 542 1504 488','#0c0809',5)
      for(let j=0;j<5;j++){
        c.save();c.translate(1093+j*33,386+Math.sqrt(j)*32);c.scale(1,.95)
        skull(c,0,0,.37,.4)
        f('M-20 -21H21V19H-20Z','#05030bc9')
        c.restore()
      }
      for(let j=0;j<9;j++){
        s('M'+(1247+j*11)+' 448l4 5 -6 17 14 1 -6 -13 -12 -5','#221619',2)
      }
      p('M1067 264C1086 156 1329 246 1515 380C1411 451 1040 412 1067 264Z','#140e0f',black,6)
      s('M1072 246Q1018 401 1384 409L1468 389','#211d18',4)
      for(let i=0;i<5;i++)e(1267+i*16,374+i*2,13,5,'#422e11',black,1.1,.24)
    })
    add('hades','冥王 · 伏案批阅','角色',1182,170,252,218,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      p('M1214 324L1233 255 1277 220 1323 225 1370 247 1409 313 1375 349 1281 352Z','#5a5750',black,2)
      c.translate(0,1.8*v*sin(t))
      for(let i=0;i<2;i++)e(1274+72*i,267,33,24,g(1284,250,1284,289,'#727272','#3e3f45','#262328'),ink,2,i?.33:-.33)
      p('M1276 229L1365 324 1344 356 1263 344 1254 309 1272 287Z','#570001')
      p('M1262 280Q1304 315 1357 300L1355 314 1318 320 1262 301Z','#392712')
      p('M1246 208L1263 215 1252 251 1238 267 1225 253 1223 233Z','#a79989')
      e(1236,238,9,9,'#744322')
      for(let j=0;j<6;j++)e(1245+j*2.5,209+j*7,4,9,'#73080b',black,.8,-.4)
      p('M1357 291L1387 276 1404 304 1369 349 1334 358 1315 340 1346 321 1360 309Z','#565757')
      s('M1355 299L1385 282M1363 313L1392 324','#80531f',5)
      for(let i=0;i<4;i++)s('M'+(1342+i*6)+' 331l-18 17','#303034',2)
      c.save()
      turn(c,1304,242,.048*sin(t)*v)
      p('M1275 229L1291 197 1346 206 1368 225 1340 241 1310 239 1305 254 1291 264Z','#241726',black,3)
      p('M1288 218L1318 220 1312 243 1302 253 1285 240Z','#4a4441')
      for(let j=0;j<5;j++)e(1282+j*8,222-j*2,4,3,j%2?'#7b0001':'#886716')
      s('M1285 229L1297 225M1297 235L1291 237',ink,2)
      for(let i=0;i<3;i++){
        s('M'+(1287+i*12)+' 243q-14 10 8 31t-18 42','#070407',15)
        s('M'+(1287+i*12)+' 243q-14 10 8 31t-18 42','#291d2c',10)
      }
      c.restore()
    },{read:'垂首批阅'})
    add('quill','冥王的羽笔','角色',1136,191,167,200,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      turn(c,1249,272,.1*sin(3*t)*v)
      p('M1239 272L1200 316 1209 336 1234 331 1255 297Z','#67605e')
      p('M1202 248Q1194 271 1216 318Q1220 258 1202 248Z','#774215')
      s('M1203 249L1227 342','#542a07',2)
      s('M1223 285L1248 301','#83581e',5)
    },{write:'落笔签字'})
    add('papers','待批卷宗与墨水','陈设',1047,150,448,290,c=>{
      const [p,f,s,e,g]=pen(c)
      for(let i=0;i<8;i++){
        c.save();c.translate(1120+(i%2)*34,187+Math.floor(i/2)*14)
        p('M0 -8L39 6 37 19 -2 7Z','#3c3128',black,.9)
        e(38,12,6,7,'#41362c',ink,.9,.24);e(38,12,3,3,null,ink,.6)
        c.restore()
      }
      p('M1134 291Q1147 210 1175 187L1174 207 1160 228 1173 216 1161 256Z','#786309')
      s('M1170 196L1138 275','#39260f',1.4)
      for(let j=0;j<2;j++){
        c.save();c.translate(j?1376:1153,j?391:322)
        if(j){c.rotate(.36);c.scale(.82,.87)}
        for(let n=0;n<=17;n++) {
          c.translate(sin(n*.17)*1.8,-2.9)
          p('M-44 2L2 -25 44 -5 -3 25Z',n===17?'#74695e':n%2?'#483b30':'#392c22','#251914',.7)
        }
        c.restore()
      }
      p('M1173 366L1238 338 1267 374 1207 394Z','#665f51')
      p('M1413 381L1408 358 1416 339 1416 333 1433 331 1440 348 1442 370 1433 384Z',black)
      e(1425,337,9,4,'#16212c')
      s('M1433 346L1437 367','#142238',4)
    })
  }
}

// -scene house-dialogue

// +scene asphodel
scenes.asphodel=function(add){
 const {hinge,poly,cut,wave,tau,zagreus}=underworldBattle
 const ink='#190a09',fire='#fe4710',gold='#ffd342',ash='#542c23'
 const at=(c,x,y,s,a,draw)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);draw();c.restore()}
 function chips(c,r,x,y,w,h,n,col,d=8){
   for(let i=0;i<n;i++){
     const u=x+r()*w,v=y+r()*h,s=(.2+r())*d
     poly(c,[u,v,u-s*.18,v-s*r(),u+s*.8,v-s*r(),u+s,v-s*.2,u+s*r(),v+s*.46],col,null)
   }
 }
 function skull(c,x,y,s,a,col,bg=ink){
   at(c,x,y,s,a,()=>{
     cut(c,'M-14 0Q-21 -18 -5 -19Q15 -22 16 -7L13 3L15 6L9 9L5 16L-5 15L-7 11L-13 9L-16 4Z',col,bg)
     path(c,'M-13 -9L-8 -17L6 -18L10 -14L0 -15L-13 -6M-5 11L3 13L4 15L-4 14','#ffdc8f38')
     path(c,'M-12 -4L-5 -6L-3 2L-7 5L-12 3ZM2 2L4 -6L12 -7L10 1L6 5ZM-4 9L0 4L2 10ZM4 -18L1 -14L4 -10L-2 -14ZM-7 9L-4 16L-4 11L0 16L1 12L4 16L7 9L7 16L-5 17Z',bg)
   })
 }
 add('magma','地下熔流','地形',0,0,1920,1080,c=>{
   c.fillStyle=linear(c,130,300,1780,692,['#320703','#dc2509','#f42f0a','#ff961c','#ff3c08'])
   c.fillRect(0,0,1920,1080)
   glow(c,161,293,310,205,'#f01a00')
   path(c,'M0 746L195 770L1786 362L1920 472L1920 610Q1900 734 1790 761L1831 739Q1728 864 1622 881L1686 872Q1491 893 1374 924L1400 899L1238 1038Q1143 1056 821 1088L876 1070Q630 1100 447 1035L229 993L247 1008L0 840Z',linear(c,83,891,1800,831,['#ab2c12','#fff36c','#ffc421']))
   path(c,'M0 0H1920V535L1866 625L1913 589L1737 777L1642 825L1488 839L1244 955L1156 978L1168 965Q1050 1052 783 1052C499 1049 312 1029 117 892L47 878L86 867L0 799Z',linear(c,0,725,0,1050,['#160908','#521403']))
   path(c,'M0 0H330L113 576L0 760ZM1590 0H1920V389Z',linear(c,0,0,0,278,['#a91304','#ff2404','#760906']))
   chips(c,rand(22),0,0,1920,1080,1600,'#7d120512',19)
 })
 add('basalt','龟裂的玄武岩','地形',62,0,1858,1030,c=>{
   const r=rand(381)
   const shape='M94 559L217 204L750 -16L1558 -28L1920 262V506L1809 641L1603 762L932 986L482 990L99 811Z'
   cut(c,shape,linear(c,863,22,870,946,['#191623','#42202a','#211925','#31140f']),ink,6)
   c.clip(new Path2D(shape))
   glow(c,952,415,737,490,'#c86455')
   glow(c,344,621,340,212,'#211f2c')
   glow(c,1381,103,365,196,'#252037')
   for(let y=30;y<913;y+=27)for(let x=85;x<1930;x+=48){
     const a=x+r()*50,b=y+r()*14
     at(c,a,b,.56+r(),r()*.8-.4,()=>{
       const w=7+r()*18
       poly(c,[-28,0,-w,-12,-6,-15,10,-10,w,-14,29,1,w-6,10,1,15,-9,11,-25,9],r()>.5?'#0f030d22':'#c18d7f12','#0f040a52',1.2)
       poly(c,[-29,0,-23,8,-10,10,-6,14,-25,10,-29,5,-35,8], '#16010582',null)
       poly(c,[6,11,14,8,23,1,17,9], '#e88e7828',null)
     })
   }
   for(const [x,y,s] of [[474,438,.8],[1192,554,.72],[1475,306,1],[866,506,1.5],[805,124,.6]]){
     at(c,x,y,s,0,()=>{
       for(let i=0;i<26;i++){
         at(c,0,0,.7+r(),r()*tau,()=>{
           const l=40+(s===1.5?58:110)*r()
           poly(c,[0,-14,25,-8,l*.68,0,l,11,l*.71,4,l*.45,8,26,6,55,25],s===1.5?'#2b0d0b99':'#1b050872',null)
           poly(c,[0,-8,20,-13,l*.75,-6,l,8,l*.79,-4,32,0],s===1.5?'#b8644e':'#21090d67','#1c050c91',1)
         })
       }
     })
   }
   for(const [x,y,s] of [[881,494,1],[630,614,1.16],[419,727,.95]]){
     at(c,x,y,s,0,()=>{
       cut(c,'M-135 -4L-86 -31L-95 -60Q-68 -51 -50 -48L-42 -57L45 -48L104 8L121 46L89 62L59 43L4 73L-82 14L-123 16Z',linear(c,50,-49,-63,60,['#7c4132','#e47f54','#8a4333']),ink,3)
       path(c,'M-141 -7L-89 -33L-107 -61L-96 -58L-65 -31L-67 -18L-80 -17L-94 6L-111 2ZM-31 1L-30 -27L11 -37L-15 -23ZM36 -34L70 -26L104 2L120 41L96 46L77 18L61 12L69 9ZM-35 49L-58 34L-40 31L-17 34ZM-61 -40L-48 -45L-53 -24Z',ink)
       chips(c,r,-92,-41,166,79,36,'#4e1b147d',4)
     })
   }
   chips(c,r,92,25,1800,830,3300,'#1e0e164d',3.4)
 })
 function stele(c,x,y,s,a,col){
   at(c,x,y,s,a,()=>{
     cut(c,'M-39 59L-49 -26L-34 -59L5 -78L37 -59L47 -35L41 57Z',col,ink,3)
     cut(c,'M-35 -24L-32 -48L4 -65L38 -45L42 42L8 68L-29 59Z','#12060a4f',ink,1.4)
     cut(c,'M-27 -16L-22 -45L5 -57L30 -37L32 59L-17 66Z',col)
     cut(c,'M-15 20L-11 5L16 2L21 44L-11 53ZM-8 16L11 10L14 41L-6 43Z',null,ink,1)
     path(c,'M-4 22l9 -2l-4 11l5 2l-6 8M8 23L10 37M-26 -27L-14 -9L-24 -11M18 -8L31 -19',null,ink,1.6)
     skull(c,4,-26,1.06,.11,col==='#25171a'?'#664432':'#85412b')
     for(let i=0;i<4;i++)oval(c,-22+i*15,-1,2,3,ink)
     path(c,'M-43 40L-45 -26L-32 -50L-35 -26ZM-19 -46L4 -61L26 -45L0 -55Z','#87372549')
   })
 }
 add('catacombs','骸骨回廊','建筑',0,0,1920,491,c=>{
   const r=rand(501)
   for(let i=0;i<4;i++)at(c,7+i*134,371-i*138,1,0,()=>{
     cut(c,'M-70 90Q-52 -208 22 -252L124 -306L138 -277L87 -236L227 -36L213 4Q90 -124 73 -221L52 -194L26 -107L11 31Z',linear(c,9,-222,36,1,['#372016','#171010','#482014']),ink,3)
     path(c,'M-24 -113L0 -215L15 -220L3 -190ZM50 -258L99 -282L83 -267L62 -260L72 -271ZM12 -104L20 -133L23 -110Z',ink)
   })
   cut(c,'M83 477L165 209L722 -40H1609L1920 205V384L1556 82L774 45L302 348Z','#130506')
   for(let i=0;i<17;i++)stele(c,646+55*i,47-94*Math.sin(i*.3),1.18,.06,'#2c1820')
   cut(c,'M1545 0L1616 31L1660 0L1721 91L1782 15L1845 111L1799 191L1595 54Z',fire)
   for(let i=0;i<5;i++)at(c,1692+i*35,52+i*21,.9,0,()=>{
     cut(c,'M-31 -171L-25 -80L-48 -47L-3 15L-9 77L14 80L12 20L31 -3L16 -123Z','#1f0b09',ink,3)
     path(c,'M-15 -108L-10 -66L-34 -44L-1 4L-25 -42L0 -60L-3 -100Z','#8b321e')
   })
   for(let j=0;j<2;j++)for(let i=0;i<8;i++)stele(c,194+i*90-j*30,322-i*53-j*78,1.42,-.2-r()*.14,j?'#231217':'#41201b')
   glow(c,618,127,440,148,'#e359172b')
   for(let i=0;i<64;i++){
     const x=110+11*i,y=409-(x-110)*.55
     at(c,x,y,.6+r(),r()*.4-.2,()=>{
       const h=15+r()*34
       poly(c,[-13,13,-9,-h*.8,-3,-h,3,-h*.9,8,-9,15,2,8,15],r()>.5?'#361918':'#251113')
       poly(c,[-7,10,-8,-h*.8,-1,-h,-2,-h*.8,-4,8],'#703b2b70',null)
     })
   }
   for(const [x,y] of [[440,266],[668,146]])for(let i=0;i<31;i++)skull(c,x+r()*54+(30-i),y-58+i*1.9,.4+.47*r(),r()-.5,i%2?'#9e3d17':'#d3702c')
   chips(c,r,172,0,630,305,260,'#1507057f',5)
 })
 function altar(c,x,y,s,col){
   at(c,x,y,s,0,()=>{
     cut(c,'M-54 91L-51 -13L-38 -76L30 -84L45 -8L60 76Z','#27130e',ink,3)
     for(let i=0;i<4;i++)at(c,(i-1.6)*16,-24+Math.abs(2-i)*6,1,0,()=>{
       cut(c,'M-6 10L-4 3L5 0L7 17L4 39L9 44L6 57L3 81L17 91L17 100L9 99L5 94L-4 90L-5 53L-8 37L-5 26Z',col)
       skull(c,0,-4,.65,.26,col)
     })
     cut(c,'M-52 17Q-3 45 50 13L53 31Q0 64 -53 31ZM-41 -60Q-2 -34 42 -54L37 -69L-29 -77Z',col,ink,3)
     cut(c,'M-46 -34L-40 -80L-7 -105L27 -88L41 -47L18 -28L-16 -15Z','#3b2720',ink,3)
     path(c,'M-40 -63L-10 -93L9 -86L27 -65L0 -60L-28 -33Z',ink)
     oval(c,18,-76,3,2,'#fb3912')
   })
 }
 add('north-ossuary','殉葬台','建筑',382,0,139,162,c=>altar(c,445,62,1,'#a24b2e'))
 add('east-ossuary','祭骨柱','建筑',1636,304,138,201,c=>altar(c,1705,412,.86,'#725744'))

 // Oblique pools. Each contour has a steady shoreline and a moving, scalloped interior.
 function pool(id,name,x,y,sw,sh,seed){
   add(id,name,'熔岩',x-sw*1.51,y-sh*1.86,sw*3.02,sh*3.72,(c,t,k,p)=>{
     const r=rand(seed),a=wave(t)*p
     c.translate(x,y);c.scale(sw,sh)
     glow(c,0,0,1.5,1.83,'#ff3903')
     const colors=['#de2607','#ff6514','#ff9b0c','#ffdd20','#fff369','#ffffaa']
     for(let j=0;j<6;j++){
       const points=[],d=1-j*.118
       for(let i=0;i<96;i++){
         const theta=i*tau/96,q=d*(.93+r()*.115+.047*wave(t*2+i*.12+j*.2)*p)
         points.push(q*Math.cos(theta)+a*.018*j,q*Math.sin(theta)+wave(t+i*.03)*.02*p)
       }
       poly(c,points,colors[j],null)
       for(let i=0;i<20;i++){
         const angle=tau*r()
         oval(c,d*(.18+r())*Math.cos(angle)+a*.03,d*Math.sin(angle),.02+r()*.15,.02+r()*.118,colors[j],null,1,r()*.8-.4)
       }
     }
     for(let i=0;i<44;i++){
       const theta=r()*tau,d=.42+r()*.58,u=Math.sin(theta)*d+a*.042,v=Math.cos(theta)*d+a*.02
       const color=colors[i%4],w=.028+r()*.086
       oval(c,u,v,w,w*.67,color,null,1,r()*.9-.45)
       oval(c,u,v+.037,w*.78,w*.33,colors[3+i%3])
     }
     for(let i=0;i<13;i++){
       const a=r()*1.9-.95,b=r()*.93-.4,u=(3*t+r())%1
       oval(c,a,b-u*.54*p,.02*(1-u),.06*(1-u),i%2?fire:'#fff795')
     }
   },{surge:'熔浆起伏'})
 }
 pool('west-vent','西侧熔池',789,233,164,73,34)
 pool('east-vent','东侧熔池',1494,129,145,65,51)
 pool('near-vent','栅栏后熔池',597,687,154,62,10)
 pool('seep','岩缝渗流',1655,346,130,39,87)
 add('slag','熔岩石丘','地形',772,21,272,196,c=>{
   const r=rand(43)
   for(const [x,y,s,a] of [[891,56,1.13,-.2],[958,69,.83,.45],[993,88,.67,.72],[830,103,.82,-.62],[855,97,.78,.53],[975,103,.76,.37],[942,95,.82,-.27],[860,78,.8,.14],[909,125,.88,.14]]){
     at(c,x,y,s,a,()=>{
       cut(c,'M-33 11L-21 -9L21 0L39 24L42 57L29 61L21 34L17 21L12 72L-11 78L-2 21L-11 26L-29 53L-42 51Z',linear(c,-34,0,35,13,['#d39a6a','#924522','#40231a','#a28574']),ink,3)
       cut(c,'M-38 4Q-34 -11 3 -9Q39 -9 37 4L33 17L15 21L1 27L-22 16Z','#a73b12',ink,2)
       path(c,'M-36 1L-15 6L12 6Q32 4 36 -2L34 15Q18 14 7 23L-7 21L-16 14L-32 12Z','#ff7b1e')
       path(c,'M-23 9L-13 9L1 15L16 11L34 12L29 16L12 19L3 25L-6 24Z','#ffec73')
       path(c,'M-26 33L-27 44L-34 51L-39 46L-32 30ZM25 24L32 32L34 46L29 42Z','#ff7b19')
       chips(c,r,-26,11,54,32,12,'#250d0b9e',2)
     })
   }
   for(let i=0;i<130;i++){
     const x=872+(r()+r()-1)*82,y=168+(r()+r()-1)*35
     at(c,x,y,.36+r(),r()*tau,()=>{
       cut(c,'M-8 -2L-4 -7L5 -5L8 2L2 7L-6 5Z',i%2?'#764136':'#673635',ink,.7)
       path(c,'M-8 -2L-3 -6L5 -4L2 -1Z','#ae6a5e')
     })
   }
 })
 function enemyHealth(c,x,y,w,hp){
   c.translate(x,y)
   cut(c,'M-11 -4L0 -12L10 -5L8 5L0 11L-11 6Z','#231a17',gold,1)
   skull(c,0,0,.51,0,'#f6ebdd')
   oval(c,-3,-1,1.3,1.6,'#f44');oval(c,3,-1,1.3,1.6,'#f44')
   cut(c,'M18 -21L32 -21L32 -15Q31 -8 25 -7Q18 -9 18 -15Z',linear(c,17,-20,31,-8,['#fff9bb','#261713','#7c5e31']),'#e8e3ce',1.3)
   c.fillStyle='#0d0807';c.fillRect(13,-6,w+4,12)
   c.fillStyle='#611209';c.fillRect(15,-4,w,8)
   c.fillStyle='#ffe70f';c.fillRect(15,-3,w*hp,6)
   c.strokeStyle='#dfd4c3';c.lineWidth=1;c.strokeRect(14,-5,w+2,10)
 }
 add('wraith-bar','投弹者护甲','界面',368,145,176,54,c=>enemyHealth(c,387,177,130,.24))
 add('bomber','投弹者','敌人',420,191,150,180,(c,t,k,p)=>{
   const a=wave(t)*p
   c.translate(491+3*a,284+4*a)
   cut(c,'M-19 -3L-17 16L5 15L12 36L22 48L17 22L10 11L2 13L0 -8Z','#82201b','#fff731',2)
   c.save();hinge(c,6,-25,.3*a)
   cut(c,'M2 -26L16 -34L28 -44L44 -41L38 -34L46 -24L42 -13L34 -20L33 -26L25 -13L19 -18L21 -31L6 -18Z','#bb1a12','#fff321',2)
   path(c,'M24 -37L36 -41L33 -36L39 -23L30 -30L23 -24Z','#ff6018')
   c.restore()
   cut(c,'M-28 -12Q-26 -36 0 -48L15 -45L18 -39L5 -15L8 0L4 9L-19 11L-16 6L-23 4L-24 14L-30 8L-26 2L-32 -3Z','#9f1b15','#fff520',2.4)
   path(c,'M-20 -32L-5 -43L9 -44L6 -40L-5 -35L-14 -34L1 -33L-9 -17L-18 -15L-21 -4L-27 -8L-22 -15ZM-21 0L-12 -2L-13 7L-18 5ZM-5 -14L3 -13L3 1L0 6Z','#ff5312')
   path(c,'M-26 -13L-21 -20L-14 -12L-21 -8ZM-22 2L-19 -4L-14 -2L-16 2ZM4 -13L-6 -9L-3 5L-8 11L-2 10Z','#3d0b15')
 },{pitch:'扬臂投掷'})
 for(const [id,name,x,y] of [['shade-one','亡魂甲',310,272],['shade-two','亡魂乙',349,249]]){
   add(id,name,'敌人',x-36,y-88,72,134,(c,t,k,p)=>{
     let v=wave(t+(id==='shade-one'?0:.2))*p
     c.translate(x+v*2,y-5*v)
     path(c,'M-9 29Q-12 18 -12 -6L-5 -30Q-9 -68 4 -64Q11 -62 4 -34Q16 -12 12 4L9 18L7 8L-1 26L-3 14L-16 30Z',linear(c,0,-41,0,24,['#ff4d07','#f32707','#5d0903']))
     path(c,'M-7 -14L-3 -27L-3 -5L-6 12L-5 -13M2 -19L6 -6L7 7L2 1','#a91e0b')
     oval(c,3,-44,6,12,ink,null,1,.22);oval(c,6,-47,1.7,2.4,fire);oval(c,1,-44,1.6,2.4,fire)
   },{haunt:'游荡'})
 }
 function coffin(c,x,y,s){
   at(c,x,y,s,0,()=>{
     const bronze=linear(c,0,13,12,174,['#241311','#44281d','#945338','#35221d'])
     cut(c,'M-8 43L86 -6L294 77L276 147L186 197L17 118Z',bronze,ink,3)
     cut(c,'M-5 45L95 -3L283 79L181 130Z','#1e0a06',ink,2)
     path(c,'M-4 44L89 1L104 99L45 68Z','#2d0e0a')
     for(let j=0;j<2;j++)at(c,j?287:0,j?79:44,1,0,()=>{
       c.transform(j?-.59:1,j?.45:.48,0,1,0,0)
       cut(c,'M1 4L177 4L177 57L11 56Z','#382118','#160906',4)
       cut(c,'M15 14H168L164 49L21 46Z','#342127','#b5682a',2)
       path(c,'M2 6H180V12H41L21 9L1 10M24 43L51 33L36 41H113L162 26L147 40L160 45H24Z','#ce7d37')
       path(c,'M44 17L35 19L50 31L53 19L104 19L136 27L155 19L167 27V14Z','#120705')
     })
     for(const [a,b] of [[0,44],[277,78],[178,140]]){
       at(c,a,b,.86,0,()=>{
         cut(c,'M-14 7L-12 25L4 61L16 66L13 54L21 19L19 3Z','#72605b','#251615',2)
         path(c,'M-11 9L-3 26L6 21L18 15L7 27L9 46L1 30L-8 24ZM6 52L12 60L14 48L8 43Z','#2c2023')
         skull(c,2,8,.91,.06,'#b48f70')
         oval(c,3,3,12,7,'#d37b15');oval(c,0,0,4,4,'#ffd662')
       })
     }
     at(c,92,113,1.1,.43,()=>{
       cut(c,'M-35 -20L-18 -5L1 -26L29 -15L24 8L11 23L-7 27L-27 9Z','#4e3123',ink,2)
       skull(c,0,0,1.12,0,'#775446')
       oval(c,7,-1,4,4,'#f78413');oval(c,-7,0,3,5,'#f98415')
     })
   })
 }
 add('sarcophagus','西侧石棺','建筑',226,234,356,239,c=>coffin(c,258,257,1))
 add('grave','东侧石棺','建筑',1439,392,304,226,c=>coffin(c,1476,417,.91))
 add('scorch','灼烧轨迹','特效',1090,156,691,214,(c,t,k,p)=>{
   const a=wave(t)*p,r=rand(4754)
   glow(c,1448,255+7*a,328,90,'#c58949a2')
   for(let i=0;i<180;i++){
     const q=r()*tau,d=r()*.78+.44,x=1554+Math.sin(q+a*.11)*135*d,y=263+Math.cos(q+a*.11)*56*d
     oval(c,x,y,3+r()*27,1+r()*5,i%3?'#9c102830':'#5e081430',null,1,a*.1-q*.13)
   }
   chips(c,r,1195+a*25,214,422,82,160,'#e3a25b45',4)
 },{trail:'残焰'})
 add('bird','骷髅头','敌人',1380,44,225,220,(c,t,k,p)=>{
   const a=wave(t)*p
   c.translate(1492,162-5*a)
   for(let i=0;i<2;i++){
     c.save();hinge(c,i?15:-5,-2,(i?1:-1)*a*.25)
     if(i)c.transform(-1,0,0,1,15,3)
     cut(c,'M-15 -8L12 4L3 13L-8 33L-5 38L-11 47L-20 43L-42 49L-37 44L-52 43L-48 39L-24 39L-16 33L-6 17L-19 10Z','#ebe7dc','#fff958',1.4)
     path(c,'M-16 1L5 6L-7 18L-11 8L-17 11M-30 41L-14 35L-10 24L-12 39Z','#30202b')
     c.restore()
   }
   cut(c,'M-33 0Q-37 -48 10 -57Q61 -65 65 -31L62 -21Q56 15 13 6L7 16L-11 11L-20 13Z','#6b628a','#fff45d',2.5)
   path(c,'M0 -48L9 -57L-3 -23L-14 -9L-13 -20L-24 -1L-22 11L-7 4L-2 7L8 -5L27 -42L28 -31L17 -9L5 2L15 2L40 -17L49 -40L51 -30L47 -15L29 0L49 -6L60 -27L55 -1L40 8L-18 12L-29 5L-32 -16Z',ink)
   path(c,'M-29 -29L-13 -43L-14 -21L-12 -12L-16 -9L-15 -1L-25 0L-27 5L-29 -16L-35 -11Z','#fff6f9')
   c.save();hinge(c,-28,-23,.29*a)
   cut(c,'M-52 -35L-57 -61L-53 -70L-50 -47L-45 -77L-41 -73L-44 -53L-33 -78L-31 -69L-39 -37L-21 -54L-12 -45L-24 -12L-35 -6L-41 10L-46 2L-61 9L-68 2L-62 -27Z','#e8b4ce','#ffef3c',2)
   path(c,'M-50 -40L-61 -57L-50 -45L-54 -26L-46 -33L-32 -38L-33 -27L-39 -17L-35 -10L-52 0L-63 8L-67 -10L-58 -31Z','#382235')
   poly(c,[-63,-14,-55,-8,-50,-6,-52,-14],fire,null);poly(c,[-48,-7,-41,-15,-39,-8,-46,-6],fire,null)
   c.restore()
   chips(c,rand(13),-17,-57-a*5,60,49,24,'#c51209',7)
 },{step:'抬爪'})

 // Flame, soot and shrapnel have the same ignition but separate ballistic paths.
 const clips={erupt:'爆燃',smolder:'余烬'},flare={link:'eruption'}
 function detonation(t,k,p){
   const fade=(1-Math.cos(t*tau))*.5*Math.min(1.23,p)
   return {dx:wave(t)*p,dy:fade*(k==='erupt'?-43:26),scale:1-fade*(k==='erupt'?.29:.68),fade}
 }
 add('heat','烈焰反光','特效',554,21,994,621,(c,t,k,p)=>{
   const {scale}=detonation(t,k,p)
   c.globalCompositeOperation='lighter'
   glow(c,1029,355,485*scale,277*scale,'#ff8035a0')
   glow(c,1050,443,268*scale,187*scale,'#e75b0bd8')
 },clips,flare)
 add('blast','爆炸火团','特效',693,10,705,620,(c,t,k,p)=>{
   const r=rand(6742),{dx,dy,scale}=detonation(t,k,p)
   c.translate(1047+dx*5,362+dy)
   c.scale(scale,scale)
   glow(c,0,-31,329,248,'#ff5505')
   glow(c,-2,-29,302,249,'#ff8101')
   for(let i=0;i<43;i++){
     const a=i*tau/43,q=1-.5*r(),d=36+r()*47,x=Math.cos(a)*154*q*1.32,y=-36+Math.sin(a)*125*q+dx*4*Math.sin(i)
     const g=c.createRadialGradient(x,y,1,x,y,d)
     g.addColorStop(0,'#ffce12');g.addColorStop(.62,'#fc6c19ce');g.addColorStop(1,'#ff300000')
     oval(c,x,y,d,d,g)
   }
   path(c,'M-208 28Q-212 -89 -161 -109Q-121 -168 -70 -145Q7 -218 121 -154L173 -106Q226 -89 193 -36L165 27Q169 74 87 93L25 116Q-29 146 -70 101L-135 68Z',linear(c,-202,0,144,12,['#fc7b23','#ff9229','#ffc31a','#ff951a']))
   for(let j=0;j<2;j++){
     for(let i=0;i<40;i++){
       const a=i*tau/40+.18*j+dx*.035,ang=a+1.5+dx*.17,d=10+31*r(),w=.76+r()*.25,span=(j?.69:1)
       const x=Math.cos(a)*211*w*span+dx*Math.sin(i*2)*4,y=-33+Math.sin(a)*145*w*span+dx*3*Math.cos(i)
       const g=c.createRadialGradient(x,y,1,x,y,d*1.5)
       g.addColorStop(0,'#fffa6f');g.addColorStop(.43,'#ffbb27');g.addColorStop(.72,'#ff6612a9');g.addColorStop(1,'#ff482600')
       oval(c,x,y,d*1.5,d*1.5,g)
       at(c,x,y,d/30,ang,()=>{
         path(c,'M-29 8Q-25 -26 -3 -24Q32 -28 28 12Q15 -6 -2 8L-17 0L-14 8Z',i%3?'#ffef50':'#fff178')
         path(c,'M-23 4Q-9 -26 21 -12Q15 -16 13 -1L4 -4L-4 1Z','#fffaa8')
         if(i%3)path(c,'M-18 -18Q4 -41 19 -22Q0 -31 -18 -18','#ffe327')
       })
     }
   }
   for(let i=0;i<68;i++){
     const a=r()*tau+dx*.06,q=r(),x=31+Math.cos(a)*121*q,y=-26+Math.sin(a)*117*q,d=10+r()*38
     const g=c.createRadialGradient(x,y,0,x,y,d*1.44)
     g.addColorStop(0,'#ffffea');g.addColorStop(.4,'#fffebf');g.addColorStop(.67,'#fff972e9');g.addColorStop(1,'#ffdb2100')
     oval(c,x,y,d*1.44,d*1.44,g)
   }
   glow(c,55,-40,160,193,'#ffffeb9c')
   glow(c,-86,-7,97,75,'#ff5a1ff6')
   glow(c,-86,-13,74,70,'#ff7822')
   for(let i=0;i<42;i++){
     const q=r(),d=5+15*r(),x=65+Math.sin(i)*116*q+dx*4,y=-36+Math.cos(i)*123*q
     oval(c,x,y,d,d,'#ffffe93b','#ffdd334a',2.4)
     glow(c,x-2,y-3,d,d,'#ffffdeb5')
   }
   for(let i=0;i<11;i++){
     const x=7+r()*45,y=46+i*4,d=19+r()*14
     glow(c,x,y,d*2,d*2,'#fff875');oval(c,x,y,d,d,'#ffffacaa')
   }
 },clips,flare)
 add('smoke','烟尘','特效',700,0,675,431,(c,t,k,p)=>{
   const r=rand(102),{dx,dy,scale,fade}=detonation(t,k,p)
   c.translate(1043+dx*14,234+dy-40*fade)
   c.scale(.88+.12*scale,1)
   c.globalAlpha=.75+fade*.12
   for(let i=0;i<85;i++){
     const x=r()*290-154,y=r()*78-39+Math.sin(x*.04)*13+aNoise(i),d=24+r()*37
     function aNoise(j){return dx*Math.sin(j)*6}
     const g=c.createRadialGradient(x,y,1,x,y,d)
     g.addColorStop(0,i%3?'#542d3359':'#ffeac373');g.addColorStop(.68,i%3?'#fffad21c':'#e4c3b03b');g.addColorStop(1,'#ffcdae00')
     oval(c,x,y,d,d,g)
   }
   for(let i=0;i<21;i++){
     const q=i*.05,x=-143+q*310,y=3-52*Math.sin(q*Math.PI)+25*r()+Math.sin(i*.7)*12+dx*5*Math.sin(i),d=24+r()*39
     glow(c,x,y,d*1.23,d*1.24,'#fffebf')
     glow(c,x,y+12,d,d,'#fff6ce')
     glow(c,x+6,y+30,d*.8,d*.7,'#78414257')
   }
   chips(c,r,-206,2,429,67,115,'#41212770',2.24)
 },clips,flare)
 add('sparks','迸射火星','特效',642,0,815,668,(c,t,k,p)=>{
   const r=rand(751),{dx,scale,fade}=detonation(t,k,p)
   c.translate(1049,337)
   c.save();c.scale(scale,scale)
   for(let i=0;i<17;i++){
     const a=r()*2.8-1.48,d=(i%2?148:182)+r()*50,len=12+r()*64
     at(c,0,0,1,a+dx*.03,()=>{
       glow(c,0,-d,8,len,'#ff8e0a')
       poly(c,[-2,-d,0,-d-len*.37,3,-d,0,-d+len],i%3?'#fff283be':'#fff9bd',null)
     })
   }
   for(const a of [.18,.28,-.29])at(c,0,0,1,a+dx*.035,()=>{
     const d=a===.18?239:203
     glow(c,0,-d+28,12,72,'#f30')
     glow(c,0,-d+15,6,58,'#ffb211')
     poly(c,[-2,-d,0,-d-8,3,-d,0,-d+75],a===.18?'#fffccd':'#ffbe29',null)
   })
   c.restore()
   for(let i=0;i<71;i++){
     const q=r(),s=(t*2+r())%1,v=.7+r()*.6,
       x=(r()-.59)*75+q*q*70+dx*(r()-.5)*32+fade*54*(v-.74),
       y=q*202+(r()-.45)*44+fade*(s-.65)*168
     const d=.4+3*r()**3
     oval(c,x,y,d,d*(1+r()),i%4?'#ae1409':'#fd4d17',null,1,3.2*r())
   }
 },clips,flare)
 add('player-shadow','扎格列欧斯投影','角色',908,460,227,146,(c,t,k,p)=>{
   const q=(1-Math.cos(t*tau))*.5*Math.min(1.5,p)
   c.translate(k==='dash'?q*30:-q*5,-9*q)
   path(c,'M968 502L993 503L1000 516L1025 520L1007 521L1023 530L1031 529L1020 539L995 522L982 532L989 520L965 510L973 519L947 499L960 503Z','#160808ce')
   glow(c,991,515,66,19,'#150603')
 },{brace:'掩面格挡',dash:'弓身冲刺'},{link:'runner'})
 add('hero','扎格列欧斯','角色',904,390,210,175,zagreus,{brace:'掩面格挡',dash:'弓身冲刺'},{link:'runner'})
 add('foundation','祭台断崖','建筑',0,188,1920,845,c=>{
   const b='M75 634L132 684L484 831L844 845L1105 695L1206 678L1334 515L1377 566L1506 469L1593 508L1721 373L1788 406L1823 267L1929 300V576L1780 664L1542 756L1346 891L1059 994L516 1001L103 835L8 772Z'
   cut(c,b,linear(c,0,497,0,1007,['#1c0c0b','#160705','#32110a']),ink,3)
   const r=rand(778)
   c.clip(new Path2D(b))
   for(let i=0;i<105;i++){
     const x=79+i*18,y=978-Math.abs(x-762)**1.8*.0011
     at(c,x,y,.75+r()*.35,0,()=>{
       cut(c,'M-12 -44L-14 -63L7 -69L14 -45L10 -34L10 13L16 25L-14 25L-7 10L-8 -26Z','#421e19')
       path(c,'M-10 -61L-3 -46L-8 -23L-9 -47L-14 -58ZM-5 -65L7 -60L9 -40L5 -51Z',ink)
     })
   }
   for(let i=0;i<9;i++)stele(c,484+i*83,829+r()*36,1.32,-.2,'#25171a')
   for(let i=0;i<8;i++)stele(c,1167+i*118,762-i*58-r()*46,1.85,-.31,'#251318')
   glow(c,1680,830,512,390,'#ff3a0738')
 })
 add('buttress','西南断壁','建筑',37,620,468,385,c=>{
   cut(c,'M74 660L477 874L463 973L426 1001L79 837Z','#2b1716',ink,2.5)
   cut(c,'M74 674L437 904L461 969L189 875L82 819Z','#251216')
   path(c,'M77 767L180 834L223 842L339 889L234 851L266 873L101 804ZM104 821L310 923L282 900L361 934L357 894L377 932L409 967L390 974Z',ink)
   chips(c,rand(803),151,784,233,79,29,'#1d0d0c',8)
 })
 for(const [j,x,y,s,a] of [[1,653,698,1,-.04],[2,838,676,1.08,.05],[3,1119,650,1.13,.12],[4,1332,602,1.27,.24],[5,1513,543,1.2,.25],[6,1659,464,1.15,.23],[7,1776,407,1.06,.22]]){
   const dx=j===1?0:j===2?29:36
   add('rib-'+j,'巨兽肋骨 '+j,'建筑',x-213,y-75,330,482,c=>{
     const r=rand(489+j)
     at(c,x,y,s,a,()=>{
       const f=-dx
       const shape='M-34 2L-18 -10L23 -8L38 20Q55 73 38 150L'+(f+27)+' 306Q'+f+' 320 '+(f-42)+' 312L'+(f-48)+' 302Q-39 165 -37 128L-40 84Z'
       cut(c,shape,linear(c,-27,4,53,290,['#382316','#765538','#543124','#bc4320']),ink,2.2)
       c.clip(new Path2D(shape))
       path(c,'M-39 7L-13 21L-22 116L-27 235L-59 312H-130ZM4 56L30 67L48 66L47 90L12 101L0 94Z','#ef9f4f24')
       path(c,'M-46 2L-23 25L-18 14L-8 29L-8 19L6 26L25 13L30 29L40 67L27 68L31 22L39 43L46 21L23 -15H-44ZM-31 21L-19 16L-15 30L-26 37L-30 30ZM-15 43L-8 46L-4 52L-17 50ZM-38 81L-28 79L-28 97L-36 94ZM-34 98L-25 104L-28 113L-35 105Z',ink)
       for(let i=0;i<35;i++){
         const x=r()*94-59,y=r()*310
         oval(c,x,y,1+r()*4,1+r()*6,'#6837235d')
       }
       path(c,'M29 48l3 2m-2 3l3 2M-32 124l7 5m-4 3l6 4M-59 251l8 5m-10 -1l5 3M31 90l-3 7',null,ink,1.4)
       glow(c,0,300,119,206,j>3?'#fa551bba':'#ec46145e')
     })
   })
 }
 add('pikes','黑铁矛栅','建筑',121,435,320,462,c=>{
   for(const [i,x,y,s] of [[0,190,589,.81],[1,217,556,.88],[2,247,524,1],[3,320,564,.96],[4,351,616,.88],[5,383,676,.73]]){
     at(c,x,y,s,0,()=>{
       if(i>=3)c.transform(-1,0,0,1,0,0)
       const bronze=linear(c,-22,0,39,0,['#150b0c','#6c5527','#24190f','#120a0c'])
       cut(c,'M-9 1L1 -48L15 -2L2 10L14 21L7 27L9 129L71 228L62 239L64 295L38 289L37 251L-24 154L-8 141L-5 14Z',bronze,ink,3)
       path(c,'M1 -25L9 -5L4 1L1 -6L-3 2L-4 -9ZM-5 12L6 13L3 19L12 21L0 25Z','#c67835')
       path(c,'M-2 31L-7 151L-18 157L41 249L44 293M-8 -8L1 -39L13 -4',null,'#866233',2)
     })
   }
   path(c,'M274 660L284 710L301 672L294 709L305 725L300 736L279 736L265 713Z','#b04e23')
   skull(c,287,768,1.16,0,'#872e17')
 })

 for(const [i,x,y,s] of [[1,148,610,1],[2,416,745,.98],[3,1856,51,.99],[4,1590,-101,1.04]]){
   const link='torch-'+i
   add('braziers-'+i,'火盆柱 '+i,'建筑',x-76,Math.max(0,y-48),152,Math.min(243,y+198),c=>{
     at(c,x,y,s,0,()=>{
       const bronze=linear(c,-56,0,55,0,['#251517','#6e3529','#251018','#b87347','#1d0e0c'])
       for(let j=0;j<3;j++)oval(c,0,166-j*14,58-j*5,23,bronze,ink,3)
       cut(c,'M-42 128L-24 61L-34 7L36 6L24 64L41 126L51 139L45 151Q0 180 -44 152L-50 140Z','#12060b',ink,3)
       cut(c,'M-48 125Q-1 168 48 125L45 148Q0 181 -46 148Z',bronze,ink,3)
       for(let j=-5;j<=5;j++){
         const a=j*.238
         oval(c,Math.sin(a)*58,163+Math.cos(a)*17,7.8,5.4,'#8d4626',ink,1.5,-a*.25)
         oval(c,Math.sin(a)*58-1,161+Math.cos(a)*17,4,1.6,'#d17c42')
         poly(c,[j*8,141-j*j*.42,j*8+4,144-j*j*.41,j*8+3,156-j*j*.4],ink,null)
       }
       for(let j=-2;j<=2;j++){
         at(c,j*9,36,1,-j*.099,()=>{
           const h=102-3*j*j
           cut(c,'M-6 2L-4 -6L2 -10L7 0L3 21L4 '+(h-15)+'L9 '+(h-4)+'L4 '+h+'L-7 '+(h-1)+'L-4 '+(h-21)+'L-3 16Z',j%2?'#b66036':'#e99554',ink)
           path(c,'M-4 1L-1 -4L3 4L0 24L1 73L-3 86Z','#ffc476')
         })
       }
       skull(c,0,29,1.1,0,'#76524c')
       cut(c,'M-41 -11Q-29 -50 6 -40L18 -19L38 -29Q50 17 17 29L-13 30L-35 20Z',bronze,ink,2)
       oval(c,0,-2,39,19,'#441716',ink,3)
       path(c,'M-37 10Q1 29 40 7L38 13Q0 35 -36 15Z','#120810')
     })
   },{},{link})
   if(i<4)add('flame-'+i,'摇曳火苗 '+i,'熔岩',x-115,Math.max(-135,y-215),230,306,(c,t,k,p)=>{
     const r=rand(2681+i),a=wave(t*3)*p,b=wave(t*5)*p
     c.translate(x,y)
     glow(c,0,-40,112,121,'#ff480db0')
     glow(c,0,-20,74,93,'#ff3804')
     for(let j=0;j<3;j++)at(c,(j-1)*11,-18,1,(j-1)*.23,()=>{
       c.transform(1,0,.13*wave(t*2+j)*p,1,0,0)
       const h=66+7*a+j*3
       path(c,'M-8 20L-16 8L-21 -18L-14 -42L-8 -39L-12 -'+h+'L14 -41L13 -34L21 -28L16 -8L17 0L8 19Z',j===0?fire:'#ff9416')
     })
     path(c,'M-11 6L-27 -7L-31 -34L-14 -47L-9 '+(-67+b*4)+'L19 -59L27 -40L22 -12L10 2Z','#ffd60d')
     for(let j=0;j<6;j++){
       const f=(t*3+r())%1
       oval(c,(r()-.5)*76+a*5,-18-f*149,1+2*(1-f),2+2*(1-f),j%3?fire:'#fff25e')
     }
     glow(c,1,-27,40,48,'#fff759')
   },{flicker:'火舌翻腾'},{link})
 }
 add('bird-bar','骷髅头护甲','界面',1408,14,235,58,c=>{
   at(c,1528,25,1,0,()=>{cut(c,'M0 -10L9 -4L8 5L0 10L-9 5L-9 -4Z','#355e99','#96dbff')
    for(let i=0;i<3;i++){c.rotate(Math.PI/3);path(c,'M0 -8V8M-2 -6L0 -4L2 -6M-2 6L0 4L2 6',null,'#ecffff',1.4)}
    c.fillStyle='#a3d0ff';c.font='bold 16px sans-serif';c.rotate(-Math.PI);c.fillText('1',10,5)
   })
   enemyHealth(c,1424,52,177,.37)
 })
 for(const [id,name,x,y] of [['wall-embers','骨廊余烬',687,109],['flying-embers','东侧飞火',1642,330]]){
   add(id,name,'特效',x-172,y-171,344,322,(c,t,k,p)=>{
     const r=rand(x)
     for(let j=0;j<53;j++){
       const f=(t*2+r())%1,dx=x+(r()-.5)*234+wave(t+j*.34)*p*13,dy=y+(r()-.5)*133+28-53*f,d=.54+4*r()
       glow(c,dx,dy,d*4,d*4,'#ff2e05be')
       oval(c,dx,dy,d,d*1.11,j%3?'#ed290b':'#ffb71f')
       if(j%3===0)oval(c,dx,dy,d*.54,d*.58,'#fff56a')
     }
   },{embers:'飞溅'})
 }
}

// -scene asphodel

// +scene champions
// Elysium amphitheatre. The archer, bow, trail, impact and number use the same release point.
scenes.champions=function(add){
  const {obj,brush,ink,pi,wave,crown,relief,flame,flowers}=elysianBrush(add)
  const fire={fire:'松弦射击',draw:'蓄力拉弦'},link={link:'archery'}
  const pull=(u,k,a)=>Math.min(a,1.3)*(k==='draw'?.5-.5*Math.cos(2*pi*u):u<.55?-wave(u*3)*.16*(1-u/.55):Math.sin((u-.55)/.45*pi*.5)**2)
  function arm(c,side,z){
    const {p,e,h,t,l,f}=brush(c)
    const gold=h(-22,47,'#7e6926','#fff494','#ae9e43','#fff6ba','#75601d')
    t(0,0,()=>{
      p('M-4 0L-9 20L1 26L3 6L8 -4Z',gold)
      p('M-6 15Q-21 13 -23 24Q-20 33 -16 25Q-20 18 -7 20L-15 35Q-14 52 3 56Q16 54 14 43Q10 37 5 42Q1 48 7 49Q7 43 10 46Q12 57 -6 49L-10 39L-4 31Q-1 48 15 52L23 63L28 80L32 70L41 74L39 59Q56 53 49 35Q44 27 33 29Q23 31 26 39Q33 43 32 36Q45 31 44 42Q43 52 36 51Q41 37 33 46Q27 50 27 39L19 32L29 45L22 36Q23 24 17 22L14 32Q1 35 0 23L11 30L13 25Q11 17 -6 15Z',gold,ink,1.3)
      p('M-6 15Q-1 27 15 21Q28 14 13 9Q7 8 10 14Q14 11 15 16Q9 20 4 15L-1 8Z',gold)
      p('M27 45Q42 52 31 70L25 59L12 49Q1 41 -1 30Q10 42 18 37Z','#554825',ink,1.3)
      l('M-14 34L-11 43L-7 46M37 32Q45 33 46 40M0 17L8 20M19 39L28 50L29 57','#fffda7',2.3)
      e(-1,23,5,6,'#685536','#fbdf87',2)
      f('M-3 19L1 22L-3 26Z','#f0ff7b')
    },1,side,side*(-.07-z*.28))
  }
  function archer(){
    obj('hero','扎格列欧斯 · 弓手','角色',969,495,[-92,-65,186,144],(c,{t,e,f,p,l},u,k,a)=>{
      const z=pull(u,k,a), r=rand(819)
      f('M-55 27L-29 29L-32 13L13 29L33 49L45 56L40 55L46 64L40 77L41 64L17 59L-20 49L-75 42L-63 37L-82 32Z','#0a0911')
      for(let i=0;i<35;i++)e(r()*51-75,36+r()*7,4*r(),.9,ink)
      p('M-2 8L-19 24L-45 26L-39 17L-18 14L-15 6Z','#931622')
      p('M-10 12L1 27L6 38L9 51L13 50L12 36L16 19L0 3Z','#99101b')
      f('M4 19L10 26L11 40L13 26L10 13ZM-38 21L-24 17L-20 21Z','#fe2017')
      t(-4*z,1.7*z,()=>{
        p('M-16 -10L5 -19L14 -12L32 2L1 12L-42 5Z','#bd0416')
        f('M4 -14L28 0L6 -3L-8 9L-22 2Z','#fb1821')
        p('M-10 4L-4 -17L5 -23L14 -19L19 -8L9 -5L-3 14L-12 11Z','#fff1cf')
        p('M-14 8L-2 -4L4 -19L9 -16L7 -4L15 -8L5 8L-5 16Z','#2b2821')
        l('M-13 6L-2 8L10 1','#d48c42',2.7)
        e(-2,5,3,3,'#fff392',ink)
        t(5,-18,()=>{
          p('M-7 0L-17 -1L-19 7L-14 10L-12 4L-5 5ZM-16 -7L-24 -7L-19 0L-12 -2M-7 -6L-13 0L-5 7L1 5L4 -4Z','#e3dfd3',ink,1)
          e(-8,-2,2,3,ink)
          e(-14,-1,1,2,ink)
        },.82)
        t(10,-21,()=>crown(c),1,1,-.2-.13*z)
      })
      p('M7 -15L20 -8L5 1L3 -5L-6 0L-10 -8L-1 -14Z','#e4c2a1',ink,1)
      p('M2 -16L-13 -18L-35 -22L-48 -20L-52 -12L-32 -14L1 -8Z','#ffe9ce',ink,1.4)
      f('M3 -12L-13 -17L-10 -10L-1 -8ZM-48 -20L-39 -20L-38 -13L-48 -14Z','#d1111b')
      f('M-16 -17L-21 -17L-24 -14L-18 -12L-10 -10Z','#fff')
      if(k==='draw'||u>=.55){
        const x=-17+43*z, y=-9+9*z
        const elbowX=x+16+6*Math.cos(2*z), elbowY=y-16+11*z
        const d='M16 -12L'+elbowX+' '+elbowY+'L'+x+' '+y
        l(d,ink,10)
        l(d,'#eac69a',7.2)
        l('M'+elbowX+' '+elbowY+'L'+(x+6)+' '+(y-2),'#a90828',7)
        e(x,y,4,4,'#f5e2cf',ink,1)
      }else t(17,-11,()=>{
        p('M-2 -3L10 -1L30 10L37 15L32 28L29 21L30 16L19 14L1 6Z','#f0c291',ink,1.5)
        f('M-1 -5L6 -3L14 11L3 7ZM23 6L34 11L32 16L22 11Z','#d00816')
        l('M7 1L17 6','#fff6d0',3)
      },1,1,.8*z)
      p('M-52 -20L-57 -17L-52 -11L-46 -13L-46 -19Z','#c38266',ink,1.2)
    },fire,link)
    obj('bow','金色长弓','武器',919,478,[-99,-149,296,287],(c,{p,e,l,t,f},u,k,a)=>{
      const z=pull(u,k,a)
      const tip=side=>{
        const a=.24+side*(-.07-z*.28)
        return (28*Math.cos(a)-80*side*Math.sin(a))+' '+(28*Math.sin(a)+80*side*Math.cos(a))
      }
      l('M'+tip(-1)+'L'+(33+43*z)+' '+(8+9*z)+'L'+tip(1),'#fff5aeaf',.94)
      t(0,0,()=>{arm(c,1,z);arm(c,-1,z)},1,1,.24)
      p('M-6 -9L10 -14L5 -4L-3 0L0 8L-7 10L-4 -1Z','#d5b05e',ink,1.4)
      e(-3,-4,5,5,'#ef972c','#fdef8c')
      l('M-7 5L-1 6M-3 1L1 2','#faf8c9',2)
      if(k==='draw'||u>=.55){
        l('M'+(33+43*z)+' '+(8+9*z)+'L-37 -8','#c9ec39',2)
        f('M-43 -10L-32 -11L-34 -5Z','#fffaa1')
      }
    },fire,link)
  }
  obj('pavement','圆场 · 石板地','地形',0,0,[0,0,1920,1080],(c,{f,l,v,e,t,g})=>{
    c.fillStyle=v(0,1080,'#222531','#536054','#6e6958','#354f45','#2e493e','#162220')
    c.fillRect(0,0,1920,1080)
    g(830,0,750,390,'#5c5a2644')
    g(662,205,249,300,'#342036ba')
    g(1100,789,370,401,'#7ea34270')
    g(1416,342,342,336,'#e7924a5c')
    g(401,219,320,230,'#74954b75')
    g(6,738,380,520,'#0b2526')
    const r=rand(71314)
    for(let j=-1;j<13;j++)for(let i=-1;i<9;i++){
      const x=27+i*250+j%2*125,y=j*95-30
      t(x,y,()=>{
        const d='M-125 0L-62 -48L0 -95L125 0L0 95Z'
        f(d,r()>.42?'#afa9950d':'#13232219')
        l('M-126 0L-10 -88M5 -91L121 -2L118 4M-110 -1L-126 0L-129 -2','#0b1626a1',1.2)
        l('M-120 2L-31 -65M33 -67L94 -22','#d5cb942e',2)
        f('M-20 -66L-96 -1L-26 -35L-45 -35L-19 -61L41 -44L-7 -75Z','#c3ccb30a')
        for(let i=0;i<r()*7;i++){
          const a=r()*99,b=r()*24
          l('M'+a+' '+b+'l'+(-6-r()*19)+' '+(4+r()*13)+'l-10 -1l-6 8','#17201c52',1)
        }
        for(let i=0;i<r()*7;i++)e(r()*220-108, r()*78-45,1.8,.85,'#140b2470',null,1,-.5)
      })
    }
    for(let i=0;i<165;i++){
      const a=r()*2*pi,x=613+Math.sin(a)*r()*76,y=275+Math.cos(a)*r()*41
      t(x,y,()=>f('M0 0L6 -3L5 3L-4 4Z',r()>.35?'#0f111b9a':'#14171a31'),r()*2,r()*2,r()*2)
    }
    f('M341 155L473 121L516 106L473 141L467 137L384 161L350 175ZM965 112L1130 78L1162 110L1041 93L990 117L899 158Z','#3352347c')
    for(let i=0;i<75;i++){
      const x=r()*1920,y=r()*1080
      t(x,y,()=>{g(0,0,65,21,r()<.3?'#54ff4332':'#4cfcf215');f('M-46 -7L-1 -4L0 -11L33 3L3 4L-52 16L-12 3Z','#3de7a50f')},.2+r()*1.6,.3+r(),-r()*.5)
    }
    g(1900,1080,495,525,'#020711ef')
    g(0,65,447,611,'#000506cc')
  })
  // Inlaid channels meet just behind the handshake roundel.
  function lane(c,{p,l,f,t,h},x,y,angle){
    t(x,y,()=>{
      p('M-1250 -80H1250V80H-1250Z',h(-1100,1200,'#273127','#62853b','#778866','#79ad60','#3e8668','#51855f'),'#120e1c',3)
      l('M-1250 -72H1250M-1250 72H1250','#90c592',2)
      for(let j=-7;j<7;j++){
        t(j*240,0,()=>{
          const grad=h(0,200,'#7a875e','#7eab87','#9fa976','#688953')
          p('M1 -60L218 -60L218 -49L201 -49L201 -41L238 -41V-20H110V-33H129V-25H189V-53H1ZM90 -43H100V-23H65L30 -43H-9V-24H-18V-50H35L67 -31H90Z',grad,ink,1.4)
          p('M0 -6H70L90 -14H121L126 -9H240V-4H125L118 -10H94L72 -2H0Z','#2a4137',ink,1)
          p('M1 60L218 60L218 49L201 49L201 41L238 41V20H110V33H129V25H189V53H1ZM90 43H100V23H65L30 43H-9V24H-18V50H35L67 31H90Z',grad,ink,1.4)
          l('M0 74L240 74M167 -66H233','#cbdb8b',2)
          l('M-10 80L2 74L-4 66M-10 -80L2 -74L-4 -66',ink,1.5)
        })
      }
    },1,.61,angle)
  }
  obj('lane-east','回纹嵌带 · 东北','地形',0,0,[0,0,1760,1030],(c,b)=>lane(c,b,701,467,-.493))
  obj('lane-west','回纹嵌带 · 东南','地形',0,0,[0,0,1780,1080],(c,b)=>lane(c,b,734,696,.453))
  obj('sunlit','廊间碎光','光影',0,0,[0,0,1920,1080],(c,{g,t,f,e,v})=>{
    const r=rand(802)
    g(996,540,326,239,'#ffe7358a');g(1174,935,420,151,'#f8fe6cbb')
    g(401,406,556,273,'#deb83280');g(1422,243,355,193,'#deac4a4e')
    g(1326,870,220,120,'#ffd0594a');g(1068,151,320,249,'#abb00233')
    for(const [x,y] of [[1086,1040],[1308,922],[1008,586],[246,424],[796,499],[1577,222],[198,304],[1278,930]]){
      t(x,y,()=>{
        for(let i=0;i<9;i++)e(r()*260-160,r()*116-62,8+r()*41,6+r()*26,r()>.5?'#fffc821b':'#fbffb81a')
        f('M-196 -151L85 35L141 77L-11 46L-123 -36L-78 -27Z','#f6ed7824')
      })
    }
  })
  obj('disc','交握双手 · 桂冠圆徽','地形',524,603,[-469,-278,994,557],(c,{p,f,l,e,t,g,h,v})=>{
    const r=rand(39)
    const grad=v(-184,201,'#3a2420','#262325','#151625','#10162a')
    e(-4,7,383,178,'#10111e',ink,4)
    for(let i=0;i<37;i++){
      const a=pi*.09+i*.084
      t(-4+377*Math.cos(a),2+179*Math.sin(a),()=>{
        p('M-35 2Q-24 -24 33 -10L7 -1Q40 -5 80 31Q15 37 -35 2Z',i%2?'#18283a':'#141927','#0e1016',2)
        l('M-13 9Q22 26 55 27','#2e4659',1.5)
        f('M34 20L-7 1L11 13L-2 11Z','#0a101a')
      },.82+r()*.31,.8+r()*.49,Math.atan2(-.49*Math.cos(a),Math.sin(a)))
    }
    e(0,-4,377,174,grad,ink,3)
    e(24,-8,324,166,v(-166,172,'#a2b578','#a8c684','#76af87','#488574','#286161'),ink,2)
    for(let i=0;i<79;i++){
      const a=2*pi*i/79
      t(23+295*Math.cos(a),-12+150*Math.sin(a),()=>f('M-9 -9H10V11H-7Z',i%7?'#1624212e':'#d5ff9f52'),1,.76,a+.32)
    }
    e(29,-5,252,124,v(-120,120,'#aea467','#f0bd67','#a69253','#605d42','#383730'),ink,2)
    e(28,-5,248,122,'#fff37913','#ffe89f',1)
    c.save();c.clip()
    for(let i=0;i<79;i++){
      t(r()*552-253,r()*288-147,()=>{
        f('M-57 -49L45 -48L15 23L-48 57L-36 0Z',r()<.52?'#3830211c':'#e5d6861d')
        if(i%5===0)l('M-16 -75L-31 -23L-57 -11L-46 21L-73 54','#2918174e',1.5)
      },r()*1.3,.3+r()*1.1,r())
    }
    c.restore()
    const gold='#ffed93'
    p('M-232 35L-101 31L-138 -45Q-108 -62 -89 -70L-57 -80L-48 -115L31 -120L1 39L-193 45M-27 126L-25 66L-10 51L146 49L130 73L157 103L103 127Z','#747044',gold,3)
    p('M-100 28L-126 -41L-91 -50L-49 -117Q-54 -91 -37 -77L-13 -45L-12 12Z','#d2a64d','#311824')
    p('M-103 -46L-117 -20L-95 30L-79 33L11 24L34 16L19 -40L-42 -31Z','#33372e',ink,3)
    l('M-103 -46L-117 -20L-95 30L-79 33L11 24L34 16L19 -40L-42 -31Z',gold,2)
    p('M-10 66L17 13L102 -6L119 51L131 62L-4 68Z','#383a2a',gold,4)
    p('M0 8L99 0L106 21L92 28L5 23Z','#d8ba6b')
    l('M4 15L91 19L102 14','#b4ed9a',7)
    p('M-12 -46L6 -56L13 -71L25 -70L34 -81L43 -77L50 -63L69 -69L76 -73L84 -60L101 -68L110 -58L126 -60L138 -50L139 -22Q158 -21 172 -13L173 -6L148 -8L125 4L117 5L85 -3L33 2Z','#b19754',ink,4)
    l('M-12 -48L4 -57L12 -72L25 -70L34 -81L43 -77L49 -65L64 -73L82 -64L97 -71L109 -60L125 -64L142 -53L144 -24L163 -24L176 -9',gold,3)
    p('M-10 -48L-2 -31L14 -25L17 -17L39 -12L19 -32L14 -54Z','#7a6131')
    l('M34 -79L39 -61L42 -35M20 -69L25 -46M10 -37L34 -24L49 -7M5 -40L7 -30L19 -24M70 -52L41 -55L64 -21L72 -8','#4e3a28',2)
    for(let i=0;i<4;i++)t(70+3*i,-58+13*i,()=>{
      p('M0 0L44 -3Q66 0 66 9L56 14L8 15Q-3 15 0 0Z','#af9254',ink,2)
      p('M5 3L16 2L17 10L5 11Z','#d7b865','#41311b',1.5)
      l('M16 2L48 0L56 3','#e3c674',2.3)
      f('M24 9H45L63 5L58 12H25Z','#6c542c')
    },1-i*.05,1,.043*i)
    g(-106,-95,322,156,'#ffed817f');g(135,-42,214,139,'#fff9a338')
    f('M-310 -132L-252 -150L-131 -130L-77 -73L-130 -47L-238 -54Z','#f8ea7147')
  })
  for(let j=0;j<5;j++){
    const [x,y]=[[1528,494],[857,308],[799,351],[796,576],[1575,517]][j]
    obj('petals-'+j,'散落红叶 '+(j+1),'植被',x,y,[-112,-64,224,128],(c,{t,p,f})=>{
      const r=rand(227+j)
      for(let i=0;i<34;i++){
        const a=r()*pi*2,s=r()
        t(Math.sin(a)*s*98,Math.cos(a)*s*54,()=>{
          p('M-6 0Q2 -3 6 -1L3 2L-1 1Z',j===3?'#ee4f16':'#811d1d','#43121d',.7)
          f('M-3 0L4 -1L0 1Z','#fd7944')
        },.4+r(),.5+r(),pi*r())
      }
    })
  }

  // Front and back pairs share a fired-clay motif; each jar is a separate prop.
  for(const [i,x,y] of [[1,835,0],[0,217,5],[2,201,808],[3,876,811]]){
    obj('vessel-'+i,'赤陶高柱 '+(i+1),'建筑',x,y,[-135,-56,270,422],(c,{p,t,f,e,h,v,l,g})=>{
      const r=rand(i+23)
      const dark='#130816'
      const bronze=h(-72,75,'#230e10','#76241a','#bf3821','#78301e','#3c1215','#22090e')
      const red=h(-85,85,'#432021','#a63425','#e24627','#8d2620','#411319','#8c2d26','#641b19','#230f18')
      const gold=h(-80,88,'#332718','#735734','#20131d','#8f7425','#bb8239')
      e(-1,302,117,47,'#101116b7')
      e(5,295,109,47,dark,ink,4)
      e(-2,287,101,47,gold,dark,2)
      e(-2,286,97,44,'#1c1420','#9a7c45',1.5)
      e(-3,280,92,43,bronze,ink,3)
      p('M-84 190L85 190V293Q62 346 -23 330Q-81 321 -84 290Z',red,dark,4)
      for(let m=0;m<29;m++){
        const a=pi*(m+.5)/29
        t(-85*Math.cos(a),285+37*Math.sin(a),()=>{
          p('M0 5Q-16 -3 -17 -17Q-2 -17 0 5Z',gold,dark,.8)
          f('M-12 -13L-6 -11L-1 0Z','#b9ab45')
        },Math.sin(a),1,-.3)
      }
      e(0,261,86,42,'#12091a','#ad6a4f',2)
      p('M-82 200H84V273Q75 306 2 306Q-76 305 -82 267Z',red,dark,3)
      p('M-77 215V262Q-73 284 -59 290L-61 246L-21 259L-21 300Q21 313 47 290L51 247V267Q69 256 73 236L78 263V215Z','#912923')
      for(let m=0;m<11;m++){
        const a=pi*(m+.5)/11
        t(-82*Math.cos(a),228+40*Math.sin(a),()=>{
          f('M-18 0L-16 24Q-15 34 -2 34Q9 35 15 20L16 2Z',m%2?'#3b142349':'#d7413345')
          l('M-17 -1L-14 13L-15 27','#ffa54855',1.6)
        },Math.sin(a),1)
      }
      e(0,208,90,46,red,'#101029',3)
      p('M-90 201H90Q84 261 0 258Q-90 253 -90 201Z',gold,dark,4)
      e(0,197,88,44,'#110812',dark,1.7)
      for(let m=0;m<23;m++){
        const a=pi*(m+.5)/23
        t(-83*Math.cos(a),208+44*Math.sin(a),()=>p('M0 0Q-16 -1 -19 -13Q-4 -12 0 0Z',gold,dark,1),Math.sin(a),.89,-.12)
      }
      e(-1,190,55,24,'#922323','#431721',2)
      e(-4,178,43,17,bronze,'#1e1534',3)
      e(-3,175,30,15,gold,ink,2)
      p('M-17 138V176Q0 193 18 175V135Z',bronze,dark)
      for(let j=-2;j<3;j++)l('M'+j*6+' 161v15',j?'#3f101b':'#a43424',2.7)
      e(0,149,27,13,'#715b26',ink,2)
      e(0,145,29,10,'#30314e',ink,2)
      e(0,139,30,8,'#ad7620','#3f2d21',1)
      p('M-71 -15Q-60 10 -65 29Q-72 63 -63 92Q-48 146 0 144Q47 143 62 91Q70 74 65 22L71 -15Z',bronze,dark,3)
      p('M-63 28Q0 61 66 27L64 88Q-7 120 -64 86Z','#36101a7a','#330e1a')
      l('M-66 84Q-4 123 66 82','#31102a',5)
      l('M-66 84Q-4 123 66 82','#473151',1.9)
      for(let m=0;m<13;m++){
        const a=pi*(m+.5)/13
        t(-64*Math.cos(a),99+14*Math.sin(a),()=>{
          p('M0 28C-7 9 -11 1 -3 -2Q1 0 0 28Z','#301419',dark,.9)
          l('M1 0L3 10L2 22','#fd8d3a55',1.7)
        },Math.sin(a),.97*Math.sin(a)+.12,-Math.cos(a)*.5)
      }
      for(const s of [-1,1])t(0,0,()=>{
        p('M-1 91Q16 94 21 72L17 58L8 48L19 45L34 52L47 36L51 45L39 63Q48 81 39 88L14 89Z','#7b1d17','#1f1014',1.5)
        p('M23 82Q15 78 16 61Q23 51 32 62L36 72L21 67L43 78L36 87Z','#562026','#211218',1)
        l('M4 90L20 80L11 68M26 50L41 54Q57 39 57 62Q42 47 33 79L17 65Q39 67 34 49Q7 57 5 79M14 46L26 33M14 52Q-11 39 2 24','#1c0b15',1)
        l('M36 65L40 69L49 46M60 72L40 88L49 86','#c744295e',1.8)
      },s,1)
      p('M-76 -19L-68 5Q0 35 70 7L77 -15Z',red,dark,3)
      for(let m=0;m<16;m++){
        const a=pi*(m+.5)/16
        e(-72*Math.cos(a),18*Math.sin(a)-2,6*Math.sin(a),10,m%2?'#c0532f':'#8f4423','#421017',1)
      }
      e(0,-14,76,25,'#501616',dark,3)
      if(i>1){
        for(let j=0;j<68;j++){
          const x=r()*124-62,y=-24+r()*20
          t(x,y,()=>{
            e(0,0,17,13,'#292e0d','#111017',1.5)
            p('M-15 -4C-25 -28 18 -21 7 -2C3 4 -18 3 -11 -8Q-4 -17 2 -9Q-7 -10 -8 -5Q4 2 3 -12Q-4 -17 -16 -11L-2 5Q18 -8 14 -18Q32 3 10 12L0 8Z','#474d17','#13110d',1.6)
            l('M-13 -15Q-9 -19 -4 -17M4 -6L9 -4M5 8Q16 6 12 1','#747527',1.5)
          },.5+r()*.76,.36+r()*.72,r()*.8-.4)
        }
      } else {
        c.fillStyle=v(0,303,'#0b070ead','#08061225','#06081200');c.fillRect(-69,0,139,303)
      }
    })
  }
  obj('mask','金面浮雕','建筑',1395,72,[-259,-159,543,459],(c,{t,g})=>{
    t(0,0,()=>relief(c),1.08,1.08,.179)
    g(-38,171,256,122,'#fbd47824')
  })
  obj('rampart','东侧看台 · 墙基','建筑',1642,0,[-111,0,390,525],(c,{p,t,l,f,h,v,e})=>{
    p('M-48 -10L104 -11L330 209L300 446L146 373L-75 258L-57 230L-49 208Z','#031d22')
    p('M-57 -2L43 -3L36 246L-60 198Z',h(-55,49,'#151c2d','#507d66','#1d2e5b','#2bd35b','#10465a','#11253c'))
    for(let j=0;j<14;j++){
      const x=j*6-37
      l('M'+x+' 0V'+(185+j*2),['#0b201a','#6ff294','#0b3956','#102878'][j%4],j%2?4:2)
    }
    p('M-58 191L45 228L155 189L149 283L45 326L-66 284Z','#417f80')
    p('M-57 203L42 242L40 294L-53 254Z','#66b8bb','#092337',2)
    f('M-63 269L39 308L39 318L-63 281ZM45 306L161 246L149 281L46 324Z','#aaff98')
    l('M-60 258L41 297L148 253','#112948',6)
    for(const side of [-1,1])t(-9,242,()=>{
      p('M0 6Q24 -7 31 -25Q32 -6 27 -3Q34 -6 39 -14Q33 3 20 1Q32 4 37 -2Q28 11 4 6Q17 15 13 21Z','#93c994','#14314a',1)
    },side,.84,.33)
    p('M-22 -1L95 71L127 36L187 10L259 32L256 406L198 375L89 334L144 310L134 272L61 229L17 202L42 163L56 120L28 90L2 90L-20 66Z','#110d14')
    p('M60 170L125 120L99 69L219 10L250 103L194 122L151 202L92 227Z','#202844',ink,4)
    f('M66 207L95 154L160 132L144 175L99 204ZM165 56L203 29L214 87L199 92L211 49L183 77Z','#305986')
    p('M111 221L162 197L186 208L219 182L229 252L252 271L198 275L150 238Z','#1d335c')
    l('M87 236L152 246L191 215L217 208M118 288L160 248L187 227','#34d97c',4)
    p('M46 315L103 265L99 299L120 323L88 360L53 382Z','#223054')
    e(125,338,39,45,'#297955',ink,4,.27)
    e(127,335,34,38,'#44bd9a','#7dec7a',3,.3)
    p('M88 357Q99 317 116 347Q147 311 149 345Q151 351 131 367Q104 392 85 370Z','#262814')
    f('M111 360Q96 350 109 341L116 347L113 353L130 349Q109 380 103 365Z','#86833f')
    p('M33 394L10 390L13 249L25 239L41 325Z','#7fb9b4','#0b1426',2)
    p('M-21 191L2 187L-10 215L10 231L41 211L78 188L63 247L29 270Q-19 247 -21 191Z','#975220')
    for(let j=0;j<7;j++)e(3+8*j,231+j%2*7,6,8,'#643014',ink,1.5)
  })
  obj('flame','金色炬火','光影',1682,190,[-135,-135,270,270],(c,b,u,k,a)=>flame(c,u,a),{burn:'焰心跳动'})
  obj('banner','前景 · 绿绸座帷','建筑',1771,385,[-170,-15,330,731],(c,{p,f,l,v,t,e})=>{
    p('M154 0L-68 -2L-127 62L-86 108L-101 123L-96 161L-123 190L-96 224L-137 338L-91 347L-110 469L-108 510L-115 586L-106 613L-107 691L190 752Z',v(14,712,'#0d4238','#013126','#033433','#071114'),ink,5)
    f('M-144 361L-71 278L-101 429L-23 357L-45 436L85 359L7 442L65 419L-78 557L-102 640L-122 610L-80 449L-86 416L-110 429Z','#344a4d')
    f('M-118 188L-83 183L-60 105L-16 75L-69 103L-39 24L-88 54L-95 120ZM-70 255L-39 160L100 59L13 163L48 155L13 197L116 141L73 209L-58 269ZM-69 597L-100 683L117 593L153 460L29 529L84 454L-16 502Z','#071e24')
    l('M-118 10L-81 225L20 456M81 35L144 293','#010f0b',15)
    for(let i=0;i<7;i++){
      const x=i<5?-122+i*28:96+(i-5)*39,y=i<5?39+i*95:53+(i-5)*109
      t(x,y,()=>{
        p('M-15 -18L12 -28L21 -20L11 12L15 33L-24 17L-18 1Z','#0b3843','#000412',3)
        p('M-9 -11L8 -16L4 2L7 24L-14 12L-11 2Z','#0e202a')
        f('M-12 5L3 11L6 23L-13 12ZM5 -13L11 -23L15 -20L9 -7Z','#103360')
      },1,1,-.27)
    }
    for(let i=0;i<8;i++)t(-70+i*12,195+i*44,()=>{
      l('M-38 -36L0 0','#0a110e',3)
      f('M-38 -36L-30 -35L-22 -24L-33 -28Z','#363b74')
    })
  })

  for(const [i,x,y,w,h] of [[0,1060,54,142,57],[1,1161,114,65,35],[2,1600,400,57,52]]){
    obj('flowers-'+i,'白色月桂花簇 '+(i+1),'植被',x,y,[-w-15,-h-16,2*w+32,2*h+40],(c,{g})=>{
      g(0,0,w,h,'#0a362c85')
      flowers(c,200,w,h,731+i,i===2?['#8dbd85','#fffcc9','#c0dea1']:['#31655b','#628972','#509d99'])
    })
  }
  obj('gallery','魂灵看台','建筑',1163,536,[-156,-120,309,330],(c,{p,h,e,l,v,t,f})=>{
    const rim=h(-111,111,'#103532','#6bd8d3','#7c85a8','#dbd1b6','#384f73')
    e(0,122,147,64,'#040b1280')
    for(let j=0;j<3;j++)e(0,111-j*7,141-j*7,68-j*4,j===0?'#646238':'#474332','#110d0b',2)
    p('M-112 -64L112 -64V92C108 162 -113 162 -112 92Z',rim,ink,3)
    for(let j=0;j<3;j++){
      const y=[-40,43,82][j]
      for(let i=0;i<7;i++){
        const a=pi*(i+.5)/7
        t(-109*Math.cos(a),y+42*Math.sin(a),()=>{
          p('M-24 -5Q-4 26 25 -3L24 11Q5 49 -24 13Z',v(-5,36,'#19667c','#786999','#ab9dc0'),'#30264b',1.3)
          l('M-23 -3Q-1 41 25 -2','#b0e5d5',1.5)
          p('M-25 -5L-17 6L-17 29L-22 34L-26 21Z','#788b9d',ink,1)
        },Math.sin(a)*.95,j===0?1.7:.7,(pi*.5-a)*.4)
      }
    }
    l('M-108 46C-114 132 110 121 110 43','#0d0e23',12)
    l('M-102 54Q-93 78 -78 80M60 93Q84 89 100 65','#63d7cb',1.8)
    p('M-110 -67L105 -69V-36C81 20 -109 15 -110 -52Z',rim,ink,3)
    e(2,-64,111,52,'#050517',ink,3)
  })
  const ghosts=[[913,962],[1087,477],[1128,464],[1156,466],[1178,462],[1210,465],[1231,482],[1112,483],[1154,491],[1189,487],[1214,491],[1097,505],[1122,508],[1148,509],[1181,518],[1208,515],[1243,495]]
  for(let i=1;i<ghosts.length;i++){
    const [x,y]=ghosts[i]
    obj('spectator-'+i,'观战魂灵 '+i,'角色',x,y,[-25,-90,52,111],(c,{t,p,f,e,v},u,k,a)=>{
      t(0,a*(wave(u*2+i*.13)-wave(i*.13))*2.4,()=>{
        const tint=['#6cc4de','#6f8da7','#a497be','#ffe4d7','#f7f8f6','#6fadc2'][i%6]
        p('M-5 -56Q-15 -58 -8 -62Q-5 -75 3 -67Q12 -64 2 -57L2 -54Q9 -52 15 -24L13 -13L8 -10L7 0L-10 3L-8 -9L-16 -13Q-12 -47 -6 -50Q-1 -52 -5 -56Z',v(-58,1,tint,tint,'#286485','#1c3041'),'#282645',.9)
        f('M-8 -58L4 -61L-3 -56L0 -53L-5 -53Z','#76597960')
      },.87,.78+(i%5)*.057,.03*wave(i/7+u))
    },{watch:'随声起伏'})
  }
  obj('rail','看台 · 护栏','建筑',1164,520,[-120,-96,240,131],(c,{p,h,e,l,t,f})=>{
    l('M-108 -45C-104 27 102 28 107 -48','#152135',14)
    l('M-108 -42C-101 21 99 23 106 -44','#8daabc',4)
    for(let i=0;i<10;i++){
      const a=pi*i/9
      t(-105*Math.cos(a),59*Math.sin(a)-51,()=>{
        p('M-7 9L-7 -10L0 -20L6 -11L6 10Z','#937c9b','#191d30',1)
        p('M-5 -6L3 -6L2 7L-4 8Z','#78b4bd','#43407b',1)
        f('M-6 -11L0 -19L3 -12Z','#9ee7da')
      })
    }
  })
  obj('theseus','忒修斯 · 盾卫','角色',705,142,[-75,-94,160,221],(c,{p,f,e,l,t,h},u,k,a)=>{
    f('M-5 9L18 61L12 78L-24 93L-45 84L-40 61L-49 48L-21 11Z','#100817ad')
    p('M-7 -7L-26 9L-42 20L-40 29L-25 30L-18 40L-32 43L-17 39L-4 25L8 36L40 69L47 73L45 61L11 21Z','#948177')
    l('M18 44L39 63M-26 17L-22 21','#efc29f',3)
    t(0,0,()=>{
      p('M-12 -13L-26 -26L-22 -35L-17 -33L-21 -55L-11 -50L-5 -42L4 -45L1 -30L13 -17L15 1L-12 12Z','#bfb498')
      l('M-29 -67L-8 -6','#8c5e82',5)
      l('M-26 -56L-13 -18','#f1d36f',1.5)
      e(0,0,25,32,'#b39164',ink,2,-.42)
      e(0,-5,21,29,'#ed68c2','#f8e493',2,-.42)
      f('M-13 -12L5 -25L14 -22L7 -5L12 12L2 21L-7 17L1 10Z','#fc3b78')
      p('M5 12L14 -10L12 2L19 -5L13 13L18 10L9 23Z','#e9c67b','#6b4639',1.3)
    },1,1,wave(u)*.1*a)
  },{brace:'重心前移'})
  obj('beast-shadow','牛头人 · 投影','光影',298,426,[-95,-68,148,167],(c,{f,e})=>{
    f('M-82 9L-49 20L-31 5L-6 1L17 5L26 38L34 63L53 77L41 88L30 84L21 64L-11 57L-9 41L-77 32Z','#150c0bed')
    e(-20,26,54,22,'#150c0bbf')
  })
  obj('burst','震荡火柱','光影',316,346,[-295,-350,595,542],(c,{f,t,g,e},u,k,a)=>{
    const r=rand(332)
    const pulse=Math.exp(-Math.pow(Math.sin(pi*u*2)*3.5,2))
    c.globalAlpha=.19+.81*pulse
    g(0,-48,224,230,'#ff4b12eb')
    for(let i=0;i<76;i++){
      const angle=(i/75)*pi,w=8+r()*32,b=Math.max(31,r()*171)+74
      const size=Math.min(300,b*(.35+.65*pulse)+wave(u*4+r())*a*6)
      t(0,0,()=>{
        const h=size*(.65+r()*.35)
        const d='M-11 11L-'+w+' -'+(h*.32)+'L-6 -'+(h*.87)+'L1 -'+h+'L12 -'+(h*.66)+'L24 -'+(h*.32)+'L9 20Z'
        f(d,i%3?'#ff5908c4':'#ffbf18c3')
        c.scale(.6,.89);f(d,'#ffff2d')
      },1,1,angle-pi/2)
    }
    f('M27 -126L22 -285L34 -256L48 -151L72 -206L51 -46Z','#f83412c9')
    f('M37 -131L29 -252L32 -168L36 -230L41 -123Z','#ffdb23')
    g(0,0,218,169,'#ffff40c9')
  },{burst:'爆焰冲击'})
  obj('minotaur','阿斯忒里俄斯','角色',334,343,[-136,-168,262,302],(c,{p,l,e,h,t,f},u,k,a)=>{
    const gold=h(-51,56,'#905725','#fffcb0','#ac622d','#d6b761','#75341f')
    p('M-28 -10L-49 21L-44 40L-57 72L-61 78L-54 91L-34 90L-36 80L-25 52L-4 37L15 49L22 71L36 74L28 41L7 18Z','#58453b',ink,2)
    p('M-38 4L-62 13L-59 37L-18 58L9 46L19 16L9 1Z',gold)
    t(0,0,()=>{
      p('M-45 -38Q-25 -77 20 -56L41 -26L36 8L-5 4L-20 28L-55 11Z',gold)
      p('M4 -39L30 -45L48 -76Q51 -54 44 -28L68 -56L60 -16L41 3L40 15L14 12Z','#39201e','#140c14',2)
      p('M15 -22L26 -44L27 -65L31 -55L26 -24L14 -9L23 0L29 -15L43 -22L37 1L33 17L27 13L8 17Z','#b5824d')
      l('M26 -14L30 -11L31 -16','#ffeed3',3)
      e(32,16,9,5,'#26231f','#e28243',1)
      p('M-33 -25Q19 -40 0 7L-26 21L-57 2Z',gold,ink,2)
      for(let j=0;j<5;j++)l('M-53 '+(-19+j*6)+'l20 -10l18 3','#955636',1.6)
      t(-6,-2,()=>{
        l('M-13 -92L44 84','#331a18',12)
        l('M-13 -92L44 84','#e8ad36',6)
        const metal=h(-81,45,'#c1496c','#fdda7d','#fffac4','#9e713a','#ec78a3')
        p('M-13 -95L-35 -113L-47 -104L-61 -112Q-92 -63 -38 -41L-34 -60L-11 -68L15 -65L34 -46Q49 -90 18 -126L5 -102Z',metal,ink,3)
        p('M-16 -105L-25 -87L-16 -66L-9 -58L3 -82L-1 -99Z','#fbeba1')
        f('M-69 -86L-56 -89L-43 -63L-52 -55ZM19 -110L33 -89L24 -68L5 -80Z','#fefbee')
        e(42,82,12,14,'#ee7838',gold,5)
        e(41,79,5,6,'#ffbfbd')
      },1,1,.135*a*wave(u*2))
    },1,1,-.093*a*wave(u*2))
  },{recoil:'受击后仰'})
  obj('sight','瞄准线 · 墨迹','光影',853,516,[-450,-70,560,134],(c,{f,l,e})=>{
    const r=rand(918)
    l('M-306 31Q-124 -9 -34 -1L62 -7M-80 -3Q49 2 60 -42','#090a11',3)
    for(let j=0;j<160;j++)e(r()*193-116,-6-r()*32,r()*2.5,.76,'#0c0d15c1')
  })
  obj('tracer','弓箭 · 翠绿弹道','光影',315,354,[-218,-80,898,274],(c,{l,t,e,g,f},u,k,a)=>{
    const z=pull(u,k,a)
    t(0,0,()=>{
      c.globalAlpha=k==='draw'?.18+.42*Math.min(1,z):.32+.68*Math.cos(2*pi*u)**6
      l('M0 0L616 0','#bdff5b',1.6)
      l('M17 8L244 2L480 2M42 -4L200 0','#6fe60a',.8)
      for(let j=0;j<7;j++){
        let x=(87+j*78-((u*8)%1)*34*a)
        t(x,0,()=>{
          const size=(1+Math.cos(j+u*pi*6)*.19)*[6,12,19,15,22,11,18][j]
          e(0,0,size*.55,size,null,'#1f2412',2,.24)
          e(1,-1,size*.55,size,null,'#9ece2a',.95,.16)
          e(-2,1,size*.55,size,null,'#051808',.76,.06)
        })
      }
      g(10,0,210,8,'#fdff5c')
      if(k==='fire')t(585*(1-((u+.05)*2%1)),0,()=>f('M0 0L68 -3L37 0L63 2Z','#e2ff69'))
    },1,1,.207)
  },fire,link)
  obj('impact','箭镞 · 命中光环','光影',320,352,[-230,-219,472,433],(c,{f,t,g,e,l},u,k,a)=>{
    const r=rand(8823),flash=.25+.75*Math.exp(-18*Math.sin(2*pi*u)**2)
    c.globalAlpha=k==='draw'?.15+.12*wave(u):flash
    g(0,0,197,198,'#ffdb0566')
    g(0,0,195,151,'#ffff7581')
    g(19,38,104,134,'#ffee4480')
    e(0,0,27,28,'#fffd9348','#fff',4)
    for(let j=0;j<48;j++){
      const x=r()*166+52
      t(0,0,()=>{
        f('M0 0L'+(x*.5)+' -2L'+x+' -1L'+(x*.4)+' 2Z','#ffff89ae')
      },1,1,(j%2?0:pi)+r()*.4-.2+wave(u*2+j*.32)*a*.04)
    }
    f('M-2 0L0 -43L8 -9L65 6L3 6L-11 48L-5 8L-63 -4Z','#fffff0')
    g(1,0,48,47,'#fffbed')
    l('M-88 80L-33 9L-27 42M-12 17L83 38','#160c0b',3)
  },fire,link)
  obj('damage','伤害数字 179','界面',291,180,[-64,-111,132,135],(c,{g},u,k,a)=>{
    const rise=k==='fire'?Math.sin(pi*2*u)**2:Math.sin(pi*u)**2
    c.translate(0,-26*rise*a)
    c.globalAlpha=k==='fire'?1-.82*rise:.33+.27*wave(u)
    c.font='900 38px Arial, sans-serif'
    c.textAlign='center'
    c.strokeStyle='#0b050e';c.lineWidth=5;c.strokeText('179',0,0)
    c.fillStyle='#fff';c.fillText('179',0,0)
  },fire,link)
  archer()
  obj('blood','石柱溅痕','地形',801,333,[-192,-91,359,167],(c,{e,t,f})=>{
    const r=rand(375)
    for(let i=0;i<191;i++)t(i%2?-78+r()*47:-29+r()*117,i%2?-55+r()*25:7+r()*25,()=>{
      if(i%3===0)f('M-3 -1L-24 -6L-3 -4L-8 -7L5 3L27 17L4 5Z','#a10019ad')
      e(r()*59-30,r()*49-24,4*r(),2*r(),'#a10017b2')
    },1,1,r()*.7-.5)
  })
  obj('berries','金叶纷落','光影',0,0,[225,102,846,490],(c,{t,e,f},u,k,a)=>{
    const r=rand(810)
    for(let i=0;i<39;i++){
      const y=(r()*395+Math.sin(2*pi*u+r()*5)*9*a)+151
      const x=261+r()*762
      t(x,y,()=>f('M-4 -1L3 -3L8 0L3 3Z',i%7?'#f5bd3d98':'#f1f833'),1,1,u*2*pi+r()*3)
    }
  },{fall:'随气流翻转'})
}

// -scene champions

// +scene elysium
// The bright Lethe river cuts behind the upper meadow and beneath the lower bridge.
scenes.elysium=function(add){
  const {obj,brush,ink,pi,wave,crown,relief,flame,flowers}=elysianBrush(add)
  function cracks(c,n,w,h,seed,alpha){
    const {t,f,l,e}=brush(c),r=rand(seed)
    c.save()
    c.globalAlpha*=alpha
    for(let i=0;i<n;i++){
      t(r()*w,r()*h,()=>{
        if(i%4===0){
          f('M-13 0Q-7 -9 5 -2L14 -3Q5 -6 7 -10Q-5 -11 -13 0Z','#081a33')
          l('M-12 -6Q-3 -9 6 -5','#b2ffe8',.6)
        }else if(i%3===0){
          l('M-14 0Q-5 -7 1 -2L7 -5M18 -3L19 -4','#0b193d',1.9)
        }else{
          f('M-30 6L-25 -1L-15 -4Q-12 -17 3 -10Q15 -16 23 -9L29 -6L12 -7L-2 1L-18 2Z',i%2?'#0c22552d':'#6ceee52e')
          e(-2,-2,7,3,'#6adda428')
        }
      },.4+r()*1.9,.7+r()*.6,r()*.6-.35)
    }
    c.restore()
  }
  function paving(c,w,h,seed){
    const {t,l,f}=brush(c),r=rand(seed)
    for(let i=-1;i<h/15+1;i++)for(let j=-1;j<w/64+2;j++){
      if(r()<.14)continue
      const x=j*64+i%2*32+r()*3,y=i*15+r()*2
      t(x,y,()=>{
        f('M-31 0L-5 -14L0 -14L29 1L23 3L0 15Z',r()<.45?'#b4ffee26':'#0a244822')
        l('M-30 0L-8 -12L-4 -11M4 -13L20 -4L28 -1L24 2M18 5L3 14L-2 13M-11 10L-24 3','#032e419c',1.2)
        l('M-28 1L-12 -7L-7 -7M2 -12L17 -6M-7 9L-14 5','#c1fbe077',1.8)
        if(r()<.4)f('M-29 -1L-24 -1L-19 -3L-3 0L4 4L15 1L-2 12Z','#8ac8bf21')
        if(r()<.2)l('M1 -11L-6 -5L-4 0L-11 4L-11 9M-7 -4L-11 -4','#092341a3',.7)
      },.93+r()*.14,.96+r()*.1,r()*.12-.06)
    }
  }
  obj('banks','幽谷与远岸','地形',0,0,[0,0,1920,1080],(c,{g,l,p,f,t,h,v})=>{
    c.fillStyle=v(0,1080,'#061f21','#052624','#15464b','#033236','#061f24','#071c21');c.fillRect(0,0,1920,1080)
    g(491,325,387,436,'#297463d9');g(786,4,424,251,'#314178')
    g(548,932,434,221,'#135654b0');g(1867,996,449,301,'#05181a')
    cracks(c,1700,1920,1080,601,.44)
    const r=rand(723)
    for(let i=0;i<12;i++){
      const x=-67+i*53
      t(x,-10,()=>{
        p('M-24 -20L-31 54L-29 93L-34 88L-30 183L-59 250L-41 234L-14 302L2 270L22 288L18 265L54 202L36 104L44 -10Z',v(0,272,'#00080d','#0b2925','#123f33'),'#082122')
        f('M-29 89L-10 81L1 78L7 146L19 161L11 110L21 87L9 8L-18 3Z','#020d15b0')
        l('M-45 226L-21 172L-17 108L-11 103M-3 125L6 135M-35 40L-5 23Q12 -6 41 4','#0c1824',1.4)
      },.8+r()*.7,1.8-i*.1)
    }
    p('M0 349L52 413Q98 449 82 485L146 539L185 537L249 597L349 546L387 599L371 724L334 816L293 881L111 1080L0 1080Z',v(449,955,'#071f1f','#143032','#01221e'),'#021322',3)
    for(let i=0;i<12;i++)t(i*15,368+i*21,()=>l('M-85 18C-35 117 57 71 82 183L93 193L113 230','#082628',2))
    c.save()
    c.beginPath();c.ellipse(558,1026,206,134,-.5,0,pi*2);c.clip()
    t(307,899,()=>paving(c,504,210,21))
    c.fillStyle='#031e28a8';c.fillRect(260,865,560,226)
    c.restore()
    f('M0 0H684L651 184L554 288L192 468L0 347Z',h(0,541,'#000206d2','#01080ba8','#02051900'))
  })
  obj('river','忘川 · 迂回河道','地形',0,0,[92,0,1828,1080],(c,{p,l,f,g,h,v,e})=>{
    const d='M593 -25C640 152 911 97 917 230Q935 311 740 353L594 452Q353 499 429 760L463 766L495 812L749 839L959 897L1105 957L1233 909L1342 875L1464 822L1633 757L1791 638L1930 575L1940 709L1814 757L1708 803L1681 832L1655 861L1648 910L1688 952L1713 995L1636 1020L1515 971L1468 948L1390 937L1242 1035L1114 1065L951 1024L816 1029L719 940L510 863L381 880L246 948L126 1087L111 928L156 826L218 692Q260 529 344 476L445 372L551 333Q746 283 713 200L605 138L546 39L578 -22Z'
    p(d,h(137,1850,'#397898','#8cd9d8','#c6effc','#93d6fe','#29d5f7','#6bcdec','#9bc2e2'),'#173544',1.1)
    c.save();c.clip(new Path2D(d))
    g(844,192,328,279,'#e8deff');g(652,141,140,249,'#def8ff');g(895,1017,527,219,'#0effffcc')
    f('M559 15Q631 100 740 101L905 130L969 320L902 284L826 243L758 153L640 83Z','#664d9998')
    f('M497 6L581 28Q818 129 841 200L902 233L911 289L838 249L782 224L687 123Z','#a698d572')
    f('M323 526Q445 338 676 301L746 220L749 247Q696 313 638 338L529 377L446 456L402 456L356 507Z','#0c4c5662')
    f('M230 697Q280 486 406 439L298 602L293 724L265 933L159 1080L110 986Z','#34688995')
    f('M287 760Q523 801 761 869L529 839L399 823L322 836L277 898Z','#f3fff551')
    f('M1162 979L1282 900L1438 799L1687 693L1920 514L1920 629L1853 641L1670 773L1579 829L1475 861L1468 889L1408 905L1397 929L1359 911L1314 921Z','#16364d77')
    f('M1214 1044L1422 917L1579 889L1651 898L1785 936L1802 1045L1658 999L1533 916L1451 904L1329 983Z','#18405966')
    for(let i=0;i<9;i++){
      c.save();c.translate(i*i*2-24,-i*6+19)
      l('M614 23C651 113 872 126 868 232Q852 267 819 255Q779 250 770 293Q738 336 630 362L538 426L499 449L438 477Q357 564 376 791M168 1027L247 927Q320 889 282 793Q226 754 271 653L310 537M1064 1045Q1155 1054 1227 996L1342 960Q1451 879 1499 879L1606 853Q1676 820 1725 752L1929 621',i%4===1?'#18385554':'#f2fff915',i%4===1?1.2:4)
      c.restore()
    }
    c.restore()
  })
  obj('meadow','草木覆盖的岛屿','地形',0,0,[357,0,1563,1036],(c,{f,l,g,p,h,v,t,e})=>{
    const border='M585 -4L1950 -6L1946 589L1828 624L1701 704L1598 781L1501 789L1351 862L1254 888L1142 968L1048 969L910 908L713 871L576 809L496 770L431 725L405 665Q393 561 490 507Q523 451 602 442L687 381L792 323Q952 273 911 202Q919 157 810 131L683 88L627 64Z'
    p(border,v(225,951,'#0d4050','#06273b','#073239','#035857','#07313a'),'#051f27',2)
    const r=rand(4040)
    for(let i=0;i<111;i++){
      const x=426+r()*1227
      const y=x<622?727+(x-426)*.45:x<1111?809+(x-622)*.32:966-(x-1111)*.39
      t(x,y,()=>{
        f('M-18 -19L-28 1L-21 2L-18 30L-10 13L-3 21L3 3L9 36L15 11L25 9L29 -15Z','#082d36c4')
        l('M-19 23L-18 31L-14 11M-1 23L6 -11','#092536',1.4)
      },.6+r()*.7,r()*.8+.4)
    }
    p(border,v(0,964,'#23425a','#1c7065','#12846e','#0c544d','#053733','#041e25'),'#093935',1.1)
    c.save();c.clip(new Path2D(border))
    g(1106,238,576,411,'#0ddf89')
    g(966,484,271,178,'#42ffc0')
    g(1232,512,293,251,'#0fc99e')
    g(739,401,310,352,'#4387c2')
    g(795,50,381,376,'#3e4875')
    g(1514,351,481,277,'#0e7473')
    g(1842,649,517,595,'#011726')
    c.save()
    c.clip(new Path2D('M616 0L1227 0L1440 97L1511 167L1531 416L1325 462L1193 561L1186 605L938 554L875 473L890 419L781 348Z'))
    t(681,47,()=>paving(c,924,580,9243))
    c.restore()
    cracks(c,1924,1920,925,848,.5)
    g(1001,509,176,116,'#64ffcfb5');g(1162,208,273,262,'#1aff9d6d')
    f('M881 331L997 284L1004 226L1096 189L1257 290L1319 264L1307 327L1267 357L1167 387L1151 406L1041 386Z','#14a47d56')
    f('M865 436L959 487L1013 498L1057 550L965 554L895 504L809 519Z','#35d5866c')
    l('M442 712L416 673L420 641L432 600M416 567L461 522L475 522L464 533M1148 927L1166 900L1184 887L1188 866L1215 858M1424 773L1447 768L1441 777L1456 775Q1559 785 1573 758L1599 757','#032d34',3)
    for(let i=0;i<140;i++){
      const x=448+r()*1201,y=x<604?643+(x-448)*.64:x<1112?736+(x-604)*.35:915-(x-1112)*.39
      t(x,y,()=>{
        f('M-31 -17Q-10 -38 4 -20L10 -36L31 -38L18 -20L36 -11L29 -1L16 -8L9 8L-16 14Q-19 3 -38 -2Z','#031d2d41')
        if(i%2)l('M-17 -21Q-27 -22 -24 -12L-18 -3L-21 16L-17 32M13 -8L7 6L10 20','#0221296c',1.3)
      },.4+r()*.8,.9+r()*.5)
    }
    c.restore()
  })

  for(const [i,x,y] of [[0,569,381],[1,846,264],[2,1394,922]]){
    obj('flow-'+i,'忘川 · 流光 '+(i+1),'光影',x,y,[-173,-142,369,274],(c,{t,g,f,l},u,k,a)=>{
      t(0,0,()=>{
        g(0,0,142,39,'#ecfffe5a')
        for(let j=0;j<5;j++){
          t(wave(u+j*.14)*17*a,j*7-18,()=>{
            l('M-85 0Q-62 -3 -32 1Q-19 3 5 -1L18 -2M24 -3L32 -3','#d3fcfc59',1.4)
          })
        }
      },1,1,-.51)
    },{ripple:'水波荡漾'})
  }
  const fog=[[169,378],[206,440],[221,351],[270,390],[322,303],[369,254],[410,258],[453,236],[507,212],[532,159],[635,182],[668,237],[684,243],[449,296],[520,293],[546,281],[363,348],[187,315],[299,459]]
  fog.forEach(([x,y],i)=>{
    obj('soul-'+i,'彼岸亡魂 '+(i+1),'角色',x,y,[-34,-81,68,116],(c,{t,p,f,v},u,k,a)=>{
      t(0,(wave(u+i/7)-wave(i/7))*4*a,()=>{
        c.globalAlpha=i<4?.36:.5
        f('M-26 12L-21 -33L-14 -38Q-8 -63 2 -57Q17 -56 15 -30Q29 -23 24 14L21 24L11 0L4 17L-5 1L-11 24Z',v(-58,26,i%3?'#3b9ed0':'#317f99','#227d77','#154e4600'))
        f('M-3 -28Q-1 -45 10 -44Q19 -39 14 -29L11 -26L5 -15L4 -25Z','#06152f')
      },.77,.8+i%4*.086,.06*wave(u+i*.4))
    },{float:'缓缓浮起'})
  })
  const banks=[[499,176,.69],[648,191,.58],[333,357,.9],[560,40,1]]
  banks.forEach(([x,y,z],i)=>{
    obj('crystal-'+i,'水晶供台 '+(i+1),'建筑',x,y,[-70,-123,140,169],(c,{p,h,t,f,l,e,g})=>{
      t(0,0,()=>{
        e(0,18,52,21,'#01142588')
        e(0,9,40,13,'#524e23','#09152b',2)
        p('M-30 8L-21 1L-12 -19L-45 -40L-38 -53L-29 -49L-32 -87L-21 -97L-19 -86L-3 -108L7 -94L13 -106L24 -63L44 -69L38 -41L11 -18L16 -2L30 6Q12 22 -30 8Z',h(-43,45,'#132c47','#3185bf','#1d2672','#14365a'),'#0c2433',2)
        f('M-37 -48L-19 -65L-17 -91L-7 -55L5 -73L14 -83L7 -61L32 -72L21 -56L22 -40L7 -34Z','#1b2355')
        p('M-45 -40Q12 -19 42 -47L41 -33Q-5 -7 -40 -32Z','#686433','#0b2729')
        l('M-18 -92L-17 -69L-24 -66M6 -90L11 -83L9 -72M14 -46L22 -57L30 -59','#5ed3d6',3)
        g(-8,-38,67,64,'#00889243')
      },z,z)
    })
  })
  const violet=['#3385ab','#2471a3','#3d88c8','#1f537a','#4068ae'], frost=['#bcf6ef','#c1e8f8','#daf3ee','#537fa2']
  ;[[640,485,150,51,382],[764,449,94,43,223],[820,476,70,32,93],[503,525,72,34,141],[437,248,127,61,242],[995,247,77,59,190],[1077,301,72,42,131],[1246,176,62,21,109],[1279,444,115,47,156],[630,614,74,44,72],[1255,746,129,36,238],[206,572,87,42,134],[1581,383,77,44,76]].forEach(([x,y,w,b,n],i)=>{
    obj('field-'+i,'岸边花簇 '+(i+1),'植被',x,y,[-w-20,-b-28,w*2+40,b*2+49],(c,{t,p,e,l,f,g})=>{
      const r=rand(i+94),white=[6,7,8].includes(i)
      g(0,0,w+8,b+9,white?'#3df4cb60':'#041c3f69')
      for(let j=0;j<23;j++){
        t((2*r()-1)*w*.89,(2*r()-1)*b,()=>{
          l('M0 7Q-3 -2 -1 -12M2 8L5 -6L11 -15','#071e39ad',.94)
          e(-2,-12,2.4,4.1,'#206466','#0a3348cc',.8,-.41)
          f('M1 -3Q-7 -4 -7 -9Q-2 -7 1 -3Z','#387c68')
        })
      }
      flowers(c,n,w,b,i+178,white?frost:violet)
      if([4,10,11,12].includes(i))g(0,0,w+10,b+16,'#031d2cc0')
    })
  })
  obj('arcade','廊庑 · 蓝晶石柱','建筑',1267,0,[-25,0,701,523],(c,{t,p,f,l,e,h,v})=>{
    for(const [x,y] of [[60,40],[148,88],[235,131],[605,358],[687,394]]){
      t(x,y,()=>{
        p('M-62 -236L42 -237L59 -53L54 64L-6 102L-63 70Z','#03102c','#01051b',4)
        p('M-61 -6L1 26L60 -10L56 59L-3 90L-65 59Z',h(-60,60,'#144266','#5382ab','#1b5faa','#051a40'),'#082544',3)
        l('M-64 -15L-2 18L56 -17M-64 56L-1 86L58 53','#57deb7',3)
        for(const side of [-1,1])t(0,0,()=>{
          p('M5 34L52 6L51 51L4 77Z','#5087b8','#042547')
          l('M14 64L27 40Q18 49 14 44Q24 28 31 38Q40 21 49 23Q52 30 43 31Q38 29 42 26M32 41Q40 28 48 37L36 43Q34 55 27 47Q21 60 14 64','#133455',1.7)
          f('M28 67L49 46L32 50L7 73Z','#46c0b7')
        },side,1)
        p('M-47 -350H39L45 -14L-1 11L-46 -20Z',h(-46,47,'#0e1937','#164a88','#177b9d','#0f1770','#032132'))
        for(let j=0;j<9;j++)t(-42+j*10,-19+23*Math.sin(j*.4),()=>{
          p('M-2 -337H4L2 -4L-2 -12Z',['#064acd','#3575b8','#060f2b','#40d5cc'][j%4],'#072342',1.2)
        })
        l('M-20 -260L-18 -33M31 -144L32 -34M-42 -128L-41 -57','#65f9f0',3)
      })
    }
  })
  for(const [i,x,y] of [[0,1166,-52],[1,1669,211]]){
    obj('mask-'+i,'青铜面甲 '+(i+1),'建筑',x,y,[-245,-219,512,433],(c,{t,g,p,e,f})=>{
      if(i){
        p('M-58 -115L-38 -188L13 -244L51 -205L54 -110L38 -44Z','#165ba6','#020c26',4)
        e(2,-153,46,45,'#13080a','#416346',4)
        e(13,-177,8,8,'#37eada')
      }
      t(0,0,()=>relief(c),.91,1,.07)
      g(-16,26,217,171,'#01141b99')
      g(-105,115,68,50,'#006e9aac')
    })
  }
  obj('pennant','垂穗战旗','建筑',1712,414,[-102,-168,203,322],(c,{p,f,e,l,h,t},u,k,a)=>{
    const z=wave(u)*a*4
    t(0,-113,()=>{
      p('M-58 -12L-15 -2L19 -29L47 -33L39 136L-3 177L-59 146Z',h(-47,38,'#1c244b','#14343f','#233363','#112436'),'#030d23',3)
      p('M-48 -3L-35 -18L-29 142L-46 118L-51 127ZM31 -10L40 -25L33 122L25 137Z','#454935')
      l('M-31 11L-19 134L-4 152L12 135L25 -14M-11 -3Q4 14 -8 31L-14 17','#09192e',3)
      for(let j=0;j<12;j++){
        const x=-59+8*j,y=142+33*Math.sin(j*.32)
        t(x,y,()=>{l('M0 0L0 12','#050f25',1.6);e(0,14,2,4,'#42442b','#04102a')},1,1,z*.03)
      }
      l('M-5 175L-4 235','#070e1f',5)
      p('M-16 227L4 218L-2 250Z','#534a35')
    },1,1,z*.007)
  },{wind:'布边摆动'})
  obj('sconce','圣火台','建筑',1826,358,[-67,-93,120,235],(c,{f,p,l,h,t,e})=>{
    p('M-41 -82L39 -74L38 -9L20 14L5 18L6 124L-13 128L-16 10L-35 -9Z',h(-40,40,'#032736','#316893','#174e7f','#1c282d'),'#02141e',4)
    f('M-11 21L-4 17L-5 126L-11 121Z','#60b9b2')
    for(let j=0;j<5;j++)t(-42+j*15,-14+13*Math.sin(j*.7),()=>{
      p('M-8 -24Q-12 18 6 20Q14 18 7 8Q5 14 3 13Q-1 9 4 -1L10 -18Z','#52512e','#03151d',2)
    })
  })
  obj('fire','苍蓝圣火','光影',1830,298,[-142,-143,285,286],(c,b,u,k,a)=>flame(c,u,a,true),{burn:'青焰跃动'})
  for(const [i,x,y,s] of [[0,558,757,-1],[1,1688,680,1],[2,1393,819,1]]){
    obj('arrows-'+i,'断箭 '+(i+1),'地形',x,y,[-144,-146,286,178],(c,{l,t,p,f})=>{
      const r=rand(80+i)
      for(let j=0;j<8;j++)t(r()*56-24,r()*25-25,()=>{
        l('M0 0L103 0','#051226',4)
        l('M0 0L103 0','#686375',1.7)
        p('M73 -2L82 -7L98 -7L89 -2ZM73 2L89 2L98 7L82 7Z','#386681','#020d25',1)
      },s*(.5+r()*.44),.87,-s*(r()*1.23+.05))
    })
  }

  obj('circle','石板圆台','地形',915,373,[-132,-82,263,163],(c,{p,t,l,e,g,v,h})=>{
    g(0,0,130,80,'#83fafa95')
    e(0,0,111,57,'#186e82')
    const r=rand(9812)
    c.save();c.scale(1,.51)
    for(let j=0;j<3;j++){
      const n=22-j*6,sz=103-j*25
      for(let i=0;i<n;i++){
        const a=i*2*pi/n+j*.16
        t(0,0,()=>{
          const b=pi/n,z=sz+r()*5
          const x=(sz-23)*Math.cos(b),y=(sz-23)*Math.sin(b)
          p('M'+x+' '+y+'L'+(z*Math.cos(b))+' '+(z*Math.sin(b))+'A'+z+' '+z+' 0 0 0 '+(z*Math.cos(b))+' '+(-z*Math.sin(b))+'L'+x+' '+(-y)+'Z',Math.cos(a)>.24?'#4fd7dd':'#3f9fb0','#183e5f',2)
          l('M'+(z-2)+' -10L'+(z-3)+' 6','#74e6da',3)
        },1,1,a)
      }
    }
    e(0,0,45,45,'#3b95b4','#255076',2)
    c.restore()
    g(-49,-17,151,91,'#1b2a64a3')
  })
  obj('patroclus','帕特洛克罗斯','角色',902,348,[-72,-64,143,128],(c,{p,t,l,f,e,h,v},u,k,a)=>{
    const z=wave(u)*a
    e(5,19,56,20,'#18274e60')
    p('M-2 7L6 -2L13 4L23 -6L35 -12L41 -4L43 6L48 18L49 24L43 26L32 15L29 2L24 12L38 27L42 39L35 40L13 30L1 25L-10 16Z','#49394e','#25213d')
    p('M-5 7L10 11L22 -5L31 -2L18 9L16 19L27 29L15 27L1 22Z','#2c243b')
    l('M12 22L20 27L29 31M29 -2L36 -4M36 9L41 17','#826278',2)
    t(0,0,()=>{
      p('M-13 -21L-16 -11L-26 -5L-29 7L-31 11L-43 14L-50 21L-43 18L-45 23L-38 20L-32 19L-26 15L-21 6L-14 6L-6 -6Z','#644761','#281f42',1.5)
      p('M-32 4L-29 -3L-16 -5L-20 6L-25 5Z','#a0788d','#583354',1)
      p('M-25 -2L-21 -16L-13 -25L9 -28L19 -22L24 -13L31 -14L31 -4L15 2L11 10L-13 19L-12 4L-20 2L-15 -4Z','#362542')
      p('M-17 -10L-9 -17L15 -16L17 -6L5 -4L-3 10L-3 15L-11 19L-7 12L-12 12L-10 6Z',h(-14,15,'#5e4c77','#937a94','#54334e'),'#231b3c',1.2)
      p('M16 -18L26 -24L30 -18L24 -14L32 -12L34 -8L26 -5L21 -10L12 -10Z','#60425f')
      l('M19 -20L21 -14M24 -14L27 -9M-10 1L7 -3','#b18d97',2.1)
      t(1,-27,()=>{
        e(0,-1,20,18,'#534270','#221c3d')
        p('M-17 -6Q-13 -25 1 -18L13 -11L20 -1L14 6L18 13L13 16L12 10L7 12L8 18L-2 14L-10 5L-15 2Z','#28182c','#211936',1.3)
        p('M-17 -9Q-7 7 8 7L20 -1Q18 14 -1 14Q-15 9 -17 -9Z','#77617b','#39294d',1)
        l('M-11 -13L-6 -11L-4 -7M6 10L9 8M-13 1L-10 4','#aa96ad',2)
      },1,1,z*.063)
    },1,1-z*.036,z*.019)
    e(17,-17,3,3,'#b58c69','#342843')
  },{rest:'低头歇息'})
  for(const [i,x,y] of [[0,782,444],[1,1044,316],[2,1429,521],[3,1210,648]]){
    obj('stela-'+i,'披纱石像 '+(i+1),'建筑',x,y,[-43,-180,86,199],(c,{f,p,l,h,v,g,t},u,k,a)=>{
      const bright=i<2
      p('M-15 0L-21 -121L17 -121L16 -13L10 -13L8 -7Z',h(-22,19,bright?'#2072be':'#0e1737',bright?'#3ac3fb':'#115388',bright?'#70d8cc':'#145672'),'#0c3255')
      t(0,-130,()=>{
        p('M-10 -12Q-11 -30 1 -28Q13 -28 11 -4L15 13L25 20L26 42L22 72L19 95L15 92L14 84L9 99L6 99L3 82L-4 74L-8 111L-13 104L-15 86L-20 96L-23 87L-26 50L-29 34L-27 28L-29 18L-26 11L-11 6Z',v(-24,104,bright?'#1f4c6c':'#09313b',bright?'#226583':'#073d48',bright?'#1d939c':'#0a4157'),'#042237',1.2)
        l('M-24 34L-18 50L-14 44L-13 56M-12 18L-6 29L-2 30L1 19M10 49L14 43L18 48L20 20M-14 0L-12 -11','#0d2e48',1.4)
        f('M-24 25L-18 51L-16 73L-22 85L-23 72L-26 45Z','#0a1a3b79')
      },1,1,.023*a*wave(u+i*.23))
    },{stir:'轻纱飘动'})
  }
  obj('hero','扎格列欧斯','角色',960,541,[-60,-135,120,180],(c,{p,t,f,e,l,h,g},u,k,a)=>{
    const breath=wave(u)*a
    f('M-22 1L17 -13L38 -15L19 -2L-7 12L-18 15L-19 20L-26 22L-25 18L-37 20L-22 11L-34 8L-23 6Z','#0c0520')
    g(-16,12,22,8,'#f71e4655')
    p('M-9 -58L9 -56L18 -18L23 -10L14 -6L9 -19L0 -34L-7 -20L-12 4L-7 9L-14 13L-26 10L-17 6L-13 -26Z','#a21029')
    f('M-8 -48L0 -47L-9 -22L-13 -19L-13 -33ZM4 -42L9 -50L13 -29L11 -26Z','#e4171d')
    p('M-14 -26L-8 -24L-14 4L-21 7L-17 -4ZM10 -21L17 -22L23 -9L17 -5Z','#97a8c2','#280b2b',1.3)
    f('M-18 6L-10 7L-12 11L-25 9ZM17 -6L23 -11L24 -7L19 -3Z','#ffb051')
    t(0,-50,()=>{
      p('M-5 2L-15 0L-18 -10L-12 -26L-10 -29L-14 -34L-11 -39L0 -37L1 -33L14 -34L19 -20L11 -15L13 -4L1 9L-7 6Z','#471c2e')
      p('M-14 3L1 -5L8 -12L13 -5L9 2L1 6L-3 15L-13 12L-19 16L-12 6Z','#c81222')
      f('M-16 -5L-7 -14L2 -20L7 -21L-2 -15L-6 -4L-10 4L-16 7Z','#ff1728')
      p('M-11 9L6 -1L10 -5L13 -4L9 2L-8 16Z','#fcf5d9')
      t(0,-29-1.4*breath,()=>{
        p('M-13 1L-19 17L-14 21L-10 19L-4 3L4 0L10 8L13 21L8 27L13 29L20 21L22 6L19 3L19 -6L12 -12L4 -11L-2 -8L-16 -8Z','#f9d4bd',ink,1.4)
        f('M13 5L20 7L19 13L15 11ZM12 17L19 19L16 23L10 21ZM-17 9L-11 12L-13 16L-18 13Z','#ac0b24')
        p('M-15 -6L0 -11L4 -5L6 4L10 8L4 13L-3 18L-16 15L-8 4Z','#981329')
        p('M-10 12L8 -7L11 -4L7 1L8 12L12 16L4 24L-4 23L1 19L-3 17Z','#23182c')
        p('M-17 -6L-11 -13L-7 -9L-9 -3L-7 0L-14 3L-19 2Z','#eaf2f3','#070e2a',1)
        p('M-5 -14L-2 -20L3 -17L10 -20L22 -15L22 -7L17 -5L11 -8L6 -3L2 0L-1 7L-8 2L-5 -6L-10 -8Z','#f7f9f0',ink,1.3)
        e(2,-9,4,6,'#454155','#443043',1)
        f('M2 -8L5 -7L3 -6L-1 -6ZM-13 0L-15 4L-19 5L-14 -3Z','#99a4c2')
        t(3,-24,()=>crown(c),1.05,1.02,.07*breath)
      })
    },1,1,.032*breath)
  },{idle:'静候交谈'})
  obj('walk','石桥 · 波纹砖','地形',719,809,[-234,-186,517,423],(c,{p,t,l,h,f,v})=>{
    const d='M-218 103L93 -182L267 -95L-7 187L-56 179L-108 156L-149 132Z'
    p(d,v(-172,185,'#296285','#284368','#1d3549','#09282f'),'#07132d',3)
    c.save();c.clip(new Path2D(d))
    t(-242,-178,()=>paving(c,505,371,831))
    f(d,h(-212,203,'#052526c1','#122c4360','#104d7370'))
    c.restore()
    for(let j=0;j<2;j++){
      for(let i=0;i<12;i++)t(105+j*126-i*24,-139+j*59+i*21.6,()=>{
        p('M-22 9Q-8 -17 18 -3L12 -13L31 -6Q42 6 18 8Q5 4 17 0Q-4 -5 0 8Q-7 19 -25 12Z','#2b4884','#0b1936',1.3)
        l('M-18 9Q-7 -10 12 1M28 -2Q29 7 14 4','#3377af',2)
        f('M-18 10L-4 6L-8 12ZM14 -7L21 -3L30 -5L25 -7Z','#224785')
      },j?-1:1,1)
    }
  })
  for(const [i,x,y] of [[0,546,866],[1,723,951]]){
    obj('parapet-'+i,'桥栏 '+(i+1),'建筑',x,y,[-19,-277,327,337],(c,{p,t,l,f,h,v})=>{
      p('M-12 24L-13 -9L257 -262L285 -251L285 -201L5 50Z',h(0,275,'#0c4144','#1f4264','#2e4a64'),'#01182e',3)
      for(let j=0;j<10;j++)t(j*28,3-j*25,()=>{
        p('M-10 -9L16 -34L35 -28L7 -2L6 10L1 6L1 24L-6 28L-8 38Z','#143c55','#0c293b',1.1)
        l('M-10 4L-7 18M2 -17L9 -19L16 -29M7 -2L31 -23','#29597a',1.6)
      })
    })
  }

  // Cup, forearm and falling beads share the same articulated shoulder, elbow and wrist.
  const offerings={pour:'倾杯献酒',salute:'举杯致意'}
  function armature(c,u,k,a,draw){
    const {t,p,l,e,h,f,g}=brush(c)
    const pose=(1-Math.cos(2*pi*u))*.5*Math.min(1.6,a),pour=k==='pour'
    const upper=pose*(pour?.28:.85),lower=pose*(pour?-.48:.51)
    t(0,-44,()=>{
      if(draw){
        p('M-3 -5L-11 4L-7 10L-2 10L4 2L2 -2Z','#647ce3','#101035',1.1)
        l('M-9 2L-5 6L-2 6','#a8cbff',1.3)
        e(-2,-1,3,3,'#7481eb','#22244a',1)
      }
      t(-7,7,()=>{
        if(draw){
          p('M2 -2L-2 6L-14 4L-16 -1L-12 -4Z','#a2cce3','#18132d',1.3)
          p('M-8 -3L-12 6L-17 2L-13 -4Z','#394bb6','#161137',1)
          e(-16,0,4.5,5,'#8297dd','#1a1542',1)
        }
        t(-16,1,()=>{
          t(-20,0,()=>{
            if(draw){
              p('M-13 -4Q-10 15 7 8L21 2L20 -1L7 0Z',h(-14,15,'#262f86','#7197ef','#30276b','#495ee1'),'#0e0d31',1.3)
              e(0,-3,13,6.5,'#151142','#5767bf',1)
              e(0,-1,8,3,'#8398ff')
              l('M-10 0L-8 3M-5 3L-3 6M3 4L5 6','#bfddef',1.3)
            }else{
              t(-12,-3,()=>{
                const z=pose*(pour?.93:.21)
                g(0,0,8+7*z,7+8*z,'#69e6ff8c')
                e(0,0,1.4,1.1,'#adf4ff')
                c.rotate(-upper-lower-pose*(pour?-1.05:-1.36))
                for(let j=0;j<5;j++){
                  let r=(u*4+j*.2)%1
                  e(-r*9*z,(1+31*z)*r*r,1.1,1+r*2*z,'#9bf6ff')
                }
              })
            }
          })
        },1,1,pose*(pour?-1.05:-1.36))
      },1,1,lower)
    },1,1,upper)
  }
  for(const [i,x,y] of [[0,816,617],[1,1018,708],[2,533,842],[3,698,950]]){
    obj('plinth-'+i,'石像基座 '+(i+1),'建筑',x+14,y,[-59,-39,120,129],(c,{e,p,f,l,h,t,v})=>{
      const shade=['#7890c2','#132a41','#32797a','#19314d'][i]
      e(0,63,57,22,'#030d288b')
      p('M-39 -7L41 -7L39 55L-2 80L-41 59Z',h(-45,41,shade,'#17244b',shade),ink,1.7)
      for(const j of [-1,1])t(0,0,()=>{
        p('M7 30L32 20L32 54L7 67Z',shade,'#111a40',1.6)
        l('M7 62V35L29 25M4 28L35 14','#99d7e86d',1.9)
      },j,1)
      p('M-44 -16L37 -14L44 -11L38 15L3 31L-1 29L-5 28L-43 11Z',shade,'#0e1b41',1.3)
      p('M-44 -10L4 -32L43 -9L7 10L6 20L1 13L-9 13L-25 20L-29 5L-37 4Z',h(-41,39,'#0a2448','#483ba0','#16244a'),'#041837',1.2)
      f('M-44 -9L-22 -23L-9 -18L-15 0L-20 -2L-19 8L-33 3ZM30 -5L42 -11L39 9L22 8L17 14L9 6Z','#062f34')
      f('M-25 7L-8 9L-24 16ZM14 6L26 2L31 15Z','#47a5cd')
      if(i!==0){c.globalAlpha=.51;e(0,-11,42,14,'#04162e')}
    })
    obj(i===0?'shade':'attendant-'+i,i===0?'持杯石像':'献酒侍者 '+(i+1),'建筑',x,y,[-127,-129,205,191],(c,{p,l,t,f,e,h,v,g},u,k,a)=>{
      const z=wave(u)*a
      e(6,-1,29,7,'#09062387')
      p('M-4 -65L10 -63L19 -36L26 -6L14 -2L6 -15L1 0L-18 -4L-8 -24L-9 -46Z',h(-13,19,'#3e4c9b','#4356c9','#170b38','#313094'),'#100d35',1.3)
      p('M-6 -40L0 -43L6 -36L11 -5L1 0L-8 -2L-14 -5Z',h(-12,10,'#4059ba','#7195f6','#2b2e72'),'#150d3f',1.3)
      l('M-8 -6L-4 -27L-7 -11M-4 -43L9 -33L14 -23','#98c1fa',1.2)
      p('M-14 -53L1 -56L11 -43L9 -38L-5 -45L-10 -39L-17 -42L-22 -39L-23 -48Z','#2a3694','#121944',1.3)
      p('M-18 -46Q-26 -57 -9 -56L-5 -50L-12 -36Z','#5264bf','#12133a',1)
      l('M-19 -46Q-25 -56 -15 -53L-8 -49M-5 -44L1 -40','#a5c9ec',2)
      t(-6,-61,()=>{
        p('M-1 -23Q23 -11 21 5L32 6L34 -3L33 -12Q33 -21 29 -19Q24 -30 21 -26Q14 -38 11 -30L-2 -27Z','#4656c5','#0f1140',1.2)
        l('M6 -24Q29 -13 25 3M13 -26Q23 -20 25 -13','#1c217f',2)
        p('M-14 -16Q0 -34 12 -16L14 -1L11 3L21 3Q34 3 30 11L23 10Q29 16 22 16L4 8L-6 -3L-12 2Z','#242777','#171045',1.4)
        p('M-19 -24L-4 -31L5 -27L12 -20L-1 -19L-16 -22L-12 -15L-7 -14L-4 -18L5 -17L1 -8L4 -3L-1 1L-13 -1L-16 -13Z',h(-14,5,'#84aafe','#4c5dc4','#1c1a69'),'#0e0f3d',1.2)
        p('M-21 -23L-8 -30L1 -31L11 -24L-4 -24L-9 -21Z','#151342')
        p('M-18 -10L-10 -13L-6 -17L-3 -9L-5 -5L-12 -3L-16 -6L-17 -3Z','#83a3ff','#101234',1)
        f('M-17 -9L-11 -7L-8 -9L-10 -5L-14 -4L-17 -7Z','#26216a')
        e(6,-6,3,5,'#5363a1','#080e2c',1.3)
        l('M-13 -14L-12 -21M0 -26L-3 -31','#8188d5',1.1)
      },1,1,.043*z)
      armature(c,u,k,a,true)
      if(i) {
        c.globalCompositeOperation='source-atop'
        c.fillStyle=['','#020325b0','#07333c99','#04112d99'][i];c.fillRect(-121,-120,190,168)
      }
    },offerings,i===0?{link:'cup'}:{})
  }
  obj('drops','杯沿水滴','光影',816,617,[-120,-140,200,223],(c,b,u,k,a)=>armature(c,u,k,a,false),offerings,{link:'cup'})
  obj('haze','河岸薄雾','光影',0,0,[0,0,1920,1080],(c,{g,f,h,v,l})=>{
    g(680,565,341,368,'#316ecd36')
    g(875,105,435,460,'#00649540')
    g(575,283,182,179,'#229c8052')
    g(1097,314,364,298,'#41ffc654')
    g(419,745,276,235,'#0f697046')
    g(231,151,403,411,'#010e15bb')
    g(13,36,554,520,'#000307ed')
    g(1720,193,149,184,'#0719226c')
    g(1538,672,279,183,'#00081699')
    f('M0 0H1919V1080H0Z',h(-7,1910,'#01090bc1','#02172200','#02142800','#01142900','#01051633'))
    f('M0 0H1919V1080H0Z',v(0,1080,'#01112732','#03142700','#01122900','#01223700','#03081745'))
    l('M0 408Q78 449 88 516L164 575Q186 650 156 713L154 812M0 503Q77 538 89 625Q95 661 111 655','#05162380',2)
  })
  for(const [i,x,y,w,b] of [[0,576,264,95,545],[1,663,231,75,466],[2,783,187,89,397],[3,1094,217,106,428],[4,849,532,197,221]]){
    obj('rays-'+i,'彩色光束 '+(i+1),'光影',x,y,[-w-14,-b/2-23,2*w+28,b+48],(c,{f,e,g,h,t,v},u,k,a)=>{
      const z=wave(u+i*.2)*a
      c.globalCompositeOperation='lighter'
      g(0,0,w,b/2,i===4?'#369dff54':'#50ffe946')
      t(4*z,0,()=>{
        c.globalAlpha=(i<3?.47:.13)+z*.046
        g(0,-5,16,b/2,'#7effeead')
        g(10,-5,12,b/2,'#b7c7ff91')
        g(-14,11,11,b/2,'#06e5f5c9')
        g(24,5,7,b/2,'#ffa8dd84')
        f('M-3 '+(-b/2)+'h7v'+b+'h-7Z',v(-b/2,b/2,'#aaffff00','#c6fffdbc','#aaffff00'))
      })
    },{shine:'光柱流转'})
  }
  obj('standard','东岸 · 长剑旗杆','建筑',1843,625,[-76,-128,169,450],(c,{p,t,e,l,f,h,v})=>{
    p('M-17 34L28 42L50 71L42 209L1 238L-18 112L-18 82Z',v(20,243,'#1896e3','#202b75','#080d1d'),'#021127',4)
    p('M-16 62L14 96L42 70L37 129L8 142L-9 106Z','#030414')
    f('M-9 102L19 145L37 105L39 157L7 227Z','#29328e')
    p('M-18 -90L-3 -91L15 -44L21 -6L5 -1L-3 -31Z','#766e31','#021124',3)
    for(let i=0;i<8;i++)t(-6+i*2,-75+i*9,()=>e(0,0,13,5,'#263359','#0c100d',2,-.2))
    e(-16,-93,15,13,'#555729','#08101b',3)
    p('M-46 61Q-58 8 -10 -8Q46 -8 47 71L35 76Q31 7 3 12Q-25 10 -34 61Z','#5f5a26','#020b1b',4)
    for(let j of [-1,1])t(j*39,61,()=>{
      e(0,0,13,17,'#181d13','#081126',2)
      e(-5,1,9,8,'#566222','#041522',2)
      l('M-10 5Q3 11 2 -1Q-4 -7 -7 -1','#1b2221',3)
    })
  })
  obj('edge','西岸 · 石门残迹','建筑',61,953,[-63,-201,170,332],(c,{p,f,l,e,t,v})=>{
    p('M-71 -152L17 -116L75 -163L92 -137L74 -121L52 -42L76 -20L46 2L24 153L-71 130Z',v(-111,90,'#05252c','#041416','#000307'),'#02080b',3)
    p('M-79 -48L15 -4L76 -48L73 -36L24 3L24 14L52 2Q54 -16 73 -12Q86 -11 80 -7L55 8L29 18L4 20L-55 0Z','#33331d','#020811',3)
    l('M72 -123L15 -89L-50 -114M63 -94L20 -61L4 -67','#010b0e',5)
    e(46,-23,14,9,'#27240b','#020911',3,-.6)
  })
}

// -scene elysium

// +scene athena
scenes.athena=function(add){
  const {pen,turn,sin,bell,glint}=hadesDialogue
  const shade='#261f16',sun='#fff7a6',cyan='#bcfcff',bronze='#aa8754',bone='#939ab8',ink='#08060b'
  function gem(c,x,y,r,lit='#f6d390'){
    const [p,f,s,e,g]=pen(c)
    e(x,y,r,r*1.03,g(x-r,y-r,x+r,y+r,sun,bronze,'#49301d',sun),shade,1)
    e(x-.2*r,y-r*.15,r*.74,r*.78,g(x-r,y-r,x+r*.5,y+r*.3,lit,sun,'#af643d'),shade,.7)
    e(x-.3*r,y-.32*r,r*.51,r*.53,lit,null)
    s(`M${x+.35*r} ${y-.84*r}q${r*.48} ${r*.2} ${r*.47} ${r*.73}`,cyan,r*.13)
  }
  chamber()
  add('crest','盔缨 · 靛蓝弧冠','立绘',371,208,266,652,(c,t,k,v)=>{
    const [p,f,s,e,g]=pen(c)
    turn(c,438,371,.018*sin(t)*v)
    p('M406 338Q386 291 402 241C455 221 555 222 583 281Q607 324 592 409Q551 579 553 822L508 843Q490 745 511 557L471 393Z',g(401,252,589,361,'#a6a5c9','#4e5789','#253872'),'#191010',2.7)
    f('M405 335Q388 287 404 242L480 231Q475 298 440 330Z','#abaccc')
    f('M424 350Q467 327 498 349Q524 370 518 430L474 451Z','#231b15')
    f('M595 325L556 364 590 355 549 389 507 627 556 627Q565 522 589 437Z','#7680b0')
    s('M405 320Q412 300 448 321L479 262 M552 259L543 300 558 262','#6d6e8c',1.2)
    s('M402 310Q393 278 403 243Q452 228 509 235Q556 243 575 275',sun,3)
    s('M406 244L429 237 M461 232L513 235',cyan,4)
  },{sway:'冠缨轻摆'},{link:'oracle'})
  add('owl-arm','左臂 · 托鸟手套','立绘',176,498,202,287,c=>{
    const [p,f,s,e,g]=pen(c)
    p('M322 662Q282 684 244 703L213 704 225 739Q240 803 330 742L358 686Z','#6b5547')
    f('M307 675L242 704 229 720 278 719Z','#b8a586')
    p('M292 689L306 670 326 669 332 720Q292 737 284 718Z',bone)
    p('M250 702Q227 743 251 770L271 767Q252 730 271 692Z',g(237,705,264,760,sun,bronze,'#826741'),shade)
    s('M247 707L243 717 264 706 270 695',sun,4)
    p('M246 701L229 743 244 768Q195 758 191 750L185 706 205 590Q193 568 211 554L247 532 255 505 267 505 272 539 286 541 269 554Q268 565 247 581L243 614Z',ink)
    p('M204 624L199 563 215 559 220 534 246 521 253 528 276 545 258 563 241 579 246 619Z','#161016')
    p('M204 620L187 692 194 750 201 755 194 714 201 672 223 609Z',bone)
    f('M205 596L242 598 253 572 271 567 284 540 263 541 253 546 211 555Z','#000')
    for(let i=0;i<3;i++){
      const x=208+13*i,y=545-i*5
      p(`M${x} ${y-4}l12 -10 3 21 -12 6 -4 -11Z`,g(x,y-10,x+4,y+10,sun,sun,'#241a15','#966739'))
    }
    p('M250 510Q252 502 266 508L269 536 255 546 249 541Z','#5d5a5b')
    e(256,523,5,7,'#907552',shade,1)
    p('M211 570L239 559Q251 536 284 539L283 545 274 547Q254 571 214 581Z','#100e10')
    f('M208 574L219 564 236 566 226 561 214 563 217 558ZM246 561Q253 540 282 541L262 547Z',sun)
    f('M202 613L244 610 242 622 218 653 243 684 242 697 209 661 199 684 189 688 204 651 201 635 217 642 232 620 201 621Z','#98734a')
    f('M188 690L229 682 244 684 245 696 225 692 187 701Z','#a38a69')
    s('M198 632L215 652 228 670','#090503',2)
    s('M190 703Q176 746 206 751','#845c9f',2)
  })
  hadesDialogue.owl(add)
  add('robe','垂褶长袍与束带','立绘',238,585,341,535,c=>{
    const [p,f,s,e,g]=pen(c)
    p('M356 624Q258 631 250 793Q242 920 311 939L325 1087H529L478 739Z','#0a0810')
    p('M350 718L305 738 308 879Q274 867 251 780Q244 913 310 923L341 1088H529L459 758Z',g(394,822,410,1048,'#aaa7b8','#e4d6c8'))
    f('M256 766Q266 912 309 911L298 870Q270 839 256 766 M325 984Q382 1101 474 1038L475 1080 425 1071Q368 1073 325 984','#050307')
    f('M322 968Q396 1068 453 1010L480 1016 391 1039Z','#cb8882')
    s('M351 936Q397 1008 466 932 M348 946Q390 1020 474 953 M330 991Q393 1071 463 1020 M308 905Q269 905 255 828','#332323',1.7)
  })
  add('armour','黄金胸甲 · 太阳纹','立绘',274,513,347,449,c=>{
    const [p,f,s,e,g]=pen(c)
    p('M409 529L473 514 475 591 516 609 507 651 493 756 460 814 358 839 315 718Q323 658 408 604Z',g(406,617,514,563,'#7c6758','#a2937e','#b28557'))
    f('M406 526L483 516 433 607 424 613Z','#241c14')
    f('M424 615L471 549 471 590 494 601 469 617Z','#a79a8e')
    p('M505 604Q439 591 351 644Q300 681 299 730L341 879Q339 944 399 947Q488 937 482 813L502 671Z',g(333,675,402,923,'#866539','#b79b64','#d2b880'),'#1d1614',2.5)
    f('M300 716Q375 731 454 710L479 693L472 786 450 736 448 718Q408 730 420 736L304 730Z M314 763Q318 844 360 852Q371 882 343 882Z','#110c06')
    f('M354 745Q384 772 425 742Q391 779 354 745Z M462 800L447 789 463 773 445 745 466 737 493 753Z','#281e11')
    p('M298 719Q321 635 407 613L384 642Q448 602 539 600L456 706Q360 724 298 719',g(318,639,348,717,'#f5d58f','#a6824f','#776041'))
    s('M298 708Q321 646 401 617 M298 717L414 708','#faf1d4',4)
    p('M349 682Q356 651 404 627L433 622 400 667Q369 700 345 693Z','#191012')
    e(389,637,34,17,'#61534d',shade,2,-.58)
    e(395,636,23,12,sun,'#e6bb61',1,-.6)
    for(let i=0;i<5;i++)gem(c,332+16*i,679+7*Math.sin(i*.9+1),8)
    for(let i=0;i<6;i++)e(398+i*6,699+(i%2)*7,2,2.5,'#b89461','#44361f',.9)
    p('M341 870Q364 905 431 829L475 809Q494 916 457 927Q378 966 355 935Z',g(349,915,463,935,'#ebe6ce',sun,bronze))
    for(let i=0;i<4;i++)for(let j=0;j<5;j++)s(`M${347+14*j+i*3} ${893+11*i-j*1.2}q3 7 9 0`,'#17100c',2)
    for(let i=0;i<8;i++){
      c.save(); c.translate(431,875); c.rotate(i*Math.PI/4)
      p('M-7 0Q-20 -52 -6 -61Q5 -64 8 -55C16 -43 -4 -41 -3 -52Q-5 -59 4 -56Q-19 -70 4 0',bronze,shade,.95)
      s('M-9 -57Q-13 -43 0 -19',sun,1.5); c.restore()
    }
    gem(c,430,879,19)
  })
  add('shield-arm','右臂 · 金色肩甲','立绘',396,585,295,235,c=>{
    const [p,f,s,e,g]=pen(c)
    p('M486 619Q569 589 583 689L603 764 636 778 586 812 519 742Q485 792 461 746L434 688Z',g(451,708,560,692,'#784d2e','#655344','#b7ad98'))
    f('M468 710L486 690 518 684 553 693 570 733 513 709 487 725Z','#766454')
    p('M480 700L503 691 516 711 487 717Z','#272015')
    p('M490 649Q502 684 514 743Q498 799 470 761L440 721 459 766Q500 818 521 742L509 655Z',bone)
    p('M475 654Q431 752 474 764L491 778Q441 778 456 750L444 722 463 647Z','#978d98',shade,1)
    p('M523 753Q538 716 581 710L584 719Q547 715 528 761Z',bone,'#4d392c',1)
    f('M575 687L606 765 596 769 571 708Z',sun)
    p('M472 646Q520 605 554 602Q606 640 608 674L579 673Q515 683 472 646Z','#63587b')
    f('M492 630L574 667 579 628 547 600 533 617Z','#999ab7')
    f('M516 630L567 652 523 641 493 648 514 652 539 655Z','#31416b')
    for(let i=0;i<12;i++)e(500+i*6,651+21*Math.sin(i/8),1.4,1.6,'#453846',null)
    p('M404 677Q418 634 486 610Q550 579 598 635L615 674Q618 687 580 673Q566 590 501 637Q475 637 450 685Q419 713 404 677Z',g(458,655,494,608,bronze,'#815d39',sun),shade)
    f('M412 669Q438 631 525 609L505 626 449 646Z M534 614Q599 603 611 673L579 672 569 638Z',ink)
    s('M411 661Q556 546 605 645',sun,4); gem(c,432,666,6)
  })
  add('aegis','埃癸斯 · 月纹金盾','立绘',433,742,443,500,(c,t,k,v)=>{
    const [p,f,s,e,g]=pen(c)
    turn(c,638,788,.025*sin(t)*v)
    c.translate(640,981);c.rotate(.24);c.scale(.94,1)
    e(0,0,197,208,g(-96,-180,66,85,'#fffca1','#ecc976','#030204','#141006'),shade,4)
    e(0,0,163,175,g(0,-142,0,99,bronze,'#fce77d','#050204'),shade,2)
    e(0,0,154,168,0,sun,2)
    e(0,0,94,105,'#070604',sun,4)
    e(7,-32,85,79,g(-68,-51,67,-12,'#ffdca2','#ffffbb','#d9e9c2'),ink,1.5)
    f('M-67 -63Q-20 -72 -29 -92L-52 -90Z',cyan)
    for(let i=0;i<48;i++){
      c.rotate(Math.PI/24)
      s('M-10 -202Q0 -189 10 -202',i%3===1?ink:bronze,1.7)
      if(!i||i%12===0){e(0,-134,22,21,ink,sun,1);gem(c,0,-142,16)}
    }
    glint(c,-127,-121,3+v*bell(t)*10)
  },{brace:'稳住盾面'})
  add('fingers','护手 · 扶盾','立绘',554,735,135,73,c=>{
    const [p,f,s,e,g]=pen(c)
    p('M566 779L585 756 600 761 610 744 627 751 642 749 665 759 679 790 623 796 613 775 589 799Z','#958567')
    for(let i=0;i<3;i++){
      c.save();c.translate(i*13,-i*2)
      p('M606 755L620 759 628 771 639 793 628 797 620 789 615 769 606 767Z','#a79575',shade,1.2)
      f('M606 755L620 759 628 771 616 767 606 762Z',sun);c.restore()
    }
    gem(c,583,786,12)
  })
  head()
  hadesDialogue.panel(add,true)

  function head(){
    add('plait','银发侧辫','立绘',269,520,156,184,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      turn(c,393,545,.046*sin(t)*v)
      p('M399 538Q335 550 336 564L334 582Q303 585 302 608L314 626 298 655 314 667 353 639 369 604 388 588Z','#262443')
      f('M396 550Q348 556 338 568L341 584 307 601 311 615 347 601 346 591 390 583Z',sun)
      f('M397 558L347 568 343 588 307 606 311 626 337 610 348 625 362 591 380 591Z',bone)
      f('M389 572L354 580 345 598 315 609 323 637 305 654 331 652 340 633 343 598 353 595Z',ink)
    },{sway:'发辫轻摆'},{link:'oracle'})
    add('hair','银发 · 额卷和鬓发','立绘',317,360,251,245,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M375 437Q390 380 451 382L512 434Q542 447 530 462Q558 481 532 501Q573 531 523 551L495 573 473 561 462 539 399 570Q386 587 353 576L373 534Q333 528 350 509L339 486 362 458Q350 451 375 437Z',g(345,439,524,499,'#8893ae','#d6d8e4','#7e84a4','#b5bfcf'),shade,2.2)
      f('M369 487L362 461 386 460 371 450 397 438 410 415 464 442 486 468 513 464 502 490 549 531 520 559 490 570 431 533 396 548 352 520Z','#18151b')
      f('M347 510L342 482 359 471 355 481 368 479 362 501 375 495 351 519Z M372 472L407 442 381 455 405 422 361 445Z','#454457')
      f('M410 427L441 411 503 432 521 453 506 445 508 476 474 456 457 434 461 450 442 435 418 449Z','#cbcfdc')
      f('M457 436L480 446 464 440 488 470 507 471 525 484 529 502 505 493 486 479 492 477 469 471Z','#75756e')
      f('M411 440L450 442 454 453 430 450 415 452ZM369 454L390 444 397 433 394 451 379 459ZM342 483L351 468 371 474 368 486ZM472 456L512 470 482 468Z','#c7e7ca')
      for(let i=0;i<6;i++)s(`M${365+i*6} ${486-i*5}l-9 12 M${487+i*5} ${473+i*2}l10 8`,'#262328',.75)
    })
    add('athena','雅典娜 · 神谕与目光','立绘',361,428,174,167,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c), talk=k==='speak'?v*Math.abs(sin(t*3))**3:0,
      blink=Math.min(1,v*(bell(t)**14)),look=sin(t)*v
      p('M395 472L421 451 478 467 488 498 480 526 467 546Q443 571 426 571Q415 572 408 562L398 543 392 513 387 500Z',g(390,467,485,515,'#958980','#554840','#897864','#ad9b86'),shade,2)
      f('M387 499L396 476 412 485 415 500 411 496 407 508 399 508 403 534 420 562 430 571 415 569 401 553 391 524Z','#4f4540')
      f('M476 519L467 547 453 558 427 571 416 559 435 560 439 556 448 554Z','#625343')
      f('M415 537L437 534 428 530 429 511 449 503 465 511 451 534 458 537 484 508 488 474 465 481 446 493 438 505 430 506 418 492 412 516 416 520Z','#715e4a')
      f('M391 483L417 476 453 474 476 477 453 481 436 485 421 491 410 484Z','#b6aa96')
      p('M471 508Q478 492 488 494Q502 505 488 518L479 521 472 532Z','#7d6f60',shade,1)
      s('M481 498Q493 497 488 505L482 502 488 511 477 513 M409 509L411 500 413 501 M443 509L454 508 466 503','#4d4032',1.5)
      f('M467 479L485 494 476 495 480 499 476 506 480 512 475 521 470 521 472 514 467 508 473 496Z','#807b7c')
      p('M393 491Q392 477 398 479L411 484 416 490Q396 481 393 491 M430 486Q444 469 468 479Q446 475 434 490Z','#342722','#20170f',1)
      s('M397 483L407 487M432 486L446 480','#cbb8cd',1.5)
      for(const j of [0,1]){
        c.save()
        c.translate(j?452:407,j?498:501);c.rotate(j?-.08:.28); c.scale(j?1:.72,1)
        f('M-15 -3Q-11 -12 16 -7L10 -8 17 -1 8 5 -8 6Z','#574532')
        f('M-13 0 Q-12 -7 6 -4L15 -6 13 -3 15 -4 8 2 -5 2 -12 4Z','#180f09')
        c.scale(1,1-.96*blink)
        f('M-10 1Q-5 -5 8 -2Q2 5 -10 1Z','#eee8d4')
        e(-1+look*.8,0,3.5,3.8,'#ebdc8a','#6d552d',.7)
        e(-1+look*.8,0,1.7,2.7,'#605336',null)
        e(1.3+look,0,1.3,1.4,'#ffffff',null)
        s('M-10 1Q-6 -5 9 -3L14 -6 M-7 3L6 3','#403426',.84)
        c.restore()
      }
      f('M415 496L411 512 418 523 426 518 423 500Z','#998673')
      f('M411 506L410 519 415 524 422 524 431 521 439 523 432 528 422 532 413 528 409 522Z','#47301b')
      f('M415 522L420 520 432 519 426 523Z','#ac9d86')
      f('M414 524L420 527 427 524 435 523 432 525 428 525 423 530 417 530Z',ink)
      e(425,517,1.5,1.4,sun,null)
      f('M414 548L427 550 443 545 432 556 420 555Z','#31251e')
      e(430,546,12,1.1+talk*2,ink,null)
      f('M413 547Q421 534 426 539L430 537Q442 540 447 546L431 544 423 548Z','#666a88')
      f('M416 545L422 539 426 540 431 539 438 541L428 541 423 543Z','#afb5d6')
      c.translate(0,talk*2)
      f('M420 548Q433 545 443 547Q430 559 420 548Z','#797c9a')
      f('M424 549L435 549 429 552Z',cyan)
    },{speak:'开口回应',gaze:'凝神眨眼'},{link:'oracle'})
    for(const [id,x,y,w] of [['left',382,557,13],['right',506,539,21]]){
      add('earring-'+id,'耳坠 · '+(id==='left'?'远':'近'),'佩饰',x-43,y-40,86,84,(c,t,k,v)=>{
        const [p,f,s,e]=pen(c)
        turn(c,x-9,y-16,.11*sin(t)*v)
        c.translate(x,y)
        c.scale(w/21,1)
        gem(c,0,0,21,'#ffdbb6')
        glint(c,-7,-12,2+bell(t)*v*3)
      },{sway:'耳坠晃动'},{link:'oracle'})
    }
    add('helmet','雅典娜 · 黄金头盔','立绘',357,300,165,152,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M413 373Q399 347 404 325C413 298 448 313 449 331L456 330 460 339 467 339 472 350 480 356 488 367 495 384 443 366 445 387Z',g(419,321,474,374,sun,bronze,'#ae7f4a',sun),shade)
      p('M412 363L408 334Q417 307 441 330L436 354 422 359Z','#efca74',shade,1)
      f('M418 320L439 341 422 340Z',sun)
      f('M410 341L422 344 439 336 425 346 424 356Z','#251911')
      s('M409 345Q403 323 420 316Q437 310 449 335 M417 363L426 365 435 361',shade,1.4)
      for(let i=0;i<3;i++)gem(c,448+i*15,349+7*i,6)
      p('M374 431Q392 345 456 374Q502 390 511 435Q435 389 374 431Z',g(390,410,473,389,'#2c231a','#f7d789','#99643e',sun),shade,2)
      f('M376 430Q390 381 422 374L413 408Z','#1e1810')
      for(let i=0;i<5;i++){
        c.save()
        c.translate(390+25*i,[405,391,391,398,407][i]); c.rotate([.4,.45,-.3,-.8,-.55][i]); c.scale(i===0||i===4?.46:.78,.87)
        gem(c,0,0,15,i<=1?'#5c492f':sun)
        c.restore()
      }
      f('M409 420L417 450 445 450 411 457 376 470 399 455Z','#20170e')
    })
    add('diadem','额心日轮','佩饰',365,418,112,91,(c,t,k,v)=>{
      const [p,f,s,e]=pen(c)
      gem(c,420,472,13,sun)
      for (const [x,y] of [[401,476],[439,472],[421,488]])e(x,y,2.3,2.3,sun)
      glow(c,420,472,22,22,'#fff6a54c')
      glint(c,415,464,2+v*bell(t)*8)
    },{gleam:'金冠反光'})
  }

  function chamber(){
    add('sanctum','祝福厅 · 菱形地砖','场景',0,0,1920,1080,c=>{
      const [p,f,s,e,g]=pen(c),r=rand(133)
      c.fillStyle=g(600,1050,1140,-80,'#07130e','#172011','#2a2117')
      c.fillRect(0,0,1920,1080)
      glow(c,1310,-65,320,252,'#c74a005d')
      for(let i=-5;i<7;i++)for(let j=0;j<18;j++){
        c.save()
        c.translate(1390+280*i+(j%2)*140,165+(j-4)*70)
        p('M-140 0L0 -70 140 0 0 70Z',r()>.5?'#0d010028':'#79634b0c','#0c0907',1.1)
        s('M-138 2L-74 32M-69 37L-5 68M10 67L130 6','#84715444',1.3)
        if((i+2*j)%2===0){
          p('M-59 0L0 -30 59 0 0 30Z M-31 0L0 15 31 0 0 -16Z',g(-50,5,50,-8,'#99724e55','#aa814e45','#d6a87335'),'#171009',.5)
          s('M-30 0L0 -15 30 0','#080602',4)
          s('M-34 -10L-30 -4 -39 6M12 14L18 17 17 24','#191009',.8)
        }
        for(let u=0;u<11;u++)e(150*r()-75,60*r()-30,r()*1.7,.7,'#04020488',null)
        c.restore()
      }
      p('M-60 -165L1910 840 1400 1230 -90 441Z',g(733,141,515,620,'#241f10','#39411c','#16200d'))
      glow(c,965,536,468,250,'#9c701850')
      for(const y of [0,418])for(let i=-1;i<12;i++){
        c.save()
        c.translate(224+172*i,23+86*i+y)
        p('M-139 -8L-42 -57 139 34 42 83Z','#32251655','#0c0909',1)
        s('M-125 -9L-45 -50 125 36 46 76 -65 22 -38 15 30 51 62 36 34 22 20 28 33 35','#100c06',1.4)
        s('M-125 -13L-45 -53 128 34M-52 32L43 80 109 50','#89693e66',1)
        c.restore()
      }
      s('M1292 -28L1424 42M1292 -17L1424 53','#090706',5)
      for(let x=1294;x<1425;x+=21){
        s('M'+x+' -20v'+(.53*(x-1294)+4),'#423111',7)
        s('M'+x+' -20v'+(.53*(x-1294)+4),'#160f09',2.5)
      }
      e(622,442,297,138,'#130f0d','#18130e',7)
      for(let i=0;i<5;i++)e(618,432,284-i*10,124-i*5,'#2a2417','#120f0c',i===0?4:.9)
      p('M507 401Q547 356 637 354Q685 358 704 381L670 389 684 432 778 395 731 454 766 472Q729 523 658 520L670 498 711 482 666 478 553 516 567 465 599 423 566 391Z','#352f20')
      s('M622 379Q642 346 659 377L642 387 628 382 646 370M686 487Q722 469 742 480L726 496 699 493 721 484','#14100a',2)
      for(let i=0;i<240;i++){
        const x=r()*1920,y=r()*1080
        e(x,y,2+r()*14,.8,r()>.95?'#37a22888':'#06040355',null,1,.44)
      }
      f('M0 745L713 1100H0ZM1920 627L1000 1080H1290L1920 767Z','#060606')
      s('M0 810L576 1098M1920 680L1040 1116M1920 699L1054 1132','#0f1c0b',11)
    })
    for(const [i,x,y] of [[0,1134,399],[1,661,168],[2,26,477],[3,519,733]])add('warden-'+i,'守卫石柱 '+(i+1),'建筑',x-270,y-560,422,655,c=>{
      const [p,f,s,e,g]=pen(c)
      c.translate(x,y)
      p('M-110 -48L105 -25 113 -4 -68 85 -253 0Z','#050305')
      for(const side of [-1,1]){
        c.save();c.scale(side,1)
        p('M0 0L111 -55 106 -86 103 -139 113 -154 113 -180 86 -191 86 -532H0Z',side>0?'#10150d':'#212318','#030203',4)
        p('M0 -40L100 -91V-149L0 -100Z',side>0?'#263317':'#354422')
        c.save();c.transform(1,-.5,0,1,0,-87)
        for(let j=0;j<3;j++){
          s('M3 32V0H31V28H10V8H24V20H17V14','#090807',4.7)
          c.translate(33,0)
        }
        c.restore()
        p('M0 -105L113 -161V-177L0 -126Z','#354529')
        p('M0 -136L87 -182V-515H0Z','#0a0c04')
        s('M6 -209V-387M18 -246V-365M67 -245V-338','#23200f',2)
        p('M4 -143L8 -197Q17 -286 51 -300Q78 -299 86 -263L85 -243L81 -252L89 -196L55 -160Z',g(60,-284,64,-156,'#12230c','#275422','#0d1e0a','#1c4015'))
        p('M26 -211L73 -235Q78 -181 48 -172Q31 -178 26 -211Z','#030602')
        f('M23 -214L49 -245 43 -231 68 -241 78 -266 78 -240 84 -235 53 -223Z','#33751e')
        s('M41 -192Q65 -193 68 -217L60 -201 50 -196M45 -205L50 -209 45 -211','#214118',1.2)
        f('M8 -147L35 -180 42 -165 72 -192 88 -194 44 -160 25 -149Z','#3e9d273b')
        c.restore()
      }
    })
    for(const [i,x,y,size] of [[0,1489,143,1],[1,1591,188,.97],[2,1650,209,.72],[3,1703,249,.98],[4,1601,252,.79],[5,1651,293,.9],[6,1688,387,1.12],[7,1031,401,1.04],[8,1090,437,1.09],[9,639,726,1]])add('urn-'+i,'双耳陶罐 '+(i+1),'陈设',x-63,y-142,126,165,c=>{
      const [p,f,s,e,g]=pen(c)
      c.translate(x,y);c.scale(size,size)
      e(-4,-4,38,11,'#0007',null)
      for(let a of [-1,1])e(a*15,-80,12,12,null,'#110d03',4)
      p('M-11 0L-11 -9C-39 -41 -45 -66 -12 -77L-8 -91 -15 -96 -14 -103H14L15 -95 9 -90 12 -77Q57 -67 11 -9L11 0Z',g(-33,-50,33,-47,'#201406',i%3?'#161004':'#4d371a','#130f08'))
      e(0,-101,14,5,'#090702','#342310',1)
      s('M-33 -54Q0 -40 33 -54M-11 -9Q0 -6 11 -9','#090604',6)
      s('M-30 -62Q0 -47 30 -62M-16 -15Q0 -10 16 -15','#614321',2)
      for(let a=-3;a<4;a++)e(a*6.5,-29-Math.abs(a),2.2,9,'#090701',null,1,.12*a)
    })
    add('colossus','柱廊暗影','建筑',1620,0,300,743,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M1624 -50L1919 -50H1940V639L1799 674Q1702 646 1729 424Q1684 397 1745 260L1734 150 1759 60Z','#040502')
      e(1824,540,87,79,'#0c170b')
      p('M1732 395L1746 318 1744 260 1764 103 1756 38 1830 103 1818 254 1850 312 1869 404 1912 427 1856 456Z','#070905')
      f('M1716 352L1744 387 1791 397 1804 418 1842 432 1918 387 1855 453 1812 441 1794 425 1745 413Z','#142312')
      p('M1703 706L1731 572 1756 702 1729 735Z','#11240c')
      s('M1710 697L1728 707 1752 698M1728 707V620','#060905',3)
    })
    add('dusk','殿堂暗角','光影',0,0,1920,1080,c=>{
      const fill=c.createRadialGradient(879,469,150,879,469,1055)
      fill.addColorStop(0,'#00000009');fill.addColorStop(.55,'#00000034');fill.addColorStop(1,'#000000d9')
      c.fillStyle=fill;c.fillRect(0,0,1920,1080)
    })
    add('aegis-light','盾徽 · 落光','光影',649,-190,383,837,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      glow(c,836,451,168,134,'#5853b54a')
      e(837,481,63,37,'#2019209c','#776247',2.6)
      for(let i=0;i<11;i++) {
        const x=835+sin(i*.314)*26
        e(x,293*sin(i*1.37)+232+sin(t*2+i)*v*23,2,97,'#ffc75611',null,0,.028)
      }
      e(836,211,4+2*bell(t*2)*v,265,g(830,2,836,445,'#717df840','#4b53bcaa','#4457b4'))
      for(let j=0;j<18;j++){
        const z=(t+j/18)%1
        glow(c,836+sin(j*.33)*17,437-417*z,8,8,'#797dff66')
        e(836+sin(j*.33)*17,437-417*z,1+bell(z),3*bell(z),'#9786e38f',null)
      }
    },{descend:'光尘升腾'})
    add('boon','雅典娜的祝福 · 盾徽','神物',712,290,287,267,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      c.translate(836,450-6*v*bell(t*2))
      turn(c,0,0,.15*sin(t)*v)
      p('M-49 -19L-93 -88 -37 -32 -29 -94 -11 -53 -1 -135 7 -51 44 -105 22 -43 122 -105 50 -22 114 -45 53 -9 C62 69 -64 69 -49 -19Z','#303b88','#1d1633',1)
      glow(c,0,0,92,90,'#ffcc3c3d')
      e(0,0,45,46,g(-3,-44,0,43,'#8a661e','#bda639','#867037'),null)
      e(0,4,32,32,'#968875',null)
      for(let a=0;a<4;a++){e(0,-25,5,6,'#8d8176','#241220',2);c.rotate(Math.PI*.5)}
      e(0,0,22,22,'#948476','#241220',2)
      e(0,0,18,18,null,'#2f1e24',1)
      e(0,0,3.3,3.3,'#3f2328',null)
    },{orbit:'盾徽悬浮'})
    add('tendrils','冥火 · 绿烟','光影',1526,488,198,243,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      glow(c,1624,637,82,64,'#51ff2524')
      for(let j=0;j<3;j++){
        c.save();turn(c,1626,647,.12*sin(t+j/3)*v);c.translate(j*15,10*sin(t+j/3)*v)
        s('M1599 661Q1611 629 1598 610L1620 581 1596 564 1594 517',g(0,517,0,652,'#acf98400','#85ba5749','#6da73882'),6)
        c.restore()
      }
    },{curl:'冥火缭绕'})
    hadesSpeaker(add,false)
    add('olympus','奥林匹斯金辉','光影',284,-182,380,807,(c,t,k,v)=>{
      const [p,f,s,e,g]=pen(c)
      glow(c,468,238,154,347,'#eec94d48')
      for(let j=0;j<15;j++){
        const x=484+sin(j*1.22)*51
        const y=78+112*bell(.27*j+t)
        e(x,y,1+j%4,242,g(x,-31,x,400,'#c5971600','#e7b93655','#ffe39822'),null)
        if(j%4===0)glint(c,x,y,1.6)
      }
      s('M307 97L332 174 M568 280L604 218','#f7eb8555')
    },{shine:'天光跃动'})
  }
}

// -scene athena
return {names,featured,keys:Object.keys(scenes),create(key){if(!Object.hasOwn(scenes,key))throw Error('未知场景');return createStage(key)}}
})()
