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
// assets/illumination.js
function drawFolioPaper(c,o={}){
  c.save()
  Draft.place(c,o)
  const {grad:G,wash,spot}=Draft.pen(c)
  const paper=o.colors?.paper??'#efdfbc'
  const rnd=Draft.random(o.seed??128)
  c.fillStyle=G(0,0,1920,0,'#c5a475',paper,'#fbeccf','#eeddb9','#e7d5b2',paper,'#dbc18e')
  c.fillRect(0,0,1920,1080)
  c.fillStyle=G(0,0,0,1080,'#83603246','#fff8ed10','#fff4c743','#a36d1e12')
  c.fillRect(0,0,1920,1080)
  for(let i=0;i<250;i++)wash(1920*rnd(),rnd()*1080,10+100*rnd(),i%3?'#9b623610':'#fffde62e')
  for(let i=0;i<4000;i++)spot(rnd()*1920,rnd()*1080,.3+rnd()*1.6,rnd(),i%2?'#62381815':'#fffdef39',rnd()*4)
  c.fillStyle=G(887,0,1015,0,'#89692b00','#82531e08','#75522319','#55442f4f','#43351b9a','#76542838','#815b1d18','#73542800')
  c.fillRect(887,0,128,1080)
  c.fillStyle='#51371846'
  c.fillRect(961,0,3,1080)
  c.restore()
}

function drawBookScript(c,o={}){
  c.save()
  Draft.place(c,o)
  const {line:L,grad:G}=Draft.pen(c)
  const color=(o.colors?.ink??'#563220').slice(0,7),red=o.colors?.rubric??'#bf190f'
  const rows=[
    ['vous en prie par amour :',618],['écoutez en grande application',713],
    ['de cet entendement subtil',657],['qui est en vous et en grande',693],
    ['diligence. Autrement faute',691],["d'être ainsi disposés tous",612],
    ['ceux qui entendront cela le',668],['comprendront mal.',499],
    ['Maintenant comprenez avec',748],['humilité un exemple simple',681],
    ["emprunté à l'amour mondain",746],['et appliquez le pareillement à',747],
    ["l'amour divin :",379]
  ]
  const rnd=Draft.random(o.seed??53)
  L('M70 0V1080 M829 0V1080 M0 91H960',1.6,'#90583084')
  for(let i=-1;i<16;i++){
    const y=151+i*64
    L('M'+(47+15*rnd())+' '+y+'l800 '+(rnd()-1)*4,1.2,'#935d3380')
    if(i>=0&&i<rows.length){
      const [text,w]=rows[i]
      const tone=G(65,0,758,0,color+'ba',color+'d6',color,color+'cf',color)
      rubric(c,text,69,y-35,w,32,tone,red)
    }
    c.save()
    c.globalAlpha=.036
    c.translate(822,y+26)
    c.scale(-1,1)
    rubric(c,rows[(i+3)%rows.length][0],0,0,692,29,'#684825','#684825')
    c.restore()
  }
  c.restore()
}

function drawLapis(c,o={}){
  c.save()
  Draft.place(c,o)
  const rnd=Draft.random(o.seed??7186)
  const {grad:G,line:L,spot}=Draft.pen(c)
  c.fillStyle=G(0,0,0,1010,'#132257','#1a2e66','#304e96','#688bde','#3d68af','#275098','#476ab0','#152553')
  c.fillRect(7,7,734,996)
  c.save()
  c.beginPath()
  c.rect(15,18,719,982)
  c.clip()
  for(let i=0;i<74;i++){
    const y=140+i*2.1,dx=rnd()*70
    L('M-32 '+(y+dx)+'Q230 '+(y-530)+' 558 '+(y-276)+'T830 '+y,2+rnd()*20,i%4?'#ced8ed0c':'#080d341c')
  }
  for(let i=0;i<800;i++)spot(732*rnd(),997*rnd(),5+rnd()*65,rnd()*14,i%3?'#10103909':'#f4eeff0c',rnd()-.5)
  for(let i=0;i<4500;i++)spot(728*rnd(),1000*rnd(),.2+1.4*rnd(),rnd(),i%3?'#0503113e':'#e1f5eb4c',rnd()*6)
  c.restore()
  for(const [offset,width,col] of [[7,15,'#211d17'],[7,10,'#c19a3b'],[4,3,'#ffe686'],[10,3,'#221a24'],[15,3,'#0d0d13'],[18,3,'#c2a33a']]){
    c.lineWidth=width
    c.strokeStyle=col
    c.strokeRect(offset,offset,748-offset*2,1013-offset*2)
  }
  for(let j=0;j<4;j++){
    c.save()
    c.translate(j===1||j===2?748:0,j>1?1013:0)
    c.rotate(Math.PI*j/2)
    const len=j%2?1013:748
    for(let i=0;i<350;i++){
      c.fillStyle=rnd()>.5?'#fff9b950':'#17131869'
      c.fillRect(rnd()*len,rnd()*19,rnd()*19,1+rnd()*2)
    }
    c.restore()
  }
  c.restore()
}

function drawCloudBank(c,o={}){
  c.save()
  Draft.place(c,o)
  const {line:L,paint:P,spot}=Draft.pen(c)
  const rnd=Draft.random(o.seed??30)
  const col=o.colors?.foam??'#e2e7ec'
  c.beginPath()
  c.rect(0,-19,712,100)
  c.clip()
  const wave='M-14 29 Q-4 15 10 26 Q33 34 39 18 C43 6 28 17 27 2 Q28 -7 46 -5 Q60 -12 71 -3 Q86 -2 86 9 Q86 17 69 15 Q60 27 77 30 Q95 29 101 18'
  for(let x=-27;x<770;x+=87){
    c.save()
    c.translate(x,7*rnd()+7)
    c.rotate(rnd()*.16-.08)
    c.scale(.99,.95+rnd()*.45)
    for(let k=0;k<6;k++){
      const x0=37+12*k
      L('M'+x0+' 33q-1 17 16 20',2+rnd()*2,k%3?'#eaa9989c':'#ffefe5aa')
    }
    L(wave,38,'#e1cbd173')
    L(wave,25,'#5d70b8b0')
    L(wave,14,'#31344ec5')
    L(wave,11,col)
    for(let i=0;i<25;i++)spot(92*rnd(),37*rnd(),8*rnd(),1+2*rnd(),i%2?'#fdf9ef36':'#586ba321',rnd())
    c.restore()
  }
  c.restore()
}
function drawLadder(c,o={}){
  c.save()
  Draft.place(c,o)
  const {line:L}=Draft.pen(c)
  const r=Draft.random(o.seed??33)
  c.rotate((r()-.5)*.44)
  const tone=o.colors?.gold??'#dbb74e'
  for(const pen of [[7,'#78502177'],[4.4,tone],[1.1,'#ffe58f94']]){
    L('M1 0L-1 122 M37 0L36 122',...pen)
    for(let i=0;i<6;i++)L('M-2 '+(9+20*i)+'l41 1',...pen)
    c.translate(-.55,-.65)
  }
  c.restore()
}
function drawStars(c,o={}){
  c.save()
  Draft.place(c,o)
  const r=Draft.random(o.seed??180),t=(o.time??0)*Draft.tau/11
  const {line:L}=Draft.pen(c)
  for(let i=0;i<43;i++){
    const x=r()*520,y=r()*251
    c.save()
    c.translate(x,y)
    c.rotate(r()*6)
    const q=.55+.45*Math.sin(t*2+i*3.31)
    const b=.6+q*.43
    c.scale(b,b)
    c.globalAlpha*=.48+q*.52
    L('M-10 1L9 -2 M-5 -9L6 8 M-6 9L4 -9 M-1 -4L1 2',1.9+r()*1.2,i%3?o.colors?.gold??'#f7ce54':'#e58d30')
    c.restore()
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
// assets/illuminated-figures.js
function setIcon(c,o){
  c.save()
  Draft.place(c,o)
  const t=Draft.tau*(o.time??0)/11
  const {paint:P,line:L,fill:F,grad:G,spot:S,at}=Draft.pen(c,o.colors?.ink??'#190f13')
  return {P,L,F,G,S,at,t,w:Math.sin(t*2)}
}
function drawPantocrator(c,o={}){
  const {P,L,F,G,S,at,t,w}=setIcon(c,o)
  const gold=o.colors?.gold??'#dbac46'
  const r=Draft.random(13)
  for(let i=0;i<25;i++){
    c.save()
    c.rotate(i*Draft.tau/25)
    const s=.64+r()*.36
    c.scale(s,s)
    F('M-12 -43C-17 -61 -4 -64 -7 -75Q-17 -85 -3 -100C-8 -84 10 -89 8 -71Q5 -58 14 -44Z',G(0,-91,0,-52,gold,'#dd842a','#bb4028'))
    L('M-3 -33Q-13 -51 -2 -62T-6 -97',1.3,'#ffcd55bb')
    c.restore()
  }
  S(0,-17,58,55,G(0,-84,0,26,'#d65029','#f5a03c','#f5c85a'))
  for(let j=0;j<17;j++){
    c.save()
    c.rotate(j*Draft.tau/17)
    F('M-11 -27Q-16 -40 -5 -53T-1 -75Q16 -64 7 -51Q-1 -43 9 -28Z',G(0,-32,0,-72,'#b72e24','#f9b643'))
    L('M-7 -30Q-14 -41 -4 -51T-4 -73',1.15,'#92351c')
    c.restore()
  }
  for(let j=0;j<21;j++){
    const x=-116+r()*209,y=50+r()*85
    S(x,y,28,19,'#1556a1')
    S(x-9,y,21,18,'#194b9c')
    for(let k=0;k<3;k++){
      c.beginPath()
      c.arc(x,y,12+k*4,-2.4,1.1)
      c.strokeStyle=gold;c.lineWidth=.8+r();c.stroke()
    }
  }
  P('M-20 21Q-32 39 -66 52L-82 56Q-89 96 -69 105L-32 113L-12 115L30 138Q62 132 62 94Q61 40 23 7Z',G(-42,24,11,109,'#9a4526',gold,'#d59632','#7b321a'),2,'#743a24')
  P('M-19 26L-57 50Q-64 70 -46 80Q-26 90 -17 73Q-9 60 23 85L32 71L24 34L16 23Z',gold,1.6,'#7c4223')
  for(let i=0;i<7;i++)L('M'+(-51+6*i)+' 52l9 10M'+(21+i*3)+' 41q18 34 8 74',1.4,'#933d23')
  L('M-39 43Q-22 61 14 55 M-25 62L9 65M-60 64Q-45 86 -22 74 M-70 80Q-46 110 -25 94',1.4,'#944224')
  iconHand(c,-70,75,-.33+.065*w,1.13)
  iconHand(c,25,118,-.56,.84)
  S(11,105,20,21,'#81451f')
  S(11,103,19,20,G(-3,87,27,118,'#f8cf68',gold,'#9b541b'))
  iconHead(c,-1,0,1.46,false,.05,t,true)
  P('M-24 -12L-29 -36L-23 -32L-19 -39L-13 -34L-6 -41L0 -36L7 -42L13 -35L20 -38L25 -32L31 -33L25 -10Q1 -21 -24 -12Z',gold,1.8,'#83421e')
  for(let i=-2;i<=2;i++)S(i*10,-23,1.3,1.5,'#78422e')
  c.restore()
}

function drawIlluminata(c,o={}){
  const {P,L,F,G,at,t,w}=setIcon(c,o)
  const robe=o.colors?.robe??'#554e55'
  c.translate(0,w*4)
  P('M-19 2Q-20 32 -45 58L-53 92Q-80 103 -104 116Q-79 131 -42 137Q-46 156 -94 171L-126 186Q-30 260 3 216Q30 185 31 123L50 74L18 29L19 -10Z',G(-25,20,0,213,'#332e38',robe,'#a89d93','#39323a','#696061'),2.4)
  for(let i=0;i<8;i++)L('M'+(-97+i*4)+' 117l13 -5 -4 -3 33 -12',.9,'#a3998d73')
  L('M-94 171Q-40 218 2 193M-53 157Q-38 197 14 179M-42 135Q-40 166 18 159M-123 185Q-86 169 -92 187M-75 176L-86 195',1.45,'#312932')
  P('M-19 29Q-17 8 -20 -3Q-21 -24 -2 -27Q22 -23 20 -8L13 31L18 46L-27 41Z',G(-17,-13,16,-5,'#a2978a','#544d56','#342e32'),2.3)
  iconHead(c,2,2,.92,true,.16,t)
  P('M-12 -10L-3 -14Q-19 4 1 19Q8 19 14 1L6 36L-13 40Z','#e2d6c1',1.2)
  P('M-30 39Q1 33 14 36Q62 59 59 98Q55 120 35 127Q30 152 -6 146Q-48 141 -44 100L-49 83Q-40 48 -30 39Z',G(-14,48,35,128,'#403a45',robe,'#796f73','#393236'),2.4)
  P('M-24 73L-16 50L17 56L32 84L20 102L-21 98Z','#564e54',1.4)
  for(let i=0;i<9;i++)L('M'+(-17+i*3.5)+' 60l9 35',.8,'#171419')
  P('M-51 90Q-42 53 -28 40Q-7 40 7 34Q-9 73 -51 90 M7 35Q34 41 52 68Q19 61 7 35Z','#403946',1.45)
  at({x:22,y:79},w*.045,()=>{
    iconHand(c,-5,8,.37,.85)
    iconHand(c,8,-11,-1.16,.89)
  })
  P('M-43 95Q-34 106 12 88Q19 116 10 133Q-9 152 -37 130Q-50 116 -43 95Z',robe,1.5)
  L('M-40 113Q-35 140 1 130 M26 83Q13 112 32 123 M34 88Q49 107 39 113',1.2,'#342e34')
  c.restore()
}
function drawFolioArtist(c,o={}){
  const {P,L,F,G,at,t,w}=setIcon(c,o)
  c.translate(0,-5*w)
  const tunic=o.colors?.tunic??'#be6550'
  P('M-11 117L-10 153L21 218L30 214L13 152L12 114 M10 115L23 154L70 202L78 198L44 145L41 117Z',G(0,120,40,200,'#182723','#55736e','#314849'),2)
  P('M13 208L25 214L34 211L29 232Q11 262 19 241Q23 231 14 222Z M63 195L77 192L83 199L76 223Q71 226 70 210L63 202Z','#655140',2)
  L('M12 177L22 172M16 180L24 177M28 165L39 157M35 170L45 162M39 173L48 166',1)
  P('M-5 65L53 68L66 113L32 125L9 121L2 113L-3 123L-18 119Z',G(-3,87,56,99,'#77312a',tunic,'#edbca4'),2)
  L('M5 82L2 112M12 84L24 121 M45 82L54 111',1.2,'#70352c')
  P('M-22 25L-5 14L26 13Q47 14 44 48L49 81L2 92L-23 76Z',G(-18,15,41,75,'#b5a18a','#716257','#9b856f'),2)
  at({x:-17,y:36},.08*w,()=>{
    P('M14 2L-2 33Q-18 42 -35 27L-53 -2L-34 -12L-13 9L-8 -8Z','#817164',2)
    iconHand(c,-47,-8,-1.02,.88)
    P('M-53 0L-43 -8L-36 -7L-29 2L-47 12Z','#d2c4a6',1.6)
    L('M-41 19L-24 8M-39 22L-25 11M-35 25L-24 15',1.35)
  })
  ringlets(c,0,-2,1.2)
  iconHead(c,-3,0,1.04,false,-.05+w*.07,t)
  P('M-18 25L14 30L15 33L-19 29Z','#af4228',1.7)
  L('M-11 30L-20 64M-5 32L-7 73M0 26L18 21',1.5)
  P('M-44 62L-8 80L-35 111L-73 93Z','#62242b',2.6)
  L('M-42 66L-67 93L-40 106',1,'#eecfa2')
  iconHand(c,-20,95,-1.77,.95)
  P('M32 29Q53 29 45 56L36 84L-24 102L-33 84L15 63L21 36',G(20,30,36,92,'#a7927d','#655649','#a89377'),2)
  L('M-23 82L-13 99M-19 80L-10 96M-16 79L-8 95 M11 65L26 77M19 59L26 67',1.35)
  c.restore()
}

function drawLadderLady(c,o={}){
  const {P,L,S,G,t,w}=setIcon(c,o)
  const silk=o.colors?.silk??'#6a3450',gold='#e1ad4a'
  P('M-13 23Q-29 58 -23 92L-47 167L-40 190L-18 183L-9 190L2 170L28 167L38 117L11 69L11 29Z',G(-40,64,36,89,'#321f3d',silk,'#814365','#332542'),1.5)
  for(let j=0;j<5;j++)L('M'+(-17+7*j)+' 58L'+(-41+14*j)+' 176',1.1,j%2?'#422336':gold)
  P('M-7 38L35 0L45 -27L53 -21L44 11L8 49Z',silk,1.4)
  iconHand(c,49,-19,0,.59)
  P('M-7 8L-11 28L4 34L7 8Z','#c48562',1)
  S(0,1,14,17,gold,-.2)
  L('M-8 -4Q-23 16 -21 40T-35 60',5,gold)
  iconHead(c,2,0,.7,true,-.4,t)
  iconHand(c,43,25,.37+w*.07,.68)
  P('M-20 33Q-25 49 -10 53L16 68L46 28L39 20L10 49L-9 35Z',silk,1.5)
  L('M-17 27L11 51L41 23 M-19 24L9 34L36 4L49 -20M-7 6L-21 49',1.4,gold)
  for(let j=0;j<15;j++)S(5+j*.9,69+j*6,1,1,gold)
  c.restore()
}

function drawCardinal(c,o={}){
  const {P,L,G,t,w}=setIcon(c,o)
  const red=o.colors?.scarlet??'#d53a20'
  P('M-20 18Q-52 21 -51 72L-58 153L72 153L45 134L35 41L17 13Z',G(-50,37,41,27,'#8d271b',red,'#852413',red),1.6,'#782312')
  for(let i=0;i<9;i++)L('M'+(23+i*1.4)+' 42l'+(-14+i*1.7)+' 90M'+(-32+i*1.7)+' 47l-19 98',.7,'#ecae47')
  P('M-19 8L-33 33Q-15 41 35 47L17 6Z','#e2c4a1',1)
  iconHead(c,0,-5,.87,false,.05,t,true)
  P('M-15 -12Q-16 -29 -25 -30L-9 -40L18 -25L14 -7Z',red,1.3)
  L('M-15 -16Q4 -15 16 -10M-22 -30L8 -16M-5 -36L-4 -20',2,'#efac33')
  iconHand(c,-41,33,-.24+.08*w,.88)
  P('M-48 84L-28 65L-12 66L1 69L9 90L-15 96Z','#e8ceb9',1.5,'#78311c')
  L('M-12 66L-22 93M-36 80L-26 70M-35 84L-25 75M-12 89L2 86 M-30 55L12 60',1.8,'#866247')
  P('M28 44Q39 73 20 96L-10 95L-8 78L6 75L15 45',red,1.4,'#862710')
  iconHand(c,-4,91,-1.9,.66)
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
const scene={"version":1,"name":"蓝金手抄本","size":[1920,1080],"style":{"paper":0.7},"objects":[{"id":"paper","type":"folioPaper","x":0,"y":0},{"id":"script","type":"bookScript","x":960,"y":0},{"id":"frame","type":"lapis","x":181,"y":24},{"id":"cloud1","type":"clouds","x":200,"y":306,"seed":2008},{"id":"cloud2","type":"clouds","x":200,"y":393,"seed":48862},{"id":"cloud3","type":"clouds","x":200,"y":487,"seed":95716},{"id":"cloud4","type":"clouds","x":200,"y":572,"seed":142570},{"id":"cloud5","type":"clouds","x":200,"y":676,"seed":189424},{"id":"cloud6","type":"clouds","x":200,"y":797,"seed":236278},{"id":"cloud7","type":"clouds","x":200,"y":892,"seed":283132},{"id":"ladder1","type":"ladder","x":451,"y":272,"seed":422},{"id":"ladder2","type":"ladder","x":646,"y":385,"seed":1345},{"id":"ladder3","type":"ladder","x":441,"y":471,"seed":10},{"id":"ladder4","type":"ladder","x":684,"y":574,"seed":1123},{"id":"ladder5","type":"ladder","x":351,"y":664,"seed":97},{"id":"ladder6","type":"ladder","x":727,"y":754,"seed":1057},{"id":"ladder7","type":"ladder","x":313,"y":883,"seed":89},{"id":"stars","type":"stars","x":220,"y":63},{"id":"gold-king","type":"pantocrator","x":783,"y":148},{"id":"illuminata","type":"illuminata","x":370,"y":418},{"id":"scholar","type":"folioArtist","x":790,"y":547},{"id":"lady","type":"ladderLady","x":294,"y":790},{"id":"bishop","type":"cardinal","x":814,"y":861},{"id":"nun-scroll","type":"nunScroll","x":172,"y":205}]}
const paint=createPainter(scene,{
  "folioPaper":{draw:drawFolioPaper,bounds:[0,0,1920,1080],actions:[]},
  "bookScript":{draw:drawBookScript,bounds:[-1,0,960,1080],actions:[]},
  "lapis":{draw:drawLapis,bounds:[-2,-3,751,1016],actions:[]},
  "clouds":{draw:drawCloudBank,bounds:[0,-20,712,81],actions:[]},
  "ladder":{draw:drawLadder,bounds:[-36,-13,73,137],actions:[]},
  "stars":{draw:drawStars,bounds:[-16,-16,536,267],actions:["shine","still"]},
  "pantocrator":{draw:drawPantocrator,bounds:[-162,-106,137,156],actions:["bless","still"]},
  "illuminata":{draw:drawIlluminata,bounds:[-133,-38,69,250],actions:["float","still"]},
  "folioArtist":{draw:drawFolioArtist,bounds:[-104,-44,91,258],actions:["reach","still"]},
  "ladderLady":{draw:drawLadderLady,bounds:[-54,-48,62,198],actions:["reach","still"]},
  "cardinal":{draw:drawCardinal,bounds:[-63,-44,81,159],actions:["bless","still"]},
  "nunScroll":{draw:drawNunScroll,bounds:[-1,-4,391,190],actions:["text","still"]}
})
export { paint, scene, Stage }
