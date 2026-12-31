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
// assets/letter.js
// Compact broad-nib alphabet. Each glyph carries its own advance in pen units.
const chanceryLetters=(()=>{
  const stem='M0 4L4 0L7 3L6 12L9 14L6 17L2 14L3 5Z'
  const arc='M5 5L11 0L15 3L14 12L16 14L13 17L10 14L11 5L9 3L6 7Z'
  const staff='M2 1L1 -4L6 -8L10 -7Q4 -7 6 1L5 12L8 14L5 17L1 14Z'
  const round='M2 4L9 0L15 4L14 13L7 17L1 13ZM6 2L5 12L10 15L11 5Z'
  return {
    a:[16,'M1 4L7 0L14 3L13 12L16 14L13 17L9 14L6 17L0 13L3 8L10 6L10 5L4 3L2 6ZM6 9L4 12L8 14L10 12L10 7Z'],
    b:[16,staff+' M5 5L11 0L15 4L14 13L6 17L4 14L10 14L11 6L8 4L5 7Z'],
    c:[13,'M1 4L9 0L13 2L10 5L5 3L5 12L9 14L14 11L8 17L1 13Z'],
    d:[16,'M0 -4L6 -8Q5 -6 15 2L14 13L7 17L1 13L2 5L9 1Q3 -5 0 -4ZM6 3L5 12L10 15L11 5L9 2Z'],
    e:[14,'M1 5L8 0L14 4L5 11L9 14L14 11L8 17L1 13ZM5 3L5 9L10 5Z'],
    f:[11,'M2 4Q1 -9 11 -9L16 -7L13 -4Q8 -9 7 -5L6 2L13 1L11 4L6 4L5 15L1 23L2 5L-2 6Z'],
    g:[16,'M2 4L9 0L17 2L14 5L13 16Q12 27 1 22L1 19L5 18Q2 22 7 22Q12 20 9 14L6 17L1 13ZM6 2L5 12L8 14L10 12L10 5Z'],
    h:[16,staff+' M5 5L11 0L15 3L14 14Q12 23 6 23Q11 20 10 14L11 6L8 4L5 7Z'],
    i:[8,stem+' M3 -2L10 -8L11 -6Z'],
    j:[8,'M0 3L5 0L7 4L6 16Q4 24 -4 22Q3 21 2 14L3 5ZM3 -2L10 -8L11 -6Z'],
    k:[15,staff+' M5 5L11 0L15 3L7 8L14 14L16 13L12 18L5 10L5 8L10 5L9 3Z'],
    l:[8,staff],
    m:[24,stem+arc+' M14 4L20 0L24 3L23 12L25 14L22 17L19 14L20 5L18 3L14 7Z'],
    n:[16,stem+arc],o:[16,round],
    p:[16,'M0 4L5 0L6 4L11 0L16 4L14 13L6 17L2 24L2 5ZM6 6L6 13L10 15L11 5L9 3Z'],
    q:[16,round+' M10 12L14 12L14 24L10 20Z'],
    r:[13,stem+' M6 4L10 0L15 2L12 5L9 4L5 7Z'],
    s:[14,'M1 5Q3 -1 10 1L15 0L10 4L5 3L4 5L7 8L10 6L14 10L13 13L6 17L0 15L4 12L11 14L8 9L5 11Z'],
    t:[11,'M-1 4L8 -4L7 1L13 1L11 4L7 4L6 12L10 14L13 12L8 17L2 14L3 4Z'],
    u:[16,'M0 4L4 0L7 3L6 12L8 14L11 11L11 3L15 0L14 12L17 14L13 17L10 14L6 17L2 14L3 5Z'],
    v:[15,'M0 3L4 0L7 3L6 12L10 14L11 6L8 3L13 0L15 4L14 12L6 17L2 14L3 5Z'],
    x:[15,'M0 3L4 0L9 6L14 0L15 4L10 8L14 14L17 13L12 17L6 10L2 17L0 14L5 8Z'],
    y:[15,'M0 3L4 0L7 3L6 12L10 14L11 6L8 3L13 0L15 4L14 14Q13 27 0 22L0 20Q12 25 10 15L6 17L2 14L3 5Z'],
    z:[14,'M0 4L5 0L14 2L6 11Q18 10 12 19Q9 25 -1 22L0 19Q10 25 10 16Q8 13 1 16L9 5Z'],
    A:[28,'M0 1Q11 -12 17 -3L24 -11Q19 -1 24 11L27 11L22 16L17 14L15 7L11 11L13 14L8 18L6 15L0 14L7 8L10 9Q13 5 8 2ZM14 1L10 7L15 5Z'],
    M:[49,'M-2 7Q1 -9 15 -8L23 -4L28 -8L34 -3L41 -6L45 -2L40 2L40 10L48 12L41 17L33 12L33 0L29 -2L28 11L33 14L26 17L21 12L22 1L17 0L16 16L0 14Q5 5 12 6L14 -2Q2 -5 -2 7Z'],
    '.':[7,'M0 14L4 11L7 14L3 17Z'],',':[7,'M0 14L4 11L7 14L0 21L2 17Z'],
    "'":[6,'M0 0L4 -6L6 -4Z'],':':[8,'M1 14L5 11L8 14L4 17Z M1 5L5 2L8 5L4 8Z'],
    ' ':[7,'']
  }
})()
function rubric(c,text,x,y,width,height,tone='#4d3020',red='#bd2018'){
  const letters=[...text].map(k=>[k,chanceryLetters[k]??chanceryLetters[k.normalize('NFD')[0].toLowerCase()]??chanceryLetters[' ']])
  const units=letters.reduce((sum,[k,[w]])=>sum+w+.65,0)
  c.save()
  c.translate(x,y)
  c.scale(width/units,height/16)
  for(const [k,[w,d]] of letters){
    if(d){
      c.fillStyle=k==='M'||k==='A'?red:tone
      c.fill(Draft.shape(d),'evenodd')
      if(k==='é'||k==='ê')c.fill(Draft.shape('M5 -2L12 -8L13 -6Z'))
    }
    c.translate(w+.65,0)
  }
  c.restore()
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
// assets/lectern.js
// The silhouette, binding and shadow are continuous under the movable ornaments.
function drawLectern(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,fill:F,line:L,spot:S,grad:G,wash,within}=Draft.pen(c)
  const rnd=Draft.random(o.seed??7314),paper=o.colors?.paper??'#fff2c4'
  c.fillStyle=G(0,0,0,1080,'#302217','#6e4c2b','#332315','#533218','#1d160d')
  c.fillRect(0,0,1920,1080)
  for(let i=0;i<1700;i++){
    S(1950*rnd(),1080*rnd(),7+110*rnd(),rnd()*5,i%3?'#120c0716':'#e7a36d0c',rnd()*.06-.03)
  }
  P('M1610 0H1920V16L1660 67Z',G(1700,0,1700,56,'#352c22','#8a684e','#4a3224'),2.1,'#d9b582')
  S(1730,38,8,5,'#c39b65');S(1731,37,7,4,'#534334')
  F('M0 45L1664 -10L1960 878L1919 1046Q185 1042 0 1030Z','#150d08ad')
  F('M0 0H1672L1980 983L284 1022L0 1009Z',G(0,0,0,1050,'#784533','#382218','#32190e'))
  for(let i=18;i>=1;i--){
    const y=978+i*1.65
    P('M-2 0H'+(1610+i*1.85)+'L1975 '+(y+13)+'Q1004 '+y+' 277 '+(y+3)+'L224 '+(y+8)+'L0 '+(y-5)+'Z','#372813',.5,i%3?'#a4824f':'#dbb97f')
  }
  const page='M-10 -5L1610 -5L1964 984Q1602 978 1513 984Q401 983 282 977L229 988L-13 973Z'
  F(page,G(0,0,0,990,'#fff9d7',paper,'#fffad9','#fff9d2','#fff2c7','#f4dc9f','#c2955e'))
  within(page,()=>{
    for(let i=0;i<330;i++)wash(1920*rnd(),1010*rnd(),4+rnd()*146,i%2?'#ae6a1f10':'#fffef44a')
    F('M0 0H723L331 1010H0Z',G(232,848,504,930,'#281d0944','#62442132','#80501208','#efc36f00'))
    F('M0 -12L526 -12L217 1012H0Z',G(225,0,496,88,'#98724c00','#976b3833','#412c11a1','#261704ef'))
    F('M526 -12L1170 -12L675 1031H217Z',G(522,0,669,45,'#261700bd','#83521a3a','#dcb16400','#f5d98d00'))
    F('M1243 -6H1672L1989 1024H1545Z',G(1466,41,1616,-12,'#9e601000','#e7bf7100','#c7964955','#4a280caf'))
    F('M-5 893H1945V1020H-5Z',G(0,898,0,987,'#966b2000','#99652111','#62471a83'))
    for(let i=0;i<1750;i++)S(1920*rnd(),980+rnd()*9,5*rnd(),5*rnd(),'#2d1f0b0f')
  })
  L('M0 632L321 632 M233 0L0 571 M690 0L663 160 M961 0L951 159 M1019 0L1027 164 M1300 0L1328 142',.75,'#ad563854')
  c.restore()
}

function drawGlossScript(c,o={}){
  c.save()
  Draft.place(c,o)
  const {line:L,paint:P,grad:G}=Draft.pen(c)
  const tone=o.colors?.ink??'#4a3220'
  const blocks=[['quisque in tellus','integer feugiat','scelerisque varius','morbi enim nunc','faucibus. aecenas','sed enim ut sem'],
    ['dui accumsan sit amet','nulla. malesuada','nunc vel risus','commodo viverra','maecenas accumsan.','blandit aliquam']]
  c.save()
  c.transform(1,.005,-.16,1,698,0)
  blocks[0].forEach((line,i)=>rubric(c,line,0,-4+28*i,[208,193,191,209,244,182][i],17,tone))
  c.restore()
  c.save()
  c.transform(1,-.012,.08,1,1021,0)
  blocks[1].forEach((line,i)=>rubric(c,line,0,-6+28*i,[249,216,166,212,252,220][i],17,tone))
  c.restore()
  L('M1006 -5L1017 105M994 0L1002 53',3.3,'#304f8b')
  L('M1012 -5L1023 106M1002 50L1010 105',2.8,'#be5130')
  P('M797 100h41v36h-44Z','#46448d',1,'#dfb550')
  rubric(c,'m',796,103,40,30,'#e8b952')
  L('M800 104L832 131M835 104L800 132',1,'#d0a446')
  c.save()
  c.transform(1,-.045,-.55,1,34,-12)
  for(let j=0;j<17;j++)rubric(c,blocks[j%2][j%6],3,j*25,139+j%4*12,16,tone)
  c.restore()
  const caption=['Saint Satia',"One of Tassing’s patron saints,",'Satia was a local pagan who','converted to Christianity and',"miraculously aided Saint Moritz’s",'soldiers with food in the dead of','winter. She was martyred for her','actions.']
  const widths=[127,386,340,377,410,402,409,106]
  for(let j=0;j<caption.length;j++){
    quillText(c,caption[j],807-3*j,660+(j?28+29*j:0),widths[j],j?26:25,G(770,640,1099,952,tone,'#614023'),'Georgia,serif','italic bold')
  }
  c.restore()
}
function drawMarginVines(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,line:L,spot:S,at}=Draft.pen(c,'#6d502b')
  const r=Draft.random(o.seed??193)
  function bloom(x,y,n){
    at({x,y},r()*3,()=>{
      for(let i=0;i<5;i++){
        P('M-3 -4Q-5 -7 -4 -13L2 -16L5 -10L3 -3Z',i%2?'#7580a4':'#c1964b',1)
        c.rotate(1.2566)
      }
      S(0,0,4,4,'#e8b531')
    },n,n)
  }
  function spear(x,y,a,size,col){
    at({x,y},a,()=>{
      P('M0 0Q-23 -41 21 -63Q-6 -41 28 -51Q-7 -33 23 -31Q1 -29 0 0Z',col,1,'#95603277')
      L('M-1 -7Q-11 -29 9 -53',1.3,'#f4bf80')
    },size,size)
  }
  function stem(x,y,a,n){
    at({x,y},a,()=>{
      L('M0 0Q-33 -22 -4 -62C19 -93 -12 -121 6 -152Q8 -126 30 -127 Q21 -128 18 -142 M-6 -61Q-25 -64 -17 -83T-30 -95M-5 -21Q-24 -24 -28 -46',1.4)
      for(let i=0;i<9;i++){
        const dx=r()*31-19,dy=-r()*149
        S(dx,dy,2,6,i%2?'#918353':'#a59a65',r()*3)
        L('M'+dx+' '+dy+'q14 -11 7 -22',1.1)
      }
      bloom(-15,-90,.66)
      bloom(10,-40,.51)
    },n,n)
  }
  stem(1561,366,-.04,1.13);stem(1574,626,-.22,1.6)
  stem(1334,334,-.32,1.08);stem(1285,861,-.4,1.12)
  stem(1564,838,.22,1.56);stem(391,742,1.28,1.22);stem(504,850,1.95,1.01)
  L('M1410 170Q1508 222 1589 286 M1224 898Q1297 817 1472 867T1678 921 M351 738Q449 699 522 723T687 678',2.2,'#604324')
  for(let j=0;j<6;j++)spear(1480+j*18,185+j*9,-1.41+j*.06,.6+r()*.54,j%2?'#b97745':'#ae492b')
  spear(1340,242,-.5,.92,'#628e6b');spear(1365,210,-1,.8,'#c04e30')
  spear(1485,869,2.58,1.26,'#404984');spear(1569,897,2.25,1.21,'#374481')
  spear(1680,897,-.85,.98,'#ac4327');spear(418,727,-2.26,1,'#af9146')
  bloom(1371,416,1.1);bloom(1568,523,.97);bloom(1377,863,1);bloom(652,686,1)
  c.restore()
}
function drawGlossControl(c,o={}){
  c.save()
  Draft.place(c,o)
  const {spot:S,line:L,paint:P,grad:G}=Draft.pen(c,'#fffbed')
  S(0,0,28,28,G(-18,-13,23,19,'#876027','#eed793','#ae8140'))
  S(0,0,25,25,'#55340044')
  c.beginPath();c.arc(0,0,24,0,Draft.tau);c.strokeStyle='#fff9da';c.lineWidth=2;c.stroke()
  if(o.seed===1)L('M-11 -11L11 11M-11 11L11 -11',5)
  else{
    P('M-15 0Q0 -14 15 0Q0 11 -15 0Z','#fff',1)
    S(0,-1,7,7,'#906626');S(0,-1,3,3,'#fff')
    L('M-15 -8Q-9 -19 5 -12M11 -4Q18 5 4 12',1.5)
  }
  c.restore()
}
;
// assets/icons.js
// Miniature heads are centred on the bridge of the nose.
function iconHead(c,x,y,size=1,flip=false,angle=0,t=0,beard=false){
  c.save()
  c.translate(x,y)
  c.scale(flip?-size:size,size)
  c.rotate(angle)
  const {paint:P,line:L,fill:F,spot:S,grad:G}=Draft.pen(c,'#231914')
  const skin=G(-11,0,17,7,'#f8ecd4','#ebc398','#d58764')
  P('M-13 -15Q-8 -23 6 -20Q22 -18 15 -1Q20 -6 18 2Q17 6 12 6L6 14L-4 19Q-12 20 -13 10Q-17 -2 -13 -15Z',skin,1.6)
  S(5,6,6,3,'#ca452644')
  S(-12,5,2.5,2,'#d56a4a90')
  F('M-13 -3Q-11 -9 -7 -6L-6 -4Q-11 -6 -13 -3M-4 -3Q1 -11 8 -6L10 -3Q4 -7 -4 -3','#36251e')
  const blink=Math.pow(Math.max(0,Math.cos(t*3+.7)),55)
  for(const [dx,n] of [[2,1],[-11,.57]]){
    c.save()
    c.translate(dx,0)
    c.scale(n,1)
    if(blink<.65){
      P('M-5 1Q-1 -3 5 0Q2 4 -5 1','#fff4d7',.8)
      S(-2,.8,1.6,1.7,'#1f1718')
    }
    L('M-5 1Q0 -4 6 1M-5 4L-1 5',1)
    c.restore()
  }
  L('M-6 -3L-10 6L-6 7L-3 6 M-11 11Q-8 9 -4 11L0 10 M-9 13L-6 13 M14 -1L12 4',1.1)
  if(beard){
    P('M-13 8Q-20 25 -4 35Q8 33 13 19L15 5Q9 9 6 6L-4 7L-7 9Q-15 5 -13 8Z','#dfd5c3',1)
    L('M-12 11Q-11 17 -15 19M-10 15Q-4 22 -9 25 M-2 14Q3 21 -2 24M4 11Q12 18 4 24M9 12L12 11M-3 26Q-2 28 -6 31',.8,'#96806e')
    L('M-10 11Q-7 13 -3 11',1.6)
  }
  c.restore()
}

function iconHand(c,x,y,angle,scale=1){
  c.save()
  c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
  const {paint:P,line:L}=Draft.pen(c,'#251a17')
  P('M-6 2Q-10 -6 -9 -16L-10 -29Q-9 -32 -7 -30L-5 -20L-6 -34Q-5 -37 -3 -34L-1 -21L-1 -36Q1 -38 2 -34L3 -21L5 -32Q7 -34 8 -30L7 -12Q13 -21 15 -18Q16 -17 12 -11L7 0Z','#efc598',1.3)
  L('M-6 -16L2 -14M7 -12L2 -8M-7 -20L-6 -16 M-2 -20L-2 -17M2 -21L2 -18',.7)
  c.restore()
}
function ringlets(c,x,y,scale=1){
  c.save()
  c.translate(x,y);c.scale(scale,scale)
  const {paint:P,line:L,grad:G}=Draft.pen(c,'#241917')
  P('M-15 9Q-24 0 -18 -6Q-21 -14 -12 -19Q-7 -27 9 -21Q16 -21 18 -8Q21 0 30 5Q36 9 30 14Q32 22 19 25L1 23Q16 17 10 11Q15 6 9 2L6 -8Q2 -17 -10 -13Q-17 -10 -15 9Z',G(-17,-15,16,17,'#a05d2b','#ebbd72','#835125'),1.65)
  L('M-17 -8Q-9 -27 7 -16Q12 -13 12 -7Q11 -1 20 3Q28 7 24 13Q30 18 20 21M-11 -18Q5 -25 13 -14Q15 -5 23 -1M5 -12Q13 -6 9 -2M13 7Q22 11 18 15L13 21',1.2)
  L('M-11 -15L-4 -17M17 0Q26 5 28 11M15 6Q22 10 21 17',1,'#fee2a3')
  c.restore()
}
;
// assets/shrine.js
function drawChapel(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,line:L,fill:F,grad:G,spot:S,within,wash}=Draft.pen(c,'#30241d')
  const r=Draft.random(o.seed??72)
  const frame='M112 44Q125 -4 243 0Q630 13 928 0L1001 434L86 432Q28 431 2 454Z'
  P(frame,'#dfb34f',3)
  for(const [dx,dy,sx,sy,col] of [[3,3,.994,.982,'#ad9962'],[10,8,.98,.957,'#382c25'],[15,13,.97,.936,'#b1a38a'],[18,17,.963,.918,'#49362b']]){
    c.save();c.translate(dx,dy);c.scale(sx,sy);P(frame,col,2);c.restore()
  }
  const interior='M127 54Q142 9 237 18Q622 26 912 19L973 410Q649 415 112 411Q49 410 25 420Z'
  P(interior,G(132,42,860,362,'#2a211c','#553d33','#62443a','#533c31'),2)
  within(interior,()=>{
    F('M142 0H662V337H88Z',G(158,32,614,22,'#332820','#695044','#665448','#49352a'))
    F('M647 6H952V338H647Z','#745442')
    L('M645 0L649 332M93 333L970 317',5)
    for(let j=0;j<7;j++){
      let x=87
      const y=j*49+13
      for(let k=0;k<5;k++){
        const w=94+Math.floor(r()*69)
        if(x+w>643)break
        P('M'+x+' '+y+'l15 -6 '+(w-19)+' 4 2 47 -'+(w-17)+' 3 -11 -11Z',j%2?'#24170b1a':'#e3cba515',1.8,'#37291fa8')
        x+=w
      }
    }
    for(let j=0;j<4;j++){
      let x=46-(j%2)*34
      for(let k=0;k<14;k++){
        const w=68+r()*24
        P('M'+x+' '+(338+24*j)+'l9 -8 '+(w-22)+' 1 10 8 -6 11 -'+(w-21)+' 0Z',k%2?'#49362a':'#624937',1.4)
        x+=w
      }
    }
    P('M417 42L531 54L522 218L409 190Z','#593b20',2)
    P('M435 58L517 70L509 189L422 175Z','#8d7039',2)
    S(467,137,27,25,'#594822');S(467,137,24,22,'#bd8b35')
    L('M437 125Q449 107 480 142T498 155M451 137L485 115M469 106L473 156',3,'#655129')
    P('M737 112L781 84L836 101L843 196L736 194Z','#422d21',3)
    P('M730 112L768 74L788 77L852 111L832 116L786 98Z','#5b4032',2)
    for(let i=0;i<9;i++)L('M776 175q'+(r()*55-22)+' -35 '+(r()*52-29)+' -50',2.4,'#746637')
    for(const [x,y,w,h] of [[124,264,93,116],[342,295,105,87],[728,243,187,96]]){
      P('M'+x+' '+y+'h'+w+'v'+h+'h-12v-'+(h-14)+'h-'+(w-25)+'v'+(h-9)+'h-13Z','#442e23',3)
      P('M'+x+' '+y+'l21 -16h'+(w-7)+'l-13 17Z','#755542',2)
    }
    F(interior,G(84,332,308,400,'#130e0988','#3720110c','#150f0500'))
    wash(840,156,239,'#ffb64c8a')
    wash(220,198,144,'#f4813957')
  })
  c.restore()
}
function drawVotive(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,spot:S,wash,grad:G}=Draft.pen(c)
  const t=Draft.tau*(o.time??0)/11
  S(0,1,16,4,'#50311c')
  P('M-6 0L-7 -30Q0 -27 7 -30L6 0Z','#c8894b',1.5,'#643815')
  c.translate(0,-35)
  c.rotate(.18*Math.sin(t*9)+.1*Math.cos(t*16))
  wash(0,-2,40+4*Math.sin(t*7),o.colors?.shine??'#ffab27a8')
  P('M0 4Q-9 2 0 -12Q10 1 0 4Z','#ffb505',.7,'#ffea45')
  S(0,0,2,3,'#fff77c')
  c.restore()
}
function drawShrineFigure(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,line:L,fill:F,grad:G,spot:S}=Draft.pen(c,'#241a17')
  const t=(o.time??0)*Draft.tau/11,w=Math.sin(t*3)
  if(o.seed===1){
    P('M-16 34L-25 148L-34 175L-8 175L-1 107L24 153L18 175L43 175L39 154L24 54Z','#474840',2)
    P('M-18 32L16 27L37 109L-38 108Z','#934d3c',2)
    P('M-21 16L-40 29L-38 82L-23 84L-10 48L-7 73L18 78L15 30L30 63L19 80L35 91L50 58L30 19L0 11Z',G(-12,19,20,65,'#88715b','#655449'),2)
    P('M22 79L36 85L30 100L19 96Z','#aa8569',2)
    L('M-19 20L-15 38M15 17L-2 31M-16 35L3 36M-7 78L22 83',2)
    ringlets(c,0,0,1)
    iconHead(c,-4,1,.85,false,.1*w,t)
  }else{
    const seated=o.seed===2
    if(seated)c.scale(1.04,.78)
    const robe=seated?'#66484b':'#cbb6a0'
    P('M-28 4Q-33 -24 5 -24Q29 -24 29 16L40 40Q49 76 46 119L51 170L-55 170L-48 88L-56 48Z',G(-47,0,42,65,'#ad9e91',robe,seated?'#432d32':'#a58c74'),2.2)
    P('M-31 -3Q-23 -22 4 -20L29 -4L22 34Q-3 56 -28 24L-25 -4Q0 -11 17 -4Q8 -12 -31 -3Z',seated?'#c09e90':'#dec9ae',1.4)
    iconHead(c,0,1,.98,seated,.05*w,t)
    P('M-26 0Q-7 -15 19 -6L22 1Q26 -19 6 -19Q-16 -20 -26 0Z','#ddc8ad',1.3)
    P('M-22 6Q-11 22 12 18L22 4Q22 27 5 31Q-22 31 -22 6Z','#c9b5a0',1.1)
    L('M-26 -6L12 -16 M-32 20Q-23 52 6 47L24 34M-35 82Q-24 121 1 112Q28 108 32 91M-40 117Q-10 157 32 127M-26 127L-31 159L20 159L25 132',1.4,'#3f2b28')
    P('M-2 64L-7 41Q-3 35 1 39L6 61Z','#c7926f',1.2)
    P('M-37 37Q-67 60 -49 78L-4 66L-8 49L-32 59 M31 27Q57 56 32 79L1 65L3 42L24 55',robe,1.8)
  }
  c.restore()
}
function drawBlessing(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,line:L,grad:G}=Draft.pen(c)
  P('M2 5L252 5L250 52L260 94L252 73L-4 73Z',G(0,4,0,77,'#d7b886','#fff2d2','#fffbe7','#e9cda3'),2,'#65432e')
  P('M90 -6H173V8H89Z','#7c6451',1.7)
  quillText(c,'Gertrude',100,5,61,12,'#f9efd4','Georgia,serif','normal')
  const lines=['Bless you, Andreas. Maybe I’ll see you','by the shrine of Saint Satia one of','these days.']
  lines.forEach((s,i)=>quillText(c,s,13,25+17*i,[224,210,64][i],14,'#492914','Georgia,serif','italic bold'))
  L('M103 45L171 45',1.4,'#a63424')
  P('M79 51h9v8h-9Z','#aa3d2b',0)
  c.restore()
}
function drawManicule(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,line:L}=Draft.pen(c,'#43281d')
  c.rotate(.012*Math.sin((o.time??0)*Draft.tau*2/11))
  P('M-4 275L-3 8Q0 -5 3 8L5 262C10 258 13 251 20 257L14 278L-8 307Q-27 310 -40 288L-43 274Q-40 267 -36 274L-31 282L-35 267Q-34 259 -28 262L-21 278L-25 260Q-22 252 -16 259L-10 274Z','#efd5b9',3.2)
  L('M0 4L0 264M-32 286Q-20 274 -5 282M-27 301Q-26 288 -14 286',1.1,'#ae6042')
  c.restore()
}
;
// assets/marginalia.js
function bestiary(c,o){
  c.save()
  Draft.place(c,o)
  const t=Draft.tau*(o.time??0)/11
  const ink=o.colors?.ink??'#4a3426'
  const {paint:P,line:L,fill:F,spot:S,at,grad:G}=Draft.pen(c,ink)
  function fur(x,y,a,n,w,col){
    at({x,y},a,()=>{
      for(let i=0;i<n;i++){
        const q=i*3
        L('M'+q+' 0q-7 '+(w*.7)+' 4 '+(w+i%3*1.9),1.3+i%3*.45,col)
      }
    })
  }
  return {P,L,F,S,at,G,fur,t,v:Math.sin(2*t),ink}
}
function drawMarginalCat(c,o={}){
  const {P,L,S,at,G,fur,t,v}=bestiary(c,o)
  const coat=o.colors?.coat??'#8c7b78'
  at({x:42,y:14},.12*v,()=>{
    L('M4 1C72 -25 62 52 87 64Q92 68 106 64',15,'#4b342c')
    L('M4 1C72 -25 62 52 87 64Q92 68 106 64',10,coat)
    L('M61 17L69 13M68 31L78 27M74 46L83 42M86 59L82 65M96 62L94 69',3,'#d8c4b8')
  })
  P('M-64 23Q-73 39 -67 56Q-80 69 -66 75L-49 69L-46 35 M22 21L24 65Q46 80 63 67L55 43Z','#63514f',3)
  P('M-29 -55Q-81 -52 -90 -11Q-110 23 -73 33L-58 40Q-77 58 -59 62Q-55 79 -43 74L-36 55Q-26 53 -26 35Q26 47 56 30Q85 12 60 -22C34 -49 0 -34 -29 -55Z',G(-37,-45,-24,49,'#b9a79f',coat,'#62504f'),3.2)
  at({x:4,y:-18},-.09*v,()=>{
    P('M-8 8L-40 -59Q-66 -89 -54 -84L-47 -81Q-55 -100 -43 -87L-39 -84Q-42 -102 -35 -93Q-17 -65 -18 -57L16 -4Z',coat,2.8)
    L('M-45 -75L-24 -57L-23 -48M-27 -39L-14 -15',3,'#d1c0b9')
  })
  fur(-64,-36,.42,5,38,'#b6aaa8');fur(-72,-11,.15,8,33,'#675054')
  fur(-86,5,-.73,7,23,'#c7b3a5');fur(-45,-27,.2,5,34,'#c1a9a3')
  fur(12,-19,-.87,8,22,'#baa69a');fur(21,9,.1,7,19,'#6b5249')
  at({x:4,y:26},.12*v,()=>{
    P('M-31 0L-41 -32Q-23 -38 -14 -12Q-2 -15 9 -9Q17 -32 30 -28L28 4Q41 26 13 39Q-15 57 -30 32Q-43 20 -31 0Z',G(-29,-12,21,36,'#978886',coat,'#6b5551'),3)
    L('M-34 -21L-24 -11 M22 -21L16 -9 M-4 -8L0 9 M-14 -8L-8 6M9 -5L5 7',2.5)
    for(const dx of [-16,12]){
      S(dx,14,6.8,4.8,'#3b2417',-.16)
      S(dx+1,14,2.2,4,'#f9cf68');S(dx+2,14,1.3,3,'#1f1a17')
    }
    P('M-8 22L1 20L-2 26Z','#302321',1.2)
    L('M-2 26Q-5 32 -12 29M-2 26Q1 32 8 29',2)
    L('M-12 22L-48 10M-13 26L-46 24M-11 30L-38 41M7 23L43 9M7 26L49 24M5 30L42 37',1.8,'#f4dbcc')
  })
  c.restore()
}
function drawGryllus(c,o={}){
  const {P,L,S,at,G,fur,t,v}=bestiary(c,o)
  const blue=o.colors?.plumes??'#436582'
  for(const j of [-1,1]){
    P(j===-1?'M-26 -32L-50 -4L-42 37L-41 75L-27 74L-28 34L-15 6L-3 -26Z':'M27 -33L53 -11L41 31L56 76L39 79L21 33L8 -25Z',G(-37,0,35,37,'#a4502b','#ebae7e','#b55a35'),2.1)
    L('M'+(j*27)+' -8l-3 22 10 14',1.4,'#eaaf83')
    const x=j*40+7
    P('M'+(x-8)+' 71l17 2 4 13 22 10q-2 6 -39 -4Z','#707341',2.1)
    L('M'+(x-10)+' 74l10 -1',1.8,'#f9c680')
  }
  P('M-37 -69Q6 -98 50 -50Q86 -18 54 -9Q40 16 -7 -22L-51 -37Z',G(-15,-83,7,-16,'#34516e',blue,'#2e435a'),2.5)
  at({x:15,y:-49},.10*v,()=>{
    P('M-14 -16L-26 -38L-7 -27L-5 -40Q9 -31 11 -22Q39 -22 43 21Q31 1 5 4L-14 -8Z','#c06a27',2)
    S(13,-14,8,5,'#fff5c7');S(13,-14,4,3,'#392818')
    P('M27 -12Q48 -2 43 25Q40 0 19 -2Z','#d8a456',1.8)
  })
  at({x:-22,y:-42},.055*Math.cos(3*t),()=>{
    P('M-21 -22Q-8 -30 8 -20Q25 -11 36 -8L60 2Q35 25 16 17Q-18 11 -19 3L-33 6L-28 -2L-36 -5L-28 -9L-40 -13L-24 -19Z',G(-18,-21,8,25,'#7693ac',blue,'#294065'),2.5)
    L('M-31 -16Q-23 -22 -19 -15L-27 -14 M-29 -7L-20 -9M-27 -4L-19 -6 M-16 -16Q-11 -22 -4 -20',1.7,'#241a17')
    S(-23,-16,2.5,1.4,'#fff0c4');S(-24,-16,1.4,1,'#231816')
    fur(-13,-13,-.5,6,18,'#a5b5bd');fur(9,-8,-.9,8,18,'#7597b0');fur(3,2,-1.3,7,17,'#d1d4cd')
  })
  c.restore()
}

function drawMarginalToad(c,o={}){
  const {P,L,S,at,G,fur,t,v}=bestiary(c,o)
  const green=o.colors?.jade??'#3d928a'
  P('M-46 12L-86 52L-65 65L-116 64L-102 51L-124 55L-99 36L-61 4 M69 13L123 22L147 58L105 49L118 68L73 57Z','#42786d',2.5)
  at({x:0,y:39},0,()=>{
    P('M-133 -23Q-134 -65 -90 -79Q2 -122 66 -81C111 -63 115 -17 146 -11Q182 -8 154 11Q111 34 44 37L-40 47Q-94 34 -103 14Q-120 17 -133 -4Z',G(0,-94,0,46,'#286862',green,'#74aca0'),3)
    const r=Draft.random(o.seed??320)
    for(let i=0;i<25;i++){
      const x=r()*195-96,y=-86+30*(x/99)**2+r()*28
      S(x,y,4.6,2.8,'#254f42',.28);S(x+1,y-1,1.8,1.3,'#bfad5e')
    }
    fur(-91,-61,-1.1,6,34,'#6cae9b')
    L('M-124 -5Q-99 1 -67 -5Q-40 -11 -6 6Q-65 -7 -39 20',5,'#382d21')
    L('M-111 -9Q-77 -3 -61 -11T-4 1',1.8,'#ceb86d')
    for(const [x,y] of [[-120,-34],[-79,-23]]){
      S(x,y,14,14,'#403c26');S(x,y,11,11,'#c6a548')
      S(x,y,8,7,'#224d4a');S(x,y,4,2,'#ebcf88')
    }
    P('M68 -30Q116 -43 127 5L99 19L60 25L79 37L49 39L37 31L29 41L19 34L45 12L74 -4',green,3)
    L('M55 -20Q92 -47 112 -6M50 4L70 0M99 12L74 18',1.6,'#7fc0a5')
  },1,1+.038*v)
  c.restore()
}
function drawWhiteHound(c,o={}){
  const {P,L,S,F,at,fur,v,t}=bestiary(c,o)
  const ivory=o.colors?.fur??'#fffaf1'
  c.translate(0,v*3)
  at({x:-98,y:7},.14*v,()=>{
    P('M7 0Q-55 -18 -94 -8Q-112 1 -122 0Q-85 8 -66 -3Q-13 12 12 11Z',ivory,2.7)
  })
  P('M-44 9L-91 42L-191 48L-203 80L-197 89L-188 63L-81 57L-19 19 M66 13L91 51L150 58L159 65L172 60L161 49L113 40L101 10Z','#d9c9b2',2)
  P('M-115 -9C-84 -47 -19 17 51 -11Q75 -24 84 -52L73 -63L106 -69L139 -65L158 -67L163 -57L126 -39L119 -15Q112 12 87 24L155 45L181 44L191 51L185 58L148 56L64 34Q23 8 -16 22L-98 29L-136 46L-194 44L-202 70L-215 77L-203 29L-139 31Z',ivory,2.7)
  P('M100 -55Q88 -58 67 -55Q48 -47 79 -43Q86 -41 100 -55Z','#e8d8c7',2)
  L('M-110 2Q-79 -30 -18 8M64 -6Q86 -2 97 -39M-182 36L-136 34L-82 14M80 19Q98 11 111 -14M125 -46L156 -58',3,'#cdbca6')
  S(119,-57,4,2.5,'#30231e');S(161,-65,5,3,'#37291d')
  c.restore()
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
const scene={"version":1,"name":"彩绘词条","size":[1920,1080],"style":{"paper":0.53},"objects":[{"id":"book","type":"lectern","x":0,"y":0},{"id":"text","type":"glossScript","x":0,"y":0},{"id":"vines","type":"vines","x":0,"y":0},{"id":"interior","type":"chapel","x":351,"y":179},{"id":"blessing","type":"blessing","x":696,"y":257},{"id":"cross","type":"glossButton","x":1828,"y":73,"seed":1},{"id":"eye","type":"glossButton","x":1828,"y":956},{"id":"candle0","type":"votive","x":538,"y":437,"scale":0.88,"offset":0},{"id":"candle1","type":"votive","x":553,"y":446,"scale":0.97,"offset":0.72},{"id":"candle2","type":"votive","x":578,"y":401,"scale":1.35,"offset":1.44},{"id":"candle3","type":"votive","x":1224,"y":260,"scale":0.88,"offset":2.16},{"id":"candle4","type":"votive","x":1181,"y":417,"scale":1.14,"offset":2.88},{"id":"candle5","type":"votive","x":1219,"y":414,"scale":1.37,"offset":3.5999999999999996},{"id":"candle6","type":"votive","x":1197,"y":419,"scale":0.93,"offset":4.32},{"id":"candle7","type":"votive","x":1062,"y":502,"scale":1.17,"offset":5.04},{"id":"artist","type":"pilgrim","x":950,"y":368,"seed":1},{"id":"gertrude","type":"pilgrim","x":807,"y":412,"seed":2},{"id":"abbess","type":"pilgrim","x":1119,"y":337,"seed":3},{"id":"point","type":"manicule","x":836,"y":301},{"id":"cat","type":"marginalCat","x":1432,"y":272,"scale":1.05},{"id":"falcon","type":"gryllus","x":1445,"y":514,"scale":1.05},{"id":"frog","type":"toad","x":1414,"y":746},{"id":"hound","type":"whiteHound","x":537,"y":775}]}
const paint=createPainter(scene,{
  "lectern":{draw:drawLectern,bounds:[0,0,1920,1080],actions:[]},
  "glossScript":{draw:drawGlossScript,bounds:[0,-20,1392,957],actions:[]},
  "vines":{draw:drawMarginVines,bounds:[243,58,1740,960],actions:[]},
  "chapel":{draw:drawChapel,bounds:[-5,-7,1011,465],actions:[]},
  "blessing":{draw:drawBlessing,bounds:[-9,-10,265,100],actions:[]},
  "glossButton":{draw:drawGlossControl,bounds:[-30,-30,30,30],actions:[]},
  "votive":{draw:drawVotive,bounds:[-48,-85,48,15],actions:["flame","still"]},
  "pilgrim":{draw:drawShrineFigure,bounds:[-68,-34,61,184],actions:["pray","still"]},
  "manicule":{draw:drawManicule,bounds:[-55,-6,30,318],actions:["point","still"]},
  "marginalCat":{draw:drawMarginalCat,bounds:[-109,-124,168,104],actions:["groom","still"]},
  "gryllus":{draw:drawGryllus,bounds:[-72,-106,90,110],actions:["turn","still"]},
  "toad":{draw:drawMarginalToad,bounds:[-141,-79,179,103],actions:["breathe","still"]},
  "whiteHound":{draw:drawWhiteHound,bounds:[-236,-81,205,101],actions:["wag","still"]}
})
export { paint, scene, Stage }
