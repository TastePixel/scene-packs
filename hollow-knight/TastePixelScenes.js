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

// 头、斗篷、双足和骨钉以颈部为父锚点。所有动作的第一格均可回到选图姿态。
function cast(key,add) {
  const poses={
    'dirtmouth':[1028,807,'rest','#17152a','#fffefd','#3f466b',0],
    'lake-of-unn':[975,716,'leap','#031723','#e0faf5','#1a747e',-.35],
    'city-of-tears':[1023,740,'strike','#0a142f','#fcfbff','#526287',-.13],
    'crystal-peak':[790,598,'dash','#342c5d','#fffffe','#372e5c',.12],
    'false-knight':[1336,739,'strike','#101636','#eef5ff','#353d5c',-.12],
    'white-palace':[993,574,'float','#343654','#fff','#727e9b',-.19]
  }
  const [x,y,main,ink,shell,cloth,angle]=poses[key]
  const all={rest:'静坐',leap:'跃起',strike:'挥斩',dash:'冲刺',float:'滞空',walk:'行走'}
  const clips={[main]:all[main],...all}
  const link={duration:main==='strike'?1320:main==='dash'?1080:2160,link:'knight',frames:24}
  const tau=Math.PI*2
  function place(c,u,a,k){
    const s=Math.sin(u*tau)*Math.min(k,1.5),f=Math.sin(Math.PI*u)**2*Math.min(k,1.5)
    c.translate(x,y)
    if(a==='leap'||a==='float'){c.translate(-s*12,-f*(a==='float'?20:34));c.rotate(-.14*s)}
    if(a==='dash')c.translate(30*s,-5*f)
    if(a==='strike'){c.translate(8*f,main==='strike'&&key==='false-knight'?12*f:-3*f);c.rotate(s*.08)}
    if(a==='walk')c.translate(0,-3*Math.abs(s))
    return [s,f]
  }
  if(main==='dash'){
    add('wake','水晶冲刺 · 尾焰','特效',0,132,974,875,(c,u,a,k)=>{
      const [s,f]=place(c,u,a,k)
      const r=rand(43)
      c.scale(1-.18*f,1-.1*f)
      const flare='M-38 -96 Q-54 -172 -198 -241 L-139 -185 L-280 -216 L-160 -146 Q-270 -190 -364 -138 L-299 -112 L-525 -76 L-268 -58 L-546 -36 L-315 -20 L-489 20 L-283 25 L-391 109 L-205 69 L-236 134 L-143 97 L-212 199 Q-73 148 -33 36 L-105 -23 Z'
      glow(c,-190,-15,445,320,'#fff5ffff')
      for(const b of [32,17,4]){
        c.save();c.filter='blur('+b+'px)'
        path(c,flare,linear(c,-546,0,-62,0,['#fff0','#ffffffaa','#fff','#fff']))
        c.restore()
      }
      const g=linear(c,-620,0,-92,0,['#ffffff00','#ffffff7a','#ffffffff'])
      for(let i=0;i<62;i++){
        const py=r()*168-94,l=240+r()*272+46*s
        oval(c,-l*.58,py,l*.47,1+r()*2.9,g,null,0,(r()-.5)*.04)
      }
    },{dash:all.dash},link)
  }
  if(main==='strike'){
    add('arc','骨钉 · 月牙刀光','特效',x-318,y-240,455,407,(c,u,a,k)=>{
      const [s,f]=place(c,u,a,k)
      const boss=key==='false-knight'
      c.translate(-6,-34)
      c.rotate(s*.43)
      c.scale(boss?1.25:1,1)
      c.globalAlpha*=.035+.965*Math.pow((1+Math.cos(tau*u))/2,4)
      const curve=boss?'M52 -42 C-10 -88 -137 -54 -147 -9 Q-152 28 -18 45 Q-155 -23 11 -18 L-14 -32 Q5 -40 52 -42Z':'M13 -58 Q-123 -34 -142 11 Q-132 44 0 51 Q-165 12 13 -58 Z'
      const light=linear(c,-122,-10,26,0,['#fff','#fff','#ffffffda','#fff0'])
      for(let r of [12,4,1]){
        c.save();c.filter='blur('+r+'px)';path(c,curve,light);c.restore()
      }
      for(let i=0;i<4;i++){
        c.save();c.translate(i*4,i*7)
        path(c,boss?'M-136 -4 Q-100 -78 31 -52':'M-127 6 Q-98 -40 32 -61',null,light,i===2?5:1.7)
        c.restore()
      }
    },{strike:all.strike},link)
  }
  const fill='#0b1120'
  add('hero','小骑士','角色',x-158,y-177,316,292,(c,u,a,k)=>{
    const [s,f]=place(c,u,a,k)
    const sit=a==='rest',run=a==='walk',dash=a==='dash',rise=a==='leap'
    const battle=a==='strike', hover=a==='float'
    // The returning stroke crosses the front of the body just before the bright frame.
    const swing=battle ? -.46*s-2.95*Math.min(k,1.1)*Math.pow(Math.sin(Math.PI*u**3),2) : 0
    const breath=sit ? -2.2*f : -1.4*s
    const p=(d,v,b=ink,w=3)=>path(c,d,v,b,w)
    c.save()
    if(dash)c.scale(-1,1)
    if(battle||rise) {
      c.save()
      c.translate(0,rise?2:18);c.rotate((rise?-.87:-.18)+swing);if(rise)c.scale(1.23,1)
      p('M-12 -3 L20 -5 L90 1 L20 4 L-12 3 Z','#b7bcca',ink,2.4)
      p('M15 -7 Q7 0 16 8',null,ink,4)
      c.restore()
    }
    c.save()
    c.rotate(dash?-1.34:rise?-.88:hover?-.46:0)
    p('M-14 -9 L13 -8 Q20 22 8 27 L-10 27 Q-17 18 -14 -9Z',fill)
    for(let j=-1;j<=1;j+=2){
      c.save();c.translate(j*6,22);c.rotate(j*(run?s*.82:rise?-.3+s*.5:dash?.18:sit?.06*s:.12+.18*s))
      p(sit?'M-4 -3 Q-6 20 -1 23 Q5 22 4 -3':'M-4 -4 Q-6 19 0 20 Q4 19 4 11 Q9 3 4 -5',fill,ink,2)
      c.restore()
    }
    c.restore()
    c.save()
    c.translate(0,breath)
    c.rotate(.055*s)
    if(sit){
      for(let j of [-1,1]){
        c.save();c.scale(j,1)
        p('M-3 0 Q-5 20 5 30 Q14 34 29 30 Q23 26 20 15 L13 -6Z',cloth)
        p('M3 1 Q9 24 18 30 M8 -1 Q13 18 24 26',null,ink,2)
        c.restore()
      }
    } else if(dash||rise||hover){
      c.save()
      c.rotate(rise?-.54:hover?.13:0)
      c.scale(dash?1.27:.82,1)
      p('M-12 -3 Q-2 17 30 11 Q46 12 66 '+(7+5*s)+' Q56 2 62 -2 Q50 -2 56 -9 Q42 -18 35 -19 Q10 -20 -12 -3Z',cloth)
      p('M-6 -4 Q7 9 56 -2 M5 -8 Q32 -13 50 -8 M-4 3 Q24 15 46 7',null,ink,2.5)
      p('M4 -2 Q30 2 52 -5',null,'#bcd8ff6b',2)
      c.restore()
    } else {
      c.rotate(s*.12)
      p('M-12 -4 Q-12 28 9 33 Q28 37 35 29 Q25 23 25 11 Q20 -3 15 -6Z',cloth)
      p('M-5 1 Q-3 20 22 31 M4 -2 Q8 14 30 29 M12 -2 Q18 9 28 19',null,ink,2.4)
      p('M-10 0 Q-16 14 -11 21 L-6 10Z',cloth)
    }
    c.restore()
    // 绘制面具和两角。坐姿正面和奔跑侧面的透视不同。
    c.translate(0,breath)
    c.rotate((dash?-angle:angle)+(sit?f*.15:.06*s))
    if(sit){
      p('M-28 -40 C-46 -59 -33 -78 -18 -83 L-22 -76 L-17 -74 Q-36 -56 -18 -47 Q0 -50 18 -47 Q34 -57 20 -75 L24 -77 L20 -83 C41 -80 48 -55 28 -40 L28 -17 Q28 3 0 1 Q-27 2 -28 -16 Z',shell)
      for(const j of [-1,1])oval(c,j*14.7,-17,7.6,7.8*(1-.93*Math.pow(Math.min(1,Math.max(0,-s)),15)),'#292639')
    } else {
      c.scale(rise?1.03:1,1)
      p('M-19 -41 Q-25 -64 -14 -78 Q-11 -76 -12 -71 L-9 -70 Q-15 -57 -10 -43Z',shell)
      const head='M-25 -12 Q-31 -39 -16 -45 Q-9 -49 5 -48 Q13 -64 8 -82 L12 -80 L13 -76 L17 -71 Q21 -56 14 -45 Q26 -43 26 -21 Q29 -1 9 -1 Q-20 4 -25 -12 Z'
      p(head,shell)
      oval(c,-12.5,-17.5,5.9,9.9,ink,null,0,-.09)
      oval(c,-25.1,-17,2.6,7.6,ink,null,0,.02)
    }
    c.restore()
  },clips,link)
}

function hud(key,add) {
  const [count,filled,level,geo]={
    'dirtmouth':[4,4,1,2005],'lake-of-unn':[5,5,.12,278],
    'city-of-tears':[4,3,.84,1],'crystal-peak':[4,4,0,0],
    'false-knight':[5,5,1,49],'white-palace':[4,2,0,null],
    grimm:[9,9,.32,32],hive:[9,9,1,11757],mushrooms:[4,2,.7,null],jellyfish:[5,5,.46,2],
    monochrome:[5,5,0,0],arena:[4,4,0,3400],map:[4,4,.31,2927],
    'blue-cave':[9,6,0,11676],paintmaster:[9,9,.55,11676],'moss-charger':[9,6,0,51]
  }[key]
  const [dx,dy]={dirtmouth:[-5,-4],'city-of-tears':[0,-3],map:[-4,-3],mushrooms:[-10,-9]}[key]||[0,0]
  const cracked=key==='moss-charger'
  if(cracked){
    const layer=add,scale=.82
    add=(id,label,type,x,y,w,h,draw,...options)=>layer(id,label,type,336+x*scale,8+y*scale,w*scale,h*scale,(c,...args)=>{
      c.translate(336,8);c.scale(scale,scale);draw(c,...args)
    },...options)
  }
  const ink='#050511'
  add('crest','灵魂容器 · 羽饰','界面',109+dx,52+dy,260,154,(c)=>{
    c.translate(dx,dy)
    const silver=linear(c,160,70,165,138,['#fffefd','#f7edf2','#beb8c0','#fcf7ff'])
    path(c,'M227 98 Q279 113 355 103 L351 116 Q286 130 227 108Z',silver,ink,2)
    path(c,'M134 165 Q112 104 171 78 Q187 71 194 65 L192 78 C218 74 236 89 282 82 Q275 93 254 96 Q262 102 276 99 L281 118 Q253 112 206 94 Q131 79 134 165Z',silver,ink,3)
    path(c,'M138 112 Q148 100 168 94 Q170 86 192 78 M190 92 Q205 88 245 103 L268 99 M250 105 L262 104',null,'#675a675e',2)
  })
  add('soul','灵魂容器 · 液面','界面',105+dx,65+dy,164,164,(c,u,a,k)=>{
    c.translate(187+dx,146+dy)
    const s=Math.sin(2*Math.PI*u)*k
    if(level===1){c.shadowColor='#ffebe6d0';c.shadowBlur=10}
    oval(c,0,0,56,55,linear(c,0,-55,0,58,['#15172a','#252748','#364467']),ink)
    c.shadowBlur=0;c.save();c.beginPath();c.arc(0,0,54,0,7);c.clip()
    path(c,'M-29 5 C-31 -40 35 -39 29 7 M39 -5 Q38 31 -4 36 L-25 32',null,'#44517766',5)
    const y=55-112*level+3*s
    c.beginPath();c.moveTo(-60,y);c.quadraticCurveTo(0,y+s*5-5,60,y+3);c.lineTo(60,60);c.lineTo(-60,60);c.fillStyle=level===1?'#fff8f5':'#fff9fe';c.fill()
    if(cracked)path(c,'M-57 -20L-48 -49L5 -60L59 -43L56 -10L28 -40L14 -31L16 -19L5 -26L-3 -22L-25 -33L-48 -9Z','#020811',ink,3)
    if(cracked)path(c,'M14 -31L22 -7L30 8L26 20L37 33 M30 8L18 6L9 1 M-25 -33L-9 -14L0 -18',null,ink,3)
    if(level>.5){
      if(level===1)c.filter='blur(1.6px)'
      for(const j of [-1,1])oval(c,25*j,22,17,13,'#35334a',null,0,-j*.64)
    }
    c.restore()
    if(level===1)glow(c,0,0,74+1.7*s,74+1.7*s,'#fff4ef6b')
  },{pulse:'灵魂律动'},{duration:3000})
  for(let j=0;j<count;j++){
    const x=288+58*j+dx
    add('mask-'+(j+1),'面具 '+(j+1)+(j>=filled?' · 空':''),'界面',x-25,78+dy,50,65,(c,u,a,k)=>{
      c.translate(x,110+dy)
      const z=1+.07*Math.sin(Math.PI*u)**2*k;c.scale(z,z)
      const dark=j>=filled
      path(c,'M0 23 Q-18 14 -17 -5 C-15 -26 14 -26 17 -6 Q18 13 0 23Z',linear(c,-15,-8,13,0,dark?['#191832','#282741','#232442']:['#eee0eb','#fff4f6','#e0cbdc']),ink,2.9)
      if(!dark)for(const i of [-1,1])oval(c,i*6.9,8.5,3.15,5.25,ink,null,0,-i*.34)
    },{pulse:'跳动'},{duration:1600+j*160})
  }
  if(count===9){
    for(const [i,[x,y,r]] of [[96,132,12],[100,174,13],[121,208,16]].entries()){
      add('reserve-'+(i+1),'灵魂储备 '+(i+1),'界面',x-23,y-23,46,46,c=>{
        c.translate(x,y)
        oval(c,0,0,r,r,linear(c,-r,-r,r,r,['#676982','#222339','#3b394d']),ink,3)
        if(key==='hive'&&i){
          c.beginPath();c.arc(0,0,r-2,0,i===1?Math.PI:Math.PI*2)
          c.fillStyle='#fff9fa';c.fill()
        }
      })
    }
  }
  if(geo===null)return
  add('geo','吉欧 · 徽记','界面',248+dx,147+dy,76,77,(c,u,a,k)=>{
    c.translate(287+dx,187+dy)
    c.rotate(Math.sin(u*6.283185)*k*.18)
    oval(c,0,0,24,24,'#000')
    for(const [x,y,r] of [[-13,-12,-.5],[1,-16,.15],[14,-8,-.3],[-16,3,-.45],[-3,-2,.27],[8,2,.03],[17,6,.48],[-10,15,-.94],[4,13,-.37]]){
      oval(c,x,y,6.5,8.3,linear(c,x-3,y-7,x+3,y+7,['#fffef2','#d5f1fd','#51637b']),ink,1.9,r)
    }
  },{rock:'转动'},{duration:3600})
  add('balance','吉欧 · 数量 '+geo,'界面',314+dx,148+dy,150,73,(c)=>{
    c.font='49px "Times New Roman",serif'
    c.fillStyle='#fffdf9';c.fillText(String(geo),322+dx,206+dy)
  })
}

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

// Gold, crimson and overgrown variants of the same terraced amphitheatre.
function stageHall(add,theme){
  const forest=theme==='moss', red=theme==='grimm'
  const [ink,dark,shadow,mid,metal,rim,sky,fire,haze]={
    grimm:['#1d0c1c','#37152b','#66213d','#a3445d','#d66874','#ffb194','#451836','#ef4768','#fa3964'],
    moss:['#04120f','#0a201e','#22493f','#527966','#91986d','#ffe8a3','#102424','#80ab6b','#96edb3'],
    paint:['#150e32','#1f1739','#4b385a','#986869','#eaa877','#fff7b6','#523451','#ffda94','#ffe0b2']
  }[theme]
  const W=forest?2500:1920,H=forest?1047:1080
  const X=forest?1266:red?1072:1096, Y=forest?60:89, scale=forest?.95:1
  const sx=x=>X+(x-1072)*scale,sy=y=>Y+(y-89)*scale
  function obj(id,label,kind,x,y,w,h,paint,clips,opts){
    add(id,label,kind,sx(x),sy(y),w*scale,h*scale,(c,...p)=>{
      c.translate(sx(0),sy(0));c.scale(scale,scale);paint(c,...p)
    },clips,opts)
  }
  add('vault','远廊与天光','远景',0,0,W,H,c=>{
    const r=rand(1674)
    c.fillStyle=sky;c.fillRect(0,0,W,H)
    glow(c,X,320,forest?998:1400,1080,fire)
    glow(c,X,420,730,550,fire)
    c.save(); c.filter='blur(12px)'
    c.translate(sx(0),sy(0));c.scale(scale,scale)
    path(c,'M-340 140 Q40 196 336 35 Q442 -21 558 -54 Q682 270 732 251 Q757 284 780 307 Q812 256 909 456 L439 501 L-300 280 M1305 120 Q1490 66 1558 -51 L2210 -51 L2231 326 Q1717 242 1658 204 L1644 446 L1460 494 Q1488 173 1422 220 Q1413 293 1411 470 L1350 466 L1345 223Z',sky+'df')
    if(red){
      path(c,'M745 190 Q791 -105 1030 -31 L1110 177 Q970 -106 807 137Z',fire)
      glow(c,1054,352,556,340,fire)
    }else{
      for(let i=0;i<6;i++){
        const x=627+i*122
        path(c,'M'+x+' -45 l90 0 -60 635 -183 0Z',rim+(forest?'18':'77'))
      }
      glow(c,1111,274,600,393,rim+(forest?'38':'cc'))
    }
    c.restore()
    const chorus=canvasTile(Math.ceil(W/4),163),d=chorus.getContext('2d')
    for(let i=0;i<1380;i++){
      const x=r()*W/4,y=r()*95+30+13*Math.sin(x/50)
      oval(d,x,y,4+6*r(),7+r()*13,[ink,mid,shadow,dark,metal][i%5]+'66')
      oval(d,x-2,y-6,2,2,rim+'60')
    }
    c.save();c.filter='blur(7px)';c.drawImage(chorus,0,forest?248:286,W,652);c.restore()
    for(let i=0;i<320;i++){
      glow(c,r()*W,r()*810,24+r()*112,28+r()*129,(i%3?ink:rim)+'0d')
    }
  })
  function capital(c){
    const grad=(x,a,y,b,colors)=>linear(c,x,a,y,b,colors)
    path(c,'M-138 -72H138V314H-138Z',grad(-138,0,138,0,[shadow,dark,ink,dark,dark,mid,shadow]),ink)
    const r=rand(883)
    for(let i=0;i<47;i++){
      const x=r()*270-135
      path(c,'M'+x+' -70v350',null,(i%4?ink:metal)+'32',1+r()*5)
    }
    for(const x of [-128,-104,94,123])path(c,'M'+x+' -70v350',null,ink+'85',5)
    path(c,'M-175 304Q-116 252 118 272L173 299Q149 350 151 383L161 399Q127 448 143 479L130 542L-139 534L-158 400L-134 374Z',grad(-157,0,157,0,[shadow,dark,ink,ink,shadow,dark]),ink)
    for(const y of [272,293,319,506,556,603,635,668]){
      c.save();c.translate(0,y)
      path(c,'M-154 29Q-156 -1 0 0Q159 1 155 27L148 57Q132 42 0 43Q-151 47 -144 60Z',grad(-152,0,152,0,[shadow,dark,ink,dark,mid,shadow]),ink)
      path(c,'M-153 23Q-137 -7 89 1Q133 4 153 18Q125 7 -15 7Q-118 11 -153 23',grad(-147,0,145,0,[mid,ink,ink,rim,mid]))
      c.restore()
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      for(const [x,y,k,skew] of [[65,266,1,0],[95,340,.66,0],[54,348,.8,-.19],[105,382,.59,0],[22,359,.93,-.38],[99,457,.47,0],[33,439,.62,-.3]]){
        c.save();c.translate(x,y);c.transform(k,0,skew,k,0,0)
        path(c,'M-43 149C17 58 4 -3 69 6C98 -4 149 16 103 45Q74 55 54 108L43 149Z',grad(18,13,57,72,[ink,mid,shadow,ink,ink]),ink)
        path(c,'M22 95Q80 -18 116 27Q106 -29 22 95',grad(24,93,80,4,[dark,shadow,rim]))
        path(c,'M27 117Q60 55 96 35Q72 36 27 117',shadow)
        c.restore()
      }
      c.restore()
    }
    path(c,'M-155 512Q-31 463 159 512L95 326Q0 285 -109 332Z',grad(0,330,0,510,[ink+'00',ink+'e0',ink+'f9']))
  }
  for(const side of [-1,1]){
    const x=1072+604*side
    obj('pillar-'+(side+1),'卷叶巨柱','建筑',x-200,-65,400,820,c=>{
      c.translate(x,0);c.scale(-side,1);capital(c)
    })
  }
  obj('throne','旋纹王座','建筑',920,80,305,571,c=>{
    c.translate(1072,88)
    const f=(d,col,w=2.5)=>path(c,d,col,ink,w)
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      f('M0 87C174 45 161 180 105 212Q84 271 76 337L101 410H-2Z',linear(c,2,195,123,189,[mid,shadow,ink,shadow,mid]))
      f('M12 181C151 246 160 85 63 87Q5 102 12 181',linear(c,32,89,93,185,[metal,shadow,ink]))
      f('M29 155C43 94 117 120 105 158C94 191 56 177 71 149Q85 138 85 162Q73 154 81 170Q94 166 91 150C85 120 48 135 49 164Q58 207 115 175C94 211 50 213 29 155',linear(c,54,120,61,192,[rim,shadow,ink,metal]),1.8)
      f('M76 335Q82 247 114 263C141 281 171 215 105 222Q64 230 42 309Z',linear(c,90,221,117,268,[rim,mid,ink]))
      f('M23 339C29 249 112 175 137 205Q90 216 66 319L46 349Z',linear(c,96,196,129,224,[rim,shadow,ink,mid]))
      for(const y of [267,300,358,400]){
        c.save();c.translate(0,y)
        f('M61 68Q70 -18 99 4Q124 7 101 17Q84 24 81 64Z',linear(c,93,3,86,28,[rim,shadow,ink]))
        c.restore()
      }
      c.restore()
    }
    f('M0 145Q92 198 0 384Q-81 207 0 145',linear(c,-50,174,41,196,[dark,metal,mid,shadow]))
    for(let i=0;i<6;i++)path(c,'M-34 '+(208+i*19)+'q25 -45 67 0',null,ink,2)
    f('M-29 169C-101 110 -40 62 4 0Q19 30 46 62Q90 141 25 171Z',linear(c,-63,43,35,140,[rim,metal,mid,shadow]))
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      path(c,'M9 124Q22 75 51 72M18 149Q39 118 63 121M8 53Q16 29 15 26M19 70Q28 46 32 46',null,ink,2)
      c.restore()
    }
    oval(c,0,61,17,22,mid,ink);oval(c,0,61,6,8,metal,ink,2)
    f('M0 183C-44 171 -37 100 1 106C38 103 40 175 0 183Z',linear(c,-25,125,32,151,[rim,metal,mid]))
    for(const s of [1,-1])oval(c,s*15,166,5,9,ink,null,0,s*.23)
    for(const s of [1,-1]){
      c.save();c.scale(s,1)
      f('M12 308H66L64 359Q115 324 125 356Q84 370 84 423H0Z',linear(c,10,335,105,382,[ink,shadow,dark,metal]))
      f('M39 423C61 319 118 401 84 425Q92 372 39 423',linear(c,50,375,45,406,[rim,shadow,ink]))
      oval(c,89,249,18,9,shadow)
      c.restore()
    }
    for(const y of [423,458,510]){
      const x=y-323
      path(c,'M-'+(x*.85)+' '+y+'q'+(x*.85)+' -15 '+(x*1.7)+' 0l11 52h-'+(x*1.7+22)+'Z',linear(c,-x,0,x,0,[ink,metal,shadow,dark,shadow,metal,ink]),ink,2)
    }
  })
  obj('aureole','王座逆光','光影',380,-60,1350,880,c=>{
    glow(c,1082,325,634,506,fire+(red?'4e':forest?'65':'28'))
    if(!red)for(let i=0;i<4;i++)glow(c,650+174*i,173,75,653,rim+'37')
    if(theme==='paint'){
      c.save();c.filter='blur(16px)'
      for(const x of [695,919,969,1102,1221]){
        path(c,'M'+x+' -63l99 0 -90 692 -192 0Z',linear(c,711,-60,712,542,['#fff3ae59','#ffdbc334','#f9b76a00']))
      }
      c.restore()
      glow(c,1072,337,538,420,'#ff9c5e0a')
    }
  })
  function spectator(c,style){
    const shell=linear(c,-39,0,38,0,[shadow,mid,metal,mid,shadow])
    const mask=linear(c,-20,-12,20,20,[rim,metal,mid,shadow])
    path(c,'M-23 18Q-49 62 -29 105L30 104Q48 44 22 12Z',shell,ink)
    c.save();c.clip(new Path2D('M-23 18Q-49 62 -29 105L30 104Q48 44 22 12Z'))
    for(let i=0;i<4;i++)path(c,'M-42 '+(49+i*24)+'q25 -22 88 -15',null,dark,2.6)
    if(style===0)path(c,'M-44 24L-13 19Q40 64 44 101L20 103Q3 60 -44 24',shell,dark,3)
    c.restore()
    c.save()
    if(style===1)c.scale(1,1.43)
    if(style===2)c.scale(1.46,.85)
    const hood=style===1?'M-10 18C-68 -9 -31 -64 0 -41C34 -65 64 -4 12 15Z':'M-6 19C-65 18 -38 -41 -4 -41C47 -40 57 15 8 17Z'
    path(c,hood,linear(c,0,-44,0,18,[rim,mid,shadow,mid]),ink,2.5)
    path(c,'M0 -41V-10M-24 -33Q-14 -32 -5 -7M23 -33Q15 -34 6 -6M-35 -12Q-28 -17 -18 -8M36 -11Q26 -14 19 -8',null,dark,2.4)
    path(c,'M-34 -15Q-35 -25 -25 -32L-18 -28Q-21 -17 -34 -15',rim+'9c')
    c.restore()
    c.save()
    if(style===1)c.scale(.73,1.38)
    path(c,'M-23 13Q-25 1 -13 -8L-3 -14Q9 -14 19 -3Q39 30 -10 23Q-21 22 -23 13Z',mask,dark)
    path(c,'M-23 12Q-20 -8 -2 -13Q12 -12 20 1M-14 21Q6 27 19 19',null,rim,2)
    for(const s of [-1,1])oval(c,s*10,10,5.9,8,dark,null,0,-s*.23)
    c.restore()
  }
  const r=rand(916)
  for(let row=0;row<2;row++){
    for(let i=0,x=forest?-140:-15;x<(forest?2250:2030);i++,x+=52+r()*22+row*7){
      if(!row&&((x>310&&x<660)||(x>1500&&x<1810)))continue
      const y=598+row*99+(r()-.55)*48-(x<380?(380-x)*.29:x>1810?(x-1810)*.28:0)
      const k=.85+r()*.15+row*.13,dir=x>1072?-1:1,style=Math.floor(r()*3)
      const animate=row===1&&i%5===2
      obj('fan-'+row+'-'+i,'看台观众 '+(row+1)+'·'+(i+1),'观众',x-79,y-92,158,230,(c,u,a,p)=>{
        c.translate(x,y);c.scale(k*dir,k);c.rotate(-.075)
        if(animate)c.translate(0,Math.sin(u*6.283185)*p*4)
        spectator(c,style)
      },animate?{sway:'随乐晃动'}:{},{duration:2904+71*i})
    }
  }
  add('gallery','看台横梁','建筑',0,sy(694),W,H-sy(694),c=>{
    c.translate(sx(0),sy(0));c.scale(scale,scale)
    const arc='M-400 630 Q1090 934 2350 653'
    path(c,arc+'V1180H-400Z',linear(c,900,753,900,983,[mid,shadow,dark,ink]),ink)
    for(let i=0;i<22;i++){
      c.translate(0,3+r()*5);path(c,arc,null,i%4===2?metal+'5a':ink+'42',r()*7)
    }
    c.translate(0,-112)
    for(const x of [172,733,991,1476,1765]){
      oval(c,x,976,154,165,linear(c,x,812,x+30,971,[metal,mid,dark,ink]),dark,4)
      for(let i=0;i<2;i++)oval(c,x,976,142-i*20,151-i*20,linear(c,x,831+i*16,x,961,[mid,shadow,dark]),ink,6)
    }
  })
  add('stage-light','看台氛围','光影',0,0,W,H,c=>{
    const edge=linear(c,0,0,W,0,[ink+'ca',ink+'78',shadow+'29',haze+'11',haze+'22',shadow+'33',ink+'ac',ink+'cf'])
    c.fillStyle=edge;c.fillRect(0,0,W,H)
    glow(c,X,803,900,505,haze+(red?'a1':'7b'))
    if(!red&&!forest){
      glow(c,592,193,92,708,rim+'65')
      c.fillStyle=linear(c,0,0,W,0,['#02001c1e','#09062767','#3707361a','#ac432404','#29092e16','#15053666','#08072c27'])
      c.fillRect(0,0,W,H)
      c.fillStyle=linear(c,0,42,0,H,['#f59e620c','#df623820','#30155912','#08021f84'])
      c.fillRect(0,0,W,H)
    }
  })
  if(forest)return
  const d=red?0:27
  for(const [i,x] of [264+d,332+d].entries()){
    add('standard-'+i,'仪仗台座 '+(i+1),'建筑',x-115,443,230,489,c=>{
      c.translate(x,0)
      const br=linear(c,-15,0,16,0,[ink,shadow,ink,ink,shadow])
      path(c,'M-11 909Q2 823 -11 702Q4 596 -6 508H5Q-3 586 12 702Q-3 810 13 917Z',br,ink)
      if(!i){
        path(c,'M-106 468Q-16 431 106 468Q-3 570 -106 468',linear(c,-85,470,106,470,[shadow,ink,dark,ink,mid]),ink,4)
        path(c,'M-94 469Q-17 444 97 469',null,mid,3)
      }else{
        oval(c,0,707,19,21,br,ink,4)
      }
      for(const y of [702,734,747])oval(c,0,y,10,6,br,ink)
    })
  }
}
function stageFloor(add,red){
  add('flagstones','舞台石板','建筑',0,899,1920,181,c=>{
    const ink=red?'#0a0410':'#04021d', hue=red?'#552c4a':'#3b305b'
    const r=rand(1821)
    c.fillStyle='#010104';c.fillRect(0,921,1920,160)
    path(c,'M-4 916Q736 897 1279 921L1928 910V991H-5Z',linear(c,0,922,0,973,[red?'#eb6880':'#b3867b',hue,ink]),ink,5)
    for(let j=0;j<4;j++){
      for(let x=-50;x<1960;x+=65+r()*120){
        const y=941+28*j+r()*16
        oval(c,x,y,120,34,linear(c,x,y-36,x+9,y+15,['#716179',hue,ink,'#020107']),ink,4,(r()-.5)*.18)
        path(c,'M'+(x-101)+' '+(y-9)+'q50 -29 166 -12q-86 -10 -166 12',ink+'9a')
      }
    }
    glow(c,1070,924,600,184,red?'#f43b79bf':'#fff6cd6c')
    c.fillStyle=linear(c,0,913,0,1045,[ink+'00',ink+'88','#000000'])
    c.fillRect(0,913,1920,174)
  })
}
function stageShadow(add,moss){
  const x=moss?1308:897,y=moss?794:869, d=moss?-1:1, k=moss?.95:1
  const black=moss?'#0c261e':'#1c071f',pink=moss?'#d3fdd4':'#ffd4ef'
  add('smoke','暗影残响','特效',x-(moss?408:57),y-92,468,207,(c,u,a,p)=>{
    const t=Math.sin(2*Math.PI*u)*p,r=rand(175)
    c.translate(x,y);c.scale(k*d,k)
    c.filter='blur(1px)'
    for(let i=0;i<44;i++){
      const z=60+r()*254,b=(r()-.5)*78
      oval(c,z+33*t,b+Math.sin(i)*8*t,3+r()*14,3+r()*12,black+'a6')
    }
    c.filter='blur(3px)'
    for(let i=0;i<8;i++)path(c,'M-10 13q57 '+(i*8-50)+' '+(108+r()*75)+' '+(i*7-48+10*t)+'q-61 30 -119 20',black+'bf')
  },{fade:'逸散'},{duration:1510,link:'dash'})
  add('hero','小骑士 · 暗影冲刺','角色',x-225,y-138,450,228,(c,u,a,p)=>{
    const s=Math.sin(2*Math.PI*u)*p
    c.translate(x-53*d*s,y+4*s);c.scale(d*k,k);c.rotate(-.08*s)
    c.filter='blur(3px)'
    path(c,'M-19 -7Q-27 -43 -3 -89Q4 -84 -7 -54L-6 -27L15 -32Q22 -61 19 -86Q49 -82 29 -31Q47 -25 39 -7Q57 -19 108 -23L55 3Q108 20 123 12Q107 45 44 28Q60 51 30 44L16 33Q-26 35 -19 -7',black)
    c.shadowColor=pink;c.shadowBlur=15;c.filter='blur(1.5px)'
    oval(c,7,7,6,9,'#fffffa',null,0,-.33);oval(c,-12,9,3,7,pink+'ce',null,0,-.41)
    c.filter='none'
    glow(c,12,8,64,20,pink+'85')
  },{dash:'匿影穿行'},{duration:1510,link:'dash'})
}
function stageKnight(add,arena){
  const ink=arena?'#211831':'#291d47',x=arena?864:966,y=arena?552:472
  add('hero','小骑士 · 腾空','角色',x-102,y-115,165,238,(c,u,a,p)=>{
    const s=Math.sin(Math.PI*2*u)*p
    c.translate(x+7*s,y-20*s);c.rotate((arena?-.21:.12)+s*.06)
    path(c,'M-16 17Q-23 42 -17 51Q-18 80 -10 68L-2 53Q3 43 8 58Q22 40 11 30L20 24L10 12Z',ink,ink)
    c.save();c.translate(-2,22);c.rotate(.15*s)
    path(c,'M10 4Q-38 31 -39 22Q-55 23 -43 15Q-36 6 -31 7Q-38 -5 -22 -8L10 4',linear(c,-32,-8,-28,25,['#bab2ba','#585687','#696587']),ink,3)
    path(c,'M8 4Q-9 2 -29 7Q-5 7 -1 7Q-7 14 -40 15L-20 15Q0 14 8 4',ink,ink,2)
    c.restore()
    path(c,'M-21 -20Q-32 -43 -16 -58L-16 -50L-11 -53Q-22 -33 -11 -26L8 -26Q14 -39 7 -50L11 -49L7 -58Q26 -51 20 -24Q35 -11 26 14Q25 30 7 26Q-25 29 -27 13Q-30 -12 -21 -20L-15 -15', '#fffefd',ink,3)
    oval(c,6,4,5.8,9.8,ink);oval(c,24,5,2.7,8,ink)
  },{jump:'跃起'},{duration:2070,link:'vault'})
}

// 共享右向起跳动作。颈、腿、披风用独立局部变换。
function caveKnight(add,x,y,angle,ink,cloth){
  add('hero','小骑士','角色',x-112,y-165,204,247,(c,u,a,k)=>{
    const s=Math.sin(u*Math.PI*2)*k,f=(1-Math.cos(u*Math.PI*2))*k/2
    const p=(d,v)=>path(c,d,v,ink,3.2)
    c.translate(x+9*s,y-(a==='leap'?36:10)*f)
    c.rotate(angle-.08*s)
    c.save()
    c.rotate(-.13*s)
    p('M-15 -3 Q-21 9 -10 27 Q-13 51 -6 42 Q0 39 -2 28 Q9 20 8 32 Q16 31 14 18 Q7 1 10 -5Z',ink)
    c.restore()
    c.save()
    c.rotate((angle>.16?.9:0)+.15*s)
    p('M12 -7 Q8 14 -10 18 Q-31 20 -37 28 L-36 23 L-43 27 Q-44 18 -30 5 L-37 -1 L-33 -10 L-20 -2Z',cloth)
    p('M-43 25 Q-39 9 -19 6 Q-11 6 -9 -5 M-37 23 C-30 11 -8 17 1 -4 M7 -6 Q6 11 11 16 Q21 13 14 -9Z')
    c.restore()
    c.rotate(.05*s)
    p('M-26 -15 Q-32 -38 -19 -44 C-28 -59 -21 -78 -12 -83 L-13 -76 L-9 -75 Q-17 -60 -10 -49 L9 -49 Q15 -65 5 -76 L8 -79 L4 -84 Q23 -79 16 -48 Q32 -39 24 -9 Q24 2 6 0 Q-24 2 -26 -15Z','#fffefe')
    oval(c,6,-19,5.7,9.7,ink)
    oval(c,24,-18,3.1,8.7,ink)
  },{hover:'滞空',leap:'跃起'},{duration:1920})
}
// 每个场景离线生成一张无缝细纹底样，复用画笔铺印。
function caveGrain(add,alpha,vignette){
  add('patina','手绘细纹','特效',0,0,1920,1080,c=>{
    if(vignette){
      const [x,y,w,h,color]=vignette
      c.save();c.translate(x,y);c.scale(w,h)
      const shade=c.createRadialGradient(0,0,.28,0,0,1)
      shade.addColorStop(0,'#0000');shade.addColorStop(1,color)
      c.fillStyle=shade;c.fillRect(-x/w,-y/h,1920/w,1080/h);c.restore()
    }
    const r=rand(791),tile=canvasTile(223,223),t=tile.getContext('2d')
    for(let i=0;i<26800;i++){
      t.fillStyle=i%2?'#fff':'#000'
      t.globalAlpha=r()*alpha
      t.fillRect(r()*223,r()*223,1.9,1.8)
    }
    c.fillStyle=c.createPattern(tile,'repeat')
    c.fillRect(0,0,1920,1080)
  })
}

// +scene dirtmouth
// 德特茅斯。螺旋支架、铸铁长椅和披风的活动关节均在各自的绘制层内。
scenes['dirtmouth'] = function(add) {
  const ink='#080718', wave=u=>Math.sin(u*Math.PI*2)
  const turn=(c,x,y,a)=>{c.translate(x,y);c.rotate(a);c.translate(-x,-y)}
  const pen=c=>(s,f,w=3,k=ink)=>path(c,s,f,k,w)
  const v=(c,x,y,j,...p)=>linear(c,x,y,x,j,p)
  // Preserve colour in the penumbra rather than fading to transparent black.
  function wash(c,x,y,w,h,rgb,alpha) {
    c.save()
    c.translate(x,y);c.scale(w,h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    for (const [i,f] of [1,.86,.46,.14,0].entries())g.addColorStop(i/4,'rgba('+rgb+','+alpha*f+')')
    oval(c,0,0,1,1,g)
    c.restore()
  }
  function elder(c,u,act,power=1) {
    const p=pen(c), a=power*wave(u), bow=act==='bow'?Math.min(1.23,power)*(1-Math.cos(u*Math.PI*2))/2:0
    p('M676 871L689 797L741 792L728 873L722 876L720 848L699 850L696 875L688 876L692 850Z','#010107')
    p('M687 742L730 743L737 803L688 811Z','#0c0a14')
    p('M714 768Q759 851 749 806Q746 771 738 764L725 775L737 852L739 875L753 879Q746 860 748 839L742 787','#5d5c79')
    p('M694 716Q645 723 641 806L638 877Q666 881 677 876C692 872 710 810 696 743Z',linear(c,638,725,701,725,['#292943','#65647d']))
    p('M640 875Q660 845 662 782M642 874Q687 846 691 756M654 877C687 858 682 824 690 784',null,4)
    c.save()
    turn(c,691,793,.06*a+.13*bow)
    p('M709 719C667 708 628 742 639 812Q677 818 686 777Z','#282644')
    p('M641 807Q674 806 683 755Q674 790 661 798',null)
    c.restore()
    turn(c,703,779,.058*a+.32*bow)
    c.translate(5*bow,-2*a+3*bow)
    p('M693 736C657 718 661 676 677 680Q680 681 678 684Q689 676 688 685Q702 685 690 692C680 694 675 719 697 728Q712 708 734 726Q754 717 743 695Q726 694 741 687Q735 678 749 683Q760 676 763 696Q768 715 742 731C761 773 751 781 737 784Q721 807 705 784Q685 777 693 736Z',linear(c,683,723,752,769,['#fff5ed','#fffffa','#eae7ee']),3.4)
    const eye=act==='blink'?Math.max(.07,1-3*power*(1-Math.cos(Math.PI*2*u))):1-.35*bow
    oval(c,708,762,9,5.3*eye,'#252233',null,0,-.62)
    oval(c,743,761,5.8,3.4*eye,'#272336',null,0,.98)
    p('M709 785Q727 762 740 778Q732 803 709 785Z','#faf2ee',3.7)
  }
  add('dusk','暮色与雾气','远景',0,0,1920,1080,c=>{
    path(c,'M0 0H1920V1080H0Z',v(c,0,5,874,'#030306','#080a13','#121935','#1e2648','#344371','#646fa0'))
    glow(c,1170,396,620,312,'#4760a6')
    glow(c,702,565,442,380,'#464f84')
    glow(c,998,877,592,476,'#deeefe')
    const r=rand(2475)
    for(let i=0;i<150;i++)glow(c,190+r()*1460,r()*890,30+r()*162,24+r()*125,i%3?'#626ca515':'#04010e2a')
  })
  for(const [i,x,y,w,door] of [[0,591,134,323,620],[1,731,208,291,750],[2,1123,308,272,1110],[3,1466,355,321,1392],[4,1586,225,263,1504]]) {
    add('mist-house-'+i,'远处的屋脊 '+(i+1),'远景',x-w-35,y-60,w*2+70,1140-y,c=>{
      c.save()
      c.translate(x,y);c.scale(w/290,1)
      c.filter='blur(7px)'
      c.globalAlpha=[.29,.33,.71,.68,.83][i]
      path(c,'M-273 672C-260 420 -290 121 -137 84C-30 59 -27 -47 56 20C162 107 204 19 228 309L265 688',v(c,0,0,544,'#0b0d20','#171e41','#262f5e','#6375a0'))
      for(let j=0;j<3;j++){
        c.translate(0,j*37)
        path(c,'M-221 176C-85 140 -57 24 -13 40C106 24 61 86 187 206',null,j===2?'#454778':'#040924',19)
      }
      c.globalAlpha=.29
      path(c,'M-125 102Q-36 11 37 64Q54 71 66 92L-29 84L-83 117Z','#00021c')
      path(c,'M-69 67Q22 24 44 69M-135 127Q-41 50 -15 70',null,'#444780',8)
      oval(c,-108,137,16,20,'#7287be')
      oval(c,46,99,24,50,'#040818',null,0,-.56)
      c.restore()
      c.filter='blur(6px)'
      c.globalAlpha=.59
      const yy=[524,499,549,482,570][i]
      c.translate(door,yy)
      path(c,'M-95 213Q-94 14 0 0Q83 18 76 207Q67 61 0 44Q-72 61 -69 199L-95 213', '#0f1535','#3a466f',8)
      glow(c,0,118,64,100,'#51629b')
      path(c,'M-77 132Q-56 77 0 35Q49 53 77 143Q52 96 0 103Q-50 95 -77 132Z','#454881')
      path(c,'M-64 113Q-17 76 6 128Q-30 150 -50 164M-55 201Q-6 122 22 156Q7 126 62 88M69 188Q22 146 -24 197',null,'#181e43',14)
      for(let j=0;j<9;j++) oval(c,0,186+j*25,82+j*8,8,'#7c8cb577')
    })
  }
  add('square-haze','广场深处的逆光','光影',0,0,1920,1080,c=>{
    wash(c,1110,829,708,423,'158,190,253',.75)
    wash(c,957,874,496,318,'216,250,255',.91)
    wash(c,950,876,314,108,'255,255,255',1)
    const r=rand(664)
    for(let i=0;i<120;i++)wash(c,303+r()*1174,514+r()*360,30+r()*143,22+r()*69,'210,232,255',.07)
    const grain=canvasTile(177,153)
    const t=grain.getContext('2d')
    for(let i=0;i<3188;i++){
      t.fillStyle=i%3?'#d0ebff03':'#17193a07'
      t.fillRect(r()*177,r()*153,r()*5,1+r()*3)
    }
    c.fillStyle=c.createPattern(grain,'repeat')
    c.fillRect(0,0,1920,905)
    const g=c.createRadialGradient(1003,766,504,1003,766,1090)
    g.addColorStop(0,'#05031800');g.addColorStop(1,'#000003e0')
    path(c,'M0 0H1920V932H0Z',g)
  })
  add('west-house','西侧的贝壳小屋','建筑',0,197,510,720,c=>{
    const wall='M-8 897V266Q134 188 263 262C498 378 452 667 490 896Z'
    path(c,wall,linear(c,33,566,468,640,['#010208','#090c15','#151b33','#222e57']),'#05060d',4)
    c.clip(new Path2D(wall))
    for(let j=0;j<4;j++){
      c.save(); c.translate(-32*j,84*j)
      path(c,'M150 219C377 311 434 392 500 769Q402 367 221 291L339 311Z','#08091280')
      path(c,'M218 265Q449 349 483 747L467 622C430 437 374 358 218 265','#3744724e')
      c.restore()
    }
    for(let j=0;j<4;j++){
      c.save();c.translate(0,j*94)
      path(c,'M-10 282Q120 212 248 266C91 250 45 290 -10 363', '#050609ac','#0b0c1750',9)
      c.restore()
    }
    path(c,'M150 891C179 706 162 593 298 584Q405 627 404 902Z','#1d24458f')
    path(c,'M194 890Q191 665 285 640Q369 636 377 889Z',linear(c,199,654,361,647,['#52577b','#ac98a2','#3a4067','#757496']),ink)
    path(c,'M296 645Q330 642 350 709L360 864Q319 820 298 842Q344 763 296 645Z','#6f6f9866')
    path(c,'M275 670L254 744L276 738L279 705M251 754L282 747L290 767L260 779','#cec0cb43')
    c.filter='blur(3px)'
    path(c,'M223 880Q232 763 282 750L269 680L293 646L305 757Q322 765 328 813L342 727L362 888Z','#a595aa5c')
    path(c,'M246 896Q238 792 286 849Q317 803 345 881Z','#171633')
    path(c,'M246 673L221 874M310 652L328 874M335 679L350 875',null,'#232444bc',5)
  })
  add('east-roof','东侧屋脊','建筑',1480,158,440,745,c=>{
    const p=pen(c)
    p('M1484 887C1530 623 1588 573 1604 369C1639 288 1774 190 1927 168V895',linear(c,1603,327,1845,651,['#191b31','#0e101d','#010208']))
    for(let j=0;j<4;j++){
      c.save();c.translate(1611+j*71,378-j*58);c.scale(1+j*.089,1-j*.199)
      p('M0 0Q63 -120 129 5C88 -29 70 -83 0 0','#191c33',4,'#020309')
      path(c,'M119 0Q166 -11 211 -159Q218 -52 119 0','#14192b8a')
      c.restore()
    }
  })
  add('chapel','花纹拱门','建筑',1465,313,455,585,c=>{
    const p=pen(c)
    p('M1486 889Q1510 589 1623 486Q1614 386 1669 340Q1721 383 1721 484Q1857 554 1920 888Z',linear(c,1486,744,1897,735,['#363e66','#81758a','#4b4761','#141423']),5)
    p('M1588 887Q1592 637 1673 602Q1765 657 1790 892',v(c,0,610,882,'#575372','#a18c9d','#817183','#9a8591'),7,'#2b2d51')
    c.save()
    c.filter='blur(4px)'
    const r=rand(711)
    for(let i=0;i<28;i++)oval(c,1612+r()*123,690+r()*196,2+r()*11,9+r()*10,'#f2d6bf31')
    path(c,'M1590 872Q1592 703 1653 630M1794 872Q1764 664 1706 637',null,'#ddc1bf',6)
    c.restore()
    for(let j=0;j<9;j++){path(c,'M'+(1510+j*8)+' 855l'+(j*3)+' -'+(62+j*15),null,'#b3aac321',4)}
    path(c,'M1595 873Q1602 659 1660 629M1786 874Q1777 687 1691 628',null,'#b9abb8',3)
    path(c,'M1603 874Q1608 676 1665 622M1791 874Q1777 687 1691 628',null,'#302c50',4)
    c.translate(1667,351)
    for(let s=0;s<2;s++){
      c.save()
      if(s)c.transform(-1,0,.115,1,0,0)
      p('M0 -10Q-21 -10 -58 54L-57 25Q-25 -25 0 -22','#24223a',5)
      p('M-48 68L-38 250L-40 91L-21 28L0 11M-36 95Q-46 106 -37 114M-13 261Q-4 272 0 264',null,6)
      p('M-39 147Q-133 175 -170 510M-38 209Q-113 240 -131 282M-31 267Q-86 301 -142 359M-74 364L-157 463M-96 520Q-96 315 -6 243',null,4)
      p('M-96 526Q-93 360 -49 287L-10 246L0 267Q-67 315 -85 526','#222442',3)
      p('M-79 166Q-67 185 -39 186M-61 221Q-53 239 -37 238M-56 301Q-83 297 -85 287M-89 355Q-101 352 -107 336M-98 404L-115 391M-126 433Q-124 451 -106 454',null,3,'#0f1025')
      p('M-3 225Q-11 193 -22 210Q-26 223 -15 218Q-13 211 -18 212M-17 182Q-36 213 -27 231Q-16 243 -6 228M-1 196Q-18 189 -17 165Q-20 157 -25 167Q-20 174 -18 159Q-39 157 -37 138Q-19 147 -14 130Q-13 119 -20 126Q-25 137 -12 132M-3 92C-7 59 -32 44 -21 76Q-37 83 -23 104Q-37 100 -20 118Q-3 123 -2 102M-21 76L-5 91M-23 104L-7 106M-5 68Q-21 34 -11 16L-20 26Q-34 55 -23 55Q-15 54 -23 46M0 2L-10 14L-4 47',null,3.4)
      c.restore()
    }
    for(const [x,y,rx,ry] of [[1,93,13,24],[5,156,13,22],[8,234,9,34]]){
      oval(c,x,y,rx,ry,'#655b74',ink,3)
      path(c,'M'+(x-rx)+' '+y+'q'+rx+' -6 '+rx*2+' 0m-'+rx*2+' 9q'+rx+' -5 '+rx*2+' 0',null,ink,3)
    }
  })
  for(const [i,x,y,size,a] of [[0,68,730,.51,-.18],[1,164,686,.68,.18],[2,120,790,1.12,-.25],[3,470,715,.74,-.18],[4,437,801,1.07,-.22]]){
    add('sign-'+i,'店铺竖牌 '+(i+1),'道具',x-75,y-135,150,255,(c,u,act,power=1)=>{
      const p=pen(c)
      c.translate(x,y);c.scale(size,size);c.rotate(a+power*wave(u)*.045)
      p('M-27 89Q-32 54 -1 54Q19 54 22 89M-9 -47L6 -114L10 -51L6 -81L-7 -49M-11 -45C-34 -47 -23 -68 -18 -57C-12 -46 -44 -43 -45 -8C-52 27 -30 53 -25 43Q-18 67 -11 51M4 -52Q29 -44 31 -57Q28 -68 23 -61Q41 -31 35 -14Q42 -17 36 16Q51 10 36 41Q24 54 0 57','#100f23',5,'#030208')
      oval(c,0,0,33,53,i<3?'#22223c':'#3b416a','#04040d',6)
      oval(c,-8,-28,6,8,null,'#aca0ac',4)
      oval(c,14,-13,3,5,'#c8b9b9')
      p('M-8 -17C-27 -26 -23 10 -10 -3Q-2 -13 -14 -12M3 -28Q10 -10 -3 4Q-10 12 -17 4Q-27 22 -7 29Q-2 10 -15 19M22 1C5 -3 -6 34 9 39Q23 41 15 18Q2 29 15 28M11 -38L17 -26',null,4,'#a69aaf')
      if(i<3)oval(c,0,0,33,55,'#04051a65')
    },{rock:'随风摇摆'},{duration:4400+i*450})
  }
  add('lamp-post','双臂螺旋路灯','道具',740,176,334,720,c=>{
    const iron=v(c,0,178,878,'#0a0b18','#101327','#282c50','#a3b4d0','#f2ffff')
    const rim=v(c,0,178,878,'#0f1223','#565875','#a9a6b7','#ebfaff')
    path(c,'M883 875Q900 834 897 778L900 250H908L911 777Q910 837 927 875Z',iron,rim,3)
    for(const y of [301,440,775,799,817,841,858,871])oval(c,904,y,8+Math.max(0,(y-770)/5),4,iron,rim,1.5)
    for(let s=0;s<2;s++){
      c.save();c.translate(904,252+s*133);if(s)c.scale(-1.07,1)
      const g=v(c,0,-52,46,s?'#0b0d22':'#070a19',s?'#292e4b':'#191f38',s?'#79749d':'#55557d')
      path(c,'M0 40L0 0C1 -70 107 -64 111 7M1 13C6 65 86 51 77 4C72 -32 18 -26 23 9C28 38 67 28 55 6C51 -1 42 11 43 2',null,g,10)
      for(let j=0;j<13;j++){
        const a=-.36-j*.49,r=61-j*2.59
        const X=48+Math.cos(a)*r,Y=Math.sin(a)*r*.78
        path(c,'M'+X+' '+Y+'q'+(6-15*Math.cos(a))+' '+(-16*Math.sin(a)-7)+' '+(-27*Math.cos(a))+' '+(-23*Math.sin(a)),null,'#0e102bb3',3.6)
      }
      path(c,'M77 11Q72 44 41 43Q20 40 10 30M44 23C28 20 25 11 26 -2Q30 -20 52 -14',null,'#bbb6cb85',3)
      path(c,'M108 7C92 -50 38 -48 15 -21Q5 -4 0 15',null,'#05082088',2)
      path(c,'M92 39Q104 27 104 8H117L130 39Z',g,rim,2)
      oval(c,111,41,19,4,'#c4bfd4',rim,2)
      c.restore()
    }
  })
  for(const [i,x,y] of [[0,785,434],[1,1015,302]]){
    add('lamp-glow-'+i,'灯光 '+(i+1),'光影',x-195,y-157,390,314,(c,u,act,power=1)=>{
      c.globalAlpha=Math.min(1,.94+.06*power*wave(u))
      wash(c,x,y,191,155,'156,181,247',.4)
      wash(c,x,y,117,107,'152,204,255',.47)
      wash(c,x,y,48,47,'223,255,246',.65)
      c.filter='blur(3px)'
      oval(c,x,y,12+power*wave(u),13,'#e5e9df')
    },{pulse:'微光'},{duration:3240+840*i,link:'light-'+i})
    add('moth-'+i,'灯蛾 '+(i+1),'动物',x-98,y-101,244,191,(c,u,act,power=1)=>{
      c.translate(x+32*power*wave(u),y+20*power*(Math.cos(u*2*Math.PI)-1))
      for(let j=0;j<3;j++){
        const X=i?29+8*j:24-15*j,Y=i?26+3*j:4+16*j
        glow(c,X,Y,20,13,'#f5fff692')
        for(let q=-1;q<=1;q+=2)oval(c,X+3*q,Y,4,1.4,'#feffdfb0',null,0,q*(.42*power*wave(5*u)-.48))
      }
    },{flutter:'绕灯飞舞'},{duration:3100+1030*i,link:'light-'+i})
  }
  add('bench','卷纹铸铁长椅','道具',955,776,211,112,c=>{
    const p=pen(c)
    p('M970 872L973 794Q974 787 983 790H1139Q1149 790 1146 808L1149 872M977 841H1144M979 832H1141M977 841Q986 845 988 874H996M1145 841Q1132 840 1129 874H1137M967 874H980M1140 874H1156',null,5)
    for(let x=977;x<1138;x+=41){
      c.save();c.translate(x,792)
      p('M0 39Q1 27 17 15C27 4 11 -4 9 5Q6 14 14 9M40 39Q39 26 25 15Q15 9 26 3Q36 0 32 9M2 2C4 28 24 9 20 32Q18 44 11 35Q8 26 15 30M30 37Q38 37 35 25Q30 16 32 26',null)
      c.restore()
    }
  })
  add('wanderer','坐在长椅上的旅人','角色',987,625,219,244,(c,u,act,power=1)=>{
    const p=pen(c), a=power*wave(u), sleep=act==='doze'?Math.min(1,power*(.5-.5*Math.cos(u*2*Math.PI))):0
    p('M1047 774Q1039 711 1098 704C1149 693 1158 749 1154 764C1174 801 1178 841 1113 833L1065 810Z',linear(c,1110,733,1160,714,['#24243c','#8588ab','#f3e7e4']))
    p('M1130 715Q1165 753 1151 775',null)
    p('M1094 819Q1070 853 1077 859Q1082 862 1108 828Z','#696988')
    c.save()
    c.translate(0,1.8*a)
    p('M1050 809C1036 769 1047 732 1081 728L1119 740Q1133 758 1131 785Q1148 827 1101 835L1099 855Q1085 852 1070 822L1060 836Q1048 830 1050 809Z','#656680')
    p('M1090 753L1089 779Q1106 764 1112 777M1063 815Q1081 808 1082 833Q1082 843 1097 852Q1081 825 1098 815Q1110 808 1117 816M1115 778Q1118 790 1092 799L1106 805Q1126 787 1129 776',null)
    p('M1062 769Q1093 756 1102 805Q1094 792 1081 810Q1071 816 1078 801Q1055 798 1062 769Z','#6f6e87')
    c.restore()
    turn(c,1088,751,.055*a-.16*sleep)
    c.translate(0,2*a+7*sleep)
    p('M1067 718Q1046 703 1049 678C1051 651 1003 630 1038 679Q1030 695 1061 709Z','#c5cdda')
    p('M1112 712Q1144 710 1147 684C1195 669 1162 645 1135 679Q1141 693 1116 701Z','#c5cdda')
    p('M1045 741C1048 683 1116 672 1131 722Q1134 747 1117 758L1114 744Q1081 754 1071 746L1064 761Q1049 756 1045 741Z',v(c,0,689,743,'#fffaf4','#575877','#444d75','#484d72'),3.5)
    for(const x of [1069,1113]) oval(c,x,727,7.3,7.7-6*sleep,'#020209')
  },{breathe:'端坐',doze:'打盹'},{duration:4400})
  add('elder','长者 · 埃尔德布格','角色',610,644,197,245,elder,{idle:'呼吸',bow:'鞠躬',blink:'闭目'},{duration:3600})
  add('zote','门前的左特','角色',1766,697,138,193,(c,u,act,power=1)=>{
    const p=pen(c), a=power*wave(u), look=act==='glance'?power*(1-Math.cos(u*2*Math.PI)):0
    p('M1818 850L1813 878L1826 877L1832 855L1845 876H1857L1840 839L1868 823L1857 812Z','#404153')
    p('M1829 809Q1800 860 1806 874L1834 857L1853 873L1843 810Z','#343642')
    p('M1808 871Q1830 844 1833 825M1819 866Q1841 841 1840 820M1849 866L1835 845',null)
    turn(c,1832,817,.046*a+.093*look)
    c.translate(-2*look,-1.5*a)
    p('M1804 780Q1790 747 1804 743Q1806 751 1813 746Q1806 760 1811 775L1831 773Q1849 758 1836 726Q1842 723 1847 731Q1857 728 1855 751Q1856 766 1847 779Q1864 795 1861 818Q1845 831 1804 825Q1785 821 1804 780Z','#b9abab',4,'#04030a')
    p('M1809 823Q1818 799 1830 825',null,3.5)
    p('M1803 805Q1799 808 1799 797Q1802 791 1812 795Q1811 812 1804 806M1827 794Q1826 812 1843 808Q1829 805 1840 802Q1849 790 1827 794Z','#08060e',3)
  },{grumble:'嘟囔',glance:'侧目'},{duration:2550})
  add('stone-road','石板街道','地形',0,844,1920,236,c=>{
    const r=rand(9712)
    path(c,'M0 880H1920V1080H0Z','#000003')
    for(let i=0;i<5;i++){
      const h=12+i*5,y=[876,884,898,927,966][i]
      let x=-r()*143
      while(x<1950){
        const w=94+r()*126
        c.save()
        c.translate(x,y+r()*6-1.5);c.scale(w/120,h/25)
        path(c,'M-1 5Q3 -4 14 -2Q66 -7 106 -4L121 8L117 18Q82 26 59 22L2 16L0 5Z',v(c,0,-4,19,'#43507c','#1b2244','#05061a','#030314'),'#01020b',2.7)
        path(c,'M7 4L14 1Q43 -2 105 -1L54 2L37 6L29 4Z','#726d8c78')
        c.restore()
        x+=w
      }
    }
    path(c,'M0 871H1920V1040H0Z',v(c,0,878,1003,'#00000000','#00000389','#000003e4','#000000'))
    for(const x of [0,1920])wash(c,x,940,728,86,'0,0,0',.72)
  })
  add('front-weeds','近景的尖叶','植被',350,802,1120,245,(c,u,act,power=1)=>{
    const r=rand(227)
    for(const x of [467,619,1257]){
      for(let i=0;i<8;i++){
        c.save();c.translate(x+r()*53,1010);c.rotate(r()*1.15-.27+.038*power*wave(u))
        c.scale(.6+.4*r(),.55+.46*r())
        path(c,'M-15 0Q-19 -107 6 -183Q6 -12 24 0Z','#000003')
        c.restore()
      }
    }
  },{sway:'风拂'},{duration:5110})
  add('night-dust','飘尘','特效',72,40,1744,793,(c,u,act,power=1)=>{
    const r=rand(8041)
    for(let i=0;i<12;i++){
      const offset=(phase,t)=>wave(phase)+power*(wave(t+phase)-wave(phase))
      const x=145+1580*r()+offset(i*.24,u)*22,y=129+r()*592+offset(i*.72,-u)*28
      c.globalAlpha=Math.max(0,.20+.17*offset(.2*i,u))
      glow(c,x,y,9,9,'#c9d4f9')
    }
  },{rise:'浮游'},{duration:6610})
}

// -scene dirtmouth

// +scene lake-of-unn
// 乌恩之湖。相互独立的武器关节、桥段、苔丛、水波与发光孢子。
scenes['lake-of-unn'] = function(add) {
  const ink='#010a16', wave=t=>Math.sin(2*Math.PI*t)
  const osc=(u,k,p)=>wave(p)+k*(wave(u+p)-wave(p))
  const spin=(c,x,y,a)=>{c.translate(x,y);c.rotate(a);c.translate(-x,-y)}
  const v=(c,x,y,h,...colors)=>linear(c,x,y,x,h,colors)
  const pen=c=>(d,f,k=ink,w=3.4)=>path(c,d,f,k,w)
  function mist(c,x,y,w,h,color) {
    c.save()
    c.translate(x,y);c.scale(w,h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    for(const [i,a] of ['ff','d4','7e','30','00'].entries())g.addColorStop(i/4,color+a)
    oval(c,0,0,1,1,g)
    c.restore()
  }
  function moss(c,x,y,w,h,seed,palette,border) {
    const r=rand(seed)
    for(let j=0;j<7;j++){
      const count=22-j*2
      for(let i=0;i<count;i++){
        const dx=2*(i+r()*.55)/count-1,t=1-j*.135-.09*r()
        const X=x+w*dx*t,Y=y-h*Math.sqrt(Math.max(0,1-dx*dx))*t
        const colour=palette[Math.min(palette.length-1,Math.floor((1-t)*palette.length+r()*1.5))]
        oval(c,X,Y,3.5+r()*4,6+r()*8,colour,border,2.3,dx*.85+r()*.7-.34)
      }
    }
  }
  add('cavern','湖畔岩壁','远景',0,0,1920,1080,c=>{
    path(c,'M0 0H1920V1080H0Z',v(c,0,0,1080,'#042e38','#055559','#013342','#054456','#057066','#238e71'))
    mist(c,424,390,621,384,'#0788a1')
    mist(c,894,310,505,436,'#228c7b')
    mist(c,1205,343,502,344,'#047788')
    mist(c,984,655,402,574,'#51ecd0')
    mist(c,649,775,607,339,'#0a94a0')
    const r=rand(7015)
    for(let j=0;j<390;j++){
      c.globalAlpha=.08+r()*.29
      mist(c,1612*r(),1020*r(),31+r()*128,17+r()*86,j%3?'#051d30':'#32877f')
    }
  })
  for(const [i,x,y,w,h,a] of [[0,154,468,289,182,.29],[1,663,518,229,202,-.1],[2,321,675,192,174,-.48],[3,1103,215,116,77,.1],[4,1307,355,309,124,-.76]]){
    add('stone-'+i,'多孔岩壳 '+(i+1),'远景',x-w-60,y-w-60,w*2+125,w*2+150,c=>{
      c.translate(x,y);c.rotate(a)
      c.filter='blur(9px)';c.globalAlpha=.55
      const g=v(c,0,-h,h,'#03172b','#175060','#031731','#082343')
      oval(c,0,0,w,h,g,'#102e48',8)
      oval(c,0,15,w*.94,h*.97,null,'#051b32',22)
      const r=rand(98+i)
      for(let j=0;j<11;j++){
        const angle=j*2.39,s=Math.sqrt(j/11)
        oval(c,s*Math.sin(angle)*w*.74,s*Math.cos(angle)*h*.65,17+r()*39,19+r()*42,'#001626','#0c384d',7,angle)
      }
      path(c,'M-'+.86*w+' '+.63*h+'q'+.72*w+' '+.76*h+' '+1.64*w+' 0',null,'#0c6072',19)
    })
  }
  add('refraction','湖面折光','光影',0,0,1920,1080,c=>{
    c.globalAlpha=.76
    mist(c,955,413,295,337,'#77d6ab')
    mist(c,833,647,390,325,'#05869b')
    mist(c,1016,676,274,365,'#61fff8')
    mist(c,860,877,708,277,'#08d9b8')
    mist(c,1212,655,259,210,'#0eeade')
    mist(c,563,854,480,207,'#06ae9c')
    let r=rand(9445)
    for(let i=0;i<236;i++){
      c.globalAlpha=.02+r()*.20
      mist(c,137+r()*1271,42+r()*1002,26+r()*125,12+r()*64,i%4?'#5bd5ba':'#0c456e')
    }
    c.globalAlpha=1
    // Layer translucent, independently seeded noise tiles at three physical scales.
    for(const [size,scale,weight] of [[151,2,.052],[67,7,.043],[37,24,.047]]){
      const sheet=canvasTile(size,size)
      const t=sheet.getContext('2d')
      const ink=t.createImageData(size,size)
      for(let j=0;j<ink.data.length;j+=4){
        const f=r()-.55
        ink.data[j]=f>0?151:2
        ink.data[j+1]=f>0?251:11
        ink.data[j+2]=f>0?233:43
        ink.data[j+3]=Math.abs(f)*weight*510
      }
      t.putImageData(ink,0,0)
      c.save()
      c.scale(scale,scale)
      c.fillStyle=c.createPattern(sheet,'repeat')
      c.fillRect(0,0,1920/scale,1080/scale)
      c.restore()
    }
    for(let i=0;i<64;i++){
      c.globalAlpha=.12+.24*r()
      mist(c,920+r()*467,445+r()*272,10+r()*60,19+r()*37,i%2?'#64ffb7':'#9cd7cc')
    }
    c.globalAlpha=1
    const g=c.createRadialGradient(1022,645,414,1022,645,1165)
    g.addColorStop(0,'#00121e00');g.addColorStop(1,'#00060693')
    path(c,'M0 0H1920V1080H0Z',g)
  })
  add('lakeside','岸边远草','植被',893,477,737,596,c=>{
    const r=rand(629)
    for(let i=0;i<24;i++){
      const x=990+r()*516
      c.save(); c.translate(x,1080-.68*(x-935)-r()*107)
      c.globalAlpha=.17+r()*.25
      c.rotate(.36*r())
      path(c,'M0 0Q12 -35 -18 -109Q16 -80 6 0','#43d3a3','#138794',3)
      for(let j=0;j<6;j++)oval(c,(-1)**j*11,-24-j*15,7,15,'#20d8a0','#086f80',2,(-1)**j*.95)
      c.restore()
    }
    for(let i=0;i<8;i++){
      c.globalAlpha=.21+.064*i
      moss(c,1050+66*i,996-41*i,105,92,93+i,['#45d8af','#127f91','#023548','#021422'],'#005161')
    }
  })
  add('high-moss','高处垂苔','植被',1278,0,239,261,c=>{
    c.translate(1382,86);c.rotate(-1.38)
    moss(c,-50,42,85,70,193,['#042855','#04163d','#001031','#000b20'],ink)
    moss(c,42,81,100,142,222,['#054937','#002338','#000d22','#020917'],'#000913')
  })
  add('shrine','湖畔神殿','建筑',1325,0,595,793,c=>{
    const p=pen(c)
    const body='M1354 780C1325 537 1345 156 1443 -10H1930V786Z'
    p(body,linear(c,1350,490,1849,139,['#106076','#061626','#0a2c34','#061619','#000102']),'#010808',8)
    c.clip(new Path2D(body))
    for(let j=0;j<6;j++){
      c.save()
      c.translate(-10+9*j,122-93*j)
      c.scale(1,1+.02*j)
      p('M1318 612C1425 172 1708 102 1972 248L1955 340C1751 188 1446 292 1318 612Z',linear(c,1382,474,1745,127,['#063b4b','#0f4049','#08242a','#061419','#020408']),'#000509',9)
      path(c,'M1345 538Q1534 97 1916 244Q1544 161 1345 538','#010c14b2')
      path(c,'M1347 550C1485 241 1799 122 1934 307Q1600 143 1347 550','#08313795')
      path(c,'M1476 342L1564 253L1515 318ZM1662 232L1764 222L1728 240','#30525731')
      c.restore()
    }
    p('M1377 756Q1439 465 1587 380Q1488 466 1428 756Z','#061524a7',ink,4)
    p('M1484 487Q1572 477 1596 524Q1662 539 1657 616M1738 314Q1723 355 1726 397',null,'#000008',7)
    p('M1426 756Q1593 561 1687 514L1689 528Q1586 566 1482 749','#061423','#03131c',4)
    c.globalAlpha=.62
    mist(c,1410,482,231,240,'#1a6b87')
    const r=rand(4902)
    for(let j=0;j<64;j++){
      c.globalAlpha=r()*.07
      oval(c,1344+r()*557,r()*747,8+r()*16,16+r()*50,'#317786',null,0,.63+r()*.76)
    }
  })
  add('arch','水蓝拱门','建筑',1598,314,262,468,(c,u,act,power=1)=>{
    const p=pen(c)
    p('M1660 750C1660 506 1683 399 1726 394Q1787 410 1822 750Z',linear(c,1654,423,1792,412,['#095675','#092033','#083144','#042126','#04202c']),'#01040a',6)
    p('M1687 727Q1691 482 1724 434Q1754 433 1804 727Z',v(c,0,432,722,'#000412','#081231','#103565','#185778','#09415a'),ink,5)
    c.save();c.clip(new Path2D('M1687 727Q1691 482 1724 434Q1754 433 1804 727Z'))
    c.globalAlpha=Math.min(1,.55+.25*power*wave(u))
    mist(c,1732,639,103,126,'#347cc0')
    c.restore()
    p('M1663 737L1683 725L1806 725L1824 738L1815 744L1829 759L1663 757L1675 743Z','#0a3039')
    p('M1673 743L1811 743M1793 660L1799 731',null,ink,4)
  },{glint:'映光'},{duration:4180})
  for(const [i,x,y,w,h] of [[0,1327,812,74,141],[1,1411,805,85,97],[2,1496,801,81,101],[3,1571,775,103,75],[4,1665,799,67,58]]){
    add('bank-bush-'+i,'门前蕨丛 '+(i+1),'植被',x-w-24,y-h-35,2*w+52,h+62,c=>{
      moss(c,x,y,w,h,41+i,i%2?['#094d62','#0a2743','#042342','#010718']:['#075739','#034935','#011829','#000919'],ink)
    })
  }
  for(const [i,x,y,s] of [[0,1405,772,-.29],[1,1438,777,.7],[2,1467,770,.42],[3,1497,762,1.1],[4,1517,768,-.7],[5,1561,774,-.41],[6,1606,763,.18]]){
    add('reed-'+i,'湖岸长叶 '+(i+1),'植被',x-75,y-176,149,190,(c,u,act,power=1)=>{
      c.translate(x,y);c.rotate(s*.25+.05*power*wave(u))
      c.scale(1,.75+.25*Math.abs(s))
      path(c,'M-8 3Q-12 -93 4 -152Q-3 -92 4 2Z',linear(c,-7,-60,4,-60,['#06111b','#005e44','#021625']),ink,3)
    },{sway:'风摇'},{duration:3560+i*250})
  }
  for(const [i,x] of [[0,596],[1,983]]){
    add('reflection-'+i,'桥墩倒影 '+(i+1),'水纹',x-36,802,72,284,(c,u,act,power=1)=>{
      c.translate(x,814);c.transform(1,0,.025*power*wave(u),1,0,0)
      path(c,'M-14 0H14V267H-14Z',v(c,0,0,270,'#02142691','#08343855','#06333c00'))
    },{ripple:'水纹'},{duration:4300+i*370})
  }
  add('roots','水边枯枝','植被',1004,854,186,226,c=>{
    const p=pen(c)
    p('M1040 1045Q1043 994 1094 974Q1139 983 1120 930Q1098 903 1126 884Q1140 886 1127 902Q1117 911 1133 919L1141 938L1150 931Q1140 896 1160 901L1163 932Q1165 949 1143 951Q1129 980 1111 987L1136 1043Z',v(c,0,883,1017,'#116369','#052539','#068378'),ink,3)
    p('M1101 1025Q1075 978 1059 1010Q1029 952 1055 983Q1065 992 1077 970Q1056 954 1078 950Q1101 967 1087 988L1118 1030','#075357','#03262d',3)
  })
  for(const [i,x,w] of [[0,380,398],[1,778,416],[2,1194,375],[3,1569,351]]){
    add('span-'+i,'卷叶栏杆桥段 '+(i+1),'建筑',x-12,740,w+30,96,c=>{
      const p=pen(c)
      c.translate(x,758)
      p('M0 66H'+w,null,ink,5)
      for(let n=0;n<3;n++){
        c.save()
        c.translate(n*w/3,0);c.scale(w/409,1)
        p('M7 20C23 16 24 44 43 45Q49 43 47 26Q45 14 35 21Q29 26 36 30Q42 30 39 26M19 18Q34 42 48 48Q58 58 48 66Q40 67 41 56Q42 53 46 58M129 20C113 16 112 44 93 45Q87 43 89 26Q91 14 101 21Q107 26 100 30Q94 30 97 26M117 18Q102 42 88 48Q78 58 88 66Q96 67 95 56Q94 53 90 58',null,ink,4)
        for(const j of [4,68,132]){
          c.save();c.translate(j,44)
          const k=j===68?1.2:.74
          oval(c,0,0,11*k,18,null,ink,3.6)
          p('M-'+10*k+' -7q'+10*k+' -3 '+20*k+' 0M-'+10*k+' 5q'+10*k+' 2 '+20*k+' 0',null,ink,3)
          c.restore()
        }
        c.restore()
      }
      const g=v(c,0,-2,21,'#287d7b','#054b51','#030616','#00070f')
      for(let j=0;j<3;j++){
        const a=j*w/3,z=a+w/3
        p('M'+a+' 0H'+z+'V20H'+a+'Z',g,'#020510',2.8)
        path(c,'M'+(a+4)+' 2H'+(z-4),null,'#7db59791',2)
      }
    })
  }
  for(const [i,x] of [[0,381],[1,778],[2,1195]]){
    add('pier-'+i,'桥墩 '+(i+1),'建筑',x-34,742,68,348,c=>{
      const p=pen(c)
      c.translate(x,750)
      p('M-13 52H14V335H-13Z',linear(c,-13,0,14,0,['#04514e','#030819','#000312','#05162a','#174649']))
      for(const [y,w,h] of [[0,20,10],[8,25,21],[30,22,14],[46,18,23]]){
        p('M-'+(w-3)+' '+y+'h'+(w*2-6)+'q4 0 4 6v'+(h-10)+'q0 5 -7 5h-'+(2*w-13)+'q-5 0 -5 -5v-'+(h-9)+'Z',v(c,0,y,y+h,'#296662','#062735','#011322','#000511'),ink,3)
        oval(c,-w*.65,y+5,4,3,'#3f938f6d')
      }
    })
  }
  add('brace','拱形铁架','建筑',1230,764,289,243,c=>{
    const p=pen(c)
    p('M1247 827Q1446 818 1483 964L1506 824Z','#030b15','#18463f',4)
    for(let i=0;i<3;i++){
      c.save();c.translate(1416+i*30,848+i*16+10*i*i)
      p('M15 0C13 -17 -16 -22 -19 -5Q-22 14 -1 11C16 8 -3 -9 -5 -1',null,'#226054',2)
      c.restore()
    }
    for (let j=0;j<3;j++){
      c.save();c.translate(1368+j*54,849+j*15);c.rotate(.39+j*.24)
      p('M1 -9Q26 -23 27 2Q26 15 16 12Q3 8 11 1Q16 -4 18 4M-18 0Q-6 -13 3 -2Q8 11 25 14',null,'#42716a',2.5)
      c.restore()
    }
    p('M1261 835Q1423 827 1482 972L1495 796L1396 830Q1450 848 1474 920',null,'#1c5952',3)
  })
  add('outcrop','桥头岩礁','地形',1448,754,472,326,c=>{
    const r=rand(390)
    path(c,'M1496 798Q1566 754 1920 760V1080H1484Z','#010413')
    for(let j=0;j<6;j++){
      for(let x=1500;x<1920;x+=38+r()*39){
        const y=778+j*32+r()*14
        oval(c,x,y,26+22*r(),9+r()*8,v(c,x,y-14,y+9,'#326759','#053438','#020613','#01010b'),'#010708',3.2,r()*.45-.27)
      }
    }
    for(const [x,y] of [[1505,816],[1513,884],[1508,951]]){
      oval(c,x,y,33,32,linear(c,x-29,y,x+17,y,['#08504b','#051232','#000210']),ink,4)
    }
  })
  add('water','乌恩之湖','水纹',-110,953,2030,127,(c,u,act,power=1)=>{
    path(c,'M0 1002H1920V1080H0Z',v(c,0,1002,1080,'#0396787e','#3da179df'))
    c.globalAlpha=.72
    mist(c,816,1006,868,19,'#96d99e')
    mist(c,879,1001,974,11,'#e8f8d2')
    c.globalAlpha=1
    const r=rand(2312)
    for(let j=0;j<23;j++){
      const x=144+r()*1431,y=1000+osc(u,power,r())*3
      oval(c,x,y,52+r()*119,.6+r()*1.6,'#bcffc152')
    }
    for(let j=0;j<17;j++){
      const x=94+r()*1450+osc(u,power,.23*j)*8,y=1009+r()*59
      glow(c,x,y,7+r()*33,8,'#c2efb13d')
    }
  },{ripple:'粼粼波光'},{duration:4300,link:'lake'})
  add('foam','泡沫','水纹',0,963,1558,155,(c,u,act,power=1)=>{
    const r=rand(155)
    for(const [i,x] of [51,63,89,148,319,405,417,427,576,631,641,698,707,792,1088,1156,1166,1233,1308,1373,1385,1470,1485].entries()){
      const q=i*.122, k=4+6*r()
      const X=x+11*osc(u,power,q),Y=1001+3*osc(u*2,power,q*2)+i%3
      const s=k*(.93+.19*osc(u,power,q))
      glow(c,X,Y,s*1.85,s*1.7,'#c7fbcee0')
      oval(c,X,Y,s,s*.94,'#41b28346','#dcffe09f',2.2)
      oval(c,X-s*.31,Y-s*.52,s*.33,s*.13,'#ffffffad',null,0,-.51)
    }
    for(let i=0;i<6;i++){
      const x=170+r()*1210+osc(u,power,.3*i)*25,y=1040+osc(u,power,i*.42)*20
      oval(c,x,y,9,8,null,'#ccff9226',4)
    }
  },{float:'气泡升降'},{duration:4300,link:'lake'})
  add('near-shore','近岸剪影','地形',1360,728,560,352,c=>{
    const r=rand(376)
    path(c,'M1416 1090Q1547 795 1920 770V1080Z','#000004')
    for(let i=0;i<220;i++){
      const x=1440+r()*480,y=1057-(x-1440)*.56+23*r()
      oval(c,x,y,6+r()*9,6+r()*20,'#000005',null,0,-.32-r())
    }
  })
  for(const [i,x,y] of [[0,1575,976],[1,1649,894],[2,1742,851],[3,1843,843],[4,1912,824]]){
    add('shore-moss-'+i,'近岸苔丛 '+(i+1),'植被',x-122,y-125,230,231,c=>{
      c.translate(x,y);c.rotate(-.52)
      moss(c,0,0,95,76,7824+i,i%2?['#155a40','#023c3c','#021622','#01040e']:['#083d41','#022439','#010912','#000008'],ink)
      const r=rand(i+854)
      for(let j=0;j<12;j++)glow(c,r()*131-69,-r()*66,5,6,'#7ce695')
    })
  }
  add('sentinel','苔藓骑士','角色',239,395,610,388,(c,u,action,power=1)=>{
    const p=pen(c), a=power*wave(u), jab=action==='thrust'?Math.min(power,1.08)*Math.pow((1-Math.cos(2*Math.PI*u))/2,4):0
    const shield=action==='block'?Math.min(power,1.22)*(.5-.5*Math.cos(2*Math.PI*u)):0
    const dx=-5*a+42*jab,dy=-2.4*a+10*jab+11*shield
    const shell=v(c,513,531,692,'#818781','#5d8293','#376591','#143859')
    p('M428 758Q422 719 '+(447+dx)+' '+(682+dy)+'L'+(465+dx)+' '+(693+dy)+'Q430 714 428 758Z','#000515')
    p('M506 756Q533 694 '+(482+dx)+' '+(678+dy)+'L'+(463+dx)+' '+(692+dy)+'Q515 699 506 756Z','#000515')
    c.translate(dx,dy)
    c.save()
    const reach=165*jab,lift=-56*Math.sin(Math.PI*jab)-20*shield+6*jab
    p('M419 591L'+(390+reach)+' '+(611+lift)+'L'+(405+reach)+' '+(625+lift)+'L437 622Z',ink)
    c.translate(reach,lift)
    spin(c,396,612,.029*a-2.265*jab-.21*shield)
    p('M407 612L373 644L364 642L292 748L384 655L381 648L412 628Z',linear(c,289,723,364,742,['#3c6c86','#5495a1','#32668e']))
    p('M385 608L372 644L400 621Z','#020915')
    c.restore()
    c.save()
    spin(c,458,665,.027*a+.168*jab)
    p('M399 628Q432 697 469 700L490 674L504 617Z','#2384a4')
    p('M417 668Q442 704 487 677',null)
    p('M425 542C406 588 370 591 388 606Q379 639 392 629Q393 655 405 649Q412 673 427 665Q442 685 450 673Q454 678 458 668Q472 674 480 655Q490 668 503 637Q501 654 511 629Q532 640 515 576Q498 566 490 551Z',v(c,417,549,685,'#c5dbc0','#9ed6c3','#6dc3b4','#439aa3'),ink,4)
    c.save()
    spin(c,448,550,.049*a+.08*jab)
    c.save()
    spin(c,455,506,.076*power*wave(u*2))
    p('M469 509C476 489 461 485 459 491Q453 478 444 484Q430 473 425 481Q400 463 408 486Q415 498 440 501Z','#9cceba')
    p('M441 511Q421 516 417 507Q403 516 400 505Q388 511 384 501Q371 505 367 488Q371 482 385 490Q398 479 406 489Q416 482 424 494Q431 489 441 511Z','#aaddc6')
    c.restore()
    p('M425 549Q431 539 436 511Q441 499 460 504Q477 506 482 531L494 559Q484 558 477 549C468 575 443 569 425 549Z',linear(c,433,512,471,567,['#51b8b8','#3a949e','#469bad']),ink,4)
    oval(c,461,545,7.3,13,'#030921',null,0,.16+.08*a)
    c.restore()
    c.restore()
    c.translate(13*jab+9*shield,-48*jab-16*shield)
    spin(c,532,612,-.048*a-.29*jab+.33*shield)
    p('M513 532Q513 553 517 606L542 688C561 703 574 585 513 532Z',shell,ink,4)
    p('M515 600Q520 564 539 564M524 636Q539 597 555 601M538 685Q540 651 556 644',null,ink,3.5)
    p('M519 544Q545 575 551 642',null,'#bae6cc97',3.5)
  },{guard:'警戒',thrust:'突刺',block:'举盾'},{duration:2550,frames:30})
  add('lake-fly','湖面飞虫','动物',447,8,717,403,(c,u,action,power=1)=>{
    const p=pen(c), a=power*wave(u), dart=action==='dart'?power*(1-Math.cos(Math.PI*2*u)):0
    c.translate(17*a+36*dart,13*power*wave(u*2)-13*dart)
    spin(c,890,243,.025*a-.06*dart)
    c.save()
    spin(c,793,242,.07*a)
    p('M839 242Q756 244 670 243Q624 247 571 229Q582 226 657 233L838 239Z','#367d81')
    c.restore()
    for(const [i,wing] of [
      'M935 244Q913 159 842 154Q883 163 925 246Z',
      'M916 240Q847 152 776 167Q813 165 833 174Q801 173 796 177Q839 174 901 244Z',
      'M896 240Q793 175 737 197Q780 194 799 202Q772 197 747 214Q781 194 871 244Z',
      'M864 242Q766 196 716 239Q747 221 839 242Z'
    ].entries()){
      c.save()
      spin(c,921-i*23,244,(-.14+i*.03)*osc(u*4,power,i*.015))
      p(wing,linear(c,785,163,882,244,['#56a59a','#cae0d2','#94bcb3','#65a39f']),ink,3.4)
      c.restore()
    }
    for(let j=0;j<4;j++){
      c.save()
      c.translate(889+j*13,253+j*2);c.rotate(.054*osc(u*3,power,j*.1)-j*.049)
      p('M0 0Q-41 8 -56 3Q-76 6 -100 16Q-75 8 -52 9Q-34 2 0 7Z','#358887')
      c.restore()
    }
    p('M830 242Q851 230 883 242Q890 232 910 240Q918 229 931 238Q952 236 969 249C948 262 897 265 857 254Q835 252 830 242Z',v(c,861,234,260,'#27777b','#025566','#184954'))
    p('M838 244L964 251M862 237L853 247L875 257M894 237L886 249L901 262M927 237L919 250L927 259M950 241L944 251L950 257',null,ink,3)
  },{beat:'振翅',dart:'疾飞'},{duration:2650,frames:32})
  add('loose-leaves','被扬起的叶片','植被',750,612,235,181,(c,u,act,power=1)=>{
    for(const [i,x,y,a] of [[0,820,702,-.71],[1,842,696,-.74],[2,867,699,.97],[3,859,724,.84],[4,889,740,-.73],[5,875,748,-1.18],[6,845,754,-.5],[7,913,756,-1.27]]){
      c.save();c.translate(x+16*osc(u,power,i*.25),y-22*power*(.5-.5*Math.cos(2*Math.PI*u)));c.rotate(a+osc(u*2,power,i*.21)*.38)
      path(c,'M0 12Q-11 0 -2 -12Q7 -10 0 12Z','#0b8578',ink,3)
      c.restore()
    }
  },{drift:'翻飞'},{duration:1940})
  for(const [i,x,y,s] of [[0,212,335,5],[1,249,175,8],[2,498,748,12],[3,580,625,3],[4,731,688,4],[5,1020,486,7],[6,1131,652,5],[7,1286,65,4],[8,1286,559,4],[9,1445,881,9],[10,1659,416,11],[11,1688,577,6],[12,1828,512,7]]){
    add('spore-'+i,'发光孢子 '+(i+1),'光影',x-69,y-69,138,138,(c,u,act,power=1)=>{
      c.translate(x+19*power*wave(u),y+19*power*wave(u*2))
      c.globalAlpha=Math.min(1,.78+.21*osc(u*2,power,.2*i))
      const f=s*(1+.16*power*wave(u*3))
      mist(c,0,0,2.1*s,2.1*s,'#a4f593')
      for(let j=0;j<12;j++)oval(c,0,0,f*.19,f,'#d9ff91ba',null,0,j*.262)
      oval(c,0,0,f*.41,f*.39,'#ffffff')
    },{float:'发光漂浮'},{duration:4330+i*227})
  }
}

// -scene lake-of-unn

// +scene city-of-tears
scenes['city-of-tears'] = function(add) {
  const ink='#060923', ebony='#020317', tau=Math.PI*2
  const grad=(c,x,y,X,Y,...stops)=>linear(c,x,y,X,Y,stops)
  function mirrored(c,draw) {
    for(const sign of [-1,1]){c.save();c.scale(sign,1);draw(sign);c.restore()}
  }
  function soldier(c,u,act,power=1) {
    const wave=power*Math.sin(tau*u), jab=act==='stab'?power*Math.sin(Math.PI*u)**8:0
    const shell=grad(c,807,632,874,723,'#54698e','#949cba','#566688')
    const p=(d,f=null,s=ink,w=4)=>path(c,d,f,s,w)
    c.lineCap='round';c.lineJoin='round'
    p('M809 725 L816 762 Q793 772 788 789 Q801 768 822 765 Q821 753 814 720 M779 709 L758 749 Q727 768 723 788 L747 766 L765 755 L790 719',ink)
    c.translate(781,727);c.rotate(.025*wave-jab*.17);c.translate(-781-jab*14,-727+3*wave)
    p('M811 656 L784 632 L750 632 L742 624 L730 623 L726 630 L736 627 L741 632 L730 642 L744 641 L754 636 L782 636 L811 667 Z',ink)
    p('M823 655 C774 675 764 718 790 734 C806 748 829 727 839 710 Z',shell)
    p('M798 679 Q783 716 828 722 M816 665 Q787 707 839 712',null,ink,4)
    c.save()
    c.translate(801,715);c.rotate(.07*wave-jab*.14);c.translate(-801-jab*22,-715)
    p('M616 635 L761 678 L783 704 Z',grad(c,708,666,704,689,'#8698bc','#f3dbe1','#808fb0'),ink,3)
    p('M746 684 L827 717',null,ink,7)
    p('M754 680 L741 678 L744 686 L759 695 L770 695 L768 687 Z',ink)
    c.restore()
    c.translate(836,712);c.rotate(-wave*.062);c.translate(-836,-712)
    p('M821 638 C800 654 791 711 831 717 L854 696 L835 650 Z',shell)
    p('M832 653 C798 701 840 736 871 724 C903 707 916 626 904 596 Q896 645 872 657 Q891 634 883 601 Q870 663 832 653 Z',shell)
    p('M835 710 Q842 725 851 717 Q867 735 874 715 Q866 722 865 710 Q845 696 835 710','#fff5ef')
    oval(c,842,700,11,12,'#ffbe92',ink,3)
    glow(c,846,697,18,18,'#fdd5c19f')
  }
  function heavy(c,u,act,power=1){
    const wave=power*Math.sin(tau*u), rush=act==='charge'?power*Math.sin(Math.PI*u)**6:0
    const shell=grad(c,1388,601,1430,766,'#7f8aa6','#707a98','#394568')
    const p=(d,f=null,s=ink,w=4)=>path(c,d,f,s,w)
    c.lineJoin='round';c.lineCap='round'
    p('M1431 734 L1473 759 Q1497 759 1518 747 L1483 749 L1446 727 Z M1393 739 L1371 749 Q1342 750 1319 790 L1335 790 Q1344 761 1386 759 Z',ink)
    c.translate(1374,744); c.rotate(wave*.019-rush*.123);c.translate(-1374-rush*65,-744+wave*3)
    p('M1419 653 L1482 628 L1525 652 L1543 646 L1554 653 L1557 662 L1547 654 L1539 652 L1543 665 L1527 667 L1519 657 L1478 635 L1438 655Z',ink)
    p('M1295 789 L1299 729 L1323 727 L1309 792 Z',grad(c,1295,0,1323,0,'#030615','#162344','#313651'))
    p('M1351 636 Q1447 567 1473 687 Q1486 751 1413 754 Q1346 754 1339 694 Z',shell)
    p('M1461 656 Q1466 745 1386 749 M1446 627 Q1442 718 1353 727',null,ink,5)
    c.save()
    c.translate(1370,728); c.rotate(.025*wave-.21*rush);c.translate(-1370-rush*19,-728)
    p('M1236 724 L1336 690 L1381 741 Z',grad(c,1323,694,1314,734,'#8795b6','#ebdce0','#aca2ad'),ink,3)
    p('M1343 697 Q1335 715 1350 721 Q1377 723 1370 698 Z','#202c53')
    c.restore()
    c.translate(1352,680); c.rotate(.03*wave); c.translate(-1352,-680)
    p('M1325 643 Q1333 616 1337 617 L1356 648 Z',shell)
    p('M1309 659 Q1291 699 1331 704 Q1341 716 1363 697 L1357 657 Z','#faf7fd')
    p('M1307 655 Q1293 624 1302 601 Q1322 642 1362 630 Q1379 626 1373 609 Q1386 612 1386 630 C1433 693 1359 729 1342 689 Q1335 710 1319 694 Q1304 691 1307 655 Z',shell)
    oval(c,1357,678,14,16,'#ffa663',ink,4)
    oval(c,1354,674,4,4,'#fff0bd')
    p('M1307 666 Q1294 694 1325 697 Z','#ffa154',ink,3)
    oval(c,1309,679,2,4,'#ffecbb')
    glow(c,1355,679,20,20,'#ffce8266')
  }
  function airborne(c,u,act,power=1){
    const wave=power*Math.sin(tau*u), dive=act==='dive'?power*Math.sin(Math.PI*u)**4:0
    const shell=grad(c,502,124,625,256,'#26345a','#515c78','#39445e')
    const p=(d,f=null,s=ebony,w=4)=>path(c,d,f,s,w)
    c.translate(554+8*wave+44*dive,213+19*wave+72*dive);c.rotate(.028*wave+dive*.25);c.translate(-554,-213)
    c.lineCap='round';c.lineJoin='round'
    c.save()
    c.translate(554,192);c.rotate(.22*power*Math.sin(tau*4*u));c.scale(1,1-.23*power*(1-Math.cos(tau*4*u)))
    c.filter='blur(6px)'
    for(let j=0;j<5;j++)oval(c,-55,-55+j*7,68,25,'#b8b1a52f',null,0,-.62+j*.22)
    c.restore()
    p('M528 207 L501 192 L462 207 L455 224 L457 205 L444 211 L449 203 L437 207 L439 199 L448 197 L463 201 L502 187 L530 190 Z',ebony)
    c.save();c.translate(546,248);c.rotate(.13*wave);c.translate(-546,-248)
    p('M537 251 L536 295 Q507 329 509 341 Q524 311 544 298 L547 256 M551 264 L572 289 Q555 308 554 323 L580 289 L563 255',ebony)
    c.restore()
    p('M568 254 L671 325 L578 244 Z','#5b657c',ebony,3)
    p('M528 199 Q509 270 561 267 Q587 263 585 219 Z',shell)
    p('M523 224 Q545 249 583 246 M522 250 Q545 263 577 261 M534 201 L565 214',null)
    p('M522 160 Q519 229 581 236 L599 201 Q576 174 522 160 Z',shell)
    p('M577 211 Q571 240 614 233 Q639 217 616 202 Z','#eddfd5')
    p('M561 158 C530 226 595 254 622 209 Q664 153 638 110 Q634 154 614 161 Z',shell)
    oval(c,591,209,12,14,'#c98e59',ink,4,.5)
    oval(c,617,222,5,10,'#ffc275',ink,3,.55)
  }
  function paver(c,x,y,w,h,colors,border=ink) {
    c.fillStyle=grad(c,x,y,x,y+h,...colors)
    c.strokeStyle=border; c.lineWidth=2.4
    c.beginPath();c.roundRect(x,y,w,h,[10,7,8,6]);c.fill();c.stroke()
  }
  add('vault','地下水道','远景',0,0,1920,1080,c=>{
    const r=rand(572)
    c.fillStyle=grad(c,0,0,0,1080,'#142450','#0b1538','#2c4774','#304978','#0b1740')
    c.fillRect(0,0,1920,1080)
    glow(c,1075,723,840,539,'#5e8cad')
    glow(c,1169,684,434,279,'#a5c5ec')
    for(let j=0;j<74;j++) {
      const x=r()*1920
      c.fillStyle=j%2?'#2972a114':'#17275725'
      c.fillRect(x,0,r()*23,r()*660)
      glow(c,x,r()*960,90,152,'#6885b914')
    }
    const noise=document.createElement('canvas')
    noise.width=noise.height=170
    const ctx=noise.getContext('2d'), grain=ctx.createImageData(170,170)
    for(let i=0;i<grain.data.length;i+=4) {
      const tone=r()>.5?255:10
      grain.data.set([tone,tone,tone,r()*6],i)
    }
    ctx.putImageData(grain,0,0)
    for(const scale of [1,3,8]) {
      c.save();c.scale(scale,scale)
      c.fillStyle=c.createPattern(noise,'repeat');c.fillRect(0,0,1920/scale,1080/scale)
      c.restore()
    }
  })
  ;[[222,599,1],[642,611,.74],[1222,600,1.05],[1706,735,.89]].forEach(([x,y,k],i)=>{
    add('arch-'+i,'引水廊拱 '+(i+1),'建筑',x-283,y-363,566,706,c=>{
      c.save(); c.translate(x,y); c.scale(k,k); c.filter='blur(1.65px)'; c.globalAlpha=i===2 ? .26 : i===1||i===3 ? .21 : .44
      const r=rand(849+i)
      c.lineWidth=4
      path(c,'M-160 297 L-160 -56 C-130 -292 114 -268 155 -56 L166 297 L204 297 L205 -93 C135 -414 -149 -407 -204 -91 L-220 297 Z','#101d41','#1f3457',7)
      for(let j=0;j<18;j++){
        const a=(j+.5)*Math.PI/18
        c.save()
        c.translate(Math.cos(a)*199,-Math.sin(a)*276-17)
        c.rotate(-a)
        paver(c,-29,-24,59,48,['#435f88','#253d68','#182c4d'],'#122447')
        c.restore()
      }
      mirrored(c,()=>{
        paver(c,131,-63,65,359,['#51678b','#091636'])
        for(let j=0;j<4;j++) oval(c,166,-36-j*9,42,12,'#1d355e','#324365',4)
      })
      path(c,'M-135 -65 Q-85 -214 0 -189 Q12 -22 89 22 Q-110 11 -135 -65Z','#0d1641')
      for(let j=0;j<39;j++){
        const x=-118+r()*170, len=42+r()*157
        path(c,'M'+x+' -199 L'+(x+r()*18-12)+' '+(len-139)+' L'+(x+14)+' -170','#0b163f')
      }
      c.restore()
    })
  })
  ;[[686,904],[812,896],[1440,946],[1792,333],[1901,391],[950,559]].forEach(([x,y],i)=>{
    add('drain-'+i,'泄水孔 '+(i+1),'建筑',x-65,y-57,130,225,c=>{
      const a= i>=3 ? .27 : .78
      c.globalAlpha=a
      oval(c,x,y,38,39,'#122650','#52719b',3)
      oval(c,x+2,y+5,26,24,'#020d29','#273769',4)
      c.fillStyle=grad(c,x,y+10,x+30,y+10,'#4d72a055','#2c5183a1','#2d3a621f','#89b8df59')
      if(i!==3&&i!==4)c.fillRect(x-12,y+16,31,141)
    })
  })
  add('retaining-wall','石砖护堤','建筑',1530,433,390,647,c=>{
    const r=rand(135)
    c.globalAlpha=.38;c.filter='blur(2px)'
    for(let j=0;j<18;j++){
      for(let x=1944;x>1842-14*j+r()*42;x-=72) {
        paver(c,x-84+j%2*25,452+j*34,70,36,['#253b66','#182655','#0f2042'],'#152347')
      }
    }
  })
  add('ambient','廊下阴影','远景',0,161,1920,700,c=>{
    c.fillStyle=grad(c,0,195,0,650,'#02133800','#0412339e','#12234c55','#121c3b00')
    c.fillRect(0,195,1920,455)
    glow(c,701,429,548,225,'#0a153662')
    glow(c,373,556,477,276,'#030c3274')
  })
  function railing(c,near) {
    const dark=near?'#03041b':'#091433', light=near?'#151e38':'#162a51'
    const p=(d,w=3)=>path(c,d,null,dark,w)
    mirrored(c,()=>{
      p('M0 70 Q21 124 153 77 L153 205 M0 80 Q17 143 159 86 M0 90 Q7 154 159 114 M0 110 Q25 183 155 151 M0 120 Q24 160 21 208 M0 70 Q13 101 21 77 M4 189 L48 209')
      path(c,'M0 205 V99 Q29 90 0 77 L0 22 L-5 49 L-2 75 Q-30 85 0 98',light,dark)
      path(c,'M0 50 L6 32 L0 16 L-7 32Z',dark,dark)
      path(c,'M130 205 C128 121 170 128 153 106 C157 126 137 126 134 110 Q129 128 89 121 Q81 125 91 137 Q100 140 101 130 Q99 126 96 130 M135 133 Q128 101 111 129 Q97 153 77 147 Q54 137 80 120 M30 206 Q39 146 86 145 Q109 121 120 180 M0 135 C44 185 82 146 59 142 C38 135 41 157 53 155 L50 149',null,dark,4)
      p('M113 204 Q93 184 31 172 M22 148 L22 76 M83 121 Q80 97 62 101')
      p('M153 145 L153 58',4)
      oval(c,153,51,6,12,dark)
    })
    oval(c,153,177,22,42,light,dark)
    p('M131 161 Q152 152 175 159 M132 194 Q153 188 175 193',4)
  }
  for(let i=0;i<7;i++){
    add('railing-'+i,'长廊围栏 '+(i+1),'建筑',i*312+11,0,364,246,c=>{
      c.translate(193+i*312,15)
      c.scale(1.02,1)
      c.globalAlpha=.8; c.filter='blur(1px)'
      railing(c,false)
    })
  }
  add('promenade','上层长廊','建筑',0,0,1920,278,c=>{
    c.filter='blur(1px)'
    for(let x=-22;x<1920;x+=94) paver(c,x,214,95,31,['#374a72','#10204b','#0e1935'])
    path(c,'M392 222 V-8 H407 V92 Q464 9 613 -29 Q818 22 847 80 V-11 H860 V218 H848 V91 Q814 29 619 -21 Q464 19 409 106 V222 Z','#0f1b3d','#060d26')
    for(let x of [401,858]) path(c,'M'+(x-20)+' 107 L'+x+' 58 L'+(x+13)+' 99 L'+x+' 92Z','#152550','#050c25')
  })
  add('rose','尖塔花饰','道具',905,96,181,710,c=>{
    c.translate(996,0); c.lineJoin='round'
    const dark='#0a1334', en='#5b7893'
    c.filter='blur(.55px)'
    path(c,'M0 137 L11 206 H3 L9 233 H3 C70 326 6 315 9 365 L-5 425 L-22 340 Q-45 302 -5 232 L-15 229 L-5 222 L-12 209 Z','#0e1e44',ebony,3)
    path(c,'M0 245 L0 795',null,'#182659',4)
    mirrored(c,()=>{
      path(c,'M0 243 C26 206 58 355 11 318 C31 312 50 329 17 371 C26 338 59 358 47 327 C38 308 16 326 30 334 Q36 338 37 328 M0 396 C17 365 60 383 45 347 Q39 337 33 344 Q30 353 41 354 Q42 348 39 350 M22 312 C45 298 19 224 0 245','#1d2f54',dark)
      path(c,'M23 314 C50 308 19 196 0 245 M17 369 Q51 350 48 366 Q40 377 18 380 M24 373 Q42 339 36 333',null,'#64809e',2)
      for(let j=0;j<5;j++){
        oval(c,6,268+j*10,4,6,en,dark,2,-.41)
        oval(c,14,279+j*10,3.5,6,en,dark,1.5,-.46)
        oval(c,24-j,301+j*10,3,5,en,dark,2,-.18)
        oval(c,10,399-j*7,3.5,13,en,dark,1.6,.77)
      }
      oval(c,5,429,5,24,'#435581',dark,3,-.24)
      oval(c,7,328,5,7,null,en,4)
      oval(c,6,356,3,5,en)
      oval(c,12,347,3,3,en)
    })
    for(let y=453;y<478;y+=8) oval(c,0,y,8,5,'#304776',dark,2)
  })
  ;[0,1].forEach(i=>{
    add('lamp-'+(i+1),'双翼街灯 '+(i+1),'建筑',i?1178:230,340,530,495,(c,u,a,power=1)=>{
      const x=i?1443:498
      c.translate(x,i?-19:0);c.filter='blur(1px)'
      const iron='#02041a'
      path(c,'M-3 734 L-4 435 L-61 405 Q-15 430 -5 414 L0 401 L5 414 Q26 433 61 405 L4 435 L3 739 Z',iron,iron,2)
      path(c,'M-23 814 Q-8 793 -8 754 L0 728 L8 759 Q8 793 20 819 Z','#152556',ink)
      for(let j=0;j<4;j++)oval(c,0,748+j*6,10+j*2,4,'#030717','#26385c',2)
      mirrored(c,()=>{
        const p=(d,w=6)=>path(c,d,null,iron,w)
        p('M0 453 C7 414 43 451 24 456 C11 460 10 440 28 442 C38 443 60 430 45 425 C30 420 36 439 41 430 M-2 467 C19 472 28 490 14 490 C5 490 9 479 14 482 M1 427 Q36 426 43 410 Q46 391 57 401 Q62 411 56 411')
        p('M2 426 C45 433 49 386 64 429 C73 449 56 486 83 497 Q112 504 102 488 Q91 479 88 490 Q88 496 96 492 M62 437 Q69 423 79 487 L76 447 Q72 407 56 411')
        p('M49 436 Q62 450 58 473 Q57 486 72 485 M65 448 Q48 445 56 457 Q63 460 60 452',4)
        const lampX=i?112:94
        c.translate(lampX,550)
        oval(c,0,-42,4,8,iron)
        path(c,'M-21 -16 Q-20 -24 -13 -30 L-6 -31 L0 -39 L8 -32 L14 -31 L23 -16 Z','#263653',iron,3)
        oval(c,0,0,22,21,'#d5e8ff','#62769a',2)
        const pulse=power*Math.sin(tau*u)
        c.globalAlpha=Math.min(1,.86+.12*pulse)
        glow(c,0,0,135,133,'#d6e7ff9a')
        glow(c,0,0,84,101,'#fff5edb5')
      })
    },{glimmer:'暖光明灭'},{duration:3200+i*230})
  })
  add('reflections','堤下水流','远景',286,749,1310,331,c=>{
    const r=rand(44)
    for(let j=0;j<136;j++){
      const x=410+r()*1060, y=759+r()*300
      oval(c,x,y,1+r()*1.8,3+r()*5,'#98baf72b')
    }
  })
  add('arch-light','雾中反光','特效',224,213,1514,861,c=>{
    glow(c,998,646,602,370,'#abd7ed78')
    glow(c,1310,555,177,184,'#fee6f588')
    glow(c,1316,540,102,91,'#fcf5ffbf')
    glow(c,582,579,158,172,'#fbe8e850')
  })
  ;[[1222,729,71,66],[1196,719,52,78]].forEach(([x,y,w,h],i)=>{
    add('carapace-'+i,'甲壳茧 '+(i+1),'道具',x-w-12,y-h-14,w*2+24,h*2+27,c=>{
      const shade=grad(c,x-w,y,x+w,y,'#405b8b','#8ba5c8','#3a5480','#4d6580','#172740')
      c.filter='blur(1.25px)'
      const d='M'+(x-w)+' '+(y+44)+' Q'+(x-w-6)+' '+(y-h)+' '+x+' '+(y-h)+' Q'+(x+w+3)+' '+(y-h)+' '+(x+w)+' '+(y+25)+' L'+(x+w)+' '+(y+66)+' H'+(x-w)+'Z'
      path(c,d,shade,'#213858')
      c.clip(new Path2D(d))
      c.translate(x,y)
      for(const Y of [-61,-40,0,26,49]){
        c.beginPath();c.moveTo(-w,Y-10);c.quadraticCurveTo(0,Y-26,w,Y-6)
        c.strokeStyle='#293957';c.lineWidth=7;c.stroke()
        c.translate(0,-3);c.strokeStyle='#dce6e6';c.lineWidth=4;c.stroke();c.translate(0,3)
      }
      glow(c,-16,-52,50,61,'#c2d6f18a')
    })
  })
  add('wrought-iron','左端护栏','建筑',-125,493,571,335,c=>{
    c.translate(169,513);c.scale(1.32,1.36)
    c.lineCap='round'
    railing(c,true)
    path(c,'M161 208 V47 L154 34 L161 20 L169 34 L163 47 V208Z',ebony,ebony,3)
    path(c,'M-8 206 V51 L-14 42 L-8 10 L-4 44 L-8 53 V211 M3 207 V53 L-4 39 L3 10 L10 39 L3 54 V211',ebony,ebony,4)
    c.translate(-182,0)
    paver(c,0,50,10,137,['#526180','#0c1027'])
  })
  add('remains','遗落的护甲','道具',-30,678,255,129,c=>{
    path(c,'M-8 684 L67 711 Q101 696 98 741 Q96 784 68 797 L-8 791','#384263',ebony,5)
    path(c,'M68 717 Q64 730 38 737 Q89 765 66 756 Q41 759 63 780 L-10 764 L-11 695 Z','#202745',ink,4)
    oval(c,141,759,37,46,'#19223c',ebony,5,-.62)
    oval(c,128,762,25,40,'#6c6f82',ebony,5,-.83)
    path(c,'M105 728 Q137 734 173 753 L168 774 Q145 784 142 769 L152 757 L101 736 Z','#090c22',ebony,3)
  })
  ;[[613,757],[1091,771]].forEach(([x,y],i)=>{
    add('shard-'+i,'碎裂墙石 '+(i+1),'道具',x-65,y-61,130,113,c=>{
      c.translate(x,y)
      if(i)c.scale(-.6,.6)
      path(c,'M-56 38 L-42 -2 L-12 -18 L-15 -36 L44 -45 L54 29 L39 48Z','#040726','#142348',4)
      path(c,'M-41 -2 L-16 -22 L2 32 M14 28 L9 -34 L34 -39 L37 48 M-16 -22 L13 -36 L-15 -36',null,'#27385e',5)
      oval(c,8,35,56,7,'#181e3f',ink,4)
    })
  })
  add('flood','积水倒影','地形',0,968,1920,112,(c,u,a,power=1)=>{
    const r=rand(372)
    c.fillStyle=grad(c,0,996,0,1080,'#101f3c00','#07122f','#131f49')
    c.fillRect(0,975,1920,109)
    for(let j=0;j<88;j++) {
      let x=r()*1920,y=1006+r()*9-5
      glow(c,x+12*(Math.sin(j)+power*(Math.sin(u*tau+j)-Math.sin(j))),y,48+r()*76,r()*7+1,'#74b6dc59')
    }
  },{ripple:'波纹'},{duration:4300})
  add('quay','石砌栈道','地形',-66,778,1686,242,c=>{
    const r=rand(491)
    c.fillStyle=grad(c,0,817,0,1010,'#030615','#03061b9e','#0e1a3100')
    c.fillRect(0,820,1584,187)
    c.lineJoin='round'
    for(const [x,n] of [[202,3],[352,3],[1045,4],[1518,2]]){
      for(let j=0;j<6;j++)for(let k=0;k<n;k++) {
        if(r()<.23&&x<1500)continue
        c.globalAlpha=x===1518 ? .83 : .3+r()*.34
        paver(c,x+k*44+j%2*8,831+j*29,43,31,['#172c57','#090e2b','#16234b'])
        c.globalAlpha=1
      }
    }
    for(let j=0;j<4;j++){
      for(let x=-20;x<1581;){
        const w=r()*53+29, y=798+j*11+r()*6
        const col=j===0?['#667bac','#284268','#0c1630']:j===1?['#394e7c','#132347','#07132d']:['#263868','#0d1739','#080c21']
        oval(c,x,y,w/2,8+r()*10,linear(c,x-3,y-15,x+5,y+12,col),ink,3,r()*.2-.1)
        oval(c,x-w/5,y-6,w/7,3,'#7191af34')
        x+=w*.74
      }
    }
    for(let j=0;j<61;j++){
      oval(c,r()*1590,814+r()*33,r()*18+8,r()*7+3,'#131f43',ink,2,.39-r()*.7)
    }
  })
  add('sentry-air','飞翼哨兵','角色',298,-48,594,696,airborne,{hover:'振翅盘旋',dive:'俯冲'},{duration:1820})
  add('sentry','长枪哨兵','角色',408,461,630,425,soldier,{brace:'枪尖格挡',stab:'挺枪'},{duration:1500})
  add('sentry-heavy','重甲哨兵','角色',947,480,667,413,heavy,{breathe:'横刀戒备',charge:'突进'},{duration:1990})
  ;[203,402,624,853,1301,1486,1721].forEach((x,i)=>{
    add('rill-'+i,'落水光线 '+(i+1),'特效',x-22,0,46,1080,c=>{
      c.globalAlpha=i===6 ? .89 : i<2 ? .05 : .17
      c.fillStyle=grad(c,x-7,0,x+8,0,...(i===6?['#070c1a','#000108','#020627','#292e55','#010315']:['#0f293800','#72b1d2','#1f3265','#6095c2','#34588700']))
      c.fillRect(x-7,0,16,1080)
      if(i===2||i===3||i===4)c.fillRect(x+19,0,2,1080)
    })
  })
  add('rain','落雨','特效',0,0,1920,1080,(c,u,act,power=1)=>{
    const r=rand(551)
    for(let j=0;j<406;j++){
      const x=r()*1920, h=3+r()*10, start=r(), y=(start+u*(1+j%2))%1*1102-11
      const a=.04+r()*.19
      if(power<1){
        const still=start*1102-11
        c.globalAlpha=a*(1-power)*Math.min(1,Math.abs(still-58)/240)
        oval(c,x,still,1.2,h,'#aedbff')
      }
      c.globalAlpha=Math.min(1,power*a)*Math.min(1,Math.abs(y-58)/240)
      oval(c,x,y,.6+r(),h,'#aedbff')
    }
  },{rain:'雨幕'},{duration:1500,frames:30})
  ;[[1266,992],[1423,891],[1651,957],[1783,922],[1783,963],[1918,965]].forEach(([x,y],i)=>{
    add('post-'+i,'岸边立桩 '+(i+1),'道具',x-41,y-62,100,281,c=>{
      c.translate(x,y)
      c.rotate(-.041)
      c.filter='blur(1.5px)'
      path(c,'M-12 203 L-11 7 L9 7 L16 208','#050a1e','#1b3252',5)
      oval(c,0,0,18,20,'#030817','#1d3152',4)
      oval(c,0,-1,6,7,'#243954')
    })
  })
  add('shadow','边缘暗部','特效',0,0,1920,1080,c=>{
    const shade=c.createRadialGradient(1107,621,379,1107,621,1210)
    shade.addColorStop(0,'#03051200');shade.addColorStop(.58,'#01021142');shade.addColorStop(1,'#00020cd6')
    c.fillStyle=shade; c.fillRect(0,0,1920,1080)
    c.fillStyle=grad(c,0,773,0,1080,'#01041500','#040b201c','#01022052')
    c.fillRect(0,774,1920,306)
  })
}

// -scene city-of-tears

// +scene crystal-peak
// 按第 04 张的斜向矿道、晶簇折射和背光拆分。晶体各自使用尖端和底座确定轴线。
scenes['crystal-peak'] = function(add) {
  const ink='#080620', tau=2*Math.PI
  function turn(c,x,y,a) {
    c.translate(x,y)
    c.rotate(a)
    c.translate(-x,-y)
  }
  function vein(c,x,y,bx,h,w,tone,highlight,alpha) {
    const rnd=rand(x*13+y*97)
    c.save()
    c.translate(x,y)
    c.rotate(Math.atan2(x-bx,h))
    c.scale(w,Math.hypot(bx-x,h))
    const hip=.23+.22*rnd(), spine=rnd()*.54-.27, left=-.55+rnd()*.14,right=.56-rnd()*.1
    path(c,`M0 0 L${left} ${hip} L${left} 1.28 L${right} 1.28 L${right} ${hip*.93} Z`,linear(c,0,0,.25,1,[highlight,tone,tone]))
    c.globalAlpha*=alpha
    path(c,`M0 0 L${left} ${hip} L${spine} ${hip*.72} L${spine} 1.3 L${right} 1.3 L${right} ${hip*.93} Z`,
      linear(c,-.42,.15,.22,.8,[highlight,'#ffffff3c','#2a086c76']))
    path(c,`M${left} ${hip} L${spine} ${hip*.72} L${right} ${hip*.93} L${right} .88 L${spine} .83 Z`,'#30076350')
    path(c,`M${right} ${hip*.93} L${spine} ${hip*.72} L${spine+.09} .89 L${right} .97 Z`,'#ffffff28')
    path(c,`M0 0 L${left} ${hip} L${left} 1 L${left+.023} .71 L${left+.016} ${hip} Z`,highlight)
    path(c,`M${right} ${hip*.93} L0 0 L${right-.026} ${hip*.93} L${right} 1 Z`,'#fffefc88')
    c.restore()
  }
  function crawler() {
    add('miner','水晶矿工','角色',1718,430,196,211,(c,u,a,power=1)=>{
      const t=Math.sin(u*tau)*power, brace=Math.sin(u*Math.PI)**2*power
      const ready=a==='swing'?brace:brace*.23
      path(c,'M1806 615 Q1811 597 1828 595 L1836 611 L1855 621 Q1819 617 1806 615 Z',ink)
      c.translate(0,t*3+ready*6)
      turn(c,1824,597,-.18*ready)
      path(c,'M1785 535 Q1790 480 1831 487 Q1883 492 1883 553 Q1882 597 1835 606 Q1774 600 1785 535 Z',
        linear(c,1826,486,1823,601,['#34345e','#444978','#302c56','#504974']),ink,4)
      path(c,'M1792 511 Q1810 500 1858 511 Q1858 535 1821 539 Q1781 542 1792 511 Z',
        linear(c,1831,496,1821,540,['#605479','#a698b4']),ink,3.7)
      for(const [x,y,w] of [[1803,516,5],[1829,518,10]]){
        oval(c,x,y,w,10-1*ready,ink,null,0,.32)
        oval(c,x-1,y,2,2.3,'#fccfae')
        glow(c,x-1,y,5,6,'#ff755559')
      }
      path(c,'M1783 548 Q1831 584 1881 543 M1789 580 Q1828 612 1875 575 M1856 512 C1877 531 1856 606 1821 605 M1790 508 Q1849 497 1876 525',null,ink,4)
      path(c,'M1787 524 Q1791 478 1836 490 Q1868 498 1875 524 Q1838 500 1787 524 Z','#36315c',ink,3.6)
      path(c,'M1792 517 Q1810 501 1839 504',null,'#766fa0',3)
      path(c,'M1837 595 Q1849 590 1851 574 L1842 562 L1825 567 Z',ink)
    },{swing:'挥镐蓄力',idle:'站立呼吸'},{duration:2200,link:'miner'})
    add('pick','矿镐','道具',1653,407,250,233,(c,u,a,power=1)=>{
      const r=Math.sin(u*Math.PI)**2*power, t=Math.sin(u*tau)*power
      c.translate(1.5*r,3*t+5*r)
      turn(c,1834,571,Math.min(1.21,r)*(a==='swing'?1.02:.09)-.09*t)
      path(c,'M1769 542 L1772 531 L1845 574 Q1854 578 1845 581 Z','#716998',ink,4)
      path(c,'M1728 563 Q1740 530 1782 532 Q1771 538 1777 549 Q1756 537 1728 563 Z',
        linear(c,1752,533,1758,557,['#9c96bd','#5f527d']),ink,3.5)
      path(c,'M1829 571 q6 -8 16 -6 q6 6 -2 11 Z',ink)
    },{swing:'举镐',idle:'握镐'},{duration:2200,link:'miner'})
    add('helmet','矿工头灯','道具',1671,384,262,210,(c,u,a,power=1)=>{
      const t=Math.sin(u*tau)*power, r=Math.sin(u*Math.PI)**2*power*(a==='swing'?1:.23)
      c.translate(0,t*3+r*6)
      turn(c,1824,597,-.18*r)
      glow(c,1823,479,83,84,'#dcbbff4f')
      oval(c,1823,479,21,20,linear(c,1804,471,1837,487,['#383460','#9e90bd','#554774']),ink,3)
      oval(c,1823,479,16,16,'#3a3261')
      path(c,'M1815 474 Q1820 480 1823 479 L1831 474 Q1826 488 1821 485 Z','#efeaff','#dcd4f3',1.4)
      glow(c,1823,477,34,30,'#fff2fc49')
    },{swing:'头灯跟随',idle:'微光'},{duration:2200,link:'miner'})
  }
  function insect() {
    add('crystal-wings','水晶猎虫 · 翼影','角色',1211,29,258,258,(c,u,a,power=1)=>{
      const t=Math.sin(tau*u)*power
      c.translate(4*t,12*t)
      c.filter='blur(3px)'
      turn(c,1318,205,.12*Math.sin(u*tau*4)*power)
      for(let i=0;i<5;i++){
        turn(c,1318,205,.085)
        path(c,'M1312 205 Q1316 144 1361 117 Q1372 145 1329 207 Z',
          linear(c,1314,200,1352,116,['#e2c4f938','#e9c9f824','#c9abe506']))
      }
    },{fly:'振翼'},{duration:1750,link:'hunter'})
    add('crystal-fly','水晶猎虫','角色',1190,79,249,260,(c,u,a,power=1)=>{
      const t=Math.sin(u*tau)*power
      c.translate(t*4,t*12)
      turn(c,1315,201,a==='dip'?.44*(1-Math.cos(u*tau))*power:t*.08)
      path(c,'M1282 194 Q1266 186 1279 157 Q1293 159 1302 192 Z','#938db4',ink,3)
      path(c,'M1276 213 Q1278 187 1295 186 Q1273 176 1304 143 Q1324 193 1312 213 L1301 236 L1276 226 Z',
        linear(c,1281,189,1318,183,['#8b80a3','#2a3352','#1d2543']),ink,4)
      path(c,'M1283 188 Q1301 190 1316 208 L1345 202 Q1357 205 1346 229 L1326 240 L1294 235 L1275 225 Q1288 207 1316 208',null,ink,4)
      path(c,'M1277 216 Q1277 194 1290 194 Q1298 196 1292 210 Z',ink)
      path(c,'M1278 227 L1260 244 L1289 252 L1286 279 L1308 272 L1316 265 L1328 279 L1333 266 L1349 275 L1351 244 L1359 244 L1354 225 L1344 228 L1336 217 L1314 226 L1300 222 Z',
        linear(c,1270,243,1357,237,['#eab7e9','#ecd2fc','#ac7cc9','#ffc9f6']),'#f2d7ff',3)
      for(const s of [
        'M1286 278 L1289 249 L1300 228 L1316 232 L1325 244 L1308 272 Z',
        'M1316 232 L1337 218 L1347 250 L1333 267 Z',
        'M1270 243 L1289 249 L1300 228 L1281 229 Z',
        'M1316 265 L1325 244 L1333 267 L1328 279 Z'
      ]) path(c,s,'#8a61bd73','#f2dbff',2.4)
      glow(c,1306,246,60,49,'#ffe4ff77')
    },{fly:'悬停',dip:'侧身'},{duration:1750,link:'hunter'})
  }
  add('geode','紫晶矿洞','地形',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,465,0,660,1080,['#0a0b35','#402074','#8b51b4','#8d48af','#44136c'])
    c.fillRect(0,0,1920,1080)
    glow(c,879,542,766,800,'#dc84fcb8')
    glow(c,486,682,653,646,'#ea92ff9f')
    glow(c,102,113,790,413,'#01031b79')
    const rnd=rand(912)
    c.filter='blur(8px)'
    for(let i=0;i<32;i++) {
      const x=1258*rnd()+15, y=440+rnd()*478
      vein(c,x,y,x-300+rnd()*514,655,65+rnd()*127,'#421677a1','#ffc2f889',.5)
    }
    for(const [x,y,bx,h,w] of [[839,12,663,830,280],[935,78,805,870,330],[834,236,1180,1088,403],[386,379,35,723,164],[172,435,233,556,166],[550,413,568,882,261],[1015,182,920,771,191],[1155,362,973,793,278]]){
      vein(c,x,y,bx,h,w,'#b873dc69','#ef9cebba',.32)
    }
    for(let i=0;i<19;i++){
      const x=89+rnd()*1042,y=524+rnd()*512
      path(c,`M${x} ${y} l-85 302 l14 -156 l-55 45 Z`,'#33116e64')
    }
    for(let i=0;i<12;i++){
      const x=741+rnd()*498,y=671+rnd()*330
      path(c,`M${x} ${y} l-37 247 l-44 192 l27 -272 Z`,'#6826887d')
    }
    glow(c,1043,797,570,495,'#f0b9ff8a')
    glow(c,745,578,550,565,'#fff7ff85')
    glow(c,627,814,396,398,'#faaffe75')
    glow(c,187,663,314,393,'#fcafff5a')
    glow(c,883,171,305,537,'#e5aaef3d')
  })
  add('mine-shadow','洞穴阴影','地形',0,0,586,906,c=>{
    c.filter='blur(9px)'
    path(c,'M0 0 H372 L417 139 L341 161 L311 305 L291 421 L219 498 L171 427 L148 526 L83 675 L0 778 Z',
      linear(c,88,0,308,626,['#010123','#26155ec9','#27135364','#40228227']))
    const rnd=rand(431)
    for(let i=0;i<15;i++){
      const x=rnd()*363,y=146+rnd()*454
      path(c,`M${x} ${y} l-32 -85 l16 -167 l72 66 l-33 143 Z`,'#10044754')
    }
  })
  for(const [i,[x,y,w,h,a]] of [[573,517,110,933,-.437],[817,306,89,599,-.33],[1134,128,88,486,-.437]].entries()) {
    const size=i===0?[42,0,1089,1080]:i===1?[381,0,919,1030]:[802,0,804,800]
    add('shaft-'+i,'矿井天光 '+(i+1),'特效',...size,c=>{
      c.translate(x,y)
      c.rotate(a)
      c.filter='blur(22px)'
      const band=linear(c,-w,0,w,0,i===0?['#dff7dc1c','#ffffecd9','#f2f7efef','#fafdffbe','#f8fcff16']:['#fef9eb03','#fffbfb66','#e2d9fc54','#daedfb55','#f8fcff05'])
      path(c,`M${-w*.65} ${-h} L${w*.6} ${-h} L${w*1.3} ${h} L${-w*1.3} ${h} Z`,band)
      glow(c,0,0,w*1.2,h*.94,i===0?'#f8fcff8a':'#f8fcff3c')
    })
  }
  add('cliff','矿道右壁','地形',884,0,1036,1080,c=>{
    c.filter='blur(13px)'
    path(c,'M1127 -35 L1154 179 L1123 245 L1164 321 L1152 367 L1191 416 L1153 450 L1225 555 L1253 609 L1223 683 L1278 808 L1219 998 L1157 1100 H1951 V-35 Z',
      linear(c,1177,583,1800,351,['#5433817b','#231752','#0b0827','#030116']))
    const rnd=rand(975)
    for(let i=0;i<68;i++){
      const y=55+rnd()*955,x=1197+y*.13+rnd()*216
      oval(c,x,y,19+rnd()*52,35+rnd()*82,i%3?'#22144f91':'#6c4fad60',null,0,.41)
    }
    c.filter='none'
    path(c,'M1298 0 Q1320 89 1351 168 L1312 285 L1346 320 L1345 437 L1368 476 L1409 566 L1437 700 L1539 859 H1920 V0 Z',
      linear(c,1301,289,1791,201,['#180d3e81','#100a30bd','#06051ded']))
    for(let i=0;i<20;i++){
      const y=rnd()*614,x=1302+y*.15+Math.sin(y*.03)*7
      path(c,`M${x} ${y} l16 -12 l26 35 l-17 17 l-16 -3 Z`,'#40367557','#0c063241',2)
    }
    glow(c,1366,413,463,355,'#493c897f')
  })
  add('mine-timber','矿井枕木','建筑',1450,0,470,683,c=>{
    const rnd=rand(324)
    for(const y of [51,133,237,324,412,480,559]){
      const x=1517+rnd()*28
      path(c,`M${x} ${y} L1920 ${y+6} V${y+34} L${x} ${y+29} Z`,
        linear(c,x,y,x,y+26,['#28153d','#0e0a25','#1b0f34']),'#09041f',3)
      path(c,`M${x+4} ${y+6} l268 6 M${x+18} ${y+17} l47 5`,null,'#5231615e',2)
    }
    path(c,'M1502 -25 Q1577 264 1576 644 L1618 642 Q1612 326 1543 -23 Z',
      linear(c,1533,334,1600,324,['#110727','#462865','#1c0e36','#231233']),ink,4)
    path(c,'M1530 12 Q1594 323 1598 616 M1548 144 Q1572 293 1574 394',null,'#67317677',3)
    path(c,'M1813 -20 L1843 76 L1826 88 L1835 119 L1856 118 L1920 329 V-20 Z M1858 158 L1872 199 L1860 202 L1870 229 H1890 V174 Z','#02010b')
    glow(c,1701,542,316,345,'#552a883f')
  })
  for(const [i,[x,h,w]] of [[1466,115,39],[1535,50,20],[1589,92,34],[1633,13,14]].entries()){
    add('stalactite-'+i,'垂落岩锥 '+(i+1),'地形',x-w,0,2*w,142,c=>{
      c.translate(x,0)
      path(c,`M${-w*.65} -9 L${w*.55} -9 L${w*.33} ${h*.46} L13 ${h} L4 ${h*.54} Z`,
        linear(c,0,0,w,0,['#110732','#23134d','#090626']),ink,4)
    })
  }
  add('lantern','矿道壁灯','道具',1291,193,363,387,(c,u,a,power=1)=>{
    path(c,'M1555 327 Q1472 275 1464 364 Q1466 394 1491 367 Q1508 361 1490 350 Q1480 354 1489 360 M1553 321 L1543 347 Q1499 288 1468 350',null,'#51457b90',3)
    oval(c,1494,392,20,20,'#ad91a68c')
    path(c,'M1477 389 L1484 398 L1504 386 L1489 390 Z','#c5b7d199')
    glow(c,1494,392,159,158,'#82b1e55c')
    glow(c,1494,392,65+9*Math.sin(tau*u)*power,66+9*Math.sin(tau*u)*power,'#fffbe64c')
  },{dim:'忽明忽暗'},{duration:3000})
  insect()
  add('mine-cart','倾倒的矿车','道具',1687,451,233,184,c=>{
    path(c,'M1703 557 Q1745 439 1897 461 L1930 477 L1930 650 Q1826 612 1765 613 Z',linear(c,1701,518,1893,553,['#211145','#140e36','#090524']),'#0c0623',5)
    path(c,'M1705 557 Q1745 451 1867 460 M1718 545 Q1717 501 1765 480 L1731 500 L1701 496 Q1719 471 1764 477',null,'#271951',6)
    glow(c,1824,559,111,129,'#66499146')
  })
  crawler()
  add('ledge','右侧矿台','地形',1508,598,412,482,c=>{
    c.fillStyle='#000106'
    c.fillRect(1545,631,375,449)
    const rnd=rand(482)
    for(let j=0;j<5;j++)for(let i=0;i<13;i++){
      const x=1569+i*31-rnd()*12,y=651+j*19-rnd()*9
      oval(c,x,y,17+rnd()*16,21,
        linear(c,x,y-21,x+3,y+18,[j?'#211952':'#55407a','#110934','#010110','#000004']),ink,4,.5-rnd())
    }
    path(c,'M1568 658 Q1584 755 1815 685 L1920 717 L1920 1080 L1542 1080 L1542 633 Z',
      linear(c,1571,675,1743,793,['#05020d58','#000006','#000']))
    for(let i=0;i<9;i++){
      const x=1559+8*Math.sin(i*1.4),y=675+i*29
      oval(c,x,y,18,26,linear(c,x-16,y,x+12,y,['#432a64','#0c0420','#010008']),ink,3,-.2)
    }
    for(let i=0;i<20;i++){
      const x=1721+rnd()*158,y=741+rnd()*330
      path(c,`M${x} ${y} l-47 -29 l19 42 l-30 -12 l20 29 l-32 1 l22 18 Z`,
        linear(c,x-28,y-30,x+3,y+7,['#5d2374','#240a35','#000005']))
    }
  })
  add('rails','悬空断轨','道具',1300,576,620,166,c=>{
    for(const [x,y,l] of [[1374,670,21],[1405,651,94],[1432,633,88],[1466,614,71],[1504,609,70]]){
      const arch=`M${x} ${y} q${l*.3} 38 ${l} ${l*.32}`
      path(c,arch,null,'#020016',12)
      path(c,arch,null,'#1b1454',6)
    }
    path(c,'M1324 681 C1378 678 1414 615 1486 608 Q1501 603 1578 619 L1926 617 V634 H1534 Q1462 596 1368 685 L1331 694 Z',
      linear(c,1422,613,1427,693,['#1c1857','#050523','#1c1651']),ink,5)
    path(c,'M1407 697 Q1453 706 1523 641 Q1545 622 1595 628 L1924 626 V638 L1555 640 Q1489 698 1434 713 L1409 712 Z',
      linear(c,1481,627,1515,703,['#30204b','#090924','#251642']),ink,4)
    path(c,'M1332 682 C1377 682 1424 610 1483 611 M1413 700 Q1456 706 1529 640 M1545 631 L1919 629',null,'#56427e82',3)
    oval(c,1698,619,16,12,'#171346',ink,3)
    path(c,'M1673 629 Q1688 581 1715 624 M1686 625 Q1693 579 1703 624',null,ink,4)
  })
  const peaks=[
    [75,730,104,78],[20,817,-4,59],[148,825,27,104],[180,864,202,111],[298,906,52,114],[29,978,91,62],[307,920,297,56],[258,1003,170,76],
    [550,805,369,198],[461,944,401,133],[646,934,478,129],[419,1012,316,84],[263,989,220,58],[605,1002,537,81],
    [737,954,827,96],[826,882,844,139],[863,982,818,74],[959,992,1043,110],[1041,972,1029,95],[1072,963,1134,65],[1125,936,1241,132],
    [1210,812,1339,173],[1391,821,1466,131],[1377,897,1309,94],[1387,855,1425,89],[1565,787,1516,172],[1555,926,1552,89],[1602,1009,1746,72],[1741,1015,1773,67],[1802,1047,1803,42]
  ]
  peaks.forEach(([x,y,bx,w],i)=>{
    const pale= x<1190 && x>330, right=x>1280
    const h=1112-y
    const hi=pale?'#fff5ffea':right?'#e0b5c89c':'#ffccd7d1'
    const low=pale?'#e691d38a':right?'#341969d1':'#8e438ccc'
    const x0=Math.min(x,bx)-w*1.1-17
    add('crystal-'+i,'前景晶柱 '+(i+1),'地形',x0,y-5,Math.abs(x-bx)+w*2.2+34,1089-y,c=>{
      c.globalAlpha=.9
      vein(c,x,y,bx,h,w,low,hi,.76)
    })
  })
  add('refraction','晶簇反射','特效',0,610,1650,470,c=>{
    glow(c,573,972,459,326,'#fff3ffb7')
    glow(c,814,1045,286,246,'#fff7ffc2')
    glow(c,301,984,301,243,'#eac6ff86')
    glow(c,1104,980,254,326,'#ffe0f7ac')
    glow(c,1420,976,227,292,'#cd9feb39')
  })
  add('mineral-haze','矿尘与漫反射','特效',0,0,1590,1080,c=>{
    const dust=rand(657)
    glow(c,317,154,385,218,'#596cb121')
    glow(c,649,323,429,269,'#bd57f338')
    glow(c,834,881,285,400,'#fffafc55')
    for(let j=0;j<5700;j++){
      const x=dust()*1420,y=dust()*1080,r=1+3*dust()
      oval(c,x,y,r,r,dust()<.55?'#ffe2fd05':'#6b359805')
    }
  })
  for(const [i,[x,y]] of [[506,226],[458,392],[322,303],[15,116],[620,52],[754,960]].entries()){
    add('glint-'+i,'折射光屑 '+(i+1),'特效',x-48,y-82,96,164,(c,u,a,power=1)=>{
      const s=Math.sin(tau*u)*power
      c.translate(x+6*s,y+19*s)
      c.rotate(.46+s*.19)
      const r=i===0?23:i===1?12:3
      oval(c,0,0,r*.13,r,'#fbd4ffa8')
      glow(c,0,0,r*.7,1.48*r,'#efcbfa78')
    },{wander:'折射漂移'},{duration:2900+i*200})
  }
}

// -scene crystal-peak

// +scene false-knight
// 姿态以用户第 05 张图的挥锤瞬间为零点。盔甲、关节和锤柄共用持握坐标。
scenes['false-knight'] = function(add) {
  const ink='#10112f', dark='#020318', tau=2*Math.PI
  function pivot(c,x,y,a) {
    c.translate(x,y)
    c.rotate(a)
    c.translate(-x,-y)
  }
  function pose(c,u,action,power) {
    const k = Math.sin(tau*u)*power, arc = Math.sin(Math.PI*u)**2*power
    const ready = action==='guard' ? arc*.27 : Math.min(.89,arc*(.58-.29*Math.sin(tau*u)))
    c.translate(-18*ready, 4*k+7*ready)
    pivot(c,714,750,-ready*.07)
    return ready
  }
  const clips={slam:'抡锤', guard:'收锤戒备'}
  const sync={duration:1800,link:'strike'}
  function warrior() {
    add('bracers','假骑士 · 足甲','角色',455,765,430,155,(c,u,a,power=1)=>{
      const heel=5*Math.sin(u*tau)*power
      path(c,'M561 795 L530 828 L495 898 L540 879 L661 851 L653 796 Z M745 825 L762 897 L792 898 L830 873 L870 891 L840 829 Z',
        linear(c,496,790,509,892,['#242855','#626996','#171934']),dark,4)
      c.translate(0,heel)
      path(c,'M493 898 L510 860 Q537 855 552 860 L539 880 Z M763 895 L830 819 L864 872 L823 892 L813 887 L805 899 Z',
        '#565d88',dark)
      path(c,'M497 896 L530 880 L509 882 M811 897 L831 879 L851 880','#242444')
    },{step:'重心转移'},sync)
    add('false-knight','假骑士 · 胸甲与面罩','角色',455,475,550,441,(c,u,action,power=1)=>{
      const r=pose(c,u,action,power)
      const pen=(d,fill,stroke=ink,w=3.7)=>path(c,d,fill,stroke,w)
      const sheen=linear(c,668,561,636,883,['#8285ac','#8e8dad','#d2d2e0','#bfbdd0','#44486f'])
      const shell='M525 702 C538 636 635 538 754 565 C833 575 872 626 906 690 Q921 781 843 835 Q794 898 651 878 Q572 869 542 813 Q514 770 525 702 Z'
      pen(shell,sheen)
      c.save()
      c.clip(new Path2D(shell))
      glow(c,652,763,220,154,'#f9ede07e')
      glow(c,562,679,89,83,'#37457597')
      for (const d of [
        'M519 636 Q570 624 660 647 L789 699 L859 786',
        'M515 716 Q704 728 806 764 L858 804 L827 862',
        'M521 788 Q611 801 793 810 Q822 843 827 885',
        'M544 840 Q621 861 746 858 Q756 860 776 884'
      ]) {
        c.save()
        c.translate(1,-4)
        pen(d,null,'#fff9eeb0',4)
        c.restore()
        pen(d,null,'#26254a',3)
      }
      pen('M539 636 Q688 510 835 601 M526 774 Q526 799 592 856',null,'#fbf3fb9e',10)
      c.restore()
      // 两只角先于面罩转动，背后的甲叶补足被前臂挡住的部分。
      pivot(c,791,701,.12*r)
      pen('M900 673 Q945 616 906 531 Q965 571 955 670 L938 723 Z',linear(c,906,601,954,591,['#e2e3ef','#979fbb','#858cb1']))
      pen('M910 534 Q972 619 936 680',null,'#dcd8e3b8',6)
      pen('M787 614 Q822 535 857 520 Q816 579 828 653 L794 669 Z','#9b9dba')
      pen('M799 591 Q835 528 854 525',null,'#d3d1e2ad',4)
      pen('M796 592 Q836 602 874 636 Q908 620 937 690 Q959 749 915 792 L851 825 L782 736 L757 698 Z',linear(c,769,606,952,794,['#44477c','#a9afca','#4f5480','#8d94bc']))
      pen('M826 610 Q865 618 895 664 M822 637 Q864 633 901 682 M860 820 Q905 728 882 680 L896 659 Q898 678 938 682',null)
      pen('M897 646 Q918 644 929 683 M832 613 Q869 633 882 680',null,'#dedce6bf',5)
      pen('M778 739 Q775 723 799 698 Q850 672 882 700 C910 724 896 776 851 819 Q819 803 794 740 Z',linear(c,789,722,881,787,['#969dbd','#737ca6','#9a9fc1']))
      pen('M850 819 Q892 775 892 716 L933 711 L936 763 Q915 805 850 819 Z','#8790b1')
      pen('M665 657 Q735 595 825 632 Q876 644 889 674 L863 707 Q816 718 744 683 L731 689 Z','#747bae')
      pen('M813 681 Q829 653 858 647 Q878 655 892 677 L881 697 L824 706 Z','#9094b3')
      for(const [x,y,rx,ry,a] of [[846,779,12,21,-.47],[869,762,6,10,-.45],[898,766,3.7,8,.78],[892,786,4.9,18,.73]])
        oval(c,x,y,rx,ry,'#181833',null,0,a)
      glow(c,840,687,48,42,'#daeeffbd')
      oval(c,840,687,8,8,'#d6e9fc')
    },clips,sync)
    add('mace-trail','假骑士 · 挥击风压','特效',274,189,1020,613,(c,u,a,power=1)=>{
      const r=pose(c,u,a,power)
      pivot(c,874,821,-r)
      c.globalAlpha*=1-r
      c.filter='blur(6px)'
      const wind=linear(c,834,361,1162,628,['#909ce79c','#ccd8f3ad','#717aac64'])
      for (const d of ['M739 331 C846 391 972 358 1190 524 Q1234 581 1204 620 C1116 533 1036 485 739 331 Z',
        'M791 425 Q940 469 1107 617 Q1129 649 1089 635 Q954 506 791 425 Z',
        'M773 336 Q1073 461 1170 586 Q1175 621 1138 602 Q1014 479 773 336 Z']) path(c,d,wind)
    },clips,sync)
    add('mace','假骑士 · 长柄战锤','道具',470,288,838,605,(c,u,a,power=1)=>{
      const r=pose(c,u,a,power)
      pivot(c,874,821,-r)
      const edge='#15163b'
      path(c,'M863 812 L1091 643 L1106 658 L878 833 Z',linear(c,929,739,949,765,['#6b72ab','#b8bedb','#4f5385']),edge)
      path(c,'M854 841 Q843 819 896 800 Q916 819 888 841 Q870 853 854 841 Z','#737ba2',edge)
      oval(c,876,821,26,9,'#9299bd',edge,3,-.6)
      path(c,'M1092 651 Q1114 580 1175 533 Q1212 509 1244 581 Q1265 640 1217 673 Q1157 713 1092 666 Z',
        linear(c,1131,572,1202,689,['#6574ac','#474d85','#464974','#7a81aa']),edge,4)
      path(c,'M1096 655 Q1169 638 1198 600 Q1252 579 1247 625 Q1246 679 1182 693 Q1134 697 1096 667 Z','#555e90',edge)
      path(c,'M1082 643 Q1086 671 1106 667',null,edge)
      for(const [x,y] of [[1110,673],[1159,669],[1207,647],[1246,635]]) oval(c,x,y,11,11,'#7b86ae',edge,3)
      c.save()
      c.filter='blur(6px)'
      path(c,'M875 383 Q1086 463 1196 573 Q1210 610 1152 618 Q1101 544 875 383 Z',linear(c,875,383,1182,600,['#717eb100','#8092ca83','#6172ad9e']))
      c.restore()
    },clips,sync)
    add('gauntlet','假骑士 · 肩甲与持锤手','角色',629,491,430,260,(c,u,a,power=1)=>{
      const r=pose(c,u,a,power)
      const ax=874+111*Math.cos(r)-100*Math.sin(r),ay=821-100*Math.cos(r)-111*Math.sin(r)
      const elbowX=851-88*r, elbowY=688+7*r
      c.translate(elbowX,elbowY)
      c.rotate(Math.atan2(ay-elbowY,ax-elbowX)-.24)
      c.scale(Math.hypot(ax-elbowX,ay-elbowY)/138,1)
      c.translate(-851,-688)
      path(c,'M949 708 Q999 683 1024 712 Q1026 743 980 746 L943 725 Z','#8c93b6',ink)
      path(c,'M984 695 Q1038 710 971 740 M1002 700 Q1045 721 986 743',null,ink)
      const arm=linear(c,921,650,917,735,['#969bbc','#797da4','#515887'])
      path(c,'M877 675 L907 654 L978 689 Q1003 716 975 732 L889 737 Q867 728 864 704 Z',arm,ink,3.6)
      path(c,'M895 666 L904 659 L974 690 Q991 709 974 725',null,'#d9d9e5',6)
      path(c,'M848 689 Q892 647 905 701 Q882 737 852 705 Z','#777da0',ink)
      path(c,'M849 693 Q878 657 900 695',null,'#c5cbe2',7)
    },clips,sync)
    add('pauldron','假骑士 · 左肩护甲','角色',597,546,240,200,(c,u,a,power=1)=>{
      const r=pose(c,u,a,power)
      pivot(c,721,646,-.45*r)
      path(c,'M655 646 C660 574 785 550 807 620 Q820 670 774 704 C703 730 648 697 655 646 Z',linear(c,690,579,769,708,['#8186b1','#6d6e99','#858bb2']),ink,4)
      path(c,'M660 652 Q665 592 749 581 M756 582 Q794 584 805 627',null,'#cdcde095',5)
      path(c,'M729 709 C697 673 712 593 745 580',null,ink)
    },clips,sync)
  }

  function spiral(c,x,y,rad,phase,hue='#3c4781') {
    c.save()
    c.translate(x,y)
    c.rotate(phase)
    c.scale(rad/50,rad/50)
    oval(c,0,0,47,47,'#000111')
    for(let i=0;i<18;i++){
      const r=1-i*.037
      c.scale(r,r)
      const g=linear(c,-9,-47,7,-12,[hue,'#18204b','#020520','#020213'])
      path(c,'M-19 -41 Q-12 -58 3 -53 Q15 -48 15 -28 Q14 -14 7 -6 L-1 0 Q-8 -26 -19 -41 Z',g,'#010115',2.6)
      path(c,'M-12 -42 Q-5 -52 3 -50 Q13 -40 11 -34',null,'#a2c1ff31',3)
      c.scale(1/r,1/r)
      c.rotate(.49)
    }
    c.restore()
  }
  function stone(c,x,y,w,h,bright) {
    c.save()
    c.translate(x,y)
    c.scale(w/96,h/28)
    path(c,'M0 25 Q-4 1 8 2 Q30 -1 86 2 Q98 2 96 23 L88 26 Q75 23 58 25 L10 28 Z',
      linear(c,0,2,0,26,[bright,'#19265a','#0f1342','#000115','#04061b']),dark,2.3)
    path(c,'M5 13 Q4 4 13 5 L85 5 L91 8 L56 6 L14 8 Z','#a4ceff5c')
    c.restore()
  }
  // 漫射光靠近破损地面。结构独立于背光，移开前景仍可见连续石墙。
  add('vault','遗忘十字路 · 洞厅','地形',0,0,1920,1080,c=>{
    c.fillStyle='#000005'
    c.fillRect(0,0,1920,1080)
    const fog=c.createRadialGradient(1231,852,12,1204,711,806)
    ;['#84a2d4','#455c9f','#101b56','#070a24','#010105','#000000'].forEach((s,i)=>fog.addColorStop(i/5,s))
    c.fillStyle=fog
    c.fillRect(0,0,1920,1080)
    glow(c,1517,829,490,477,'#4050a580')
    glow(c,659,657,412,370,'#13205b82')
    glow(c,388,784,378,317,'#24376dae')
    glow(c,143,898,232,242,'#1c3179')
    const rnd=rand(555)
    c.globalAlpha=.39
    for(let i=0;i<80;i++){
      const x=593+rnd()*947, y=272+rnd()*596, w=6+rnd()*11
      oval(c,x,y,w*.88,w*2.1,'#01031b49','#03031d',3)
      for(let n=-2;n<4;n++)
        oval(c,x,y+n*w*.86,w*(1-.035*n*n),w*.56,null,'#070724',3)
    }
    for(let i=0;i<12;i++){
      const x=478+116*i
      path(c,`M${x} 113 L${x+4} 913 L${x+25} 913 L${x+12} 113 Z`,'#01021770')
    }
  })
  for(const [i,x] of [559,905,1272].entries()){
    add('vault-arch-'+i,'尖拱石龛 '+(i+1),'建筑',x-124,343,242,575,c=>{
      c.translate(x,376)
      c.globalAlpha=[.66,.76,.65][i]
      path(c,'M-98 520 L-92 212 Q-94 78 -4 -4 Q91 65 97 228 L105 535',
        linear(c,-99,114,85,141,['#020422','#28376a20','#415eac4a','#03061d']),dark,11)
      path(c,'M-84 177 Q-70 72 -4 17 Q72 77 89 174 M8 5 Q88 71 101 197',null,i===2?'#6588d9':'#0f173c',3)
      for(let j=0;j<3;j++){
        c.translate(0,74)
        path(c,'M-84 55 L-2 0 L83 55 M-17 12 L-2 25 L12 12',null,'#010325',5)
        path(c,'M-84 53 L-2 -2 L83 53 M-13 12 L-2 21',null,i===2?'#b5d2ff':'#1f2e6a',2)
      }
    })
  }
  add('vault-mist','蓝色反光','特效',228,235,1625,684,c=>{
    for(const [x,y,w,h,col] of [[1418,818,338,481,'#739ae8b5'],[1075,849,417,420,'#4970bb96'],[1282,572,227,352,'#697fd583'],[545,638,220,271,'#20387593']])
      glow(c,x,y,w,h,col)
    const rnd=rand(212)
    for(let i=0;i<61;i++)glow(c,416+1268*rnd(),362+527*rnd(),150,170,'#465ec216')
  })
  for(const [i,[x,y,a,s]] of [[1069,740,.1,31],[1036,785,.19,16],[1364,456,.21,16],[1593,665,-.24,31],[999,390,-.07,17],[1295,847,-.19,31],[1548,772,-.15,16]].entries()){
    add('cocoon-'+i,'岩壁虫茧 '+(i+1),'道具',x-55,y-72,110,145,c=>{
      c.translate(x,y)
      c.rotate(a)
      c.scale(s/30,s/30)
      c.globalAlpha=.36
      oval(c,0,0,29,41,linear(c,-31,0,31,0,['#101942','#5378bd','#0a1242','#020828']),'#0b0c38',4)
      path(c,'M-24 -2 Q-35 -29 -7 -39 Q-24 -35 -24 -2 M-29 2 Q-21 -16 29 -7 M-28 17 Q-19 6 23 10',null,'#81a7e1',5)
    })
  }
  for(const i of [0,1]){
    add('gate-'+i,i?'右侧石柱':'暗处洞壁','建筑',i?1740:0,0,i?180:121,908,c=>{
      const rnd=rand(733)
      c.translate(i?1810:38,0)
      if(!i)c.scale(-1,1)
      c.fillStyle=i?'#000109':'#00000693'
      c.fillRect(-28,0,150,903)
      if(i){
        for(let j=0;j<24;j++) stone(c,-49+rnd()*9,j*27,67+rnd()*45,29, j%2?'#18204a':'#293267')
        path(c,'M-47 653 Q20 703 43 623 Q61 583 121 575 M-47 650 Q19 692 40 617 Q69 554 121 566',null,'#101946',16)
        path(c,'M-47 647 Q23 706 42 623 Q63 578 122 573',null,'#475698',3)
        for(let j=0;j<8;j++)oval(c,j*11-41,651+5*Math.sin(j*.6),7,17,linear(c,-28,636,2,686,['#303e85','#020319','#7c8edc']),dark,3,-.4)
        for(let j=0;j<3;j++)stone(c,-29-j*6,839+18*j,61+j*30,27,'#232b67')
        for(let j=0;j<5;j++){
          const x=-41+j*8
          path(c,`M${x} 667 l-1 196 l4 28 l3 -25 l-1 -201 Z`,linear(c,x,651,x,895,['#020315','#10113c','#a9b6e7']),ink,1.5)
          for(let n=0;n<11;n++)oval(c,x+3,684+n*18,3,10,null,'#020317',1.7)
        }
      }
      for(let j=0;j<10;j++)spiral(c,i?77+rnd()*60:13+rnd()*47,26+j*88,rnd()*59+42,rnd()*tau,i?'#212b69':'#0f153d')
      if(!i){c.fillStyle=linear(c,-82,0,54,0,['#00000000','#00000085','#000000aa']);c.fillRect(-82,0,136,880)}
    })
  }
  add('rubble','坍塌碎石堆','地形',0,730,1766,179,c=>{
    const rnd=rand(3322)
    for(let i=0;i<68;i++){
      const x=rnd()*1745,y=880+21*rnd(),r=9+19*rnd()
      c.globalAlpha=.45
      oval(c,x,y,r,r*1.1,linear(c,x-r,y,x+r,y+8,['#0b124a','#9bb3e7','#536595','#222757']),'#0b1144',2,-.38)
    }
    c.globalAlpha=.96
    for(const [x,y] of [[250,856],[371,831],[418,854]]) {
      for(let j=0;j<4;j++)oval(c,x+j*2,y+j*29,36+5*j,54,linear(c,x-38,y,x+30,y,['#293b70','#040922','#010215','#0c1543']),'#192659',2)
      path(c,`M${x-39} ${y-19} q28 -24 69 -8 M${x-51} ${y+18} q14 -20 98 -14`,null,'#4d5b90',4)
    }
  })
  function smoke(c,x,y,size,rnd,color) {
    glow(c,x,y,size*1.25,size*1.3,color)
    for(let j=0;j<28;j++){
      const a=rnd()*tau,d=rnd()*size*.96,r=5+rnd()*size*.44
      c.globalAlpha=.22+rnd()*.31
      glow(c,x+Math.cos(a)*d,y+Math.sin(a)*d,r,r,color)
    }
    c.globalAlpha=1
  }
  for(const [i,[x,y,angle]] of [[390,443,.29],[675,206,-.3],[921,12,.04],[1267,99,-.34]].entries()){
    add('meteor-'+i,'橙光落石 '+(i+1),'特效',x-145,Math.max(0,y-558),290,Math.min(y+196,754),(c,u,a,power=1)=>{
      const rnd=rand(i+779)
      const shift=Math.sin(tau*u)*power*52
      for(let j=1;j<=13;j++){
        const py=y-41*j+shift*.59
        if(py>-61)smoke(c,x+19*(Math.sin(j*2.1)*(1-power)+Math.sin(j*2.1+u*tau)*power),py,24+rnd()*23,rnd,'#345ab976')
      }
      c.translate(x+10*Math.sin(tau*u)*power,y+shift)
      c.rotate(angle+.4*Math.sin(u*tau)*power)
      c.scale(i===0?.87:1,1)
      const core=linear(c,0,-45,0,39,['#555990','#02041e','#0b0417','#070314','#625789'])
      oval(c,0,0,53,37,core,'#222759',4)
      for(let j=-1;j<2;j++) oval(c,j*27,0,24,36,null,'#6971a3c4',3.3)
      for(const [x1,y1,r] of [[-47,0,12],[-30,27,10],[10,28,18],[45,-4,15],[5,-37,9],[-20,-33,7]]){
        glow(c,x1,y1,r*2.5,r*2.5,'#ff8b5895')
        oval(c,x1,y1,r,r*.83,'#f5b397d8')
        oval(c,x1,y1,r*.48,r*.44,'#e38f7f96')
      }
      glow(c,0,0,79,77,'#fcb5aa20')
    },{fall:'坠落与升烟'},{duration:2100+i*210})
  }
  add('smoke','地面尘雾','特效',0,389,709,601,(c,u,a,power=1)=>{
    const rnd=rand(3153)
    for(let i=0;i<17;i++){
      const x=335+rnd()*176+27*(Math.cos(i)*(1-power)+Math.cos(u*tau+i)*power)
      smoke(c,x,548+i*18+18*(Math.sin(i*.3)*(1-power)+Math.sin(u*tau+i*.3)*power),60,rnd,'#344c9489')
    }
    for(let i=0;i<10;i++)glow(c,i*38,869+15*(Math.sin(i*.3)*(1-power)+Math.sin(u*tau+i*.3)*power),130,42,'#5277c38c')
  },{puff:'烟尘翻卷'},{duration:4300})
  add('fallen','倒下的卫兵','角色',1010,782,202,124,c=>{
    path(c,'M1062 863 Q1062 815 1112 818 L1145 828 Q1176 819 1196 841 Q1155 829 1145 863 Q1130 891 1107 889 Z','#bbc1d9',dark,3.5)
    for(const [x,y] of [[1140,856],[1127,831],[1082,813]])oval(c,x,y,9,6,dark,null,0,-.75)
    oval(c,1073,862,49,52,'#4e5895',dark,4,-.54)
    oval(c,1053,869,25,42,'#68719d',dark,3,-.38)
    oval(c,1041,842,10,5,dark,null,0,-.7)
    oval(c,1059,867,11,6,dark,null,0,-.57)
    path(c,'M1091 901 Q1139 841 1071 811 M1110 855 L1128 857',null,dark,4)
  })
  add('left-fallen','烟尘下的甲壳','角色',0,783,182,118,c=>{
    c.globalAlpha=.64
    oval(c,74,854,94,34,linear(c,92,825,100,880,['#03091e','#425587','#5476b2']),'#081032',3,.22)
    for (let j=0; j<5; j++){
      c.save()
      c.translate(j*22-10,849+j*2)
      path(c,'M-4 12 Q8 -48 34 -43 M11 -4 Q20 -33 40 -41',null,'#01061e',4)
      c.restore()
    }
    glow(c,74,869,133,61,'#5a76bbdd')
  })
  add('fallen-geo','遗落的吉欧','道具',908,839,80,58,(c,u,a,power=1)=>{
    oval(c,955,867,20,21,'#02071e')
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4
      const x=955+Math.sin(a)*12,y=867+Math.cos(a)*13
      oval(c,x,y,6,7,linear(c,x,y-6,x,y+6,['#7085c9','#29356c','#070d2f']),ink,1.5,-a)
    }
    glow(c,951+8*Math.sin(u*tau)*power,858,16,14,'#86b4ffd1')
  },{shine:'反光'})
  warrior()
  add('floor','断裂石板平台','地形',0,888,1920,192,c=>{
    const rnd=rand(133)
    c.fillStyle='#000005'
    c.fillRect(0,903,1920,177)
    for(let x=-55;x<1920;x+=83+9*rnd())stone(c,x,910+rnd()*2,92,29,'#223365')
    for(let x=-55;x<1920;x+=95+rnd()*4)stone(c,x,893+rnd()*3,99,26,x>600?'#5565ad':'#131835')
    for(let j=0;j<97;j++) spiral(c,12+rnd()*1900,954+rnd()*136,10+rnd()*42,rnd()*tau,'#151d49')
    for(let j=0;j<49;j++){
      const x=8+rnd()*1909, y=942+rnd()*55
      oval(c,x,y,16,11,linear(c,x-4,y-11,x+4,y+6,['#283370','#101740','#000006']),dark,2,rnd()*tau)
    }
  })
  for(const [i,[x,y,r]] of [[58,981,44],[231,967,67],[350,975,44],[551,996,36],[804,993,64],[924,985,63],[1035,983,52],[1164,976,46],[1288,976,60],[1412,961,65],[1550,979,42],[1798,958,67]].entries()){
    add('shell-'+i,'岩层化石 '+(i+1),'地形',x-r-16,y-r-16,r*2+32,r*2+32,c=>{
      spiral(c,x,y,r,i*2.3,i<5?'#1d2854':'#6171bf')
      const shade=linear(c,x,y-r,x,y+r,['#00000004','#00000a63','#000000fc'])
      oval(c,x,y,r+4,r+5,shade)
    })
  }
  add('foreground-shade','化石 · 底部投影','光影',0,919,1920,161,c=>{
    c.fillStyle=linear(c,0,919,0,1080,['#00000000','#000000ba'])
    c.fillRect(0,919,1920,161)
  })
  add('shockwave','冲击波 · 蓝雾','特效',0,478,1910,486,c=>{
    const rnd=rand(290)
    for(const [x,y] of [[289,806],[374,575],[1089,826],[1595,847],[1684,777],[1790,826],[1723,722],[1614,784],[131,875]]) {
      smoke(c,x,y,48,rnd,'#3f5aad69')
    }
    for(const [x,y] of [[489,773],[462,791],[397,812],[14,824],[93,784]]){
      path(c,`M${x} ${y} q12 -13 44 -21 Z`,linear(c,x,y,x+44,y-21,['#e7edff03','#e4deff91','#dae5ff00']))
    }
  })
  add('spores','洞厅微光','特效',0,0,1920,942,(c,u,a,power=1)=>{
    for(const [j,[x,y,r]] of [[27,226,6],[123,84,3],[334,276,4],[358,283,3],[605,454,6],[832,357,7],[926,286,4],[1293,303,4],[1388,338,9],[1514,626,7],[1731,697,9],[1581,819,10],[1464,730,3],[114,261,3],[532,28,4],[1848,781,4]].entries()){
      c.save()
      c.translate(x+9*Math.sin(u*tau)*power,y+11*Math.sin(u*tau*2)*power*Math.cos(j))
      glow(c,0,0,r*3.1,r*3.1,'#d2ddfd6b')
      glow(c,0,0,r*1.35,r*1.35,'#f2f6ffcd')
      c.restore()
    }
  },{float:'浮沉'},{duration:4500})
  for(const [i,[x,y,w,h]] of [[190,418,191,367],[532,121,466,482],[728,318,542,470]].entries()){
    add('shards-'+i,'碎裂岩屑 '+(i+1),'特效',x-159,Math.max(0,y-289),w+244,h+(i===1?230:499),(c,u,a,power=1)=>{
      const rnd=rand(321+i)
      const coords=[
        [[182,457],[273,361],[132,593],[261,586],[224,614],[178,713],[256,814],[305,578],[210,770],[170,644],[349,766],[238,660],[154,522],[287,484],[218,362],[312,291],[316,569],[215,791],[167,723],[340,792],[118,441],[236,498],[211,584],[195,747],[295,233]],
        [[647,596],[753,588],[634,377],[611,420],[656,403],[512,350],[679,230],[716,171],[799,126],[768,360],[792,292],[945,269],[655,554],[642,375],[653,406],[645,428],[679,241],[902,394]],
        [[732,405],[812,444],[873,401],[785,500],[739,437],[1012,848],[1122,746],[1223,465],[873,376],[766,403],[816,462],[844,469],[834,443],[727,403],[876,391]]
      ][i]
      for(const [sx,sy] of coords){
        const s=8+rnd()*14, t=Math.sin(u*tau)*power
        c.save()
        c.translate(sx+t*(rnd()-.5)*56,sy+t*35)
        c.rotate(rnd()*tau+.7*t)
        c.scale(s,i===1?s*.47:s)
        path(c,'M-1 -.6 L-.17 -1 Q.4 -.9 .8 -.26 L1 .22 L.52 .87 L-.83 .42 Z',linear(c,0,-1,0,1,['#01021a','#1d264d','#00010b']),'#01020f',.17)
        path(c,'M-.8 -.6 L-.24 -.92 L.27 -.69',null,'#4e5792',.08)
        c.restore()
      }
    },{crack:'飞溅'},sync)
  }
  for(const [j,[x,y,w,h,particles]] of [
    [108,362,294,440,[[186,434,10],[295,445,11],[250,548,12],[263,590,9],[296,742,8],[232,657,6],[164,573,6]]],
    [555,123,425,500,[[763,206,8],[773,224,7],[901,223,12],[847,289,7],[777,333,11],[764,316,7],[760,365,10],[649,433,6],[672,432,4],[621,521,5],[638,482,4],[643,500,4]]],
    [889,487,166,255,[[991,653,5],[975,570,5],[963,555,2]]]
  ].entries())add('sparks-'+j,'橙色火星 '+(j+1),'特效',x-19,y-50,w+38,h+100,(c,u,a,power=1)=>{
    for(const [sx,sy,r] of particles){
      c.save()
      c.translate(sx+16*Math.sin(tau*u)*power,sy-32*Math.sin(tau*u)*power*Math.sin(sx))
      c.rotate(Math.sin(sy)*.45+(sx<700&&sx>530?1:0)+.32*Math.sin(tau*u)*power)
      glow(c,0,0,r*3,r*3,'#ff55002f')
      oval(c,0,0,r,r+4,j?'#ff963f':'#d57731')
      c.restore()
    }
  },{flare:'余烬上扬'},sync)
}

// -scene false-knight

// +scene white-palace
scenes['white-palace'] = function(add) {
  const ink='#191931', edge='#30365a', pearl='#fcfcff', tau=2*Math.PI
  const grad=(c,x,y,X,Y,...stops)=>linear(c,x,y,X,Y,stops)
  function mirror(c,draw) {
    for (const sign of [1,-1]) {c.save(); c.scale(sign,1); draw(sign); c.restore()}
  }
  function moth(c,u,act,power=1) {
    const wave=power*Math.sin(tau*u), lift=1-Math.cos(tau*u)
    c.translate(0,act==='dip'?30*power*lift:10*wave)
    c.rotate(.06*wave)
    glow(c,0,0,90,86,'#ffffff9f')
    oval(c,0,2,48,46,grad(c,0,-44,0,37,pearl,'#8c97ae','#434c68'),edge,4)
    oval(c,0,2,44,43,null,pearl,4)
    path(c,'M-2 -43 Q-6 -21 -3 -7',null,edge,4)
    path(c,'M-33 24 Q-28 3 -4 -8 Q27 5 27 25 Q15 47 -2 46 Q-22 45 -33 24',grad(c,-26,31,22,0,pearl,'#b7bfd3','#67718a'),edge,4)
    path(c,'M-5 -5 Q-24 7 -30 26 Q-21 42 -1 43 Q16 39 25 26 Q21 7 -5 -5',null,pearl,3)
    path(c,'M-5 -4 L-4 35 L-28 21 Q-19 0 -5 -4','#fff')
    c.save()
    c.translate(-2,28); c.scale(1,1-.86*Math.min(power,1)*Math.pow(lift/2,13))
    mirror(c,()=>{
      oval(c,12,0,13,6,pearl,edge,3,-.56)
      path(c,'M0 9 Q12 12 20 0 L3 4Z',edge,edge,2)
    })
    c.restore()
    c.translate(-2,-41)
    mirror(c,()=>{
      c.rotate(-.37*power*Math.sin(4*tau*u))
      path(c,'M1 2 C18 -1 37 -21 49 -16 C44 -3 14 4 1 2',pearl,edge,3)
      path(c,'M0 5 Q15 -19 43 -24 Q30 1 0 5',pearl,edge,3.5)
      path(c,'M7 1 Q27 -6 39 -20',null,'#d1dbec',3)
    })
  }
  function sentinel(c,u,act,power=1) {
    const wave=power*Math.sin(tau*u), reach=act==='thrust'?power*Math.pow(Math.sin(Math.PI*u),6):0
    const armor=grad(c,625,723,734,848,'#fffefd','#c1c0c7','#878593')
    const p=(d,f,s=ink,w=4)=>path(c,d,f,s,w)
    c.lineJoin='round'; c.lineCap='round'
    p('M694 845 Q681 879 674 898 Q647 912 625 970 Q656 918 677 909 Q711 868 705 837 Z',armor)
    p('M715 840 L724 906 Q699 941 713 974 Q713 937 733 904 L737 861 Z',armor)
    c.translate(699,858)
    c.rotate(.019*wave+.12*reach); c.translate(-699,-858+2*wave)
    p('M687 820 Q630 869 627 893 Q664 880 693 856 L725 909 L721 865 L753 920 L727 811 Z',armor)
    p('M655 758 Q661 816 709 847 Q783 778 758 697 Q747 728 717 726 Z',armor)
    p('M690 813 C716 799 746 798 746 803 M752 715 Q749 741 742 754',null)
    p('M671 784 L686 710 L752 698 L761 710 L732 778Z',ink)
    c.save()
    c.translate(712,746); c.rotate(.025*wave); c.translate(-712,-746)
    p('M680 711 C703 737 720 630 745 579 L729 670 L765 580 L744 675 L780 594 L748 738 Q742 754 722 736 Q687 714 680 758Z',grad(c,717,582,718,744,'#fff','#fbfaf9','#d2d1d7'))
    p('M709 729 Q717 742 730 743 Q721 733 709 729','#ffc2a7',null)
    c.restore()
    p('M653 772 Q685 755 746 755 Q753 768 750 789 L672 797 Z',armor)
    p('M606 765 Q639 709 680 684 Q696 725 691 778 Q641 787 606 765Z',grad(c,673,696,641,773,pearl,'#a6a4ad'))
    p('M638 720 L655 716 Q670 744 669 779 M611 767 Q650 788 693 780',null)
    p('M746 785 L776 764 L793 785 L767 801 Z',armor)
    c.save()
    c.translate(609,801)
    c.rotate(-.025*wave-.07*reach); c.translate(-609+reach*29,-801)
    p('M582 800 C647 806 758 792 770 773 Q781 723 835 729 C893 727 972 757 941 782 Q938 763 923 766 Q899 737 883 748 Q874 736 834 738 L827 738 L833 745 Q777 747 804 762 L809 769 L793 766 Q777 797 684 804 Q625 808 582 800 Z',grad(c,734,748,747,803,'#7c8198','#3c405a'))
    p('M604 794 Q584 782 597 771 Q606 763 616 775 L640 787 Q669 789 656 809 L651 812 Q654 797 642 800 L625 794 Q628 804 616 811 Q618 797 604 794',armor)
    p('M612 791 Q610 781 620 777 M623 793 Q625 784 630 785 M636 794 Q639 782 645 789',null)
    p('M751 796 C751 819 788 813 800 790 Q806 781 793 778 Q784 778 785 788 Q773 778 772 790 Q767 782 759 797 Z',armor)
    p('M772 789 Q781 800 770 803 M783 784 Q793 797 781 802',null)
    c.restore()
  }

  add('mist','白色晨光','远景',0,0,1920,1080,c=>{
    c.fillStyle=grad(c,0,0,0,1080,'#273154','#bacde6','#646e91')
    c.fillRect(0,0,1920,1080)
    glow(c,970,516,1010,760,'#ddfcff')
    const r=rand(971)
    for(let i=0;i<96;i++) glow(c,230+r()*1480,220+r()*740,85+r()*230,100+r()*144,'#f3ffff1c')
    for(let i=0;i<42;i++) glow(c,570+r()*877,215+r()*482,140,148,'#f6ffff69')
    for(let i=0;i<41;i++) glow(c,230+r()*1490,238+r()*636,33,38,'#ffffffbc')
    const noise=document.createElement('canvas')
    noise.width=noise.height=177
    const ctx=noise.getContext('2d'), grain=ctx.createImageData(177,177)
    for(let i=0;i<grain.data.length;i+=4) {
      const tone=r()>.5?255:10
      grain.data.set([tone,tone,tone,r()*13],i)
    }
    ctx.putImageData(grain,0,0)
    for(const scale of [1,2,7]) {
      c.save(); c.scale(scale,scale)
      c.fillStyle=c.createPattern(noise,'repeat')
      c.fillRect(0,0,1920/scale,1080/scale)
      c.restore()
    }
  })
  function leaves(c,s,x,y,w,h,count,radius,f,b,scale=1){
    const r=rand(s)
    for(let i=0;i<count;i++) {
      let t=r()*tau, k=Math.sqrt(r()), cx=x+Math.cos(t)*k*w, cy=y+Math.sin(t)*h*k
      let angle=.9*Math.cos(t)+r()-.5, size=radius*(.24+r()*.76)
      c.save(); c.translate(cx,cy);c.rotate(angle)
      oval(c,0,0,size*.52*scale,size,i%3?f:b,b,1.8)
      if(i%3===0)oval(c,-size*.16,0,size*.22,size*.71,f)
      if(i%4===0)path(c,'M0 '+size+' Q-5 0 3 -6',null,b,1.5)
      c.restore()
    }
  }
  ;[[184,967,140],[928,915,260],[1090,965,213],[1500,970,165],[1725,1010,130]].forEach(([x,y,r],i)=>{
    add('shrub-'+i,'远庭银叶 '+(i+1),'植被',x-r-56,y-r-60,2*r+112,r*2+122,c=>{
      c.globalAlpha=.82
      oval(c,x,y,r*.93,r*.91,'#4b5476')
      leaves(c,97+i,x,y,r,r,215,r*.109,'#94a8c5','#515d81')
      leaves(c,924+i,x,y-42,r*.91,r*.55,166,r*.098,'#c0d2e4','#7285a7')
    })
  })
  const darkMetal=['#12152c','#505a7b','#252948','#8999ba','#454b6b','#121327']
  ;[307,716,1187,1618].forEach((x,i)=>{
    add('shaft-'+i,'窗框立柱 '+(i+1),'建筑',x-106,0,212,998,c=>{
      c.translate(x,0)
      c.fillStyle=grad(c,-22,0,22,0,...darkMetal)
      c.fillRect(-22,0,44,971)
      for(let sign of [-1,1]){
        c.save();c.scale(sign,1)
        path(c,'M0 991 Q32 943 31 844 Q43 858 72 968 L90 980 M0 108 Q61 214 92 206 Q78 262 0 313',grad(c,0,0,76,0,...darkMetal),ink)
        for(let j=0;j<7;j++){
          oval(c,14+j*9,289-10*j,33,9,'#6c7797',ink,3,-.4)
          oval(c,10+4*j,855+12*j,26,8,'#525d7e',ink,2,-1.1)
        }
        c.restore()
      }
    })
  })
  ;[562,964,1348].forEach((x,i)=>{
    add('vault-'+i,'穹顶拱券 '+(i+1),'建筑',x-207,0,414,928,c=>{
      c.translate(x,0)
      const metal=grad(c,0,74,0,780,'#1b203e','#31375d','#535f86','#778caf')
      path(c,'M-15 854 L-18 539 L-44 317 L-104 169 L-179 90 Q0 10 175 80 Q80 140 48 310 L14 539 L16 879',metal,edge,3)
      for(let j=0;j<11;j++) {
        let k=1-j*.065
        oval(c,0,117+j*17,k*52,k*20,'#808aad','#1f2440',4)
        oval(c,0,124+j*17,k*51,k*19,metal,ink,3)
      }
      mirror(c,()=>{
        for(let j=0;j<4;j++) {
          c.save();c.translate(j*14,-j*3)
          path(c,'M-2 314 Q12 73 154 75 Q49 107 18 306 L9 344 Z',grad(c,4,109,72,166,...darkMetal),ink,3)
          path(c,'M3 310 Q26 102 155 76 Q55 93 12 320',null,'#a5b1cd',2)
          c.restore()
        }
        path(c,'M12 288 Q16 330 62 300 L47 328 Q37 345 22 458 L17 600 L14 817 L2 874 L-1 452 Z',metal,edge,3)
        for(let j=0;j<10;j++) {
          let h=11+j*1.9
          oval(c,18+22*Math.sin(j*.35),309+13*j,h*.4,h,'#7683a6',edge,3,-.56+j*.09)
        }
        for(let j=0;j<5;j++) oval(c,13,448+j*15,18,9,'#97a8c1',edge,3,.62)
        path(c,'M5 729 L8 527 Q19 488 37 510 Q15 547 12 742',metal,edge)
      })
    })
  })
  ;[562,1301].forEach((x,i)=>{
    add('urn-'+i,'露台花座 '+(i+1),'建筑',x-126,569,252,410,c=>{
      c.translate(x,0)
      path(c,'M-78 953 L-53 876 L-36 692 L46 666 L69 867 L96 957',grad(c,-79,0,85,0,...darkMetal),ink)
      for(let j=-4;j<=4;j++) path(c,'M'+j*10+' 725 L'+j*16+' 887',null,'#8b98bd85',5)
      for(let j=0;j<5;j++)oval(c,0,892+j*13,68+j*5,13,'#475375','#282c4f')
      leaves(c,61+i,8,672,81,59,94,26,'#8c9db6','#2c3254')
    })
  })
  ;[344,390,474,894,923,962,1054,1111,1653].forEach((x,i)=>{
    add('stem-'+i,'白枝 '+(i+1),'植被',x-95,685,201,295,(c,u,a,power=1)=>{
      c.translate(x,965);c.scale(i%2?-1:1,.6+.16*(i%3));c.rotate(.06*power*Math.sin(tau*u))
      path(c,'M-15 0 C1 -80 -34 -189 -19 -236 Q-14 -190 -2 -167 Q41 -213 33 -277 Q56 -202 3 -153 L2 -84 Q40 -143 59 -124 Q8 -102 6 -66 L2 -9 Z','#c1cada','#5b6484',4)
    },{bend:'随风拂动'},{duration:4700+i*140})
  })
  add('bloom','庭心柔光','特效',284,-22,1360,1150,c=>{
    glow(c,973,544,667,555,'#edffff9d')
    glow(c,937,824,419,289,'#d5eeff99')
    glow(c,1012,811,375,260,'#fdffff6b')
    glow(c,1190,374,393,365,'#f9ffff66')
  })
  ;[[302,346,224,14],[309,685,118,17],[1371,270,152,24],[1511,311,166,29],[1663,341,96,26]].forEach(([x,y,h,size],i)=>{
    add('leaf-'+i,'垂叶 '+(i+1),'植被',x-h-52,y-h-56,h*2+104,h*2+112,c=>{
      leaves(c,831+i,x,y,i<2?17:h*.77,h,i<2?49:182,size,'#8c94b3','#222946')
    })
  })
  ;[62,1860].forEach((x,i)=>{
    add('pillar-'+i,'边廊 '+(i+1),'建筑',x-(i?341:117),-4,458,984,c=>{
      c.translate(x,0); c.scale(i?-1:1,1)
      path(c,'M-88 0 L324 0 L316 213 Q281 268 231 271 Q73 297 71 540 L68 977 H-111 Z',grad(c,-72,0,97,0,'#090916','#050616','#30344d','#0c0d24','#4b557a'),ink)
      for(let j=0;j<7;j++){
        oval(c,-10,622+19*j,94,26,'#141831','#01020c',6)
        oval(c,-9,613+19*j,90,23,'#313757','#0d0d22',4)
      }
      for(let j=0;j<7;j++) {
        path(c,'M-56 '+(280+j*17)+' Q57 '+(465+j*18)+' 193 '+(225+j*12),null,'#696d91',4)
        path(c,'M0 '+(550+j*20)+' L75 '+(450+j*29)+' L75 '+(488+j*29)+' L19 '+(567+j*18),null,'#040611',5)
      }
      path(c,'M-80 258 Q42 468 226 270 Q-14 465 -60 282',ink,edge,4)
    })
  })
  add('canopy','顶棚剪影','植被',0,0,1920,542,c=>{
    const d='M0 503 Q115 508 173 350 Q219 259 293 268 Q381 35 530 102 Q619 123 666 257 Q763 257 808 139 Q850 77 977 41 Q1043 71 1099 211 Q1216 289 1439 151 Q1567 28 1648 199 Q1696 268 1786 300 Q1896 415 1920 381 V0 H0 Z'
    path(c,d,'#000002','#060616',4)
    const r=rand(982)
    for(const [x,y] of [[64,350],[131,346],[264,207],[396,96],[665,205],[1063,138],[1180,198],[1373,157],[1499,92],[1708,201],[1865,320]]) {
      for(let j=0;j<66;j++) oval(c,x+r()*132-81,y+r()*110-47,r()*14+3,6+r()*24,'#010107',null,0,r()*3)
    }
  })
  ;[[430,749],[646,686],[702,714],[1065,728],[1163,810],[1507,833],[1602,583]].forEach(([x,h],i)=>{
    add('vine-'+i,'垂藤 '+(i+1),'植被',x-113,0,226,h+40,(c,u,a,power=1)=>{
      const r=rand(6770+i)
      const bend=power*Math.sin(tau*u)*26
      const cx=t=>x+bend*t*(2*t-1)
      path(c,'M'+x+' 0 Q'+(x-bend*.5)+' '+h/2+' '+(x+bend)+' '+h+' Q'+(x+5-bend*.5)+' '+h/2+' '+(x+11)+' 0','#040510')
      for(let j=0;j<45;j++) {
        const y=(.13+r()*.8)*h, a=r()*1.7-.9, sx=r()*.6+.46
        const dx=r()*43-21
        c.beginPath(); c.moveTo(cx(y/h),y-19); c.lineTo(cx(y/h)+dx,y)
        c.strokeStyle='#070817'; c.lineWidth=4; c.stroke()
        oval(c,cx(y/h)+dx,y,sx*13,sx*28,grad(c,x-29,y,x+23,y,'#15172b','#04050e','#0d0e1b'),null,0,a)
      }
    },{drift:'轻摆'},{duration:5300+i*270})
  })
  add('terrace','石质露台','地形',0,950,1920,130,c=>{
    const r=rand(9043)
    c.fillStyle='#000';c.fillRect(0,962,1920,130)
    for(let j=0;j<4;j++)for(let x=-110;x<1930;){
      const w=61+r()*87, y=[958,965,979,994][j], h=[9,17,22,48][j]
      c.fillStyle=grad(c,x,y,x,y+h,'#e7eef7','#394058','#000')
      c.strokeStyle='#070819';c.lineWidth=3
      c.beginPath();c.roundRect(x,y,w,h,[11,5,3,3]);c.fill();c.stroke()
      x+=w
    }
  })
  add('guard','王宫守卫','角色',493,493,651,599,sentinel,{guard:'持戟戒备',thrust:'前刺回收'},{duration:2350})
  ;[[1295,506],[1409,687]].forEach(([x,y],i)=>{
    add('wing-'+(i+1),'飞翼哨兵 '+(i+1),'角色',x-116,y-122,232,345,(c,u,a,power=1)=>{
      c.translate(x,y); c.rotate(i ? .12 : -.11); moth(c,u,a,power)
    },{hover:'振翅悬停',dip:'俯冲回升'},{duration:1900+430*i})
  })
  ;[237,318,566,755,819,1327,1418,1506,1595].forEach((x,i)=>{
    add('blade-'+i,'近景草 '+(i+1),'植被',x-152,792,304,310,(c,u,a,power=1)=>{
      c.translate(x,1084); c.rotate(.04*power*Math.sin(tau*u)+.18*Math.sin(4*i))
      const r=rand(91+i)
      for(let j=0;j<4;j++) {
        c.save(); c.translate(53-r()*107,0); c.scale((j%2?-1:1)*(.42+r()*.54),.40+r()*.75)
        path(c,'M-18 0 Q-42 -65 -18 -118 Q-13 -72 -8 -62 Q19 -138 -8 -214 Q37 -164 13 -110 Q36 -163 40 -181 Q53 -119 8 -68 L12 5 Z','#02030a')
        c.restore()
      }
    },{sway:'摇曳'},{duration:3900+i*315})
  })
  add('shade','回廊暗部','特效',0,0,1920,1080,c=>{
    const r=rand(711)
    for(let i=0;i<132;i++){
      const x=r()*1920, y=975+r()*80
      oval(c,x,y,8,8+r()*31,'#060713a6',null,0,r()*2-1)
    }
    const g=c.createRadialGradient(1002,589,433,1002,589,1140)
    g.addColorStop(0,'#00000900'); g.addColorStop(.67,'#00031370'); g.addColorStop(1,'#00000cce')
    c.fillStyle=g;c.fillRect(0,0,1920,1080)
    c.fillStyle=grad(c,0,870,0,1080,'#00000000','#00000a23','#000')
    c.fillRect(0,870,1920,210)
  })
}

// -scene white-palace

// +scene grimm
scenes.grimm=function(add){
  stageHall(add,'grimm')
  const ink='#160a19', silk='#bf3956'
  add('curtain','剧场帷幕','前景',0,0,334,534,(c,u,a,p)=>{
    c.transform(1,0,.016*p*Math.sin(u*2*Math.PI),1,0,0)
    path(c,'M-14 -12L309 -12C137 193 79 294 -11 525',linear(c,0,0,223,62,[ink,'#421933',ink,'#481932','#261124','#401731']),ink,4)
    path(c,'M22 0Q-10 340 88 0M171 0Q50 469 208 -13M270 -11L90 273L297 -33',ink+'a8')
  },{gust:'轻摆'},{duration:4470})
  for(const x of [474,1690])add('flag-'+x,'剧团徽帜','建筑',x-51,0,102,320,c=>{
    c.translate(x,0)
    path(c,'M-43 -6L42 -5Q47 244 34 256L0 311Q-46 279 -43 207Z',linear(c,-49,0,42,0,['#190816','#381328','#341328','#42192e','#190b19']),ink+'89')
    path(c,'M-7 185C-8 224 10 207 7 185C52 250 -54 272 -7 185Z','#572039','#270e20')
  })
  for(const [i,x] of [532,1714].entries())add('brazier-'+i,'红月烛台','建筑',x-51,468,102,445,c=>{
    c.translate(x,i?-70:0)
    path(c,'M-13 985L-13 709Q-15 688 -28 670L-9 635C-51 621 -25 539 -11 552C-11 583 15 603 12 555C46 572 32 613 9 631L26 670Q10 688 12 723L11 984Z',linear(c,0,552,0,721,[ink,'#ba4064',ink,'#9c5374',ink]),ink)
    for(let j=-2;j<=2;j++)path(c,'M0 729Q'+(j*6)+' 654 '+(j*15)+' 664M-20 653Q-1 647 20 653',null,ink,4)
    for(let j=0;j<6;j++)path(c,'M-12 '+(752+j*29)+'q16 -24 24 -12',null,'#5c2c50',5)
  })
  stageFloor(add,true)
  add('grimm','格林 · 剧团团长','角色',442,434,559,521,(c,u,a,p)=>{
    const s=Math.sin(Math.PI*2*u)*p,down=Math.sin(Math.PI*u)**2*p,bow=a==='bow'
    const d=(line,f,w=3)=>path(c,line,f,ink,w)
    d('M591 702Q635 846 636 917Q620 769 626 746Q649 851 648 914Q654 808 633 697Z','#0a0616')
    c.translate(617,730);c.rotate((bow?.16*down:.025*s));c.translate(-617,-730)
    d('M645 658C593 692 570 776 521 813Q561 812 585 744L584 818L586 875Q594 810 624 744L646 760Z','#9a324f')
    c.save();c.translate(639,630);c.rotate(.05*s+(bow?.27*down:0));c.translate(-639,-630)
    d('M636 641Q577 625 570 635L601 613L557 621Q569 598 597 610Q557 596 563 514Q591 534 609 535L592 506Q635 508 660 544Q679 579 664 611L657 635',ink)
    d('M595 602Q578 570 604 562Q618 559 643 577L653 548Q688 568 662 611Q656 628 618 616Z',linear(c,597,564,650,612,['#ddb3aa','#fff4e5']))
    d('M624 561L616 583M653 545L646 563L662 580M606 589L619 614',null,4)
    d('M598 581Q627 572 634 604Q608 616 598 581Z','#ff5267',4)
    d('M656 600Q652 577 665 567Q672 591 656 600Z','#ff5c6d')
    glow(c,616,595,40,28,'#ff567b58')
    d('M639 658Q637 620 603 613L583 604Q594 622 619 632L627 656M632 650Q633 629 675 600L698 562L691 606','#50405a')
    c.restore()
    c.translate(606,663)
    c.transform(1+.03*s,bow?.1*down:-.12*s,0,1-.06*down,0,0)
    c.translate(-606,-663)
    d('M574 763Q566 825 546 846Q583 827 582 793L587 867Q606 777 598 741Q691 652 736 603L689 608Q591 678 574 763', '#51465f')
    d('M850 595Q877 526 896 564Q881 543 885 601Z',ink)
    d('M635 667Q756 599 847 580L886 585Q883 710 900 748Q841 607 855 831L843 863L842 799Q822 784 812 885Q799 843 801 813Q767 755 738 816Q695 745 685 886L680 797Q655 761 656 892Q625 748 635 667Z',linear(c,760,572,807,872,[silk,'#d84861','#b83452','#94344f']))
    d('M682 640Q678 718 680 801M736 608Q741 716 738 813M798 595Q799 672 801 813M843 581L842 799M588 725Q641 619 711 574Q701 593 676 610L737 603Q708 636 641 665Q595 682 588 725','#493e58')
    glow(c,778,723,112,134,'#ff70482d')
  },{cast:'扬披风',bow:'俯身谢幕'},{duration:2400,link:'ember'})
  stageShadow(add,false)
  add('embers','蝙蝠余烬','特效',692,490,1228,372,(c,u,a,p)=>{
    const r=rand(5674),s=Math.sin(2*Math.PI*u)*p
    for(let j=0;j<312;j++){
      const x=764+r()*1112
      const y=780-.19*(x-830)+29*Math.sin(.003*x)+26*r()
      oval(c,x+25*s,y+16*(r()-.5)*s,2+7*r(),1+r()*6,j%9?'#ff345629':'#ff5166b8',null,0,-.26)
      if(j%4===0)glow(c,x,y,58,39,'#fd2e501f')
    }
  },{spark:'飞散'},{duration:3108,link:'ember'})
  add('firebat','焰蝠','特效',908,513,817,450,(c,u,a,p)=>{
    const s=p*Math.sin(2*Math.PI*u)
    c.translate(87*s,-25*s);c.filter='blur(2px)'
    c.shadowColor='#ff1347';c.shadowBlur=37
    glow(c,1356,740,180,108,'#ff255680')
    path(c,'M1438 798C1379 767 1382 815 1335 783L1283 779C1321 774 1315 747 1364 765Q1217 680 1190 712Q1220 656 1366 730Q1319 690 1317 636Q1334 683 1390 681L1384 706L1394 715L1396 691Q1488 756 1438 798Z','#ff3861','#ff9da9',5)
    path(c,'M1423 762L1455 773L1426 786Z',ink)
    path(c,'M1450 779Q1446 767 1447 755L1464 772M1426 771L1430 779L1435 778','#ff879f')
  },{fire:'飞掠'},{duration:2400,link:'ember'})
  add('spot','绯红追光','光影',141,259,1567,821,c=>{
    glow(c,981,789,768,590,'#f536671a')
  })
}

// -scene grimm

// +scene hive
// 蜂巢。腹刺随俯冲转向，两侧翅膀绕胸甲铰接。
scenes.hive=function(add){
  const wave=t=>Math.sin(t*Math.PI*2), ink='#713d40'
  function lance(c,u,a,power){
    const t=wave(u)*power, thrust=a==='dive'?power*.5*(1-Math.cos(2*Math.PI*u))**3/8:0
    const wing=wave(3*u)*power
    c.translate(1139-67*thrust+4*t,149+130*thrust+9*t)
    c.rotate(.036*t+.09*thrust)
    const edge=(d,f)=>path(c,d,f,ink,3)
    for(const side of [-1,1]){
      c.save()
      c.translate(26*side,8);c.rotate(side*(.2*wing-.18*thrust));c.scale(side,1)
      if(side<0)edge('M-15 34 C-2 5 20 -27 67 39 Q36 13 11 37 Z','#ffe3ab')
      edge('M-20 40 C31 -2 55 62 40 99 Q32 61 4 61 Z',linear(c,12,15,43,79,['#ffce94','#fff9d8','#fff']))
      c.restore()
    }
    edge('M-6 -61 Q-18 -79 4 -98 C16 -105 21 -93 12 -89 Q0 -84 5 -65 Z M39 -51 Q59 -70 66 -55 Q71 -39 45 -51Z','#75515a')
    edge('M-66 -13 Q-55 -46 -17 -65 Q29 -89 61 -28 L78 18 L70 15 Q76 27 80 42 L71 34 Q74 48 71 59 Q57 32 30 38 L-51 47 Q-70 18 -64 3 L-68 8 Q-67 -5 -59 -16 Z',linear(c,-44,-73,52,5,['#67424d','#996d64','#aa7660']))
    edge('M-47 -11 Q-26 -12 9 -19 Q-1 -9 24 -10 Q71 -13 40 46 L14 69 Q5 81 -9 75 Q-76 40 -47 -11Z','#dd967b')
    edge('M-63 -36 C-38 -51 3 -21 -13 3 Q-24 18 -35 -1 Q-55 -36 -63 -36 Z M14 13 C9 -26 65 -10 72 21 Q57 10 24 20 Q15 24 14 13Z','#ffe0af')
    edge('M-35 50 C-37 16 5 20 15 38 Q22 66 -9 65Z','#c77f6b')
    c.rotate(.085*t-.075*thrust)
    edge('M-17 42 Q20 18 13 74 Q8 104 -10 123 Q-1 96 -17 60Z','#ffe5b0')
    edge('M-34 42 Q-24 28 3 48 L-66 163Z',linear(c,-29,41,-17,53,['#ffe6b8','#fffdd6','#fff']))
    glow(c,-33,42,153,150,'#ffcf8b36')
  }
  const hex='M0 -136 L84 -57 Q89 -51 89 -41 L89 49 Q89 57 84 61 L0 139 L-84 60 Q-89 56 -89 49 L-89 -46 Q-89 -54 -84 -57Z'
  add('wax','蜂蜡内壁','远景',0,0,1920,1080,c=>{
    path(c,'M0 0H1920V1080H0Z',linear(c,460,820,1470,250,['#251728','#513740','#887254','#dda467']))
    const r=rand(785)
    for(let i=0;i<295;i++){
      glow(c,1920*r(),1080*r(),70+165*r(),80+218*r(),i%2?'#ffbb6540':'#300e3233')
    }
    c.filter='blur(9px)'
    for(let j=0;j<5;j++)for(let i=-1;i<8;i++){
      c.save()
      c.translate(320+167*i+(j%2)*84,85+j*232);c.scale(.92,.88)
      path(c,hex,i<3?'#1d092770':'#b8713463',i<3?'#ed8d53a0':'#ffda7a90',10)
      c.restore()
    }
  })
  add('sunwell','流蜜光柱','远景',450,0,1470,1080,c=>{
    glow(c,1349,414,851,995,'#ffd370')
    glow(c,1260,987,770,688,'#fff4aacf')
    c.filter='blur(30px)'
    path(c,'M1052 -90 Q1360 203 1600 -87 L1370 301 L1427 1070 L1134 327 L932 43 L1141 139Z','#ffe49eeb')
    path(c,'M1132 246 L1470 357 L1410 1062 L1346 574Z','#fffed2')
    path(c,'M876 245 L1110 665 L736 408Z','#ffbc76a6')
  })
  ;[[1074,216,1.38],[1486,343,1.88],[1487,528,1.13],[1377,-93,1.85],[1850,26,2.1],[1741,1028,1.5],[1622,864,1.2],[2000,230,1.5]].forEach(([x,y,z],i)=>{
    const w=125*z,h=177*z
    add('wax-cell-'+i,'后排巢房 '+(i+1),'远景',x-w,y-h,2*w,2*h,c=>{
      c.translate(x,y);c.scale(z,z);c.filter='blur(11px)'
      path(c,hex,'#ffc0776e','#fff2ad',12)
      path(c,hex,null,'#ffffd2',7)
    })
  })
  ;[[514,356],[415,573],[608,573],[710,785],[613,1003],[807,1006],[1232,1009]].forEach(([x,y],i)=>{
    add('cell-'+i,'琥珀巢房 '+(i+1),'地形',x-116,y-164,232,333,c=>{
      c.translate(x,y)
      const beam=linear(c,0,-130,0,130,['#fff8c0','#ffb162','#ffef99','#ffc16a','#fff6b6'])
      c.save();c.filter='blur(8px)';path(c,hex,'#ffc67740','#ffb065',21);c.restore()
      path(c,hex,linear(c,-89,0,89,0,['#ffc066','#a259484e','#8a405337','#9e473c55','#ffb164']),beam,6)
      c.scale(.676,.71);path(c,hex,null,beam,7)
      c.scale(1.46,1.41)
      path(c,'M-88 -44L-2 -136L-4 -120L-84 -36 M0 -137L86 -53L72 -53Z M-87 49L-5 129L1 139L-90 53 M84 46L89 54L7 130Z','#fffdec')
      glow(c,-35,-90,50,38,'#ffffdcb7')
    })
  })
  function panel(c,x,y,w,h,shaft=false){
    c.save(); c.translate(x,y)
    if(!shaft){c.beginPath();c.roundRect(0,0,w,h,10);c.clip();c.fillStyle='#1a1025';c.fillRect(0,0,w,h)}
    const r=rand(x),fold='M0 -38 L26 -12 26 17 0 39 -26 17 -26 -12Z'
    for(let j=-1;j<Math.ceil(h/64)+1;j++)for(let i=-1;i<=w/64;i++){
      if(shaft && (x===305 && j>6 || i<0 && r()>.37 || i*55+26 > (x===305?154:91)))continue
      c.save()
      c.translate((shaft?55:64)*i+31+(j%2)*31,j*64+33);c.scale(shaft?1:1.14,1.1)
      const alpha=r(),top=j===0&&!shaft
      const shape=top?'M-26 -28 H26 V12 L0 35 L-26 12Z':fold
      path(c,shape,linear(c,-25,-7,25,10,['#331834',alpha<.35?'#120e24':'#2d1a2f','#100b24']),'#10091a',5)
      for(let m=0;m<8;m++)oval(c,r()*35-17,0,r()*4,10+r()*12,'#00032d50')
      path(c,shape,null,linear(c,0,-38,2,26,['#ffba71','#994247','#411e2f','#5d2636']),3)
      path(c,top?'M-20 -25 L19 -25':'M-23 -12 L0 -36 L19 -17',null,shaft?'#ffb454ab':'#ffdc8c',4.4)
      path(c,top?'M-19 -25 L-4 -25':'M-20 -13 L-1 -34',null,'#fff7ce',2)
      c.restore()
    }
    if(!shaft)path(c,'M0 2H'+w+'V'+h+'H0Z',linear(c,0,0,0,h,['#7a365b15','#1004290f','#0303179d']),'#15091e',4)
    c.restore()
  }
  add('wax-cliff','蜂巢峭壁','地形',0,0,505,1080,c=>{
    path(c,'M0 0H464 L448 350 Q395 377 365 481 L322 747 L302 1080 H0Z',linear(c,0,0,180,1020,['#10091c','#05020f','#000','#010105']))
    path(c,'M310 423Q333 337 368 145 L474 312 Q448 397 426 368 Q412 411 402 391 Q381 480 370 436 Q351 533 346 475Z',linear(c,385,409,406,424,['#210a18','#612615','#ec7234','#672516']),'#16081c')
    panel(c,305,-110,180,482,true)
    panel(c,225,435,82,680,true)
  })
  add('platform','中央蜂巢平台','地形',873,749,206,364,c=>panel(c,876,752,199,361))
  add('ledge','右侧悬台','地形',1680,543,240,257,c=>{
    path(c,'M1685 550H1920V773L1874 748L1832 777L1818 765L1784 794L1731 755L1727 742L1696 721Z','#371c31','#160c1d')
    c.save()
    c.clip(new Path2D('M1685 550H1920V773L1874 748L1832 777L1818 765L1784 794L1731 755L1727 742L1696 721Z'))
    panel(c,1685,548,300,277)
    c.restore()
    glow(c,1795,574,169,209,'#db684145')
  })
  add('bee-lancer','刺蜂','角色',936,15,334,456,lance,{hover:'振翅悬停',dive:'俯冲突刺'},{duration:1840})
  add('guardian','重甲巨蜂','角色',1280,680,608,443,(c,u,a,k)=>{
    const t=wave(u)*k,b=wave(u*4)*k
    c.translate(1540+(a==='roll'?-38:14)*t,911-21*t)
    c.rotate((a==='roll'?.24:.035)*t)
    for(const i of [-1,1]){
      c.save()
      c.translate(68,i*40);c.rotate(.28+i*.11+b*.07)
      oval(c,54,-49,68,11,'#ead1a6a6','#493339b0',3)
      for(let j=0;j<6;j++)oval(c,46+10*wave(j/7),-89+j*15,32-15*wave(j/7),1.6,'#513c47a6')
      c.restore()
    }
    path(c,'M-149 -35 Q-128 -82 -47 -112 Q4 -141 20 -133 L12 -125 L62 -130 L52 -121 Q93 -118 107 -94 L98 -95 Q127 -78 146 -50 L131 -54 Q171 -18 146 42 L153 32 Q150 61 123 81 Q177 48 161 -24 Q185 8 170 52 Q128 105 80 121 L89 132 Q63 129 22 139 L41 132 Q-28 163 -111 75 Q-167 12 -149 -35Z',linear(c,-21,-116,48,128,['#6d5559','#705157','#795556','#59414c']),'#34252d',4)
    path(c,'M115 -75 Q186 -40 196 56 L146 90 Q187 47 148 -17 L153 -1 L133 -47Z','#35252d')
    for(const [x,y,s] of [[-85,5,.91],[-133,-20,.44]]){
      oval(c,x,y,22*s,29*s,'#322023',null,0,s>.6?.98:.24)
    }
    path(c,'M-104 -54 Q-117 -64 -68 -84 Q-45 -124 -15 -108 Q-29 -94 -60 -86 Q-88 -69 -104 -54Z M-53 -34 Q-57 -42 -23 -60 Q-7 -91 20 -99 Q18 -80 -22 -58 Q-34 -32 -53 -34Z','#56444c','#392a32',4)
    glow(c,-117,-22,204,199,'#ffd29323')
  },{fly:'急振翅',roll:'翻身冲锋'},{duration:2270})
  ;[[1771,104],[1300,1076]].forEach(([x,y],i)=>{
    add('bee-'+i,'工蜂 '+(i+1),'角色',x-93,y-90,186,171,(c,u,a,k)=>{
      const s=wave(u)*k
      c.translate(x+18*s,y-9*s);c.rotate(.08*s)
      if(i)c.scale(-1,1)
      for(let j=-1;j<=1;j++)oval(c,-19+j*13,29,2,10,'#352114')
      path(c,'M-27 -19 Q-13 -32 13 -28 Q16 -36 19 -24 Q44 0 28 23 Q21 40 -18 28 L-38 16 L-34 8 L-41 -6 L-32 -10 L-35 -17Z','#74543c','#281d19',3)
      path(c,'M-13 -25 Q-31 -16 -14 23 Q-25 4 -29 12 Q-31 -4 -26 -15 M-22 -22 L-37 -12 L-33 10 L-22 24','#c79b71','#281d19',3)
      for(const j of [-1,1]){
        oval(c,13+11*j,17,6,9,'#261812',null,0,.23*j)
        oval(c,-4+14*j,-37,7,17,'#f9d0afae','#503835',3,j*.23+.26+.22*wave(4*u)*k)
      }
    },{buzz:'绕行'},{duration:1760+i*314})
  })
  ;[[457,581,15],[1523,674,5],[1578,46,3],[1274,286,3],[1696,175,2],[1057,455,4],[1882,798,4],[1167,364,3],[735,731,2]].forEach(([x,y,r],i)=>{
    add('pollen-'+i,'花粉 '+(i+1),'特效',x-4*r-17,y-4*r-31,r*8+34,r*8+62,(c,u,a,k)=>{
      c.translate(x+7*wave(u)*k,y-15*wave(u)*k)
      glow(c,0,0,4*r,4*r,'#ffcc61')
      glow(c,0,0,2*r,2*r,'#fff7b7')
      oval(c,0,0,r,i===1?r*3:r,i===1?'#ffac57ae':'#fffec1ce')
    },{drift:'散落'},{duration:3250+270*i})
  })
  caveKnight(add,972,614,.08,'#1d132b','#5c5a75')
  caveGrain(add,.019,[1190,572,1290,1416,'#0b0b1455'])
}

// -scene hive

// +scene mushrooms
// 孢子洞窟。蘑菇压缩、垂直击光与骑士反弹共用相位。
scenes.mushrooms=function(add){
  const wave=t=>Math.sin(2*Math.PI*t),ink='#051121'
  const link={duration:1560,link:'bounce',frames:28}
  function lift(u,k){return Math.min(k,1.65)*Math.sin(Math.PI*u)**2}
  add('fog','湿润洞壁','远景',0,0,1920,1080,c=>{
    path(c,'M0 0H1920V1080H0Z',linear(c,0,66,0,979,['#030406','#050910','#040908','#0e2e36','#133549']))
    glow(c,930,454,543,504,'#1a407d')
    glow(c,934,609,686,542,'#104986d2')
    glow(c,989,572,450,345,'#5598d2')
    glow(c,1159,784,601,438,'#4a9687cb')
    glow(c,1061,711,168,162,'#faff84ad')
    glow(c,1864,844,402,452,'#000804')
  })
  function colony(c,x,y,w,h,size,light,n,s){
    const r=rand(s)
    for(let j=0;j<n;j++){
      c.save()
      const cx=x+w*r(),cy=y+h*r(),scale=size*(.3+.78*r())
      c.translate(cx,cy);c.rotate(-1+r()*2)
      c.scale(scale*.67,scale*(.46+.27*r()))
      c.beginPath();c.ellipse(0,0,1,1,0,0,2*Math.PI);c.clip()
      c.fillStyle=linear(c,0,-1,0,1,['#0e1a29','#1e3340','#081524'])
      c.fillRect(-1,-1,2,2)
      for(let k=0;k<5;k++)for(let i=-3;i<=3;i++){
        const px=.364*i+.13*(k%2)+r()*.11,py=-.69+k*.33+r()*.12
        c.globalAlpha=(.28+.66*r())*(1.05-px*px)*Math.min(1,(py+1)*1.26)
        oval(c,px,py,.07+r()*.074,.068+r()*.066,light,null,0,.64)
      }
      c.restore()
    }
  }
  const walls=[
    [0,0,239,740,141,'#495038',30,.58],[324,-12,320,328,156,'#e38f69',8,.49],
    [531,107,208,237,121,'#ff9450',7,.94],[580,350,439,280,97,'#ffbb90',17,.46],
    [1303,0,606,733,143,'#52542c',26,.41],[1130,390,339,350,105,'#eb8e69',6,.77],
    [639,-76,429,359,114,'#fc956d',17,.53],[321,568,202,286,85,'#cca05a',5,.35],
    [1594,308,277,382,105,'#e88860',6,.34]
  ]
  walls.forEach(([x,y,w,h,z,light,n,alpha],i)=>{
    add('colony-'+i,'菌落 '+(i+1),'远景',x-z,y-z,w+2*z,h+2*z,c=>{
      c.globalAlpha=alpha
      colony(c,x,y,w,h,z,light,n,618+i*547)
    })
  })
  ;[[1085,149,92,76,.53],[1214,467,90,79,-.18],[569,300,77,58,-.48],[1022,494,61,50,.2],[843,605,58,38,-.27],[1286,550,49,35,-.3]].forEach(([x,y,w,h,a],i)=>{
    add('cap-'+i,'发光菌盖 '+(i+1),'远景',x-w-15,y-w-15,2*w+30,2*w+30,c=>{
      c.translate(x,y);c.rotate(a)
      const r=rand(x)
      c.globalAlpha=.69
      if(i===0||i===2)c.scale(1,-1)
      oval(c,0,0,w,h,linear(c,0,-h,0,h,['#21334da0','#253d52','#16264470']))
      for(let j=0;j<5;j++){
        const n=[3,6,6,5,4][j],b=-h*.81+j*.325*h
        for(let t=0;t<n;t++){
          const s=(t-(n-1)/2)*w*.29+r()*4
          oval(c,s,b+r()*14,w*(.067+.053*r()),h*(.052+.076*r()),r()<.48?'#f39564':'#ffed95',null,0,r()+.3)
        }
      }
      glow(c,0,0,w*1.11,h,'#ffd47a4f')
    })
  })
  add('bloom','磷光雾','远景',508,224,951,726,c=>{
    glow(c,961,577,437,322,'#639adf64')
    glow(c,891,556,167,147,'#fbfec4a2')
    glow(c,989,612,255,228,'#bcc9ff5c')
  })
  add('beds','水边蕨丛','植被',572,732,1348,348,c=>{
    const r=rand(804)
    for(let i=0;i<76;i++){
      const x=596+1324*r(),y=909+95*r(),h=80+r()*114
      const g=linear(c,x,y-h,x,y,['#aac3739e','#53959877','#1523327e','#13334c8a'])
      if(i%3)oval(c,x,y,36,25+r()*52,g,null,0,r()-.5)
      else{
        c.save();c.translate(x,y);c.scale(1,h*.0053)
        path(c,'M0 0 Q37 -104 13 -137 Q-8 -161 9 -171 M20 -107 Q-1 -110 -12 -133',null,g,9)
        c.restore()
      }
    }
  })
  add('plume','毒雾喷口','特效',922,584,258,360,(c,u,a,k)=>{
    const r=rand(606)
    for(let i=0;i<34;i++){
      const f=(r()+u)%1,x=1057+(11+f*55)*wave(i*.24)+5*k*wave(u),y=902-223*f
      const w=14+40*f
      c.globalAlpha=.58*(1-f**6)
      glow(c,x,y,w,w*1.27,'#f1ff95')
    }
  },{haze:'升腾'},{duration:2770})
  ;[[159,433,.49],[41,769,.5],[1599,233,1.02]].forEach(([x,y,z],i)=>{
    add('spore-'+i,'漂浮孢子 '+(i+1),'角色',x-181*z,y-223*z,362*z,445*z,(c,u,a,k)=>{
      const t=wave(u)*k
      c.translate(x+14*t*z,y+18*t*z)
      c.scale(z,z);c.rotate(-.06*t)
      const outline='#02070a'
      oval(c,-6,-122,48,42,'#16262d',outline,5)
      oval(c,32,-108,45,31,'#1a3032',outline,5)
      oval(c,104,-70,20,21,'#122023',outline,4)
      c.save()
      c.scale(1-.035*t,1+.024*t)
      path(c,'M-117 6 C-115 -89 -51 -132 35 -107 C130 -80 149 53 50 102 Q45 119 29 110 Q19 90 11 105 Q-5 129 4 138 Q-11 143 -16 132 Q-25 142 -37 138 Q-16 101 -38 95 Q-42 98 -36 111 C-73 104 -117 64 -117 6Z',linear(c,37,-106,-58,89,i===2?['#605742','#ad9f77','#938e71','#808869']:['#bea37e','#dbc39a','#9c9772'] ),outline,4)
      for(const [x,y,w,h] of [[-64,-86,20,23],[-91,-91,9,17],[56,-85,5,10],[54,-51,9,18],[88,-28,8,17],[-111,3,6,21]])oval(c,x,y,w,h,'#1e3536',outline,4,-.59)
      c.restore()
      for(const d of [-1,1]){
        if(i<2&&a==='sleep'){
          c.save();c.scale(d,1);path(c,'M31 61 Q60 92 75 42',null,outline,9);c.restore()
        }else oval(c,-7+46*d,65,16,12*(1-.41*t),outline,null,0,.22*d)
      }
    },i===2?{float:'浮游',sleep:'小憩'}:{sleep:'小憩',float:'浮游'},{duration:3050+340*i})
  })
  ;[[943,824,1],[1520,786,-1]].forEach(([x,y,d],i)=>{
    add('spring-'+i,'弹跳菌 '+(i+1),'植被',x-93,y-91,186,1172-y,(c,u,a,k)=>{
      const s=wave(u)*k, squash=i?4*s:17*k*wave(u)*Math.exp(-lift(u,k)*2)
      c.translate(x,y)
      const g=linear(c,-10,0,20,0,['#412937','#95544c','#ffcc89','#794334'])
      const stem='M'+(-30*d)+' 303 C'+(-64*d)+' 131 '+(77*d)+' 116 0 '+(8+squash)
      path(c,stem,null,ink,21);path(c,stem,null,g,16)
      c.translate(4*s,squash);c.scale(d*(1+.024*s),1-.06*s);c.rotate(.36+.076*s)
      oval(c,0,0,43,39,linear(c,0,-43,0,38,['#ffdf9d','#d77579','#312753','#151944']),ink,4)
      for(let j=0;j<3;j++)oval(c,0,-30+j*10,18+j*12,8+j*5,j?'#100d473f':'#febb8c',ink,3)
      for(let j=0;j<10;j++)oval(c,32*wave(.1*j),11*wave(.3*j),2,3,'#f7a687')
      glow(c,-26,-27,39,31,'#ffe8a3')
    },i?{sway:'摇摆'}:{bounce:'回弹'},i?{duration:2220}:link)
  })
  add('acid','酸液水面','地形',0,914,1920,166,c=>{
    path(c,'M0 953H1920V1080H0Z',linear(c,0,953,0,1080,['#86c46f42','#39a2a22e','#13344467']))
    glow(c,1081,955,650,39,'#e1ff91bf')
    const g=linear(c,534,963,1860,963,['#cbf68620','#fffdb0','#ffffe8','#fffca5','#d5d58d5e'])
    path(c,'M529 953H1920',null,g,7)
    path(c,'M545 957 Q795 951 1176 955 T1920 951',null,g,3)
  })
  add('bubbles','水泡','特效',569,926,1351,102,(c,u,a,k)=>{
    const r=rand(145)
    for(let i=0;i<84;i++){
      const x=592+1308*r(),w=1.8+r()*8.5
      const y=954+((i%3)?r()*37:0)+wave(u)*k*4
      const ink=x>1470?'#fff8925c':'#ffffa2bd'
      glow(c,x,y,w*2,w*2,ink)
      oval(c,x,y,w,w*.94,null,ink,2.7)
    }
  },{bubble:'冒泡'},{duration:2030})
  add('fringe','近岸黑藻','植被',423,864,1497,216,c=>{
    const r=rand(343)
    for(let j=0;j<99;j++){
      const x=482+r()*1494,y=966+r()*120,w=14+36*r()
      if(x<605)oval(c,x,Math.max(y-44,933),w,43,'#060f19',ink)
      c.save();c.translate(x,y)
      if(x>800&&x<1370)c.globalAlpha=.48
      path(c,'M0 160Q26 63 10 42 Q-13 11 0 5 M16 71 Q54 39 31 21',null,'#020307',12)
      c.restore()
    }
  })
  add('rebound','下劈弹光','特效',776,462,302,488,(c,u,a,k)=>{
    const r=rand(835)
    c.globalAlpha=Math.max(.1,1-lift(u,k))
    const g=linear(c,0,565,0,793,['#fd7bff','#ffc4ff','#fba4ef'])
    glow(c,940,681,136,201,'#ff6ea759')
    path(c,'M930 783 L901 609 L923 665 L920 558 L938 703 L947 543 L949 726 L980 568 L977 606 L1003 549 L952 785Z',g)
    for(let j=0;j<58;j++){
      oval(c,946+176*(r()-.52),721+r()*146,1+r()*3,1+r()*3,'#ff8cbabf')
    }
  },{bounce:'回弹'},link)
  function shift(c,u,k){c.translate(967+11*wave(u)*k,539-100*lift(u,k))}
  add('hero','小骑士','角色',842,246,248,382,(c,u,a,k)=>{
    const s=wave(u)*k
    shift(c,u,a==='bounce'?k:.23*k)
    c.rotate(.13*s)
    c.save();c.rotate(-s*.22)
    path(c,'M-20 -1 Q-31 8 -22 22 L-20 16 Q3 17 -14 39 Q15 35 8 -4Z',ink,ink)
    path(c,'M-25 -12 L-62 -69 L9 -11Z','#ffe6bc',ink,3)
    path(c,'M-51 -15 Q-14 -34 42 9 Q38 15 8 7 Q-20 0 -51 -15Z','#415566',ink,3)
    path(c,'M-33 -15 Q-11 -6 -3 -8',null,ink,2)
    c.restore()
    path(c,'M-27 -45 Q-47 -65 -21 -78 L-22 -72 L-18 -70 Q-41 -47 5 -53 Q39 -52 18 -76 L22 -77 L19 -82 Q48 -67 30 -46 Q37 -3 8 0 Q-29 3 -27 -45Z','#fffdf3',ink,3)
    oval(c,-9,-12,8,5,ink,null,0,.25)
    oval(c,18,-15,8,5,ink,null,0,-.45)
  },{bounce:'下劈反弹',hover:'滞空'},link)
  add('crescent','骨钉光弧','特效',778,239,260,480,(c,u,a,k)=>{
    shift(c,u,k);c.rotate(.14*wave(u)*k)
    c.globalAlpha=Math.max(.04,1-lift(u,k)*1.7)
    glow(c,-71,6,65,130,'#ffffcabd')
    path(c,'M-59 -62 Q-96 -22 -83 55 L-79 44 L-69 99 L-69 49 L-53 80 Q-80 3 -59 -62Z','#fff')
  },{bounce:'劈击'},link)
  caveGrain(add,.029,[948,645,959,587,'#01051765'])
}

// -scene mushrooms

// +scene jellyfish
// 水母观察室。半透明触须、保藏槽和上下走廊分层。
scenes.jellyfish=function(add){
  const wave=t=>Math.sin(Math.PI*2*t), ink='#060e12'
  const brass=(c,x,y,w)=>linear(c,x,y,x+w,y,['#46351d','#d6aa6a','#594c35','#0b2424','#142e2b','#06181e','#76724f','#372d18'])
  add('atrium','观测站内墙','远景',0,0,1920,1080,c=>{
    path(c,'M0 0H1920V1080H0Z',linear(c,240,238,1670,692,['#070f0d','#365b40','#387766','#3d755c','#244737','#03130e']))
    glow(c,731,550,646,716,'#abe788')
    glow(c,523,666,321,307,'#87d6759f')
    const r=rand(178)
    for(let i=0;i<110;i++){
      const x=r()*1691,y=r()*1080
      glow(c,x,y,45+167*r(),138+160*r(),i%2?'#06271843':'#579f652b')
    }
    for(let i=0;i<34;i++){
      const x=300+r()*1300,w=7+r()*18
      c.fillStyle=linear(c,x,0,x+w,0,['#0b151d00','#0c20253f','#f6d09619','#28140f00'])
      c.fillRect(x,0,w,1080)
    }
  })
  ;[448,1610].forEach((x,i)=>{
    add('beam-'+i,'黄铜立柱 '+(i+1),'建筑',x-70,0,140,1080,c=>{
      c.translate(x,0);c.globalAlpha=i?.55:.47
      path(c,'M-19 0H19V1080H-19Z',brass(c,-30,0,60),ink,4)
      for(const y of [148,450,876])path(c,'M-27 '+y+'h54v13h-54Z',brass(c,-35,0,65),ink)
    })
  })
  add('lintel','后墙横梁','建筑',261,0,1420,113,c=>{
    c.globalAlpha=.48
    path(c,'M280 -21H1660V36H280Z',linear(c,0,-16,0,36,['#5b9166','#131d12','#c8a16d']),ink,3)
    for(const x of [478,1250])oval(c,x,35,35,30,brass(c,x-35,0,70))
  })
  ;[[550,0,942,310],[1091,0,512,450],[1157,497,312,326]].forEach(([x,y,w,h],i)=>{
    add('lichen-'+i,'垂藻 '+(i+1),'植被',x,y,w,h,c=>{
      const r=rand(865+i)
      for(let j=0;j<w*.16;j++){
        const ax=x+25+r()*(w-50)
        c.save();c.translate(ax,y)
        c.scale(.5+r(),.1+r()*.82)
        path(c,'M-7 0 H13 Q-10 '+h*.66+' 1 '+h+'Z',linear(c,0,0,0,h,['#02181975','#021e2536']))
        c.restore()
      }
    })
  })
  add('vessel','玻璃保藏槽','建筑',727,40,423,1040,c=>{
    path(c,'M736 51H1141V983 Q1140 1060 1105 1125H774 Q735 1077 736 983Z',
      linear(c,730,0,1137,0,['#d4ffb886','#8bf0c880','#a4fff780','#a2edd386','#d2ffc579']),'#e3ffc43d',3)
    glow(c,929,545,349,555,'#c8fff3a0')
    for(let i=0;i<3;i++)oval(c,938,523,142-18*i,276-19*i,null,'#ffffd22c',2)
  })
  add('canopy','保藏槽顶盖','建筑',686,0,508,479,c=>{
    const g=linear(c,726,0,1150,0,['#6c6b47','#152f29','#153c39','#071d1c','#0f3130','#233f34','#666445'])
    path(c,'M739 31Q947 -150 1151 31L1145 398Q1084 295 1046 140 Q936 239 834 140Q782 294 736 378Z',g,ink,4)
    path(c,'M735 376Q802 156 859 101Q938 170 1019 102Q1107 183 1144 390 Q1084 297 1047 134Q942 228 836 134Q787 296 735 376Z','#86c98f','#0e2322')
    for(const d of [-1,1]){
      c.save();c.translate(940,0);c.scale(d,1)
      path(c,'M-188 80C-246 97 -213 149 -214 192 Q-229 244 -207 305 Q-219 355 -205 376 Q-173 302 -158 221 L-121 137 Q-88 109 -63 98 L-63 79 Z',linear(c,-218,0,-123,0,['#747152','#254343','#233334','#152121']),'#081515')
      path(c,'M-211 193Q-175 164 -92 114 M-208 299Q-182 271 -158 223 M-204 367Q-201 315 -170 276',null,'#081919',4)
      c.restore()
    }
    for(const y of [17,56])path(c,'M718 '+y+' h446 q5 0 5 7 v15q0 7 -7 7H718q-7 0 -7 -7v-17Z',g,ink,3)
    path(c,'M713 21H1164M715 61H1161',null,'#e5c68e54')
    oval(c,1143,430,25,35,'#173331','#786b36',5)
    oval(c,1144,430,7,12,'#f7f5aa',ink)
  })
  add('jelly','水母','角色',676,152,540,970,(c,u,a,k)=>{
    const s=k*wave(u),t=k*wave(2*u)
    c.translate(939+5*s,410+13*s-(a==='surge'?22*(1-Math.cos(Math.PI*2*u))*k:0))
    const g=linear(c,0,173,0,590,['#fff','#cdffff','#8fe5f2','#4d94b472'])
    for(let i=0;i<4;i++){
      const d=-51+i*33
      const cord='M'+d+' 149 C'+d+' 272 '+(d+34+17*s)+' 322 '+(d+22+16*s)+' 445 Q'+(d+11+14*t)+' 531 '+(d+38+17*t)+' 581'
      path(c,cord,null,'#e4ffff25',13);path(c,cord,null,g,5)
    }
    glow(c,0,118,168,231,'#fffffaeb')
    path(c,'M0 19 C30 121 70 70 83 179 Q50 207 35 181 Q11 210 -15 182 Q-39 208 -60 184 Q-89 207 -67 152 Q-58 127 -20 98 Q-5 84 0 19Z','#fffefa')
    c.save()
    c.scale(1+.034*s,1-.04*s)
    for(const d of [-1,1]){
      c.save();c.scale(d,1);c.rotate(.04*s)
      const b='#466b7b80'
      c.globalAlpha=d===-1?.99:.74
      path(c,'M-190 -28 Q-182 43 -93 -2 Q-49 -26 -45 -90 L0 -77 L-18 22 Q-51 57 -104 60 Q-207 86 -190 -28Z',linear(c,-137,-66,-129,83,['#8ebaca8a','#9dcbda9c','#467392b5']),b,4)
      path(c,'M-185 126 C-195 28 -126 53 -87 18 Q-42 -12 -38 -64 L-4 -27 Q-3 66 -57 91 Q-106 116 -112 146Q-123 113 -150 135 Q-155 88 -185 126Z',linear(c,-172,105,-25,-27,['#679cc0ab','#356491c4','#81bad4b6']),b,4)
      path(c,'M-25 -22 C-64 71 -161 59 -161 135 Q-152 123 -148 127 Q-157 141 -142 171 Q-145 124 -127 142 Q-143 116 -97 104 Q-31 78 12 15Z',linear(c,-160,146,-11,21,['#5e8da1','#416594','#82bac6']),b,4)
      c.restore()
    }
    c.restore()
    glow(c,-4,-56,121,139,'#ddfbff54')
    path(c,'M0 1 C-37 -10 -59 -72 -31 -105 C-11 -128 35 -127 41 -90 Q56 -24 0 1Z',linear(c,-35,-94,18,-13,['#fff','#ece9ec','#dcebef']),'#597a7d',4)
    glow(c,32,-74,52,71,'#fffcfa')
    for(const d of [-1,1]){
      oval(c,d*16,-25,6,13,'#57949a',null,0,d*.55)
      oval(c,d*7,-36,3,4,'#44878c',null,0,d*.55)
    }
  },{pulse:'舒展浮游',surge:'收束上升'},{duration:3490,frames:30})
  add('bubbles','气泡','特效',739,175,407,876,(c,u,a,k)=>{
    const r=rand(488)
    for(let i=0;i<34;i++){
      const t=(u+r())%1,x=771+r()*332+wave(u)*k*7,y=1027-803*t,w=3+r()*5
      c.globalAlpha=.53*Math.sin(t*Math.PI)
      oval(c,x,y,w,w,'#ecffff4f','#e4fffb',3.3)
      oval(c,x-w*.4,y-w*.3,w*.33,w*.34,'#fff')
    }
  },{rise:'上浮'},{duration:12580,frames:32})
  ;[0,1].forEach(i=>{
    const right=!!i,x=i?1609:273
    add('wall-'+i,(i?'右':'左')+'墙','建筑',i?1600:0,0,i?320:286,1080,c=>{
      c.translate(x,0);if(i)c.scale(-1,1)
      path(c,'M-400 0H-53V315H3V1100H-400Z','#010303')
      path(c,'M-51 0H-2V308H-51Z M-23 314H0V1080H-23Z',brass(c,-50,0,50),ink)
      path(c,'M-360 0H-44V1100H-360Z',linear(c,-316,0,-27,0,['#000','#000','#000200d1']))
    })
    for(let j=0;j<2;j++){
      const y=j?838:i?501:300,ex=right?(j?1431:1171):446,side=i?-1:1
      add('gallery-'+i+'-'+j,(i?'右廊':'左廊')+(j?'下层':'上层'),'建筑',i?ex-60:0,y-60,i?1920-ex+60:ex+67,349,c=>{
        c.translate(ex,y);c.scale(side,1)
        const w=Math.abs(ex-x)
        const g=linear(c,0,0,0,129,['#604530','#112426','#070910','#080908','#05090b','#3d3623'])
        path(c,'M-860 0H0V105H-'+w+'V135H-860Z',g,'#070907',4)
        path(c,'M-'+w+' 272 Q-'+w+' 114 -31 109 L0 80 H-'+w+'Z',g,'#090908',3)
        path(c,'M-'+(w-3)+' 257 Q-'+(w-11)+' 133 -32 113 M-245 9H10',null,'#d2a3616e',6)
        path(c,'M-32 -13H32V139H-32Z',brass(c,-43,0,83),ink)
        for(const h of [-12,132]){
          oval(c,0,h,42,18,brass(c,-47,0,96),ink)
          path(c,'M-37 '+h+'h74v28h-74Z',linear(c,0,h,0,h+29,['#d5a976','#16221c','#040a09','#817351']),ink)
        }
      })
    }
  })
  add('rail','右廊栏杆','建筑',1322,340,474,168,c=>{
    path(c,'M1343 382H1793V497H1343Z',null,'#0e211e',10)
    for(let i=0;i<6;i++){
      c.save();c.translate(1353+i*75,385)
      path(c,'M17 0 Q51 69 15 71 Q1 62 10 55 Q21 51 21 63 M59 0 Q24 71 59 71 Q76 62 66 55 Q53 52 55 64 M37 0V109',null,'#14271e',4)
      c.restore()
    }
    for(const x of [1342,1584])path(c,'M'+(x-12)+' 488V365 q12 -33 24 0v123Z',brass(c,x-10,0,25),'#0e1711')
  })
  add('watcher','观测者','角色',1352,350,178,159,(c,u,a,k)=>{
    const s=k*wave(u)
    path(c,'M1381 499 L1405 444 L1430 411 L1472 449 L1466 489 L1512 502 L1449 500 Q1435 490 1425 499Z','#8eaede','#060813',4)
    path(c,'M1402 451 Q1452 461 1435 500 M1444 433 Q1485 460 1417 466 Q1407 492 1406 500 M1403 479 L1372 489 L1399 500',null,'#030918',9)
    c.translate(1408,447);c.rotate(.093*s)
    path(c,'M-30 -33 Q-2 -70 42 -55 Q32 -36 43 -22 Q28 1 0 2Z','#14264a',ink,4)
    path(c,'M-24 -1 Q-45 -34 -13 -40 Q17 -44 14 -6 Q1 6 -24 -1Z','#f3fffe',ink,4)
    oval(c,-6,-18,6,12,ink,null,0,-.27)
    oval(c,-23,-16,4,10,ink,null,0,-.26)
  },{observe:'探看'},{duration:2520})
  ;[[459,70],[351,585],[1746,998],[1260,737],[1305,1069]].forEach(([x,y],i)=>{
    add('nurse-'+i,'荧光水母 '+(i+1),'角色',x-98,y-114,196,228,(c,u,a,k)=>{
      const s=wave(u)*k
      c.translate(x+5*s,y+13*s)
      c.scale(i>2?.68:1,i>2?.68:1)
      c.globalAlpha=i===2?.97:i>2?.49:.71
      glow(c,0,0,85,82,'#08ffb7')
      c.filter='blur(3px)'
      c.scale(1+.12*s,1-.1*s)
      path(c,'M-29 0 C-32 -38 29 -40 29 0 Q27 32 18 17 Q4 8 7 24 L-3 23 Q-6 5 -14 24 Q-28 23 -29 0Z','#00ffc6')
      oval(c,5,-13,11,9,'#bdffd485')
    },{pulse:'收缩'},{duration:1970+396*i})
  })
  ;[[474,735],[1245,992],[1567,221],[672,47]].forEach(([x,y],i)=>{
    add('drip-'+i,'冷凝水 '+(i+1),'特效',x-16,y-42,32,105,(c,u,a,k)=>{
      c.translate(x,y+wave(u)*11*k)
      path(c,'M0 -19 Q-16 20 2 23 Q15 20 0 -19Z',i>1?'#85d0d5a6':'#071816c9')
    },{fall:'滴落'},{duration:2370+i*106})
  })
  caveKnight(add,648,521,.12,'#192e3a','#68a2cb')
  add('cable-left','左侧吊索','前景',140,0,295,1080,c=>path(c,'M428 -41L154 451 M432 -73 Q362 850 260 1142',null,'#020505',15))
  add('cable-right','右侧吊索','前景',1191,0,644,1080,c=>path(c,'M1638 -33L1802 512 M1203 541 Q1344 822 1540 1122',null,'#010407c2',13))
  caveGrain(add,.038)
}

// -scene jellyfish

// +scene monochrome
// 灰雾洞窟。甲壳与颅骨各用独立的转轴，尖喙外形作为明暗分界的裁剪线。
scenes.monochrome=function(add){
  const ink='#030305', wave=u=>Math.sin(u*2*Math.PI), pen=c=>(d,f,w=5,s=ink)=>path(c,d,f,s,w)
  const rock=(c,x,y,l,w,a,light=.5)=>{
    c.save();c.translate(x,y);c.rotate(a);c.scale(l/100,w/100)
    pen(c)('M-62 -50 Q-32 -39 32 -52 Q61 -56 53 -16 L46 50 Q13 35 -56 51 Q-68 33 -62 -50Z',
      linear(c,0,-50,7,43,['#0f0f0f','#262524','#383735','#121112','#020204']),7)
    c.globalAlpha*=light
    path(c,'M-51 -35 Q-16 -27 29 -41 Q44 -41 37 -32 L-28 -14 L-42 12Z','#c7c1b85f')
    c.restore()
  }
  function stone(c,x,y,w,h,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w/100,h/90)
    for(let i=0;i<4;i++){
      const r=95-i*21,n=8-i
      for(let j=0;j<n;j++){
        const a=Math.PI*(1.03+j/n)
        rock(c,r*Math.cos(a),r*Math.sin(a),r*.36,31,a+Math.PI*.5)
      }
    }
    c.restore()
  }
  add('hollow','潮湿岩壁','地形',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,136,0,1080,['#000','#09090c','#686462','#443f3c','#262224','#635f5a','#100f11']);c.fillRect(0,0,1920,1080)
    glow(c,975,743,1020,588,'#958f8b8e');glow(c,54,602,612,815,'#040404c8');glow(c,1908,535,850,510,'#070606c4')
    const r=rand(117)
    for(let i=0;i<54;i++)glow(c,r()*1900,350+r()*710,12+r()*85,80+r()*300,r()>.52?'#fffffa0b':'#00000020')
    for(let i=0;i<3;i++){for(let j=0;j<9;j++){
      const left=i<2,y=j*158-64
      if(i!==1||j<5)rock(c,left?(i?164:-10)-y*.14:1900,y,179,205,.3*r())
    }}
    for(const x of [351,452,546,587,1030,1164]){
      c.save();c.translate(x,0)
      let dx=0
      for(let i=0;i<15;i++){
        const nx=dx+r()*75-32
        path(c,'M'+dx+' '+(i*72)+' q'+(nx-dx)+' 25 '+(nx-dx)+' 72 q5 -38 '+(dx-nx)+' -72',i<6?'#16161483':'#b5b4ac61','#dfdfdc26',2)
        dx=nx
      }
      c.restore()
    }
  })
  add('vault','洞顶化石','地形',0,0,1920,585,c=>{
    const r=rand(74)
    path(c,'M0 480L315 289L561 372L932 142Q1208 302 1920 323V0H0Z','#010102')
    for(let i=0;i<15;i++) rock(c,96+i*58,443-i*24-45*Math.sin(i*.41),60,215,-.49)
    for(let i=0;i<32;i++)rock(c,i*65,20+32*Math.sin(i*.86),67,62,-.39+r())
    for(let i=0;i<6;i++)rock(c,1586+i*71,33+i*38,81,180,-.6)
    for(let i=0;i<80;i++){
      const x=r()*1920,y=r()*325+124
      path(c,'M'+x+' 0l'+(r()*53)+' '+y+'l13 -'+y+'Z',r()<.5?'#000':'#02020564')
    }
  })
  add('back-haze','洞口冷光','光效',0,286,1660,734,(c,u,a,p)=>{
    c.globalAlpha=.85+.07*wave(u)*p;glow(c,740,519+19*wave(u)*p,797,136,'#dfdad55d')
    glow(c,930,889,580,95,'#f4efe865')
  },{waft:'雾带起伏'},{duration:6600,frames:30})

  add('giant','洞窟巨虫','角色',1000,105,750,971,(c,u,a,p)=>{
    const draw=pen(c),w=wave(u)*p,turn=a==='turn',lift=(turn?-3:8)*w
    c.translate(0,lift*.34)
    for(let i=0;i<3;i++){
      c.save();c.translate(1434,844-i*112);c.rotate(-.32)
      const f=linear(c,-200,-141,102,110,['#827f7b','#3a3839','#121114','#050406','#222124','#030203'])
      draw('M-247 -36 Q-203 -151 -47 -157 C155 -168 286 -81 248 13 Q199 183 -30 167 Q-237 153 -247 -36Z',f,8)
      draw('M-233 34 Q-137 131 24 101 Q178 78 238 2',null,7,'#92898743')
      draw('M-239 20 Q-146 137 15 91 Q141 69 237 -13',null,16,'#070609af')
      glow(c,-129,-49,152,140,'#aaa2a124')
      c.restore()
    }
    c.translate(0,lift)
    for(let j=0;j<5;j++){
      c.save();c.translate(1334+j*63,450+j*j*5);c.rotate(j*.25-.16)
      draw('M-54 -56Q-41 -129 -14 -114C89 -111 107 -62 84 75L36 144Q-31 94 -58 13Z',linear(c,2,-110,-8,130,['#5f5a56','#323134','#17151a','#010102','#282625','#000']),7)
      draw('M-18 -94 Q45 -92 69 -38',null,7,'#a6a19c54')
      c.restore()
    }
    for(let i=0;i<6;i++)rock(c,1320+36*i,362+7*Math.sin(i),39,61,-.16)
    draw('M1347 405 Q1522 365 1521 468 Q1549 485 1512 572 Q1500 625 1446 616 L1360 555 Q1357 533 1332 511Q1311 475 1347 405Z',linear(c,1370,401,1346,549,['#605e5c','#2e2c2f','#151317','#020203','#1c191c']),8)
    draw('M1349 432 C1363 400 1460 423 1485 439L1429 431 Q1360 444 1350 460Z','#89857d41',3,'#64615e42')
    draw('M1359 553Q1414 565 1445 604',null,5,'#706b6b41')
    // 活动颅甲。两条喙刺与颅底的负形保持连续。
    c.translate(1382,447);c.rotate((turn?-.12:.019)*w);c.translate(-1382,-447)
    draw('M1203 456Q1265 339 1359 306Q1312 478 1374 554Q1271 524 1198 592Z','#030206')
    for(let i=0;i<13;i++)oval(c,1349-52*Math.sin(i*.24)+13*Math.cos(i*6),348+i*15,9+7*Math.cos(i*2)**2,7,'#242225',ink,4,-.62+i*.09)
    for(let i=0;i<3;i++){
      c.save();c.translate(1242+i*29,540+i*4)
      draw('M0 0Q-10 48 -58 98Q-13 110 64 3Z',linear(c,-29,0,36,45,['#030305','#353338','#050409','#484646','#070609']),6);c.restore()
    }
    const skull='M1283 222 Q1288 303 1208 334 C1110 362 1083 409 1101 518 Q1112 579 1161 617 C1183 635 1172 680 1200 650 L1233 608 L1230 598 Q1261 568 1269 536 Q1236 536 1249 507 L1295 471 C1274 449 1331 428 1330 412 Q1299 400 1335 364 Q1393 282 1377 239Q1352 285 1299 309Q1299 245 1283 222Z'
    draw(skull,linear(c,1151,364,1325,538,['#cbc6bf','#bdb9b4','#605f60','#29272e','#575452','#161419']),5)
    c.save();c.clip(new Path2D(skull))
    path(c,'M1108 541Q1119 453 1163 409Q1173 394 1225 373Q1359 320 1379 262Q1296 369 1223 388Q1139 441 1151 572Z','#7d7a7946')
    path(c,'M1180 572Q1160 446 1230 401Q1326 353 1366 288 Q1296 364 1225 386Q1120 447 1180 572','#2b2a3048')
    path(c,'M1203 548Q1175 469 1220 419 L1313 352L1217 489Z','#26242b69')
    path(c,'M1272 327Q1287 302 1286 271 L1294 313Z','#544f505d')
    glow(c,1126,391,108,164,'#dfdcd781')
    c.restore()
    for(const [x,y,rx,ry] of [[1173,547,21,36],[1141,492,9,16],[1215,457,19,17]]){
      glow(c,x,y,rx*1.6,ry*1.7,'#000')
      oval(c,x+2,y+5,rx+1,ry+1,linear(c,x,y,x,y+ry,['#09080d','#bebbb6']),null,0,-.27)
      oval(c,x,y,rx,ry,'#000','#050407',2,-.24)
    }
  },{breathe:'俯身呼吸',turn:'转头低望'},{link:'prison',duration:3950,frames:30})
  function joint(c,x,y,X,Y,s){
    c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x))
    c.scale(Math.hypot(X-x,Y-y)/142,s)
    pen(c)('M-4 0 Q8 -18 18 -9 Q60 -4 128 -8Q153 -15 143 8L128 10Q79 4 11 11Z',linear(c,0,-11,0,9,['#8a8782','#4d4b4b','#0a090b','#030304']))
    oval(c,1,-1,9,10,'#242225',ink,5);oval(c,-2,-5,5,3,'#696562')
    c.restore()
  }
  for(const [i,x,y,kx,ky,tx,ty] of [[0,1198,909,1034,905,970,1016],[1,1150,934,1254,1000,1074,1039],[2,1416,865,1475,1000,1390,1042],[3,1370,865,1260,1013,1104,970]]){
    add('leg-'+i,'节肢 '+(i+1),'角色',Math.min(x,kx,tx)-91,y-32,Math.max(x,kx,tx)-Math.min(x,kx,tx)+130,1080-y+32,(c,u,a,p)=>{
      const h=ky-wave(u)*6*p
      joint(c,x,y,kx,h,1.1);joint(c,kx,h,tx,ty,.9);joint(c,tx,ty,tx-65,1078,.71)
    },{flex:'关节舒张'},{link:'prison',duration:3950,frames:30})
  }
  add('arm','探向笼架的前爪','角色',812,615,562,253,(c,u,a,p)=>{
    const y=806+wave(u)*8*p
    oval(c,1311,730,46,56,'#020204')
    for(let i=0;i<4;i++)oval(c,1322-i*6,740,19-i*3,28-i*3,'#262527',ink,5,-.4)
    joint(c,1300,729,1124,y,1.2)
    joint(c,1125,y-5,1054,y-33,.8);joint(c,1122,y+6,1064,y+3,.85)
    joint(c,1054,y-33,950,721,.65);joint(c,1066,y+1,957,710,.67)
    for(let i=0;i<3;i++)joint(c,947,710-i*13,839+i*21,642+i*27,.63)
  },{reach:'抬爪探近'},{link:'prison',duration:3950,frames:30})
  add('cage-back','牢笼托座','道具',774,602,260,478,c=>{
    for(let i=0;i<5;i++)path(c,'M'+(806+i*45)+' 635v450',null,ink,11)
    pen(c)('M783 628L1007 629L946 686H851Z',linear(c,0,626,0,690,['#4b4948','#09080b','#282728','#020103']),6)
    for(let i=0;i<3;i++){
      c.save();c.translate(851+i*48,651)
      pen(c)('M11 30Q-16 6 -5 -6 Q7 -13 11 5Q-4 -10 11 30','#454343',4);c.restore()
    }
  },{},{link:'prison'})
  add('hero','小骑士','角色',820,505,160,215,(c,u,a,p)=>{
    const s=wave(u)*p
    c.translate(0,-s*4)
    pen(c)('M870 620 Q864 656 836 652 Q876 692 954 662L922 623Z','#151518',4)
    c.translate(897,629);c.rotate(s*.06);c.translate(-897,-629)
    pen(c)('M867 592 C844 569 867 546 884 549L875 556L879 558Q857 580 886 586L914 588 Q931 580 919 562L924 561 L918 552C942 554 939 588 924 597L920 618Q898 642 863 621Z','#fdfdfc',3.3)
    for(const x of [880,907])oval(c,x,616,7,10,ink)
  },{peek:'探头张望'},{duration:3190})
  add('bars','前排笼柱','道具',766,603,268,477,c=>{
    for(const [x,w] of [[786,18],[834,17],[876,12],[928,28],[976,21],[1007,19]]){
      pen(c)('M'+x+' 628v460',null,w)
    }
    pen(c)('M782 632Q780 619 810 622L1000 622Q1018 623 1015 631',null,14)
  },{},{link:'prison'})
  for(const [i,x,y] of [[1,1732,0],[2,482,-230],[3,152,-130],[4,1300,-520]]){
    add('roots-'+i,'垂落根须 '+i,'植被',Math.max(x-256,0),0,Math.min(1920,x+218)-Math.max(0,x-256),y+955,c=>{
      const r=rand(i*335)
      for(let k=0;k<40;k++){
        const X=x+r()*358-191,h=y+320+r()*620
        if(h<20)continue
        const w=3+12*r()
        path(c,'M'+X+' 0q '+(r()*25)+' '+(h*.62)+' '+w+' '+h+'l'+w+' -'+h,i===1?'#040305':linear(c,0,320,0,640,['#010101','#000b']))
      }
      for(let k=0;k<(i===1?13:4);k++){
        c.save();c.translate(x+r()*288-133,y);c.rotate(r()*.43-.21)
        const d='M0 0Q-21 236 21 337C52 449 -45 464 8 530Q73 613 16 667L5 792'
        pen(c)(d,null,9);pen(c)(d,null,3,'#706e6751');c.restore()
      }
    })
  }
  add('stones','堆积的壳骸','地形',0,789,1920,291,c=>{
    const r=rand(888)
    for(let i=0;i<30;i++){
      const x=r()*2100
      stone(c,x,1145-Math.max(0,x-1370)*.47-r()*58,45+r()*68,38+52*r(),(r()-.6)*1.5)
    }
    for(let j=0;j<15;j++)rock(c,655+j*72,1078,77,65,r()*.4)
    for(const x of [99,390]){
      c.save();c.translate(x,1081)
      for(let i=0;i<(x===99?3:5);i++)rock(c,i*13,-32*i,35,35,.4)
      pen(c)('M31 -86 L88 -169 L63 -120Z','#272628',3)
      c.restore()
    }
  })
  add('mist','下层流雾','光效',0,701,1920,379,(c,u,a,p)=>{
    glow(c,830+49*wave(u)*p,932,938,176,'#e9e3d86a')
    glow(c,965,1064,839,146,'#b4a99d48')
  },{waft:'雾气流动'},{duration:5400})
  add('edge','暗角','光效',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,0,1920,0,['#0008','#0000','#0000','#0000','#000b']);c.fillRect(0,0,1920,1080)
    path(c,'M430 1080Q510 978 505 1011L474 1080 M833 1080Q915 984 908 1009L882 1080','#000')
  })
  for(const [i,[x,y,size]] of [[190,520,14],[740,534,7],[308,742,7],[121,675,7],[110,893,7],[787,1055,14],[681,960,8],[705,977,8],[853,989,7]].entries()){
    add('dust-'+i,'黑色浮尘 '+(i+1),'光效',x-36,y-54,72,105,(c,u,a,p)=>{
      c.globalAlpha=i<6?1:.51
      oval(c,x+wave(u)*7*p,y-wave(u)*16*p,size,size,'#000')
    },{float:'悬浮'},{duration:2950+i*310})
  }
}

// -scene monochrome

// +scene arena
scenes.arena=function(add){
  const ink='#24172e', rim='#d7bf8c',purple='#574660',haze='#fff1ce'
  add('coliseum','竞技场穹顶','远景',0,0,1920,1080,c=>{
    const r=rand(576)
    c.fillStyle=linear(c,0,0,0,1010,['#0e0a23','#251833','#493a4f','#776460','#4a5040'])
    c.fillRect(0,0,1920,1080)
    for(let i=0;i<138;i++){
      const x=r()*1930
      path(c,'M'+x+' -2v'+(200+r()*641),null,linear(c,x,0,x,600,[ink+'20',(i%4?rim:ink)+'21',rim+'00']),r()*16)
    }
    glow(c,0,250,703,675,'#9e2e1c83')
    glow(c,1038,853,807,617,'#e6ca89a4')
    c.save();c.filter='blur(6px)'
    for(let i=0;i<43;i++){
      c.save()
      const x=r()*1940
      c.translate(x,780-409*Math.abs(x-937)/941-206*r())
      const k=r()*.76+.51;c.scale(k,k);c.rotate((r()-.5)*.87)
      oval(c,0,19,46,71,i%3?'#556b66':'#705b5b',ink)
      path(c,'M-28 -7Q-48 -14 -42 -44Q-34 -20 -19 -34Q0 -45 23 -33Q36 -23 39 -44Q52 -24 27 -11Q44 -1 42 18L22 13L9 26L6 11L-4 11L-9 19L-17 11L-42 19Q-40 0 -28 -7',i%4?'#fff2cf':'#c8b798',purple)
      for(const side of [-1,1])oval(c,side*17,-7,7,10,purple)
      c.restore()
    }
    c.restore()
    path(c,'M-3 738Q949 993 1923 726V1084H-5Z',linear(c,44,758,1804,769,[ink,'#634f54','#776551','#645d58','#25122a']),ink,6)
    for(let i=0;i<40;i++){
      let x=r()*1930
      path(c,'M'+x+' '+(858-.000127*(x-911)**2)+'q9 106 -3 227',null,(i%3?ink:rim)+'24',2+r()*32)
    }
    path(c,'M-3 738Q949 993 1923 726',null,rim+'71',17)
    // The front row catches light from the projectile.
    for(let i=0;i<16;i++){
      const x=106+i*111+r()*26,y=810-Math.pow(x-856,2)*.00026-26*r()
      c.save();c.translate(x,y);c.rotate((r()-.5)*.65)
      const tint=linear(c,-53,0,57,34,[ink,'#455566','#64646b','#3b354a'])
      oval(c,0,9,61,83,tint,ink)
      for(const k of [-1,1])path(c,'M'+(k*51)+' 12q'+(-46*k)+' 14 0 36M'+(k*20)+' -64q'+(28*k)+' 24 '+(24*k)+' 84',null,purple,4)
      path(c,'M-30 -8Q-52 -20 -37 -40Q-39 -19 -20 -25Q1 -38 25 -20Q42 -20 41 -41Q51 -26 34 -10Q46 -2 46 16L22 15L12 27L10 15L-10 18L-16 29L-20 16L-39 18Q-42 -2 -30 -8',i%3?'#ffeece':'#d2b194',purple,2.4)
      for(const k of [-1,1])oval(c,19*k,-3,7,9,'#412a35',null,0,-k*.38)
      c.restore()
    }
    for(let x=556;x<1320;x+=79){
      const y=858-.000139*(x-899)**2
      path(c,'M'+x+' '+y+'q25 22 16 232h54q-16 -140 6 -232Z',linear(c,x,904,x+68,914,['#29233c55','#32233e3f','#2e1f3248']))
      path(c,'M'+x+' '+(y+2)+'h69',null,'#edde986a',9)
    }
  })
  add('lord','愚人领主','建筑',621,0,491,863,c=>{
    const deep='#291a34',pale='#a69e87'
    const f=(d,v)=>path(c,d,v,deep,4)
    f('M706 832Q718 632 733 315L762 208Q850 202 912 213L979 293L1038 850Z',linear(c,747,255,1010,806,['#415165','#274252','#1c2b38',ink]))
    f('M765 214Q852 216 919 389L781 243L845 400M743 479L735 827M958 340L1017 822',null)
    f('M787 473Q786 661 734 729Q788 808 963 841Q1029 695 945 489Z',linear(c,743,498,920,740,['#575453','#4d433f',ink]))
    f('M787 604Q861 700 944 621L953 655Q858 706 788 622ZM807 687Q881 764 955 681L969 741Q865 801 792 746Z','#736651')
    f('M758 3C705 137 749 319 860 336C963 307 928 80 863 -8Q989 109 948 346Q1011 405 955 422Q983 455 1063 363L980 522L958 494Q948 620 871 623Q761 570 771 498L684 414Q753 451 772 428Q725 415 765 370Q680 176 758 3Z',linear(c,713,93,968,563,[pale,'#8a8e7b','#b5ad93','#6e6b62']))
    f('M858 336Q890 341 864 395L882 515L872 625L867 483L852 416L866 372ZM811 424Q840 426 847 450Q820 446 811 424M823 473L773 451L846 528L795 474L724 605L847 501',ink)
    f('M650 624Q714 683 743 647Q751 606 673 620Q726 598 755 619Q739 577 669 604Q790 542 819 605L849 657L806 676L779 723L749 693Z',linear(c,731,576,825,681,['#ffebbf','#ac836b','#814635']))
    oval(c,812,639,19,11,ink,null,0,.65)
    for(const [x,y] of [[800,679],[830,724],[849,800],[904,683]])f('M'+x+' '+y+'q-11 18 22 48q-9 -40 -22 -48',pale)
  })
  add('fangs','斗场骨刺','建筑',78,0,1665,1080,c=>{
    const cols=['#3b2a40','#836957','#b09a76']
    for(const [x,y,b] of [[334,-136,152],[489,156,304],[637,534,534],[1240,225,1226],[1536,8,1638],[1078,515,1211]]){
      path(c,'M'+x+' '+y+' Q'+(x-97*(x<b?-1:1))+' '+(y+396)+' '+b+' 1085 l127 0 Q'+(b+139)+' 751 '+x+' '+y,linear(c,b,705,b+123,741,cols),ink,3)
    }
    path(c,'M1337 1089Q1359 654 1338 226Q1385 191 1431 277L1574 470Q1410 765 1405 1084',linear(c,1350,740,1510,663,['#a99873','#866850',ink]),ink)
    path(c,'M1329 369L1416 274L1450 315L1516 335M210 580Q307 418 335 429M278 455Q304 379 331 387',null,ink,5)
  })
  add('wall','骨壁','前景',1730,0,190,1080,c=>{
    const r=rand(4163)
    for(let i=0;i<7;i++){
      c.save();c.translate(1902,935-146*i);c.rotate((r()-.5)*1.3)
      oval(c,0,0,86,159,linear(c,-102,0,36,0,[purple,ink,'#10081d']),ink,5)
      for(let j=0;j<5;j++)oval(c,-54,-47+j*25,10,7,'#0a0319',null,0,-.41)
      c.restore()
    }
  })
  for(const [i,x,y,k] of [[0,400,526,.76],[1,1291,419,.98],[2,1646,399,1.41],[3,307,883,-.89],[4,1194,895,-.66],[5,12,283,1.75]]){
    add('lantern-'+i,'雕花灯笼 '+(i+1),'道具',Math.max(0,x-173),0,x<50?210:342,1080,(c,u,a,p)=>{
      const s=Math.sin(u*2*Math.PI)*p
      c.translate(x,y)
      if(k>0){
        c.translate(0,-151);c.rotate(.033*s);c.translate(0,151)
        path(c,'M0 -599V-119',null,ink,6)
      }else path(c,'M0 36V307',null,ink,8)
      c.scale(Math.abs(k),k)
      const line='#20152d'
      path(c,'M0 -124Q-20 -98 0 -96Q27 -81 0 -60L-37 13Q-33 49 0 77Q32 51 39 16L1 -56Q-19 -35 -7 -31Q17 -23 6 -43',null,line,6)
      path(c,'M-29 23Q-31 -37 0 -43Q23 -42 31 21Q18 46 -12 41Z','#ffc68a')
      path(c,'M-32 9L34 8M-36 22H37M-31 35Q0 48 31 35M-16 42L0 59L14 43M-20 6Q-8 -17 -21 -35Q-5 -31 0 -54L15 -35L19 4L0 -4L-37 13M-10 10Q-22 43 0 37Q24 37 12 14M-5 -9Q-6 -20 0 -20Q8 -17 7 -5Z',null,line,4)
      glow(c,0,4,93,118,'#ffc47962')
    },k>0?{sway:'悬灯摇动'}:{},{duration:3850+i*141})
  }
  for(const [i,x,dir] of [[0,1780,-1],[1,114,1]])add('chain-'+i,'悬索 '+(i+1),'建筑',i?88:1392,253,469,827,c=>{
    c.translate(x,i?648:303);c.rotate(-dir*.4)
    for(let y=0;y<863;y+=23)oval(c,0,y,5,17,null,i?'#392234b0':'#301b34c2',5)
  })
  add('backlight','燃光与尘雾','光影',0,0,1920,1080,c=>{
    glow(c,854,896,966,572,'#aff88869')
    c.save()
    c.filter='blur(4px)'
    for(const [x,y,w,k] of [[473,435,58,4],[1269,674,68,5],[55,211,35,4]]){
      c.save()
      c.translate(x,y);c.scale(w/60,w/60)
      for(let i=0;i<k;i++){
        c.rotate(2*Math.PI/k)
        path(c,'M0 4Q-34 -44 26 -51Q69 -40 46 -15C48 -47 5 -29 0 4','#fff5e589')
        oval(c,16,-28,33,17,'#fff5db35')
      }
      c.restore()
    }
    c.restore()
    glow(c,502,750,421,470,'#ffe0db99')
    glow(c,1380,709,723,614,'#ffe6c46e')
    glow(c,1457,503,486,373,'#ff8a40ba')
    glow(c,1007,832,355,412,'#f7b89c57')
  })
  for(const [i,x,y] of [[0,355,985],[1,604,985],[2,854,985],[3,1310,651],[4,1558,651],[5,-96,651]]){
    add('platform-'+i,'绞索平台 '+(i+1),'建筑',x-9,y-15,267,Math.min(1080-y+15,439),c=>{
      c.translate(x,y)
      for(const px of [38,105]){
        path(c,'M'+px+' 57V458',null,ink,12)
        path(c,'M'+px+' 57V458',null,purple,4)
      }
      path(c,'M0 1H246V76H0Z',linear(c,0,0,0,76,[rim,purple,ink,ink,purple,ink]),ink,5)
      for(const h of [3,13,50,66])path(c,'M3 '+h+'h241',null,rim+'77',4)
      for(const x of [0,247]){
        c.save();c.translate(x,0);if(x)c.scale(-1,1)
        for(let j=0;j<5;j++){
          path(c,'M'+(j*5)+' 2l'+(-4+4*j)+' 77M-4 66L41 -3',null,ink,7)
          path(c,'M'+(j*5)+' 3l'+(-4+4*j)+' 74M-4 66L41 -3',null,'#927c71',2)
          oval(c,j*6,4,4,6,rim,ink,3)
        }
        c.restore()
      }
      for(const r of [27,19,10,4])oval(c,125,39,r,r,linear(c,125,39-r,125,42+r,[rim,purple,ink]),ink,3)
    })
  }
  for(const [i,x,y] of [[0,62,541],[1,1574,555]])add('sentinel-'+i,'重甲斗士 '+(i+1),'角色',x-154,y-155,300,277,(c,u,a,p)=>{
    const s=i?-1:1,t=Math.sin(Math.PI*2*u)*p
    c.translate(x,y);c.scale(s,1)
    path(c,'M-45 111Q-46 71 -20 70M70 108Q52 71 25 49',null,ink,10)
    c.scale(1,1-.026*t)
    const f=(d,v)=>path(c,d,v,ink,4)
    f('M-86 1Q-83 -60 -26 -63Q-12 -81 -2 -110Q3 -84 16 -78L11 -67Q65 -52 72 -14Q103 -7 117 24Q119 64 85 65L64 6Q51 73 1 94Q-87 78 -86 1Z',rim)
    f('M-75 -7Q-10 61 79 -5Q87 59 7 92Q-66 74 -75 -7',linear(c,-43,31,56,60,['#574256','#654755','#41273f']))
    f('M-67 30Q5 104 77 22M-64 -30Q-20 -17 66 -32M-68 -29Q0 -129 71 -22M5 -23L6 21',null)
    for(const x of [-31,0,31])oval(c,x,-39,6,16,ink,null,0,-x*.016)
    f('M66 -20Q103 -37 114 -11L74 -2Z',rim)
  },{breathe:'呼吸'},{duration:2917,link:'bolt'})
  add('gladiator','持刃斗士','角色',290,595,477,431,(c,u,a,p)=>{
    const f=(d,v)=>path(c,d,v,ink,4.3)
    const s=Math.sin(u*Math.PI*2)*p,t=Math.sin(u*Math.PI)**2*p
    f('M488 986Q489 944 517 909H542Q572 936 559 986Q556 941 532 927Q502 941 488 986',ink)
    c.translate(532,918);c.rotate(.05*s);c.translate(-532,-918)
    f('M509 757Q445 846 533 932Q594 874 568 788Z',linear(c,484,840,587,822,['#86595b','#664252','#49374e']))
    f('M532 795Q553 843 545 875Q576 850 549 788ZM480 852Q520 882 551 874L559 894Q501 899 476 869Q496 922 533 932L553 915Q476 902 478 857','#958465')
    for(const y of [821,846])oval(c,528,y,5,7,ink,null,0,-.3)
    f('M492 774Q465 756 487 742Q580 748 592 785L552 807Q500 788 509 777L540 784Q532 751 492 774','#ae9a79')
    f('M459 745Q514 718 592 763Q621 800 544 804L515 793Q549 781 459 745',linear(c,537,743,527,800,['#a7876c','#51374b','#7d5b60','#35203a']))
    f('M474 745Q550 736 558 802M513 737Q595 771 587 793M503 751Q554 755 597 777',null)
    c.translate(469,859);c.rotate(a==='slash'?.57*t:-.23*t);c.translate(-469,-859)
    f('M503 901Q456 847 421 834Q445 821 396 782Q384 777 382 795Q366 751 391 750C420 751 434 821 478 848L462 859L495 899','#746a84')
    f('M481 862Q417 892 433 869Q449 865 468 846Z',ink)
  },{slash:'挥刃',guard:'架刀'},{duration:1840,link:'vault'})
  stageKnight(add,true)
  add('projectile','复仇之魂','特效',991,402,929,353,(c,u,a,p)=>{
    const s=Math.sin(2*Math.PI*u)*p
    c.translate(121*s,4*s);c.filter='blur(2px)'
    const r=rand(819)
    c.shadowColor='#fff4cb';c.shadowBlur=25
    glow(c,1540,596,235,124,'#ffc880cc')
    for(let i=0;i<13;i++){
      const x=r()*141+1282
      path(c,'M'+x+' '+(555+50*r())+'L1530 542L1564 632Z','#fffbd9cc')
    }
    path(c,'M1364 577C1678 422 1628 664 1535 632L1415 621L1456 613Z','#fff')
    c.shadowBlur=0
    oval(c,1572,593,17,11,'#c5855bc1',null,0,.62)
    for(let j=0;j<12;j++)oval(c,1283+141*r(),522+r()*39,2+r()*5,4,haze)
  },{blast:'飞射'},{duration:1670,link:'bolt'})
  add('arc','劈斩轨迹','特效',599,240,694,760,(c,u,a,p)=>{
    const s=Math.sin(u*2*Math.PI)*p
    c.translate(932,590);c.scale(1+s*.09,1+.11*s);c.rotate(-.064*s);c.translate(-932,-590)
    c.globalAlpha=.93+.034*s;c.filter='blur(1px)'
    c.shadowColor='#ffdcfa';c.shadowBlur=23
    glow(c,952,602,231,297,'#ffd9ff42')
    path(c,'M920 644Q889 368 932 358Q970 355 948 567L939 431L932 586L933 402L926 451ZM914 699Q983 745 943 858Q915 854 919 732L931 786Z','#fff')
    for(const [x,y,w,v] of [[1016,471,20,-90],[1023,477,48,-79],[1052,490,62,-71],[992,528,54,-43],[993,550,118,-4],[1007,614,62,80],[1043,613,122,48],[987,678,92,24],[1057,704,84,24],[1077,520,78,2],[963,713,47,19]]){
      path(c,'M'+x+' '+y+' q'+(w*.37)+' '+(v*.53)+' '+(w-8)+' '+(v-2)+' q16 -7 14 8 q-8 16 -'+w+' '+(-v), '#fff')
    }
    for(let i=0;i<5;i++)oval(c,742,349+i*107,52,4,'#fffbef91',null,0,-.04)
    for(const [x,y] of [[976,505],[972,648],[992,602],[1120,570],[1040,768],[1105,682],[1029,853]])oval(c,x,y,17,8,'#fff',null,0,.15)
  },{strike:'迸发'},{duration:2070,link:'vault'})
  add('glitter','金色微尘','特效',0,0,1920,1080,(c,u,a,p)=>{
    const r=rand(71),s=Math.sin(u*Math.PI*2)*p
    for(let i=0;i<66;i++){
      const x=25+r()*1870,y=r()*1080+s*r()*29,h=2+r()*11
      glow(c,x,y,h,h,'#fff9bbaf')
      if(i%3===0)oval(c,x,y,1.7,1.7,haze)
    }
  },{scatter:'浮动'},{duration:4753})
  add('mist','暖色薄雾','光影',0,0,1920,1080,c=>{
    glow(c,1450,469,451,377,'#ffc37432')
    glow(c,1071,742,480,539,'#ffe9ff25')
    glow(c,203,728,285,428,'#ffb68736')
    const w=c.createRadialGradient(991,642,245,948,602,1038)
    w.addColorStop(0,'#0b062000');w.addColorStop(.56,'#10092129');w.addColorStop(1,'#080317a4')
    c.fillStyle=w;c.fillRect(0,0,1920,1080)
  })
}

// -scene arena

// +scene map
// 以画面坐标保留地图每个出入口，文字、图标、站牌均可单独移动。
scenes.map=function(add){
  const pen=c=>(s,f,w=4,edge='#01020b')=>path(c,s,f,edge,w)
  const wave=u=>Math.sin(u*Math.PI*2)
  function cap(c,r,x,y,l,a){
    c.save();c.translate(x,y);c.rotate(a);c.scale(l/100,l/100)
    const shape='M-101 12 C-101 -58 -64 -100 -6 -97 Q79 -102 100 -6 Q117 91 7 102Q-93 98 -101 12Z'
    pen(c)(shape,linear(c,3,-100,15,97,['#182738','#17263a','#0d1e32','#030b1b']))
    c.clip(new Path2D(shape))
    for(let i=0;i<46;i++){
      const X=164*r()-87,Y=152*r()-109
      c.globalAlpha=.2+.58*r()
      oval(c,X,Y,3+r()*7,4+r()*4,'#cd7b4c',null,0,.5*r())
    }
    c.restore()
  }
  add('cavern','菌菇洞窟','地形',0,0,1920,1080,c=>{
    c.fillStyle='#00040a';c.fillRect(0,0,1920,1080)
    glow(c,826,614,1240,720,'#1d4978')
    glow(c,867,615,643,454,'#1a6269b0')
    const r=rand(314)
    for(let i=0;i<82;i++){
      const x=r()*2000
      glow(c,x,450+r()*377,43+r()*86,151,r()>.28?'#32427652':'#0a151d9a')
    }
    for(let i=0;i<36;i++){
      let x=r()*2000,y=524+r()*105
      if(i<19){x=i*109;y+=9}
      cap(c,r,x,y,61+57*r(),r()*2-1.2)
    }
    for(let i=0;i<55;i++)cap(c,r,i*37,669+r()*165,53+r()*25,r()*2-1)
    for(let i=0;i<108;i++)cap(c,r,i*18,754+r()*99,16+r()*26,r()*2-1)
    for(let i=0;i<105;i++)cap(c,r,r()>.42?1600+r()*390:r()*358,r()*257-17,57+r()*78,r()*3)
    glow(c,868,756,516,373,'#c6e7d6ab')
    glow(c,940,404,111,85,'#f1c07754')
  })
  add('ledge','悬空菌台','地形',758,0,284,225,c=>{
    const r=rand(1)
    c.fillStyle='#020815';c.fillRect(826,20,135,133)
    for(let i=0;i<19;i++)cap(c,r,845+r()*79,33+85*r(),20+r()*25,r())
    oval(c,893,79,75,83,'#000816ac')
  })
  function stalk(c,x,y,X,Y,s,small,u){
    const stem='M'+X+' '+Y+'Q'+(x+46*s)+' '+(Y*.49+y*.51)+' '+(x+u)+' '+y
    pen(c)(stem,null,s*33)
    pen(c)(stem,null,s*25,'#182636')
    pen(c)(stem,null,s*9,'#3c4047')
    c.translate(x+u,y);c.scale(s,s)
    if(small){
      const r=rand(x)
      pen(c)('M-49 19Q-46 -46 4 -40Q41 -38 47 2Q44 26 -49 19Z','#0f1926')
      for(let i=0;i<21;i++)oval(c,(r()-.48)*62,-29+r()*19,3,2+r()*3,'#985a40')
      oval(c,0,13,47,16,'#02030b','#000',4)
      for(let i=-5;i<6;i++)path(c,'M0 8 q'+(i*6)+' 3 '+(i*8)+' 15',null,'#16233d99',2)
    }else{
      oval(c,0,0,39,36,linear(c,0,-37,-4,31,['#f4af83','#4c193a','#1e1230','#090919']),'#010115',4,-.53)
      pen(c)('M-34 13C-15 49 51 15 29 -24Q2 11 -34 13Z','#130921')
      oval(c,-8,-18,24,12,'#391431','#14061a',4,-.6)
      oval(c,-12,-21,13,4,'#edac93',null,0,-.56)
      const r=rand(x)
      for(let i=0;i<10;i++)oval(c,r()*95-51,r()*84-46,r()*5,3,'#c5215494')
    }
  }
  for(const [i,[x,y,X,Y,s]] of [[1531,394,1490,849,1],[1273,548,1251,828,.94],[1214,537,1403,864,1],[1141,523,1316,870,1.06],[1113,567,1237,854,.79],[509,758,498,840,1],[739,759,756,840,1.18],[1338,759,1316,840,1.2]].entries()){
    add('fungus-'+i,'菌菇 '+(i+1),'植被',Math.min(x,X)-82,y-79,Math.abs(x-X)+183,Y-y+105,(c,u,a,p)=>{
      stalk(c,x,y,X,Y,s,i>4,6*wave(u)*p)
    },{bend:'菌柄摆动'},{duration:3950+i*333})
  }
  add('hero','查看地图的小骑士','角色',830,670,140,177,(c,u,a,p)=>{
    c.translate(0,-3*wave(u)*p)
    const d=pen(c)
    d('M881 776L857 774L882 792L873 822L884 816L905 823L909 807L929 824L918 776Z','#132238')
    d('M880 737Q880 712 906 700L900 711Q887 720 899 732L916 734Q926 729 921 710Q946 735 923 750Q932 788 898 784Q853 780 880 737Z','#b6b1a9',3)
    oval(c,902,768,7,9,'#000415')
  },{look:'低头查看'},{duration:3600})
  add('moss','苔藓与土层','地形',0,735,1920,345,c=>{
    const r=rand(1993)
    c.fillStyle='#000';c.fillRect(0,823,1920,270)
    for(let i=0;i<44;i++)rock(c,37*i,829)
    function rock(c,x,y){oval(c,x,y,51,8,'#222539','#020314',4)}
    for(let i=0;i<460;i++)cap(c,r,r()*2020-50,824+r()*84,9+r()*16,r())
    c.fillStyle=linear(c,0,820,0,943,['#0000','#0002','#000']);c.fillRect(0,820,1920,188)
    for(let i=0;i<26;i++)cap(c,r,r()*172+1760,710+r()*145,20+14*r(),r())
  })
  add('shade','地图阅读暗角','光效',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,0,1920,0,['#000c','#0004','#0000','#0006','#000d'])
    c.fillRect(0,0,1920,1080)
    c.fillStyle=linear(c,0,0,0,1080,['#0008','#0006','#0000','#0001','#0006'])
    c.fillRect(0,0,1920,1080)
  })
  for(const [i,[x,y,r]] of [[706,313,11],[600,460,10],[621,397,7],[1158,319,6],[1436,464,5],[1280,299,6],[183,1022,9],[1176,938,8],[1318,1023,5],[735,1058,5],[907,320,3],[600,353,3],[1011,329,3],[1326,509,5],[641,523,6],[555,103,7],[721,468,4],[889,67,5]].entries()){
    add('spore-'+i,'金色孢子 '+(i+1),'光效',x-43,y-57,86,114,(c,u,a,p)=>{
      c.translate(x+4*p*wave(u*2),y-11*p*wave(u))
      c.globalAlpha=(i>14?.38:.72)+.12*p*wave(u)
      glow(c,0,0,r*2,r*2,'#f3a332c0');oval(c,0,0,r,r,'#cc622755')
    },{drift:'上下浮动'},{duration:3140+i*102})
  }

  const group={link:'map'}
  const outline=(c,str,color='#ffffed',fill='#5d593abb')=>{
    c.shadowColor='#f3f7c069';c.shadowBlur=3
    path(c,str,fill,color,2.7)
  }
  add('routes','真菌荒地通路','菜单',535,177,800,743,c=>{
    const edge=linear(c,0,197,0,910,['#ffffff','#ffffea','#fbf992'])
    outline(c,'M1058 190 Q1033 192 1034 207 V344H1030V356H1035V421H1020V405Q1020 399 1014 399H938Q935 399 935 406V452H907L906 540H897Q892 528 852 528V520H865V490Q865 482 857 481V472H878Q875 448 844 461Q828 485 831 519H839V527L821 532H727Q720 532 720 540H706L703 532H632Q622 532 614 542V570H578Q574 571 574 582H615V615H707V555H723V568L770 569V554H783V578L776 581V605H749Q742 605 742 620H818V632H750Q734 635 734 647V674H669L665 680H659V659H595L586 681L577 659H565V705L641 706V690H666V711H759V674H750V668H893V663H962V667H981V692H995V700H914V716H911V728H915V765H865V824H1096V817H1148V895H1143V908H1206V881Q1193 862 1171 882H1163V866H1206V751Q1206 734 1184 735V729H1282V699Q1230 678 1160 702Q1146 706 1124 695C1093 677 1033 685 1030 717H1024V621H997V614H1115V604H1127V613H1270V605H1323V594H1315V581H1273Q1269 559 1235 559H1134Q1102 561 1097 602H1065V585H1072V566H1091V528H1250V452H1258Q1258 422 1253 422H1223Q1207 425 1207 435H1200Q1200 416 1188 416H1108L1102 422H1090V375Q1091 364 1078 363V357H1118L1154 361H1204Q1208 323 1166 338L1161 343H1099L1091 348V211Q1091 190 1071 190',edge)
    outline(c,'M960 399V446H951V565L945 563L940 566L935 563L927 565L920 563L916 565H906V551H894V565H798V579Q804 581 804 596H851Q860 596 860 602V654Q886 654 911 645V613H875V588Q875 579 885 579H954Q973 579 973 596H930V645Q950 644 974 657H981V524Q984 501 1030 503V509Q1088 495 1091 517H1098Q1145 487 1206 516V449H1199V456L1194 458L1188 456L1179 458L1170 456L1165 458L1155 456L1141 458L1137 456L1128 458L1120 456H1107V435H1086V443L1078 441L1069 444L1062 441L1052 444L1041 442H1035V433H960',edge,null)
    // 擦去通路内中空部分，使背景物件透过。
    c.globalCompositeOperation='destination-out'
    path(c,'M953 451L959 449L961 435H1033V446H1088V437H1105V459H1202V451H1204V513Q1145 485 1095 515Q1084 495 1032 506V500Q983 499 979 524V654Q958 642 932 642V598H976Q975 577 954 577H885Q873 577 873 588V615H909V643L862 652V600L854 594H806L801 567H895L896 553H904V568H953Z','#000')
    c.globalCompositeOperation='source-over'
    outline(c,'M959 434H1036M966 433V413L973 399M1000 434V413L995 399M1008 433V399M1249 453L1254 423 M1137 577h12v6h-12Z M1160 576h9v6h-9Z M1195 576h29v9h-29Z M1283 604l3 -22h6l2 22 M1021 614v-13l6 4q7 -35 18 -1l7 -3v13M1032 614v-14l5 -7l5 7v14M1037 583v7',edge,null)
    outline(c,'M915 765V700H994 M928 765V758H978V711H986V729H1061V710H1098V729H1169V735Q1148 735 1148 750V805H1098C1093 767 1028 778 1024 803H1017V765Z',edge,null)
    c.globalCompositeOperation='destination-out'
    path(c,'M930 763V760H980V714H984V731H1063V712H1096V731H1167V733Q1146 734 1146 750V803H1100C1093 765 1027 776 1022 801H1019V763Z','#000')
    c.globalCompositeOperation='source-over'
    outline(c,'M871 824L874 805L882 792L893 805L895 824M877 824V813H886V824M899 824L903 803L912 786L921 803L924 824M907 824V812H915V824M872 804H922M966 824L971 800L979 807L990 786L999 803L1003 824M981 824L984 805H999M1046 824L1039 813L1047 792L1056 813L1050 824',edge,null)
  },{},group)

  add('queens-station','王后驿站站厅','菜单',540,522,192,108,c=>{
    outline(c,'M550 620V599Q558 588 571 598V620Z M574 570H614V541L623 533H702L707 540V615H615V582H574Z','#fff','#424353cd')
    outline(c,'M645 559h33v9h-33ZM645 587h33v9h-33Z','#fff','#11111cb8')
  },{},group)
  for(const [i,x,y] of [[0,1138,351],[1,592,610]]){
    add(i?'west-station':'station',i?'西侧站牌':'北侧站牌','菜单',x-74,y-74,148,148,(c,u,a,p)=>{
      c.translate(x,y)
      const t=Math.sin(Math.PI*u)**2*p
      if(a==='ping'){
        c.globalAlpha=t*.5
        oval(c,0,0,25+u*40,25+u*40,null,'#a3f9ff',3.4)
        c.globalAlpha=1
      }else{
        c.scale(1+.09*t,1+.09*t)
        glow(c,0,0,30+t*14,30+t*14,'#5deeff')
      }
      oval(c,0,0,24,24,'#02031a','#010219',3)
      oval(c,0,0,21,21,linear(c,0,-22,0,20,['#252652','#050822','#010111']),'#fff',2.2)
      path(c,'M-16 12V-4H-13V-15H13V-4H16V12L12 13V4H-12V13ZM-11 -12L-4 -10L0 -4L4 -10L11 -12L3 -12L0 -10L-3 -12Z M-8 -8L-5 -4H-9Z M5 -4L8 -8L9 -4Z','#6fe9ff')
      for(const x of [-7,7])oval(c,x,-5,2,2,'#182051')
    },{pulse:'站点脉冲',ping:'向外扩散'},{link:'map',duration:i?3470:2590})
  }
  for(const [id,label,text,x,y,size,max,dir] of [
    ['region','真菌荒地','Fungal Wastes',960,104,34,254,0],['fog','雾之峡谷','Fog Canyon',524,524,27,127,-1],
    ['queen','王后驿站','Queen’s Station',695,512,22,138,0],['cross','遗忘十字路','Forgotten Crossroads',1231,211,27,222,2],
    ['city','泪水之城','City of Tears',1393,569,27,133,1],['mantis','螳螂村','Mantis Village',1080,755,23,127,0]]){
    add(id,label,'菜单',Math.floor(x-max/2)-9,y-size-11,max+24,size+75,c=>{
      c.shadowBlur=5;c.shadowColor='#020312';c.fillStyle=id==='region'?'#fff2':id==='mantis'?'#fafcbf':'#fff'
      c.font=size+'px "Times New Roman",serif';c.textAlign='center';c.fillText(text,x,y,max)
      if(!dir)return
      c.translate(...(dir===2?[1135,247]:dir===1?[1368,600]:[567,545]))
      if(dir<0)c.scale(-1,1)
      if(dir===2)c.rotate(-Math.PI*.5)
      path(c,'M-18 0H6 M-3 -4Q8 0 -3 5 M2 -8L18 0L2 9Q10 0 2 -8M11 -3L8 0L11 2',null,'#fff',2.4)
    },{},group)
  }
}

// -scene map

// +scene charms
// 护符使用局部的 80×80 绘图坐标。同一枚护符在收藏、装备槽和详情中复用轮廓。
scenes.charms=function(add){
  const ink='#030211', white='#fff', wave=u=>Math.sin(Math.PI*u*2)
  function mirror(c,fn){
    for(const k of [1,-1]){c.save();c.scale(k,1);fn(k);c.restore()}
  }
  function stamp(c,kind){
    const shade=(...colors)=>linear(c,-34,-17,27,27,colors)
    const edge=(s,f,w=2,k=ink)=>path(c,s,f,k,w)
    const blue=shade('#c5d6ff','#0b163c','#597ab4','#0c1835','#6e96d3')
    const rose=shade('#ffe5db','#7b4c6d','#e59daf','#473247','#ffe1d2')
    const brass=shade('#ffedbc','#674553','#24223c','#eda987','#331827')
    const dark=shade('#08091a','#30293c','#060514'),ice=shade('#fff','#7ea8d6','#122748','#ebd9fe')
    const disk=(r,f,s=ink)=>oval(c,0,0,r,r,f,s,2)
    if(kind==='amber'){
      edge('M0 -40L29 -22Q45 0 29 23L0 40L-30 23Q-44 0 -29 -23Z',shade('#ffd67b','#c87511','#ffb13c','#612406','#fb9236'),2,'#fff2c9')
      edge('M0 -24L18 -10L18 12L0 26L-18 12L-18 -10Z',shade('#a24f0d','#fff9b6','#542319','#8d420b'),3,'#fff3b5')
      path(c,'M0 -40V-24M0 40V26M-29 -22L-18 -10M29 -22L18 -10M29 23L18 12M-30 23L-18 12',null,'#fff3b5',2.4)
      glow(c,-9,-19,16,18,'#fff')
      return
    }
    if(kind==='dream'||kind==='wheel'){
      const dream=kind==='dream'
      disk(36,dream?'#441731':ink,dream?'#ffdaae':'#b4c4d1')
      c.shadowColor='#ffcdaa';c.shadowBlur=dream?4:0
      for(let i=0;i<12;i++){
        c.rotate(Math.PI/6)
        if(dream)oval(c,0,-12,12,26,null,'#ffddbf',1.1)
        else edge('M0 -38L5 -25L0 -8L-5 -25Z',rose)
      }
      disk(dream?23:8,dream?null:blue,white);return
    }
    if(kind==='lens'||kind==='eye'){
      disk(39,kind==='eye'?rose:shade('#fff','#457492','#052046','#fff'),'#ffebfc')
      if(kind==='eye'){
        disk(28,rose);disk(11,blue);disk(6,ink)
        path(c,'M-39 -15Q-27 -28 0 -30T38 -18 M-39 11Q-29 6 -24 12 M25 8L38 12 M-29 29Q0 39 32 24',null,ink,2)
      }else{
        const r=rand(192)
        for(let i=0;i<35;i++)oval(c,r()*48-24,r()*46-21,4,7,ice,'#080923',1,-.42)
        glow(c,-20,-23,32,31,'#fffeff')
      }
      return
    }
    if(kind==='guard'){
      disk(39,blue);disk(35,dark);disk(27,brass);disk(22,dark)
      for(let i=0;i<12;i++){
        c.rotate(Math.PI/6);oval(c,0,-36,8,4,ice,ink,2)
        edge('M-6 -5 Q-13 -20 2 -15Q7 -12 1 -11',null,2,'#61677c')
      }
      return
    }
    if(kind==='plume'){
      for(let i=-4;i<=4;i++){
        c.save();c.translate(0,37);c.rotate(i*.23)
        c.scale(1,1-Math.abs(i)*.09)
        edge('M0 0L-8 -53L-4 -56L-3 -76L3 -76L4 -56L8 -53Z',ice);c.restore()
      }
      return
    }
    if(kind==='needle'){
      mirror(c,()=>{for(let i=0;i<4;i++)oval(c,18,16-i*7,23-i,7,brass,ink,1.5,-.43)})
      edge('M-5 -2C-58 -3 -26 -37 0 -36C35 -36 54 -2 5 -2Q2 61 0 40Q-5 38 -5 -2Z',shade('#ffeed9','#968f8b','#ede3cc','#66677c'))
      for(const x of [-15,15])oval(c,x,-14,10,6,ink)
      return
    }
    if(kind==='wing'||kind==='pearl'){
      disk(38,kind==='pearl'?ice:dark)
      mirror(c,()=>{
        for(let i=0;i<5;i++){c.rotate(.23);oval(c,13+i*2,-19,6,20-i*1.8,kind==='pearl'?ice:rose,ink,1.3,.24)}
      })
      if(kind==='pearl'){disk(20,shade('#fff','#9590b0','#fff'));return}
      mirror(c,()=>oval(c,15,19,7,16,rose,ink,2,.69));return
    }
    if(kind==='petal'){
      disk(38,'#eeecf2','#fff')
      mirror(c,()=>{for(let i=0;i<4;i++){c.rotate(.39);edge('M0 13Q-9 0 0 -34Q13 -7 0 13',ice,1.2)}})
      return
    }
    if(kind==='seal'){
      disk(36,dark)
      c.rotate(-.7)
      for(let i=0;i<4;i++){c.save();c.translate(0,-21+i*13);edge('M-32 0Q0 12 32 0L25 13Q0 26 -23 16Z',brass);c.restore()}
      edge('M-4 35V-37H4V35Z',ice);return
    }
    if(kind==='scarab'||kind==='halo'){
      disk(38,dark)
      mirror(c,()=>{
        for(let i=0;i<9;i++){c.rotate(.37);oval(c,0,-35,7,4,rose,ink,1.6)}
        if(kind==='scarab')oval(c,14,-31,13,5,ice,ink,2,-.74)
      })
      if(kind==='scarab'){
        disk(23,blue)
        oval(c,0,-16,14,13,ice,ink,2)
        for(const x of [-7,7])oval(c,x,-14,4,6,ink)
        for(let j=0;j<6;j++){c.rotate(Math.PI/3);oval(c,0,16,9,6,ice,ink,2)}
        disk(9,ice);return
      }
    }
    if(kind==='crest'||kind==='heart'||kind==='thorn'){
      disk(37,dark)
      mirror(c,()=>{
        for(let j=0;j<4;j++){
          c.save();c.translate(0,8*j);c.scale(1-.11*j,1)
          edge('M1 16Q1 -34 31 -28Q40 -24 38 -4Q32 -24 1 16Z',kind==='crest'?brass:kind==='thorn'?rose:blue)
          c.restore()
        }
      })
      if(kind==='heart')edge('M0 37L-23 1L0 -36L23 1Z M0 -36V31',rose)
      return
    }
    if(kind==='halo')c.scale(.8,.8)
    const shell=kind==='halo'?shade('#acffff','#157cb9','#121342','#57c1ff'):blue
    disk(39,shell)
    mirror(c,()=>{
      edge('M1 33C31 35 42 17 33 -9Q29 -33 11 -29L6 -20Q15 -12 8 -1Q0 7 1 33Z',shell)
      edge('M1 30Q25 32 17 8Q10 -1 1 0Q-4 9 1 30Z',shell)
      edge('M0 15C27 26 42 -10 23 -25Q23 -4 7 2Q2 4 0 15Z',shell)
      path(c,'M28 -16C36 10 16 15 4 12 M16 24Q27 24 31 19',null,'#bbd7ff9c',1.8)
    })
    edge('M-17 -34Q-1 -45 17 -34C21 -14 11 4 0 4 Q-18 0 -17 -34Z',linear(c,-17,0,17,0,['#0c2453','#7198d8','#1e386c','#162c55','#7d9edf','#0c2145']))
    edge('M-17 -21 Q0 -31 17 -21 M-10 -4Q0 -13 10 -4',null)
  }
  add('interior','休憩处暗景','建筑',0,0,1920,1080,c=>{
    c.fillStyle='#000';c.fillRect(0,0,1920,1080)
    glow(c,907,805,827,724,'#201e1e');glow(c,1540,525,330,355,'#100602')
    for(let i=0;i<8;i++){
      c.save();c.translate(129+210*i,867)
      path(c,'M0 0Q5 -181 101 -237Q201 -178 205 0 M0 0Q6 -292 101 -313Q196 -264 205 0 M0 0V-532M100 0V-239',null,'#040305aa',6)
      c.restore()
    }
    for(let i=0;i<21;i++)oval(c,15+i*87,891,68,16,'#09080a','#030305',6,-.2)
  })
  add('hero','长椅上的小骑士','角色',820,682,158,188,c=>{
    path(c,'M882 783L860 824 L888 820L896 843L904 823L943 836L917 778','#08070a')
    path(c,'M871 749Q855 716 886 717Q859 751 916 746L924 717Q945 723 928 754Q934 799 902 798Q857 793 871 749Z','#252323','#040307',4)
    for(const x of [887,915])oval(c,x,784,8,6,'#020104')
  })
  add('bench','铁艺长椅','道具',752,760,297,132,c=>{
    path(c,'M781 866V820H1005V866M949 813Q995 742 1012 813 M797 815Q789 761 836 802',null,'#030207',11)
  })
  add('divider','收藏区分隔线','菜单',133,451,1032,14,c=>{
    path(c,'M140 458H1158',null,linear(c,150,0,1150,0,['#fff0','#fffd','#fff','#fffc','#fff0']),4)
  })
  const title=(id,s,x,y,w,h,bold=false,center=false)=>{
    add(id,s,'文字',x-5,y-h-6,w+10,h+28,c=>{
      c.fillStyle=white;c.font=(bold?'bold ':'')+h+'px "Times New Roman",serif'
      if(center)c.textAlign='center'
      c.scale(w/c.measureText(s).width,1);c.fillText(s,(x+(center?w*.5:0))*c.measureText(s).width/w,y)
    })
  }
  title('heading','Charms',895,111,119,34,true)
  title('equipped','Equipped',204,223,138,36)
  title('notches','Notches',207,413,92,28)
  title('collection','Collection',207,516,151,36)
  title('propede','Propede Shell',1369,249,232,38,true)
  title('cost','Cost',1409,306,51,28)
  title('desc-1','Protects its bearer with a hard shell while',1208,555,465,27)
  title('desc-2','focusing SOUL.',1208,590,180,27)
  title('desc-3','The shell is not indestructable, and will shatter if',1208,658,548,27)
  title('desc-4','it absorbs too much damage.',1208,692,318,27)
  title('equip','Equip',1628,904,61,25)
  add('equip-key','装备按键','菜单',1698,870,54,54,c=>{
    c.beginPath();c.roundRect(1705,878,39,38,6);c.strokeStyle=white;c.lineWidth=1.5;c.stroke()
    c.fillStyle=white;c.font='22px sans-serif';c.fillText('Z',1718,905)
  })

  for(const [side,left] of [['left',true],['right',false]]){
    const k=left?1:-1,X=left?0:1927
    title('tab-'+side,'Inventory',left?120:1679,108,131,31)
    add('button-'+side,'物品栏切换 '+(left?'左':'右'),'菜单',left?77:1755,43,101,83,c=>{
      const x=left?119:1761
      c.beginPath();c.roundRect(x,50,49,25,4);c.fillStyle=white;c.fill()
      c.fillStyle=ink;c.font='25px "Times New Roman",serif';c.fillText(left?'LT':'RT',x+8,72)
      c.translate(X,0);c.scale(k,1)
      path(c,'M86 100L103 89L97 100L104 113Z M95 88L105 101L94 112',null,white,3)
    })
    add('filigree-'+side,'角花 '+(left?'左':'右'),'菜单',left?56:1561,81,320,925,c=>{
      c.translate(X,0);c.scale(k,1)
      const line=(d,w=4)=>path(c,d,null,white,w)
      line('M97 250C99 232 78 259 100 263C134 260 57 149 111 137C161 126 168 165 301 127 M90 164C158 90 172 174 348 99',4.8)
      line('M90 164 Q142 163 118 145C111 172 149 166 134 156')
      line('M102 467C85 449 136 450 74 518C133 583 89 593 101 570 M109 476Q97 508 123 518Q96 533 110 572M87 497L72 518L87 540L85 519L102 508L109 519L101 531L85 519Z')
      line('M95 830 C78 831 82 801 100 819C116 841 74 869 86 912C107 902 115 924 94 933C73 929 95 906 95 925 M117 953C141 962 128 927 113 939C79 974 150 1004 211 976Q246 959 279 969',5)
      line('M155 980Q110 966 162 971Q168 947 135 945Q134 929 114 930 M89 906Q106 913 117 927Q102 894 122 906Q130 913 121 914 M232 968Q259 962 257 977Q252 986 246 976')
      line('M122 967 Q132 991 187 981 M82 899 L88 911',2)
    })
  }
  add('flourish','标题花饰','菜单',437,79,1038,110,c=>{
    c.translate(955,0);mirror(c,()=>{
      path(c,'M0 152C118 146 113 77 226 112C249 118 274 110 262 98C246 95 252 110 258 105 M119 134C100 121 124 112 177 123Q282 151 306 125C329 91 282 96 290 118Q297 129 300 115C306 163 408 87 464 114',null,white,4.4)
      path(c,'M2 152L12 164L0 173L5 163L0 156 M129 120C200 81 267 184 427 106Q474 95 500 102 M136 113Q110 124 113 111Q116 103 123 112',null,white,3.3)
    })
  })
  add('footer','底部花饰','菜单',648,927,618,78,c=>{
    c.translate(959,0)
    mirror(c,()=>path(c,'M19 969 C101 888 132 1009 230 966 C316 948 290 988 283 976 M24 966C103 933 116 987 171 976Q157 948 160 964 M20 964Q23 985 29 972',null,white,5))
    oval(c,0,965,9,13,null,white,3);path(c,'M-9 961H9M-9 970H9',null,white,3)
  })
  for(const [i,x] of [337,389,439,490,540,589,640,1497,1544].entries()){
    const y=i>6?300:404,lit=i<5||i>6
    add('notch-'+i,'槽位 '+(i+1),'菜单',x-28,y-28,56,56,c=>{
      if(lit)glow(c,x,y,22,22,'#fff')
      oval(c,x,y,9,9,lit?'#eee':'#131e2d',lit?'#d9d9e1':'#212f41',3)
      oval(c,x,y,4,4,lit?white:'#040408',lit?'#bebeca':'#131523',2)
    })
  }
  const selected={equip:'装备脉冲',glint:'高光扫过'}
  function item(id,kind,x,y,s,lit,active=false){
    const b=Math.ceil(54*s)
    add(id,kind?'护符 · '+kind:'空位 '+id,'菜单',x-b,y-b,b*2,b*2,(c,u,a,p)=>{
      c.translate(x,y);c.scale(s,s)
      if(!kind){
        const rim=linear(c,0,-15,9,15,['#26232a','#414047','#262427'])
        oval(c,0,0,16,16,rim,'#040506',2);oval(c,0,0,9,9,'#212023','#050505',3);return
      }
      c.globalAlpha=lit?1:.55
      if(active){
        const t=p*Math.sin(u*Math.PI)**2
        if(a==='equip'){c.scale(1+.078*t,1+.078*t);glow(c,0,0,43,43,'#99cafe')}
        stamp(c,kind)
        if(a==='glint'&&t){
          c.globalCompositeOperation='source-atop'
          c.globalAlpha=Math.min(1,t)
          c.rotate(.35)
          const x=u*130-65
          c.fillStyle=linear(c,x-12,0,x+12,0,['#fff0','#bcdcffb8','#fff0'])
          c.fillRect(x-12,-46,24,92)
        }
      }else stamp(c,kind)
    },active?{glint:selected.glint,equip:selected.equip}:{},{link:active?'shell':'',duration:2620})
  }
  for(const [i,k] of ['scarab','amber','crest',null].entries())item('worn-'+i,k,256+i*109,312,k?1.12:.94,true)
  add('selection','选中角标','菜单',560,506,160,165,(c,u,a,p)=>{
    c.translate(640,589);const v=wave(u)*p
    glow(c,0,0,75,75,'#729befa6')
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2)
      c.save();c.translate(2*v,2*v)
      path(c,'M33 61C19 55 27 71 44 58Q62 51 50 50Q46 66 62 59Q50 38 62 31Q68 38 59 37',null,white,4)
      c.restore()
    }
  },{focus:'焦点闪动'},{link:'shell',duration:1940})
  const rows=[
    ['scarab','wheel',null,'crest','shell','wing',null,null,'halo'],
    ['heart','eye',null,'seal','thorn','plume',null,null,null],
    [null,null,'guard','needle','lens',null,'petal',null,null],
    [null,'amber','dream',null,null,'pearl',null,null,null]
  ]
  rows.forEach((row,j)=>row.forEach((kind,i)=>{
    const x=228+102*i+(j%2?55:0)+(kind==='shell'?4:0),y=589+90*j,id=j+'-'+i
    item(kind==='shell'?'shell':'slot-'+id,kind,x,y,1,!['scarab','crest','amber'].includes(kind),kind==='shell')
    if(['halo','heart','plume','petal','pearl'].includes(kind)){
      add('new-'+id,'未读蓝点 '+id,'光效',x-66,y-54,39,42,(c,u,a,p)=>{
        c.translate(x-46,y-33);c.globalAlpha=.86+.065*wave(u)*p
        glow(c,0,0,18,18,'#548cf7');oval(c,0,0,5,5,'#7fbdff')
      },{spark:'提示闪动'},{duration:2020+i*172})
    }
  }))
  item('shell-large','shell',1487,419,1.51,true,true)
}

// -scene charms

// +scene dialogue
// 古董商店。背景、货架与器物、对话角色、姓名、三行正文和卷叶分隔饰可独立编辑。
scenes.dialogue=function(add){
  const ink='#010217',cream='#fffef4',wave=u=>Math.sin(u*Math.PI*2)
  const pen=c=>(d,f,w=4,s=ink)=>path(c,d,f,s,w)
  const iron=(c,x,y,W,H)=>linear(c,x,y,x+W,y+H,['#e0aaa6','#636185','#222954','#060e31','#29355d','#050516'])
  const column=(c,x,y,h,w)=>{
    const d=pen(c)
    c.save();c.translate(x,y);c.scale(w,h/360)
    d('M-4 360L-7 61L-18 39L-15 32Q-5 15 0 -58Q6 17 14 32L19 38L7 61L6 360Z',iron(c,-16,50,32,0))
    for(let i=0;i<3;i++)oval(c,0,40+i*8,19-i*2,7,iron(c,-13,34+i*8,11,12),ink,3)
    c.restore()
  }
  add('sky','雨城远景','地形',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,55,0,925,['#174270','#345d91','#829fcd','#496799']);c.fillRect(0,0,1920,1080)
    const r=rand(98)
    for(let i=0;i<18;i++)glow(c,1367+r()*566,308+r()*630,r()*52,581,'#e9edf618')
    c.filter='blur(12px)';path(c,'M1550 850L1671 478L1709 558L1828 630L1892 884Z','#17476d69')
  })
  add('rain','窗外细雨','光效',1227,0,693,1080,(c,u,a,p)=>{
    const r=rand(534)
    for(let i=0;i<118;i++){
      const x=1243+r()*677,y=(r()*1420+u*1420)%1420-318
      path(c,'M'+x+' '+y+'v'+(47+r()*271),null,'#d0e6ff19',.6+r()*1.3)
      if(y>824)glow(c,x,y,4,4,'#add0f588')
    }
    c.globalCompositeOperation='destination-in';c.fillStyle='rgba(0,0,0,'+Math.min(1,.56+.23*(p-1))+')';c.fillRect(0,0,1920,1080)
  },{fall:'窗外落雨'},{duration:2530,frames:32})
  add('hall','商店内墙','建筑',0,0,1324,870,c=>{
    c.fillStyle='#010315';c.fillRect(0,0,1300,861)
    glow(c,1040,716,538,522,'#242b58')
    for(let i=0;i<11;i++){
      const y=364+i*50
      path(c,'M-20 '+y+' q159 -88 388 13',null,'#05071c',47)
      for(let j=0;j<4;j++)path(c,'M'+(12+j*88+i%2*18)+' '+(y-74)+'l-12 45',null,'#01010d',4)
    }
    for(let i=0;i<5;i++)column(c,357+i*176,520-i*48,340+i*44,1.2)
    oval(c,156,690,57,59,'#091033',ink,6)
    for(let j=0;j<2;j++){
      c.save();c.translate(156,690);c.scale(j?-1:1,1)
      path(c,'M-4 31Q8 13 15 21Q43 31 25 37 M-2 -23Q2 6 12 -5Q26 -24 14 -27Q8 -20 16 -22M23 -16Q40 -24 35 -4',null,'#343856',6)
      c.restore()
    }
  })
  add('arch','弧形花窗','建筑',922,181,744,697,c=>{
    const d=pen(c)
    d('M1248 851V406Q1461 224 1632 276V852Z',linear(c,1260,655,1632,650,['#b99da7','#ebd2cc','#58618a','#ffded0']),5)
    glow(c,1427,680,259,290,'#ffd8ee9c')
    for(let i=0;i<5;i++){
      c.save();c.translate(0,i*109)
      const b='M1262 485 Q1342 353 1394 412 Q1453 296 1528 407 Q1581 369 1635 287'
      d(b,null,12,'#212749');d(b,null,5,'#795f76')
      d('M1533 521 C1588 480 1580 360 1631 421',null,9,'#151734')
      c.restore()
    }
    column(c,1389,339,519,.84);column(c,1437,562,283,.71);column(c,1278,486,377,1.08)
    c.save();c.translate(1089,333)
    for(const k of [-1,1]){
      c.save();c.scale(k,1)
      for(let i=0;i<5;i++){
        const f='M0 3Q50 -73 181 -44Q87 -32 0 3Z'
        c.rotate(.18)
        d(f,iron(c,162,-60,0,68))
      }
      c.restore()
    }
    c.restore()
  })
  function pot(c,x,y,s,v){
    c.save();c.translate(x,y);c.scale(s,s)
    const d=pen(c)
    if(v===1){
      d('M-12 0Q-18 -26 -5 -33L1 -66L9 -31Q24 -6 12 0Z',iron(c,-11,-3,31,9))
      d('M-13 -31Q-1 -26 12 -32',null,4)
    }else if(v===2){
      oval(c,0,-19,19,23,iron(c,-19,-31,29,9),ink,4,-.56)
      for(let k=0;k<3;k++)oval(c,4-k*5,-29+k*10,4,3,ink,'#da9c90',2)
    }else{
      oval(c,-9,-38,8,7,iron(c,-11,-46,10,12),ink,3)
      oval(c,0,-15,21,21,iron(c,12,-34,-23,30),ink,4)
      path(c,'M-14 -33Q1 -27 17 -4 M-19 -26Q-4 -29 9 4',null,ink,3)
    }
    c.restore()
  }
  for(const [i,X,Y,w,h] of [[0,688,446,170,394],[1,957,381,270,463]]){
    add('shelf-'+i,'藏品架 '+(i+1),'建筑',X-32,Y-45,w+65,h+57,c=>{
      const d=pen(c)
      d('M'+X+' '+(Y+h)+'v-'+(h-135)+'Q'+(X+w*.5)+' '+(Y-111)+' '+(X+w)+' '+(Y+132)+'V840','#070c2d')
      d('M'+X+' '+(Y+132)+'q'+w*.48+' -249 '+w+' 0',null,12,iron(c,X,Y,0,154))
      const r=rand(47+i)
      for(let j=1;j<=5;j++){
        const y=Y+82*j
        d('M'+X+' '+y+'q'+w*.51+' 17 '+w+' 0',null,12,iron(c,X,y-4,w*.14,12))
        for(let k=0;k<Math.floor(w/19);k++){
          const x=X+22+k*16
          if((j===1&&Math.abs((x-X)/w-.5)>.19)||y>837)continue
          pot(c,x,y,r()*.43+.23,k%3===0?1:0)
        }
      }
      column(c,X,Y+101,h-101,1);column(c,X+w,Y+99,h-99,1)
    })
  }
  add('pile','待鉴定的古物','道具',541,533,293,313,c=>{
    const r=rand(79),d=pen(c)
    d('M563 667L790 673L783 698L568 697Z',iron(c,583,660,0,45))
    for(let j=0;j<20;j++)pot(c,585+r()*152,658-r()*45,.5+r()*.52,j===19?2:0)
    column(c,612,669,163,1)
  })
  add('sunbeam','窗光','光效',745,221,1120,837,(c,u,a,p)=>{
    c.globalAlpha=.85+.065*p*wave(u);glow(c,1333,690,497,402,'#adc7ff86')
  },{bloom:'雨中漫光'},{duration:4900})
  add('lemm','古董商勒姆','角色',1062,512,198,239,(c,u,a,p)=>{
    const d=pen(c),f=wave(u)*p
    d('M1097 721Q1119 623 1166 627Q1218 633 1222 726Z',iron(c,1207,632,-20,84))
    c.translate(1161,704)
    if(a==='nod'){c.rotate(.067*f);c.translate(0,5*f)}
    c.translate(-1161,-704)
    d('M1128 647C1144 631 1169 628 1156 598Q1175 603 1177 626Q1208 606 1179 564C1215 588 1214 627 1185 643Q1170 688 1207 718H1095Q1134 690 1128 647Z',linear(c,1179,599,1136,698,['#ebc3b1','#956766','#cc9b94','#a57075']))
    d('M1129 647Q1117 661 1116 695Q1136 697 1129 647Z M1185 646Q1207 630 1211 673L1205 668Q1211 695 1188 704Q1173 691 1185 646Z',linear(c,1180,641,1210,694,['#d4a29e','#65526a']))
    d('M1135 697L1127 715 M1145 701L1141 717 M1151 706V717 M1160 701L1165 717 M1171 700L1182 716',null,3)
    const eye=a==='blink'?1-Math.min(.93,p*Math.sin(u*Math.PI)**18):1
    oval(c,1148,669,7.5,10*eye,'#0a081a',null,0,-.56)
    oval(c,1173,670,4.4,9*eye,'#120d1c',null,0,.17)
    d('M1187 642C1211 616 1200 591 1190 582',null,3,'#f6c8af')
  },{nod:'点头讲述',blink:'眨眼倾听'},{duration:3020})
  add('relic','柜台藏品','道具',984,626,136,135,c=>pot(c,1049,729,1.81,0))
  add('counter','锁扣柜台','道具',856,685,601,182,c=>{
    const d=pen(c)
    d('M885 844L914 725L1095 716L1315 721Q1465 692 1430 838H885Z',iron(c,924,733,364,103))
    for(let i=0;i<3;i++){
      c.save();c.translate(0,i*40)
      d('M898 738Q980 722 1104 761Q1234 714 1432 735',null,5)
      d('M902 743Q965 727 1106 765Q1235 720 1424 738',null,3,'#6970ac6b')
      c.restore()
    }
    for(let i=0;i<18;i++)d('M'+(920+28*i)+' 722l-25 118',null,4,'#0405188e')
    for(let k=0;k<5;k++){
      c.save();c.translate(910+k*76,720)
      d('M-5 16Q-1 -11 74 -3L84 15Z',iron(c,6,-5,0,23))
      c.restore()
    }
    oval(c,1103,792,21,34,iron(c,1084,769,38,18),ink,5)
    oval(c,1103,801,9,20,'#01010b')
    for(let j=0;j<2;j++)d('M1087 '+(807-j*23)+'q16 -15 32 0',null,3,'#9690ab')
    d('M1335 742Q1355 686 1448 747Q1441 772 1335 742Z',iron(c,1375,709,-22,51))
  })
  add('hero','小骑士','角色',1225,693,118,159,(c,u,a,p)=>{
    const d=pen(c)
    d('M1266 811L1266 838L1276 837L1279 816L1288 840H1294L1291 804Z','#010215')
    d('M1266 780L1257 821L1270 810L1297 832L1294 802L1307 796L1292 787Z','#ae8f92')
    d('M1268 788Q1256 818 1272 824L1295 836Q1295 811 1285 795Z','#555571')
    d('M1266 801L1296 822M1268 809L1295 829M1269 792L1295 813',null,2.5)
    c.translate(1282,790);c.rotate(wave(u)*.06*p);c.translate(-1282,-790)
    d('M1265 743Q1265 720 1286 711L1282 719L1286 721Q1274 728 1275 741L1293 746Q1303 733 1299 718L1300 714Q1318 732 1304 755Q1310 800 1277 794Q1247 794 1249 775Q1249 752 1265 743Z','#fffdf7')
    oval(c,1255,764,4.5,9,ink,null,0,.28);oval(c,1275,769,6.5,10,ink,null,0,.29)
  },{listen:'侧耳倾听'},{duration:3590})

  add('floor','店门石阶','地形',0,836,1920,244,c=>{
    c.fillStyle='#000';c.fillRect(0,846,1920,250)
    for(let i=0;i<82;i++)for(let j=0;j<2;j++){
      const x=i*20,y=841+j*15
      path(c,'M'+x+' '+y+'q2 -4 23 1l-5 22h-28Z',iron(c,x,y,0,24),ink,2)
    }
    for(let i=0;i<24;i++){
      const y=844+i*10
      path(c,'M1633 '+y+'H1930',null,linear(c,1672,y,1875,y,['#000','#284775','#6276a0','#143367','#365387']),5)
    }
  })
  add('door','店门剪影','建筑',0,0,1686,920,c=>{
    const r=rand(38)
    path(c,'M0 0H1491Q1681 65 1630 375Q1631 167 1533 442L1514 465L1462 304L1054 206L564 430L0 734Z','#000')
    for(let j=0;j<145;j++){
      const x=r()*1568,h=193+Math.pow(Math.abs(1130-x)/1050,1.4)*359+r()*157
      path(c,'M'+x+' 65l'+(r()*25)+' '+h+'l12 -'+h,'#000')
    }
    for(let j=0;j<6;j++){
      const x=1479+27*j
      column(c,x,j*23-36,180,.5)
      path(c,'M'+(x-11)+' '+(j*23)+'l32 24v190h-32Z','#000')
    }
    path(c,'M452 910L437 585L410 541L455 415L577 413L539 547L548 905Z M1518 908L1517 445L1493 404L1519 285L1563 359L1540 445L1535 908Z','#000')
    for(let j=0;j<3;j++){
      c.save();c.translate(30+455*j,0)
      path(c,'M0 0Q201 65 430 0 M0 13Q200 86 422 13',null,'#07102a',7)
      c.restore()
    }
  })
  for(const [i,x,y] of [[1,717,676],[2,795,640],[3,1380,636],[4,1640,834]]){
    add('finial-'+i,'前景尖顶 '+i,'建筑',x-88,y-21,176,963-y,c=>{
      c.translate(x,y)
      path(c,'M-67 112L-17 96L-4 41L-19 36L0 -13L18 38L5 41L17 96L67 112Z M-18 106L-12 51H13L20 110L45 234H-40Z','#00000b')
      if(i!==3)oval(c,0,22,20,22,'#000005')
    })
  }
  add('veil','文字底色','菜单',0,0,1698,1080,c=>{
    c.fillStyle=linear(c,0,0,0,1080,['#0006','#0007','#0003','#0000','#0001'])
    c.fillRect(0,0,1312,1080)
    c.fillStyle=linear(c,0,0,1698,0,['#000b','#0004','#0000','#0000']);c.fillRect(0,0,1698,1080)
  })
  const group={link:'story'}
  add('flourish','上方卷草','菜单',657,27,615,109,c=>{
    c.translate(962,65)
    for(const k of [-1,1]){
      c.save();c.scale(k,1)
      const f=d=>path(c,d,null,cream,5.4)
      f('M39 16C34 12 48 11 44 23C40 31 21 28 23 12C26 -3 43 -8 44 5 M60 14C51 16 50 7 62 11 C78 29 90 1 118 8 C138 13 128 38 110 30 C99 23 114 13 115 22 M93 15C86 35 71 37 81 21')
      f('M141 15C128 16 132 4 142 7C152 17 131 22 128 23C112 37 156 53 155 23 C155 10 138 10 142 28 M146 16C172 20 197 -12 219 11 Q222 24 207 17 C198 7 184 18 193 29 Q216 34 253 15 C298 8 284 41 276 25')
      c.restore()
    }
    oval(c,0,0,14,20,null,cream,4)
    path(c,'M-11 -9H11M-11 0H11M-10 9H10 M-15 30Q-11 14 0 48Q11 14 15 30 M-8 34L0 48L8 34',null,cream,4)
  },{},group)
  add('response','下方卷草','菜单',738,374,448,99,(c,u,a,p)=>{
    c.translate(962,431+2*p*wave(u))
    for(const k of [-1,1]){
      c.save();c.scale(k,1)
      path(c,'M0 17Q21 -14 12 -16Q6 -17 10 -12 M32 12C24 21 19 -4 52 1Q63 -14 55 0C103 53 130 -22 96 -6Q76 7 122 2Q145 -6 111 -16Q104 -5 117 -4Q192 -23 189 -4Q184 6 181 -4',null,cream,5.5)
      c.restore()
    }
  },{pause:'等待回应'},{link:'story',duration:2310})
  for(const [i,t,w] of [
    [0,"There's a forgotten history hidden in this kingdom's antiques, though",1110],
    [1,'few seem willing to look. Others just come to claw away at the',1021],
    [2,'cracks and ruins.',267]
  ]){
    const y=169+65*i
    add('text-'+i,'对白 '+(i+1),'文字',390,y-46,w+15,66,c=>{
      c.translate(396,y);c.font='41px "Times New Roman",serif';c.fillStyle=cream
      c.scale(w/c.measureText(t).width,1);c.fillText(t,0,0)
    },{},group)
  }
  add('name','勒姆的姓名牌','文字',90,875,404,163,c=>{
    c.fillStyle='#fff'
    c.textAlign='center'
    c.font='small-caps 38px "Times New Roman",serif';c.letterSpacing='10px';c.fillText('Relic Seeker',293,922,350)
    c.font='small-caps 104px "Times New Roman",serif';c.letterSpacing='7px';c.fillText('Lemm',290,1001,251)
  })
}

// -scene dialogue

// +scene blue-cave
// 蓝色洞穴。近景发光花冠与远处的蓝蝶各有独立振幅和周期。
scenes['blue-cave']=function(add){
  const wave=t=>Math.sin(Math.PI*2*t)
  add('shaft','蓝色天井','远景',0,0,1920,1080,c=>{
    path(c,'M0 0H1920V1080H0Z',linear(c,120,0,1736,0,['#030419','#112159','#3183c7','#132155','#070719']))
    glow(c,937,684,746,771,'#87efff')
    glow(c,845,701,584,476,'#90e8ff')
    glow(c,1275,523,368,405,'#229dff')
    glow(c,688,732,242,552,'#9be4f67e')
    path(c,'M0 0H1920V1080H0Z',linear(c,0,-150,0,993,['#000326a3','#00042000','#060c2318']))
    c.filter='blur(29px)'
    path(c,'M662 -12 Q849 323 786 566 Q807 822 688 1119 L822 991 Q866 436 876 -53Z','#060d432e')
    const r=rand(80)
    c.filter='none'
    for(let j=0;j<210;j++)glow(c,r()*1920,r()*1074,71+135*r(),108+164*r(),j%2?'#08225313':'#8feaff0d')
  })
  function stone(c,x,y,w,h,facing,r){
    c.save()
    c.translate(x,y);c.scale(facing*w/65,h/58)
    c.rotate(.28*r()-.2)
    const form='M-52 -39 Q0 -74 39 -39 Q69 -24 54 19 Q40 56 -3 49 Q-55 56 -60 3Z'
    path(c,form,linear(c,-14,-38,51,20,['#040f27','#143776','#174782','#091932','#060922']),'#020619',4)
    for(let j=0;j<5;j++){
      c.save();c.translate(j*13,-5);c.rotate(j*.19)
      path(c,'M-20 -22 Q5 14 -23 45',null,'#060824be',4)
      path(c,'M-27 -26 Q-12 -6 -16 20',null,'#4aa2dc4d',6)
      c.restore()
    }
    c.restore()
  }
  for(const [i,d] of [[0,1],[1,-1]]){
    const x=d===1?0:1176
    add('ridge-'+i,'后侧岩脊 '+(i+1),'远景',x,0,744,1080,c=>{
      const r=rand(331+i)
      c.translate(i?1920:0,0);c.scale(d,1)
      c.globalAlpha=.53;c.filter='blur(12px)'
      for(let j=0;j<10;j++)stone(c,280+r()*162,j*142,157+r()*74,120+r()*81,1,r)
      c.filter='none'
      glow(c,119,500,510,925,'#032150c7')
    })
    add('bluff-'+i,'岩壁 '+(i+1),'地形',x,0,744,1080,c=>{
      const r=rand(114+i)
      c.translate(i?1920:0,0);c.scale(d,1)
      path(c,'M0 0 H348 Q407 212 364 387 Q395 635 334 791 L355 1080H0Z','#010722')
      for(let j=0;j<22;j++){
        const y=-45+j*58,edge=326+48*wave(j*.12)+r()*33
        stone(c,edge-47,y,70+r()*40,54+r()*38,1,r)
        if(j%3===1)for(let l=0;l<11;l++)oval(c,edge+r()*20,y+65*r(),5+2*r(),9,'#0c2758','#010519',3,.55*r())
      }
      const p='M0 0H302 C360 195 269 337 303 463 Q333 626 284 798 L338 1080H0Z'
      path(c,p,linear(c,189,0,300,0,['#010207','#020415','#0215384e']))
      path(c,'M0 0H495V1080H0Z',linear(c,237,0,408,0,['#000','#000000a4','#00000000']))
      if(i)glow(c,280,621,474,711,'#1a488977')
    })
  }
  ;[[1033,48,114,.84],[932,381,175,.78],[701,716,111,1],[1186,716,111,.3],[933,1051,173,.42]].forEach(([x,y,w,a],i)=>{
    add('landing-'+i,'浮岩 '+(i+1),'地形',x-w/2-22,y-18,w+44,111,c=>{
      c.globalAlpha=a
      c.translate(x,y)
      c.scale(w/112,1)
      const r=rand(x)
      path(c,'M-51 10Q-61 62 -13 61 Q37 68 53 33L52 9Z','#05143b','#04092d',4)
      for(let j=-5;j<=5;j++)oval(c,j*7.6,38-7*Math.abs(j)/5,6,23,linear(c,0,14,0,65,['#06132b','#0b2152','#154282']),'#000734',2.4,.1*j)
      for(let j=-4;j<=4;j++)oval(c,j*10,25+r()*6,14,10,linear(c,0,20,0,39,['#0f2861','#020c38','#16397c']),'#000734',2.4,-.3)
      for(let j=-3;j<=3;j++){
        const y=r()*4
        oval(c,j*14,10+y,12,10,linear(c,0,y,0,19,['#5bace3','#144485','#041440']),'#030b31',2.8,.41*wave(j*.23))
        oval(c,j*14-3,5+y,4,2,'#89d8f88a')
      }
      glow(c,-39,4,43,27,'#80ffff45')
    })
  })
  ;[[680,347,68],[796,389,8],[1073,394,8],[834,529,10],[1147,519,10],[497,160,8],[825,758,7],[1141,649,12],[1082,733,13],[1340,643,8],[1029,612,4],[934,720,7],[700,564,7],[589,452,9],[742,695,9],[867,85,9],[1105,623,18],[1299,646,9]].forEach(([x,y,w],i)=>{
    add('spark-'+i,'蓝光 '+(i+1),'特效',x-5*w-14,y-5*w-28,10*w+28,10*w+56,(c,u,a,k)=>{
      c.translate(x+5*k*wave(u),y+11*k*wave(u))
      c.globalAlpha=i?.72-.11*k*wave(u):.14
      glow(c,0,0,5*w,5*w,'#82efff')
      glow(c,0,0,2*w,2*w,'#ccffff')
    },{drift:'微光漂浮'},{duration:2430+i*108})
  })
  function wings(c,s,small){
    glow(c,0,-26,109,107,small?'#00adff9b':'#008bffa3')
    for(const d of [-1,1]){
      c.save();c.scale(d*(1-.28*s),1+.03*s)
      const body=small?'M0 2 C3 -25 22 -83 34 -79 C57 -72 35 -26 16 -7 C65 -38 63 4 16 11 L0 10Z':'M1 4 Q-18 -36 28 -78 C57 -110 70 -52 20 -17 Q54 -10 37 7 Q24 15 7 5 Q9 24 -3 20 L-9 6Z'
      path(c,body,linear(c,0,-85,0,15,['#85fbff','#53dffa','#45b9ff','#51d5ff']),small?'#7afaff':'#1677cd',5)
      path(c,'M4 -27 Q17 -86 41 -80 Q17 -81 4 -27 M3 -1 Q33 -37 37 -6 Q32 -23 3 -1','#e2fdffbb')
      c.restore()
    }
    glow(c,0,-2,48,37,small?'#ebffff':'#80f2ff')
  }
  const moths=[[197,252,1.26,.06,16],[422,163,.76,-.03,6],[452,448,1.14,.13,10],[798,219,1.12,.04,8],[750,1008,.79,0,11],[1116,900,1.03,.1,6],[1652,725,1.51,-.23,8],[1790,616,1.06,-.05,5],[1088,184,.28,0,2],[1493,723,.33,0,2],[1405,812,.4,0,3],[1293,585,.33,-.3,3],[226,1038,.39,.1,2],[909,180,.3,-.4,2],[386,1002,.55,.14,3],[640,911,.3,-.15,2],[1776,947,.33,.23,2],[995,895,.3,.12,2],[940,874,.26,-.1,2],[922,119,.29,-.13,2],[370,302,.28,-.23,2],[833,29,.31,0,3],[783,82,.36,.13,2],[544,20,.3,.15,2],[575,1063,.38,.04,2],[1730,661,.42,-.06,2],[1504,473,.33,-.05,3],[628,611,.3,-.17,2],[1545,927,.26,.09,2]]
  moths.forEach(([x,y,z,a,b],i)=>{
    const pad=132*z+51
    // 远蝶固定离焦，用局部笔刷预绘，播放时只移动和收展。
    const tile=canvasTile(2*pad,2*pad), brush=tile.getContext('2d')
    brush.translate(pad,pad)
    brush.lineJoin=brush.lineCap='round'
    brush.filter='blur('+b+'px)'
    brush.scale(z,z)
    brush.globalAlpha=i<8?.82:.7
    wings(brush,0,true)
    add('wisp-'+i,'洞蝶微光 '+(i+1),'特效',x-pad,y-pad,2*pad,2*pad,(c,u,act,k)=>{
      c.translate(x+9*k*wave(u),y-16*k*wave(u))
      c.rotate(a+.08*k*wave(u))
      c.scale(1-.15*k*wave(2*u),1)
      c.drawImage(tile,-pad,-pad)
    },{fly:'振翅浮游'},{duration:1940+123*i})
  })
  ;[[454,524,.91,.46,350,592],[1455,563,1,-.12,1550,668],[480,793,.95,.76,366,920],[492,872,.66,.84,392,921],[1471,57,.95,.12,1551,-73],[386,850,.6,.42,376,883]].forEach(([x,y,z,angle,bx,by],i)=>{
    add('stalk-'+i,'蓝蝶枝蔓 '+(i+1),'植被',Math.min(x,bx)-22,Math.min(y,by)-21,Math.abs(x-bx)+44,Math.abs(y-by)+45,c=>{
      c.translate(x,y);const w=bx-x,h=by-y
      const stem='M0 0 Q'+(.28*w)+' '+(.82*h)+' '+w+' '+h
      path(c,stem,null,'#0b204b',12)
      path(c,stem,null,'#2366ae',6)
    })
    add('butterfly-'+i,'蓝蝶 '+(i+1),'植被',x-187,y-188,374,350,(c,u,a,k)=>{
      const s=wave(u)*k,t=(1-Math.cos(2*Math.PI*u))*k
      c.translate(x,y)
      if(a==='drift')c.translate(33*s,-17*t)
      c.rotate(angle+.13*s);c.scale(z,z)
      wings(c,wave(2*u)*k,false)
    },{beat:'振翅',drift:'绕枝轻舞'},{duration:1650+i*83})
  })
  caveKnight(add,876,594,.28,'#153560','#5178a8')
  caveGrain(add,.025)
}

// -scene blue-cave

// +scene paintmaster
scenes.paintmaster=function(add){
  stageHall(add,'paint')
  const ink='#1d1232', blue='#211d48', gold='#ffc534', rose='#e71951'
  add('leaves','垂落的花冠','建筑',1480,0,260,329,c=>{
    const r=rand(555)
    for(let i=0;i<142;i++){
      const y=r()*292,x=1593+(r()-.5)*(166-y*.31)
      oval(c,x,y,12,26,linear(c,x-9,y,x+7,y,[i%2?'#9b6256':'#97644a',i%3?'#52394a':ink,ink]),ink,2,(1593-x)*.013)
    }
  })
  add('wing','翼柱','前景',0,0,218,1080,c=>{
    path(c,'M-5 938V-4H172V498Q238 448 189 572Q235 553 186 652Q226 627 183 791L192 935Z',linear(c,0,0,183,0,['#06051b','#130e32','#06041f','#312146','#080618']),ink)
    for(let i=0;i<4;i++){
      c.save();c.translate(144,565+i*92)
      path(c,'M-28 280Q-40 -58 60 -74Q16 5 0 223L30 282',linear(c,-30,-38,26,0,['#cf7858','#27164a','#01020c']),ink)
      c.restore()
    }
  })
  add('painted-wood','立柱颜料','前景',0,0,205,933,c=>{
    const r=rand(7874)
    for(const [x,y,color] of [[19,201,rose],[54,301,rose],[159,289,rose],[129,66,'#224bc1'],[66,828,'#e7af24']]){
      for(let i=0;i<37;i++)oval(c,x+(r()-.5)*53,y+(r()-.5)*190,r()*7+1,5+r()*52,color+'bb',null,0,(r()-.5)*.5)
    }
    path(c,'M130 518 Q167 415 202 466L180 514Q187 451 130 518M117 671Q149 573 166 582Q155 613 117 671',rose)
  })
  stageFloor(add,false)
  function splash(c,x,y,w,k,color,seed,amount){
    const r=rand(seed)
    for(let i=0;i<amount;i++){
      const t=r(),n=(r()-.5)*2
      oval(c,x+t*w,y+n*k,4+39*r()*(1-.65*Math.abs(n)),r()*10+2,color,null,0,(r()-.5)*.56)
    }
  }
  add('puddles','地面彩渍','前景',92,794,1828,286,c=>{
    splash(c,142,937,666,14,'#a41488',22,91)
    splash(c,315,928,218,14,'#dc073e',66,27)
    splash(c,436,936,346,18,'#d93496',26,49)
    splash(c,908,937,315,17,'#ffd157',44,60)
    splash(c,1425,935,473,17,'#cf196d',52,49)
    splash(c,1490,958,95,26,'#ac153e',71,28)
    splash(c,1639,967,276,13,'#182eaa',65,25)
    splash(c,1777,823,109,7,'#2755dc',28,12)
    c.save();c.translate(842,829);c.rotate(.77)
    splash(c,0,0,99,18,'#ff5484',684,21)
    c.restore()
    c.fillStyle=linear(c,0,922,0,1003,['#03021a00','#04001939','#000002dc'])
    c.fillRect(99,922,1822,100)
  })
  add('easel','支架与画布','道具',1592,565,202,365,c=>{
    const f=(d,color)=>path(c,d,color,ink,4)
    f('M1696 581L1711 586L1769 913L1705 812L1621 921L1714 605L1725 581L1733 586L1708 729L1757 808L1653 839L1628 916L1615 912L1707 677Z',linear(c,1725,800,1750,800,['#7b7088','#1d1646','#483f73']))
    f('M1671 633L1745 582L1751 585L1697 913L1690 920L1707 799L1642 841Z','#414a83')
    f('M1665 636Q1683 648 1727 618L1676 875L1610 841Z',linear(c,1630,797,1698,804,['#df7185','#fb9645','#835080']))
    path(c,'M1673 667Q1672 738 1701 692L1640 830L1652 764L1668 739L1699 643L1687 694Z','#ed4471')
    oval(c,1676,712,6,16,'#ffbe53',null,0,.27)
    path(c,'M1678 838L1760 815L1749 827L1680 851',blue,ink)
  })
  add('painter','绘画大师 · 席奥','角色',1083,488,677,481,(c,u,a,p)=>{
    const s=Math.sin(u*Math.PI*2)*p,t=Math.sin(Math.PI*u)**2*p
    const charge=a==='prepare', lean=(charge?.038:-.054)*t
    const f=(line,fill,w=3.7)=>path(c,line,fill,blue,w)
    f('M1239 838Q1203 892 1210 917L1287 872L1479 880L1540 919Q1545 869 1505 858Z','#d8728a')
    c.translate(1367,885);c.rotate(lean);c.scale(1,1-.036*t);c.translate(-1367,-885)
    f('M1295 752C1277 815 1230 810 1218 870Q1228 884 1252 883Q1352 916 1423 887L1477 886Q1522 883 1511 845L1434 780Z',linear(c,1250,790,1485,886,['#ffb77f','#efab6d','#bb8060']))
    f('M1311 817Q1353 844 1428 830Q1428 859 1402 876L1419 856Q1368 890 1321 853L1356 881Q1320 866 1311 817',null,2.7)
    f('M1305 764Q1315 817 1443 800L1407 761Z','#964c60')
    c.save()
    c.translate(1501,715);c.rotate(.059*s);c.translate(-1501,-715)
    f('M1422 766Q1523 932 1645 879L1660 869L1630 867Q1686 866 1691 839L1653 842Q1655 830 1675 820L1626 824L1650 781Q1614 804 1656 709L1631 729Q1596 768 1608 713Q1566 767 1499 682Z',linear(c,1480,712,1641,894,['#65607f','#4e4e76','#393968']))
    f('M1496 772Q1578 886 1660 863M1510 743Q1579 841 1640 823M1529 715Q1598 817 1644 722M1540 766Q1608 819 1648 776',null)
    c.restore()
    c.save()
    c.translate(1378,720);c.rotate(.033*s+lean);c.translate(-1378,-720)
    f('M1284 773Q1243 709 1303 642Q1257 689 1283 727Q1270 602 1428 593L1491 609L1464 609Q1502 623 1529 661L1519 662L1540 691L1527 691Q1498 801 1393 792Q1323 799 1284 773Z',linear(c,1367,600,1446,792,['#746681','#535177','#434562']))
    f('M1327 721Q1326 744 1335 757Q1381 807 1425 748Z','#fff7ea')
    f('M1332 713C1327 751 1375 754 1397 770Q1415 773 1433 728Z',ink)
    f('M1332 680Q1322 697 1336 724Q1357 755 1398 754Q1459 756 1442 670Q1428 650 1424 665L1376 657Z','#9a455b')
    f('M1377 638Q1364 651 1378 667Q1408 631 1408 648Q1404 686 1424 667Q1429 654 1426 650Q1436 642 1441 677Q1444 735 1390 730C1326 731 1328 651 1377 638','#fffefa')
    f('M1410 668Q1412 691 1420 698M1378 667L1363 685',null,3)
    for(let i=0;i<3;i++)oval(c,1359+9*i,754+i*3,2.5,3,ink)
    c.restore()
    c.translate(1260,750);c.rotate(charge?.104*t:-.115*s);c.translate(-1260,-750)
    f('M1279 688Q1226 692 1182 726L1257 742Q1245 704 1279 688','#d75976')
    path(c,'M1188 726Q1230 691 1244 707Q1227 702 1194 730','#ffb6bf')
    f('M1187 732L1276 747L1186 756Z','#ab7558')
    oval(c,1187,753,19,10,'#514563',blue,3,-.17)
    path(c,'M1195 747Q1162 737 1119 755Q1167 760 1174 756Z',gold)
  },{paint:'挥笔泼彩',prepare:'蓄势'},{duration:2160,link:'paint'})
  add('splash','飞溅的藤黄','特效',49,610,1227,383,(c,u,a,p)=>{
    const r=rand(684),s=Math.sin(u*2*Math.PI)*p,t=Math.sin(Math.PI*u)**2*p
    for(let i=0;i<62;i++){
      let x=247+r()*910,y=744+r()*(93+54*(x/1150)**6)
      x-=s*50*(1-x/1190);y+=t*28*(x/1110)+s*20*Math.cos(i)
      oval(c,x,y,r()*22+5,3+r()*12,x<457?'#df9706':gold,null,0,(r()-.5)*.45)
    }
    for(const [x,y,w] of [[735,755,107],[451,792,75],[740,776,95],[909,806,107],[669,803,63],[996,750,34]])oval(c,x-s*39,y+t*12,w,11,gold,null,0,-.073)
    glow(c,924,787,442,166,'#fff7984e')
  },{spray:'掷彩'},{duration:2160,link:'paint'})
  stageKnight(add,false)
  add('sun','暖色反光','光影',192,0,1560,1080,c=>glow(c,945,540,750,899,'#fff0dc26'))
}

// -scene paintmaster

// +scene moss-charger
scenes['moss-charger']=function(add){
  stageHall(add,'moss')
  const ink='#03100f',hue='#184035'
  const moss=(c,x,y,w,h,seed,dense)=>{
    const r=rand(seed)
    const tuft='M0 10Q-15 5 -10 -2Q-6 -6 -3 1Q-8 -15 1 -12Q7 -11 6 -3Q17 -11 11 3Z'
    const pal=['#070e18','#0c2827','#0a201f','#102e29','#1f4536','#18472e','#243844','#162133']
    oval(c,x,y,w*.91,h*.91,ink)
    for(let i=0;i<dense;i++){
      const a=r()*Math.PI*2,b=Math.sqrt(r())
      const dx=Math.sin(a)*b,dy=Math.cos(a)*b,k=r()*.47+.55
      c.save();c.translate(x+dx*w,y+dy*h);c.scale(k,k);c.rotate((r()-.5)*1.67)
      path(c,tuft,pal[Math.floor(r()*pal.length)],ink,1.7)
      if(dy<-.41&&r()<.25)oval(c,-2,-8,3,3,'#b1d08e88')
      c.restore()
    }
  }
  add('ceiling','苔窟悬岩','远景',787,0,980,213,c=>{
    const r=rand(107)
    for(let i=0;i<81;i++){
      let x=840+828*r()
      const h=27+r()*177*(.51+.45*Math.sin(x/74))
      path(c,'M'+x+' -4 l12 0 -5 '+h+' q-6 7 -7 -'+h,linear(c,x,0,x+7,0,['#01090499','#0a201d40','#0e271da9']))
    }
  })
  add('ivy','左柱藤蔓','建筑',550,0,300,511,c=>{
    const r=rand(740)
    for(let i=0;i<86;i++){
      const y=r()*454,x=684+y*.24+r()*111-64
      c.save();c.translate(x,y);c.rotate(r()*1.47-1.07)
      path(c,'M0 28Q-42 -16 -4 -21Q20 -23 0 28',linear(c,-11,0,11,0,['#0a1415','#123729',ink]),ink,2)
      path(c,'M-3 -19L0 28',null,ink,1.6)
      c.restore()
    }
  })
  add('ivy-right','右柱苔衣','建筑',1905,126,210,390,c=>moss(c,2003,323,73,157,258,475))
  for(const [i,x] of [1066,1225,1523,1744,1926].entries())add('post-'+i,'古旧立柱 '+(i+1),'建筑',x-64,643,128,247,c=>{
    c.translate(x,696);c.rotate((i%3-1)*.063);c.scale(i%3?.6:1,1)
    path(c,'M-28 188L-18 8Q-37 7 -14 -14Q15 -27 26 8L20 9L36 187Z',linear(c,-20,0,18,0,[ink,'#66816a',hue,'#1b3d33',ink]),ink,4)
    path(c,'M-24 7Q-4 -3 26 7M10 9L12 156',null,ink)
  })
  for(const side of [-1,1]){
    add('hedge-'+(side+1),'两侧苔坡','前景',side<0?0:1980,93,side<0?680:520,888,c=>{
      c.translate(side<0?0:2500,0);c.scale(-side,1)
      const r=rand(side<0?624:526)
      path(c,'M0 225L428 474Q528 632 538 908H-21Z',linear(c,0,395,115,753,[ink,'#020405','#091712']),ink)
      for(let j=0;j<6;j++){
        const x=7+r()*446
        path(c,'M'+x+' 838q-23 -294 24 -267q51 22 28 218q21 -330 -45 -254q-45 55 -7 303',linear(c,x,733,x+62,784,[ink,'#193631','#030405']),ink)
      }
      c.translate(0,side>0?108:0);if(side>0)c.scale(.76,.92)
      for(let i=0;i<6;i++){
        const x=i*92
        moss(c,x+21,x*.52+285,137,124,748+i*3,457)
      }
      glow(c,254,577,464,274,'#000000e8')
    })
  }
  add('trails','疾冲残线','特效',390,643,740,231,(c,u,a,p)=>{
    const s=Math.sin(Math.PI*2*u)*p
    c.translate(s*37,0);c.filter='blur(2px)'
    const r=rand(6465)
    for(let i=0;i<12;i++){
      const x=r()*206+507,y=742+r()*67
      path(c,'M'+x+' '+y+'q130 -46 301 -11q-145 -21 -301 11',ink+'ae')
    }
  },{stream:'拉长'},{link:'dash',duration:1510})
  stageShadow(add,true)
  add('charger','大型苔藓冲锋者','角色',733,0,1120,787,(c,u,a,p)=>{
    const s=Math.sin(2*Math.PI*u)*p,t=Math.sin(Math.PI*u)**2*p
    const jump=a==='leap'
    c.translate(1210+(jump?-65*s:6*s),334+(jump?98*t:19*t))
    c.rotate(jump?-.056*s:.068*t)
    c.scale(1-(jump?.018:.119)*t,1+(jump?-.028:.095)*t);c.translate(-1210,-334)
    const edge='#09251c'
    const body=linear(c,1060,145,1156,513,['#24583d','#226e51','#216351','#165147'])
    path(c,'M1085 220Q1170 166 1316 186Q1462 223 1523 302Q1480 337 1372 368Q1349 429 1181 478C1010 534 923 420 1017 296Q1038 248 1085 220Z',body,edge,4)
    // Curled, overlapping tufts following the direction of growth.
    function fronds(x,y,segments,amp,seed,closed){
      const r=rand(seed)
      let line='M'+x+' '+y
      for(const [tx,ty] of segments){
        const len=Math.hypot(tx-x,ty-y),steps=Math.round(len/12)
        const vx=(tx-x)/steps,vy=(ty-y)/steps
        for(let i=0;i<steps;i++){
          const k=amp*(.49+r())*steps/len
          line+=' q'+(vx*1.71+vy*k)+' '+(vy*1.71-vx*k)+' '+vx+' '+vy
        }
        x=tx;y=ty
      }
      path(c,line,closed?body:null,edge,3.3)
    }
    c.save()
    c.translate(1321,310);c.rotate(.032*s);c.translate(-1321,-310)
    fronds(1278,155,[[1351,161],[1425,194],[1472,215],[1491,249],[1552,278],[1588,311],[1566,349],[1538,372],[1461,393],[1418,406],[1385,424],[1291,455],[1201,481]],15,717,true)
    fronds(1360,172,[[1417,203],[1471,273],[1494,337],[1451,394]],13,452,false)
    fronds(1362,187,[[1404,227],[1427,279],[1424,343],[1390,407]],11,417,false)
    fronds(1245,194,[[1283,151],[1328,161],[1362,196],[1377,234],[1405,290],[1413,335],[1381,396],[1348,421]],13,127,true)
    fronds(1161,187,[[1253,152],[1309,164],[1345,220],[1371,286],[1334,322]],11,454,false)
    c.restore()
    fronds(1025,278,[[1065,224],[1147,176],[1238,180],[1301,209],[1334,274]],14,725,true)
    fronds(1036,263,[[1084,217],[1160,219],[1218,238],[1259,293],[1263,339],[1253,395],[1230,432]],11,329,false)
    fronds(1306,284,[[1312,320],[1301,350]],11,275,false)
    fronds(1367,344,[[1371,382],[1332,419]],12,76,false)
    path(c,'M987 418Q966 367 1036 264Q980 360 987 418','#458361')
    for(const [x,y,rx,ry,angle] of [[1012,435,11,31,-.56],[1074,396,21,42,-.33]]){
      oval(c,x,y,rx,ry,'#091e16',null,0,angle)
      oval(c,x+6,y+13,4.5,7.1,'#ffc27a',null,0,angle)
      glow(c,x+6,y+14,14,14,'#ffbd4a44')
    }
  },{leap:'腾跃',curl:'蜷身'},{duration:2630,link:'dash'})
  add('floor','苔藓地毯','前景',0,683,2500,364,c=>{
    const r=rand(805)
    c.fillStyle=ink;c.fillRect(0,852,2500,209)
    for(let i=0;i<126;i++){
      const x=2500*r(),y=x>999&&x<1527?35*r():148*r()
      path(c,'M'+x+' 876q-17 -76 12 -'+y+'q-14 43 -3 '+y,linear(c,x,0,x+8,0,['#030505','#1c3a27',ink]),ink,3)
    }
    for(let i=0;i<22;i++)moss(c,i*124,942-r()*27,166,88,61+56*i,373)
    for(const [x,y] of [[67,831],[810,864],[1650,897],[1850,865],[2185,896],[2479,790]])moss(c,x,y,110,75,x,269)
    c.fillStyle=linear(c,0,860,0,1037,['#00010000','#000000af','#000000']);c.fillRect(0,859,2500,191)
  })
  add('shafts','潮湿的逆光','光影',0,0,2500,1047,c=>{
    glow(c,1327,923,823,362,'#47c27855')
    glow(c,1780,289,793,622,'#b3ffe426')
    glow(c,2494,210,582,950,'#b3ffe433')
    glow(c,128,988,540,699,'#000000cf')
  })
  add('pollen','苔藓孢子','特效',0,0,2500,926,(c,u,a,p)=>{
    const t=2*Math.PI*u,r=rand(131)
    for(let i=0;i<60;i++){
      const x=r()*2530+Math.sin(t)*p*r()*14,y=r()*801+Math.sin(2*t)*p*r()*28,radius=1+r()*3
      glow(c,x,y,4*radius,4*radius,'#fff9ac43')
      oval(c,x,y,radius,radius,'#fffdb7be')
      if(i%7===0)for(let j=0;j<8;j++)oval(c,x,y,radius*.38,radius*3,'#fffcb979',null,0,j*.398)
    }
  },{rise:'漂动'},{duration:5670,frames:36})
}

// -scene moss-charger
return {names,featured,keys:Object.keys(scenes),create(key){if(!Object.hasOwn(scenes,key))throw Error('未知场景');return createStage(key)}}
})()
