// core/compose.js
function prepareItems(scene,catalog) {
  const items=[]
  for(const obj of scene.objects){
    if(obj.visible===false)continue
    const def=catalog[obj.type]
    const opts={...obj,colors:{...scene.style?.colors?.[obj.type],...obj.colors}}
    const moving=def.actions.length>0 && obj.action!=='still' && obj.speed!==0
    items.push({obj,def,opts,moving})
  }
  return items
}

function drawItem(ctx,item,time,bones=false) {
  const {def,opts}=item
  opts.time=opts.action==='still' ? .65 : (opts.offset??0)+time*(opts.speed??1)
  opts.bones=bones
  def.draw(ctx,opts)
}

// A host can draw directly, or pass this prepared composition to Stage.
function createPainter(scene,catalog) {
  const items=prepareItems(scene,catalog)
  function paint(ctx,time=0,bones=false) {
    ctx.save()
    for(const item of items)drawItem(ctx,item,time,bones)
    ctx.restore()
  }
  return Object.assign(paint,{scene,items})
}
;
// core/drawing.js
// Canvas drafting tools. Distances are in scene units, angles in radians.
const Draft = (() => {
  const tau=2*Math.PI
  const point=(x,y)=>({x,y})
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>clamp(x)**2*(3-2*clamp(x))
  const lerp=(a,b,t)=>a+(b-a)*t
  const offset=(p,x,y,a=0)=>point(p.x+Math.cos(a)*x-Math.sin(a)*y,p.y+Math.sin(a)*x+Math.cos(a)*y)
  const vector=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
  const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  function hinge(a,b,u,v,side) {
    const d=Math.max(.001,length(a,b))
    const s=Math.min(u,Math.max(-u,(u*u-v*v+d*d)/(2*d)))
    return offset(a,s,side*Math.sqrt(Math.max(0,u*u-s*s)),vector(a,b))
  }
  function random(seed) {
    let n=seed
    return ()=>{n=Math.imul(1664525,n)+1013904223|0;return (n>>>0)/4294967296}
  }
  const paths=new Map()
  function shape(d) {
    if(d instanceof Path2D)return d
    if(!paths.has(d)){
      if(paths.size>=768)paths.delete(paths.keys().next().value)
      paths.set(d,new Path2D(d))
    }
    return paths.get(d)
  }
  // Call between save and restore to give any asset a local anchor.
  function place(ctx,{x=0,y=0,scale=1,flipX=false},ax=0,ay=0){
    ctx.translate(x,y)
    ctx.scale(flipX ? -scale : scale,scale)
    ctx.translate(-ax,-ay)
    ctx.lineJoin=ctx.lineCap='round'
  }
  function pen(c,ink='#170f0e'){
    c.lineJoin='round';c.lineCap='round'
    function paint(d,fill,wd=2.1,color=ink) {
      const p=shape(d)
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(wd){c.strokeStyle=color;c.lineWidth=wd;c.stroke(p)}
    }
    function spot(x,y,rx,ry,color,rad=0){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,rad,0,tau);c.fill()
    }
    function within(d,fn) {c.save();c.clip(shape(d));fn();c.restore()}
    function at(p,angle,fn,sx=1,sy=1){c.save();c.translate(p.x,p.y);c.rotate(angle);c.scale(sx,sy);fn();c.restore()}
    function grad(x,y,u,v,...stops){
      const g=c.createLinearGradient(x,y,u,v)
      stops.forEach((tone,j)=>g.addColorStop(j/(stops.length-1),tone))
      return g
    }
    function wash(x,y,r,col){
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g
      c.fillRect(x-r,y-r,r*2,r*2)
    }
    function link(a,b,n,fn){at(a,vector(a,b)-Math.PI/2,fn,1,length(a,b)/n)}
    return {paint,spot,within,at,grad,wash,link,
      line:(d,w=1.2,col=ink)=>paint(d,null,w,col),
      fill:(d,col=ink)=>paint(d,col,0)}
  }
  function bones(c,segments) {
    const visited=new Set()
    c.save();c.lineCap='round'
    for(const pts of segments){
      c.beginPath()
      for(const v of pts){c.lineTo(v.x,v.y);visited.add(v)}
      c.lineWidth=5;c.strokeStyle='#2e1815cc';c.stroke()
      c.lineWidth=2;c.strokeStyle='#ffda78';c.stroke()
    }
    for(const p of visited){
      c.beginPath();c.arc(p.x,p.y,3.5,0,tau);c.fillStyle='#ae3921';c.fill()
      c.lineWidth=1.5;c.strokeStyle='#fff1ae';c.stroke()
    }
    c.restore()
  }
  return {place,shape,tau,point,offset,clamp,ease,lerp,length,hinge,pen,random,bones}
})()
;
// assets/workshop-pen.js
// Pen strokes are in manuscript units. Each asset has its own origin and pigment overrides.
function workshopPen(c,opts,ax=0,ay=0) {
  c.save()
  Draft.place(c,opts,ax,ay)
  const ink=opts.colors?.ink??'#100d0c'
  const {paint,fill,line,grad,within,wash,spot,at}=Draft.pen(c,ink)
  const rad=2*Math.PI*((opts.action==='still'? .65:opts.time??0)-.65)/11
  function pivot(x,y,rotation=0,sx=1,sy=1) {
    c.save()
    c.translate(x,y)
    c.rotate(rotation)
    c.scale(sx,sy)
  }
  function end(){c.restore()}
  function hinge(x,y,rotation) {
    pivot(x,y,rotation)
    c.translate(-x,-y)
  }
  // Tapered strokes of a nearly dry brush.
  function scuff(x,y,w,h,angle,color,n=14) {
    pivot(x,y,angle)
    c.fillStyle=color
    c.beginPath()
    for(let j=1;j<=n;j++){
      const u=w*((j*.6180339)%1-.5)
      const v=h*((j*.41421356)%1-.5)
      const a=w/n*(.6+(j*.241)%1), b=h*(.16+(j*.373)%1*.31)
      c.moveTo(u,v-b)
      c.lineTo(u+a,v+b*.4)
      c.lineTo(u,v+b)
      c.lineTo(u-a*.45,v)
    }
    c.fill()
    end()
  }
  // Rafter lines, winding thread and other strokes whose endpoints change.
  function penLine(x,y,u,v,width=1.4,color=ink) {
    c.strokeStyle=color
    c.lineWidth=width
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(u,v)
    c.stroke()
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color)
    g.addColorStop(1,color.slice(0,7)+'00')
    spot(x,y,r,r,g)
  }
  return {c,ink,rad,paint,fill,line,grad,within,wash,spot,at,pivot,end,hinge,scuff,penLine,glow}
}

function workshopBlink(phase,offset) {
  const d=Math.abs(Math.sin(1.5*phase+offset))
  return Math.min(1,.04+10*d)
}

// Local 3/4 view. The upper lash and the brow are separate from the blinking lid.
function workshopEye(p,x,y,width,angle,lids,gaze=1,down=0,mood=0) {
  const {pivot,end,ink,line,paint,fill,spot,c}=p
  pivot(x,y,angle,width/17,1)
  line('M-8 -3Q-2 -9 6 -4',1,'#714432')
  pivot(0,-8,mood)
  fill('M-10 2Q-7 -2 3 -2Q8 -2 10 2L4 1L-3 1L-8 3Z',ink)
  end()
  pivot(0,0,0,1,lids)
  paint('M-8 0Q-1 -7 8 0Q1 4 -8 0Z','#fff4dc',1.16)
  spot(gaze,down-.4,2.95,3.15,ink)
  spot(gaze+.8,down-1.8,.66,.64,'#fff2cc')
  end()
  c.fillStyle=ink
  c.beginPath()
  c.moveTo(-11,-1)
  c.quadraticCurveTo(-2,-10*lids,8,.2)
  c.quadraticCurveTo(-1,-5*lids,-8,1)
  c.closePath()
  c.fill()
  line('M-6 2L-1 3L5 2',.79)
  end()
}
;
// assets/workshop-room.js
function drawWorkshopPlaster(c,o={}){
  const {paint:w,line:l,fill:f,grad:g,end,penLine,scuff}=workshopPen(c,o)
  const wall=o.colors?.wall??'#c9c5c3'
  w('M-4 -4H1925V931L250 927L-4 1011Z',g(0,270,0,821,'#9f948d','#c4bebb',wall,wall,'#b2a79f'),0)
  f('M1 168L250 277L248 928L-2 1010Z',g(-3,310,180,780,'#bbb5b0','#cec8c1','#b9afa8','#aca099'))
  f('M257 310L430 302L450 311L610 311L728 309L757 312L913 309L1000 312L1282 311L1380 313L1566 310L1671 313L1920 310L1920 342L1784 344L1701 342L1532 347L1231 346L950 342L837 345L720 344L554 347L441 340L268 345Z','#91898337')
  l('M247 268L248 926',1.88,'#4d413ccc')
  w('M-4 517L85 523L86 751L-4 759Z','#e2d5b8',2.2,'#645348')
  w('M-4 512L11 516L8 760L-4 761Z','#653f31')
  w('M60 526L85 524V750L62 750Z','#a59c94',1.62,'#53443e')
  w('M-5 484L86 505L87 493Q112 491 123 510Q126 527 102 537L86 539L86 520L-4 506Z','#997457',2.04,'#382922')
  w('M-5 484L99 507L95 518L-5 502Z','#ad8664',1.75)
  l('M98 494Q122 513 96 536M2 511L53 516M19 523L55 527',1.44,'#53443e')
  const rand=Draft.random(148)
  for(let j=0;j<300;j++){
    const x=rand()*1920,y=300+rand()*627
    scuff(x,y,12+rand()*45,8+rand()*38,rand()*.9,j%3?'#fff7ee0c':'#675a5311',17)
  }
  for(const [x,y] of [[77,882],[110,855],[200,811],[342,743],[320,470],[881,390],[942,404],[1880,343],[1830,410]]){
    for(let j=0;j<7;j++)scuff(x+rand()*50-25,y+rand()*40-20,48,33,1.06+rand()*.5,'#fffaf01d',37)
  }
  penLine(12,520,13,756,4,'#443328')
  end()
}

function drawWorkshopFloor(c,o={}){
  const {paint:w,grad:g,end,scuff}=workshopPen(c,o,0,924)
  w('M-3 1006L247 924L1924 925L1924 1085H-3Z',g(42,923,40,1088,'#74645a','#87756b',o.colors?.floor??'#918177'),2.7)
  const r=Draft.random(28)
  for(let j=0;j<130;j++)scuff(250+r()*1660,945+r()*122,31+r()*65,42,1.45,j%2?'#bba49409':'#2f1c180b',26)
  end()
}

function drawWorkshopRafters(c,o={}){
  const {paint:w,line:l,fill:f,grad:g,end,scuff,penLine}=workshopPen(c,o)
  const wood=o.colors?.wood??'#65483c'
  w('M-3 -3H1923V282H252L-3 158Z',g(0,-2,0,280,'#30211b',wood,'#715345','#64493e','#372621'),2.9)
  const rnd=Draft.random(454)
  for(const y of [1,15,24,41,52,66,78,100,123,148,173,193,211,229,246,256,267,281]){
    const x=Math.max(0,(y-149)*1.9)
    penLine(x,y,1921,y+.6,y===41||y===52?3.4:1.79,y<35?'#140e0b82':'#100b0ad6')
    penLine(x+4,y+2.5,1921,y+2,.84,'#cea48960')
    for(let i=0;i<35;i++){
      const start=x+rnd()*(1920-x),length=20+rnd()*86,top=y-3-rnd()*12
      penLine(start,top,Math.min(1920,start+length),top+.4,.8+rnd(),i%3?'#170c0b4d':'#f8cb9a26')
      scuff(start,top,2.65,42,1.56,'#170f0d4b',28)
      scuff(start+20,y,3.8,90,1.56,'#ad978635',25)
    }
  }
  w('M-3 98L285 279L270 296L257 300L245 298L-3 154Z',g(132,175,100,232,'#483027','#6e4d40','#402c23','#271c18'),2.7)
  w('M-4 164L213 290Q226 294 222 306Q219 311 203 303L-4 190Z','#80604d',2.3)
  w('M181 293L196 303L196 386L183 380Z','#7b5b4c',1.7)
  w('M951 52L1022 52L1070 205L1048 217L1015 213Z',g(971,122,1046,93,'#3b261e','#694939','#6b4b3e','#472f26'),2.15)
  w('M1238 51L1327 53L1316 210L1255 209Z',wood,2.4)
  l('M7 113L200 230M15 151L140 231L219 276M93 174L183 232M965 65L1012 184M983 76L1034 196M1017 126L1038 179M1246 61L1258 185M1301 58L1308 151',1.42,'#2115118f')
  end()
}

function drawWorkshopShutter(c,o={}){
  const {paint:w,grad:g,end,penLine,scuff}=workshopPen(c,o)
  const wood=o.colors?.wood??'#714937'
  w('M42 11L345 12L345 229L39 237Z','#e3d7bd',1.85,'#554136')
  w('M21 18H311V28H23Z','#986f56')
  w('M2 19H10L15 4L33 1L35 37L21 46L13 41L9 32H2Z','#95694f')
  w('M34 11H52L51 39H34Z','#4c382b')
  w('M34 40L194 41L194 246L33 248Z',g(33,140,195,129,wood,'#553729','#915c43','#463128',wood),2.55)
  for(let j=0;j<9;j++){
    const x=j*18+38
    penLine(x,43,x-1,246,1.5)
    penLine(x+4,45,x+5,245,1.35,'#b5896b84')
    penLine(x+11,69,x+14,230,.85,'#271915a0')
    scuff(x+5,137,17,105,0,'#efcfb64c',41)
  }
  end()
}

function drawWorkshopClerestory(c,o={}){
  const {paint:w,grad:g,end,scuff,line:l}=workshopPen(c,o)
  w('M1 -42L333 -42L335 59H0Z',g(0,0,332,12,'#a79d90','#e5d8be','#e3d9c5','#d0c3ac'),1.84,'#4d3b31')
  w('M14 -42L156 -41L154 59H15ZM191 -42L316 -42L316 59L191 59Z',o.colors?.light??'#e1d5bc',1.83,'#4f4039')
  w('M154 -42H196V60H153Z','#3d2821',2.5)
  l('M164 -36V24M177 0L180 58M185 10V49',1.45)
  scuff(-5,48,11,26,-.36,'#3527227c',34)
  end()
}

function drawWorkshopRack(c,o={}){
  const {paint:w,line:l,grad:g,pivot,end}=workshopPen(c,o)
  const wood=o.colors?.wood??'#946a51'
  w('M-6 36L210 145Q229 158 220 168L-7 61Z','#79503c',1.85)
  for(let i=0;i<3;i++){
    pivot(i*47,i*39,i===2?-.08:.02)
    for(let j=0;j<4;j++){
      pivot(j*15,j*10)
      w('M13 24L38 10L52 16L3 53L-6 47Z','#704c39',1.9)
      w('M47 27L64 39L4 95L-10 83Z',g(19,56,34,69,'#5b3b2d',wood,'#66412d'),1.88)
      l('M56 32L0 85M23 30L6 37',1.36)
      end()
    }
    w('M27 9L39 1L52 2Q62 40 106 87L96 110Q46 97 27 9Z',g(32,60,75,31,'#3f281d','#93674b','#a87a5c','#704938'),2.47)
    l('M39 5Q49 52 92 93M53 54L67 80L94 102M4 63L20 58',1.55)
    end()
  }
  end()
}

function drawWorkshopStairs(c,o={}){
  const {paint:w,line:l,grad:g,pivot,end,penLine,scuff}=workshopPen(c,o,530,924)
  const wood=o.colors?.wood??'#613e2e'
  w('M551 928L1045 509L1083 527L604 925Z',g(772,724,807,767,'#311d17','#926145',wood,'#402819'))
  l('M568 922L1048 519M595 917L1070 520',1.22,'#a4835a')
  for(let j=0;j<10;j++){
    pivot(534+j*41.1,899-j*34.6)
    w('M0 0L95 1L105 9L0 10Z',g(0,0,94,1,wood,'#744d37','#422d22'),1.8)
    l('M8 7L90 6',1.27,'#2e1914')
    end()
  }
  const beam=g(1038,389,1100,387,'#2f211d',wood,'#774f3d','#322019')
  w('M1038 228H1091L1110 549L1082 550V846L1037 863Z',beam,2.29)
  w('M1234 231H1310L1289 545H1218Z',wood,2.38)
  for(let j=0;j<6;j++){
    const y=290+j*40
    pivot(1050,y)
    w('M-6 0H228L233 24L12 22Z',g(0,0,2,23,wood,'#4f3023','#23150f'),2.77)
    l('M4 5H221M10 15L199 16',1.37,'#170c0a')
    end()
  }
  w('M963 540L1281 537L1281 547L963 546Z',wood)
  w('M1054 253L1079 253L1108 536L1084 539Z',beam)
  w('M1239 248L1258 245L1248 538L1226 537Z',wood)
  l('M1045 266L1048 823M1067 272L1085 504M1091 528L1078 277M1248 263L1236 525',1.74,'#2b1813')
  w('M1007 200L1043 212L1067 206L1310 204L1313 255L1025 256L1013 226Z',g(1010,194,1013,253,'#442c22','#784d38','#5e3929','#492e23'),2.3)
  for(let j=0;j<9;j++){
    const y=216+j*4
    penLine(1021+j,y,1291,y-2,1.28,j%2?'#b7825ca1':'#2e1d159f')
    scuff(1130,y,4,112,1.57,'#c997743a',29)
  }
  w('M1305 141Q1348 146 1317 175L1301 191Z','#52392c')
  w('M1257 144Q1259 124 1274 126Q1314 122 1315 153L1318 822L1255 817Z',g(1250,312,1321,309,'#301916','#64402e','#593b2e','#493025','#271a15'),2.85)
  l('M1266 137Q1286 257 1268 442L1262 558M1279 128Q1283 233 1291 307L1281 497M1302 139Q1314 281 1299 357L1304 517M1283 559L1287 698',1.38,'#af77599d')
  for(let i=0;i<7;i++)scuff(1290,163+i*84,39,77,0,'#a6735427',40)
  end()
}

function drawWorkshopBasket(c,o={}){
  const {paint:w,line:l,grad:g,penLine,end}=workshopPen(c,o)
  const reed=o.colors?.reed??'#c7ac63'
  w('M21 45Q24 -4 48 4Q66 12 45 16Q32 18 37 46L29 39Q30 13 50 11Q30 2 30 41Z',reed,1.55)
  w('M-22 54L34 22Q60 96 54 122L44 134L-35 141Z',g(8,52,50,45,reed,'#ad8f52','#6a482e'),1.68)
  for(let i=0;i<9;i++)penLine(-6,70+i*7,40+i*1.54,50+i*7,1.27)
  w('M-30 49L-1 39L10 97L36 91Q52 134 43 177L26 185L-26 188Z',g(-31,125,48,118,'#584526',reed,'#ae9553'),2.14)
  for(let j=0;j<16;j++){
    const x=-22+j*4
    penLine(x,102,x+5,184,j%3?1.31:2.03,'#34271c')
  }
  for(let j=0;j<5;j++)penLine(-20,108+j*15,41,104+j*15,2.12,'#5e482c')
  l('M-11 41L1 105L40 100M-2 36L6 38L0 47M23 10L29 13M36 7L44 14',1.94)
  end()
}

function drawWorkshopBarrel(c,o={}){
  const {paint:w,line:l,grad:g,end,within,pivot,penLine,scuff}=workshopPen(c,o)
  const wood=o.colors?.wood??'#694434'
  const shape='M-66 0Q-92 -105 -61 -204L58 -204Q92 -109 65 0Z'
  w(shape,g(-78,-112,79,-127,'#432b23',wood,'#40271e',wood,'#996c4c','#422b22'),2.47)
  within(shape,()=>{
    for(let i=-4;i<=4;i++){
      const x=i*14
      c.beginPath();c.moveTo(x,-205);c.quadraticCurveTo(x*1.5,-105,x,0);c.strokeStyle='#281713';c.lineWidth=1.96;c.stroke()
      scuff(x,-105,9,141,0,'#e2bd8c3c',21)
      penLine(x,-198,x*1.14,-82,1.28,'#e6b98b79')
    }
    for(const y of [-186,-25]){
      pivot(0,y)
      w('M-78 0H81V12L-77 14Z','#342119',1.79)
      l('M-71 3H78',1.27,'#e8d9b44e')
      end()
    }
  })
  end()
}

function drawWorkshopChair(c,o={}){
  const {paint:w,grad:g,line:l,end}=workshopPen(c,o)
  const wood=o.colors?.wood??'#644131'
  w('M-56 -2L-34 -97L-20 -96L-39 -2ZM42 -2L22 -95L37 -95L58 -2Z',wood,2.5)
  w('M-39 -31L-36 -46L39 -45L44 -31Z','#573a2b')
  l('M-30 -41L36 -40M-31 -37H39M-29 -91L-50 -5M29 -92L48 -4',1.31)
  w('M-62 -111L59 -110L53 -94L44 -88L-44 -88L-54 -92Z',g(0,-110,0,-88,'#743e2c','#4d3125','#301d13'),2.8)
  w('M-60 -107L-70 -111L-80 -125L-67 -122Q-50 -134 -38 -123Q-3 -118 31 -127L49 -130L61 -121L72 -103L56 -103L53 -112L-42 -111Z',g(-68,-112,62,-123,'#684422','#6d6d2f','#404416','#757231','#ad8536'),2.12)
  l('M-76 -121L-62 -116L-54 -114M62 -118L65 -104M53 -119L53 -112',1.6)
  end()
}

function drawWorkshopSpare(c,o={}){
  const {paint:w,line:l,grad:g,penLine,end}=workshopPen(c,o)
  const wool=o.colors?.wool??'#aaa18e'
  w('M45 -8L260 1L260 6L45 0Z','#b68d55',1.74)
  w('M2 -4L11 -12L27 -8L38 -11L57 -9L74 -16L105 -19L130 -9L132 0L99 12L76 12L53 7L30 5L19 10L7 9Z',g(60,-18,65,14,'#574438',wool,'#e3d9c1','#6b6354'),2.17)
  w('M69 4L237 -5L236 -1L65 11Z','#b4955b',1.77)
  w('M172 -3L195 -5L197 8L172 6ZM202 -10Q216 -18 215 1Q215 17 203 10Z','#d8bd89',2.17)
  for(let i=0;i<6;i++){
    penLine(173+i*4,-3,171+i*4,7,1.49)
    penLine(33+i*6,-10,29+i*5,6,1.69)
  }
  l('M8 4L20 -3L15 6M60 -9L68 -1L71 6M78 -15L91 -4L83 -17M112 -12L96 4M121 -7L114 0M209 -10L211 8',1.79)
  end()
}

function drawWorkshopStove(c,o={}){
  const {paint:w,line:l,fill:f,grad:g,within,end,penLine,scuff,pivot}=workshopPen(c,o)
  const stone=o.colors?.stone??'#b8a89c'
  w('M0 -152H301V0H0Z',g(171,-153,168,0,'#72665e',stone,'#bcafa2','#d4c8ba'),2.23)
  within('M0 -152H300V0H0Z',()=>{
    for(let y=0;y>-160;y-=20){
      penLine(0,y,302,y,1.2,'#5d4942c5')
      for(let i=0;i<=7;i++){
        const x=i*41+(y%40?0:20)
        penLine(x,y,x-1,y-20,1.21,'#53332cb5')
        scuff(x-20,y-10,19,14,1.5,'#f9e9d75f',18)
      }
    }
  })
  w('M36 1V-44Q38 -115 128 -121Q207 -118 206 -45L207 1Z','#a69b8f',1.8)
  l('M44 -64L64 -57M58 -85L79 -74M76 -104L89 -89M102 -118L109 -96M137 -121L137 -99M171 -108L158 -87',1.4)
  f('M53 1V-43Q58 -103 124 -105Q188 -101 187 -39V1Z',g(120,-101,119,0,'#3b3029','#463728','#654f3b','#6e5743'))
  l('M53 1V-43Q58 -103 124 -105Q188 -101 187 -39V1',2.54)
  w('M-2 -150L-5 -166L303 -166V-151Z','#877970',1.87)
  for(let i=0;i<24;i++){
    pivot(6+12*i,-166,Math.sin(i)*.45)
    w('M-8 -3L-4 -13L6 -14L10 -4L6 0L-7 -1Z',i%2?'#503829':'#30211b',1.8)
    end()
  }
  w('M307 -31L292 -223L284 -236L292 -240L300 -227L303 -249L310 -249L307 -229L317 -243L322 -240L310 -218L313 -37L325 -26L323 -20L313 -27L308 -4L301 -4L306 -26L287 -17L286 -23Z','#584132',2.34)
  end()
}

function drawWorkshopFire(c,o={}){
  const {rad,paint:w,grad:g,end,pivot,glow}=workshopPen(c,o)
  const fire=o.colors?.fire??'#f58212'
  const flicker=.52*Math.sin(rad*27)+.36*Math.sin(rad*43)
  glow(0,-18,62+5*flicker,'#ff7a0c39')
  for(let j=0;j<2;j++){
    pivot(-19+j*41,-11+j*21,-.045+.04*Math.sin(19*rad+4*j),1,.98+.099*Math.sin(rad*24+5*j)+.072*flicker)
    w('M-10 0Q-13 -40 4 -61Q13 -45 9 0Q7 -54 -10 0Z',g(0,-59,0,-2,'#fa8405',fire,'#e46f12b4','#eda83000'),1,'#ffb50f')
    glow(1,-33,14,'#ffc20cc4')
    end()
  }
  end()
}

function drawWorkshopPotRack(c,o={}){
  const {paint:w,line:l,grad:g,pivot,end}=workshopPen(c,o)
  const wood=o.colors?.wood??'#79543e'
  for(let i=0;i<2;i++){
    pivot(25+i*346,0,0,i?-1:1,1)
    w('M0 115L-7 3L-3 0L10 1L10 113L3 118Z',wood,2.07)
    w('M-5 117L-16 37L-7 37L7 114Z','#5b392b',1.8)
    l('M-2 7L1 60M-8 62L-1 91',1.35)
    end()
  }
  w('M3 54L396 55L394 62L3 62Z',g(0,53,0,63,'#b08359',wood,'#3d251b'),2.07)
  w('M61 60L60 173L45 191L51 201L61 214L82 191L66 174L65 60L71 60L72 81L77 81L74 55L64 54Z','#8f6948',1.62)
  end()
}

function drawWorkshopKettle(c,o={}){
  const {rad,paint:w,line:l,grad:g,hinge,end,scuff}=workshopPen(c,o)
  hinge(0,0,.015*Math.sin(rad*4))
  w('M-5 -2Q7 -8 7 23L2 31L3 115L-7 118L-6 106L-13 87L-8 86L-3 95L-3 77L-13 64L-11 60L-4 67L-4 55L-13 44L-10 41L-3 50L-3 28L1 21Z','#5d4638',1.9)
  l('M-3 116Q-37 121 -38 177M-2 116Q33 112 33 179',3.8)
  w('M-38 177Q-76 234 -9 236Q75 242 34 177Z',g(-51,212,60,176,'#35251c',o.colors?.iron??'#534036','#352721','#3b2a24'),1.98)
  w('M-48 178L-40 172Q-1 174 42 171L49 177L46 181L39 180Q4 202 -40 182L-47 184Z','#372b23',2.08)
  l('M-35 180Q6 201 36 178M-11 122L6 110M-7 104L4 100',1.95,'#69554a')
  scuff(-30,199,14,22,.31,'#aa9b835d',25)
  end();end()
}

function drawWorkshopPans(c,o={}){
  const {paint:w,line:l,grad:g,pivot,end,scuff}=workshopPen(c,o)
  w('M-30 75L185 74V105L-30 105Z','#74513c',2.3)
  l('M-26 82L123 84M53 96L181 92',1.73,'#2a1e17')
  for(let j=0;j<2;j++){
    pivot(j*77,6-j*4,0,j?1.13:1,1)
    w('M0 63Q-23 63 -26 31Q-25 -1 7 0Q39 0 40 33Q39 65 14 66L10 104L3 104Z',g(-24,18,41,22,'#291e17',o.colors?.iron??'#513d31','#342823'),2.28)
    l('M22 9Q-6 -4 -17 32Q-20 55 9 57Q30 57 34 34Q35 21 22 9Z',1.76)
    scuff(12,28,23,29,.02,'#9c887361',36)
    end()
  }
  end()
}
;
// assets/workshop-visitors.js
function drawWorkshopWorker(c,opts={}){
  const p=workshopPen(c,opts,1804,1080)
  const {rad,ink,paint:w,line:l,fill:f,grad:g,within,pivot,hinge,end,glow,spot,scuff}=p
  const skin=opts.colors?.skin??'#edaf88',cloth=opts.colors?.cloth??'#ded5b8'
  const sway=Math.sin(2*rad),watch=Math.sin(rad),breath=Math.sin(4*rad)
  for(let j=0;j<2;j++){
    pivot(1772+76*j,1079,0,j?.94:1,1)
    w('M-14 -61L10 -58L8 -27L-8 -24Z',g(-13,-35,7,-36,'#d79182','#8b1a22','#5d1116'),2.5)
    w('M-17 -36L13 -39L16 -2L8 -1L-8 0L-14 -2Q-28 4 -53 -3Q-52 -12 -39 -12Q-22 -14 -14 -32Z',g(-31,-18,17,-21,'#dfd1b7','#524233','#442e25','#ab9d87'),2.45)
    w('M-15 -27L-20 -37L-10 -39L-7 -32L12 -39L16 -30L4 -27L-3 -24L-7 -28Z','#655749',2)
    l('M-13 -17L-1 -2M-24 -14L-15 -11M-31 -11L-18 -12M-8 -4L-18 -2M11 -19L15 -6',1.25)
    f('M-48 -7L-41 -11L-33 -9L-36 -7L-29 -3L-39 -7L-46 -4Z','#fff4d9a0')
    end()
  }
  const pants='M1764 829L1855 830Q1865 865 1871 911L1882 997L1865 1030L1846 1028L1839 1034L1822 1032Q1815 1025 1812 1009L1806 944L1790 985L1788 1032L1773 1029L1761 1028L1742 1028Q1732 990 1736 965Q1748 880 1764 829Z'
  w(pants,g(1736,886,1875,881,'#94826d','#504740','#544640','#75685a','#53463a','#a69483'),3.1)
  within(pants,()=>{
    f('M1753 857L1767 879L1751 873L1747 939L1766 926L1776 918L1772 966L1787 1019L1789 1037L1741 1038L1750 1026L1751 1016L1740 1008L1744 991L1753 983L1740 963Z','#3128218f')
    f('M1813 953L1816 990L1812 983L1813 1018L1830 1026L1854 1024L1828 1015L1840 1003L1821 1006L1820 994L1826 978Z','#efe6d483')
    for(const [x,y,r] of [[1758,970,21],[1774,1002,16],[1845,969,21],[1835,890,15],[1848,998,23]]){
      glow(x,y,r,'#743616d7')
      spot(x,y,r*.57,r*.77,'#6f381c76',.3)
      scuff(x,y,17,11,.12,'#3120185c')
    }
  })
  f('M1780 880L1794 887L1803 875L1798 889L1809 944L1805 947L1793 891ZM1746 941L1779 935L1767 917L1784 936L1756 942L1771 961ZM1741 1005Q1751 987 1778 984L1756 995L1788 1009L1753 1001ZM1825 928L1841 909L1858 897L1849 906ZM1840 936L1875 969L1876 987ZM1816 1033L1832 1020L1863 1009L1842 1025Z',ink)
  l('M1771 837L1784 870M1815 850L1831 840L1841 846M1765 911L1784 904M1762 919L1770 914M1755 931L1771 923M1816 889L1837 880M1816 901L1843 886M1781 973L1789 990M1744 1013L1776 1017L1752 1026M1819 1004L1840 995M1820 1010L1854 997M1827 1019L1849 1011',1.72,'#251b18cc')
  // Half coat, open-necked linen and a woven belt.
  hinge(1801,835,.013*sway)
  w('M1750 712L1782 695L1828 697L1869 712L1860 757L1862 811L1855 829L1754 830Z',g(1750,738,1849,801,'#fff5dd',cloth,'#968a76','#c7b79b','#897964'),2.9)
  f('M1758 780L1765 794L1770 783L1778 813L1799 816L1795 806L1812 814L1837 811L1855 800L1857 822L1765 825Z','#67544275')
  f('M1781 761L1797 744L1813 744L1793 750L1802 752L1788 755L1793 763L1787 776ZM1841 782L1858 779L1857 798L1842 806Z','#fff2d996')
  w('M1788 681Q1794 695 1780 704L1790 742L1829 702L1823 680Z',g(1794,686,1809,731,skin,'#f9d9b6','#fff5db'),2.5)
  f('M1785 701L1790 697L1807 697L1796 705L1793 723L1790 708L1787 717Z')
  w('M1834 699L1826 697L1790 736L1786 716L1788 695L1780 701L1778 722L1789 754L1795 743Z','#f2e7cb',1.8)
  w('M1828 718L1844 702L1864 705L1841 720L1840 800L1812 802Q1811 738 1828 718Z',g(1824,708,1831,799,'#e5dcc1','#9d917f','#55453b'),2.6)
  w('M1752 712L1779 696L1768 760L1773 838L1750 840Z',g(1754,702,1756,839,'#f6f2da','#c4b69e','#6c5b4d'),2.4)
  l('M1757 801L1766 778M1816 744L1825 718L1836 710M1802 812L1820 823M1841 784L1857 783M1833 806L1859 806',1.6)
  w('M1771 822L1855 820L1856 833L1816 836L1772 837Z','#39251f',2.7)
  f('M1778 832L1792 824L1812 825L1790 833ZM1807 832L1821 825L1847 823L1835 827Z','#8c5c42')
  // The elbow on the windowside rotates against the folded sleeve.
  hinge(1751,734,.025*breath)
  w('M1751 712L1741 720L1713 761Q1682 797 1694 807Q1724 830 1740 810L1747 788L1750 770Z',g(1702,795,1743,725,'#887c6c','#ded5bf','#fff3de',cloth),2.6)
  w('M1713 761L1744 765L1748 787L1743 809Q1731 822 1704 806Q1692 787 1713 761Z','#b7ac96',2)
  l('M1718 752L1738 753L1746 760M1721 748L1736 747L1746 752M1705 795L1714 799M1740 810L1746 795',1.9)
  hinge(1723,793,.065*sway)
  w('M1720 769L1737 763L1750 743L1771 746L1778 753L1772 770L1767 778L1748 779L1740 796Q1732 817 1715 801Q1704 785 1720 769Z',g(1713,788,1762,762,skin,'#ffe3bf','#f3c49d','#fde5c3'),2.2)
  l('M1741 757L1739 774L1742 782M1755 750L1771 756L1772 761M1754 758L1769 765L1770 771M1751 766L1760 773L1768 774M1715 794L1726 793',1.8)
  f('M1739 771L1747 780L1741 789L1740 781ZM1767 743L1770 751L1766 777L1763 779L1764 755L1749 752L1750 748L1767 751Z')
  end();end()
  hinge(1860,735,-.02*breath)
  w('M1841 720Q1849 703 1867 710L1880 716L1890 740L1905 759L1913 791L1918 808L1906 824L1879 808L1875 799L1862 789L1854 771L1841 757Z',g(1848,732,1895,802,'#fff3df',cloth,'#968d7e','#746958','#e3d9c2'),2.7)
  f('M1860 778L1870 750L1887 738L1878 752ZM1866 779L1879 760L1892 755L1877 766L1869 785Z')
  w('M1876 805Q1891 775 1911 790L1919 809L1907 823L1895 812L1881 819Z',g(1882,788,1903,819,'#817163','#f0e5cd','#9f917c'),2.2)
  l('M1880 802Q1896 782 1911 798M1851 719L1852 747M1872 777L1873 782',1.52)
  hinge(1890,813,.052*watch)
  w('M1881 808Q1894 798 1905 811L1904 826L1889 838L1868 869L1861 872L1859 876L1851 876L1849 872L1846 870L1845 863L1841 858L1848 847L1856 842L1869 836Z',g(1881,806,1860,874,skin,'#fff0cf','#f7d1aa','#f4c39f'),2.25)
  l('M1845 859L1856 859L1869 868M1846 865L1856 864L1866 870M1850 871L1861 871M1848 847L1855 847L1850 853M1866 839L1878 837',1.9)
  end();end()
  hinge(1800,694,.054*watch+.017*breath)
  w('M1773 656Q1765 636 1789 630Q1803 622 1823 635Q1849 642 1840 675L1836 680L1845 676L1840 685L1833 687L1839 693L1828 689L1822 695L1814 693Z',g(1785,628,1815,691,'#af8161','#c59a76','#644432','#7d533e'),2.45)
  w('M1776 642Q1771 659 1773 666L1772 674L1778 685L1781 698Q1787 706 1801 700L1817 693L1823 678Q1835 677 1833 664Q1829 652 1822 662L1821 654Q1809 655 1795 644L1788 648Z',g(1777,664,1824,667,'#ffebce','#ffe4c2',skin,'#d98965'),2.1)
  glow(1809,676,14,'#d75d4b85')
  f('M1775 647L1780 649L1783 656L1795 650L1812 656L1818 666L1818 656L1810 649L1788 639Z','#9e59385c')
  f('M1816 655L1821 659L1818 668L1825 665L1823 674L1826 677L1821 679L1816 689L1818 674ZM1783 657L1780 669L1777 676L1778 665Z')
  const eye=workshopBlink(rad,1.1),look=-2.8+1.06*sway
  workshopEye(p,1802,664,16,.16,eye,look,-.3,.09*watch)
  workshopEye(p,1779,662,8,.17,eye,-1,-.2,-.1)
  w('M1789 663L1783 677Q1781 682 1787 682L1794 679L1790 675','#ffdfbc',1.35)
  f('M1787 680L1792 678L1790 681L1784 683L1781 681Z')
  l('M1799 677Q1804 684 1810 680M1779 688L1786 686L1799 687M1783 691L1791 691L1795 692M1787 698L1789 696M1825 671L1826 663L1829 665',1.38)
  f('M1779 686Q1786 682 1799 686L1805 685L1800 688L1787 686L1780 689Z')
  f('M1772 639Q1790 636 1801 639L1820 646L1828 648L1821 656Q1810 656 1800 649Q1791 655 1776 644Z','#9d7156')
  l('M1774 639Q1779 650 1795 650M1781 635Q1805 644 1820 644M1799 645Q1821 657 1831 650M1832 687L1826 681M1836 679L1831 681',1.58)
  l('M1782 641L1794 645L1806 646M1790 636L1804 639M1810 649L1818 651',1.8,'#f2d3ac')
  end();end();end()
}

function drawWorkshopWindowPainter(c,opts={}){
  const p=workshopPen(c,opts,45,754)
  const {rad,paint:w,line:l,fill:f,grad:g,within,hinge,end,glow}=p
  const cap=opts.colors?.cap??'#9e4436',skin=opts.colors?.skin??'#efbe98'
  const tilt=Math.sin(rad),sway=Math.sin(3*rad)
  within('M13 525L133 525L133 750L13 756Z',()=>{
    hinge(43,739,.02*sway)
    w('M-4 751L-8 694L20 649L55 652Q92 659 86 695L79 756Z',g(13,662,87,752,'#655749','#97836e','#715e4f','#403832'),2.4)
    w('M34 629L67 644L64 666L47 662L25 652Z',g(37,633,56,663,skin,'#fff2d7'),1.95)
    w('M29 648Q52 663 73 663L60 670L39 667L23 658Z','#e1d7bc',1.78)
    l('M63 669L40 739M55 671L42 700M15 675L29 699M59 679L52 701',1.9)
    w('M47 674L69 674L69 678L47 679Z','#9d402e',1.3)
    hinge(48,653,.061*tilt+.032*sway)
    w('M36 597Q20 600 23 610Q18 622 10 620Q8 632 13 635Q-2 660 27 662Q46 668 42 655L76 644Q99 643 101 622L98 603Z',g(14,606,36,661,'#ae7540','#e3b66e','#ae7d48','#754b2b'),2.2)
    w('M47 605L52 600L86 599L96 609L88 626L77 648L69 654L62 652L44 637Q30 628 37 615L43 618Z',g(38,635,86,623,skin,'#ffedd4','#ffdfbf'),1.76)
    glow(57,628,12,'#e183628b')
    const eye=workshopBlink(rad,2.55)
    workshopEye(p,70,616,14,.07,eye,2.6,.55,.04)
    workshopEye(p,88,618,7,.31,eye,1.6,.43,.06)
    l('M81 617L80 624L84 630L77 628L74 629L71 626M62 636Q69 635 77 641L70 640L66 638L62 638M67 643L72 645M57 619L63 626M40 626Q40 617 44 624M41 634L51 639M93 614Q91 626 83 633',1.36)
    f('M49 609L50 619L44 625L44 621L34 620L40 618L42 614ZM76 619L78 614L75 624L77 627Z')
    l('M32 604Q34 614 26 619Q18 622 23 632Q12 645 22 656M53 606Q54 615 39 613Q30 614 32 624Q31 638 24 640Q20 657 37 658M35 627Q35 637 31 638Q24 644 33 649M92 638Q97 633 93 628',1.62)
    w('M24 600L34 595Q26 571 51 575Q84 564 99 585Q103 593 98 601L108 609Q100 611 91 607Q75 600 49 607Q36 612 24 600Z',g(59,571,63,610,'#cb9984','#c47b64',cap,'#73251c'),2.4)
    f('M32 595L51 596L68 585L61 592L55 595L89 593L100 601Q72 594 49 601Z','#53271c')
    l('M32 595Q36 601 66 596Q88 593 99 601',1.54)
    end()
    hinge(43,732,-.057*tilt+.038*sway)
    w('M2 676L38 703L73 710L83 722L77 748Q62 763 41 748L18 728L7 730Z',g(52,705,44,749,'#a08a71','#837365','#654f45','#463529'),2.1)
    w('M55 711L71 708L77 693Q88 672 98 683L106 689L111 699L115 709L103 701L97 702Q80 717 74 711L64 726L54 722Z',g(72,696,108,710,skin,'#ffe5cc','#f5bf96'),1.97)
    w('M50 706L72 711L65 730L49 723Z','#beb5a3',1.7)
    l('M89 688Q102 681 107 691M91 693Q105 687 110 697M95 697Q106 693 110 701M15 700L37 715L40 707M28 707L21 722M37 712L31 732M42 714L36 735',1.49)
    end();end()
  })
  end()
}

function drawWorkshopChild(c,opts={}){
  const p=workshopPen(c,opts,460,1029)
  const {rad,paint:w,line:l,fill:f,grad:g,pivot,hinge,end,glow,spot,penLine}=p
  const skin=opts.colors?.skin??'#f3c399',skirt=opts.colors?.skirt??'#648274'
  const lean=Math.sin(2*rad),reach=Math.sin(5*rad),see=Math.sin(rad)
  w('M416 1029L418 981L470 956L498 976Q509 986 507 1028Z',g(419,1011,503,991,'#384a41',skirt,'#5c756a','#98a183'),2.15)
  f('M417 1029L454 1017L429 1026L465 1024L455 1027L501 1026L505 1021L505 1029Z','#1c231fd4')
  hinge(460,980,.021*lean)
  hinge(486,973,.094*reach)
  w('M484 974L509 997L518 1002L532 1000L535 997L542 998Q546 996 542 993Q553 993 545 988L529 985L518 985L498 972Z',g(516,982,531,1000,skin,'#ffe5c8',skin),1.97)
  l('M527 996L526 992L531 990L541 993M535 993L534 996L540 997',1.35)
  w('M476 947L520 980L507 995L484 978L467 965Z','#e8debf',1.95)
  end()
  w('M403 963Q420 942 445 942L465 937L488 953Q493 978 470 978L424 982L419 989Z',g(460,942,450,986,'#fff5da','#eadfc3','#f2e3c3','#cab89f'),2.1)
  l('M427 979L444 958M455 952L467 961Q478 966 479 958M464 970L474 965',1.23)
  hinge(476,951,.087*lean+.043*see)
  w('M453 951L441 939Q434 911 456 904L481 896Q522 892 520 918L517 941L512 972L505 975L494 953Z',g(479,900,481,965,'#d9a05c','#c27332','#bd5e23','#955124'),2.13)
  w('M458 929L476 912Q498 902 516 921L512 948L501 961Q494 967 477 956Q463 949 462 939L456 937Z',g(466,938,508,932,skin,'#f8dfc2','#ffefd1'),1.61)
  glow(480,946,10,'#d34a3eae');glow(505,952,9,'#d55748a1')
  const eye=workshopBlink(rad,2.41)
  for(const [x,y,size] of [[485,936,1],[505,943,.8]]){
    pivot(x,y,.52,size,eye)
    w('M-6 0Q-6 -6 2 -5Q7 -4 6 1Q5 5 1 5Q-5 4 -6 0Z','#fff8e6',1.35)
    spot(1.9+see,.7,3.32,4,p.ink);spot(2.3,-.6,.8,.8,'#fffce7')
    end()
    l(x===485?'M484 925L490 925L493 929':'M507 935L510 937L510 939',1.87)
  }
  l('M493 944L494 948L491 949M487 953L493 955L496 954M473 920Q468 931 473 936Q477 945 472 948M489 908Q503 910 494 919M499 909Q511 915 504 923M505 910Q518 916 510 926M508 959L511 968',1.55)
  w('M443 946L455 889L488 902Q469 910 452 944Z',g(452,902,470,929,'#f4edd7','#d9cdb5','#fff5dc'),2.04)
  l('M447 926L462 905M452 938L465 921',1.13)
  end()
  hinge(410,977,-.062*reach)
  w('M404 966L398 983Q384 988 389 997L393 994Q392 1005 397 996Q401 1006 402 995Q407 1002 407 995L405 991Q409 989 412 993Q416 990 412 987L419 983Z',g(395,972,409,993,skin,'#fce3c3'),1.75)
  end();end()
  // Fibre pulled taut at wrist height, then falling back onto the floor.
  const y=997+.8*reach
  for(let j=0;j<5;j++){
    c.beginPath()
    c.moveTo(376+j,1028-j*2)
    c.quadraticCurveTo(383,1002,390,y)
    c.quadraticCurveTo(449,1023+j*2+reach*3,535,1009+j)
    c.strokeStyle=j%2?'#ffecccb5':'#c8c5b7c6'
    c.lineWidth=1.52
    c.stroke()
  }
  pivot(536+1.4*lean,1017,.11*lean)
  w('M-13 0L-7 -9L5 -10L16 -15L11 -5L12 3L7 11L1 8Q-14 14 -13 0Z','#b9ac96',1.5,'#f6e6cee8')
  l('M-8 8Q-16 -5 -3 -9M0 7Q-7 1 -3 -4M8 8Q9 1 2 -3Q-2 -6 9 -7',1.5,'#f3e7dcc2')
  end();end()
}
;
// assets/workshop-heads.js
// The five heads swivel at the collar. Each headdress overlaps the temple differently.
function workshopHead(p,i,skin) {
  const {ink,paint:w,line:l,fill:f,grad:g,spot,scuff,glow,rad}=p
  const blink=workshopBlink(rad,.97+.63*i)
  const gaze=1.6+Math.sin(3*rad+i)*1.1
  const eye=(x,y,a,r,s=0,k=gaze)=>workshopEye(p,x,y,a,r,blink,k,.2,s)
  const coif=g(-35,-64,31,-33,'#968975','#ece1bd','#f9f3da','#b9a785','#efe6cb')
  const face=g(-22,-56,28,-20,'#bd7356',skin,'#ffebca',skin,'#d68861')
  function blush(x,y,r){
    glow(x,y,r,'#da57447d')
    scuff(x,y,r*.77,r*.61,.55,'#bb482d40',8)
  }
  if(i===1) {
    // Pulled-back flaxen hair and a low, braided knot.
    w('M-18 -53Q-38 -60 -40 -38Q-40 -19 -24 -11L-12 -16L-8 -48Z','#b58e43',2.5)
    f('M-36 -48Q-40 -27 -24 -21L-29 -16Q-38 -18 -40 -31Z','#ffedc7')
    l('M-29 -47Q-40 -34 -26 -21M-22 -46L-32 -40M-29 -30L-26 -35M-37 -33L-30 -30',1.5)
    w('M-24 -50L-5 -71L23 -66Q29 -49 23 -34L22 -23L13 -10Q8 1 -2 -4Q-16 -9 -22 -22L-25 -30Q-33 -26 -34 -42Q-35 -52 -24 -50Z',face,2.3)
    f('M-23 -42Q-14 -56 16 -57L19 -61L-5 -69L-21 -58ZM-20 -37L-16 -25L-8 -9Q-18 -16 -20 -23Z','#a0513537')
    blush(-8,-34,13)
    l('M-26 -41Q-32 -51 -31 -40L-27 -35M-20 -31L-19 -21',1.1,'#814732')
    w('M-30 -45Q-30 -65 -16 -73Q-5 -81 12 -78Q26 -76 25 -59L21 -54L20 -60Q9 -67 1 -65Q-13 -64 -18 -52L-20 -32L-22 -18L-25 -40Z',g(-28,-67,20,-51,'#d3ae56','#ead284','#b48c40','#8c682f'),2)
    f('M-28 -59Q-10 -78 3 -74L-13 -69L-5 -70L-20 -65L-17 -62L-22 -61Z','#fff3b797')
    f('M-24 -57L-16 -50L-18 -45L-20 -37L-21 -24L-25 -34L-23 -38L-21 -44ZM1 -76Q12 -75 21 -62L13 -68L13 -66ZM-18 -65Q-3 -63 -2 -55Z',ink)
    l('M-24 -56L-18 -54M-20 -61Q-12 -58 -9 -54M-9 -72L2 -63M-2 -70L9 -65M13 -72L19 -64M-24 -19L-23 -29',1.22)
    eye(-3,-39,16,.11,.03,2.7)
    eye(20,-39,10,-.07,-.13,.8)
    f('M12 -43L8 -32L15 -30L15 -27L20 -30Z','#ab503866')
    l('M18 -45Q12 -42 15 -37L17 -30L13 -29L6 -31M9 -27L12 -27',1.42)
    f('M2 -19L7 -21L16 -20L13 -16L8 -15Z','#9f4836')
    l('M0 -20L7 -19L15 -20M5 -15L11 -14L13 -15',1.46)
  } else if(i===2) {
    // Clara: linen wrapped around a bun, cheeks turned towards the yarn.
    w('M-15 -78Q-34 -87 -42 -67Q-50 -43 -27 -24L-17 -17L-5 -69Z',coif,2.4)
    l('M-41 -59Q-37 -71 -22 -75M-37 -38L-28 -31M-34 -33L-25 -27',1.3)
    w('M-23 -40L-11 -69L25 -61L37 -48Q38 -36 26 -25Q22 -17 13 -7Q9 3 0 0Q-11 -3 -22 -24Z',face,2.3)
    f('M-20 -28L-14 -31L-12 -42L-1 -58L21 -54L35 -46L35 -51L15 -66L-15 -70L-25 -29Z','#94543886')
    blush(-4,-26,12)
    blush(24,-24,5)
    w('M-23 -25Q-39 -51 -20 -76Q-10 -89 14 -83Q39 -78 40 -52L38 -36Q35 -23 25 -15L20 -14L30 -29L34 -42Q16 -54 -7 -50L-19 -16Z',coif,2.45)
    f('M-27 -37Q-29 -64 -10 -79L-12 -65L-7 -68L-13 -57L-10 -52L-16 -46L-12 -47L-19 -25ZM6 -74L24 -73L35 -63L11 -68Z','#96795773')
    w('M-7 -51L1 -63Q10 -67 38 -57L36 -43Q17 -52 -7 -51Z',g(-3,-53,34,-58,'#f8edce','#e8dab8','#9e886c'),1.85)
    l('M-7 -53L5 -66M25 -61L35 -57M-3 -55L13 -54M-11 -51L-18 -27M37 -42L35 -33',1.08)
    scuff(-17,-54,7,19,.32,'#f5e9bd8a')
    eye(1,-35,17,.23,.11)
    eye(24,-31,12,.12,.28,-1)
    f('M16 -34L13 -24L8 -21L15 -16L19 -17L17 -22Z','#bc5a3e7d')
    l('M22 -37Q16 -36 15 -31L17 -21L13 -20L8 -23M11 -19L13 -20',1.62)
    f('M5 -11L9 -13L15 -10L11 -6L6 -8Z',ink)
    l('M4 -12L10 -11M8 -6L11 -5',1)
  } else if(i===3) {
    // Blue dress. Soft pointed hood tied under the hair.
    w('M-36 -11L-39 -36L-43 -52L-30 -63L12 -65Q40 -60 38 -17L23 -8L-17 -18Z',coif,2.4)
    f('M-23 -60Q-35 -32 -24 -1L-16 -8L-12 -3L-9 -22L19 -17L30 -10L27 -58Z','#3e271e')
    l('M-37 -42Q-28 -34 -31 -14M30 -41L34 -23L29 -21',1.45)
    w('M-18 -41L-8 -60L28 -52L30 -32L27 -19L17 -10Q11 -2 5 -1Q-5 0 -14 -15L-17 -23Q-24 -32 -18 -41Z',face,2.1)
    blush(-9,-22,10)
    blush(22,-24,6)
    f('M-12 -43Q1 -46 20 -48L28 -42L26 -56L-9 -61ZM-18 -30L-11 -17L-7 -11L-5 -7L-9 -11L-15 -14Z','#a1533861')
    eye(0,-32,14,-.08,-.03,3)
    eye(21,-33,10,.02,.08,1)
    f('M12 -36L8 -26L14 -19L18 -21L15 -28Z','#bb63474c')
    l('M17 -38Q13 -38 14 -33L17 -23L14 -22L10 -24M-2 -13Q4 -11 11 -14M2 -9L8 -9',1.32)
    f('M0 -13L9 -13L4 -10Z','#b75340')
    w('M-39 -26L-44 -41L-33 -55Q-25 -79 4 -75L26 -69L35 -54L41 -38L33 -40L32 -21L26 -23L26 -39Q26 -48 15 -49L2 -53Q-7 -53 -13 -42L-17 -21L-23 -15L-30 -19L-29 -29Z',coif,2.3)
    f('M-42 -39L-30 -43L-23 -60L-14 -59L-27 -36L-19 -24L-23 -16L-30 -19L-29 -29L-36 -26ZM7 -69L20 -64L28 -48L15 -54L20 -51L9 -54L12 -59Z','#89755778')
    l('M-33 -27L-25 -45Q-15 -71 -2 -72M-29 -53L-13 -69M-42 -39L-35 -42L-33 -40M30 -56L34 -49L29 -45M31 -38L32 -30',1.26)
    scuff(-29,-37,13,12,-.65,'#fff0c48b')
  } else if(i===4) {
    // The red spinner looks sternly past her neighbour.
    w('M-35 -13L-43 -34L-56 -31L-48 -41L-57 -40L-47 -50L-58 -55L-49 -76L-15 -97L22 -91L38 -66L53 -45L42 -46L47 -25L30 -33L30 -13Z',coif,2.5)
    f('M-49 -39L-42 -49L-45 -62L-29 -74L17 -67L36 -52L41 -34L26 -31L-27 -19Z','#3d2b22')
    l('M-48 -55L-40 -39L-55 -41M37 -64L49 -47M32 -35L39 -33L37 -26M-51 -38L-43 -34',1.7)
    w('M-28 -54Q-23 -72 4 -71Q29 -65 31 -53L32 -39L29 -20Q21 -12 16 -5L7 -1Q-3 2 -18 -14L-23 -26L-27 -34L-32 -38L-31 -47Z',g(-16,-66,22,-21,'#98513e','#e7aa7b',skin,'#f2cda5'),2.55)
    f('M-24 -41L-17 -36L-26 -28L-22 -21L-13 -20L-6 -9L-5 -7L-16 -12L-23 -20ZM-16 -55L1 -48L12 -45L24 -49L29 -44L28 -60L-14 -65Z','#97442f69')
    blush(-12,-30,10)
    blush(24,-27,6)
    eye(-3,-38,18,-.03,.48,1.9)
    eye(22,-39,13,.13,-.36,1.4)
    l('M-15 -31L-7 -33L-2 -33M17 -33L26 -35M4 -46L8 -42L11 -41M10 -51L13 -46',1.04)
    f('M12 -42L8 -35L3 -29L8 -24L15 -24L18 -28L14 -35Z','#b261407b')
    l('M14 -44L13 -34L19 -28L15 -25L10 -25L6 -28L10 -30M-8 -20L-2 -20L5 -18L14 -19M-9 -21L-12 -17M13 -20L17 -16M1 -14L10 -15',1.65)
    f('M-3 -19L4 -21L12 -18L8 -15L0 -16Z',ink)
    w('M-47 -35Q-47 -83 -17 -91Q11 -104 32 -80Q41 -70 40 -51L35 -34L28 -52Q5 -62 -18 -57L-27 -45L-35 -26Z',g(-12,-90,3,-50,'#e7d7ad','#fff9d9','#d6c796','#f9efd3'),2.65)
    f('M-44 -41Q-47 -72 -27 -79L-34 -66L-30 -69L-34 -54L-27 -61L-37 -36ZM18 -82Q35 -73 38 -58L27 -63L23 -72L20 -70Z','#8f765971')
    w('M-28 -53Q-17 -77 8 -75Q23 -73 32 -64L30 -51Q5 -62 -18 -56L-30 -43Z','#eee6cb',1.85)
    l('M-37 -63Q-20 -94 5 -87L22 -82M-23 -76L3 -77L18 -74M31 -62L36 -54M-35 -57L-42 -49',1.66)
  } else {
    w('M-40 -5L-44 -39L-43 -58L-17 -77L17 -81L33 -58L29 -32L12 -6Z',coif,2.3)
    w('M-20 -49L6 -72L26 -55L27 -27L23 -18L11 -4Q6 2 -3 -5L-17 -20L-21 -38Z',face,2.3)
    f('M-17 -47Q-5 -63 22 -57L20 -61L-2 -72L-12 -65ZM-18 -24L-10 -21L-16 -33ZM25 -39L19 -35L20 -40Z','#c06d497a')
    blush(-10,-28,10)
    blush(21,-32,5)
    eye(-1,-37,16,-.04,.18,2)
    eye(20,-37,11,.18,-.24,1.2)
    f('M10 -37L8 -24L14 -20L19 -24L14 -27Z','#b058397d')
    l('M17 -45Q12 -44 14 -35L17 -25L13 -23L8 -26M-5 -15Q3 -12 12 -15M1 -9L6 -9',1.55)
    f('M-1 -14L12 -14L6 -10Z','#743a2b')
    w('M-18 -16L-26 -25L-33 -53Q-27 -75 -9 -78Q23 -87 31 -65L34 -49L26 -48L22 -58Q19 -66 -1 -61L-13 -52Z','#af5c33',1.6)
    f('M-20 -60Q-15 -79 8 -74L-3 -70L4 -67L-12 -66Z','#edaa69')
    l('M-11 -70L-13 -58M-4 -72L-7 -62M3 -73L1 -62M10 -71L7 -63M19 -69L15 -64M25 -64L20 -62M31 -53L28 -58',1.35)
    w('M-16 -14L-24 -37L-22 -53Q-14 -78 18 -78L-8 -91L-24 -86L-43 -64L-38 -38L-41 -22L-30 -3L-26 -18Z',coif,2.5)
    f('M-36 -65L-17 -85L-29 -59L-24 -56L-27 -38L-34 -18L-32 -38Z','#87735b80')
    l('M-34 -41L-34 -60L-22 -74M-19 -33L-27 -41L-24 -55M-31 -19L-39 -41',1.3)
  }
}
;
// assets/workshop-costumes.js
// Seated skirts are drawn behind the arms. The waist stays fixed under the belt.
function workshopCostume(p,i,cloth,skin) {
  const {ink,paint:w,line:l,fill:f,grad:g,within,scuff}=p
  const fold='#2f211e69'
  const ivory='#e7ddc0'
  const seam=g(-51,0,37,0,'#735033','#d7b973','#bf9c5a','#735737')
  if (i===1) {
    w('M-50 -4Q-61 52 -89 80L-89 105L-63 109L-59 142L-81 226L72 228L70 126L83 88L81 58Q42 43 17 2Z',g(-57,200,62,137,'#89765c','#d5c5a7','#a28c73','#ddba75','#f1d396'),2.95)
    f('M-87 97L-81 64L-54 28L-28 30L-42 71L-65 78L-76 102ZM-69 138L-17 105L14 171L-9 219L-61 218Z','#6c605c88')
    l('M-71 58Q-34 76 -13 59M-88 98L-53 102L-41 91L-22 85M65 224L66 197M78 85L62 66',1.8)
    w('M-49 9L14 7Q40 38 67 51L74 83L66 92L80 172L-7 172L-50 114L-34 68L-20 64Z',g(-32,119,64,75,'#6d2e2c','#bc7164',cloth,'#c46958','#933730'),2.8)
    f('M2 163Q13 144 23 158L34 154L48 164L58 154L68 163L72 157L76 170L9 171ZM-18 71L-17 58L-9 47L-2 57L3 31L-3 20L-24 15Z','#f9bd8280')
    f('M-27 9L-11 36L-9 88L-1 111L-6 62L-15 32L-3 42ZM-7 15L29 51L1 17L1 10ZM7 16Q49 61 50 104L56 112L54 88L62 104L42 49ZM13 16L54 59L65 85L66 73L54 49Z',ink)
    l('M-5 128L-1 87L6 74L7 54M-4 28L23 60L26 76M45 55L52 78L68 89M53 46L63 52',1.6)
    scuff(40,148,47,32,-.6,'#eab09134',26)
    scuff(3,132,13,34,.1,'#fcd39443')
    w('M-64 -79L-37 -81L-24 -94L-5 -92L9 -75L25 -71L35 -64L23 -30L16 8L-32 11L-66 -43Z',g(-64,-18,18,0,'#887447','#d1ac5e','#c4a258','#e8be67','#987445'),2.6)
    w('M-29 -101L-25 -81L-40 -78L-20 -51L1 -45L10 -63L6 -73L1 -76L-3 -94Z',g(-16,-83,3,-61,'#ad644a',skin,'#f8debc'),1.95)
    w('M-47 -79L-34 -81L-29 -71Q-19 -43 2 -64L9 -71L23 -68L18 -16L-4 -11L-27 -20L-40 -18Z',g(-45,-67,21,-21,'#b9ad91','#fff1d2','#d4c8b2','#f3e8c8'),2.2)
    f('M-28 -64L-7 -35L3 -53L-4 -13Z','#373c37')
    f('M-39 -71L-5 -15L-21 -25L-38 -23ZM4 -23L21 -68L11 -53L5 -44Z','#9685667e')
    l('M-36 -75L-30 -61L-8 -39L9 -62M-15 -70L-8 -67L-5 -68M-28 -57L-10 -26M-38 -41L-31 -37',1.53)
    w('M-34 5L18 2L28 10L25 20L-8 13L-39 20Z','#863d34',2.2)
    f('M0 6L20 5L26 14L12 11Z','#e3a18d')
  } else if(i===2) {
    w('M-42 27L-10 14L73 66L78 248L-76 248L-41 99L-79 102L-83 92Z',g(-57,159,64,121,'#c4c6b2','#659176','#3a7567','#172b27','#245448','#599280'),3.1)
    f('M-75 244L-45 125L-21 103L-48 244ZM55 131L72 137L75 242L49 245Z','#faf2d484')
    l('M-79 96L-45 98L-16 77M-56 245L-21 119L-11 97M71 233L69 186',2.35)
    f('M-48 85L-6 69L-51 76ZM-41 108L-11 79L-52 94ZM-33 135L-17 145L-37 126ZM-20 179L-50 152L-28 163Z',ink)
    l('M-39 119L-10 142M-46 136L-23 157M-46 169L-28 179M-61 200L-49 214M-64 221L-51 233',1.5,'#171910b8')
    w('M-47 30L8 16L83 64Q101 79 84 112L85 194L-8 194L-9 88Z',g(-30,141,78,112,'#4c5048','#859083','#b09681',cloth,'#a98d74','#d2c8a9'),2.85)
    f('M10 56Q52 69 80 105L73 95L53 87L63 103ZM11 119L47 137L22 115L43 120ZM13 136L43 151L18 131ZM11 154L23 163L13 145Z','#3126209e')
    f('M-44 33L-22 49L-13 76L-21 49L69 94L0 55L9 54L-7 40ZM55 52L78 75L82 104L86 89L78 69Z',ink)
    scuff(75,148,13,56,-.03,'#fff7d88e',35)
    scuff(35,154,42,39,-.9,'#72534438',28)
    w('M-57 -61L-32 -62L-17 -70L15 -66L39 -54L29 -19L28 29L-41 34L-35 -20L-56 -30Z',g(-42,-34,38,-8,'#ada28f','#806d60','#58493f',cloth,'#968777'),2.67)
    w('M-12 -91L9 -81L4 -61L14 -49L-21 -54L-25 -67Z',g(4,-76,-5,-53,'#b7583b',skin,'#f3d3b2'),2)
    w('M-35 -63L-20 -67L2 -53L7 -60L20 -53L30 -30L16 -31L8 -24L-23 -38L-28 -48Z',g(-19,-65,-9,-33,'#fff1c8','#c4b79e','#e7dbc0'),1.8)
    f('M-31 -61L-21 -53L-7 -53L0 -47L3 -32L-16 -37ZM2 -48L13 -44L17 -32L7 -28Z',fold)
    l('M-28 -44L-15 -53L1 -51L7 -43L11 -31M4 -51L20 -46M35 -50L26 -33L23 -27M-42 -45L-32 -38L-28 -24',1.45)
    w('M-45 21L16 20Q32 19 30 38L26 43L-49 36Z',g(-36,20,23,34,'#392826','#5e4d42','#251d1b'),2.3)
    f('M-49 34L15 27L-7 36L-22 35L-39 29L-46 32Z',ink)
    l('M-15 23L-18 36M11 23L16 28L19 39M-34 25L-21 29L10 30',1.45)
  } else if(i===3) {
    w('M-51 34L29 32L79 118L78 252L-72 254L-49 127L-76 95Z',g(-69,157,47,144,'#ada18b','#f3ebcf','#cec19e','#f0e6c7'),3)
    f('M-61 234L-54 232L-41 221L-59 226ZM-58 215L-53 217L-28 212L-54 209ZM-51 198L-38 207L-31 199ZM-29 223L-23 231L-52 222L-36 222Z','#56483c9c')
    w('M-42 36L-4 31L31 109L17 191L-54 190L-47 128L-80 101Z',g(-74,109,11,94,'#f1ecd8','#9caaad',cloth,'#567085','#505f66'),2.6)
    f('M-61 96L-43 118L-40 131L-32 125L-47 172L-47 129L-67 115Z','#4a454499')
    w('M-36 39L32 38L76 102Q88 124 83 153L86 235L-3 237L-7 153L-12 118Z',g(-15,103,76,170,'#9e9479','#e3d5b1','#fcf6d7','#efe7cc'),2.55)
    f('M-31 45L4 127L-13 77ZM-19 36L28 95L19 77L27 82ZM3 40L43 108L37 106ZM32 38L60 87L50 77ZM15 238L15 151L19 207L21 233ZM60 233L59 138L65 228ZM69 225L74 125L71 207Z',ink)
    l('M6 39L33 78L51 120L58 174M39 116L42 149L42 213M-33 193L-43 253M-25 210L-20 220M-18 40L31 111M2 191L2 220',1.35)
    scuff(-19,166,27,34,-.4,'#e0d0bb4a')
    w('M-56 -56L-37 -53L-22 -59L25 -51L40 -35L27 27L-46 36L-49 5Z',g(-50,0,25,-39,'#3b4247',cloth,'#445565','#708589'),2.67)
    w('M-17 -78L8 -77L13 -64L25 -56L6 -30L-16 -39L-26 -52Z',g(-8,-70,-10,-39,'#a9634d',skin,'#f8d5ac'),2)
    w('M-22 -56L8 -45L16 -56L29 -45L21 0L9 5L-8 2Z',g(-5,-47,7,-8,'#c7bda2','#f9efd0','#a79783'),2.23)
    l('M-5 -38L14 -38L13 -35L-6 -35ZM5 -34L8 -14L4 -24L-1 -9M2 -35L1 -27',1.28)
    w('M-50 22L34 23L35 39L-40 43L-50 34Z','#efe2bf',2.6)
    f('M-44 24L-30 36L-23 24L-15 22L-20 37L4 24L9 25L29 35L14 35L9 39L12 31L-5 26L-11 40L-23 37L-40 33Z','#706352')
    l('M-46 35L-24 37L33 34M-30 24L-26 40M17 24L14 38',1.37)
  } else if(i===4) {
    w('M-47 39L24 35L87 93L77 251L-77 251L-52 136L-80 89Z',g(-63,171,54,151,'#634d3c','#43352d','#987964','#45392f','#a78e73','#45372d'),3.1)
    f('M-57 226L-46 206L-39 231L-22 213L-5 231L25 209L59 222L73 209L74 247L-65 246ZM-53 52L-23 127L-44 113L-79 96Z','#b6aba474')
    l('M-58 66L-34 109L-25 167L-19 250M-77 89L-44 72M-48 142L-61 249M23 206L23 250M60 219L62 248M7 218L9 250',2.22)
    w('M-40 24L29 31L72 72L84 134L77 214L-12 212L-14 107Z',g(-25,87,55,100,'#aa9f86','#ebdfbb','#d0bf9f','#ede6c9'),2.8)
    f('M-35 46L4 104L-12 86L-14 111ZM15 93L44 135L30 109L34 102ZM37 59L59 154L55 113ZM67 90L73 114L67 181L77 138Z',ink)
    f('M-8 135Q17 141 53 131L27 141L3 139L29 145L26 150L9 150ZM26 177L43 182L65 175L53 184Z','#86755887')
    scuff(20,138,35,43,.31,'#fff3d472',25)
    w('M-56 -61L-32 -47L-16 -54L32 -51L55 -24L36 6L31 30L-46 35L-60 -7Z',g(-53,0,21,-48,'#773d2c',cloth,'#a86753','#842d21'),2.75)
    w('M-19 -75L12 -66L26 -55L13 -11L4 -10L-12 -17L-26 -47Z',g(8,-64,-12,-24,'#b7674f',skin,'#ffe9c9'),2.1)
    f('M-22 -54L-14 -48L-13 -26L-20 -24L-12 -20L-8 -18L-14 -16ZM26 -55L20 -33L17 -23L25 -32L17 -13L11 -11Z','#c26b506c')
    l('M-20 -49L-1 -11L24 -43M7 -12L9 -25L6 -35M-35 -40L-14 -8L0 -4L26 -16L35 -50M13 -16L18 -31',1.9)
    w('M-49 24Q-4 32 29 23L34 37Q1 45 -50 38Z','#e2d5af',2.37)
    f('M-48 34L-31 39L-22 40L-12 34L-14 38L6 34L3 30L16 36L27 32L15 38L5 37L0 42L-22 39L-35 42Z',ink)
  } else {
    w('M-55 27L17 14L70 55L68 230L-81 231L-69 115L-89 99Z',g(-75,162,62,109,'#886a4a','#b5a286','#ffedc2','#d0b98f'),2.9)
    w('M-78 211L69 217L68 230L-79 232Z','#e5b64b',2.1)
    f('M-71 220L-1 225L66 221L65 227L-71 228Z','#f6e3a8')
    w('M-47 34L-14 29L26 110L-67 127L-82 93Z',g(-54,64,-1,64,'#7e6d59','#46423c','#76634d'),2.3)
    w('M-35 19L27 17L58 61L69 205L-30 207L-26 171L-45 164L-53 128Z',g(-52,65,65,159,'#968972','#ede4c7','#ddd0ad','#f5eac9','#b09e7b'),2.7)
    f('M-35 16L-14 58L-18 79L-14 117L3 144L-9 111L-2 112L-14 88L-9 47ZM21 19L48 83L30 59L37 72L20 60L8 51ZM58 84L59 170L54 123Z',ink)
    l('M-46 152Q-14 163 -18 155L-30 109M-35 121Q-14 113 1 118Q44 99 59 75M-48 60L-37 118L-17 131L34 104M-23 123L36 204M43 43L41 113L62 206M66 160L64 201',2)
    f('M-36 57L-42 113L-51 66L-58 60L-56 37ZM-26 153L-25 133L-34 124L-48 99L-38 157Z','#544a3da4')
    scuff(-18,161,28,52,.35,'#8a70432e')
    w('M-62 -73L-39 -72L-16 -82L21 -69L37 -46L27 15L32 33L-55 30L-50 -33Z',g(-53,-13,8,-46,'#756654',cloth,'#665240','#b9a58d'),2.7)
    w('M-17 -92L11 -85L20 -67L4 -48L-11 -42L-28 -68Z',g(-5,-76,4,-48,'#df916b',skin,'#f4dcba'),2.1)
    w('M-36 -75Q-20 -44 -3 -57L14 -65L31 -54L12 16L-10 21Z',g(-22,-50,30,12,'#edd688','#e3ab42','#ae6b34'),1.82)
    w('M-30 -78Q-12 -42 16 -69L22 -67Q-3 -22 -38 -69Z','#e5d5b4',2)
    w('M-43 17L33 15L37 24L-48 27Z',seam,2.45)
    l('M-30 17L-24 25L-16 17L-13 25M12 16L25 20',1.25)
  }
}
;
// assets/workshop.js
// Grip at (0,0). Garments use a foot anchor; detached tools use the grip as their origin.
const workshopPatterns = [
  null,
  {hem:228,neck:[-5,-73],elbow:[-88,-5],far:[44,-2],hand:[83,-23],staff:[22,-13,.446,172],cloth:'#b65749',sleeve:'#677e83',wool:'#a39980'},
  {hem:249,neck:[4,-55],elbow:[-95,11],far:[58,17],hand:[104,-21],staff:[24,0,.506,178],cloth:'#705748',sleeve:'#d6c69d',wool:'#a99a81'},
  {hem:254,neck:[-1,-57],elbow:[-92,-1],far:[58,21],hand:[98,-10],staff:[29,-3,.492,161],cloth:'#586b78',sleeve:'#655952',wool:'#a59c88'},
  {hem:252,neck:[5,-46],elbow:[-77,-1],far:[59,15],hand:[93,-3],staff:[25,-4,.502,167],cloth:'#ac6651',sleeve:'#bb674b',wool:'#ce6047'},
  {hem:231,neck:[-1,-73],elbow:[-89,-22],far:[36,3],hand:[77,-3],staff:[30,-9,.471,177],cloth:'#887663',sleeve:'#7e6d5e',wool:'#ce8b2c'}
]
function workshopMotion(p,i) {
  const a=workshopPatterns[i], r=p.rad
  const pull=Math.sin(7*r+i*.82)-Math.sin(i*.82)
  const counter=Math.sin(7*r+i*.82+.97)-Math.sin(i*.82+.97)
  const sway=Math.sin(4*r+i*.72)-Math.sin(i*.72)
  const arc=-.072*pull
  const farArc=.116*counter
  const [ex,ey]=a.elbow,[fx,fy]=a.far,[hx,hy]=a.hand
  const cos=Math.cos(arc),sin=Math.sin(arc)
  const x=ex*(1-cos)+ey*sin,y=ey*(1-cos)-ex*sin
  const u=fx+(hx-fx)*Math.cos(farArc)-(hy-fy)*Math.sin(farArc)
  const v=fy+(hx-fx)*Math.sin(farArc)+(hy-fy)*Math.cos(farArc)
  return {a,pull,counter,sway,arc,farArc,x,y,u,v}
}

function workshopArms(p,i,m,cloth,skin) {
  const {ink,paint:w,line:l,fill:f,grad:g,pivot,hinge,end,scuff,glow}=p
  const {a,arc,farArc}=m
  const [ex,ey]=a.elbow,[fx,fy]=a.far,[hx,hy]=a.hand
  const shirt=i===4?'#b8674c':i===2?'#ebdfbe':i===5?'#e8b642':i===3?'#a59b87':'#76868b'
  const cuff=i===3?'#d5c9b2':i===4?'#c97751':i===5?'#e7b43c':'#e1d5b7'
  const trim=i===4?'#a34830':'#4b4234'
  const sleeve=a.sleeve
  const fore=g(37,-32,55,19,'#574537',shirt,shirt,'#a5866a')
  const handPigment=g(-8,-15,36,8,'#be6b4d',skin,'#f6d8ae','#cc8962')
  // Distant shoulder and elbow. Rotating only the forearm keeps the seam at the joint.
  pivot(fx,fy,0,(fx-8)/43,(fy+59)/68)
  w('M-41 -61L-29 -68Q-21 -54 -8 -48Q-2 -40 12 -29L14 -6Q14 13 -5 12Q-13 9 -18 -4L-36 -31Z',fore,2.45)
  f('M-26 -47L-13 -34L-22 -32L-30 -35ZM-29 -25L-10 -12L-18 -8L-17 -3L-5 9L-17 2Z','#382d255a')
  l('M-31 -45L-21 -38L-13 -36M-33 -34L-20 -28L-6 -29M-25 -21L-14 -14L-5 -14',1.2)
  if(i!==4)w('M-42 -60L-34 -66L-22 -51L-15 -34L-25 -30L-38 -34Z',cloth,1.62)
  end()
  hinge(fx,fy,farArc)
  pivot(hx,hy,Math.atan2(hy-fy,hx-fx),Math.hypot(hx-fx,hy-fy)/61,1)
  w('M-75 -3Q-59 -19 -34 -14L-3 -12L-3 11L-32 16Q-76 21 -75 -3Z',g(-48,-16,-39,18,shirt,cuff,cuff,'#735542'),2.23)
  f('M-64 10L-43 0L-56 14ZM-48 -14L-31 -4L-41 -3L-29 14L-39 15ZM-27 -14L-21 -7L-13 -7L-20 -3L-18 13L-24 14Z','#392b236f')
  w('M-27 -13L-3 -12L-2 11L-26 14Z',cuff,1.62)
  l('M-49 -14Q-55 2 -41 14M-31 -14L-24 -3L-25 14M-13 -10L-11 9',1.42,trim)
  scuff(-56,1,16,22,-.33,'#f6eac545')
  end()
  pivot(hx,hy,i===1?-.23:i===2?-.28:.12)
  w('M-12 -10L2 -11Q11 -17 8 -26Q11 -30 14 -25Q19 -19 15 -13L25 -13L32 -20Q37 -23 40 -20L32 -7Q38 -9 38 -5L28 3L14 9L-10 12Z',handPigment,1.92)
  f('M13 -16L16 -11L31 -14L26 -9L35 -8L20 -2L13 -5L9 4L10 -5Z','#aa553a87')
  l('M31 -7L14 -3L7 -4M16 -11L12 -8L11 -4M24 -13L15 -8M7 -6L4 -8M14 5L23 6M30 -8L24 -7L29 -12M37 -20L34 -17',1.1)
  glow(-2,-1,8,'#ea826247')
  end()
  end()

  // Near shoulder and hanging sleeve.
  pivot(ex,ey,0,(-ex-34)/50,(ey+69)/64)
  w('M-18 -12L19 -67Q33 -81 47 -65Q54 -58 48 -41L29 -6L27 14L-1 16Q-22 12 -18 -12Z',g(17,-70,39,3,'#362d2b',sleeve,sleeve,'#392f28'),2.6)
  f('M-8 -10L16 -23L0 -12L11 -12L8 -4L15 -1L1 6ZM27 -53L33 -43L26 -40L27 -13L16 -4L24 -31Z','#23191b69')
  f('M9 -50L22 -66L17 -43L12 -34L16 -37L4 -18ZM-10 -2L-3 3L-7 11L2 11L-11 15Z','#e9dcbc44')
  if(i===2||i===4||i===3){
    w('M13 -59L25 -74L40 -73Q60 -62 47 -41L34 -27L14 -34Z',i===2?cloth:'#d2c09c',1.97)
    f('M17 -56L32 -69L19 -47L34 -54L18 -34ZM19 -34L32 -41L44 -39L47 -34L38 -26Z','#45302d9b')
    l('M19 -64L32 -72L46 -67M39 -62Q30 -44 17 -40M26 -39L26 -33',1.7)
    if(i===3)l('M19 -61L18 -43L13 -39M21 -59L21 -43L16 -39',2)
  }
  l('M7 -33L18 -21L25 -20M14 -18L24 -13M1 -15L17 -12L28 -1M3 1L14 5',1.35)
  scuff(13,-25,21,21,.35,'#faf1d636')
  end()
  hinge(ex,ey,arc)
  pivot(-27,7,Math.atan2(7-ey,-27-ex),Math.hypot(-27-ex,7-ey)/63,1)
  w('M-79 -8Q-71 -23 -44 -17L-2 -11L4 13L-27 18L-61 16Q-84 10 -79 -8Z',g(-47,-19,-43,19,'#423130',sleeve,sleeve,'#46372e'),2.3)
  f('M-69 10Q-63 -9 -44 -16L-54 -3L-55 -6L-58 12ZM-43 16L-46 11Q-30 7 -32 -14L-24 -13L-26 -5L-22 -7L-26 5L-38 12L-30 15Z','#3c2d276c')
  w('M-29 -14L-5 -12L-1 14L-21 17Q-36 0 -29 -14Z',i===5?'#e4b242':i===3?sleeve:i===4?'#af6044':'#ece1c0',1.88)
  l('M-48 -17Q-58 2 -44 15M-39 -11L-47 -3L-48 9M-24 -14L-26 -10L-25 1L-19 15M-12 -9L-11 10',1.56)
  f('M-65 -6L-52 -14L-62 -2L-61 7L-68 2ZM-24 -10L-14 -3L-17 -2L-23 8Z','#fbf0d34a')
  scuff(-43,-2,15,19,.39,'#d2b0925e')
  end()
  // Four overlapping fingers follow the spindle grip.
  w('M-33 3L-25 4L-17 -8L-11 -13L-5 -13L2 -11L8 -11Q12 -8 7 -6L11 -4Q12 -1 8 0L10 3Q10 6 6 6L6 9Q5 12 1 10L-6 7L-15 7Q-20 15 -31 13L-35 11Z',g(-12,-12,-15,12,'#fae1c2',skin,'#d6815f'),2)
  f('M-14 -9L-15 -3L-18 -3L-16 -8ZM-5 -3L6 3L6 1L4 6L-1 4L-9 3L-14 1L-9 -1Z','#a7563777')
  l('M-9 -8L0 -7L7 -5M-10 -4L-1 -2L8 1M-9 1L-6 1L6 6M-18 -3L-17 -5M-17 2L-14 0M-5 7L-2 7',1.26)
  end()
}

function workshopSpinner(ctx,opts,i) {
  const p=workshopPen(ctx,opts,0,workshopPatterns[i].hem)
  const m=workshopMotion(p,i)
  const {a,sway,pull}=m
  const skin=opts.colors?.skin??'#efb08b', cloth=opts.colors?.cloth??a.cloth
  workshopCostume(p,i,cloth,skin)
  workshopArms(p,i,m,cloth,skin)
  p.pivot(a.neck[0]+.94*sway,a.neck[1]+.61*pull,.044*sway+.022*pull)
  workshopHead(p,i,skin)
  p.end()
  p.end()
}
function drawWorkshopBlonde(c,o={}){workshopSpinner(c,o,1)}
function drawWorkshopClara(c,o={}){workshopSpinner(c,o,2)}
function drawWorkshopBlue(c,o={}){workshopSpinner(c,o,3)}
function drawWorkshopRed(c,o={}){workshopSpinner(c,o,4)}
function drawWorkshopOchre(c,o={}){workshopSpinner(c,o,5)}

function workshopTool(c,o) {
  const p=workshopPen(c,o)
  const i=workshopPatterns[o.seed]?o.seed:1
  const m=workshopMotion(p,i)
  const [x,y,a,len]=m.a.staff
  const angle=a+.025*m.sway
  return {p,m,x,y,len,angle}
}
function drawWorkshopDistaff(c,o={}) {
  const {p,m,x,y,len,angle}=workshopTool(c,o)
  const {paint:w,fill:f,line:l,grad:g,pivot,end,scuff}=p
  pivot(x,y,angle,1,len/175)
  const wool=o.colors?.wool??m.a.wool
  w('M-3 5L-2 -165L2 -164L3 5Z','#a47a4d',1.85)
  w('M-16 -69L-21 -75L-25 -99Q-27 -113 -16 -128L-18 -136L-11 -141L-12 -152L-7 -159L-9 -168Q-9 -174 1 -179Q11 -177 10 -169L8 -159L15 -150L12 -140L18 -135L16 -125Q28 -109 23 -94L19 -80L12 -68L9 -64L2 -68L-6 -62L-9 -68Z',g(-23,-98,23,-123,'#56473d',wool,'#f3dbc0',wool,'#574337'),2.55)
  f('M-24 -103L-19 -108L-18 -96L-13 -115L-13 -123L17 -126L19 -117L12 -109L20 -112L23 -99L18 -94L11 -96L14 -89L0 -82L-5 -91L-8 -83L-17 -77Z',wool)
  f('M-23 -100L-13 -94L-7 -97L-2 -93L3 -108L6 -101L17 -104L5 -98L-10 -94L-10 -92L-20 -92ZM-10 -79L2 -72L7 -66L12 -79L20 -85L9 -83L4 -77L-12 -85Z','#41261d6f')
  f('M-17 -115L-12 -115L-17 -97L-19 -98ZM6 -115L14 -124L18 -118L13 -119L11 -114L18 -112L9 -112ZM-9 -73L0 -66L-6 -65L-8 -70Z','#fff6e667')
  l('M-7 -160L7 -158M-4 -176L0 -162L0 -173M-13 -147L11 -144M-17 -137L15 -133L14 -127L-16 -132M-12 -148L10 -136M-10 -141L13 -148M-12 -126L12 -124M-1 -90Q16 -101 17 -110M-17 -99L-12 -85L-6 -81M-4 -65L-5 -61M2 -66L2 -61M18 -71L16 -65',1.7)
  l('M-13 -140L13 -152M-10 -144L8 -141M-15 -135L0 -127L14 -128',1.65,'#eae3cf')
  scuff(-15,-94,13,31,.06,'#f3e8c784',26)
  scuff(13,-79,17,22,-.4,'#fff7dd83',26)
  scuff(10,-112,14,36,.23,'#47221d47',27)
  end()
  end()
}
function drawWorkshopThread(c,o={}) {
  const {p,m,x,y,len,angle}=workshopTool(c,o)
  const {penLine,end}=p
  const wool=o.colors?.wool??m.a.wool
  const u=m.u+20,v=m.v-6
  const d=len*.45, xx=x+d*Math.sin(angle)+10, yy=y-d*Math.cos(angle)
  penLine(xx,yy,u,v,3.9)
  penLine(xx,yy,u,v,1.43,wool)
  penLine(m.x+7,m.y-3,u,v,4.35)
  penLine(m.x+6,m.y-3,u,v,1.67,wool)
  end()
}
function drawWorkshopSpindle(c,o={}) {
  const {p,m}=workshopTool(c,o)
  const {paint:w,fill:f,line:l,grad:g,pivot,end,penLine}=p
  const wool=o.colors?.wool??m.a.wool
  pivot(m.x,m.y,-.041*m.counter+.02*Math.sin(10*p.rad))
  w('M-5 -12L0 -21L5 -11Z','#e8d5a7',1.8)
  w('M-3 9L3 10L3 98L0 103L-3 98Z','#af8351',2.1)
  l('M.2 12L.6 96',1.15,'#f8d499')
  w('M-3 24Q-11 42 -6 64L2 72Q14 57 5 25Z',g(-9,45,11,44,'#3e2e19',wool,'#fff0c8',wool,'#402b18'),2.3)
  for(let j=0;j<7;j++){
    const y=28+j*5+Math.sin(22*p.rad+j*.8)*.8
    const w=4.7+2*Math.sin(j*.5)
    penLine(-w,y,w,y+3,1.6)
  }
  w('M-12 74L-9 68L8 68Q16 73 10 80L4 84L-7 83L-12 78Z',g(-10,76,10,71,'#715236','#f7dc9b','#a78253','#ebcb92'),2.25)
  l('M-10 75L4 75M-4 78L6 78M-8 65L4 65',1.22)
  f('M-1 68L4 68L5 83L3 83Z','#ffefd991')
  end()
  end()
}
;
// assets/ink-text.js
function quillText(c,text,x,y,width,height,color,font='Georgia,serif',weight='bold',fit=false){
  c.save()
  c.font=weight+' '+height+'px '+font
  c.fillStyle=color
  c.translate(x,y)
  const ratio=width/Math.max(1,c.measureText(text).width)
  if(fit==='center'&&ratio>1)c.translate((width-c.measureText(text).width)/2,0)
  c.scale(fit?Math.min(1,ratio):ratio,1)
  c.fillText(text,0,0)
  c.restore()
}
;
// assets/scroll.js
function dialogue(c,o,speaker,lines,w,h,labelWidth,lengths,italic=false){
  c.save()
  Draft.place(c,o)
  const v=o.colors??{},edge=v.edge??'#271b1b'
  const {paint:P,fill:F,grad:G,line:L}=Draft.pen(c,edge)
  const m=w*.5
  const tab='M'+(w-46)+' 39l-1 -22q33 -22 42 -3l6 13 -6 25Z'
  P(tab,'#76522b',6)
  L('M'+(w-46)+' 17l24 8 -3 14',6)
  const fold='M7 '+(h-4)+'q12 38 56 32l42 -4H'+(m-17)+'l12 30 28 -13q9 -10 3 -39Z'
  P(fold,G(5,h,7,h+34,'#a37a43','#795b39','#553f25'),7)
  P('M'+(m-4)+' '+(h+25)+'q34 0 9 19l-4 2Z','#ede6d4',4)
  const sheet='M5 '+(h+5)+'L5 71Q5 36 41 36H'+(w-33)+'q21 3 27 -4l-1 '+(h-55)+'q0 21 -24 22L35 '+h+'Q13 '+(h-1)+' 5 '+(h+5)+'Z'
  P(sheet,G(0,35,0,h,'#d19e64','#fdf4d8',v.paper??'#fffbee','#fffdf4','#fff9e9','#f1d8a5'),6)
  const side=G(4,0,46,0,'#ac6d356e','#d6934400')
  F(sheet,side)
  F(sheet,G(w-6,0,w-42,0,'#a95e2d66','#99621e00'))
  L(sheet,5.3)
  P('M'+(m-labelWidth/2)+' 3h'+labelWidth+'v40H'+(m-labelWidth/2)+'Z',G(0,4,0,44,'#594939','#988970','#665342'),5)
  quillText(c,o.speaker??speaker,m-labelWidth/2+9,33,labelWidth-18,33,'#fff4d9','Georgia,serif','normal',o.speaker?'center':false)
  const stage=((o.time??0)%11+11)%11
  const rows=o.lines??lines
  const reveal=o.action==='still'?1:1-Draft.ease((stage-2.5)/.5)+Draft.clamp((stage-3.2)/4.6)
  const face=italic?'"Snell Roundhand","Apple Chancery","URW Chancery L",Georgia,serif':'Georgia,serif'
  const lineHeight=(h-126)/Math.max(rows.length-1,1)
  rows.forEach((text,i)=>{
    const length=o.lines?w-71:lengths[i]
    c.save()
    c.beginPath()
    c.rect(15,46,(length+38)*Draft.clamp(reveal*rows.length-i),h-48)
    c.clip()
    quillText(c,text,36,rows.length===1?(h+59)/2:89+i*lineHeight,length,italic?39:32,v.ink??'#381f12',face,italic?'italic bold':'bold',!!o.lines)
    c.restore()
  })
  c.restore()
}
function drawPieroScroll(c,o={}){
  dialogue(c,o,'Piero',['Art is illusion, storytelling, but in their most','sublime form, these images illuminate a','path to truth.'],660,196,93,[583,526,174])
}
function drawClaraScroll(c,o={}){
  dialogue(c,o,'Clara',['You think it takes a brave man to commit','a murder?'],655,190,90,[576,146],true)
}
function drawNunScroll(c,o={}){
  dialogue(c,o,'Illuminata',['Two hundred years ago.'],385,124,171,[308])
}
;
// core/stage.js
// Optional fixed-camera player. Static backgrounds only need to be restored where an
// actor can move. Source modules don't allocate a surface or assume a particular DPI.
function surface(w,h) {
  if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h)
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  return canvas
}

function makeGrain(ctx) {
  const tile=surface(96,96)
  const brush=tile.getContext('2d')
  const random=Draft.random(44)
  const grain=brush.createImageData(96,96)
  const a=grain.data
  for(let i=0;i<a.length;i+=4){
    const tone=random()+random()-1
    a[i]=tone<0?41:252
    a[i+1]=tone<0?28:246
    a[i+2]=tone<0?25:203
    a[i+3]=Math.abs(tone)*31
  }
  brush.putImageData(grain,0,0)
  return {tile,pattern:ctx.createPattern(tile,'repeat')}
}

function intersect(a,b){
  return a.left<b.right && b.left<a.right && a.top<b.bottom && b.top<a.bottom
}

function region(item,view) {
  const {x,y,scale=1,flipX}=item.opts
  const [l,t,r,b]=item.def.bounds
  const {k,dx,dy,w,h}=view
  const left=Math.max(0,Math.floor((x+(flipX?-r:l)*scale)*k+dx)-2)
  const right=Math.min(w,Math.ceil((x+(flipX?-l:r)*scale)*k+dx)+2)
  const top=Math.max(0,Math.floor((y+t*scale)*k+dy)-2)
  const bottom=Math.min(h,Math.ceil((y+b*scale)*k+dy)+2)
  if(left>=right||top>=bottom)return null
  return {left,right,top,bottom}
}

// Coalesce overlapping actor areas once per layout change, not per animation frame.
const boxArea=b=>(b.right-b.left)*(b.bottom-b.top)
function patchesFor(items,view){
  const boxes=[]
  for(const item of items){
    if(!item.moving)continue
    const box=region(item,view)
    if(!box)continue
    for(let i=boxes.length-1;i>=0;i--){
      const other=boxes[i]
      if(!intersect(box,other))continue
      const joined={left:Math.min(box.left,other.left),top:Math.min(box.top,other.top),
        right:Math.max(box.right,other.right),bottom:Math.max(box.bottom,other.bottom)}
      // A narrow overlap must not turn two distant limbs into one screen-sized patch.
      if(boxArea(joined)>boxArea(box)+boxArea(other))continue
      boxes.splice(i,1)
      Object.assign(box,joined)
      i=boxes.length
    }
    boxes.push(box)
  }
  return boxes
}

class Stage {
  constructor(canvas,{maxCachePixels=400000}={}) {
    this.canvas=canvas
    this.ctx=canvas.getContext('2d')
    this.maxCachePixels=maxCachePixels
    this.patches=[]
    this.grain=null
  }
  release(){
    for(const patch of this.patches){
      patch.tile.width=0
      patch.tile.height=0
    }
    this.patches=[]
    this.dragged=null
  }
  destroy(){
    this.release()
    this.grain=null
    this.items=[]
    this.base=[]
    this.overlay=[]
    this.clip=null
    this.scene=null
  }
  setScene({scene,items},{zoom=1,focusX=818,focusY=935,bones=false}={}){
    this.release()
    this.items=items
    this.scene=scene
    this.bones=bones
    const {width:w,height:h}=this.canvas
    const [sw,sh]=scene.size
    const fit=Math.min(w/sw,h/sh)
    const k=fit*zoom
    const dx=(w-sw*fit)/2-focusX*(k-fit)
    const dy=(h-sh*fit)/2-focusY*(k-fit)
    this.view={w,h,k,dx,dy}
    const paper=scene.style?.paper??0
    this.strength=paper && Math.min(1,paper+(zoom-1)*.13)
    this.grain=paper?(this.grain||makeGrain(this.ctx)):null
    this.hasField=items.some(item=>item.obj.type==='meadow')
    const boxes=patchesFor(items,this.view)
    this.area=boxes.reduce((a,b)=>a+boxArea(b),0)
    this.animated=boxes.length>0
    // Static layers with no animated object underneath can stay in the background.
    this.base=[]
    this.overlay=[]
    const active=[]
    for(const item of items){
      const box=region(item,this.view)
      if(!box)continue
      if(item.moving||active.some(other=>intersect(box,other))){
        this.overlay.push(item)
        active.push(box)
      }else this.base.push(item)
    }
    // Crowded or very large custom scenes fall back to direct painting.
    this.cached=this.animated && this.area<=Math.min(this.maxCachePixels,w*h*.74)
    this.clip=new Path2D()
    if(this.cached){
      for(const {left:x,top:y,right,bottom} of boxes){
        const width=right-x,height=bottom-y
        this.clip.rect(x,y,width,height)
        this.patches.push({x,y,tile:surface(width,height)})
      }
    }
    this.dirty=true
    return this
  }
  get stats(){
    const pixels=this.canvas.width*this.canvas.height
    const cache=this.patches.reduce((n,p)=>n+p.tile.width*p.tile.height,0)
    const grain=this.grain?96*96:0
    return {pixels,cache,grain,bytes:4*(pixels+cache+grain),patches:this.patches.length,
      fraction:this.animated?(this.cached?cache/pixels:1):0}
  }
  texture(){
    if(!this.grain)return
    const c=this.ctx
    const {w,h}=this.view
    c.save()
    c.globalAlpha=this.strength
    c.globalCompositeOperation='source-atop'
    c.fillStyle=this.grain.pattern
    c.fillRect(0,0,w,h)
    if(this.hasField){
      c.scale(w,h)
      const shade=c.createRadialGradient(.55,.47,.34,.55,.47,.75)
      shade.addColorStop(0,'#532f1600')
      shade.addColorStop(1,'#24100937')
      c.fillStyle=shade
      c.fillRect(0,0,1,1)
    }
    c.restore()
  }
  draw(time=0){
    const c=this.ctx
    const {w,h,k,dx,dy}=this.view
    if(!this.dirty && !this.animated)return
    c.save()
    c.resetTransform()
    if(this.dirty || !this.cached){
      c.clearRect(0,0,w,h)
      c.setTransform(k,0,0,k,dx,dy)
      for(const item of this.base)drawItem(c,item,time,this.bones)
      c.resetTransform()
      for(const {tile,x,y} of this.patches){
        tile.getContext('2d').drawImage(this.canvas,x,y,tile.width,tile.height,0,0,tile.width,tile.height)
      }
      c.setTransform(k,0,0,k,dx,dy)
      for(const item of this.overlay)drawItem(c,item,time,this.bones)
      this.dirty=false
    }else{
      c.clip(this.clip)
      for(const {tile,x,y} of this.patches){
        c.clearRect(x,y,tile.width,tile.height)
        c.drawImage(tile,x,y)
      }
      c.setTransform(k,0,0,k,dx,dy)
      for(const item of this.overlay)drawItem(c,item,time,this.bones)
    }
    c.resetTransform()
    this.texture()
    c.restore()
  }
}
;
const scene={"version":1,"name":"纺线工坊","size":[1920,1080],"style":{"paper":0.58},"objects":[{"id":"plaster-0","type":"wsPlaster","x":0,"y":0},{"id":"floor-0","type":"wsFloor","x":0,"y":924},{"id":"clerestory-0","type":"wsClerestory","x":1527,"y":278},{"id":"rafters-0","type":"wsRafters","x":0,"y":0},{"id":"rack-0","type":"wsRack","x":0,"y":232},{"id":"shutter-0","type":"wsShutter","x":302,"y":497},{"id":"basket-0","type":"wsBasket","x":1330,"y":296},{"id":"stairs-0","type":"wsStairs","x":530,"y":924},{"id":"barrel-0","type":"wsBarrel","x":967,"y":936},{"id":"barrel-1","type":"wsBarrel","x":1178,"y":949,"scale":0.94,"colors":{"wood":"#936947"}},{"id":"barrel-2","type":"wsBarrel","x":824,"y":970,"scale":0.54},{"id":"barrel-3","type":"wsBarrel","x":1470,"y":945,"scale":0.53},{"id":"pans-0","type":"wsPans","x":1375,"y":537},{"id":"pot-rack-0","type":"wsPotRack","x":1521,"y":446},{"id":"kettle-0","type":"wsKettle","x":1718,"y":501,"action":"sway"},{"id":"stove-0","type":"wsStove","x":1590,"y":952},{"id":"fire-0","type":"wsFire","x":1706,"y":950,"action":"burn"},{"id":"chair-0","type":"wsChair","x":242,"y":1010},{"id":"chair-1","type":"wsChair","x":501,"y":1017},{"id":"chair-2","type":"wsChair","x":719,"y":1010},{"id":"chair-3","type":"wsChair","x":1088,"y":997},{"id":"chair-4","type":"wsChair","x":1360,"y":980},{"id":"chair-5","type":"wsChair","x":1565,"y":1012},{"id":"spare-0","type":"wsSpare","x":98,"y":886},{"id":"window-painter-0","type":"wsWindowPainter","x":45,"y":754,"action":"listen"},{"id":"worker-0","type":"wsWorker","x":1804,"y":1080,"action":"watch"},{"id":"blonde-0","type":"wsBlonde","x":530,"y":1018,"seed":1,"action":"spin"},{"id":"distaff-0","type":"wsDistaff","x":530,"y":790,"seed":1,"colors":{"wool":"#a39980"},"action":"spin"},{"id":"spindle-0","type":"wsSpindle","x":530,"y":790,"seed":1,"colors":{"wool":"#a39980"},"action":"spin"},{"id":"thread-0","type":"wsThread","x":530,"y":790,"seed":1,"colors":{"wool":"#a39980"},"action":"spin"},{"id":"clara-0","type":"wsClara","x":755,"y":1008,"seed":2,"action":"spin"},{"id":"distaff-1","type":"wsDistaff","x":755,"y":759,"seed":2,"colors":{"wool":"#a99a81"},"action":"spin"},{"id":"spindle-1","type":"wsSpindle","x":755,"y":759,"seed":2,"colors":{"wool":"#a99a81"},"action":"spin"},{"id":"thread-1","type":"wsThread","x":755,"y":759,"seed":2,"colors":{"wool":"#a99a81"},"action":"spin"},{"id":"blue-0","type":"wsBlue","x":1070,"y":997,"seed":3,"flipX":true,"action":"spin"},{"id":"distaff-2","type":"wsDistaff","x":1070,"y":743,"seed":3,"flipX":true,"colors":{"wool":"#a59c88"},"action":"spin"},{"id":"spindle-2","type":"wsSpindle","x":1070,"y":743,"seed":3,"flipX":true,"colors":{"wool":"#a59c88"},"action":"spin"},{"id":"thread-2","type":"wsThread","x":1070,"y":743,"seed":3,"flipX":true,"colors":{"wool":"#a59c88"},"action":"spin"},{"id":"red-0","type":"wsRed","x":1338,"y":980,"seed":4,"flipX":true,"action":"spin"},{"id":"distaff-3","type":"wsDistaff","x":1338,"y":728,"seed":4,"flipX":true,"colors":{"wool":"#ce6047"},"action":"spin"},{"id":"spindle-3","type":"wsSpindle","x":1338,"y":728,"seed":4,"flipX":true,"colors":{"wool":"#ce6047"},"action":"spin"},{"id":"thread-3","type":"wsThread","x":1338,"y":728,"seed":4,"flipX":true,"colors":{"wool":"#ce6047"},"action":"spin"},{"id":"ochre-0","type":"wsOchre","x":1537,"y":1008,"seed":5,"flipX":true,"action":"spin"},{"id":"distaff-4","type":"wsDistaff","x":1537,"y":777,"seed":5,"flipX":true,"colors":{"wool":"#ce8b2c"},"action":"spin"},{"id":"spindle-4","type":"wsSpindle","x":1537,"y":777,"seed":5,"flipX":true,"colors":{"wool":"#ce8b2c"},"action":"spin"},{"id":"thread-4","type":"wsThread","x":1537,"y":777,"seed":5,"flipX":true,"colors":{"wool":"#ce8b2c"},"action":"spin"},{"id":"child-0","type":"wsChild","x":460,"y":1029,"action":"reach"},{"id":"clara-scroll","type":"claraScroll","x":410,"y":350}]}
const paint=createPainter(scene,{
  "wsPlaster":{draw:drawWorkshopPlaster,bounds:[-12,-7,1945,1014],actions:[]},
  "wsFloor":{draw:drawWorkshopFloor,bounds:[-8,-23,1929,187],actions:[]},
  "wsClerestory":{draw:drawWorkshopClerestory,bounds:[-20,-47,339,71],actions:[]},
  "wsRafters":{draw:drawWorkshopRafters,bounds:[-58,-18,2004,390],actions:[]},
  "wsRack":{draw:drawWorkshopRack,bounds:[-16,-3,227,203],actions:[]},
  "wsShutter":{draw:drawWorkshopShutter,bounds:[-3,-3,349,253],actions:[]},
  "wsBasket":{draw:drawWorkshopBasket,bounds:[-39,-1,60,192],actions:[]},
  "wsStairs":{draw:drawWorkshopStairs,bounds:[0,-833,804,8],actions:[]},
  "wsBarrel":{draw:drawWorkshopBarrel,bounds:[-83,-209,82,5],actions:[]},
  "wsPans":{draw:drawWorkshopPans,bounds:[-35,-3,190,115],actions:[]},
  "wsPotRack":{draw:drawWorkshopPotRack,bounds:[-2,-4,400,218],actions:[]},
  "wsKettle":{draw:drawWorkshopKettle,bounds:[-59,-7,56,241],actions:["sway","still"]},
  "wsStove":{draw:drawWorkshopStove,bounds:[-9,-254,330,6],actions:[]},
  "wsFire":{draw:drawWorkshopFire,bounds:[-69,-87,69,51],actions:["burn","still"]},
  "wsChair":{draw:drawWorkshopChair,bounds:[-84,-134,76,3],actions:[]},
  "wsSpare":{draw:drawWorkshopSpare,bounds:[-2,-23,264,17],actions:[]},
  "wsWindowPainter":{draw:drawWorkshopWindowPainter,bounds:[-35,-189,77,4],actions:["listen","still"]},
  "wsWorker":{draw:drawWorkshopWorker,bounds:[-120,-458,121,4],actions:["watch","still"]},
  "wsBlonde":{draw:drawWorkshopBlonde,bounds:[-113,-385,123,5],actions:["spin","still"]},
  "wsDistaff":{draw:drawWorkshopDistaff,bounds:[13,-179,128,10],actions:["spin","still"]},
  "wsSpindle":{draw:drawWorkshopSpindle,bounds:[-25,-37,26,121],actions:["spin","still"]},
  "wsThread":{draw:drawWorkshopThread,bounds:[0,-90,132,16],actions:["spin","still"]},
  "wsClara":{draw:drawWorkshopClara,bounds:[-123,-395,146,4],actions:["spin","still"]},
  "wsBlue":{draw:drawWorkshopBlue,bounds:[-119,-392,150,5],actions:["spin","still"]},
  "wsRed":{draw:drawWorkshopRed,bounds:[-98,-400,145,4],actions:["spin","still"]},
  "wsOchre":{draw:drawWorkshopOchre,bounds:[-114,-400,126,5],actions:["spin","still"]},
  "wsChild":{draw:drawWorkshopChild,bounds:[-88,-146,99,4],actions:["reach","still"]},
  "claraScroll":{draw:drawClaraScroll,bounds:[-1,-4,663,258],actions:["text","still"]}
})
export { paint, scene, Stage }
