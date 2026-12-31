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
// assets/ship-water.js
// Pigment strokes are laid once for the broad, still bands of sky and water.


function striateSea(c,rand,w,h,count,pigments,amount=1){
  for(let n=0;n<count;n++){
    const x=rand()*(w+360)-300,y=rand()*h,d=15+rand()*350
    c.strokeStyle=pigments[n%pigments.length]
    c.lineWidth=amount*(.5+rand()*rand()*8)
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(x+d*.4,y+rand()*6-3,x+d,y+rand()*3-1)
    c.stroke()
  }
}

function drawShipSky(c,o={}){
  c.save();Draft.place(c,o)
  const {blue='#163667',mist='#b4b6b0'}=o.colors??{}
  const {grad:G,line:L}=Draft.pen(c), rand=Draft.random(o.seed??43)
  c.beginPath();c.rect(0,0,1920,301);c.clip()
  c.fillStyle=G(0,0,0,270,blue,'#384d67','#687589','#879199',mist)
  c.fillRect(0,0,1920,301)
  striateSea(c,rand,1920,300,640,['#173e5c0a','#f1fce506','#faf0ef08','#11275f0e'],2)
  for(let j=0;j<4;j++){
    let y=rand()*36
    const wave=new Path2D()
    wave.moveTo(0,y)
    for(let x=0;x<1930;x+=98)wave.bezierCurveTo(x+44,y-39,x+54,y+40,x+98,y=rand()*60)
    L(wave,12+rand()*19,'#8293a825')
    L(wave,7,'#21324b45')
    L(wave,2,'#c3bfac22')
  }
  c.restore()
}

function drawCloudScroll(c,o={}){
  c.save();Draft.place(c,o)
  const {cloud='#d9dfd4'}=o.colors??{}
  const {line:L,fill:F,at:A}=Draft.pen(c),rand=Draft.random(o.seed??71)
  c.globalAlpha*=.165
  for(let i=0;i<8;i++)A(Draft.point(i*42,0),-.08+rand()*.17,()=>{
    F('M2 24 C-8 1 25 -9 29 10 C32 20 15 32 38 31 Q43 30 45 22 C44 44 19 41 15 31 C11 21 31 6 17 7 Q6 6 9 17 L6 29Z',cloud)
    for(let k=0;k<12;k++){
      const d=new Path2D(),x=rand()*6
      d.moveTo(x+4,24+rand()*8);d.bezierCurveTo(x+3,-9+rand()*16,30+rand()*5,-3,25,14)
      d.bezierCurveTo(24-x,19,18-x,31+rand()*10,36,34+rand()*4)
      d.quadraticCurveTo(42,34,45,18+rand()*11)
      L(d,.4,cloud)
    }
  },1,.91+rand()*.19)
  c.restore()
}

// The heads are modeled after woodcut masks. Several combs of fine curved
// hatching share one sweep, so the locks run with the current of air.
function drawBoreas(c,o={}){
  c.save();Draft.place(c,o,150,80)
  const {blue='#1c3659',chalk='#ada590'}=o.colors??{},r=Draft.random(o.seed??99)
  const {paint:P,fill:F,line:L,spot:E,grad:G,wash:W,within:C}=Draft.pen(c,blue)
  const comb=(d,n=22,amt=8)=>{
    for(let j=0;j<n;j++){
      c.save();c.translate((r()-.5)*amt,(r()-.5)*amt)
      c.globalAlpha*=.08+r()*.22;L(d,.5+1.4*r(),j%4?blue:chalk);c.restore()
    }
  }
  W(123,68,149,'#274368a9')
  F('M-2 122 Q-20 91 10 56 C-8 46 -14 20 15 4 C47 -10 68 17 90 -1 C119 -26 191 -27 211 6 C237 31 282 53 238 100 Q215 110 226 80 C187 71 231 145 158 117 C75 144 63 91 6 114',G(0,0,0,125,'#224674','#344d69bc','#5f738300'))
  const wave='M-12 26 C35 0 35 75 101 14 Q122 -5 144 17 M-6 87 C-14 38 33 99 61 67 C103 54 72 26 115 26 M6 125 C5 83 67 113 74 71 M156 12 C177 44 188 -17 214 28 C227 47 287 27 243 99 M186 31 C203 85 254 48 224 111'
  L(wave,15,'#1a3c686d');comb(wave,35,27);comb(wave,16,9)
  L('M8 15 C46 14 51 61 96 15 M5 115 Q13 100 32 100 M177 41 Q193 77 222 72',2,'#c8ad7169')
  const mask='M98 49 C101 8 146 9 167 24 Q186 32 181 57 C196 72 183 80 188 95 C189 116 168 138 141 121 Q111 133 90 114 Q69 93 98 49Z'
  F(mask,G(105,31,130,124,'#496078',blue,'#445c74',blue))
  C(mask,()=>{
    W(127,95,42,'#7b827ba2')
    W(168,40,32,'#86898093')
    comb('M91 64 C70 105 113 141 150 114 M99 71 Q91 113 124 123 M126 39 Q141 33 151 39 M162 41 Q170 32 177 36',14,7)
    for(let j=0;j<42;j++){
      const x=84+2.3*j,y=75+r()*22
      const d=new Path2D();d.moveTo(x,y);d.quadraticCurveTo(x+4*r(),y+26,x+25,129+r()*20)
      L(d,.7+r()*.8,j%3?'#16254249':'#d1c39f37')
    }
  })
  comb('M80 81 Q86 46 113 45 M89 76 Q74 111 107 121 M119 59 Q125 47 148 54 M161 57 Q175 40 180 53',15,6)
  F('M119 60 Q126 52 150 55 L145 61 L135 63 Q130 60 119 60 M165 56 Q173 47 179 51 L181 56Z','#10254a')
  E(134,63,9,4,'#516079',-.11);E(140,62,4,5,blue);E(175,57,3,4,blue)
  F('M157 49 L167 75 Q157 87 147 83 Q151 78 155 77Z','#13294d')
  L('M157 64 L158 76 L165 74 M173 75 Q187 82 178 96 M110 64 Q99 82 105 97',2.6,'#a49e8e73')
  F('M146 89 Q157 91 167 90 Q172 82 182 89 L177 96 Q166 105 156 101 Q156 114 146 117 Q157 102 146 89','#172a4c')
  L('M159 94 Q172 98 177 91 M161 101 L173 100 M135 107 Q150 104 149 88',2,'#968979a8')
  comb('M133 9 Q150 24 145 -4 M135 24 C151 19 169 30 178 0 M75 56 C24 84 1 23 -11 37 M47 94 Q-4 99 12 62',16,12)
  c.restore()
}

function drawZephyr(c,o={}){
  c.save();Draft.place(c,o)
  const {gold='#ffbd4d'}=o.colors??{},rand=Draft.random(o.seed??382)
  const t=(o.action==='still'?0:(o.time??0)-.65)*Draft.tau/11
  c.strokeStyle=gold
  const fade=c.globalAlpha
  for(let j=0;j<40;j++){
    const x=250+rand()*97, y=45+rand()*78+(j%7===1?38:0)
    const breeze=Math.sin(t*4+j*.18)
    c.globalAlpha=fade*(.17+rand()*.6)*(.79+.21*breeze)
    c.beginPath();c.moveTo(rand()*35,rand()*11-6)
    c.bezierCurveTo(105,rand()*38,210,y-rand()*85,x+breeze*14,y+breeze*5)
    c.lineWidth=.42+rand()**3*2.1;c.stroke()
  }
  c.restore()
}

function drawShipHills(c,o={}){
  c.save();Draft.place(c,o,0,296)
  const {hill='#39607a',far='#507588'}=o.colors??{},r=Draft.random(o.seed??93)
  const {fill:F,grad:G,within:C,line:L}=Draft.pen(c)
  const back='M0 263 C122 198 105 246 218 269 C351 301 390 227 508 264 C626 298 775 165 965 221 C1066 250 1124 286 1275 266 C1402 247 1439 304 1621 242 C1742 200 1762 264 1920 269 V298 H0Z'
  const near='M0 273 Q107 296 150 275 Q268 315 416 277 Q488 292 556 284 C725 224 809 300 922 261 C1024 224 1050 287 1229 260 Q1359 243 1450 269 Q1549 247 1700 280 Q1856 299 1920 266 V298 H0Z'
  for(const d of [back,near]){
    F(d,G(0,d===near?266:205,0,295,hill,d===near?'#3b6077':far,d===near?hill:'#7d9192'))
    L(d,4,'#1c406039')
    C(d,()=>{
      striateSea(c,r,1920,310,830,['#d1e6d21a','#1b375d26'])
      for(let i=0;i<90;i++){
        const x=r()*1920,y=216+r()*92
        const path=new Path2D();path.moveTo(x-150,y+31);path.quadraticCurveTo(x,y-30,x+210,y+13)
        L(path,.6+r()*3,i%2?'#c6ddc414':'#13325b20')
      }
    })
  }
  c.restore()
}

function seaCrest(c,r,a,light,dark){
  c.save()
  const {fill:F,grad:G,line:L}=Draft.pen(c)
  c.globalAlpha*=a
  F('M-94 1 Q-20 -7 0 -55 Q20 -22 83 -5 L63 1 L39 -5 L30 4 L21 1 L3 4 L0 0 L-29 5 L-34 1Z',G(0,-49,0,6,dark,dark,'#35544900'))
  F('M-95 2 Q-17 -13 0 -54 Q1 -20 -5 -10 L-11 -1 L-15 -4 L-37 1Z',G(0,-20,-84,-17,light,'#d8d7b971'))
  for(let j=0;j<39;j++){
    const x=(r()-.48)*158,sign=Math.sign(x)
    const d=new Path2D()
    d.moveTo(r()*5-3,-53+r()*28)
    d.quadraticCurveTo(x*.32,-12*r(),x,6-r()*16)
    L(d,r()*2.6+.32,sign<0?(j%3?'#ddd9bc41':'#697f7150'):(j%4?'#24473f41':'#b2ab8f61'))
  }
  c.restore()
}

function drawShipSea(c,o={}){
  c.save();Draft.place(c,o)
  const {haze='#b3b5a5',ocean='#687f7e',deep='#455a5a'}=o.colors??{},r=Draft.random(o.seed??674)
  const {grad:G,at:A}=Draft.pen(c)
  c.beginPath();c.rect(0,0,1920,784);c.clip()
  c.fillStyle=G(0,0,0,784,haze,'#b3b7a9','#99a59a',ocean,ocean,ocean)
  c.fillRect(0,0,1920,784)
  c.fillStyle=G(80,774,360,478,deep,'#43525300');c.fillRect(0,0,1920,784)
  striateSea(c,r,1920,784,1450,['#d2dfcb18','#4b859012','#dcccbf0f','#5569600b'],.75)
  const m=c.getTransform()
  const cull=m.b===0&&m.c===0&&m.a>0&&m.d>0
  for(const [y,x,step,w,a] of [[61,45,145,.85,.47],[99,-37,143,.72,.28],[174,-32,143,.86,.51],[214,27,141,.8,.24],[287,1,148,.83,.35],[330,-78,149,.85,.26],[418,100,154,.86,.64],[473,8,151,1,.68],[513,143,169,.92,.69],[569,62,220,1,.84],[659,163,255,.99,.79],[719,56,275,1,.76]]){
    for(let i=x;i<2020;i+=step){
      const p=Draft.point(i+r()*10,y+r()*5),seed=r()*4294967296
      if(cull&&(m.e+(p.x+104)*m.a<0||m.e+(p.x-104)*m.a>c.canvas.width||
        m.f+(p.y+18)*m.d<0||m.f+(p.y-62)*m.d>c.canvas.height))continue
      A(p,0,()=>seaCrest(c,Draft.random(seed),a,'#d4d3b4','#324f49'),w,w)
    }
  }
  c.restore()
}
function drawWaveTip(c,o={}){
  c.save();Draft.place(c,o)
  const {light='#d2d4bc',dark='#234440'}=o.colors??{}
  const t=(o.action==='still'?0:(o.time??0)-.65)*Draft.tau/11
  c.translate(Math.sin(t*3)*4,Math.sin(t*5)*3)
  seaCrest(c,Draft.random(o.seed??92),.95,light,dark)
  c.restore()
}
;
// assets/ship-wood.js
function drawScarletSail(c,o={}){
  c.save();Draft.place(c,o,1050,0)
  const {sail='#db8f8e',shadow='#862d2b'}=o.colors??{}
  const {grad:G,fill:F,line:L,within:C}=Draft.pen(c),r=Draft.random(o.seed??561)
  const cloth='M887 -5 C970 69 999 169 1033 283 L1053 414 Q1115 452 1166 440 C1295 378 1389 151 1317 -5Z'
  F(cloth,G(956,168,1275,46,shadow,'#ae504f',sail,sail))
  C(cloth,()=>{
    F('M940 -8 Q1040 112 1127 402 L1072 393 Q1023 128 900 0Z','#6e252822')
    for(let i=0;i<360;i++){
      const x=861+Math.pow(r(),1.75)*485,h=60+r()**2*527
      const k=(1444-x)*.00081
      const y=i%3===0?r()*490:-22
      const d=new Path2D();d.moveTo(x+k*y,y)
      d.quadraticCurveTo(x+k*y+h*k*.8,y+h*.43,x+k*y+h*k*.91,y+h)
      L(d,.3+2*r()**2,i%4===0?'#f8c8b13e':i%2?'#7b161e30':'#3e19171d')
    }
  })
  L('M1317 -5 C1389 151 1295 378 1166 440 M887 -5 C970 69 999 169 1033 283',2.1,'#76282167')
  c.restore()
}

function drawShipMast(c,o={}){
  c.save();Draft.place(c,o,1014,788)
  const {oak='#ae784a',ink='#5e3520'}=o.colors??{}
  const {grad:G,paint:P,line:L,at:A}=Draft.pen(c,ink)
  A(Draft.point(1015,803),.052,()=>{
    P('M-11 8 L-9 -815 L11 -815 L10 8Z',G(-11,0,11,0,ink,oak,'#caa36b','#ddbd84',oak),2.6)
    L('M-5 7 L-6 -337 M1 -608 L0 -808 M3 6 L5 -238 M7 -469 L6 -703',1.4,'#4b291747')
    L('M-3 -585 L-3 -751 M2 -238 L3 -510 M3 -525 L3 -757 M-3 8 L-1 -165',1.45,'#e4d19e97')
    P('M-10 -265 L-18 -272 L-15 -280 L-7 -276 L43 -227 Q49 -223 44 -219 Q40 -215 36 -219Z',oak,2)
    P('M-10 -313 L-33 -325 Q-41 -331 -36 -336 L-32 -338 L30 -295 Q29 -286 24 -286Z',oak,2)
    L('M-25 -329 L27 -291 M-10 -270 L41 -219',1.7,'#efd28d6f')
    P('M42 -227 Q36 -224 38 -218 Q47 -213 45 -223Z','#80522d',1.3)
  })
  c.restore()
}

function drawBowsprit(c,o={}){
  c.save();Draft.place(c,o,1395,530)
  const {oak='#b6804c',ink='#533018'}=o.colors??{},r=Draft.random(o.seed??617)
  const {grad:G,paint:P,line:L,at:A,within:C}=Draft.pen(c,ink)
  A(Draft.point(1689,232),.746,()=>{
    const d='M-16 6 Q-23 205 -59 462 L48 462 Q17 219 13 -1 Q0 -5 -16 6Z'
    P(d,G(-29,0,25,0,ink,oak,'#8b5732',oak,'#6e3e21'))
    C(d,()=>{
      for(let i=-54;i<=55;i+=2+r()*3){
        const p=new Path2D();p.moveTo(i*.3,-5);p.quadraticCurveTo(i*.36+r()*6,190,i*1.13,464)
        L(p,1+r()*2,i%1>.23?ink:'#d4a66d')
      }
      let y=38
      for(let j=0;j<8;j++){
        A(Draft.point(0,y),-.051,()=>{
          P('M-55 -6 Q-18 -3 60 -15 V-6 Q4 5 -55 2Z','#b68d5a',2.4)
          L('M-56 -2 L58 -11',1.6,'#deb379')
        })
        y+=42+j*3
      }
    })
  })
  c.restore()
}

function drawShipDeck(c,o={}){
  c.save();Draft.place(c,o,902,750)
  const {oak='#ab7443',ink='#663b1f'}=o.colors??{},r=Draft.random(o.seed??456)
  const {paint:P,grad:G,within:C,line:L,fill:F}=Draft.pen(c,ink)
  const d='M281 626 L310 527 L519 500 L589 585 Q570 627 663 664 C727 738 1094 703 1305 581 Q1408 562 1447 517 Q1481 711 1210 849 L812 855 L302 745Z'
  P(d,G(800,678,800,837,'#b77f4b',oak,'#6e442a','#a36635'))
  C(d,()=>{
    for(let x=640;x<1410;x+=4+r()*8){
      const p=new Path2D();p.moveTo(x,556);p.lineTo(x+27,772);L(p,.8+r()*1.8,x%10>8?'#f4cb8161':'#4329149b')
    }
    F('M560 740 C904 769 1199 742 1427 592 L1414 801 L660 875Z',G(829,742,865,807,'#ac733e','#c6945c'))
    L('M560 740 C904 769 1199 742 1427 592',5)
    L('M810 761 C1105 762 1332 662 1406 620 M755 789 C1105 801 1332 686 1406 636 M884 820 Q1221 797 1395 666',2.2)
    for(let j=0;j<123;j++){
      const x=290+220*r(),p=new Path2D();p.moveTo(x,606);p.lineTo(x+8*r(),480)
      L(p,r()*3,j%2?'#5c2e1a2e':'#e8b57140')
    }
  })
  P('M276 642 L313 546 L328 558 L333 619 L297 685Z',G(283,638,328,613,'#744624',oak,ink))
  L('M281 634 L304 674 M279 644 L301 680 M287 620 L310 658 M290 611 L309 645 M294 596 L313 636 M299 583 L321 627 M303 572 L323 620 M310 565 L325 610',1.6)
  c.restore()
}

// A single fair curve gives each strake its upward turn at the prow.
function shipBoard(x){
  const a=(x-444)/1026
  return 658+155*(1-(1-a*1.62)**2)-173*Math.pow(a,10)
}
function drawShipHull(c,o={}){
  c.save();Draft.place(c,o,863,842)
  const {oak='#bc8a55',ink='#633b20',light='#d6aa77'}=o.colors??{},r=Draft.random(o.seed??83)
  const {grad:G,paint:P,line:L,fill:F,within:C}=Draft.pen(c,ink)
  P('M305 751 L297 670 Q288 640 329 614 L500 598 L520 500 L586 584 C571 625 597 653 657 650 Q677 645 683 666 C703 732 740 755 791 785 L771 854Z',G(349,666,724,750,'#7a4b29',oak,light))
  P('M329 614 L500 598 Q548 617 504 655 L330 685 Q359 654 329 614Z',G(417,612,428,674,'#80552f',oak,ink),2.7)
  L('M521 503 L574 586 Q552 641 611 658 L663 665 Q729 770 749 772 L531 650 L532 638 Q554 614 521 590 L528 555 L529 591 M522 539 Q527 548 564 585 Q549 635 592 655 Q615 669 658 671 L676 704 M503 600 L519 510 M533 646 Q553 604 517 594',1.7,'#8a512d')
  L('M585 662 L644 675 M579 606 Q564 637 610 655 L651 657 M509 592 L518 527 L522 534 M672 684 Q688 720 734 758',3.3,'#f4ce8c7b')
  P('M305 758 L328 676 Q426 668 471 654 L859 851Z',G(422,655,395,720,'#b1804c','#79502d'))
  const transom='M303 770 Q286 696 296 662 Q304 629 332 616 C361 624 407 669 370 675 Q323 679 317 711Z'
  P(transom,oak,2.4)
  C(transom,()=>{
    for(let j=0;j<21;j++){
      const d=new Path2D(),x=307+j*4
      d.moveTo(x-54,605);d.quadraticCurveTo(x+17,641,x-15,710+j*2);L(d,1.2+r()*2.7,j%3?ink:light)
    }
  })
  for(let j=0;j<3;j++){
    c.save();c.translate(j<2?j*61:127,j*28)
    P('M331 694 Q333 683 345 682 L515 655 Q531 653 537 667 L344 709 Q331 708 331 694Z',G(412,665,419,700,'#b68753','#8f5a31','#5b351d'),2.3)
    L('M345 686 L517 657 L532 663',2,'#cca064b2')
    c.restore()
  }
  P('M326 716 Q356 706 420 703 L413 722 L310 740Z M311 744 L417 732 L412 747 L310 772 L301 764Z','#784723',2.6)
  const strake='M305 766 Q365 786 436 656 L458 657 C571 750 752 799 958 812 C1102 827 1308 798 1448 525 C1493 684 1492 824 1367 930 Q1242 1039 1142 1068 L692 1068 Q467 1033 386 948 Q324 882 305 766Z'
  P(strake,G(855,720,834,1070,light,oak,'#ba8b55','#a2723f','#74411f'),1.9,'#8f592f')
  C(strake,()=>{
    F('M257 745 Q409 780 446 632 L536 1050 L300 948Z',G(318,869,484,788,'#764222','#a06739','#b47a46','#7e4827'))
    for(let j=0;j<148;j++){
      const x0=414+r()*905,y0=r()*322,Lg=80+r()*840
      const d=new Path2D()
      for(let x=x0-350;x<Math.min(x0+Lg,1510);x+=39)d.lineTo(x,shipBoard(x)+y0+1.6*r())
      L(d,1+r()*2.9,j%3===1?'#4b29152e':'#efd59a36')
    }
    for(let j=0;j<118;j++){
      const x=251+163*r(),d=new Path2D()
      d.moveTo(x,631);d.quadraticCurveTo(x+20,913,x+121,1042)
      L(d,.44+r()*2.8,j%3===1?'#4b291533':'#efd59a21')
    }
    for(const y0 of [47,145,249]){
      const d=new Path2D()
      for(let x=455;x<1503;x+=4)d.lineTo(x,shipBoard(x)+y0+1.1*r())
      L(d,1.5+r()*2)
      if(y0>170)continue
      for(let x0=461;x0<1496;x0+=81){
        const edge=new Path2D()
        for(let x=x0;x<=x0+81;x+=3)edge.lineTo(x,shipBoard(x)+y0+11+(x>x0+54?17:0)+1.6*r())
        edge.lineTo(x0+81,shipBoard(x0+81)+y0+12)
        L(edge,1.7)
      }
    }
    L('M306 804 Q351 836 466 743 M307 815 L326 837 L337 831 L342 851 L357 847 L354 833 L372 830 L379 845 L395 833 L391 819 L411 805 L421 826 L431 817 L425 801 L469 773 M347 913 Q423 951 500 825 M350 931 L391 942 L398 951 L414 946 L412 935 L435 917 L449 937 L467 925 L458 906 L483 884 M451 1011 Q492 952 521 927',2)
    L('M460 655 C692 837 1091 842 1276 733 Q1356 684 1446 525',5.5,'#f3d8a2ac')
  })
  P('M429 652 Q450 642 465 644 L545 1038 L500 1024Z',G(450,710,506,700,'#a27545','#85502b',oak,light),2)
  P('M401 659 Q393 653 402 649 Q452 619 466 636 L467 645 Q423 652 401 659Z',light,2.7)
  L('M431 656 L502 1013 M445 650 L534 1026 M404 652 L406 657 M413 646 L416 654 M429 638 L430 651 M438 636 L439 646 M457 631 L458 643',2.4,'#683819ad')
  L('M459 659 L520 928 M463 660 L477 745 M445 636 L446 641 M434 643 L433 646',3.6,'#ebc991b3')
  c.restore()
}
;
// assets/ship.js
// All figure drawings use common hand and eye conventions but separate
// silhouettes. Shared pivot functions keep props in their owners' grips.
const shipPoint=Draft.point
const shipInk='#100c0b'
function shipTime({time=0,action}){
  return ((action==='still'?.65:time)-.65)*Draft.tau/11
}
function shipTurn(c,x,y,a,fn){
  c.save()
  c.translate(x,y);c.rotate(a);c.translate(-x,-y)
  fn()
  c.restore()
}
function shipTool(c,o,x,y){
  c.save();Draft.place(c,o,x,y)
  const {ink=shipInk,skin='#dfaf8c'}=o.colors??{}
  const {paint:P,grad:G,line:L,fill:F,spot:E,wash:W,within:C,at:A}=Draft.pen(c,ink)
  const t=shipTime(o),s=Math.sin
  const blinkPhase=1+(x*1.63+y*.88)%4
  function flesh(d,x,y,size=50,w=2.3){
    P(d,G(x-size*.39,y+size*.43,x+size*.41,y-size*.22,'#b97559',skin,'#f0cba6'),w)
  }
  function cloth(d,tone,x,y,size,w=2.5){
    P(d,tone,w)
    C(d,()=>{
      W(x,y,size,'#f9edbd55')
      W(x+size*.7,y+size*.98,size*.9,'#35170d57')
    })
  }
  function eye(x,y,w,h,angle=0,look=0,mode=0){
    const opening=1-Draft.ease((Math.cos(3*t+blinkPhase)-.978)/.022)
    A(shipPoint(x,y),angle,()=>{
      if(opening>.04){
        A(shipPoint(0,0),0,()=>{
          P('M-7 1 Q-1 -6 7 .5 Q2 5 -7 1Z','#f0dfc2',1.35)
          E(look*2.7,-.25,2.4,2.7,ink)
          if(w>5)E(look*2.7-.8,-1.1,.72,.62,'#fff4c4')
        },1,opening)
      }
      F('M-8 2 Q-2 -6 7 0 Q0 -2 -8 2')
      if(mode===1)L('M-4 5 Q1 7 5 3 M-8 0 L-9 -3',1)
      if(mode===2)L('M-6 -2 Q-1 -5 7 -1',1)
    },w/7,h/4)
  }
  function bell(x,y,r=8){
    E(x,y,r,r,ink);E(x,y,r*.76,r*.74,G(x-r,y-r,x,y+r,'#d3b882','#958169','#544c41'))
    A(shipPoint(x,y),0,()=>{
      L('M-6 2 Q3 -5 7 1 M0 2 Q-1 5 4 6',1.7)
      E(.3,1.6,1.8,1.8,ink)
      L('M-5 -3 L-2 -4',1,'#faf0da')
    },r/8,r/8)
  }
  function cockade(x,y,angle,tone='#496052'){
    A(shipPoint(x,y),angle,()=>{
      for(let i=0;i<5;i++)A(shipPoint(i*10-21,1.5*Math.abs(i-2)**2),(i-2)*.33,()=>{
        P('M-3 5 Q-11 -11 -3 -11 Q4 -11 7 6Z',tone,2)
      })
    })
  }
  function grip(x,y,a=0,sx=1,sy=1){
    A(shipPoint(x,y),a,()=>{
      flesh('M-17 -10 L-3 -14 Q15 -12 16 1 L11 13 L-5 18 Q-19 13 -17 -10',0,0,30)
      flesh('M-16 4 L-19 -4 L-17 -13 L-12 -14 L-9 -11 L-6 -16 L-1 -16 L1 -13 L5 -15 L10 -12 L11 -8 L15 -8 L16 -2 L11 7 L3 5 L-3 7Z',0,-4,31,1.95)
      L('M-10 0 L-9 -11 M-2 2 L1 -13 M7 1 L11 -8 M-15 -1 L-9 0 L-3 3 L5 2 Q4 5 1 8 M-10 11 L-3 7',1.7)
    },sx,sy)
  }
  function finish(...segments){
    if(o.bones)Draft.bones(c,segments.map(pts=>pts.map(([x,y])=>shipPoint(x,y))))
    c.restore()
  }
  return {P,G,L,F,E,W,C,A,ink,t,s,cloth,flesh,eye,bell,cockade,grip,finish}
}

function drawShipPainter(c,o={}){
  const {P,G,L,F,E,W,C,A,t,s,cloth,flesh,eye,finish}=shipTool(c,o,844,794)
  const {coat='#89725a',cap='#a74934',hose='#344945',tunic='#a95644',hair='#ac7941'}=o.colors??{}
  cloth('M812 689 Q797 748 793 761 L784 803 L814 812 L825 754 L850 699Z',hose,798,789,40)
  cloth('M862 690 Q858 721 846 765 L842 802 L871 805 L882 759 Q901 733 903 696Z',hose,850,789,42)
  L('M802 751 L812 753 M788 792 L800 796 M847 763 L858 766 M848 774 L863 776',1.5,'#14141582')
  const lift=1.5*s(3*t)
  c.translate(0,lift)
  cloth('M793 587 L904 572 L919 707 Q905 716 874 716 L873 668 L869 717 Q821 719 784 707Z',tunic,835,702,58)
  F('M789 704 L799 631 L822 650 L809 706Z M907 648 L918 708 L910 711Z','#571e162c')
  L('M795 706 L806 638 M913 705 L900 646 M875 640 L873 673 M877 634 L887 631 M878 640 L886 637 M866 643 L855 649 M866 649 L856 654 M865 655 L850 661',1.5,'#48291c')
  cloth('M874 487 Q912 493 914 542 L919 601 Q910 614 900 612 L877 591Z',coat,887,499,62)
  cloth('M812 487 Q846 475 891 491 Q908 510 905 546 L906 599 L883 596 L878 520 L866 597 L803 607 Q794 541 812 487Z',coat,815,552,74)
  F('M810 503 L838 540 Q820 575 829 604 L812 607Z M895 494 L903 538 L905 592 L895 576Z','#43271c40')
  L('M822 497 L837 504 M884 508 Q891 571 887 590 M872 509 L861 590 M883 584 L886 595',1.5,'#4b2c20')
  flesh('M837 452 L867 454 L864 478 L886 492 L841 501 L812 493 L834 481Z',854,484)
  P('M810 490 Q857 499 875 488 L886 491 Q872 505 820 497Z','#c2ad88',2)
  P('M858 508 L888 503 L889 507 L860 512Z','#a1412c',1.9)
  P('M813 603 L870 596 L880 603 L888 598 L908 600 Q923 583 923 600 Q920 606 916 609 Q926 626 917 640 Q911 646 905 641 L895 618 L871 618 L813 621Z','#8c3a2a',2.3)
  P('M820 603 L863 601 L861 612 L816 618Z','#643c27')
  cloth('M791 496 Q770 540 773 590 Q771 635 787 652 L815 660 L839 645 L828 613 L816 616 Q828 562 821 522 Q816 495 791 496Z',coat,794,563,51)
  L('M781 624 L789 640 L815 639 L828 628 M782 615 L808 620 M822 545 L829 574 M779 630 L785 636',2)
  flesh('M823 645 L843 655 L854 666 L852 686 L838 692 L829 684 L823 688 L815 679 L816 666 L811 658Z',837,664,33)
  P('M801 640 L823 635 L830 627 L842 650 L817 664Z','#b6a986')
  L('M847 663 L849 672 L844 680 L839 681 L839 687 M849 672 L854 675 M829 685 L835 683 M818 673 L823 677 M847 682 L844 688',1.9)
  shipTurn(c,847,473,.085*s(t*2)+.035*s(t*5),()=>{
    cloth('M808 431 Q792 441 811 456 Q816 470 798 475 Q786 476 794 494 Q808 512 834 499 C847 498 837 491 838 484 L836 446 Q868 466 884 440 Q889 425 875 409 Q830 389 808 431Z',hair,801,493,52)
    L('M812 443 C830 461 794 467 813 476 Q821 481 805 494 Q814 500 822 492 M806 454 Q813 460 803 464 Q789 473 799 481 Q811 489 804 492 M816 446 C844 457 809 465 822 482 Q834 494 826 499 M875 421 Q868 434 880 445 M812 494 Q806 488 813 484',1.5,'#412414')
    flesh('M832 429 L851 409 L869 405 Q879 414 876 432 L880 443 L875 445 L881 462 Q872 474 852 469 L839 464 L832 465 L825 456 L828 449 L834 449Z',854,440,55)
    F('M836 456 L838 439 L843 421 L856 412 Q853 418 849 421 L835 433 L842 446Z','#a9654b')
    F('M838 436 Q847 424 854 423 L854 427 L843 432Z M861 425 L867 420 L871 423 L869 425 L865 424 L861 429')
    eye(849,436,6.3,4,-.47,1);eye(869,431,4.2,3,.42,.8)
    L('M859 427 L862 435 L870 443 L863 446 L855 443 L853 446 M844 443 L851 440 M862 432 L868 439 M859 450 Q866 455 873 449 M865 457 L874 454 M829 454 L831 459 L834 456',1.75)
    F('M859 454 L864 455 L875 450 L877 452 L865 457Z')
    E(870,464,5,1.1,'#8e573a',-.3)
    cloth('M802 444 C787 431 805 419 812 410 Q836 383 854 392 Q861 393 860 401 L875 404 L870 408 Q838 414 823 442 Q810 460 800 456 L806 444Z',cap,835,391,37)
    F('M802 444 Q816 443 823 423 L819 445 Q813 455 802 454Z','#69271e')
    L('M801 445 Q814 445 824 420 M823 438 Q830 420 863 402 M822 416 Q817 423 818 430 M825 460 Q808 469 813 474',1.9)
  })
  finish([[798,791],[814,708],[835,607],[852,490],[852,430]],[[793,514],[790,602],[831,665]],[[880,698],[860,792]])
}

function drawFlowerFool(c,o={}){
  const {P,G,L,F,W,A,t,s,cloth,flesh,eye,finish}=shipTool(c,o,397,601)
  const {hood='#4e693f',coat='#93372c',brocade='#b48b37'}=o.colors??{}
  cloth('M326 547 Q330 502 361 490 L415 481 Q478 479 476 587 L441 583 Q402 588 373 598 Q332 613 326 547Z',coat,355,568,54)
  P('M348 534 L378 504 L420 487 L446 582 L371 586Z',brocade)
  F('M350 529 L371 545 L384 494 L402 556 L423 505 L431 576 L391 584 L383 542 L359 563Z','#70251c')
  cloth('M343 507 Q313 511 331 577 Q345 605 367 602 Q399 599 398 570 L377 547 L346 559Z',coat,359,578,45)
  L('M331 556 Q352 586 380 579 M354 531 L343 551',2.3)
  cloth('M366 481 Q365 537 398 540 Q421 542 432 496 L476 507 Q455 473 404 479Z',hood,406,509,41)
  L('M371 513 Q400 544 420 503 M380 530 L391 539 L397 533 M443 490 L472 506',2)
  shipTurn(c,398,494,-.091*s(2*t)-.03*s(t*6),()=>{
    cloth('M374 431 Q346 383 316 410 Q324 381 356 388 Q380 388 383 414 L397 431Z',hood,350,390,39)
    P('M313 403 Q323 398 329 403 L327 415 Q320 421 311 414Z','#973628')
    L('M352 393 Q366 397 370 407 M332 402 L356 403 L368 413',2.4)
    P('M337 448 L331 428 Q335 421 345 426 L343 416 Q348 407 357 418 L357 410 Q364 399 377 417 L380 410 Q390 408 393 429Z',brocade)
    L('M346 425 L351 436 M358 416 L362 424 M376 415 L377 425',2)
    cloth('M331 443 Q374 399 401 424 L428 463 Q451 496 399 504 Q367 508 358 484 L333 472 L336 466 Q321 470 318 500 L307 504 Q306 441 331 443Z',hood,361,427,62)
    F('M311 486 Q321 446 352 452 L340 464 L335 462 Q337 475 356 489 L359 496 L340 489 L335 469 L316 489 M374 491 L390 498 L406 501 L382 501Z','#243429')
    L('M329 443 Q348 445 355 454 L337 462 L328 462 M350 467 L353 478 L362 487 M349 450 L331 454 L317 477',2.1)
    flesh('M366 453 L399 424 Q412 428 416 449 L420 455 Q435 460 433 475 Q423 495 403 493 L378 486 L369 480Z',402,462,60)
    W(384,471,14,'#b554417f')
    F('M379 464 Q381 445 392 443 L395 447 Q385 447 379 464 M400 439 Q406 434 412 435 L412 440 L402 442Z')
    eye(390,460,7.3,4.6,-.94,1,1);eye(409,446,5.2,4,.45,1)
    L('M399 445 Q418 463 410 464 L406 465 L402 458 M390 470 L394 466 M397 480 L403 473 L409 480 Q420 479 424 468 M402 474 L402 481 M414 462 L417 464 M415 483 L422 481',2)
    F('M403 473 Q413 481 423 466 L424 468 Q413 485 403 477')
  })
  cloth('M427 503 Q441 476 467 502 Q493 534 478 569 Q468 591 447 592 Q413 590 395 571 L400 542 L446 538 Q426 527 427 503Z',coat,440,562,54)
  L('M448 504 Q462 513 448 538 M448 535 Q462 518 474 535 M425 543 Q457 533 473 541 M416 565 Q451 591 470 567',2)
  P('M389 542 L412 539 Q423 551 415 573 L397 571 L414 586 L399 587 L383 567Z',hood,2.3)
  L('M405 543 Q416 553 398 562 M394 544 L400 550 L394 559 M400 571 L406 584 M405 571 L412 583',3)
  flesh('M388 547 L372 541 Q362 533 352 542 L344 547 L338 544 Q334 549 340 555 L347 564 L366 565 L386 574 Q399 565 388 547Z',364,551,37)
  L('M342 554 L342 545 M345 557 L355 548 M365 542 L359 546 M369 553 L375 550',2)
  finish([[391,591],[402,511],[397,462]],[[454,505],[461,557],[362,557]])
}

function drawShipFlowers(c,o={}){
  const {P,L,F,E,A,s,t,finish}=shipTool(c,o,357,556)
  const {leaf='#597040',flower='#d0ab64'}=o.colors??{}
  shipTurn(c,357,556,.058*s(t*3),()=>{
    A(shipPoint(307,489),.31*s(3*t),()=>{
      P('M-2 1 L-5 -11 L0 -14 L7 -11 L7 2Z','#a87d35',1.8)
    })
    P('M389 580 L383 588 L296 514 L304 510 L352 546 L322 498 L329 495Z',leaf)
    F('M355 546 Q312 538 311 521 Q336 523 355 546 M335 510 Q329 502 356 508 L340 519Z','#394621')
    L('M382 584 L324 522 M338 519 L363 558 M364 556 L331 510',1.5)
    const blossoms=[[309,502,-1.35],[290,521,-1.4],[312,540,-2.5],[327,510,.3],[314,519,-.64]]
    for(const [x,y,a] of blossoms)A(shipPoint(x,y),a,()=>{
      for(const angle of [-1.8,-1.28,-.43,.27,1.4])A(shipPoint(0,0),angle,()=>{
        P('M0 2 Q-10 -9 -2 -20 Q6 -14 4 -8 L2 1Z',angle<0?'#e6cf99':flower,1.8)
        L('M0 0 L-1 -12',1.15,'#7d4c24')
      })
      E(0,-2,3,3,'#814321')
    })
  })
  P('M346 552 Q345 541 352 540 L359 542 L366 543 L372 549 L367 554 L361 554 L357 564 L351 564 L348 560 L342 558Z','#e0b38e',1.9)
  L('M350 559 Q352 547 358 547 M357 559 Q357 549 365 549 M347 554 L350 549',1.7)
  finish([[387,583],[354,552],[313,511]])
}

function shipRodPosition(t){
  const a=-.16*Math.sin(t*3)
  return [607+44*Math.cos(a)+58*Math.sin(a),409+44*Math.sin(a)-58*Math.cos(a)]
}
function drawJugglingFool(c,o={}){
  const {P,G,L,F,W,A,t,s,cloth,flesh,eye,bell,cockade,grip,finish}=shipTool(c,o,656,665)
  const {ochre='#b48633',blue='#435e70',coat='#94382d'}=o.colors??{}
  cloth('M600 622 L683 618 L676 723 L651 735 L654 665 L628 702 L592 712Z',blue,640,661,42)
  P('M636 537 Q583 509 581 468 Q569 432 593 411 L620 407 Q647 421 652 457Z',G(590,490,644,463,'#344960',blue,'#848772'))
  L('M595 493 L590 455 M603 450 Q608 473 599 494 M580 416 Q571 432 582 447 M616 419 L614 435',2.6)
  shipTurn(c,607,409,-.16*s(3*t),()=>{
    cloth('M589 417 Q584 409 610 391 L634 355 L658 357 Q643 403 623 432 Q601 445 589 417Z',blue,600,403,50)
    L('M631 381 L619 393 L598 430 M624 415 L639 384',2.7)
    grip(651,351,.25,1.08,1.05)
  })
  const skirt='M623 480 Q600 498 610 551 Q626 571 586 617 Q610 647 665 642 Q692 641 689 624 L710 641 L695 591 Q666 568 686 532 L714 494 L680 473Z'
  cloth(skirt,coat,628,509,44)
  {
    P('M632 493 Q664 503 666 488 L698 480 Q673 519 669 544 L653 579 Q627 596 618 638 L586 621 L612 573 L626 586 Q615 536 632 493Z',ochre,1.95)
    P('M674 569 L691 586 Q702 608 710 641 L688 624Z',ochre,1.8)
    L('M611 580 Q649 596 677 573 M594 617 Q611 636 661 635 Q703 631 672 578 M605 621 L622 589 M617 625 L624 601 M634 584 Q661 562 655 552 M672 582 Q664 612 637 618 L631 612 M671 588 Q695 631 643 632 M610 538 L617 572 M675 550 L672 573',2.2)
    for(let i=0;i<17;i++)A(shipPoint(597+5.3*i,624+15*Math.sin(i*.174)),.5,()=>P('M0 -2 L3 0 L0 3 L-3 0Z','#b5864f',1))
  }
  cloth('M690 486 Q701 480 721 498 Q753 519 743 557 Q731 573 712 570 Q671 551 682 512Z',ochre,699,524,42)
  L('M716 489 L714 509 M721 497 L729 515 M692 534 Q697 551 718 545 M706 560 L719 544',2)
  cloth('M711 551 Q717 539 741 550 L786 568 L807 585 L795 600 L718 586 Q697 580 711 551Z',ochre,747,550,45)
  L('M709 571 L771 582 M739 589 L743 584 L796 593',1.95)
  grip(802,597,3.2,1.05,1)
  shipTurn(c,658,473,.11*s(2*t),()=>{
    P('M649 458 L614 477 L625 488 L619 530 L637 517 L650 486 L676 470Z',coat)
    cloth('M637 440 Q649 379 685 392 Q717 393 720 447 L691 476 L664 484 Q638 488 638 539 Q622 519 636 491 Q645 466 637 440Z',ochre,668,422,55)
    L('M635 471 Q647 488 674 477 M635 511 L648 499 L655 515 L665 485 M643 482 L626 516',1.85)
    cockade(687,403,.48,'#45626a')
    cloth('M637 438 L644 422 Q614 351 601 400 Q627 375 645 430Z',ochre,625,388,32)
    bell(602,403,8)
    cloth('M676 455 Q721 395 753 450 Q737 409 717 439 Q693 470 676 455Z',ochre,708,436,41)
    bell(750,453,8)
    flesh('M653 410 Q670 406 686 430 Q695 447 674 464 Q658 473 643 459 L638 447 L645 435 L644 423Z',660,437,44)
    W(673,450,15,'#bb654480')
    F('M645 420 L652 412 L661 417 L659 421 L652 416Z M663 422 Q674 422 682 441 L672 429Z')
    eye(652,424,5.8,4.3,.59,-1,1)
    eye(671,435,7,4.9,.95,-1,1)
    L('M662 419 L650 436 L649 438 Q651 443 660 442 M639 446 L645 445 Q648 452 657 448 M644 454 L651 455 M665 438 L672 442 M649 434 L644 432',1.85)
    F('M644 446 L654 449 L652 452 L646 451Z')
  })
  finish([[647,636],[644,493],[662,430]],[[615,477],[607,409],shipRodPosition(t)],[[699,506],[723,560],[802,597]])
}

function drawMarotte(c,o={}){
  const {P,L,F,G,A,t,s,eye,finish}=shipTool(c,o,0,0)
  const {oak='#865831',green='#4a6843',red='#932f21'}=o.colors??{}
  let a=.22+.065*s(4*t)
  if(o.action==='flourish'||o.action==='still'){
    const [x,y]=shipRodPosition(t)
    c.translate(x-651,y-351)
    a=.255+.26*s(3*t)
  }
  c.rotate(a)
  P('M-64 -4 L77 -3 L79 3 L-64 2Z',G(0,-4,0,3,'#b39358',oak),2.25)
  c.save();c.translate(20,0)
  P('M67 -1 L53 -16 L48 -9 L41 -6 L44 8 L50 7 L54 17 L72 5Z',green,2.25)
  L('M45 -5 L66 1 L48 7 M53 -14 L68 -2',1.55)
  P('M73 -11 Q99 -19 83 -30 Q105 -26 92 -8 L92 10 Q104 30 83 28 Q90 19 78 14Z',red,2)
  P('M70 12 Q57 -1 70 -10 Q85 -19 92 -8 Q100 8 86 14Z',green,1.95)
  P('M78 13 Q68 13 66 6 Q62 -8 75 -12 L85 -7 L88 4 Q87 12 78 13Z','#d4b47d',1.85)
  A(shipPoint(78,0),1.65,()=>{
    eye(-4,-3,3.2,2.8,0,.4);eye(4,-3,3,2.5,.5,.4)
    L('M-2 -2 L-3 3 L0 2 M-5 6 L0 5 L4 7',1.2)
  })
  c.restore()
  P('M-14 -5 L-13 -13 L-8 -16 L-5 -13 L-1 -16 L4 -15 L6 -12 L10 -12 L13 -8 L13 2 L9 5 L-9 4Z','#e4b284',1.9)
  L('M-5 -13 L-6 3 M5 -12 L3 4 M10 -11 L8 3',1.6)
  finish([[-64,0],[0,0],[98,0]])
}

function drawMastFool(c,o={}){
  const {P,L,F,G,E,W,A,t,s,cloth,flesh,eye,bell,cockade,finish}=shipTool(c,o,1128,392)
  const {green='#416548',gold='#d0ab4b',red='#96392a'}=o.colors??{}
  A(shipPoint(1176,268),0,()=>{
    E(0,0,72,73,G(0,-72,0,67,'#cea23c','#ecd690','#e4bf65'))
    E(0,1,65,66,'#f1e0ae6b')
  })
  shipTurn(c,1023,450,.055*s(2*t),()=>{
    cloth('M1000 442 L1034 448 L1034 518 Q1012 526 1008 542 Q990 554 973 545 L973 526 Q977 546 993 538 L1009 517Z','#753e2d',1014,489,34)
    L('M1014 486 Q1027 476 1032 493 L1024 507 M1008 518 L1004 531',2)
  })
  cloth('M1107 386 Q1088 397 1030 408 L1009 432 L1033 463 Q1085 471 1132 426Z',red,1050,446,48)
  P('M1000 443 Q1000 427 1023 421 Q1020 406 1053 404 L1102 389 L1087 402 Q1077 411 1035 419 L1023 432 L1027 448Z',gold)
  P('M995 453 Q994 438 1021 437 Q1034 438 1041 465 L1020 459 L994 455Z','#254129',2.6)
  shipTurn(c,1083,505,.13*s(3*t),()=>{
    cloth('M1070 506 L1103 512 L1070 606 Q1056 599 1030 581 Q996 567 1025 553 Q1005 578 1053 576 Q1068 570 1070 506Z',red,1063,580,42)
    P('M1064 520 Q1062 494 1089 495 Q1108 507 1112 532Z',green)
    L('M1091 546 L1070 571 M1071 543 L1070 562 M1050 578 L1059 577',2)
  })
  cloth('M1148 406 L1155 453 L1122 496 Q1109 523 1089 506 L1064 496 L1120 419Z',gold,1111,487,53)
  cloth('M1108 374 Q1084 391 1079 432 L1056 499 Q1079 501 1100 466 L1146 419 L1153 473 L1146 498 Q1166 505 1198 472 Q1172 471 1161 390Z',green,1110,413,62)
  L('M1100 402 L1088 421 M1129 419 Q1084 462 1067 493 M1152 423 L1146 410 M1170 449 L1185 473',2)
  cloth('M1113 340 Q1089 346 1058 315 L1031 335 Q1029 258 1056 213 L1068 212 L1097 273 Q1116 272 1143 307Z',green,1071,251,64)
  L('M1056 219 Q1038 277 1049 295 M1052 240 L1052 287 M1063 218 L1077 251 M1052 320 L1061 308 M1091 279 L1095 268',2.7)
  bell(1034,336,7)
  flesh('M1050 217 L1054 177 Q1047 162 1059 164 L1059 177 L1071 210 L1066 217Z',1057,199,28)
  P('M1033 182 Q1032 174 1046 182 L1049 188 L1046 197 L1048 206 L1043 213 L1031 208 L1031 204 L1033 200 L1030 195 L1032 190 L1037 188Z','#e4b285')
  L('M1035 187 L1047 192 M1032 192 L1044 197 M1033 201 L1046 205',2)
  cloth('M1142 298 L1195 297 Q1219 311 1186 361 Q1163 377 1163 398 Q1121 400 1099 379 Q1100 324 1142 298Z',green,1152,337,64)
  P('M1103 375 Q1127 397 1166 392 L1165 400 Q1116 401 1098 382Z',gold)
  P('M1140 299 L1129 337 L1135 353 L1147 303Z',red)
  L('M1109 371 L1109 382 L1119 388 M1126 387 L1131 391 M1138 391 L1145 387 M1136 316 L1132 344',2.4)
  shipTurn(c,1197,331,.105*s(3*t),()=>{
    cloth('M1188 351 Q1170 291 1217 311 Q1248 317 1252 349 L1286 333 L1301 357 Q1264 389 1225 424 Q1217 384 1188 351Z',green,1241,384,59)
    P('M1279 336 L1290 336 L1302 353 L1293 360Z',red)
    L('M1236 324 Q1214 318 1211 339 M1244 358 L1256 346 M1220 399 L1223 411',2.1)
    flesh('M1289 337 Q1301 337 1321 332 L1332 327 L1330 338 L1344 336 L1353 339 L1358 349 L1342 356 L1350 362 L1348 368 L1323 355 L1299 352Z',1321,347,45)
    L('M1331 339 L1339 344 L1350 339 M1339 349 L1354 345 M1331 348 L1340 355',1.8)
  })
  shipTurn(c,1163,300,-.085*s(3*t),()=>{
    cockade(1182,233,.36,'#375855')
    cloth('M1138 257 Q1147 220 1184 231 Q1228 237 1201 292 L1174 309 L1149 292Z',green,1189,243,40)
    P('M1148 237 Q1114 200 1095 234 Q1111 216 1142 253Z',red)
    P('M1145 242 Q1128 225 1110 222 Q1123 222 1141 251Z','#b67d47')
    bell(1097,242)
    P('M1189 280 Q1193 225 1257 233 Q1267 237 1263 249 Q1248 220 1217 262 Q1204 286 1189 280Z',red)
    L('M1242 236 Q1221 241 1206 265 Q1194 278 1202 255',1.9)
    bell(1261,250,9)
    flesh('M1143 260 Q1159 242 1174 248 Q1195 254 1181 282 L1164 299 L1148 294 L1141 274 L1145 268Z',1163,267,41)
    F('M1150 252 L1156 241 L1161 235 L1167 249 L1158 244Z M1144 261 Q1150 252 1158 258 L1156 260 Q1151 256 1144 261 M1162 261 Q1171 250 1181 267 Q1169 254 1162 261')
    eye(1150,264,5,3,.22,-1,2);eye(1172,265,8,3,.3,-1,2)
    L('M1159 260 L1150 277 Q1157 284 1162 275 Q1164 272 1160 273 M1164 269 L1176 271 M1146 281 Q1165 285 1172 277 L1177 280 M1155 289 L1162 289 L1167 286',1.75)
    P('M1147 285 Q1158 303 1183 281 Q1173 286 1172 303 L1167 301 Q1162 320 1146 322 L1153 307 Q1136 315 1126 300 L1138 300 L1129 294 Q1150 298 1147 285Z','#8e694c',2.2)
    L('M1141 303 L1151 298 L1147 306 M1158 297 L1154 315 M1162 297 L1161 311 M1168 293 L1168 300 M1199 278 L1207 266 M1144 303 Q1152 299 1154 294 M1158 302 L1157 313 M1166 299 L1164 308',1.65)
  })
  finish([[1031,336],[1059,209]],[[1013,536],[1023,444],[1137,391],[1157,305],[1169,260]],[[1056,587],[1083,505],[1137,391]],[[1190,321],[1237,364],[1322,343]])
}

function drawBannerFool(c,o={}){
  const {P,L,F,G,A,t,s,cloth,flesh,eye,bell,grip,finish}=shipTool(c,o,1320,660)
  const {red='#95402e',gold='#d3ae50',green='#3c624e'}=o.colors??{}
  cloth('M1231 589 L1304 527 L1376 488 L1416 562 L1382 691 L1300 747 L1257 726 L1234 678Z',green,1285,689,80)
  P('M1250 548 Q1263 493 1342 491 L1384 484 L1420 469 Q1431 504 1398 541 Q1393 606 1312 634 L1291 621Z',gold)
  L('M1367 545 Q1405 523 1423 480 M1278 534 L1293 494 M1248 601 L1280 613',2)
  cloth('M1213 516 L1273 551 L1350 521 Q1342 559 1295 592 L1302 626 L1270 606 L1236 681 L1240 620 L1215 627Z',red,1284,604,61)
  cloth('M1282 543 Q1256 528 1232 481 L1203 488 Q1216 551 1266 576 Q1292 592 1323 573 Q1370 536 1334 517 Q1308 505 1282 543Z',red,1316,532,56)
  P('M1199 485 L1230 469 L1237 484 L1228 488 L1223 505 L1222 523 L1214 522Z',gold)
  flesh('M1207 488 L1191 465 L1190 446 L1205 430 L1211 432 L1216 427 L1233 440 L1237 465 L1228 477Z',1211,453,43)
  L('M1216 430 L1221 439 M1203 433 L1207 442 M1227 485 L1239 525 M1269 524 Q1289 535 1276 558 M1290 535 L1301 522 M1266 570 L1251 558',2.1)
  shipTurn(c,1345,494,.09*s(2*t),()=>{
    cloth('M1286 464 L1322 432 L1366 432 Q1424 459 1430 416 Q1458 477 1373 495 L1366 523 L1342 498 Q1288 522 1286 464Z',red,1385,462,54)
    P('M1320 447 Q1349 394 1405 425 Q1349 427 1332 446Z',gold)
    L('M1344 427 Q1353 419 1381 429 M1354 483 L1366 510 M1368 505 L1367 490',2)
    bell(1436,416,8);bell(1443,438,6);bell(1436,461,7)
    P('M1272 446 Q1285 433 1304 445 L1318 469 L1287 477Z','#b98a34')
    L('M1274 451 L1291 449 M1279 457 L1294 456 M1284 464 L1303 463',2)
    flesh('M1286 464 L1299 461 L1291 447 Q1292 440 1299 439 L1310 445 L1309 426 L1324 441 Q1343 431 1349 446 Q1361 466 1340 477 Q1305 497 1286 464Z',1319,458,49)
    F('M1308 458 L1296 451 L1298 445 L1304 445 L1305 452 M1327 456 Q1330 468 1339 472 L1336 467 L1332 453 M1323 440 L1335 450 L1333 445')
    eye(1337,460,6.3,4.3,1.28,-1);eye(1333,438,6,4,1.02,-1)
    L('M1310 446 L1315 456 L1308 455 M1295 444 L1303 445 M1314 470 L1320 479 M1328 476 L1332 478 M1312 447 L1304 444',1.7)
  })
  finish([[1280,676],[1324,549],[1329,459]],[[1211,452],[1266,551],[1324,549]])
}

function drawShipPennon(c,o={}){
  const {P,L,F,G,t,s,finish}=shipTool(c,o,1215,455)
  const {gold='#c89938',red='#9a3828',oak='#775432'}=o.colors??{}
  shipTurn(c,1215,455,.04*s(3*t),()=>{
    shipTurn(c,1385,265,.19*s(5*t),()=>{
      P('M1370 285 L1396 251 L1435 270 L1448 268 L1469 276 L1491 262 L1524 266 L1540 249 L1529 274 Q1505 287 1465 298 L1434 316 L1419 309Z',red)
      P('M1436 294 L1447 270 L1485 281 L1491 263 L1531 271 Q1503 292 1463 298 L1435 316 L1422 311Z','#cc9a4e')
      P('M1361 283 L1399 250 Q1428 257 1440 297 L1404 314 Q1381 292 1361 283Z',G(1386,314,1402,251,gold,'#dbc47c',gold))
      L('M1376 276 L1423 295 M1386 266 L1415 274 M1454 300 L1484 282 M1491 273 L1504 276 M1534 261 Q1536 248 1550 248 L1562 238',1.8)
    })
    P('M1167 499 L1404 234 L1410 239 L1172 505Z',oak,2.5)
    L('M1172 497 L1405 239',1.5,'#cea374')
  })
  P('M1190 450 L1206 436 L1217 434 L1230 453 L1235 471 Q1214 473 1210 487Z','#deb18a',2.2)
  L('M1194 463 L1204 477 M1220 435 L1228 446',1.9)
  finish([[1171,502],[1215,455],[1403,236]])
}

function drawShyFool(c,o={}){
  const {P,L,F,G,t,s,cloth,flesh,eye,finish}=shipTool(c,o,1129,767)
  const {coat='#385b54',gold='#be973d',hood='#204c4a',red='#923223'}=o.colors??{}
  cloth('M1094 712 L1032 745 L1040 762 L1020 813 L1053 842 L1156 837 L1180 749Z',coat,1073,775,71)
  L('M1105 729 L1036 779 M1105 741 L1043 812 M1121 763 L1075 816 M1140 764 L1108 814',2.5)
  cloth('M1091 769 Q1067 723 1080 633 L1125 594 L1194 619 L1206 700 Q1188 776 1091 769Z',coat,1159,698,50)
  P('M1112 638 L1100 661 L1133 659 L1141 696 L1168 672 L1201 704 L1196 649Z',red)
  cloth('M1173 659 L1201 640 Q1244 678 1240 747 L1228 756 L1197 751Z',gold,1221,702,40)
  cloth('M1195 740 Q1208 704 1237 725 L1243 752 L1202 770Z',coat,1224,735,32)
  flesh('M1205 750 L1211 740 L1231 751 L1248 743 L1258 748 L1243 759 L1261 757 L1259 765 L1232 779 L1204 765Z',1225,757,37)
  L('M1250 751 L1224 760 M1241 762 L1232 768 M1088 698 Q1086 737 1118 755 M1202 669 L1223 705 M1219 727 L1235 728',2)
  shipTurn(c,1153,640,.049*s(t*3),()=>{
    P('M1091 601 L1158 569 L1254 519 L1238 574 Q1266 594 1235 626 L1217 650 L1206 676 L1170 639 L1100 658Z',hood)
    P('M1083 631 L1097 653 L1128 639 L1157 615 L1177 581 L1232 548 Q1179 543 1146 555 Q1105 570 1083 631Z',G(1143,552,1174,628,gold,'#a8995c',coat))
    L('M1096 613 L1117 618 L1124 609 M1108 588 L1119 602 L1125 575 M1155 557 L1170 584 M1168 553 Q1184 558 1181 575 M1192 551 L1199 562 M1121 645 L1199 587',2)
    P('M1200 571 L1222 553 L1236 566 Q1263 578 1236 607 L1220 634 L1217 610Z',gold)
    for(let k=0;k<4;k++)P('M1212 '+(573+k*14)+' q12 -8 19 1 q3 9 -9 12 q-11 -3 -10 -13Z',gold,2)
    flesh('M1155 619 L1185 598 L1220 631 L1206 652 L1195 650 L1186 668 L1156 651Z',1180,631,38)
    eye(1190,619,6.8,4.2,.65,-1)
    eye(1210,640,4,3,.9,-1)
    L('M1177 625 L1197 630 L1185 641 L1192 644 M1174 636 L1180 646 M1203 637 L1207 649 M1185 608 Q1195 611 1199 621 M1179 615 L1184 620',1.8)
    cloth('M1083 619 Q1067 645 1101 643 Q1158 615 1195 585 L1205 582 L1218 554 L1200 549 Q1199 566 1165 584 Q1115 626 1083 619Z',coat,1107,634,30)
    flesh('M1207 566 L1220 548 L1239 539 L1248 528 L1264 541 L1259 558 L1245 572 L1232 569 L1214 580Z',1237,555,30)
    L('M1248 535 L1260 545 M1243 542 L1259 553 M1242 550 L1254 558 M1243 562 L1252 565',2)
  })
  finish([[1063,806],[1139,723],[1168,645],[1184,619]],[[1094,624],[1131,606],[1230,556]],[[1192,651],[1222,706],[1217,759]])
}

function drawHornFool(c,o={}){
  const {P,L,F,G,t,s,cloth,flesh,eye,bell,finish}=shipTool(c,o,1371,668)
  const {gold='#c89e43',red='#a34936',leaf='#355c41'}=o.colors??{}
  shipTurn(c,1349,634,.043*s(3*t),()=>{
    cloth('M1336 566 Q1311 573 1296 633 Q1278 682 1300 713 L1310 706 L1354 685 L1359 732 L1385 693 L1411 632 Q1417 683 1426 732 Q1465 691 1466 594 L1426 573Z',gold,1374,589,76)
    L('M1323 581 Q1293 659 1316 697 M1309 606 Q1281 658 1303 703 M1430 636 L1436 694 M1450 618 L1441 686',2.8)
    P('M1336 607 Q1306 627 1328 701 Q1343 760 1360 784 Q1384 731 1386 630Z',G(1329,702,1389,684,'#dab569',gold,'#e3c784'),2.5)
    L('M1332 711 L1375 747 M1340 731 L1369 757 M1350 691 L1353 634 M1364 697 L1372 638 M1326 660 Q1333 701 1364 718',2.35)
  })
  shipTurn(c,1385,608,.057*s(2*t),()=>{
    cloth('M1323 579 Q1352 502 1414 521 L1415 560 Q1478 534 1478 579 Q1440 555 1407 568 L1400 618 Q1368 631 1342 607 Q1312 613 1323 579Z',gold,1344,558,49)
    P('M1401 535 Q1448 521 1474 566 Q1453 547 1414 555Z',gold)
    P('M1466 566 Q1483 563 1478 578 L1463 583Z',leaf,1.95)
    P('M1402 538 L1410 521 L1424 515 Q1437 526 1420 532 L1429 539 L1416 547Z',red)
    L('M1391 532 L1402 531 M1426 540 L1438 548 M1338 587 Q1343 600 1360 609 M1342 614 Q1323 617 1327 641 M1410 555 L1425 554',2.35)
    flesh('M1359 554 Q1380 536 1404 544 L1420 563 Q1420 582 1412 587 L1417 597 L1403 612 Q1378 627 1367 606 Q1354 587 1359 554Z',1384,582,51)
    F('M1368 566 Q1369 552 1392 550 L1386 556 L1375 558Z M1404 554 L1417 555 L1415 560 L1408 558Z')
    eye(1378,573,7.2,4.2,-.48,.68,1)
    eye(1407,567,5,4,.4,.7,1)
    L('M1396 564 L1392 583 L1400 589 L1405 584 L1402 576 M1397 570 L1397 580 M1386 582 Q1394 607 1382 608 M1408 588 L1401 591 L1413 594 L1404 602 L1413 602 M1384 560 L1389 554',1.92)
    F('M1407 588 L1413 595 L1400 597 L1413 600 L1418 596Z')
  })
  cloth('M1343 655 Q1345 623 1386 618 L1430 601 L1452 618 Q1396 665 1343 655Z',red,1398,637,35)
  P('M1422 609 L1436 591 L1463 609 L1449 627Z','#d3bb85',2.3)
  flesh('M1427 603 Q1433 572 1453 582 L1473 589 L1487 583 L1492 596 L1486 606 L1462 612 L1452 619Z',1450,594,40)
  finish([[1353,737],[1356,637],[1386,578]],[[1343,645],[1385,636],[1452,598]])
}

function drawShipTrumpet(c,o={}){
  const {P,F,L,G,t,s,flesh,finish}=shipTool(c,o,1467,598)
  const {brass='#c49738'}=o.colors??{}
  shipTurn(c,1467,598,.038*s(t*2),()=>{
    P('M1406 591 L1533 594 Q1564 591 1578 567 Q1591 593 1573 630 Q1553 603 1537 604 L1406 598Z',G(1533,587,1532,611,'#e1c97e',brass,'#9a6d20'),2.3)
    L('M1568 617 L1574 575 M1488 596 L1543 598',1.6)
    P('M1574 626 Q1572 597 1579 571 Q1589 598 1574 626Z','#a77721',2)
    flesh('M1427 605 Q1431 588 1440 580 L1457 582 L1464 588 L1473 582 L1490 585 L1495 590 L1493 604 L1487 609 L1464 611 L1461 607 L1454 618Z',1462,594,43)
    L('M1464 588 L1461 607 M1471 586 L1468 605 M1477 586 Q1481 593 1478 607 M1485 586 L1486 605 M1491 588 L1492 600 M1431 595 L1437 589',2.1)
  })
  finish([[1406,595],[1467,598],[1576,598]])
}

function drawHiddenFool(c,o={}){
  const {P,F,W,L,G,t,s,cloth,flesh,eye,finish}=shipTool(c,o,947,811)
  const {gold='#c79a3d',red='#a5452e'}=o.colors??{}
  const dy=8*(1-Math.cos(2*t))
  c.save();c.translate(0,dy)
  cloth('M891 810 Q895 775 932 766 Q968 753 990 781 L1007 819 L947 853Z',gold,929,785,41)
  P('M910 786 Q910 750 868 794 L893 789 L900 811 L914 816Z M984 800 Q1028 747 1038 807 L1015 795 L1010 822 L983 819Z',red)
  L('M1026 805 L1019 786 L1036 806 M899 790 L899 778 M984 795 Q997 776 1007 775',2.5)
  P('M928 766 Q934 740 951 751 Q963 747 970 763 L956 765 L947 763 Q946 785 930 778 Q922 776 928 766Z',red)
  L('M931 761 Q941 757 946 765 M953 751 L956 764',2.6)
  flesh('M909 799 Q934 777 961 795 Q979 799 975 826 L901 819Z',934,805,42)
  F('M912 799 L925 792 L932 799 L921 796Z M945 798 Q952 788 969 802 L958 799Z')
  eye(919,804,9,4,.11,-.9);eye(957,805,10,4,.26,-.94)
  c.restore()
  finish([[948,820],[948,781+dy]])
}

function drawRailGrip(c,o={}){
  const {P,L,F,G,flesh,finish}=shipTool(c,o,0,0)
  flesh('M-18 5 Q-19 -5 -13 -9 Q-7 -14 -4 -9 Q1 -14 4 -8 Q11 -10 13 -5 Q20 -6 17 0 L11 11 L6 10 L2 14 L-3 11 Q-10 14 -11 9 L-15 10Z',0,-1,24)
  L('M-11 9 L-10 -3 L-4 -9 M-3 10 L-2 0 L4 -8 M6 10 L7 1 L13 -5',2.1)
  finish()
}

function drawFallingFool(c,o={}){
  const {P,L,F,W,G,t,s,cloth,flesh,eye,bell,finish}=shipTool(c,o,1208,764)
  const {green='#547052',red='#943529',gold='#b58c32'}=o.colors??{}
  cloth('M1116 805 Q1131 755 1176 752 Q1220 744 1266 776 L1268 849 L1255 878 L1233 858 L1174 875 L1156 882 Q1128 876 1116 805Z',red,1127,838,47)
  cloth('M1154 757 Q1165 724 1193 763 L1185 848 L1167 876 L1142 854 Q1164 811 1154 757Z',green,1160,770,42)
  shipTurn(c,1252,789,-.085*s(4*t),()=>{
    cloth('M1235 773 Q1278 765 1306 816 Q1338 852 1326 898 L1302 898 L1292 858 Q1237 842 1235 773Z',green,1286,826,43)
    L('M1271 785 L1280 820 M1300 808 Q1293 845 1266 843 M1313 825 Q1306 852 1287 858 M1326 857 Q1308 880 1296 869',2.2)
    P('M1300 876 Q1310 884 1328 864 L1327 890 L1304 890Z',gold)
    flesh('M1326 889 L1326 910 L1324 934 L1318 937 L1316 917 L1309 939 L1297 938 L1292 931 L1287 933 L1290 921 L1299 899 L1289 906 L1280 905 Q1283 897 1305 888Z',1305,907,42)
    L('M1299 899 L1310 899 M1296 904 L1305 910 M1292 931 L1302 912 M1299 938 L1309 915 M1311 914 L1316 917',1.9)
  })
  shipTurn(c,1211,788,.084*s(2*t),()=>{
    cloth('M1168 897 Q1166 835 1178 803 Q1192 778 1223 777 Q1260 774 1265 814 Q1268 857 1233 893 Q1205 922 1232 956 Q1190 948 1181 886Z',green,1219,813,50)
    cloth('M1228 776 Q1278 801 1251 865 L1216 917 L1227 879 Q1249 844 1228 776Z',red,1242,815,35)
    L('M1173 891 L1205 852 M1177 879 L1190 861 M1188 824 Q1185 857 1172 868 M1258 796 L1268 820 M1213 917 Q1206 934 1228 955',2.4)
    for(const [x,y] of [[1179,894],[1184,914],[1198,936],[1215,953],[1235,954]])bell(x,y,7)
    flesh('M1200 790 Q1234 768 1248 799 L1259 834 Q1245 872 1213 848 Q1195 829 1200 790Z',1227,824,46)
    W(1248,815,14,'#b457438c')
    F('M1209 840 Q1221 849 1231 832 Q1222 838 1209 840 M1238 838 L1249 834 L1253 826 L1244 833Z M1207 807 L1213 799 L1222 794 L1231 797 Q1221 784 1210 794Z')
    eye(1219,825,8.2,4.5,-.44,-.8,1);eye(1241,820,6,4.3,-.67,-.45)
    L('M1234 839 L1237 831 L1232 812 L1223 814 L1226 819 M1229 835 L1224 829 M1235 810 L1228 803 L1218 805 M1217 792 L1216 798 M1209 812 L1215 815 M1244 826 L1249 822',2)
    F('M1213 808 L1221 806 L1230 800 L1235 804 L1221 811Z')
  })
  shipTurn(c,1141,796,.028*s(3*t),()=>{
    cloth('M1173 837 Q1158 847 1132 825 Q1105 794 1104 744 Q1124 703 1152 668 L1176 675 Q1158 719 1154 764 Q1187 787 1173 837Z',green,1134,730,54)
    L('M1106 741 Q1106 762 1125 769 M1154 745 L1151 766 M1154 766 L1165 781',2.2)
    P('M1141 679 L1158 662 L1177 673 L1171 689Z',gold)
    flesh('M1159 668 L1139 653 L1131 631 L1135 624 L1144 639 L1137 620 L1143 616 L1155 635 L1151 611 L1158 610 L1167 634 L1178 640 L1181 629 L1190 630 L1189 653 L1176 674Z',1161,648,39)
    L('M1143 638 L1153 652 M1153 631 L1161 650 M1162 626 L1170 651 M1177 640 L1182 648 L1168 637 M1148 654 L1164 662',2)
  })
  finish([[1167,642],[1121,743],[1141,796],[1208,764],[1225,820]],[[1252,789],[1290,844],[1313,913]])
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
const scene={"version":1,"name":"红帆愚人船","size":[1920,1080],"style":{"paper":0.69},"objects":[{"id":"shipSky","type":"shipSky","x":0,"y":0},{"id":"wind0","type":"boreas","x":150,"y":80,"seed":89,"scale":1},{"id":"wind1","type":"boreas","x":747,"y":52,"seed":90,"scale":1.08},{"id":"wind2","type":"boreas","x":1556,"y":43,"seed":91,"scale":0.81},{"id":"mist0","type":"cloudScroll","x":-110,"y":134,"seed":879},{"id":"mist1","type":"cloudScroll","x":14,"y":172,"seed":880},{"id":"mist2","type":"cloudScroll","x":410,"y":109,"seed":881},{"id":"mist3","type":"cloudScroll","x":579,"y":146,"seed":882},{"id":"mist4","type":"cloudScroll","x":408,"y":182,"seed":883},{"id":"mist5","type":"cloudScroll","x":1197,"y":146,"seed":884},{"id":"mist6","type":"cloudScroll","x":1293,"y":196,"seed":885},{"id":"mist7","type":"cloudScroll","x":1620,"y":115,"seed":886},{"id":"mist8","type":"cloudScroll","x":1760,"y":178,"seed":887},{"id":"shipHills","type":"shipHills","x":0,"y":296},{"id":"shipSea","type":"shipSea","x":0,"y":296},{"id":"breath0","type":"zephyr","x":164,"y":108,"action":"blow","seed":207,"scale":0.98},{"id":"breath1","type":"zephyr","x":761,"y":80,"action":"blow","seed":208,"scale":0.98},{"id":"breath2","type":"zephyr","x":1570,"y":71,"action":"blow","seed":209,"scale":0.98},{"id":"scarletSail","type":"scarletSail","x":1050,"y":0},{"id":"bowsprit","type":"bowsprit","x":1395,"y":530},{"id":"shipDeck","type":"shipDeck","x":902,"y":750},{"id":"shipMast","type":"shipMast","x":1014,"y":788},{"id":"shipPainter","type":"shipPainter","x":844,"y":794,"action":"gaze"},{"id":"jugglingFool","type":"jugglingFool","x":656,"y":665,"action":"juggle"},{"id":"raisedWand","type":"marotte","x":651,"y":351,"action":"flourish"},{"id":"lowerWand","type":"marotte","x":802,"y":597,"action":"twirl"},{"id":"mastFool","type":"mastFool","x":1128,"y":392,"action":"wave"},{"id":"bannerFool","type":"bannerFool","x":1320,"y":660,"action":"laugh"},{"id":"shipPennon","type":"shipPennon","x":1215,"y":455,"action":"flutter"},{"id":"shyFool","type":"shyFool","x":1129,"y":767,"action":"hide"},{"id":"hiddenFool","type":"hiddenFool","x":947,"y":811,"action":"peek"},{"id":"shipHull","type":"shipHull","x":863,"y":842},{"id":"flowerFool","type":"flowerFool","x":397,"y":601,"action":"nod"},{"id":"shipFlowers","type":"shipFlowers","x":357,"y":556,"action":"sway"},{"id":"leftHand","type":"railGrip","x":881,"y":798},{"id":"rightHand","type":"railGrip","x":994,"y":813},{"id":"fallingFool","type":"fallingFool","x":1208,"y":764,"action":"dangle"},{"id":"hornFool","type":"hornFool","x":1371,"y":668,"action":"play"},{"id":"shipTrumpet","type":"shipTrumpet","x":1467,"y":598,"action":"blow"},{"id":"crest0","type":"waveTip","x":54,"y":1080,"action":"surge","seed":67,"offset":0},{"id":"crest1","type":"waveTip","x":310,"y":1080,"action":"surge","seed":68,"offset":0.38},{"id":"crest2","type":"waveTip","x":583,"y":1080,"action":"surge","seed":69,"offset":0.76},{"id":"crest3","type":"waveTip","x":823,"y":1080,"action":"surge","seed":70,"offset":1.1400000000000001},{"id":"crest4","type":"waveTip","x":1083,"y":1080,"action":"surge","seed":71,"offset":1.52},{"id":"crest5","type":"waveTip","x":1357,"y":1080,"action":"surge","seed":72,"offset":1.9},{"id":"crest6","type":"waveTip","x":1597,"y":1080,"action":"surge","seed":73,"offset":2.2800000000000002},{"id":"crest7","type":"waveTip","x":1913,"y":1080,"action":"surge","seed":74,"offset":2.66}]}
const paint=createPainter(scene,{
  "shipSky":{draw:drawShipSky,bounds:[0,0,1920,301],actions:[]},
  "boreas":{draw:drawBoreas,bounds:[-179,-164,125,139],actions:[]},
  "cloudScroll":{draw:drawCloudScroll,bounds:[-4,-7,345,47],actions:[]},
  "shipHills":{draw:drawShipHills,bounds:[-3,-95,1923,5],actions:[]},
  "shipSea":{draw:drawShipSea,bounds:[0,0,1920,784],actions:[]},
  "zephyr":{draw:drawZephyr,bounds:[-3,-9,365,172],actions:["blow","still"]},
  "scarletSail":{draw:drawScarletSail,bounds:[-166,-7,298,448],actions:[]},
  "bowsprit":{draw:drawBowsprit,bounds:[-68,-313,310,79],actions:[]},
  "shipDeck":{draw:drawShipDeck,bounds:[-630,-253,559,108],actions:[]},
  "shipMast":{draw:drawShipMast,bounds:[-30,-804,63,27],actions:[]},
  "shipPainter":{draw:drawShipPainter,bounds:[-78,-411,83,24],actions:["gaze","still"]},
  "jugglingFool":{draw:drawJugglingFool,bounds:[-87,-351,170,75],actions:["juggle","still"]},
  "marotte":{draw:drawMarotte,bounds:[-80,-47,132,78],actions:["flourish","twirl","still"]},
  "mastFool":{draw:drawMastFool,bounds:[-165,-233,241,224],actions:["wave","still"]},
  "bannerFool":{draw:drawBannerFool,bounds:[-136,-265,138,92],actions:["laugh","still"]},
  "shipPennon":{draw:drawShipPennon,bounds:[-55,-265,368,55],actions:["flutter","still"]},
  "shyFool":{draw:drawShyFool,bounds:[-113,-260,144,79],actions:["hide","still"]},
  "hiddenFool":{draw:drawHiddenFool,bounds:[-83,-68,95,62],actions:["peek","still"]},
  "shipHull":{draw:drawShipHull,bounds:[-578,-346,618,229],actions:[]},
  "flowerFool":{draw:drawFlowerFool,bounds:[-104,-226,94,6],actions:["nod","still"]},
  "shipFlowers":{draw:drawShipFlowers,bounds:[-100,-87,39,38],actions:["sway","still"]},
  "railGrip":{draw:drawRailGrip,bounds:[-22,-16,22,18],actions:[]},
  "fallingFool":{draw:drawFallingFool,bounds:[-112,-160,144,205],actions:["dangle","still"]},
  "hornFool":{draw:drawHornFool,bounds:[-95,-159,127,121],actions:["play","still"]},
  "shipTrumpet":{draw:drawShipTrumpet,bounds:[-65,-39,124,41],actions:["blow","still"]},
  "waveTip":{draw:drawWaveTip,bounds:[-101,-60,91,12],actions:["surge","still"]}
})
export { paint, scene, Stage }
