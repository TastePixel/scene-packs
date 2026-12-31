globalThis.TastePixelScenes=(()=>{
"use strict"
const worlds={}
// +scene ship
worlds.ship=(()=>{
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

return paint
})()
// -scene ship
// +scene manuscript
worlds.manuscript=(()=>{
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

return paint
})()
// -scene manuscript
// +scene village
worlds.village=(()=>{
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
// assets/meadow.js
// Distant orchard, hay fields and the village green. Painted from back to front.
function drawMeadow(c,opts={}){
  c.save()
  Draft.place(c,opts)
  c.beginPath();c.rect(0,0,1920,1080);c.clip()
  const {seed=960,colors={}}=opts
  const r=Draft.random(seed)
  const {point,tau}=Draft
  const {paint:P,fill:F,line:L,spot:E,at,grad:G,wash:W}=Draft.pen(c,'#3b4431')
  c.fillStyle=G(0,0,0,528,colors.ridge??'#889771','#9ca46c','#b1a454',colors.wheat??'#bfaa48','#afa353');c.fillRect(0,0,1920,1080)
  W(1503,95,247,'#9eb0a29a');W(1289,260,320,'#9a9a43a2')
  W(1662,471,358,'#e3a4368e');W(1753,170,179,'#537e8552')
  // Dry parallel strokes end in a fine point.
  function scratch(x,y,dx,dy,w,color,bend=0){
    const u=x+dx*.55,v=y+dy*.53
    c.fillStyle=color;c.beginPath();c.moveTo(x,y)
    c.quadraticCurveTo(u+dy*w/160,v-dx*w/160+bend,x+dx,y+dy)
    c.quadraticCurveTo(u-dy*w/160,v+dx*w/160+bend,x,y);c.fill()
  }
  function sheaf(x,y,w,h,n,col,dx,bend){
    for(let i=0;i<n;i++){
      const k=.4+r()*.85
      scratch(x+i*w/n+(r()-.5)*w*.17,y+r()*26,dx*k,h*k,1.4+r()*2.45,col,bend)
    }
  }
  function scumble(x,y,w,h,n,color){
    for(let j=0;j<n/3;j++){
      let u=x+r()*w,v=y+r()*h,len=7+83*r(),s=r()*3
      c.globalAlpha=.06+r()*.18
      for(let k=0;k<3;k++)scratch(u+r()*10,v+s*k,len*(.55+r()*.7),-1+r()*3,s*3,color,r()*3)
    }
    c.globalAlpha=1
  }
  scumble(0,0,1920,620,1500,'#c0bd86')
  for(let x=130;x<1920;x+=182){
    sheaf(x,-20,160,182,17,'#f3c55764',88,-6)
    sheaf(x+28,188+r()*98,97,133,15,'#3f674962',65,5)
    sheaf(x+80,305,119,132,14,'#55462276',110,3)
  }
  function tree(x,y,w,h,blue){
    const tone=blue?'#223d52':'#173b30'
    at(point(x,y),0,()=>{
      P('M1 2C-21 -1 -22 -43 -13 -74 Q-5 -109 3 -97 C17 -80 25 -33 6 0Z',blue?'#4664714d':'#3c613b46',2.3,tone)
      L('M-14 -14 Q-23 -37 -15 -58 M-5 -5 Q-20 -57 -6 -83 M-2 4 Q-11 -48 -2 -69 Q7 -52 2 -8 M-6 -26 L0 -14 M0 -9 L9 -24 M-6 -42 L0 -30 M1 3 Q21 -20 8 -74 M7 0 Q23 -24 16 -49',1.65,tone)
      L('M-14 -60 Q-5 -47 -1 -61 M-5 -49 L-6 -28 M12 -29 Q14 -53 1 -80',1.12,tone)
    },w/34,h/100)
  }
  c.globalAlpha=.78
  for(let i=0;i<51;i++){
    const x=37*i+22
    if(x>=1280&&x<1670)continue
    tree(x,(-1+r())*60+138,23+32*r(),53+70*r(),r()>.49)
  }
  for(const [x,y,w,h,b] of [[1294,78,41,97],[1324,42,70,62,1],[1354,175,57,43,1],[1379,106,44,154],[1403,102,35,103,1],[1439,185,24,40],[1467,153,39,145,1],[1490,119,35,170],[1519,93,30,67],[1536,183,40,125],[1556,194,42,97,1],[1571,143,24,77],[1649,176,26,52],[1624,46,27,80,1],[1547,331,34,98],[1594,357,25,91,1]]){
    tree(x,y,w,h,b)
  }
  c.globalAlpha=1
  // Three gently intersecting hills behind the architecture.
  P('M-10 397 Q520 270 1130 411 Q1341 476 1693 491 L1945 479 V937 H-10Z',G(1482,437,1465,669,'#a9a354','#929644',colors.hill??'#798c3a','#778431'),2.65,'#384932ce')
  W(1490,476,168,'#bdad634f')
  for(let i=0;i<13;i++)sheaf(140*i,501+22*r(),171,-50,10,'#4f4b1caa',131,-17)
  scumble(0,507,1920,132,810,'#bfbd89')
  for(let i=0;i<6;i++)sheaf(200+i*320,567,144,-37,9,'#2c402ea8',92,-3)
  P('M-10 583 Q738 576 1244 622 Q1506 638 1705 656 L1940 654 V1080 H-10Z',G(1320,653,1263,1080,'#aba954','#9b9e4b',colors.grass??'#817f42','#878844','#8d8d4b'),2.7,'#37482ecf')
  sheaf(1330,670,119,58,12,'#524d348c',88,-4)
  sheaf(1585,831,93,66,10,'#533626ab',72,6)
  // Shaded green with a soft edge so a house can move independently.
  W(1887,892,405,'#574132d0')
  W(414,786,880,'#50412fc9')
  W(580,770,620,'#40352866')
  W(757,917,310,'#65733797');W(1198,817,275,'#7e8c4195')
  W(1076,931,315,'#7c844587');W(968,978,250,'#76833f6f');W(1536,884,283,'#9092447a')
  scumble(0,631,1900,456,1080,'#b4ab70')
  sheaf(55,897,76,44,7,'#18383687',86,1)
  // Ragged footpaths painted with a broad wash, then dry bristles on either edge.
  function trail(d,width,opacity){
    c.save()
    c.globalAlpha=opacity
    for(let j=0;j<7;j++)L(d,width*(2-j*.21),j===6?'#dac8a46c':'#d8c8a136')
    for(let j=0;j<72;j++){
      c.save();c.translate((r()-.5)*22,(r()-.5)*width*1.7)
      L(d,r()*1.8+.3,'#f2dfae22');c.restore()
    }
    c.restore()
  }
  trail('M247 743 Q376 849 479 914 Q547 961 564 1026',13,.70)
  trail('M-17 1048 C274 1038 455 1005 747 1024 Q1070 1039 1339 1011 Q1666 996 1950 1040',31,.87)
  for(let i=0;i<970;i++){
    const u=r()*1920,v=1007+17*Math.sin(u*.007+.8)+r()*30
    E(u,v,1.6+r()*5,.65+r(),'#edd7ac23',r()*.4-.2)
  }
  for(const [x,y] of [[73,979],[288,887],[541,931],[658,823],[761,934],[1074,816],[1144,935],[1328,857],[1451,966],[1532,969],[1593,799],[1701,961],[1807,920]]){
    for(let j=0;j<8;j++)E(x+(r()-.5)*48,y+(r()-.5)*33,1+r()*4,.7+r()*3,['#2a61478a','#3d5e4494','#abb45666','#68573573'][j%4],r()*tau)
  }
  c.restore()
}
;
// assets/house.js
// Canvas coordinates are local to the asset. x and y locate its top left,
// or its top right when flipX is enabled. The scene placement for the tower is x=1700.
function drawHouse(ctx, opts = {}) {
  paintVillageJoinery(ctx, opts, 'house', 0, 0, 1280, 826)
}

function drawTower(ctx, opts = {}) {
  paintVillageJoinery(ctx, opts, 'tower', 1700, 0, 240, 820)
}

function drawArchedDoor(ctx, opts = {}) {
  paintVillageJoinery(ctx, opts, 'door', -46, 248, 260, 460)
}

function drawStoneSteps(ctx, opts = {}) {
  paintVillageJoinery(ctx, opts, 'steps', -22, 692, 422, 134)
}

function paintVillageJoinery(ctx, options, asset, anchorX, anchorY, width, height) {
  const initialSeed = (options.seed ?? 14751) >>> 0
  let seed = initialSeed
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  const between = (lo, hi) => lo + (hi - lo) * rand()
  const vary = amount => between(-amount, amount)
  const choose = palette => palette[Math.floor(rand()*palette.length)]
  const colors = options.colors ?? {}
  const { ink = '#080707', grain = '#251914', glint = '#b69a7c', plaster: lime = '#baac94',
    glass = '#556265', door = '#554232' } = colors

  // Keep variations in value between neighbouring stones and boards with custom hex colours.
  function shade(paint, base, tone) {
    if (!paint || paint === base) return tone
    if (!/^#[a-f0-9]{6}$/i.test(paint)) return paint
    const channel = (hex,i) => parseInt(hex.slice(i,i+2),16)
    return '#' + [1,3,5].map(i => {
      const value = channel(paint,i) + channel(tone,i) - channel(base,i)
      return Math.max(0,Math.min(255,value)).toString(16).padStart(2,'0')
    }).join('')
  }
  const shades = (paint, palette) => palette.map(tone=>shade(paint,palette[0],tone))
  const timber = tone => shade(colors.timber,'#544436',tone)

  function inset(x,y,fn,angle=0) {
    ctx.save()
    ctx.translate(x,y)
    if (angle) ctx.rotate(angle)
    try { fn() } finally { ctx.restore() }
  }

  function cubic(a,b,c,d,n=18) {
    return Array.from({length:n+1}, (_,i) => {
      const t=i/n, s=1-t
      return [0,1].map(k=>s*s*s*a[k]+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k])
    })
  }
  function ragged(points, jitter=.36, loop=false, step=6) {
    const line=[]
    for(let i=0;i<points.length-(loop ? 0 : 1);i++) {
      const [ax,ay]=points[i], [bx,by]=points[(i+1)%points.length]
      const n=Math.max(1,Math.round(Math.hypot(bx-ax,by-ay)/step))
      const bow = Math.min(.94,n*.035) * vary(jitter*2.4)
      for(let j=0;j<n;j++){
        const u=j/n, wave=4*u*(1-u)*bow
        line.push([ax+(bx-ax)*u+vary(jitter)+wave,ay+(by-ay)*u+vary(jitter)+wave])
      }
    }
    if(!loop)line.push(points[points.length-1])
    return line
  }
  function path(points,closed=false) {
    const p=new Path2D()
    p.moveTo(...points[0])
    for(let i=1;i<points.length;i++)p.lineTo(points[i][0],points[i][1])
    if(closed)p.closePath()
    return p
  }
  function wash(p,color,a=1) {
    const old=ctx.globalAlpha
    ctx.globalAlpha=old*a
    ctx.fillStyle=color
    ctx.fill(p)
    ctx.globalAlpha=old
  }
  function clip(p,paint) {
    ctx.save()
    ctx.clip(p)
    try { paint() } finally { ctx.restore() }
  }
  // A single dab path along a heavy pen stroke replaces one draw call per grain.
  function mark(points,width=3,color=ink,a=1,closed=false) {
    const old=ctx.globalAlpha
    const line=ragged(points,.45,closed,width>2.5 ? 3.6 : 6)
    ctx.globalAlpha=old*a
    ctx.strokeStyle=color
    ctx.lineWidth=width*.85
    ctx.stroke(path(line,closed))
    if(width>=2.6){
      const dabs=new Path2D()
      for(let i=0;i<line.length;i+=2){
        const [x,y]=line[i], r=between(.28,.54)*width
        dabs.rect(x-r+vary(width*.58),y-r+vary(width*.58),r*1.87,r*1.87)
      }
      ctx.globalAlpha=old*a*.57
      ctx.fillStyle=color
      ctx.fill(dabs)
    }
    ctx.globalAlpha=old
  }
  function body(points,color,w=3.4,edge=ink,opacity=1) {
    const ring=ragged(points,.51,true,6)
    const p=path(ring,true)
    wash(p,color)
    if(w>0)mark(ring,w,edge,opacity,true)
    return p
  }
  function tint(x,y,rx,ry,color,alpha) {
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(rx,ry)
    const grad=ctx.createRadialGradient(0,0,.03,0,0,1)
    grad.addColorStop(0,color)
    grad.addColorStop(1,/^#[a-f0-9]{6}$/i.test(color) ? color+'00' : 'transparent')
    ctx.fillStyle=grad
    ctx.globalAlpha*=alpha
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  function stain(x,y,w,h,color,alpha,n=160) {
    if(n>=100)tint(x,y,w,h,color,alpha*.55)
    const dots=new Path2D()
    const count=Math.min(420,Math.ceil(n*.48))
    for(let i=0;i<count;i++){
      const u=vary(1),v=vary(1)
      if(u*u+v*v>1)continue
      const size=between(.65,2.75)
      dots.rect(x+w*u,y+h*v,size,size*.71)
    }
    wash(dots,color,alpha*.61)
  }
  function strokeWash(x,y,w,h,color,alpha) {
    const rim=[]
    for(let j=0;j<17;j++){
      const angle=j*Math.PI*2/17
      rim.push([x+w*Math.cos(angle)*between(.82,1.1),y+h*Math.sin(angle)*between(.72,1.1)])
    }
    wash(path(ragged(rim,1.7,true,11),true),color,alpha)
  }
  function hatch(x,y,len,n,tilt,color,opacity) {
    inset(x,y,()=>{
      for(let i=0;i<n;i++){
        const start=vary(9)
        grainStreak(start,i*4+vary(.6),len+vary(15),between(1.7,4.2),color,between(.4,1)*opacity)
      }
    },tilt)
  }
  function grainStreak(x,y,len,w,color,alpha) {
    const mid=y+vary(w*.42)
    const p=new Path2D()
    p.moveTo(x,y)
    p.lineTo(x+len*.24,mid-w*.29+vary(.4))
    p.lineTo(x+len*.56,mid-w*.5+vary(.4))
    p.lineTo(x+len,y+vary(w*.44))
    p.lineTo(x+len*.75,mid+w*.29+vary(.4))
    p.lineTo(x+len*.33,mid+w*.47+vary(.4))
    p.closePath()
    wash(p,color,alpha)
  }

  // Local x runs with the grain, so the same board may be laid flat or stood up.
  function beam(x1,y1,x2,y2,breadth,base='#544436',edge=3.6) {
    const len=Math.hypot(x2-x1,y2-y1), r=breadth/2
    inset(x1,y1,()=>{
      const outline=[[0,-r],[len*.41,-r+vary(1.5)],[len,-r+vary(1.2)],[len+vary(1.3),r],[len*.69,r+vary(1)],[0,r+vary(1.1)]]
      const wood=body(outline,base==='#9b968b' ? base : timber(base),edge)
      clip(wood,()=>{
        grainStreak(-15,-r+4,len+60,7,glint,.16)
        for(const u of [-.5,-.11,.53]){
          const y=r*(u+vary(.09))
          grainStreak(-20,y,len+80,between(3,5),grain,between(.47,.65))
          const streak=[[0,y-1],[len*.31,y+vary(2)],[len*.72,y+vary(2)],[len,y]]
          mark(streak,between(1.5,2.8),grain,between(.31,.59))
        }
        for(let j=0;j<len/27;j++){
          grainStreak(rand()*len,between(-r,r),between(12,104),between(.6,2),choose([grain,grain,glint]),between(.1,.42))
        }
        if(len>120) {
          const k=between(12,len-52)
          stain(k,between(-r,r),38,r,ink,.24,68)
        }
      })
    },Math.atan2(y2-y1,x2-x1))
  }

  // Two cubic edges define a sawn bend. Longitudinal strokes follow both curves.
  function brace(outer,inner,tone='#554235') {
    const a=cubic(...outer), b=cubic(...inner)
    const board=body(a.concat([...b].reverse()),timber(tone),3.4)
    clip(board,()=>{
      for(const f of [.18,.34,.67,.8]){
        const line=a.map(([x,y],j)=>[x+(b[j][0]-x)*f+vary(.54),y+(b[j][1]-y)*f+vary(.48)])
        mark(line,between(1.8,3.7),f===.34 ? glint : grain,f===.34 ? .12 : .61)
      }
      for(let j=1;j<6;j++){
        const k=Math.floor(between(0,14)),f=rand()
        const curve=a.slice(k,k+5).map(([x,y],i)=>[x+(b[i+k][0]-x)*f,y+(b[i+k][1]-y)*f])
        mark(curve,1.4,grain,.47)
      }
    })
  }
  // Irregular courses share their bed joints. Each stone has its own facets.
  function masonry(x,y,w,beds,breaks,palette,boundary,edge,opacity) {
    inset(x,y,()=>{
      palette=shades(asset==='tower' ? colors.tower : colors.stone,palette)
      const clipping=path(boundary,true)
      wash(clipping,palette[0])
      clip(clipping,()=>{
        const courseLines=beds.map(h=>{
          const row=[]
          for(let x=-64;x<w+91;x+=between(43,98))row.push([x,h+vary(3.7)+2.4*(1-2*x/w)])
          return row
        })
        const at=(row,x)=>{
          const i=row.findIndex(a=>a[0]>=x)
          if(i<1)return row.at(-1)[1]
          const [left,h]=row[i-1],[right,h2]=row[i]
          return h+(h2-h)*(x-left)/(right-left)
        }
        for(let i=0;i<breaks.length;i++){
          const upper=courseLines[i],lower=courseLines[i+1]
          const seams=[-12,...breaks[i],w+6].map(k=>{
            const top=k+vary(6),bottom=k+vary(14)
            const h0=at(upper,top),h1=at(lower,bottom)
            return [[top,h0],[top+vary(12),h0+(h1-h0)*between(.32,.73)],[bottom,h1]]
          })
          for(let j=0;j<seams.length-1;j++){
            const a=seams[j],b=seams[j+1]
            const shape=[...a,...lower.filter(k=>k[0]>a[2][0]&&k[0]<b[2][0]),...[...b].reverse(),
              ...upper.filter(k=>k[0]>a[0][0]&&k[0]<b[0][0]).reverse()]
            const stone=path(shape,true)
            wash(stone,choose(palette))
            if(rand()>.28)clip(stone,()=>{
              const left=a[0][0], span=b[0][0]-left
              const hi=beds[i],dh=beds[i+1]-hi
              strokeWash(left+.17*span,hi+.62*dh,span*.63,dh*.59,choose(['#b7a27f','#3e3432','#859587']),between(.03,.084))
              grainStreak(left+6,hi+7,span*.74,2.4,'#c1ae8b',.14)
              if(rand()<.46)stain(left+.83*span,hi+4,span*.3,18,ink,.13,52)
            })
            if(j>0)mark(a,3.1,edge,opacity)
            if(rand()<.26)mark([a[0],[a[0][0]+6,a[0][1]+7],[a[0][0]+8,a[0][1]+19]],1.7,edge,opacity*.78)
          }
          mark(lower,3.15,edge,opacity)
        }
      })
      mark(boundary,3.7,ink,.92,true)
    })
  }

  function footings(){
    const beds=[-10,42,89,132,187,232,275]
    const cuts=[
      [111,208,304,392,452,536,635,786,848,928,1013,1087],
      [59,165,305,370,458,484,570,674,711,817,955,1085,1151],
      [132,227,282,381,528,647,734,880,998,1097],
      [114,169,288,397,514,615,636,704,830,891,1071,1108],
      [65,188,282,359,442,509,585,668,776,838,929,1018,1128],
      [89,192,327,418,496,602,674,754,861,970,1078]
    ]
    const poly=[[-6,0],[1186,-11],[1191,112],[1192,259],[1102,253],[954,254],[739,252],[589,253],[379,255],[82,260],[-6,258]]
    masonry(0,552,1193,beds,cuts,['#625c51','#6a6254','#605d52','#6a6258','#726958','#5f5a4d','#6b6659'],poly,'#302a24',.79)
    inset(0,552,()=>clip(path(poly,true),()=>{
      // Broken corners and shallow chips in the dressed stone.
      for(const points of [
        [[205,4],[236,46],[307,24],[353,45]],[[579,72],[649,61]],[[676,53],[713,73],[816,71]],
        [[710,83],[821,82],[833,103]],[[620,154],[636,156]],[[313,206],[359,198]],
        [[1078,158],[1109,158]],[[1088,215],[1129,201],[1197,210]],[[438,248],[459,232]]
      ])mark(points,2.9,'#312821',.73)
      strokeWash(360,52,255,56,'#aab1a3',.105)
      tint(490,177,296,182,'#b6a290',.17)
      tint(1015,110,306,200,'#433828',.22)
      tint(804,229,501,160,'#7f846a',.14)
      tint(234,233,354,117,'#443929',.3)
      stain(494,207,189,48,'#a99770',.24,285)
      for(let j=0;j<78;j++)grainStreak(between(112,1150),between(7,253),between(10,52),1.45,ink,.115)
    }))
  }
  function tower(){
    // The lower wall is slightly battered, with a narrow shutter at the far edge.
    inset(1711,0,()=>{
      const poly=[[0,800],[7,655],[14,575],[19,438],[26,285],[33,158],[41,39],[8,-3],[224,-3],[224,815],[157,812],[62,810]]
      const cuts=[
        [98,181],[91,152,196],[58,119,174],[86,147],[64,118,165],[58,123,190],
        [46,101,158],[97,152],[78,173,198],[36,121],[59,98,212],
        [33,65,137],[57,128],[40,79,157],[38,97,159],[17,62,132,182],[33,84,142,193]
      ]
      masonry(0,0,226,[-17,21,69,117,170,221,277,319,363,421,462,519,568,620,668,719,761,822],
        cuts,['#5f594d','#524a3f','#625b50','#5a5246','#594f40','#635d53','#574c3b'],poly,ink,.84)
      clip(path(poly,true),()=>{
        tint(25,224,105,420,'#3b322b',.4)
        tint(145,715,171,114,'#475a44',.31)
        for(const h of [8,46,91,129,172,221,255,295,342,374,403,431,470,507,551,580,624,657,710,725,760]){
          hatch(28-h*.037,h,between(46,112),6,.012,'#141816',.33)
        }
        for(let j=0;j<105;j++){
          const x=between(6,90), y=between(0,792)
          grainStreak(x,y,between(5,101),between(2,4.1),grain,between(.1,.2))
        }
        for(const points of [
          [[17,0],[42,40]],[[56,119],[82,142],[109,115]],[[33,221],[58,264],[115,279],[138,223]],
          [[24,337],[67,318]],[[53,494],[93,492]],[[139,519],[211,487]],[[13,555],[55,532],[132,547]],
          [[35,707],[67,667]],[[42,808],[81,761]]
        ])mark(points,2.8,ink,.87)
        for(let i=0;i<8;i++) {
          const y=between(5,744)
          stain(43,y,55,27,'#27282b',.25,118)
        }
      })
      mark([[2,769],[0,802],[22,804]],3.7,ink,.84)
      beam(205,-22,205,79,16,'#523e31')
      beam(212,175,195,222,16,'#513d2f')
      beam(197,216,197,253,23,'#49382d')
      beam(177,50,226,50,13,'#342b25',2.4)
      beam(177,182,204,182,19,'#342b25',2.4)
    })
  }

  function plaster(){
    const wall=body([[-5,-5],[1269,-5],[1270,254],[1190,258],[1186,545],[0,554]],lime,0)
    clip(wall,()=>{
      const broad=[
        [33,81,172,330,'#514335',.55],[435,50,463,92,'#544334',.48],
        [300,273,256,196,'#b9a98c',.33],[676,180,135,285,'#544738',.54],
        [937,54,390,98,'#524437',.38],[1180,204,349,289,'#d2c9b7',.29],
        [431,408,220,221,'#d0c7b8',.74],[248,313,91,179,'#66564b',.49],
        [786,355,173,119,'#4d453c',.63],[1063,410,210,222,'#635444',.17],
        [1027,505,162,73,'#d6c8b0',.5],[548,155,82,157,'#d3c6af',.6]
      ]
      for(const q of broad)tint(...q)
      for(let i=0;i<56;i++){
        const x=between(0,1170),y=between(0,534)
        strokeWash(x,y,between(14,94),between(26,127),choose(['#ded1b6','#674e42','#f2e3cf']),between(.023,.051))
      }
      for(const [x,y,w,h] of [[257,95,111,49],[330,37,112,107],[486,57,95,60],[260,348,63,110],
        [485,463,119,87],[591,122,65,104],[847,147,92,25],[1040,149,133,87],[1111,64,136,57]]){
        stain(x,y,w,h,'#533d2f',.22,Math.round(w*h*.2))
      }
      // Cast shadow under the projecting upper floor.
      const shade=path(ragged([[568,276],[1195,271],[1193,388],[1090,378],[958,369],[800,369],[671,355],[604,330]],2.2,true),true)
      const fading=ctx.createLinearGradient(587,340,768,340)
      fading.addColorStop(0,'#51433700')
      fading.addColorStop(.28,'#5143377f')
      fading.addColorStop(1,'#514337ec')
      wash(shade,fading,.51)
      stain(658,271,108,170,'#594835',.28,850)
      strokeWash(1016,361,258,47,'#574a3b',.15)
      stain(724,349,80,89,'#483d31',.23,330)
      tint(440,423,139,56,'#e3d5c4',.28)
    })
  }

  function lattice(x,y,width,height,bars,horiz,mullion,gloom=false) {
    const isGallery = y < 0
    inset(x,y,()=>{
      const pane=body([[0,1],[width,0],[width,height],[0,height]],gloom?'#282625':glass,2.8)
      clip(pane,()=>{
        const dx=width/bars
        const oldAlpha=ctx.globalAlpha
        for(let i=0;i<bars;i++){
          ctx.fillStyle=choose(gloom ? ['#2a2523','#201e1e','#2c2928'] : ['#656d6a','#82908e','#6c7878','#86928e'])
          ctx.globalAlpha=oldAlpha*(glass!=='#556265' && !gloom ? .21 : .42)
          ctx.fillRect(i*dx,0,dx,height)
        }
        ctx.globalAlpha=oldAlpha
        if(gloom){
          tint(84,height,105,72,'#a19b8f',.18)
          for(let k=0;k<width;k+=3)mark([[k,0],[k+vary(1),height]],.8,ink,.55)
        }else{
          const stripes=isGallery ? [[.04,.09,.18],[.58,.19,.14],[.8,.06,.1]] : [[.06,.12,.1],[.31,.11,.14],[.76,.15,.17],[.9,.053,.27],[1.15,.11,.19]]
          for(const [u,w,a] of stripes){
            const p=u*width, d=height*.66
            wash(path(ragged([[p-d,height],[p+w*width-d,height],[p+w*width,0],[p,0]],1.2,true),true),'#f2ecdf',a)
          }
          tint(width*.62,height*.92,width*.44,height*.24,'#224957',.36)
        }
        for(let i=1;i<bars;i++){
          const px=dx*i+vary(2)
          if(i===mullion || gloom || isGallery){
            const breadth = gloom ? 8 : isGallery ? 7 : 11
            const mullionTone = gloom ? '#302923' : isGallery ? '#9b968b' : '#574535'
            beam(px,-4,px+vary(1),height+4,breadth,mullionTone,2.9)
          } else {
            mark([[px,0],[px+vary(1),height]],4.1,ink)
          }
        }
        for(const py of horiz)mark([[0,py],[width*.69,py+vary(1.4)],[width,py]],4,ink)
      })
    })
  }
  function gallery(){
    // A repeating pair of arch ribs under the projecting eaves.
    for(let i=0;i<6;i++){
      const x=-30+i*135
      beam(x,-9,x+vary(1),65,17)
      brace([[x+9,2],[x+38,4],[x+58,24],[x+69,59]],[[x+9,11],[x+36,20],[x+44,37],[x+53,60]])
      brace([[x+126,2],[x+92,6],[x+79,21],[x+68,59]],[[x+126,12],[x+102,20],[x+91,40],[x+83,60]])
    }
    for(const [x,w] of [[77,15],[195,19],[309,16],[418,21],[526,15]])beam(x,78,x+vary(2),256,w)
    brace([[-14,130],[6,115],[24,91],[42,81]],[[-14,209],[5,169],[41,116],[78,82]],'#49392e')
    brace([[548,82],[590,115],[626,170],[646,207]],[[584,81],[607,106],[633,123],[650,149]],'#443629')
    beam(-10,71,647,72,27)
    tint(630,66,113,89,'#170e09',.46)
    lattice(680,-19,257,106,7,[],false)
    beam(682,21,935,21,10,'#514235',3.1)
    beam(674,96,1245,94,26,'#554232')
    brace([[999,232],[1020,163],[1094,20],[1141,-8]],[[1039,232],[1057,169],[1141,30],[1197,-8]],'#594434')
    body([[647,253],[1189,253],[1189,277],[1130,275],[1130,297],[890,298],[887,301],[647,301]],timber('#30271f'),2.4)
    tint(638,267,92,51,'#231811',.58)
    for(const x of [664,732,790,851,923,995,1058,1120,1183,1254]){
      const half=between(16,20)
      body([[x-half,247],[x+half,247],[x+half-1,276+vary(2)],[x-half+1,277+vary(2)]],timber('#594638'),3.5)
    }
    beam(672,243,1258,243,29,'#584332')
    for(const [x,w] of [[661,40],[953,43],[1254,43]])beam(x,-8,x+vary(2),257,w)
  }
  function groundFrame(){
    beam(159,278,888,279,45,'#514033')
    beam(885,274,1147,273,44,'#392e24')
    lattice(310,416,215,119,9,[40,80],4)
    beam(309,416,527,417,11,'#513c2d',3.1)
    beam(1032,289,1034,393,17)
    lattice(747,298,143,135,3,[],1,true)
    beam(675,415,759,416,52)
    beam(752,434,894,435,11,'#4a382e',3)
    beam(905,406,1150,403,44)
    beam(202,543,661,543,22)
    beam(661,543,1150,534,24)
    beam(305,302,305,533,26)
    beam(531,302,531,534,26)
    brace([[701,440],[762,498],[818,571],[852,671]],[[751,440],[817,506],[867,578],[895,670]])
    brace([[926,668],[960,575],[1012,488],[1070,427]],[[977,667],[1010,555],[1081,472],[1137,426]])
    beam(200,679,1166,680,31)
    beam(900,270,902,667,30)
    mark([[890,329],[886,483],[886,657]],2.4,ink,.53)
    beam(1162,258,1162,696,57)
    beam(659,300,660,696,35)
  }
  function doorway(){
    inset(84,282,()=>{
      body([[-123,-6],[118,-6],[120,416],[-126,416]],timber('#3b2e25'),3.7)
      const entrance=body([...cubic([-109,114],[-104,69],[-48,29],[0,19]),...cubic([0,19],[62,33],[96,77],[98,122]),[98,414],[-110,414]],door,3.95)
      clip(entrance,()=>{
        tint(37,323,236,270,'#785740',.44)
        tint(4,45,144,193,'#251d1b',.48)
        for(const x of [-91,-62,-38,-17,7,33,60,82]){
          mark([[x,0],[x+vary(2),154],[x+vary(1),416]],3.95,ink,.98)
          for(let j=0;j<5;j++){
            const u=x+between(5,16), y=between(5,323)
            mark([[u,y],[u+vary(1),y+between(38,129)]],between(.8,2.3),grain,between(.25,.52))
          }
        }
        stain(18,226,80,100,'#a58e6a',.13,416)
      })
      for(const sign of [-1,1])inset(0,0,()=>{
        ctx.scale(sign,1)
        brace([[0,-6],[70,8],[119,63],[118,116]],[[0,20],[44,30],[85,61],[98,121]],'#453528')
        beam(108,110,108,419,18,'#443528')
      })
      beam(-125,-14,126,-13,29,'#534132')
    })
  }
  function steps(){
    inset(0,696,()=>{
      const fronts=[288,305,325,348,370,394]
      const limestone=shades(colors.steps,['#a1937c','#9a8d76','#a6977f','#a19682','#998b78','#a0917c'])
      const rise=[0,18,37,57,76,101,125]
      for(let i=5;i>=0;i--){
        const x=fronts[i], y=rise[i], bottom=rise[i+1], seam=[118,151,161,187,210,235][i]
        const cheek=body([[-18,y],[x,y+vary(.8)],[x+1,bottom],[-17,bottom]],limestone[i],3.45)
        clip(cheek,()=>{
          grainStreak(5,y+5,x-9,6,'#cfbf9e',.28)
          mark([[seam,y],[seam+vary(2),bottom]],3,ink,.88)
          stain(27,y+5,149,46,'#62523f',.44,200)
        })
      }
    })
  }

  // Translucent colour passes extend across the joinery, like a wash over ink.
  function veils(){
    const limits=path([[0,0],[1277,0],[1277,257],[1191,257],[1191,695],[0,695]],true)
    clip(limits,()=>{
      tint(1259,194,84,164,'#c1aa44',.49)
      stain(1263,127,49,131,'#e1c97d',.12,287)
      tint(518,196,97,184,'#ded2bc',.27)
      tint(633,304,135,137,'#2e2318',.34)
      tint(190,131,32,75,'#e6d8c0',.41)
      tint(1044,375,337,129,'#453c30',.14)
      tint(1166,302,138,123,'#2c241d',.57)
      tint(672,61,78,98,'#554a38',.27)
      tint(54,302,119,170,'#2c200f',.2)
      strokeWash(480,212,123,65,'#ded4b5',.07)
      strokeWash(547,262,73,39,'#d6c3a2',.075)
      strokeWash(694,239,84,178,'#432f23',.06)
      tint(1170,636,85,178,'#76583d',.16)
      stain(618,378,37,132,'#eadbbf',.22,343)
      stain(512,240,86,147,'#d3c0a4',.18,413)
      stain(453,97,79,48,'#64583e',.14,241)
      stain(622,499,79,48,'#634934',.25,755)
      stain(833,489,57,36,'#634934',.24,493)
      stain(223,127,111,38,'#523828',.18,357)
      stain(258,330,65,78,'#523828',.2,733)
      hatch(478,292,58,6,-.09,'#eedfc3',.09)
      hatch(602,145,43,8,.83,'#8b7862',.11)
      hatch(982,126,56,6,.25,'#9e8d70',.1)
    })
  }

  ctx.save()
  try {
    const scale=options.scale??1
    ctx.translate(options.x??0,options.y??0)
    ctx.scale(options.flipX ? -scale : scale,scale)
    const bounds=new Path2D()
    bounds.rect(0,0,width,height)
    ctx.clip(bounds)
    ctx.translate(-anchorX,-anchorY)
    ctx.lineJoin='round'
    ctx.lineCap='round'
    if(asset==='tower'){
      tower()
      return
    }
    // Keep each seed stable whether drawing a single piece or the full elevation.
    const parts={plaster,footings,frame:groundFrame,gallery,door:doorway,steps,wash:veils}
    const selected=asset==='house' ? options.parts : [asset]
    for(const [index,[key,paint]] of Object.entries(parts).entries()){
      if(selected && !selected.includes(key))continue
      seed=(initialSeed+Math.imul(index,1583183))>>>0
      paint()
    }
  } finally {
    ctx.restore()
  }
}
;
// assets/bushes.js
function drawBushes(c,opts={}){
  c.save()
  Draft.place(c,opts,1258,804)
  const {paint:P,fill:F,line:L,at}=Draft.pen(c,opts.colors?.ink??'#12281d')
  const r=Draft.random(opts.seed??483)
  function leaf(x,y,w,h,angle,color){
    at({x,y},angle,()=>{
      P('M0 0 C-23 -44 -18 -94 -2 -99 Q14 -100 16 -52 Q20 -13 0 0Z',color,1.05)
      F('M-5 -3 Q-17 -64 -2 -95 Q-12 -34 2 -5Z','#1d352443')
      L('M0 0 Q-8 -32 -3 -92 M-3 -8 Q-4 -48 11 -64 M-3 -3 Q-7 -34 -13 -52 M-10 -18 L-12 -39 M4 -10 Q13 -30 12 -52',.85)
    },w/31,h/100)
  }
  leaf(1230,801,99,165,-.19,'#475029')
  leaf(1286,795,86,220,-.014,opts.colors?.leaf??'#3f5031')
  leaf(1290,800,45,139,.07,'#2d4934')
  for(let i=0;i<6;i++)leaf(1201+i*23,804,33+11*r(),19+32*r(),r()-.5,'#596230')
  c.restore()
}

function drawGrass(c,opts={}){
  c.save()
  Draft.place(c,opts)
  const {fill:F}=Draft.pen(c)
  const r=Draft.random(opts.seed??97)
  for(let k=0;k<17;k++){
    const u=(r()-.5)*56,dx=u*.6,h=r()*44+4
    const a=new Path2D()
    a.moveTo(u,0)
    a.quadraticCurveTo(u+dx*.53,-h,u+dx,-h)
    a.quadraticCurveTo(u+dx*.42+7,-h*.65,u,0)
    F(a,opts.colors?.blade??'#22432ba6')
  }
  c.restore()
}
;
// assets/sheep.js
function drawSheep(ctx,opts={}){
  ctx.save()
  Draft.place(ctx,opts)
  const t=opts.time??0
  const {paint:P,line:L,at}=Draft.pen(ctx,'#454531aa')
  const wool=opts.colors?.wool??'#cec38081'
  at({x:0,y:0},.12,()=>{
    P('M-14 7 Q-20 -5 -10 -7 C1 -14 14 -10 16 2 Q13 11 -14 7Z',wool,1.25)
    L('M-13 5 L-14 13 M-10 7 L-9 10 M10 6 L11 12 M5 7 L5 13 M-12 -6 L-18 3 M-4 6 Q4 3 10 1',1.1)
    at({x:13,y:1},.13+.16*Math.sin(t*Draft.tau*4/11),()=>{
      P('M-1 2 L0 -3 6 -2 10 8 5 9Z',wool,1.12)
      L('M3 0 L0 4 M5 4 L6 5',1.15)
    })
  })
  ctx.restore()
}
;
// assets/neighbor-pen.js
function neighborBlink(time, period, phase) {
  const position = (time + phase) % period
  return 1 - .98 * Math.max(0, 1 - Math.abs(position - .13) / .105)
}

// Static outlines share Draft's bounded path cache. Articulated strokes are drawn directly.
function neighborPen(c, colors) {
  const ink = colors?.ink ?? '#1b1513'
  const black = ink === '#1b1513' ? '#130f10' : ink
  c.lineCap = c.lineJoin = 'round'
  function path(d, fill, width=1.65, stroke=ink) {
    const shape = Draft.shape(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(shape)
    }
    if (width) {
      c.lineWidth = width
      c.strokeStyle = stroke
      c.stroke(shape)
    }
  }
  function stroke(d, width=1, color=ink) { path(d, null, width, color) }
  function wash(d, color) { path(d, color, 0) }
  function dot(x,y,rx,ry,color=ink,angle=0) {
    c.beginPath()
    c.ellipse(x,y,rx,ry,angle,0,2*Math.PI)
    c.fillStyle = color
    c.fill()
  }
  function shade(x,y,X,Y,...stops) {
    const g = c.createLinearGradient(x,y,X,Y)
    for (let i=0;i<stops.length;i++) g.addColorStop(i/(stops.length-1), stops[i])
    return g
  }
  function blush(x,y,r) {
    const g = c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,'#cc4d31a3')
    g.addColorStop(.55,'#de56375f')
    g.addColorStop(1,'#cf543100')
    dot(x,y,r,r,g)
  }
  function hinge(x,y,angle,dx=0,dy=0) {
    c.save()
    c.translate(x+dx,y+dy)
    c.rotate(angle)
    c.translate(-x,-y)
  }
  // A scraped wash, a few fibres cut through each stroke.
  function dry(x,y,width,length,angle,color,n=16) {
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.fillStyle=color
    for (let i=1;i<=n;i++) {
      const dx=(i*.618034%1-.5)*width, dy=(i*.41421356%1-.5)*length*.68
      const w=width/n*(.5+i*.179%1), h=length*(.14+i*.416%1*.37)
      c.beginPath()
      c.moveTo(dx,dy-h)
      c.lineTo(dx-w,dy+.2*h)
      c.lineTo(dx+.06*w,dy+h)
      c.lineTo(dx+.35*w,dy-.28*h)
      c.fill()
    }
    c.restore()
  }
  return {ink,black,path,stroke,wash,dot,shade,blush,hinge,dry,blink:neighborBlink}
}
;
// assets/woman.js
const womanEyes = [[65,60,1],[84.4,63.5,.73]]

// Feet at (64,873) in the village. Local bounds including shadow: [-124, -390, 104, 10].
function drawWoman(ctx, opts = {}) {
  const c = ctx
  const colors = opts.colors
  const apron = colors?.apron === '#af513d' ? null : colors?.apron
  const t = opts.action === 'still' ? 0 : (opts.time ?? 0)
  const duration = 11
  const phase = (t % duration) * (2 * Math.PI / duration)
  const sin = Math.sin
  c.save()
  Draft.place(c,opts,64,873)
  const {ink,black,path,stroke,wash,dot,shade,blush,hinge,dry,blink} = neighborPen(c,colors)
  if (opts.shadow) dot(64,873,92,5,'#34200e21')
  c.translate(0,480)
  const breath = sin(4*phase), cycle = 6*phase
  const stitch = (1-Math.cos(cycle))*.5
  const lift = stitch*stitch*(.78+.2*sin(cycle*.5))
  const nod = .034*sin(cycle-.8)-.074*lift+.012*sin(2*phase)
  // Her seated far leg, leather shoes, then the long wool skirt.
  path('M44 351L100 334L117 382Q121 387 138 390Q147 391 147 395Q130 400 102 397L82 395L79 385Z',shade(98,395,111,373,'#51352d','#9a6952','#302621'),2)
  path('M16 362L58 366L64 383Q68 389 85 391Q90 394 85 397L49 399L20 395Z',shade(42,369,50,398,'#371f1a','#784636','#4b2c27'),1.7)
  stroke('M20 393L46 397L84 395M85 393L106 395L143 394',1,'#1e1614')
  stroke('M122 389L136 392M66 389L78 391',1.1,'#cd9365')
  path('M-21 136Q-47 148 -53 172Q-61 193 -52 216Q-40 247 -38 264L-41 300L-34 301Q-36 353 -46 390Q-19 396 14 393L71 393L139 391L137 367L143 347L138 319L141 297L134 245Q132 199 120 179Q102 154 80 148L40 140Z',shade(-45,255,137,241,'#444137','#655f52','#858071','#726d61','#4f4d49','#938874'),2.1)
  wash('M-50 167Q-63 202 -38 238L-29 248L-30 294L-16 305L-19 358L-34 390L-12 391L10 323L35 323L25 238L45 223L53 235L76 300L105 294L115 279L121 296L121 348L134 389L138 388L131 315L124 232L103 168Z','#1d1c1c60')
  wash('M-43 388Q-26 365 -25 328L-22 359L-17 351L-27 391ZM-8 390L-1 374L20 340L26 326L34 322L30 362L30 390ZM38 391L45 351L48 364L54 327L59 343L72 330L72 391ZM80 389L82 365L94 372L106 348L101 365L112 359L116 389ZM124 373L122 356L135 384L134 389L123 389Z',shade(46,389,46,329,'#e1cfa356','#e1cfa32d','#e1cfa304'))
  dry(70,344,61,34,-.07,'#948b7220',34)
  dry(60,294,38,23,.2,'#f1dcb538',30)
  dry(-20,335,17,18,-.25,'#bd8b6535')
  dry(17,368,38,24,.13,'#efe0bd25',35)
  dry(94,368,39,30,-.04,'#f6edcb28',34)
  dry(103,296,21,35,-.17,'#53493943')
  dry(-18,360,24,30,.14,'#1b191833')
  wash('M-34 390Q-21 332 -25 315L-24 348L-16 298L-17 351L-23 381L-21 379L-25 390ZM-3 391L-12 390L5 351L21 323L9 366ZM31 391L37 349L51 279L44 327L44 324L35 388L43 393ZM71 393Q75 375 73 344L77 364L74 317L79 388L83 393ZM119 390L117 346L108 327L109 296L116 274L111 299L114 315L113 322L122 348L122 390Z','#302b26')
  stroke('M-43 384Q11 388 54 386M-42 380L38 382L72 382M17 377L64 376M41 176Q73 225 68 279M74 299L73 323M73 326L73 335M73 339L74 341M-2 314L-7 338M38 312L36 327',.7,'#342d27c4')
  stroke('M-14 375L-5 364M6 389L31 389M34 383L36 372M81 387L119 386M48 371L67 372',1.1,'#dfd0b051')
  // Alternating lining at the far slit, with a panel of faded madder in front.
  path('M105 210L127 239L142 306L137 320L124 314Z',shade(119,293,135,286,'#693429','#b5553e','#ce795d'),1.8)
  path('M125 307L141 311L133 337L142 341L136 353L143 367L137 380L131 350L127 329Z','#ae9573',1.55)
  stroke('M127 325L137 320L141 339L131 334M131 341L136 352L134 356L141 365L136 361L137 371',1.7)
  path('M-42 147Q-59 165 -54 199L-41 240L-51 300L-40 320L-2 348L17 344L31 309L-19 190L-13 142Z',shade(-40,256,6,231,'#744539','#b5644d','#cb8362'),2)
  path('M-44 309L-14 320L26 317L17 344L-6 332Z','#887960',1.4)
  wash('M-44 309L-18 315L25 317L21 328L13 325L-24 316ZM-40 311L-21 312L-6 332Z','#393027')
  path('M-28 141Q-34 180 -2 201L-4 220L32 239Q36 281 39 323L-3 329L-27 315Q-23 290 -27 276L-34 242L-32 202L-43 178L-32 144Z',shade(-16,270,32,265,'#6e2e22',apron ?? '#913e30',apron ?? '#af513d',apron ?? '#aa5240','#8c4134'),2.2)
  wash('M-29 184L-30 208L-8 231L7 243L0 266L-5 305L-10 314L-18 303L-24 313L-24 280L-31 238ZM-2 322L22 318L34 321L18 323L-2 326Z','#49201d75')
  wash('M-22 187L-2 202L-10 207L-6 216L-17 208ZM-3 237L7 242L5 270L1 260L0 274L-9 279Z','#f0a47c79')
  dry(18,255,12,25,-.11,'#f2ae793a')
  dry(6,244,10,15,-.15,'#ef9e6f39')
  dry(5,313,31,16,-.31,'#eba57739')
  dry(-12,283,22,17,-.3,'#63392c3e')
  dry(129,291,8,18,-.11,'#f1c19e4e')
  stroke('M-20 192L-23 204L-12 222L12 241L13 262Q14 286 6 299M-9 310L27 304M-11 319L26 313M-20 286L-15 301',.94,'#492522')
  stroke('M-5 231L10 243L9 249M-21 285L-22 274M-15 219L-6 227',1.12)
  // The far forearm comes forward under the work in her lap.
  path('M53 96Q75 99 79 123L91 139L110 143L113 163L76 175L54 155Z',shade(62,140,84,128,'#51483f','#82796a','#c8b799'),2)
  wash('M67 118L82 145L93 143L74 151Z','#443c36')
  stroke('M74 137L81 149L81 158M79 130L83 140M76 163L94 153',1.1)
  hinge(21,161,.005*breath,0,.43*breath)
  path('M-15 103Q1 90 18 89L48 92L65 98Q78 110 73 135L76 161L26 170L-14 155Z',shade(-9,132,67,117,'#48403b','#807565','#a69b82','#6a6356'),2)
  path('M-15 100L15 87L54 95L71 104L69 145L24 151L-23 142Z',shade(6,120,64,112,'#642c24','#974536','#b85a41','#9f4935'),1.75)
  path('M15 93L30 82L55 88L63 104L52 125L30 110Z','#d0bd94',1.2)
  wash('M28 100L44 112L40 103L48 108L51 114L57 105L51 121Z','#87745b')
  path('M9 94L23 89L32 97L51 124L39 115Z','#b3654f',1.65)
  path('M51 125L59 101L65 98L73 107L65 111Z','#7c352a',1.66)
  stroke('M17 111L26 115L38 135L64 137L65 112M22 141L66 144M26 136L26 146M59 144L60 124M37 130L33 123',1.45)
  stroke('M47 108L52 124M42 113L47 120M56 106L54 110',.83)
  path('M20 91L34 81L43 62L66 82L59 106L38 102Z',shade(38,100,57,77,'#e8c4a2','#be8765','#81442d'),1.7)
  // Veil and coif turn with the face.
  hinge(47,94,nod,1.3*sin(cycle+.3),1.45*sin(cycle-.6))
  path('M-2 94Q10 78 18 61L39 27L50 14Q63 19 78 22Q99 26 101 41L94 87L86 89L80 111L70 102L62 97L71 79L43 73L26 93Q13 101 -2 94Z',shade(20,59,91,80,'#d7c99e','#f7eac6','#b2a683','#e4d5ab','#ac9e7b'),1.9)
  wash('M5 92L13 77L21 81L30 90L13 94ZM23 54L44 22L39 42L38 35L29 57L32 56L29 63ZM53 17L71 22L89 27L97 36L84 31L68 28ZM87 69L97 47L94 65L92 82L91 79L88 81Z','#fffbdf91')
  wash('M28 69L42 71L26 92L14 97L18 92L25 89L18 78L26 83ZM65 97L83 80L85 91L80 99L81 91L76 95L80 89Z','#7768469c')
  dry(35,57,13,16,.41,'#a97d4d30')
  dry(18,83,11,14,.27,'#fff4c869')
  dry(35,53,12,20,.48,'#f5efce54')
  dry(78,27,4,10,-1.32,'#fff2c494')
  stroke('M23 56Q32 56 41 69M12 71L30 72L39 74M11 74Q18 79 25 89M80 80L95 84M68 92L83 90L81 96M83 88L92 85',1.55)
  wash('M17 58L24 55L31 57L24 57L39 71L38 73L31 67L24 58L18 59ZM9 71L18 70L30 72L37 75L12 73L16 80L9 75ZM74 80L91 82L94 84L86 83L84 90L79 97L82 86Z',ink)
  path('M21 93Q34 84 36 73L46 61L55 45Q63 28 80 29Q95 31 99 43L95 61L84 66L56 82L45 83L40 96Z','#402b20',1.9,black)
  wash('M29 89L43 67L43 77L37 87L34 90ZM58 41L63 36Q73 29 87 36L92 42L81 39L73 41Z','#9a7053')
  stroke('M28 92L35 88L45 71M32 87Q40 79 41 70M63 38Q69 34 77 35M81 33L91 39L93 43',1.13,black)
  path('M28 95Q39 92 42 72L50 61L60 64L61 102L38 99L45 98Z',shade(34,90,52,80,'#d4bf96','#edd4ad','#b78c68'),1.21)
  // The underside of the face is paler in the reflected light.
  path('M50 58L58 44Q65 39 73 40L90 42L93 47L91 61L88 73Q84 79 79 81L72 90Q68 96 60 93L50 84L47 78L47 72Q44 67 50 58Z',shade(56,47,83,85,'#d9a17a','#f3c8a3','#f0d6b2','#c18465'),1.65,black)
  path('M49 60Q42 58 44 67Q44 73 48 74L50 68','#de9c75',1.1)
  stroke('M46 67Q45 62 48 64M49 77L50 68',.95)
  wash('M61 43Q67 40 79 42L90 45L90 50L86 49L80 46L70 46L62 45L57 49ZM51 69Q53 75 54 78L65 91Q53 84 51 77ZM85 68L90 63L87 73L78 81L76 79Z','#a958394b')
  wash('M56 65L61 63L70 64L69 67L61 67ZM80 54L88 53L84 47L79 48ZM54 75L60 76L65 85L71 88L65 91Z','#fff5d95e')
  blush(59,68,9)
  dry(59,68,10,7,.34,'#b7433158',9)
  dry(61,70,6,5,.34,'#e56d533e',9)
  blush(85,71,4.1)
  wash('M51 62L48 71L46 85L45 77L47 66ZM58 43L65 38L81 40L86 43Q70 39 58 43Z',black)
  // Brows, almond eyelids, nose and a small vermilion mouth.
  wash('M56 55Q62 49 77 54L77 57Q63 52 56 55ZM80 55L83 54Q90 54 91 59L88 58Q85 55 80 57Z',black)
  stroke('M56 57Q64 53 72 57M82 57Q87 57 89 61M63 46L66 45M53 69L55 72',.76,'#88452e')
  const lids=blink(t,duration/3,.38)
  for(const [x,y,wide] of womanEyes) {
    c.save()
    c.translate(x,y)
    c.rotate(.23)
    c.scale(wide,1)
    stroke('M-6 -2Q0 -7 6 -2',.7,'#743e27')
    c.save()
    c.scale(1,lids)
    path('M-6 0Q0 -5 6 0Q2 3 -6 0Z','#f4dfbb',.85)
    dot(1,.13,2.43,2.15,black)
    dot(1.55,-.84,.46,.44,'#ffefc6')
    c.restore()
    c.beginPath()
    c.moveTo(-7,-.9)
    c.quadraticCurveTo(-1,-7*lids,7,.4)
    c.quadraticCurveTo(-1,-3*lids+1,-7,.2)
    c.fillStyle=black
    c.fill()
    stroke('M-4 2L3 3L5 2M3 4L6 3',.67)
    c.restore()
  }
  wash('M79 59L75 68L68 70L72 74L79 74L82 70Z','#bb6644a8')
  wash('M77 60L76 68L72 69L72 70L79 71Z','#fff2c58a')
  stroke('M82 56Q78 58 79 62L80 70L77 73L74 73L69 71L68 69M69 70L72 71M80 63L81 65',1.16,black)
  wash('M61 78L67 79L69 78L73 80L76 80L72 85L67 85Z','#aa462f')
  wash('M60 77L64 79L68 79L71 80L77 80L74 82L70 82L65 80Z',black)
  stroke('M65 84L69 86L72 85M61 78L63 79M75 79L77 80',1)
  stroke('M66 82L70 83',.7,'#e39472')
  c.restore()
  c.restore()
  // Coarse wool rests over her knees. The outer fold is pinned by her far thumb.
  path('M31 159Q90 141 115 158L136 168L149 179Q155 187 157 214Q163 238 163 263L143 282L127 258L116 267L91 270L64 272L62 243L51 207L29 185Z',shade(55,208,156,220,'#948568','#b7a27e','#c4ae85','#b69f78','#d2bd98'),2)
  wash('M51 203L72 187L86 196L69 196L60 206L67 234L69 258L75 269L65 269L63 244ZM90 267L97 232L94 252L113 262L124 252L130 250L116 265ZM134 218L153 256L145 277L129 253L143 264Z','#6d5c485a')
  wash('M85 175L111 158L140 173L121 169L124 172L111 170L105 176L109 172L97 176L87 180ZM141 177L149 181L154 204L156 215L151 205L147 196L147 190ZM61 220L69 229L66 243L68 261L65 251Z','#f1e2b956')
  dry(91,216,33,31,-.52,'#f5dda829')
  dry(77,193,16,18,.24,'#74513340')
  dry(109,257,17,11,-.58,'#d5b58362')
  dry(70,236,8,23,-.2,'#ebd4a253')
  dry(141,204,13,19,-.51,'#fff4d640')
  dry(110,249,25,28,-.69,'#b28f663b')
  wash('M86 182Q106 214 129 253L146 274L153 269L143 282L126 255L109 222L95 201L95 204L89 195ZM90 220L90 242L88 269L91 269L92 243ZM131 197L140 212L155 226L148 222L137 211ZM127 213L136 227L151 268L145 256L139 239Z','#584b37')
  stroke('M64 270L88 270M90 247L89 268M134 263L142 276M84 181L88 193M110 212L114 225',.8,'#756145')
  path('M92 140L100 135L111 136L127 145L129 150L125 152L118 149L119 156L115 158L107 154L95 157Z',shade(100,139,120,161,'#d9ac84','#eac69c','#a96a4b'),1.6)
  stroke('M107 140L118 146L121 151M108 144L115 151L118 156M107 150L110 154',1.05)
  // The finer seam on the dark patch follows the diagonal from wrist to knee.
  path('M-11 157L37 147L91 139Q105 139 115 150L99 161L86 173L77 180Q61 202 48 206L22 209L0 203L-10 185Z',shade(8,180,92,173,'#423829','#68573b','#413626','#766044','#574429'),1.85)
  wash('M0 183L28 180L63 151L70 155L42 189L20 207L7 201ZM48 201L72 172L63 193L85 166L93 167L73 188L58 201Z','#aa8e595e')
  dry(25,188,41,24,.67,'#9f865a57')
  dry(55,184,32,31,.64,'#1f1b1760')
  dry(75,167,25,21,.32,'#17110c6a')
  dry(45,188,34,19,.6,'#cab38a42')
  wash('M7 205L11 192L12 202L18 193L16 205L25 198L24 208L39 193L32 207L43 201L49 191L47 206L39 211L41 207L20 210ZM70 186L85 178L91 166L90 177L84 181L82 192L79 188L77 201L73 189Z','#262117')
  stroke('M34 205L43 181M49 202L66 172M56 205L63 195M90 174L99 153M87 160L99 148M4 201L8 189',.93,'#211a14')
  stroke('M89 152L91 150M92 154L94 152M95 156L97 154M99 157L101 155M102 155L104 153M105 152L107 150',.78,'#e6c698')

  // Sewing motion. The elbow stays planted and the thread has a fixed exit at the patch.
  const elbowX = 30, elbowY = 175
  const armAngle = -.225*lift + .021*sin(cycle)
  const wristAngle = -.06*lift + .073*sin(cycle-.53)
  const cs = Math.cos(armAngle), sn=sin(armAngle)
  const wristX = elbowX + 36*cs + 27*sn
  const wristY = elbowY + 36*sn - 27*cs
  const needleX = wristX + 42*Math.cos(armAngle+wristAngle) + 7*sin(armAngle+wristAngle)
  const needleY = wristY + 42*sin(armAngle+wristAngle) - 7*Math.cos(armAngle+wristAngle)
  c.beginPath()
  c.moveTo(106,153)
  c.bezierCurveTo(126,160,needleX+26-3*lift,needleY-15,needleX,needleY)
  c.lineWidth=1.1
  c.strokeStyle='#4d3624'
  c.stroke()
  c.lineWidth=.52
  c.strokeStyle='#f8e2b4'
  c.stroke()

  // The near sleeve overlaps the bodice at the shoulder.
  path('M-12 97Q-1 91 12 101Q20 106 31 127Q39 136 32 145L37 169Q44 181 31 189Q24 192 19 184L5 154L-9 146Q-26 132 -25 115Q-24 105 -12 97Z',shade(-11,151,31,132,'#3d3936','#554f46','#716b5f','#9b907a'),2.05)
  wash('M-20 104L-17 116L-8 123L-5 138L9 154L20 177L18 164L30 170L21 157L18 151L26 154L29 149L14 147L8 138L-5 132L-8 123L-17 111Z','#332e298a')
  wash('M12 105L28 122L34 134L29 139L29 144L23 141L26 137L21 135L23 128L18 115L16 117ZM17 173L21 175L22 182L29 186L24 187Z','#e9debf99')
  dry(14,129,15,20,-.39,'#4e39292f')
  dry(17,120,11,20,-.49,'#e9d5a950')
  dry(26,130,9,18,-.35,'#f4ecd17c')
  dry(-12,121,12,23,-.43,'#ccbc9a39')
  wash('M8 148Q19 140 26 146L21 145L16 146L22 148L16 147ZM12 151L26 149L31 152L27 151ZM-11 126Q-2 140 10 141Q-2 136 -5 127L-6 133Z','#29241f')
  stroke('M-18 122L-12 127M-13 128L-6 134M9 155L14 152L22 152',.85)
  hinge(elbowX,elbowY,armAngle)
  path('M20 179Q21 169 31 165L60 144L70 155Q61 161 50 169L39 178Q38 190 29 191Q23 191 20 186',shade(35,162,44,177,'#928b79','#686258','#4d4943','#423e39'),1.8)
  wash('M20 177L29 167L56 149L52 154L26 173L23 177L23 182L21 183ZM25 186L35 187L30 190Z','#d5c7a66e')
  dry(28,178,17,8,.55,'#c5beaa52')
  wash('M30 172L36 183L40 180L36 185L33 183ZM34 170L45 165L43 168L40 170L35 175Z','#2d2823')
  path('M57 145L66 141L73 155L64 161L60 159Z',colors?.cuff ?? '#b4a377',1.85)
  stroke('M59 146L63 159',1,'#efe2b5')
  hinge(66,148,wristAngle)
  stroke('M98 144L113 137',1.14,'#221f1b')
  stroke('M98 143.6L112 136.8',.49,'#efe8be')
  path('M66 146L74 140Q79 134 85 134L96 135Q103 137 107 141Q109 144 105 145L99 143Q109 147 109 150Q109 153 105 153L101 152Q104 157 99 157L88 153Q92 156 88 158L81 155Q75 162 70 159Z',shade(80,157,92,136,'#b96d4b','#df9e78','#ecc19b','#f1cea6'),1.55)
  wash('M70 157L78 150L78 154L83 153L84 155L81 155L74 159ZM79 141L83 139L82 142L80 145ZM84 147L91 148L102 154L90 151Z','#8a472f87')
  stroke('M100 143L91 141L84 138M84 144L93 148L102 152M88 153L83 151M80 143L82 141M79 149L81 147',1.02)
  stroke('M87 136L94 137M90 143L95 145M77 146L78 143',.86,'#ffe5be')
  wash('M71 153Q75 147 81 146Q75 149 74 155Z','#a45c435f')
  c.restore()
  c.restore()
  c.restore()
}
;
// assets/boy.js
const boyButtons = [[58,111],[54,129]]

const boyEyes = [[43,52,-.18],[66,53,.18]]

// Feet at (1377,964) in the village. Local bounds including shadow: [-56, -238, 48, 8].
function drawBoy(ctx, opts = {}) {
  const c = ctx
  const colors = opts.colors
  const sleeve = colors?.sleeve === '#ad4c39' ? null : colors?.sleeve
  const t = opts.action === 'still' ? 0 : (opts.time ?? 0)
  const duration = 11
  const phase = (t % duration) * (2 * Math.PI / duration)
  const sin = Math.sin
  c.save()
  Draft.place(c,opts,1377,964)
  const {ink,black,path,stroke,wash,dot,shade,blush,hinge,dry,blink} = neighborPen(c,colors)
  if (opts.shadow) dot(1377,964,42,3.4,'#34200e21')
  c.translate(1310,720)
  const breath = sin(4*phase+.23), glance = sin(2*phase-.4)*.6+.4*sin(4*phase)
  // Soft boots, double hose and slashed breeches.
  path('M44 225L60 226L60 241Q56 246 36 245Q26 243 28 240Q29 238 38 236Q45 233 44 225Z',shade(39,235,54,243,'#302521','#826752','#48382c'),2)
  wash('M29 240Q41 241 50 231Q46 242 33 243Z','#ede1be92')
  path('M74 226L90 227L94 244L84 243Q66 248 60 245Q55 243 62 239Q74 237 74 226Z',shade(67,241,91,231,'#b69d7c','#785b44','#564132'),2)
  wash('M59 242L71 238L76 232Q72 242 61 244ZM89 230L91 241L88 242Z','#fff2c49c')
  stroke('M29 242Q35 246 59 242M59 244Q70 246 81 242L93 242',1.2)
  path('M43 190L64 196L61 230L43 229L45 217Z',shade(44,202,61,202,'#201f20','#555353','#363434'),1.9)
  path('M70 196L91 196L90 231L72 230L72 213Z',shade(71,217,90,213,'#33302f','#6a665c','#383634'),1.9)
  stroke('M46 208l6 1M73 216q3 3 9 3M87 204l2 3',.9,'#322d29')
  path('M31 156Q29 172 30 185Q32 195 43 206Q50 201 58 205L68 203L77 205Q89 202 92 207L99 198Q101 178 94 157Z',shade(29,171,96,194,'#454039','#282627','#393838','#686157'),2)
  wash('M32 168L94 167L94 181L87 176L78 178L66 172L56 181L40 177L30 174ZM38 195Q54 203 59 195L61 174L69 202L57 204L43 204Z','#15141195')
  wash('M32 174L34 187L44 199L39 190L38 178ZM92 184L97 181L97 198L90 201L85 201Z','#e7dcc23a')
  dry(35,186,5,14,-.5,'#c4b29d38')
  wash('M59 170L62 171L62 193L70 201Q73 190 91 196Q80 195 73 204L68 204L60 196L56 199L43 196L54 197L59 193Z',black)
  stroke('M45 203l5 -4M79 198q6 1 7 4M71 202l-5 -2',1.1,'#251e1b')
  // Far hand tucked in behind the coat.
  path('M25 134L39 138L37 154Q35 161 31 162L25 160L24 155L24 148Z','#b98a6c',1.6)
  stroke('M26 158l1 -6M29 159l1 -5M32 159l1 -4',.8)
  path('M52 90Q35 91 32 106Q32 119 23 138L24 149L36 148L48 124Z',shade(25,129,38,133,'#dfb982',sleeve ?? '#994538','#5d3128'),2.1)
  stroke('M24 139L38 141M27 145L35 144',1.35)
  hinge(61,151,-.005*breath,0,.55*breath)
  path('M53 68L77 66L84 87L68 100L53 94Z',shade(72,72,65,92,'#94604a','#e5a97f','#efd1aa'),1.5)
  wash('M54 76L76 74Q58 82 59 91L54 89Z','#8e4f36a6')
  path('M52 87L59 96Q77 84 85 87L94 94L92 138L98 170Q80 174 58 172L31 171Q30 162 35 151L30 144Q36 124 39 104Q40 95 52 87Z',shade(35,135,92,105,'#decfb0','#7e887a','#485b59','#637575','#314548'),2.25,black)
  wash('M42 110L43 135L50 144L46 145L35 141ZM34 168L37 152L43 151L45 166Z','#fff6d36e')
  wash('M85 103L92 128L91 144L85 155L67 159L74 153L58 148L82 144L78 131Z','#0a24265a')
  dry(41,131,10,16,.24,'#f8e8c555')
  dry(70,117,17,17,-.12,'#deb58323')
  dry(70,129,11,10,-.2,'#acdfcb33')
  dry(47,158,12,9,.36,'#f4e0b242')
  wash('M49 111Q52 121 64 128Q71 131 72 143L68 144L61 136L58 138L54 135Z',shade(50,129,68,118,'#aac3b412','#85b1a72e','#eaddb314'))
  path('M53 86L58 92Q69 83 83 83L87 88Q72 88 57 100Z','#a44d38',1.8,black)
  stroke('M52 88L56 97L58 96M86 89L84 87L70 91',.8,'#f4c29b')
  path('M34 147Q56 150 90 145L92 151L75 151L64 153L54 152L38 152L33 150Z','#362b21',1.45)
  stroke('M38 149L41 151L44 148L47 151L51 149L53 151L56 149',.85,'#d0ab7a')
  wash('M51 89Q53 101 52 118L50 139L50 171L52 171L52 145L56 99Z','#13181a')
  for(const [x,y] of boyButtons) {
    c.save()
    c.translate(x,y)
    path('M-8 -3L-2 -1L8 -3L8 3L-1 2L-8 3Z',colors?.button ?? '#903626',1.8,black)
    stroke('M-1 -1L-1 2',1.5)
    stroke('M0 -1L5 -1.6',.7,'#ed9d72')
    c.restore()
  }
  // A small shift at the shoulder carries the arm and wrist together.
  hinge(86,102,.016*sin(3*phase))
  hinge(85,155,.047*sin(3*phase-.6))
  path('M79 155L91 157L93 171Q87 174 87 179L83 182L75 179L72 176L72 171L76 163Z',shade(76,171,93,174,'#edce9f','#e1b58d','#b87959'),1.9)
  stroke('M76 163Q79 165 76 171L73 173M76 178L77 174M79 180L80 176M82 181L84 178',.85,'#71402f')
  c.restore()
  path('M87 92Q96 94 100 111L105 135Q108 143 97 156L92 162L77 160L79 141L77 120Q77 99 87 92Z',shade(78,129,104,125,'#da856c',sleeve ?? '#ad4c39',sleeve ?? '#a4513f','#67332b'),2,black)
  wash('M80 109L80 119L83 120L81 122L85 123L82 128L82 135L80 139L78 124Z','#ffdfb9ac')
  dry(92,111,10,12,-.1,'#692e234f')
  dry(94,130,8,9,.35,'#ffc8934d')
  wash('M95 99L99 113L101 128L92 130L101 130L99 135L103 137L100 143L90 157L95 156L104 143L103 130L98 108Z','#62241f7d')
  dry(82,127,6,16,-.1,'#ffe1bc73')
  stroke('M79 145L99 151M78 148L98 154M79 153L89 156M80 159L80 151',1.15)
  wash('M82 142L99 136L94 134L103 135L102 138ZM78 146L92 150L91 151L78 148Z',ink)
  c.restore()
  c.restore()
  // Hair, cheeks and the little ear all rotate about the neck.
  hinge(64,80,.048*glance,1.1*glance,.57*breath)
  path('M34 43L29 68L33 64L31 70L44 61L50 39Z','#4b3426',1.6)
  wash('M34 40L46 25Q63 19 77 33L87 51Q94 47 95 56Q96 66 87 69L78 70L72 77Q64 82 49 78Q41 75 35 66Q30 58 34 40Z',shade(38,53,83,61,'#f3cfaa','#fae0bb','#eaaf84','#c6886b'))
  stroke('M78 70L87 69Q96 66 95 56Q94 47 87 51L77 33Q63 19 46 25L34 40Q30 58 35 66Q41 75 49 78Q57 81 65 79',1.85,black)
  wash('M78 62L83 56Q90 49 92 55L92 61Q88 58 84 64L78 66ZM33 43L34 56Q37 45 46 43L65 43L73 49L76 55L80 47L64 27Z','#9750394f')
  blush(65,60,9)
  blush(39,60,6)
  wash('M54 77L57 73L51 72L49 73L43 70Q46 76 54 77Z','#fff9de65')
  stroke('M82 61Q91 51 91 59Q88 57 86 62M86 63L84 65',.8,'#883d2d')
  wash('M55 79L65 78L63 80L57 81Z','#2e1b16')
  wash('M52 88L55 80L67 79L59 81Z','#733c254e')
  wash('M36 45Q38 38 44 37L47 40L46 42L44 41ZM57 41L60 37L72 42L75 46L65 43Z',black)
  dry(41,61,6,5,.68,'#c3473254',7)
  dry(65,60,8,6,.54,'#c347325f',9)
  const openness=blink(t,duration/2,.86)
  for (const [x,y,angle] of boyEyes) {
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    stroke('M-5 -2.4Q-2 -6 4 -2.7',.85,'#693b2e')
    c.scale(1,openness)
    path('M-5.5 0Q-1 -6 6 0Q1 4 -5.5 0Z','#f9ecd4',.85)
    dot(-1.65+glance,-.35,2.05,2.43,black)
    dot(-2.3+glance,-1.2,.48,.5,'#fff6de')
    c.restore()
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.beginPath()
    c.moveTo(-7,.2)
    c.quadraticCurveTo(-1,-8*openness,7,.6)
    c.quadraticCurveTo(.2,-4*openness,-7,.2)
    c.fillStyle = black
    c.fill()
    stroke('M-4 2Q-1 4 2 3',.64,'#794232')
    c.restore()
  }
  wash('M50 54Q47 60 43 60L45 64L53 61Z','#b15a41a8')
  stroke('M48 57Q47 59 44 59L47 62L52 61',1.3,black)
  wash('M45 70L51 71L54 70Q51 74 45 70Z','#cb7153')
  stroke('M45 71Q49 72 55 70M49 74L52 74',1.02)
  path('M20 51Q21 43 32 23L22 24L43 18L36 14L47 16Q59 12 72 17L89 20L84 22Q89 30 102 36L97 40L102 42L95 44L97 51L90 48L88 55L84 52L80 61L79 56L76 63L74 46L63 36L58 28L45 36L48 27Q36 44 20 51Z',shade(45,18,65,53,'#ae8b66','#bc9b7b','#8a674e','#52382c'),1.8,black)
  wash('M26 39Q40 15 56 17L42 22L48 20L38 30L42 29L34 36L33 33ZM57 18L64 19L67 30L70 33L61 28ZM88 39L95 40L93 43Z','#fff3c98c')
  wash('M22 49L46 28L54 21L43 36L45 31L34 45L35 41ZM73 44L71 31L79 45L79 52L83 41L83 53L80 60L78 54L76 59Z',black)
  dry(47,24,20,8,.8,'#fff5d956')
  stroke('M38 25L50 18M46 33L54 22M88 36L94 41M34 39L39 33',.72)
  c.restore()
  c.restore()
}
;
// core/motion.js
// Both actors work in world coordinates until their final display offsets.
const cycleSeconds=11
function gesture(seconds){
  const t=(seconds%cycleSeconds+cycleSeconds)%cycleSeconds
  const step=(a,b)=>Draft.ease((t-a)/(b-a))
  // Release the paw before moving the wrist away. Bring the wrist back first.
  const offer=1-step(2.35,3.18)+step(8.45,9.42)
  const reach=1-step(3.15,4.70)+step(7.09,8.44)
  const stand=step(3.52,5.1)-step(6.35,7.96)
  const foot=step(4.29,5.19)-step(6.26,7.21)
  const lean=step(3.23,3.94)-step(3.94,4.92)+step(6.35,7.1)-step(7.1,7.98)
  const shake=step(.14,.66)-step(.69,1.29)+.64*(step(1.39,1.77)-step(1.77,2.2))+step(9.44,10.08)-step(10.08,10.83)
  const palm=Draft.point(908-1.65*shake,837-9*shake)
  return {time:t,offer,palm,reach,foot,stand,lean,shake,bones:false}
}
;
// assets/painter.js
// The painter is built around the pelvis. The forearm, boot, cap and face
// use their own rest shapes. No frame depends on an image of the courtyard.
const renderVillagePainter=(()=>{
  const {tau,point,offset,lerp,ease,hinge,pen,bones}=Draft
  const skin='#efd1b1',carmine='#973f2f',wine='#541e17'
  const defaults={ink:'#110e0c',coat:'#947967',cap:'#b75c45',hair:'#b98548',tunic:'#b25b46'}
  const blinks=[1.27,4.65,6.06,7.9,10.6]
  // Preserve the painted variations when callers pass the default palette.
  function tone(q,key,base) {
    const color=q.colors[key]
    return color && color!==defaults[key] ? color : (base ?? defaults[key])
  }
  function skeleton(p){
    const {time,stand,lean,foot,reach,palm,shake}=p
    const breath=Math.sin(tau*time*3/11)
    const tilt=lerp(-.207,-.036,stand)-.145*lean-.008*breath
    const root=point(1014-14*stand-20*lean,834-73*stand+.7*breath)
    const base=(x,y)=>offset(root,x,y,tilt)
    const hipL=offset(root,-8,18),hipR=offset(root,14,22)
    const ankleL=point(961,950)
    // Lift the trailing foot off the ground when it slides under the body.
    const ankleR=point(1132-82*foot,938+12*foot-16*Math.sin(Math.PI*foot))
    const kneeL=hinge(hipL,ankleL,85,86,1)
    const kneeR=hinge(hipR,ankleR,92,88,1)
    const neck=base(-4,-101)
    const shoulder=base(27,-84), farShoulder=base(-32,-80)
    const wrist=point(lerp(1018+11*stand,palm.x+29,reach),lerp(shoulder.y+135,palm.y+3,reach))
    const elbow=hinge(shoulder,wrist,67,72,-1)
    const farWrist=point(lerp(980,964,stand)-11*lean,lerp(847,805,stand)+breath)
    const farElbow=hinge(farShoulder,farWrist,55+6*stand,49+16*stand,1)
    return {root,tilt,hipL,hipR,ankleL,ankleR,kneeL,kneeR,neck,shoulder,elbow,wrist,farShoulder,farElbow,farWrist}
  }
  function face(q,p){
    const {paint:P,fill:F,line:L,spot:E,grad:G,wash:W,within:C}=q
    const ink=q.colors.ink ?? defaults.ink
    let blink=1
    for(const t of blinks)blink=Math.min(blink,ease(Math.abs(p.time-t)/.095))
    const gold=G(-53,-65,34,-9,'#694331',tone(q,'hair'),'#d09a57','#785439')
    // Back locks and sideburns stay behind the jaw.
    P('M-52 -54 Q-64 -51 -58 -40 C-57 -33 -69 -32 -62 -21 Q-58 -15 -49 -14 L-42 -8 Q-29 -18 -26 -25 L-23 -42Z',gold)
    L('M-57 -43 C-51 -38 -67 -29 -49 -21 M-60 -31 Q-58 -23 -51 -22',1.25)
    P('M-28 -24 Q-29 -10 -32 -3 L-10 4 6 -9 -5 -40Z',G(-25,-17,-9,-4,'#966047',skin),1.85)
    const head='M-56 -51 Q-48 -66 -29 -66 Q-8 -66 -7 -50 L-7 -39 C-1 -45 4 -42 2 -35 Q1 -27 -10 -26 Q-11 -15 -25 -7 L-31 -5 Q-34 -5 -37 -12 L-42 -19 Q-47 -23 -51 -32 L-54 -39Z'
    P(head,G(-50,-51,-22,-12,'#c9aa88','#f5dfc9','#f1dec3','#cf9d78'),2.05)
    C(head,()=>{
      W(-22,-31,13,'#d9694d81')
      F('M-58 -47 Q-43 -58 -22 -52 L-17 -43 -7 -41 -6 -61 -56 -64Z','#9b624c48')
      F('M-35 -24 L-41 -20 -34 -20 -30 -22Z','#9d59404a')
      F('M-24 -8 L-32 -5 -33 -8 Q-14 -19 -15 -33 L-10 -39 -5 -21Z','#713e302c')
    })
    L('M-6 -35 Q-1 -41 -2 -35 M-6 -34 L-8 -30',1.05)
    F('M-38 -43 Q-32 -53 -24 -51 L-19 -49 Q-28 -49 -36 -41Z')
    F('M-54 -36 Q-53 -43 -46 -42 L-45 -39 Q-51 -40 -54 -35Z')
    if(blink>.17){
      P('M-36 -40 Q-29 -46 -22 -42 Q-25 -35 -32 -35Z','#fff3d7',1.3)
      P('M-51 -34 Q-50 -38 -46 -37 L-42 -30 Q-48 -29 -51 -34Z','#f1deca',1.1)
      E(-32.4+p.stand*1.7,-38.9,2.7,3.5*blink,ink,-.25)
      E(-47.7,-33.9,1.9,2.85*blink,ink,-.36)
      E(-33,-40, .66,.72,'#fbeace')
      F('M-37 -40 Q-31 -47 -20 -43 L-22 -41 Q-27 -44 -37 -39Z')
      L('M-31 -33 Q-24 -35 -22 -39 M-44 -29 L-47 -29',1.1)
    } else L('M-36 -38 Q-31 -34 -22 -42 M-50 -32 Q-48 -29 -43 -32',1.5)
    F('M-37 -43 L-41 -40 -39 -28 -41 -25 -36 -25 -32 -28 -37 -28Z','#c68360')
    L('M-37 -44 Q-42 -41 -40 -37 L-38 -25 Q-38 -23 -32 -26 L-30 -26',1.5)
    F('M-39 -17 Q-34 -18 -30 -21 L-25 -22 -23 -26 Q-25 -19 -34 -16Z')
    L('M-39 -18 L-36 -17 M-27 -24 L-23 -24 M-33 -13 Q-29 -13 -27 -16 M-18 -32 L-14 -35',1.18)
    // Locks in front of the neck, separately inked rather than a single filled head.
    P('M-23 -61 Q-3 -66 4 -53 C9 -48 7 -44 16 -42 Q24 -42 25 -32 Q37 -30 34 -21 Q32 -15 23 -14 C16 -12 27 -2 13 2 Q9 8 -7 4 Q-19 1 -11 -6 C-2 -8 -5 -18 -9 -19 Q-15 -22 -10 -30 C-6 -38 -17 -36 -17 -44Z',gold,2)
    F('M-18 -56 Q-9 -49 -6 -45 C-4 -39 4 -41 4 -33 Q4 -27 11 -27 Q17 -27 18 -17 Q23 -20 20 -25 Q17 -31 10 -33 C6 -46 -5 -44 -6 -57Z','#f0c67b92')
    L('M-12 -54 C-12 -36 -1 -46 1 -34 S15 -31 15 -19 Q20 -10 11 -6 M2 -50 Q1 -42 9 -40 Q18 -38 18 -33 Q19 -28 26 -28 Q34 -24 29 -19 M-10 -29 Q-11 -24 -3 -23 Q8 -21 3 -12 Q-1 -7 -6 -7 Q-11 -5 -8 0 M-8 -1 Q3 5 13 -3 M18 -13 L14 -11',1.46)
    L('M1 -20 Q10 -18 7 -11 M21 -23 L24 -20 M5 1 L9 0',.85,'#63412c')
    // Beret, band, stitched lip.
    P('M-62 -58 C-72 -69 -53 -88 -37 -87 C-28 -87 -25 -81 -12 -84 C2 -86 6 -76 3 -65 Q2 -59 -8 -56 L-22 -55 C-33 -57 -41 -57 -54 -51Z',G(-33,-87,-32,-56,'#ce8570',tone(q,'cap'),'#953729','#67271f'),2.35)
    F('M-59 -74 Q-47 -87 -37 -84 L-26 -81 Q-46 -82 -59 -70Z','#f8be9d74')
    F('M-35 -69 Q-25 -69 -13 -62 L-3 -61 -10 -59 Q-17 -59 -35 -69Z','#482016')
    P('M-69 -46 Q-63 -60 -47 -63 Q-36 -67 -16 -61 Q-3 -58 4 -65 Q11 -68 14 -62 Q13 -52 -8 -54 Q-27 -56 -42 -55 Q-53 -54 -69 -46Z',G(-35,-64,-35,-48,'#ab4d3b',tone(q,'cap','#913524'),'#63241a'),2.1)
    L('M-63 -51 Q-42 -64 -28 -60',1.1,'#d49172')
  }
  function boot(q) {
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-12 -12 Q-2 -10 3 -3 L13 -5 20 10 Q-12 13 -38 12 C-52 11 -49 1 -39 0 L-21 -1Z',G(-37,2,12,1,'#473831','#7e6754','#594839','#8e7560'),2.35)
    F('M-43 5 L-34 1 -19 -1 -9 -11 -13 5 -30 6Z','#483e33')
    L('M-42 11 Q-28 8 18 10 M-23 2 L-19 5 M-13 -6 L-12 9 M3 6 L15 0',1.35)
  }
  function stocking(q,far){
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-17 0 Q-16 -17 2 -15 Q16 -15 16 -1 Q17 13 11 31 L9 83 L-8 85 Q-12 54 -16 32Z',G(-14,0,15,79,far?'#1e3530':'#253933','#426159','#799186','#334943'),2.1)
    F('M-16 6 Q-1 20 -11 65 L-9 81 -2 83 Q-5 50 2 41 Q-3 25 5 12 L-7 2Z','#141c1f46')
    F('M-17 38 L-4 33 -14 41 M-15 45 L-8 45 -13 49 M-12 56 L-2 51 -12 58 M-11 65 L-6 63 -12 69 M-12 73 L-4 70 -10 76 M10 29 L4 33 11 26','#1c2727a6')
    L('M-10 14 Q-1 18 9 13 M9 62 L4 64',1.1,'#13211d')
  }
  function thigh(q){
    q.paint('M-18 0 L-16 81 Q-12 99 7 98 Q18 96 18 84 L23 -2Z',q.grad(-12,19,20,76,'#192b28','#385042','#293e38'),2.1)
  }
  function doublet(q){
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-34 -94 Q-40 -69 -31 -33 L-34 0 Q-8 10 51 3 Q57 -32 51 -77 Q50 -99 20 -107 L-13 -107Z',G(-34,-75,44,-19,'#806353',tone(q,'coat'),'#ad9580','#816653'),2.4)
    F('M-30 -73 L-22 -19 -29 -4 -4 -2 -11 -36 -13 -56 -25 -87 M41 -75 L45 -61 29 -9 46 -3 Q55 -8 53 -52Z','#3c261f50')
    P('M-34 -94 L-15 -82 -15 -32 -6 -63 28 -103 13 -108Z','#b0a58b',1.8)
    L('M-32 -94 Q-8 -82 25 -104 M-17 -76 L-12 -61 M-17 -88 L-14 -70 M-20 -55 L-18 -11 M36 -45 L35 -18 L42 -13 M45 -37 L47 -18',1.32)
    P('M-26 -84 L-5 -78 -4 -73 -27 -80Z',carmine,1.45)
    L('M-27 -85 L-28 -79 M-5 -80 L-4 -73',1.55)
  }
  function skirts(q,stand){
    const {paint:P,line:L,fill:F,grad:G}=q
    const russet=G(-16,-2,14,92,'#873929',tone(q,'tunic'),'#cb846d','#dfad90')
    const coat='M-39 -7 L46 -6 Q50 40 55 77 L42 81 43 86 Q-3 96 -48 77Z'
    P(coat,russet,2.5)
    q.within(coat,()=>{
      q.wash(-29,55,39,'#ede6c270')
      q.wash(36,20,51,'#752c2170')
      F('M-34 6 L37 12 28 19 14 14 1 27 -27 22 -33 34Z M43 28 L47 71 40 56 38 62 39 44Z','#763a305b')
      F('M-26 50 L-22 37 -14 48 -4 43 2 50 11 40 18 45 16 54 -1 51 -15 56Z','#f6d6b528')
    })
    F('M-33 1 L40 0 30 11 -26 17Z M4 16 L8 45 1 41 -2 47 -7 34 -13 15Z','#6b251a45')
    L('M42 14 Q46 58 42 82 M-32 17 L-27 35 M-9 71 L-2 84 M-7 25 L-1 40',1.2,wine)
    q.at(point(-30,1),.94*(1-stand),()=>{
      P('M-13 -4 L31 2 19 78 Q-2 74 -27 61 L-26 28 -29 19Z',G(6,0,-21,60,'#a84836',tone(q,'tunic','#ca8470'),'#dfaa8c'),2.15)
      F('M-12 8 L-21 52 -14 43 -4 23 10 15 15 1Z','#e6b39991')
      L('M-22 25 L-23 59 M17 16 L10 31 M16 21 L14 29',1.3,'#763628')
    })
    P('M-46 -9 Q4 -3 52 -9 L52 4 Q7 11 -47 3Z',G(-36,-2,26,-2,'#732b1e','#ae513b','#803220'),2.2)
    L('M-43 0 Q-16 4 13 3 Q38 2 50 -3',1.4,'#edb992')
  }
  function upper(q,far){
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-20 2 Q-21 -16 -5 -22 Q13 -28 19 -8 Q24 5 19 33 L17 57 Q18 77 4 81 Q-18 81 -19 60 L-21 33Z',G(-20,7,22,63,far?'#715946':'#a18369',tone(q,'coat',far?'#92755a':'#98816c'),far?'#634e40':'#755849'),2.2)
    F('M-22 17 Q-15 24 -13 54 L-16 49 -17 56 -21 43Z M11 -11 Q20 2 14 38 L21 14 18 -1Z','#47342560')
    L('M-18 -3 Q-14 -11 1 -11 M-18 6 Q-14 32 -19 43 M-14 49 L-8 63',1.25)
    L('M-18 -1 Q-17 -11 -3 -14 M-12 0 L-10 23',1.6,'#e1c69260')
  }
  function sleeve(q,far){
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-16 -5 Q-14 -9 -10 -13 Q-3 -11 4 -15 L13 -13 Q17 -11 18 4 L17 22 13 28 18 38 14 49 17 54 11 63 -11 64 -17 58 -14 52 -19 46 -15 33Z',G(-15,0,19,48,'#836956',tone(q,'coat',far?'#7b6251':'#9e8774'),'#5f493a'),2.2)
    F('M-12 6 L-6 19 -9 18 -5 26 -11 23 -14 13Z M-16 23 L-5 39 -14 33 -10 42 4 50 -17 45 -9 56 10 53 17 42 6 52 12 35 -2 32Z','#2c231f67')
    L('M-13 -7 Q-9 -8 -4 -5 M9 -11 L13 -9 M-15 25 Q-7 35 2 37 M17 23 L11 34 M-13 41 Q-5 50 13 50 M-13 50 L5 57',1.3)
    P('M-14 57 Q0 60 13 57 L12 74 -12 74Z',G(-14,62,14,68,'#ab9e83','#dfd9bc','#96886f'),1.8)
    L('M-12 61 Q-1 64 9 61 M-8 68 L-5 73',.95,'#806a54')
  }
  function fist(q){
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-10 0 L-14 12 Q-14 20 -8 21 Q-6 29 -2 23 Q3 29 5 23 Q12 26 11 15 Q16 16 13 9 L9 0Z',G(-3,0,8,26,skin,'#d6a988'),1.95)
    L('M-8 21 L-8 13 M-2 23 L-3 11 M5 23 L4 12 M11 15 L9 10 M-12 11 L-6 8 -3 10 3 7 6 9',1.24)
    F('M-8 17 L-6 23 -4 19 -1 22 1 18 5 23 10 21 6 25 -8 25Z','#522c2460')
  }
  function hand(q,reach){
    const {paint:P,line:L,fill:F,grad:G}=q

    // Coordinates relative to the wrist. Contact is at (-29,-3).
    q.at(point(0,0),0,()=>{
    P('M1 -9 L-12 -12 Q-18 -12 -25 -17 Q-33 -22 -30 -14 Q-28 -8 -19 -6 L-31 -2 C-40 -2 -48 -7 -47 -1 Q-47 3 -42 6 Q-40 11 -32 12 Q-21 18 -10 16 L4 10Z',G(-28,-16,-15,17,'#ca9575','#efd3b4','#e8b690'),2.05)
    F('M-43 4 L-30 5 Q-23 9 -9 4 Q-18 16 -29 12Z','#be786054')
    L('M-43 5 Q-38 7 -32 7 M-40 9 Q-33 11 -28 11 M-26 14 L-18 14 M-29 -15 L-24 -13',1.04,'#593425')
    },.67+.33*reach,.87+.13*reach)
  }
  function draw(c,p,opts){
    const colors=opts.colors ?? defaults
    const q=pen(c,colors.ink ?? defaults.ink),{at,link}=q
    q.colors=colors
    if(opts.shadow){
      q.spot(948,962,39,4,'#34200e21')
      q.spot(1090-65*p.foot,962,66-31*p.foot,5,'#34200e21')
    }
    const s=skeleton(p)
    const {root,tilt,hipL,hipR,kneeL,kneeR,ankleL,ankleR,neck,shoulder,elbow,wrist,farShoulder,farElbow,farWrist}=s
    link(hipR,kneeR,91,()=>thigh(q))
    link(kneeR,ankleR,86,()=>stocking(q,true))
    at(ankleR,-1.34*(1-p.foot),()=>boot(q),.56+.44*p.foot,1)
    link(hipL,kneeL,85,()=>thigh(q))
    link(kneeL,ankleL,85,()=>stocking(q,false))
    at(ankleL,0,()=>boot(q))
    link(farShoulder,farElbow,64,()=>upper(q,true))
    at(root,tilt,()=>doublet(q))
    at(root,tilt*.66,()=>skirts(q,p.stand))
    link(farElbow,farWrist,71,()=>sleeve(q,true))
    at(farWrist,-.12,()=>fist(q))
    const nod=.042*Math.sin(p.time*tau*3/11)+.04*p.shake+.16*p.stand-.12*p.lean
    at(neck,nod,()=>face(q,p))
    link(shoulder,elbow,67,()=>upper(q,false))
    link(elbow,wrist,72,()=>sleeve(q,false))
    at(wrist,-1.39*(1-p.reach),()=>hand(q,p.reach))
    if(p.bones)bones(c,[
      [ankleL,kneeL,hipL,root,hipR,kneeR,ankleR],
      [farWrist,farElbow,farShoulder,neck,shoulder,elbow,wrist,offset(wrist,-29,-3,-1.39*(1-p.reach))],
      [root,neck,offset(neck,-30,-36,nod)]
    ])
  }
  return draw
})()

// (x, y) positions the ground anchor. Only "shake" changes stance.
function drawPainter(ctx, opts={}) {
  const {time=0,action='stand'}=opts
  const upright=action==='kneel'?0:1
  const pose=action==='shake'?gesture(time):{
    time:(time%11+11)%11, stand:upright, foot:upright, reach:1-upright,
    lean:0, shake:0, palm:Draft.point(908,837)
  }
  pose.bones=opts.bones
  ctx.save()
  Draft.place(ctx,opts,1014,962)
  renderVillagePainter(ctx,pose,opts)
  ctx.restore()
}
;
// assets/hound.js
// A seated sighthound, drawn in the 1920 × 1080 village coordinate system.
const renderVillageHound = (() => {
  const { sin, cos, PI, hypot, sqrt, atan2 } = Math;
  const rest = [-2.23, -1.99, -1.56, -1.09, -.57, -.1];
  const lengths = [17, 16, 14, 12, 9, 7];
  const radii = [7.5, 5.3, 3.8, 2.7, 1.65, 1, .3];
  const defaults = { ink: '#180f10', fur: '#5d493f', tongue: '#c7826d' };
  const turn = ([x, y], a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
  const move = ([x, y], [dx, dy]) => [x + dx, y + dy];
  const diff = ([x, y], [u, v]) => [x - u, y - v];
  const length = ([x, y]) => hypot(x, y);
  const angle = ([x, y]) => atan2(y, x);
  const scaled = ([x, y], s) => [x * s, y * s];
  const mix = (a, b, f) => move(a, scaled(diff(b, a), f));
  const unit = v => scaled(v, 1 / (length(v) || 1));

  // The elbow is the lower of the two circle intersections.
  function elbow(base, wrist, upper, lower) {
    const axis = diff(wrist, base);
    const d = Math.max(.01, length(axis));
    const u = unit(axis);
    const along = (upper * upper - lower * lower + d * d) / (2 * d);
    const lateral = sqrt(Math.max(0, upper * upper - along * along));
    return move(base, move(scaled(u, along), scaled([-u[1], u[0]], lateral)));
  }

  return function render(ctx, pose, opts) {
    const t = pose.time || 0;
    const lift = Math.max(0, Math.min(1, pose.offer || 0));
    const palm = pose.palm || { x: 908, y: 837 };
    // Complete cycles match the village's eleven-second tableau.
    const phase = 2 * PI * t / 11;
    const stand = pose.stand || 0;
    const breath = sin(phase * 7);
    const pant = (1 + sin(phase * 15)) / 2;
    const colors = opts.colors ?? defaults;
    const ink = colors.ink ?? defaults.ink;
    const fur = base => colors.fur && colors.fur !== defaults.fur ? colors.fur : base;
    const umber = '#372521';
    const frame = (x, y, a, render) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      render();
      ctx.restore();
    };
    function paint(d, fill, width = 1.9, color = ink) {
      const p = typeof d === 'string' ? Draft.shape(d) : d;
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill(p);
      }
      if (width) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.stroke(p);
      }
    }
    const wash = (d, color) => paint(d, color, 0);
    const line = (d, width = 1.1, color = umber) => paint(d, null, width, color);
    function shade(x0, y0, x1, y1, ...colors) {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
      return g;
    }
    function dot(x, y, rx, ry, color) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, 2 * PI);
      ctx.fillStyle = color;
      ctx.fill();
    }
    const pelvis = [714, 899];
    const shoulder = [791 + lift * 1.8, 832 - lift * 5 + breath * 1.1];
    const poll = [829 + 1.6 * sin(phase * 4) + lift, 731 + breath * 1.4 + (1 - lift) * 4 - stand * 2];
    const tilt = .031 * sin(phase * 4 + .6) + .021 * cos(phase * 6) - .032 * lift - .22 * stand;
    const headPoint = (x, y) => move(poll, turn([x, y], tilt));

    // Cubic approach: lift away from the floor and clear the fingertips
    // before the pad comes to rest on the moving palm.
    const path = (floor, takeoff, crest, contact) => {
      const r = 1 - lift;
      return r ** 3 * floor + 3 * r ** 2 * lift * takeoff +
        3 * r * lift ** 2 * crest + lift ** 3 * contact;
    };
    const pad = [path(834, 851, 869, palm.x), path(957, 950, 778, palm.y)];
    const pawAngle = sin(PI * lift) * (.38 - .29 * lift);
    const wrist = diff(pad, turn([16, 5], pawAngle));
    const joint = elbow(shoulder, wrist, 56.5, 68.5);
    const nearShoulder = [787 + lift, 828 + breath * .24];
    const nearWrist = [795, 950];
    const nearElbow = elbow(nearShoulder, nearWrist, 52.1, 70.5);
    const nearHip = [713, 902], farHip = [727, 898];
    const stifle = [745, 899], hock = [713, 950];
    const farStifle = [760, 893], farHock = [732, 948];

    function tail() {
      const spine = [[691, 911]];
    rest.forEach((a, i) => {
        const swing = .34 * sin(phase * 11 - i * .32) + .09 * sin(phase * 18 - i * .48);
        spine.push(move(spine[i], turn([lengths[i], 0], a + swing)));
      });
      const side = sign => spine.map((p, i) => {
        const tangent = diff(spine[Math.min(i + 1, 6)], spine[Math.max(0, i - 1)]);
        const r = radii[i];
        return move(p, turn([0, r * sign], angle(tangent)));
      });
      // Only immutable outlines enter the shared path cache.
      function sweep(path, points, end) {
        for (let i = 1; i < end; ++i) {
          const p = points[i], next = points[i + 1];
          path.quadraticCurveTo(p[0], p[1], (p[0] + next[0]) / 2, (p[1] + next[1]) / 2);
        }
        path.lineTo(...points[end]);
      }
      const outer = side(1), inner = side(-1).reverse();
      const ribbon = new Path2D();
      ribbon.moveTo(...outer[0]);
      sweep(ribbon, outer, 6);
      ribbon.lineTo(...inner[0]);
      sweep(ribbon, inner, 6);
      ribbon.closePath();
      paint(ribbon, shade(666, 837, 675, 915, '#775b46', fur('#533b34'), '#3a2928'), 1.8);
      const highlight = new Path2D();
      highlight.moveTo(...spine[1]);
      sweep(highlight, spine.slice(1, 5), 3);
      line(highlight, .78, '#c5956466');
      return spine;
    }

    // Common local paw coordinates. The pad meets the palm at (16, 5).
    function toes(origin, a, light, color) {
      frame(...origin, a, () => {
        if (color) paint('M-3 0 Q-3 -5 1 -6 C6 -5 9 -7 14 -6 Q21 -7 23 -3 Q27 -1 26 3 Q25 5 22 4 Q20 6 17 5 Q13 5 10 4 L1 4 Q-2 3 -3 0Z',
          color, 1.68);
        wash('M1 1 C10 3 12 -1 17 2 Q19 -1 23 1 L25 3 L22 4 L17 4.4 L10 3.6 L2 3Z', '#2f1d2073');
        line('M14 -3 Q18 -1 17 4 M20 -4 Q23 -2 22 3', 1.14, ink);
        wash('M18 3 L20 5 Q21 2 18 3 M23 2 L25 4 L25 2Z', light ? '#c7a580' : '#94775c');
        if (light) line('M6 -3 Q10 -5 13 -4', 1.1, '#cba17d88');
      });
    }

    function offeredLeg() {
      // Taper both bones into a single contour, with a round elbow and narrow carpus.
      const upper = diff(joint, shoulder), lower = diff(wrist, joint);
      const normal = v => turn(unit(v), PI / 2);
      const upperN = normal(upper), lowerN = normal(lower);
      const b = (f, w) => move(mix(shoulder, joint, f), scaled(upperN, w));
      const f = (s, w) => move(mix(joint, wrist, s), scaled(lowerN, w));
      const sum = move(upperN, lowerN);
      const bend = unit(sum);
      const tip = move(joint, scaled(bend, 11));
      // Trim the inside bend according to its angle. A fixed radius crosses the
      // forearm when the dog folds the elbow tightly against its chest.
      const cosine = Math.max(.25, length(sum) / 2);
      const crook = move(joint, scaled(bend, -8 / cosine));
      const inset = 4 + 8 * sqrt(1 - cosine * cosine) / cosine;
      const padPoint = (x, y) => move(wrist, turn([x, y], pawAngle));
      const coat = shade(...shoulder, ...wrist, '#372928', fur('#534036'), fur('#694d3b'));
      const limb = new Path2D();
      limb.moveTo(...b(0, 16));
      limb.quadraticCurveTo(...b(.52, 10), ...b(.87, 7));
      limb.quadraticCurveTo(...tip, ...f(.15, 7));
      limb.bezierCurveTo(...f(.4, 6), ...f(.86, 4), ...f(.94, 4));
      limb.quadraticCurveTo(...padPoint(-1, 4), ...padPoint(10, 4));
      limb.quadraticCurveTo(...padPoint(13, 5), ...padPoint(17, 5));
      limb.quadraticCurveTo(...padPoint(20, 6), ...padPoint(22, 4));
      limb.quadraticCurveTo(...padPoint(25, 5), ...padPoint(26, 3));
      limb.quadraticCurveTo(...padPoint(27, -1), ...padPoint(23, -3));
      limb.quadraticCurveTo(...padPoint(21, -7), ...padPoint(14, -6));
      limb.quadraticCurveTo(...padPoint(6, -6), ...padPoint(2, -6));
      limb.quadraticCurveTo(...padPoint(-1, -6), ...f(.92, -5));
      limb.quadraticCurveTo(...f(.55, -5), ...f(inset / length(lower), -8));
      limb.quadraticCurveTo(...crook, ...b(1 - inset / length(upper), -8));
      limb.quadraticCurveTo(...b(.4, -18), ...b(0, -16));
      limb.closePath();
      paint(limb, coat);
      const fold = new Path2D();
      fold.moveTo(...b(.67, 2));
      fold.quadraticCurveTo(...b(.74, -4), ...b(.83, 1));
      line(fold, 1.08, '#321d1e');
      const light = new Path2D();
      light.moveTo(...f(.39, -3));
      light.quadraticCurveTo(...f(.58, -3.7), ...f(.87, -3));
      line(light, .9, '#bc987350');
      toes(wrist, pawAngle, false);
    }

    function rearLeg(far) {
      const hip = far ? farHip : nearHip;
      const knee = far ? farStifle : stifle;
      const heel = far ? farHock : hock;
      const toe = move(heel, [far ? 27 : 36, 5]);
      const k = diff(knee, hip), h = diff(heel, hip), p = diff(toe, hip);
      frame(...hip, 0, () => {
        const coat = far ? fur('#422e28') : shade(-8, -19, 20, 58, '#755845', fur('#5d463b'), '#4b362d');
        paint(`M-22 7 C-19 -12 21 -26 ${move(k, [4, -11])}
          Q${move(k, [16, 1])} ${move(k, [-1, 12])}
          C${move(k, [-9, 21])} ${move(h, [4, -10])} ${move(h, [9, -3])}
          Q${move(h, [10, 2])} ${move(p, [6, -6])}
          L${move(p, [6, 3])} L${move(h, [-4, 5])}
          Q${move(h, [-12, 4])} ${move(h, [-6, -6])} L-4 37
          Q-35 35 -22 7Z`, coat);
        if (!far) {
          wash('M-21 8 C-15 23 3 26 11 9 Q9 27 -4 35 Q-32 35 -21 8Z', '#35222270');
          line('M-3 35 Q7 22 10 9 M11 43 Q18 36 23 28', 1.25);
          line('M-14 -3 Q-6 -10 10 -13 M-10 -1 L2 -8', .95, '#cda37555');
        }
        toes(p, 0, !far, far ? fur('#483026') : fur('#64493a'));
        wash(`M${move(p, [-6, -3])} l12 -1 v7 h-12Z`, far ? fur('#483026') : fur('#573f32'));
      });
    }

    function trunk() {
      const [x, y] = poll;
      const back = move(poll, [-14, -3]);
      const throat = headPoint(18, 10);
      const brisket = move(shoulder, [25 + breath * .9, 4]);
      const coat = shade(733, 802, 807, 894, '#6c5446', fur(defaults.fur), '#523f36', '#3d2d2a');
      const body = new Path2D();
      body.moveTo(...back);
      body.bezierCurveTo(x-40, y+13, 783, 782, 753, 801);
      body.bezierCurveTo(721, 823, 684, 851, 680, 896);
      body.quadraticCurveTo(674, 939, 710, 940);
      body.bezierCurveTo(733, 922, 737, 891, 766, 878);
      body.quadraticCurveTo(...move(shoulder, [28, 38]), ...brisket);
      body.bezierCurveTo(...move(shoulder, [19, -22]), x-13, y+53, ...throat);
      paint(body, coat, 2.12);
      const shadeEdge = new Path2D();
      shadeEdge.moveTo(...headPoint(7, 2));
      shadeEdge.bezierCurveTo(798, 770, 814, 788, 786, 823);
      shadeEdge.quadraticCurveTo(795, 863, 741, 890);
      shadeEdge.quadraticCurveTo(825, 868, brisket[0]-1, brisket[1]);
      shadeEdge.bezierCurveTo(805, 806, 815, 784, ...throat);
      shadeEdge.closePath();
      wash(shadeEdge, '#2b1d204f');
      wash('M691 860 Q712 829 750 808 Q735 832 714 842 Q697 865 691 860Z', '#a87b5338');
      const glint = new Path2D();
      glint.moveTo(...headPoint(-14, 3));
      glint.quadraticCurveTo(791, 756, 783, 774);
      line(glint, 1.03, '#bb916a6b');
      line('M707 844 Q724 825 738 821 M712 845 L722 835 M714 847 L719 842', .9, '#ba886547');
    }

    function plantedLeg() {
      const [sx, sy] = nearShoulder;
      const [ex, ey] = nearElbow;
      const [wx, wy] = nearWrist;
      const coat = shade(sx - 24, sy, sx + 15, ey + 4, '#674b3e', fur('#6b5144'), '#513a31');
      const leg = new Path2D();
      leg.moveTo(sx-21, sy-15);
      leg.bezierCurveTo(sx+13, sy-40, sx+31, sy-11, sx+15, sy+30);
      leg.quadraticCurveTo(ex+6, ey-6, ex+6, ey+2);
      leg.quadraticCurveTo(wx+1, wy-25, wx+6, wy-3);
      leg.quadraticCurveTo(wx+7, wy+1, wx+11, wy+2);
      leg.lineTo(wx+9, wy+10);
      leg.quadraticCurveTo(wx-4, wy+12, wx-5, wy-1);
      leg.quadraticCurveTo(wx-9, wy-33, ex-6, ey+3);
      leg.bezierCurveTo(ex-11, ey-12, sx+5, sy+12, sx-13, sy+7);
      paint(leg, coat, 1.86);
      const dark = new Path2D();
      dark.moveTo(sx+9, sy-24);
      dark.quadraticCurveTo(sx+22, sy+7, ex+5, ey-5);
      dark.bezierCurveTo(ex+6, ey-21, sx+14, sy+11, sx+9, sy-24);
      dark.closePath();
      wash(dark, '#412a2559');
      const folds = new Path2D();
      folds.moveTo(sx-33, sy+21);
      folds.quadraticCurveTo(sx-31, sy+36, sx-17, sy+38);
      folds.moveTo(sx-24, sy+30);
      folds.lineTo(sx-16, sy+34);
      folds.moveTo(ex-5, ey-6);
      folds.quadraticCurveTo(ex, ey-11, ex+3, ey-4);
      line(folds, 1.15, '#36221e');
      const light = new Path2D();
      light.moveTo(ex-3, ey+11);
      light.lineTo(wx-3, wy-16);
      line(light, .92, '#b990656b');
      toes([wx - 2, wy + 6], 0, true, fur('#644834'));
      wash(`M${wx-4} ${wy-3} l9 0 5 8 -12 2Z`, fur('#50382e'));
    }

    function ears() {
      const flick = .06 * sin(phase * 5) + .34 * Math.pow(Math.max(0, cos(phase * 6 + 2)), 18);
      frame(-4, -8, flick * .65, () => {
        paint('M-14 4 Q-17 -8 -22 -15 Q-10 -13 0 -6 L5 0Z', '#422d27', 1.65);
      });
      return flick;
    }

    function face() {
      frame(...poll, tilt, () => {
        const flick = ears();
        const coat = shade(4, -23, 15, 18, '#7e604e', fur('#614c3f'), '#584339');
        const j = .018 + pant * .048;
        // Hinged lower jaw and tongue share a root but not a tip.
        frame(19, 3, j, () => {
          paint('M-7 -8 Q9 -5 16 3 Q25 7 28 13 Q19 12 14 8 Q9 6 2 9 L-9 12Z', '#493129', 1.86);
          wash('M8 -3 Q21 3 27 11 Q19 7 7 5Z', '#231519');
          paint('M17 6 L19 3 L21 7Z', '#ead3ac', .76);
          frame(11, 1, pant * .11, () => {
            const tongue = new Path2D();
            tongue.moveTo(0, -1);
            tongue.bezierCurveTo(9, -1, 24, 7, 27, 18 + pant*2);
            tongue.quadraticCurveTo(29, 25 + pant*2, 24, 23 + pant*2);
            tongue.quadraticCurveTo(23, 14, 16, 10);
            tongue.quadraticCurveTo(11, 5, 0, 4);
            tongue.closePath();
            paint(tongue, shade(0, 0, 23, 19, '#86423e', colors.tongue ?? defaults.tongue, '#9d5147'), 1.65);
            line('M8 3 Q18 9 21 14', .85, '#763634');
          });
        });
        // A soft open edge joins the base of the jaw to the moving neck.
        const skull = 'M-18 -4 Q-14 -18 2 -20 Q18 -28 33 -20 Q39 -16 50 -16 Q66 -16 66 -11 Q63 0 53 1 Q34 -2 28 5 Q22 12 10 15';
        wash(skull + ' Q-8 21 -19 4Z', coat);
        line(skull, 2, ink);
        wash('M-8 -15 Q15 -25 31 -18 Q21 -20 15 -17 L7 -15Z', '#d0a17150');
        wash('M29 -14 L35 -15 Q44 -13 59 -13 L56 -10 L41 -10Z', '#cb9c6a55');
        wash('M37 -5 Q49 -4 60 -7 Q55 0 44 -1 L29 3Z', '#3b232348');
        paint('M58 -15 Q63 -16 67 -13 Q69 -10 64 -7 L60 -7 Q56 -9 58 -15Z', '#25191a', 1.35);
        line('M59 -13 Q62 -14 65 -12', 1.15, '#b79578');
        wash('M57 -9 Q62 -11 65 -8 L62 -6Z', '#100b0b');
        line('M60 -7 Q58 -6 59 -2 M25 6 Q28 1 34 2', 1.32, ink);
        for (const [x, y] of [[44, -7], [49, -7.5], [53, -6], [47, -4.3]]) dot(x, y, .78, .67, '#3c2824');
        wash('M32 2 L34 5 L36 1Z', '#efe0bc');
        line('M32 2 L34 5 L36 1', .94, ink);

        // The dark pupil sits against the upper lid, looking up at the painter.
        frame(24, -8, .1, () => {
          ctx.scale(.8, .93);
          const blinkPhase = (t + .75) % (11 / 3);
          const open = Math.min(1, Math.abs(blinkPhase - 2.45) / .094);
          wash('M-9 -1 Q-4 -10 2 -7 Q10 -6 10 2 L4 4 L-8 4Z', '#4228206b');
          line('M-10 -6 Q-6 -11 3 -8', 1.43, '#30201e');
          if (open > .1) {
            ctx.save();
            ctx.scale(1, open);
            paint('M-7 4 Q-4 -5 -1 -6 Q5 -4 7 3 Q3 5 -7 4Z', '#f6e7c4', 1.22);
            dot(2.3 + .35 * sin(phase * 3), -1.1, 2.7, 4.1, '#34231d');
            dot(3.1, -2.2, 1.78, 2.4, '#160e0f');
            dot(3.2, -.9, .86, .92, '#fff6d6');
            ctx.restore();
          }
          const lid = new Path2D();
          lid.moveTo(-7, 2);
          lid.quadraticCurveTo(-1, 2 - 13 * open, 7, 1);
          line(lid, 1.5, ink);
          line('M-7 5 Q-2 7 2 6', .82, '#a77956');
        });

        frame(-8, -3, flick, () => {
          const ear = shade(-22, -11, -8, 11, '#80614d', fur('#634638'), '#533831');
          paint('M12 -5 Q5 -18 -24 -17 Q-20 -13 -14 -6 L-18 -8 Q-12 0 -6 1 L-9 3 Q-7 10 4 11',
            ear, 2.03);
          wash('M-17 -14 Q1 -13 6 0 Q-3 -7 -10 -6Z', '#3f272487');
          line('M-16 -14 Q-8 -10 -6 -5 M-2 -4 Q0 0 4 1', 1.09, umber);
        });
        line('M-13 12 Q-7 16 -2 14 M8 13 Q10 14 14 12', .91, '#39221e');
      });
    }

    function rig(tailSpine) {
      const chains = [
        tailSpine,
        [pelvis, farHip, farStifle, farHock, [774, 953]],
        [pelvis, nearHip, stifle, hock, [760, 955]],
        [pelvis, shoulder, poll, headPoint(61, -11)],
        [poll, headPoint(-30, -20)],
        [shoulder, nearShoulder, nearElbow, nearWrist, [810, 956]],
        [shoulder, joint, wrist, pad]
      ];
      for (const chain of chains) {
        const bones = new Path2D();
        bones.moveTo(...chain[0]);
        for (let i = 1; i < chain.length; i++) bones.lineTo(...chain[i]);
        line(bones, 5, '#2e1815cc');
        line(bones, 2, '#ffda78');
        for (const [x, y] of chain) {
          dot(x, y, 4.25, 4.25, '#fff1ae');
          dot(x, y, 2.8, 2.8, '#ae3921');
        }
      }
    }

    if (opts.shadow) dot(754, 958, 78, 6, '#34200e21');
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const tailSpine = tail();
    rearLeg(true);
    offeredLeg();
    trunk();
    rearLeg(false);
    plantedLeg();
    face();
    if (opts.bones) rig(tailSpine);
  };
})();

// Positions the hound at its feet. The seated pose keeps its idle movement.
function drawHound(ctx, opts = {}) {
  const { action = 'sit', time = 0 } = opts;
  const pose = action === 'shake' ? gesture(time) : { time: (time % 11 + 11) % 11 };
  ctx.save();
  Draft.place(ctx, opts, 754, 960);
  renderVillageHound(ctx, pose, opts);
  ctx.restore();
}
;
const scene={"version":1,"name":"村口握爪","size":[1920,1080],"style":{"paper":0.59,"colors":{"painter":{"cap":"#b75c45","tunic":"#b25b46"},"hound":{"fur":"#5d493f"},"house":{"plaster":"#baac94"},"meadow":{"grass":"#817f42"}}},"objects":[{"id":"land","type":"meadow","x":0,"y":0,"seed":960},{"id":"house","type":"house","x":0,"y":0,"seed":14751},{"id":"tower","type":"tower","x":1700,"y":0},{"id":"shrubs","type":"bushes","x":1258,"y":804},{"id":"tuft1","type":"grass","x":1189,"y":804},{"id":"tuft2","type":"grass","x":1437,"y":820,"seed":19},{"id":"tuft3","type":"grass","x":632,"y":804,"colors":{"blade":"#a29e4b94"}},{"id":"tuft4","type":"grass","x":1060,"y":809,"seed":38,"colors":{"blade":"#a29e4b94"}},{"id":"lamb","type":"sheep","x":1365,"y":451},{"id":"seamstress","type":"woman","x":64,"y":873,"shadow":true},{"id":"child","type":"boy","x":1377,"y":964,"shadow":true},{"id":"artist","type":"painter","x":1014,"y":962,"action":"shake","shadow":true},{"id":"dog","type":"hound","x":754,"y":960,"action":"shake","shadow":true}]}
const paint=createPainter(scene,{
  "meadow":{draw:drawMeadow,bounds:[0,0,1920,1080],actions:[]},
  "house":{draw:drawHouse,bounds:[0,0,1280,826],actions:[]},
  "tower":{draw:drawTower,bounds:[0,0,240,820],actions:[]},
  "bushes":{draw:drawBushes,bounds:[-115,-235,99,8],actions:[]},
  "grass":{draw:drawGrass,bounds:[-48,-49,48,0],actions:[]},
  "sheep":{draw:drawSheep,bounds:[-23,-19,30,21],actions:["graze"]},
  "woman":{draw:drawWoman,bounds:[-124,-390,104,10],actions:["idle","still"]},
  "boy":{draw:drawBoy,bounds:[-56,-238,48,8],actions:["idle","still"]},
  "painter":{draw:drawPainter,bounds:[-142,-410,155,18],actions:["stand","kneel","shake"]},
  "hound":{draw:drawHound,bounds:[-112,-272,180,16],actions:["sit","shake"]}
})

return paint
})()
// -scene village
// +scene scriptorium
worlds.scriptorium=(()=>{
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
// assets/scriptorium-pen.js
// The point of the reed pen lays down little beads of ink beside a continuous stroke.
// Low-opacity stains and short dry marks use the same local seed at every exposure.
function atScriptorium(ctx, opts, paint) {
  ctx.save()
  try {
    Draft.place(ctx,opts)
    const colors=opts.colors||{}
    const ink=colors.ink??'#1b100e'
    const pen=Draft.pen(ctx,ink)
    const random=Draft.random(opts.seed??1530)
    const between=(a,b)=>a+(b-a)*random()
    const plus=n=>between(-n,n)
    const pick=a=>a[Math.floor(random()*a.length)]
    const fade=(alpha,fn)=>{
      const before=ctx.globalAlpha
      ctx.globalAlpha*=alpha
      fn()
      ctx.globalAlpha=before
    }
    function dry(points,w=2.8,color=ink,opacity=1) {
      const d=new Path2D(), flecks=new Path2D()
      let [x,y]=points[0]
      d.moveTo(x,y)
      for(let i=1;i<points.length;i++){
        const [u,v]=points[i]
        const n=Math.max(1,Math.round(Math.hypot(u-x,v-y)/3))
        const deviation=plus(Math.min(.95,n*.031))
        for(let j=1;j<=n;j++){
          const t=j/n, drift=4*t*(1-t)*deviation
          const a=x+(u-x)*t+plus(.34)+drift,b=y+(v-y)*t+plus(.34)-drift
          d.lineTo(a,b)
          if(j%2){
            const size=w*between(.51,.97)
            flecks.rect(a+plus(.52*w)-size*.5,b+plus(.52*w)-size*.5,size,size*.85)
          }
        }
        x=u;y=v
      }
      fade(opacity,()=>pen.line(d,w*.79,color))
      fade(opacity*.72,()=>pen.fill(flecks,color))
    }
    function rub(x,y,w,h,tone,amount=110,size=1.5) {
      const d=new Path2D()
      for(let j=0;j<amount;j++){
        const u=plus(1), v=plus(1)
        if(u*u+v*v>1)continue
        const n=between(.16,1.28)*size
        d.rect(x+w*u,y+h*v,n,n*between(.33,.92))
      }
      pen.fill(d,tone)
    }
    function glow(x,y,rx,ry,col,alpha) {
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(rx,ry)
      const g=ctx.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,col)
      g.addColorStop(1,col.slice(0,7)+'00')
      ctx.fillStyle=g
      ctx.globalAlpha*=alpha
      ctx.fillRect(-1,-1,2,2)
      ctx.restore()
    }
    function stroke(x,y,w,h,col,slant=0) {
      const d=new Path2D()
      d.moveTo(x,y)
      d.lineTo(x+.34*w,y-.42*h+.34*slant)
      d.lineTo(x+.75*w,y-.31*h+.75*slant)
      d.lineTo(x+w,y+slant)
      d.lineTo(x+.64*w,y+.41*h+.64*slant)
      d.lineTo(x+.21*w,y+.29*h+.21*slant)
      d.closePath()
      pen.fill(d,col)
    }
    function bristle(x,y,w,h,angle,col,n=42) {
      pen.at({x,y},angle,()=>{
        const d=new Path2D()
        for(let j=0;j<n;j++){
          const sy=plus(h*.5),sx=plus(w*.4),len=w*between(.07,.54)
          d.moveTo(sx,sy)
          d.lineTo(sx+len*.2,sy+between(.1,1.1))
          d.lineTo(sx+len,sy+plus(1.25))
          d.closePath()
        }
        pen.fill(d,col)
      })
    }
    const t=opts.action==='still'?.65:(opts.time??.65)
    const phase=Draft.tau*((t%11+11)%11-.65)/11
    const wave=(cycles,shift=0)=>Math.sin(phase*cycles+shift)
    paint({...pen,ctx,opts,colors,ink,random,between,plus,pick,dry,rub,stroke,bristle,glow,fade,wave,phase})
  } finally {
    ctx.restore()
  }
}
;
// assets/scriptorium.js
// Architecture. Arch bays, imposts, door surround and masonry can be rearranged individually.
function drawScriptWall(ctx,opts={}) {
  atScriptorium(ctx,opts,q=>{
    const {fill,grad,glow,stroke,bristle,rub,plus,between,pick,colors}=q
    ctx.clip(new Path2D("M0 0H1920V792H0Z"))
    fill('M0 0H1920V792H0Z',grad(0,0,0,792,'#655d4c',colors.plaster??'#81705b','#927762','#755f4b'))
    glow(0,72,951,823,'#28261f',.51)
    glow(879,559,673,510,'#c59d72',.56)
    glow(1753,485,662,524,'#92816a',.48)
    for(let i=0;i<68;i++){
      const x=between(0,1830),y=between(0,762)
      const len=between(41,254)
      stroke(x,y,len,between(2,9),'#34261e21',plus(5))
      if(i%3===0)stroke(x+plus(12),y+between(5,14),len*.8,3,'#2918101c')
    }
    for(const [x,y,a] of [[429,77,.05],[633,161,-.08],[532,148,.7],[1653,29,.18],[1446,111,.63],[29,384,-.8],[371,333,.34],[1234,572,1.2],[1638,313,.2]]){
      bristle(x,y,157,57,a,'#2f241b23',195)
      rub(x,y,125,59,'#251c1626',453)
    }
    for(let i=0;i<88;i++){
      const x=between(6,1810),y=between(0,757)
      const col=pick(['#301c1366','#291c184d','#25160b38'])
      for(let j=0;j<9;j++){
        stroke(x+between(-14,51),y+plus(1.6),between(3,18),between(.6,2.4),col,plus(2.5))
      }
    }
  })
}

function drawScriptArch(ctx,opts={}) {
  atScriptorium(ctx,opts,q=>{
    const {fill,line,within,grad,stroke,glow,bristle,rub,plus,between,colors}=q
    const opening='M2 673L2 308 Q0 170 77 98 C149 30 249 3 336 2 C515 1 681 100 682 301L683 673Z'
    fill(opening,grad(0,5,0,648,'#21181260','#3a281d43','#704f3919','#432c2514'))
    within(opening,()=>{
      glow(326,457,420,276,'#ce956c',.29)
      for(let i=0;i<28;i++){
        const x=between(15,580),y=between(45,625)
        stroke(x,y,between(13,107),between(.9,4.4),'#32221939',plus(5))
        if(i%4===1)bristle(x,y,54,11,plus(1.7),'#3423181c',77)
      }
      for(let k=0;k<11;k++){
        const x=between(8,615),y=between(141,637)
        rub(x,y,40,34,'#20150c21',350)
      }
      bristle(254,199,69,60,-.81,'#30231817',210)
      bristle(223,401,108,78,.74,'#31261b14',210)
    })
    const edge=colors.ink??'#201510'
    fill('M331 2C513 0 682 94 685 299L685 672H671L668 301C668 96 494 6 331 2Z','#31221a76')
    line('M2 672L2 311Q2 158 88 88C154 31 244 3 336 2C515 1 683 100 684 301L685 672',4,edge)
    line('M335 3 C502 4 667 99 669 302 L670 673 M520 42L523 37 M594 101L599 95 M644 168L651 164',3.1,edge)
    // Break up the ink at the arch edge with an uneven second pass.
    function spatter([x0,y0],[x1,y1],[x2,y2],[x3,y3]){
      const flecks=new Path2D()
      for(let i=0;i<480;i++){
        const t=i/480, u=1-t
        const x=x0*u**3+3*x1*t*u*u+3*x2*t*t*u+x3*t**3
        const y=y0*u**3+3*y1*t*u*u+3*y2*t*t*u+y3*t**3
        flecks.rect(x+plus(2.5),y+plus(2.5),between(.5,1.7),between(.6,1.9))
      }
      fill(flecks,'#20140ebe')
    }
    spatter([2,311],[2,211],[31,134],[88,88])
    spatter([88,88],[154,31],[244,3],[336,2])
    spatter([336,2],[515,1],[683,100],[684,301])
    q.dry([[2,304],[2,503],[2,673]],4,edge)
    q.dry([[669,303],[670,673]],3.9,edge,.93)
  })
}

function drawScriptPillar(ctx,opts={}) {
  atScriptorium(ctx,opts,q=>{
    const {paint,grad,line,dry,fill,rub,between,plus,glow,colors}=q
    const tone=colors.stone??'#79644d'
    paint('M40 58L89 60L88 549L40 547Z',grad(40,30,88,35,'#584533',tone,'#68533d'),3.2,'#241610')
    dry([[40,58],[40,539]],3.4)
    dry([[89,59],[88,545]],3.4)
    for(let y=107;y<542;y+=between(47,68)){
      dry([[40,y],[55,y+plus(4)],[75,y+plus(3)],[88,y+plus(3)]],3.2,'#342215',.74)
      rub(58,y-24,20,24,'#d9c19221',154,2.4)
      if(y<201)glow(63,y+9,24,26,'#ccb998',.35)
    }
    paint('M10 12L35 62L99 62L122 13Z',grad(18,4,92,65,'#4f4234',tone,'#63503e'),3)
    fill('M40 12L55 52L47 18Z M59 23L67 61L60 61Z','#281c14a8')
    paint('M1 2H131L134 15L0 16Z',tone,3)
    dry([[3,3],[75,2],[130,3]],3.5)
    line('M92 1L96 14 M98 2L106 15 M32 61L100 62',2.4,'#39281d')
    rub(56,7,55,6,'#120e0b66',98)
  })
}

function drawScriptOculus(ctx,opts={}) {
  atScriptorium(ctx,opts,({paint,line,at,fill,grad,pick,colors})=>{
    paint('M-105 0 A105 105 0 1 0 105 0A105 105 0 1 0-105 0Z',grad(0,-110,0,110,'#7f6d55','#4d4132'),3)
    for(let i=0;i<18;i++)at({x:0,y:0},i*Draft.tau/18,()=>{
      paint('M-17 103L-13 81L13 81L18 103L-1 106Z',pick(['#504332','#67533e','#584633']),2.5)
    })
    paint('M-83 0A83 83 0 1 0 83 0A83 83 0 1 0 -83 0Z',colors.glass??'#deb669',5.5)
    line('M-82 -2L82 0 M0 -82V82',10,'#2c1b13')
    fill('M-6 -76L-72 -17L-49 -60Z','#fcd483')
  })
}

function drawScriptFloor(ctx,opts={}) {
  atScriptorium(ctx,opts,q=>{
    const {fill,grad,dry,stroke,glow,between,plus,pick,colors,bristle}=q
    ctx.clip(new Path2D("M0 -3H1920V302H0Z"))
    fill('M0 0H1920V303H0Z',grad(266,0,1250,390,'#7c624c',colors.stone??'#8b7157','#685744'))
    glow(241,194,520,310,'#e3b17b',.34)
    glow(1318,161,733,280,'#33291e',.29)
    glow(1912,283,610,436,'#403833',.29)
    const rows=[0,47,82,132,218,298,369]
    function joint(j,y){
      return 922+(j*104+51*(y%2))*(1+rows[y]/285)+plus(22)
    }
    for(let row=0;row<rows.length-1;row++){
      let a=[-32,rows[row]],b=[-35,rows[row+1]]
      for(let j=-9;j<12;j++){
        let u=joint(j,row+1)
        if(u<20)continue
        const top=[u+plus(12)-(u-1000)*.01,rows[row]+plus(7)]
        const bottom=[u,rows[row+1]+plus(11)]
        const elbow=[u+plus(9),bottom[1]-10]
        const slab=new Path2D()
        slab.moveTo(...a);slab.lineTo(...top);slab.lineTo(...elbow);slab.lineTo(...bottom);slab.lineTo(...b);slab.closePath()
        fill(slab,pick(['#b4a16c16','#3a291311','#3f2d180b','#a486710d']))
        dry([b,[bottom[0]-34,bottom[1]+plus(3)],bottom,elbow,top],between(2.4,3.4),'#241709',.68)
        a=top;b=bottom
        if(u>1980)break
      }
    }
    dry([[0,0],[490,0],[1260,0],[1920,0]],4.1)
    for(let i=0;i<69;i++){
      stroke(between(0,1910),between(3,295),between(14,128),between(1.4,7),'#2f21143a',plus(5))
    }
    for(let i=0;i<9;i++)bristle(between(10,1910),between(9,297),151,30,plus(.4),'#38251519',115)
  })
}

function drawScriptSunbeam(ctx,opts={}) {
  atScriptorium(ctx,opts,({fill,glow,stroke,bristle,between,colors})=>{
    const straw=colors.light??'#f7d488'
    glow(0,0,205,104,straw,.57)
    glow(0,7,173,73,straw,.82)
    bristle(-7,-11,210,56,.01,'#ffe09226',420)
    bristle(-3,7,202,75,-.03,'#ffe5a12e',258)
    for(let i=0;i<27;i++)stroke(between(-129,44),between(-31,26),between(73,135),between(3,10),'#f9d08924')
    fill('M-129 -14Q-50 -19 64 -12L110 64L-106 78Z','#ffd88a1d')
  })
}

function drawScriptDoor(ctx,opts={}) {
  atScriptorium(ctx,opts,q=>{
    const {paint,line,fill,grad,dry,within,at,between,plus,rub,colors,pick}=q
    const stones=['#67523f','#594936','#544432','#69533f','#524232']
    const column='M7 485L7 166 C9 81 69 15 170 8C267 11 336 90 337 162L336 484Z'
    paint(column,'#70563d',3.6)
    for(let i=-5;i<=5;i++){
      at({x:171,y:169},i*Math.PI/11,()=>{
        const d=i===0?'M-26 -169H26L15 -128H-13Z':'M-24 -161L23 -163L18 -132L-20 -130Z'
        paint(d,pick(stones),3.3)
        rub(4,-143,15,11,'#1a130e43',55)
      })
    }
    for(const x of [6,311])for(let j=0;j<9;j++){
      const y=166+j*36
      const w=26+plus(4)
      const d=new Path2D()
      d.moveTo(x,y);d.lineTo(x+w,y+plus(2));d.lineTo(x+w+plus(5),y+38);d.lineTo(x+plus(4),y+35);d.closePath()
      paint(d,pick(stones),2.5,'#201711')
      dry([[x,y],[x+plus(3),y+36]],2.8)
    }
    paint('M30 484V162A141 128 0 0 1 312 162V485Z','#392e25',3.4)
    const leaves='M39 483L38 158C40 96 98 43 171 43C245 43 304 97 306 159L305 483Z'
    paint(leaves,grad(28,16,309,466,'#512815',colors.wood??'#60341e','#482318'),3.6)
    within(leaves,()=>{
      for(let x=59;x<=305;x+=between(22,30)){
        dry([[x,45],[x+plus(2),248],[x,485]],2.64,'#140c09',.94)
        for(let i=0;i<7;i++){
          const u=x+between(4,22),v=between(38,423)
          dry([[u,v],[u+plus(1),v+between(11,128)]],between(.7,2.7),'#28130f',between(.24,.62))
        }
      }
      rub(226,73,44,65,'#3419064f',322)
      rub(210,275,59,34,'#32150d80',193)
    })
    paint('M125 136H219V176H125Z','#30241d',3.9)
    paint('M131 141H213V171H131Z','#231d16',2.1)
    line('M125 136L131 141M131 171L125 176M213 171L219 176 M219 136L213 141',2)
    for(const y of [237,411])at({x:41,y},0,()=>{
      paint('M-1 -30L8 -30L9 -9H161C172 -9 167 -24 172 -26Q187 -25 181 -12Q200 -13 191 -5Q205 2 193 8Q194 19 180 12Q187 29 170 25Q173 11 160 9H8V30H-1Z','#281f19',3)
      for(const x of [40,92,147])paint('M'+x+' -8l8 8 -7 7 -8 -7Z','#42301f',2.5)
    })
    paint('M246 264H275V369H246Z','#261a12',2.7)
    line('M260 279L262 327Q249 340 255 348L267 347',4)
  })
}

function drawScriptNiche(ctx,opts={}) {
  atScriptorium(ctx,opts,({paint,grad,fill,dry,line,bristle,colors})=>{
    paint('M2 184V75C3 31 30 2 66 2C105 2 133 37 133 76V185Z',colors.trim??'#623827',3.8,'#26110f')
    paint('M10 177V76C11 35 36 11 65 10C98 10 125 40 125 78V177Z',grad(0,8,0,175,'#573f30','#815739','#946647'),3.5,'#31190f')
    fill('M13 79L24 56L60 28L98 37L112 65L116 163L23 161L30 83L22 159L11 172Z','#9f794c26')
    line('M11 174L28 162L28 60L59 29L98 38L109 64L113 164L123 175 M28 162L112 164',2.9,'#2f201794')
    dry([[4,98],[4,182],[133,184]],3.4,'#240d0c')
    bristle(24,136,48,14,1.55,'#27190c41',53)
    bristle(107,141,34,12,1.55,'#27190c35',53)
  })
}
function drawScriptShelf(ctx,opts={}) {
  atScriptorium(ctx,opts,q=>{
    q.paint('M0 2L114 0L119 6L116 15L0 15Z',opts.colors?.wood??'#5c2f20',3,'#30170e')
    q.dry([[2,5],[61,4],[116,5]],2.8,'#210e08')
  })
}
function drawScriptBook(ctx,opts={}) {
  atScriptorium(ctx,opts,({paint,fill,line,colors})=>{
    paint('M2 3L46 0L85 3L87 14L81 19L34 22L3 18Z',colors.cover??'#353419',3,'#090703')
    paint('M4 7L34 10L34 19L3 16Z','#715a28',1.8)
    line('M2 9L31 13M8 13L32 15 M38 10L80 4L78 16L38 19Z M34 8L37 20 M8 8L48 5L74 3',1.5)
    for(let i=0;i<3;i++)fill('M'+(42+i*14)+' 13l6 -6 7 5 -6 5Z','#84651d')
  })
}

function drawScriptCupboard(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,fill,line,dry,rub,grad,colors})=>{
    const wood=colors.wood??'#542f22'
    paint('M2 186L4 6L134 5L135 187Z',grad(0,0,145,199,wood,'#341b14','#562e1d'),3)
    paint('M0 8L4 0H134L137 9Z',wood,2.9)
    for(const y of [53,110,151])dry([[4,y],[78,y+1],[133,y]],5)
    paint('M19 144L23 133L72 136L115 132L126 142L107 149H31Z','#bb986c',1.6,'#684835')
    line('M53 144L118 138L84 148L64 142 M39 141L88 137',1.3,'#714531')
    fill('M6 170H133V183H8Z',wood)
    dry([[3,167],[134,167]],3.4)
    rub(65,164,62,17,'#2e181443',192)
  })
}
function drawScriptJar(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,grad,line,rub,colors})=>{
    const clay=colors.clay??'#47291e'
    line('M21 10Q3 -3 3 15Q3 23 22 30 M87 8Q104 -3 104 14Q103 23 86 30',11,'#281211')
    line('M21 10Q3 -3 3 15Q3 23 22 30 M87 8Q104 -3 104 14Q103 23 86 30',3.7,clay)
    paint('M21 2Q55 5 85 2Q104 23 77 56L30 57Q2 39 21 2Z',grad(23,6,64,52,'#543121',clay,'#361f16'),4.1,'#281211')
    line('M21 4Q54 20 84 3M59 26L65 37L64 25 M71 17L73 34',2.9,'#281211')
    rub(48,27,34,24,'#17090465',261,1.6)
  })
}

function drawScriptGlow(ctx,opts={}){
  atScriptorium(ctx,opts,({glow,colors})=>{
    glow(0,0,440,393,colors.light??'#efb579',.49)
    glow(0,0,151,157,colors.light??'#efb579',.18)
  })
}
function drawScriptLamp(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,dry,line,grad,colors})=>{
    const iron=colors.iron??'#403124'
    paint('M208 389L208 4L210 1H221L219 393Z',grad(210,20,213,391,'#47382b',iron,'#261d16'),3.5)
    paint('M88 9 Q158 37 200 82Q215 93 213 110V133H207V104Q199 65 86 14Z',iron,3)
    paint('M2 8H207V14L1 13Z',iron,3.1)
    dry([[1,8],[115,7],[206,8]],3)
    line('M13 14C-8 24 19 39 19 23C19 18 14 24 15 28V200',7)
    line('M13 14C-8 24 19 39 19 23C19 18 14 24 15 28V200',2.5,iron)
    line('M17 190Q8 189 7 196Q6 201 15 202C30 205 39 229 36 243',3.2)
    paint('M-19 244L33 244L34 232L37 232Q39 259 14 263Q-5 266 -21 248Z','#59402a',3.5)
    dry([[-17,249],[36,250]],3.2)
    line('M-4 258L26 258M-12 245Q-9 243 -12 235',2.8)
  })
}
function drawScriptCandle(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,line,dry,grad,colors})=>{
    const rim=colors.brass??'#9e5821'
    line('M20 47C-9 45 2 27 12 34Q22 39 14 46',6)
    line('M20 47C-9 45 2 27 12 34Q22 39 14 46',2,rim)
    paint('M30 45L32 4L42 0L39 45Z',grad(29,36,41,39,'#e89450',colors.wax??'#efbf79','#884819'),2.2)
    dry([[34,10],[34,39]],1.5,'#844316')
    paint('M14 46L54 45L47 50L44 55H23L20 52Z',rim,2)
    line('M19 51H45M36 6L37 -1',2.4)
  })
}
function drawScriptFlame(ctx,opts={}){
  atScriptorium(ctx,opts,({glow,colors,wave,at,paint,fill,spot})=>{
    const flicker=.45*wave(13)+.17*wave(21)+.54*wave(7)
    const lean=.08*wave(9)+.087*wave(16)
    glow(0,-9,29,27,'#ffa327',.18+.1*flicker)
    at({x:0,y:0},lean,()=>{
      paint('M0 0C-13 -1 -6 -22 1 -22C9 -20 11 -2 0 0Z',colors.fire??'#ffad08',.8,'#fff482')
      fill('M0 -1Q-6 -2 -2 -9Q2 -6 1 -12Q8 -2 0 -1','#fff326')
      spot(2,-14,.8,1.6,'#ffe568')
      spot(-4,-6,.8,.8,'#fff48c')
    },1-flicker*.08,1+flicker*.13)
  })
}
function drawScriptDust(ctx,opts={}){
  atScriptorium(ctx,opts,({colors,at,paint,fill,between,fade,wave})=>{
    for(let i=0;i<14;i++){
      const s=between(.36,1.2),a=between(0,6.28)
      const x=between(-15,15)+wave(1,a)*5,y=between(7,97)+wave(1,a+1.6)*7
      fade(.31+.23*wave(i%3+1,a),()=>{
        at({x,y},a*.15+wave(1,a)*.7,()=>{
          const tone=colors.gold??'#e5a037'
          paint('M-3 -2L0 -4L3 -2L3 2L0 4L-3 2Z',null,.7,tone)
          fill('M0 -6L.6 -.6L5 0L.6 .6L0 7L-.5 .5L-5 0L-.5 -.5Z',tone)
        },s,s)
      })
    }
  })
}

// Joinery. The lectern top and each manuscript leaf can be moved separately.
function drawScriptDesk(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,line,grad,fill,dry,rub,bristle,colors,stroke,between,plus})=>{
    const oak=colors.oak??'#49291c'
    const shade='#281610'
    paint('M185 -13C219 -4 197 50 201 102L226 103L228 -17Z','#3a1f16',3.4)
    dry([[219,-4],[218,102]],2.9)
    paint('M18 11L132 15L131 154L104 154Q106 93 101 80C93 28 43 32 44 84L44 154H18Z',oak,3.4)
    paint('M113 151C112 119 115 72 97 54Q83 35 60 43L66 38C105 38 115 64 115 98V151Z',shade,2.2)
    line('M37 153L37 104C37 76 39 46 63 42 M122 151L123 17 M29 13L130 16',2.85)
    paint('M10 7L138 10L137 17L133 21H15L10 16Z','#3c2319',3.2)
    paint('M1 1L78 -39L218 -41L237 -29L155 8Z',grad(65,-37,76,1,'#4a2c21','#643e2a',oak),3.2)
    for(let j=0;j<9;j++){
      const x=between(40,148),y=between(-18,-4)
      stroke(x,y,between(20,62),1.8,'#25120861',plus(2))
    }
    bristle(90,-11,96,24,-.12,'#9b654629',76)
    paint('M155 0L235 -39V-26L155 13Z','#3f2318',3.3)
    paint('M1 0L155 1L154 13L0 13Z',oak,3.2)
    dry([[0,12],[79,13],[153,12]],2.6)
    dry([[0,0],[70,0],[152,1]],2.8)
    rub(37,31,15,31,'#25180e63',150)
    fill('M20 23L110 24L44 37L20 66Z','#0d0b081b')
  })
}
function drawScriptRest(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,grad,line,fill,rub,dry,bristle,colors})=>{
    const oak=colors.oak??'#522b19'
    paint('M2 8L46 114L-27 115Z',grad(-14,33,29,109,'#30160f',oak,'#643820'),2.9)
    paint('M3 4L-33 120L-24 119L9 12Z','#351c15',3.1)
    paint('M-2 -1L76 -34L127 96L44 133Z',grad(55,-25,100,94,'#422117',oak,'#411d12'),3.1)
    fill('M2 4L9 -3L59 123L49 129Z','#341812')
    line('M9 -3L57 123M42 124L123 89',3.5)
    paint('M41 130L124 92L129 98L44 136Z','#512816',2.7)
    paint('M-2 73C2 62 22 62 22 82C24 97 0 96 -2 84Z','#321a0f',2.5)
    dry([[-2,0],[31,-15],[75,-34]],2.7)
    rub(34,47,17,41,'#22160e6b',150)
    bristle(8,58,44,17,1.29,'#140d0a4d')
  })
}
function scriptLeaf(ctx,opts,kind){
  atScriptorium(ctx,opts,q=>{
    const {paint,fill,grad,line,stroke,rub,dry,colors,between,plus,bristle}=q
    const torn=kind==='torn'
    const outline=torn?'M0 0H54Q58 30 50 37L56 100L50 160Q38 157 41 130L26 70Q21 51 8 47Q-8 38 1 17Q7 10 0 0Z':'M0 0L57 -1L58 107L0 109Z'
    ctx.transform(.9,-.39,.375,.93,0,0)
    paint(outline,grad(-2,51,65,84,colors.paper??'#e6af71','#c69863','#98613b'),1.85,'#25150f')
    ctx.save()
    ctx.clip(Draft.shape(outline))
    bristle(17,73,26,92,.1,'#73431c33',57)
    rub(30,49,34,53,'#fbd19f4b',195)
    if(kind==='painting'){
      q.glow(20,39,49,56,'#ffe7a2',.61)
      paint('M11 70V35Q11 18 26 18Q43 18 44 35L45 72Z','#b08051',2.3,'#bc8052')
      paint('M14 65V33A12 12 0 1 1 40 32L42 65Z','#f3c389',2.1,'#8053319c')
      fill('M21 69L22 38Q27 27 32 38L37 68Z M37 41L44 35L48 71H40Z','#46504a98')
      for(let i=0;i<106;i++){
        const x=between(8,40),y=between(34,75)
        stroke(x,y,between(2,7),between(1,8),q.pick(['#c63e1f8a','#42553998','#f8b355b3','#685642be','#fff6b377']),plus(11))
      }
      rub(29,45,28,39,'#ffe4a898',126,3)
      bristle(37,80,24,32,.4,'#e5b4748e',90)
    }else if(kind==='initial'){
      paint('M11 20H45V76H11Z','#ae794b',1.6,'#8c4c31')
      paint('M15 27H39V54H15Z','#833822',2,'#d4994c')
      line('M26 51V34Q31 28 31 37V50M19 33L24 36V48L21 47 M34 39L35 48',1.5,'#ddba6e')
      for(let i=0;i<15;i++)stroke(8,20+4*i,42,1.6,'#57301945',plus(2))
      for(let i=0;i<31;i++){
        const x=q.pick([10,45])+plus(2),y=between(19,76)
        stroke(x,y,plus(7),2.1,q.pick(['#5d5c49','#6d4326','#b68334']),plus(7))
      }
      bristle(26,66,25,21,0,'#5e3324b0')
    }else if(!torn){
      for(let x of [9,27,47])dry([[x,10],[x,94]],.6,'#623a20',.39)
      for(let i=0;i<14;i++){
        const y=22+i*4
        const x0=kind==='text'?11:9+(i<7?18:0)
        const ink=kind==='rubric'&&i>6&&i<11?'#ae3720':'#412315'
        for(let x=x0;x<46;x+=between(6,12)){
          stroke(x,y,between(3,10),between(.84,1.72),ink,plus(.72))
          if(q.random()>.38)stroke(x,y,1,.7,ink,-between(1.3,2.7))
        }
      }
      if(kind==='text')line('M14 24C5 27 9 16 12 18L16 31M17 19L37 18',.98,'#64341f')
    }else{
      bristle(26,45,27,19,-.9,'#88633d7f',65)
    }
    ctx.restore()
    const pins=torn?[[5,22],[45,2],[33,96]]:[[3,11],[49,5],[2,104]]
    for(const [x,y] of pins)q.at({x,y},-.14,()=>{
      paint('M0 1L11 -8L13 -7L2 4Z','#cb9556',1.5)
    })
  })
}
function drawScriptMiniature(ctx,opts={}){scriptLeaf(ctx,opts,'painting')}
function drawScriptInitial(ctx,opts={}){scriptLeaf(ctx,opts,'initial')}
function drawScriptFolio(ctx,opts={}){scriptLeaf(ctx,opts,'text')}
function drawScriptRubric(ctx,opts={}){scriptLeaf(ctx,opts,'rubric')}
function drawScriptScrap(ctx,opts={}){scriptLeaf(ctx,opts,'torn')}

function drawScriptPot(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,grad,fill,line,rub,colors})=>{
    paint('M4 2Q10 5 20 2L24 10Q27 23 19 24Q12 27 4 24Q-5 14 4 2Z',grad(1,3,22,24,colors.glaze??'#442419','#301610'),2.6)
    line('M6 4Q10 8 18 4',2)
    fill('M3 10L7 7L6 16Z M5 19L8 22L3 20Z','#ffd2864a')
    rub(4,13,4,7,'#d18a433e',19)
  })
}
function drawScriptInk(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,grad,colors,line})=>{
    paint('M5 7L5 1H21L20 7Q29 12 24 23Q12 35 2 22Q-2 14 5 7Z',grad(9,4,19,25,colors.glaze??'#37242d','#25191b'),2.5,'#0c0708')
    paint('M4 2Q14 -1 21 2L17 8H6Z','#2a1e1c',2.3)
    line('M4 6Q12 16 21 7',2.4)
  })
}
function drawScriptPigment(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,line,colors})=>{
    paint('M1 2L21 0L23 11L0 13Z',colors.paint??'#b5712f',1.95)
    line('M0 0L9 2L20 1',1.2)
  })
}
function drawScriptCodex(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,line,colors,fill,dry,rub})=>{
    paint('M1 4L12 0H78L86 5L85 18L9 19L2 15Z',colors.cover??'#803721',3,'#0e0704')
    dry([[1,5],[8,7],[84,5],[85,17]],2.8,'#100705')
    fill('M8 9L14 10L14 17L10 17 M32 6L40 6L39 17L34 16 M65 7L69 15L78 11L77 8Z','#391712')
    line('M7 7L5 15 M15 8L16 17 M30 7L33 17 M55 8L57 17 M77 6L78 16',2.5,'#140703')
    line('M11 2L23 4 M58 3L69 3',1.7,'#a45639')
    rub(49,13,26,7,'#23140d51',42)
  })
}
function drawScriptStool(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,line,fill,dry,grad,colors})=>{
    const wood=colors.wood??'#371c13'
    paint('M7 9L77 10L78 93H70Q72 51 43 51Q14 51 16 93H7Z',grad(45,2,39,89,wood,'#22140e','#371f13'),3)
    line('M17 10V36H23V11 M63 8L62 35H71V10',2.3)
    paint('M39 23C37 12 54 16 49 23C60 22 59 37 48 32Q47 44 39 37L39 33C26 39 29 20 39 23Z','#82694c',2.6,'#110905')
    paint('M0 1L87 0L85 12L0 11Z',wood,2.2)
    dry([[0,2],[85,2]],2.6)
    fill('M4 4H39L82 8H41Z','#a580572a')
  })
}
function drawScriptPad(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,line,colors})=>{
    paint('M3 15L0 5Q3 -3 44 2C78 3 78 -8 93 12L100 19L92 21L85 14L85 16Z',colors.cloth??'#74603d',2.2)
    line('M1 8L64 9L83 7 M4 11L80 12 M86 8L96 19M82 12L89 19',1.5)
  })
}
function drawScriptBench(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,grad,fill,dry,bristle,colors})=>{
    paint('M2 127L0 2L273 0L276 128Z',grad(0,3,58,102,colors.wood??'#2b1c14','#1c130f','#271812'),4.1,'#0d0604')
    dry([[2,43],[273,41]],5.1,'#0c0804')
    bristle(134,20,154,31,.01,'#1109085e',101)
    fill('M7 55L65 80L174 50Z','#07040530')
  })
}
;
// assets/scriptorium-figures.js
// Local gestures are composed around the neck, elbow and wrist.
// The folio stays fixed while a nib sweeps over a short span of the vellum.
function scriptTurn(q,pivot,angle,draw){
  q.at(pivot,angle,()=>{
    q.ctx.translate(-pivot.x,-pivot.y)
    draw()
  })
}
function scriptEyes(q,x,y,angle,aperture,size=1) {
  const {at,paint,fill,line,ink}=q
  at({x,y},angle,()=>{
    if(aperture>.05)at({x:0,y:0},0,()=>{
      paint('M-5 0Q-2 -2 4 -1Q1 1 -2 2Z','#eed4a1',.87)
      fill('M-4 -.4L-1 -1.1Q1 .8 -2 1.6Z',ink)
    },1,aperture)
    line('M-6 0Q-3 -1 4 -1',1.4)
    fill('M-5 1Q0 4 4 2L-2 4Z',ink)
  },size,size)
}
function scriptBlink(wave,seed){
  return 1-Draft.ease((wave(3,seed)+.19*wave(1,.4)-.973)*8)
}
function scriptFray(q,robe,points) {
  const {within,between,plus,stroke,rub,bristle}=q
  within(robe,()=>{
    for(const [x,y,width,angle] of points)q.at({x,y},angle,()=>{
      rub(0,2,width*.52,7,'#e5bf8879',width*1.1,2.1)
      bristle(0,0,width*.67,5,0,'#eac5966e',width*.42)
      for(let i=0;i<width*.32;i++){
        const u=plus(width*.5),v=plus(4),s=between(1,6)
        stroke(u,v,s,between(.65,3.5),'#edcea296',plus(2))
        if(i%2===0)stroke(u+2,v+3,s,between(.85,3.4),'#f1c68b87',plus(5))
      }
    })
  })
}
function scriptWritingHand(q,palm,twist,sleeve,shade='#e4af78'){
  const {at,paint,line,fill,grad}=q
  at(palm,twist,()=>{
    paint('M-9 -5Q-11 -9 -7 -10L-2 -9L2 -9L5 -2L9 4L1 11L-7 9L-11 5Q-13 2 -10 0Z',shade,1.8)
    paint('M-20 -7L-17 -9L14 -10L20 -8L14 -5L-17 -4Z',grad(-19,-8,15,-10,'#bba27a','#67533e','#3b422f'),1.5)
    paint('M-1 2Q2 -3 -2 -5L-4 -10Q-2 -14 0 -10L3 -8L6 -7L6 3L8 10L-.5 16L-11 6Q-5 4 -1 2Z',shade,1.55)
    paint('M-11 6L-13 1Q-12 -2 -10 -1Q-9 -5 -7 -3Q-5 -5 -4 -4L-2 -1L-3 -3Q-1 -5 0 -1L-1 3L-7 6Z',shade,1.35)
    line('M-10 -1L-8 5 M-7 -3L-5 4 M-4 -4L-3 3 M-1 2L0 7 M-4 -9L-8 -10',1.1)
    fill('M0 6L1 9L6 2L5 -3Z','#b44d262f')
    paint('M-2 15L8 8L16 13L7 25Z',sleeve,1.8)
  })
}
function scriptBoot(q,x,y,angle) {
  q.at({x,y},angle,()=>{
    const {paint,line,fill,grad}=q
    paint('M-4 1Q-9 -16 -18 -7L-19 -3L-30 1Q-44 -2 -44 6Q-41 11 -30 9L5 9L3 -1Z',grad(-23,-5,-8,12,'#785638','#a7895f','#6d5238'),2.25)
    line('M-19 -3Q-8 1 -7 8 M-28 0L-33 3',1.2,'#472f1f')
    fill('M-35 8L-43 6L-39 4L-30 8Z','#e3c799')
  })
}
function scriptArtistHead(q){
  const {paint,line,grad,fill,glow,wave,colors}=q
  const gold='#a95c27'
  paint('M26 17Q32 9 39 8L47 3Q69 3 73 13Q74 21 85 23Q90 24 92 32Q103 33 100 42L91 48C88 61 74 70 67 64Q79 54 65 49L32 51Q19 49 23 36Q15 25 26 17Z',grad(22,17,100,43,'#dc8838',gold,'#d59348'),2.35)
  paint('M41 52L55 66L78 57L66 45L64 35L47 43Z','#eb9d63',2)
  paint('M25 24L32 16Q46 12 58 16Q61 19 60 25Q68 20 70 30Q70 37 64 36Q64 46 52 61L44 63L41 57L37 55L34 51L31 49L29 40L24 32Z',grad(28,26,63,43,'#f9cb8a',colors.skin??'#f6bd82','#e29764'),1.95)
  q.within('M29 19H65V42L47 60L31 48Z',()=>glow(50,39,18,11,'#d9542b',.42))
  fill('M31 29L27 33L26 31L30 26L35 28L33 32Z M37 25Q49 15 52 25Q49 22 39 28Z')
  const open=scriptBlink(wave,1.1)
  scriptEyes(q,45,30,-.09,open,1.02)
  scriptEyes(q,31,32,.29,open,.67)
  line('M34 29L33 35L34 41L39 43L41 42 M36 35L37 39 M51 37L57 31 M61 27L64 31L67 30M65 35Q74 40 77 48',1.17)
  fill('M37 48L43 46L50 45L48 49L47 47L40 50L38 49Z M39 52L43 54L47 51Z M47 62L58 51L65 40L59 54L51 61Z')
  paint('M27 17Q47 1 62 19L69 25Q72 25 73 34Q75 39 83 39C90 44 83 56 78 61Q71 66 65 64C75 59 79 51 72 46L64 38C73 29 64 25 60 28L55 27Q52 15 42 17Q32 20 27 17Z',gold,1.65)
  line('M35 10Q43 14 51 11C63 9 58 27 72 23 M42 7Q62 5 65 14Q68 27 82 27Q85 37 97 37 M25 16Q25 22 35 19Q20 26 30 35 M56 6Q65 7 71 20Q73 25 80 22 M72 45Q87 49 78 57 M75 35Q76 30 84 33Q91 36 88 45 M71 65Q78 60 83 61',1.53)
  line('M31 15Q46 11 54 14M70 19Q73 24 79 24M84 30L85 33M79 42L82 44',1.6,'#ffd47998')
}
function drawScriptArtist(ctx,opts={}){
  atScriptorium(ctx,{...opts,colors:{ink:"#0f0905",...opts.colors}},q=>{
    ctx.translate(0,-310)
    const {paint,fill,line,grad,bristle,stroke,wave,colors}=q
    const point=Draft.point
    const cloak=colors.cloak??'#936846',tunic=colors.tunic??'#b06545'
    const neck=point(63,62),shoulder=point(90,80),elbow=point(89,128)
    const pen=point(33+2.4*wave(8),81+3.2*wave(5)+1.1*wave(13))
    const elbowLeft=point(58+1.2*wave(8),113+wave(5))
    const lift=.6*wave(3)+wave(1)
    paint('M41 185L77 190L48 204L51 229L40 279L24 280L24 250L20 211Z',grad(21,208,45,265,'#21332b','#56543d','#30352b'),2.4)
    paint('M80 186L110 194L82 226Q98 246 79 295L68 296L63 226Z',grad(79,194,91,286,'#213b31','#59614f','#908266','#455040'),2.2)
    fill('M28 216L48 203L49 221L45 216Z M71 219L109 199L74 230Z','#12271d82')
    for(let i=0;i<7;i++){
      stroke(23,223+i*5,9+i%4,3,'#13160ec5',-.8)
      stroke(67,237+i*5,9+i%6,3,'#262d20cf',-2)
    }
    scriptBoot(q,40,279,.06)
    scriptBoot(q,80,296,-.16+.055*wave(3))
    paint('M39 139L130 123Q142 127 143 174L147 199L118 202L83 196L67 199L63 204L28 192L37 176L20 148Z',grad(43,142,71,206,'#6d2919',tunic,'#d08b67','#bc6c50'),2.4)
    fill('M70 196L82 174L135 152L128 163L94 175Z M106 186L137 185L122 199Z','#f5c39762')
    line('M65 203L75 178M133 143Q139 169 138 194',2.2)
    bristle(121,194,31,6,.08,'#f3bb8754',26)
    q.glow(110,168,26,24,'#ffcc93',.44)
    bristle(118,178,24,10,-.14,'#a5543224',62)
    paint('M43 70L62 57L96 52Q123 55 137 127L137 137L112 145L63 150L54 119L40 92Z',grad(54,59,137,114,cloak,'#a77551','#b78762'),2.75)
    fill('M90 64L107 111L116 141L87 130Z M43 72L54 79L63 121L52 92Z','#5638229e')
    bristle(106,84,32,21,1.3,'#7248273a',77)
    line('M57 70L66 119L71 126M61 71L73 113 M101 104L118 145 M132 123L128 136',1.83)
    paint('M52 74L65 75L67 79L53 78Z','#993821',1.15)
    paint('M105 141L135 135L139 140L94 158Z','#923720',1.97)
    paint('M49 54Q60 64 77 49L80 61Q65 73 51 63Z','#d5b17e',2.1)
    // Leather portfolio with clasps and a heavy stitched rim
    paint('M3 166L61 122L116 148L70 195Z',grad(52,133,80,175,'#24150c','#4b2918','#2f1c12'),3.45)
    line('M17 165L65 133L103 148L67 184L35 169 M43 147L89 167 M24 171L37 160',2.6)
    paint('M83 172L95 161L102 164L91 176Z','#ad8052',2.25)
    line('M88 172L96 164M36 145L63 130',1.8,'#c39460ac')
    scriptTurn(q,elbowLeft,-.03*wave(7),()=>{
      paint('M58 87L46 97L39 107L52 121L63 115L68 108Z',cloak,2.5)
      line('M43 110L57 98M46 113L57 101',1.5)
    })
    scriptWritingHand(q,pen,-.25+.082*wave(5),'#d9b478','#ffb477')
    scriptTurn(q,shoulder,.018*wave(3),()=>{
      paint('M84 61L108 75L100 114Q99 142 68 151L38 152L34 139L69 121L73 114L70 83',grad(77,101,85,141,'#aa805d',cloak,'#7a553d'),2.2)
      fill('M71 118L81 110L76 129L69 139L83 136L65 149L55 146L56 134Z M90 121L99 128L91 129L84 124Z','#4e3327a6')
      line('M60 126Q57 138 65 142 M70 120L78 117 M95 116L100 109 M59 129L54 139L57 148',1.6)
      bristle(72,133,17,14,-.65,'#44291c8a',61)
      paint('M33 136L51 132L54 149L38 151L32 146Z','#b59467',2)
    })
    scriptTurn(q,point(38,148),.03*lift,()=>{
      paint('M39 148L31 148L26 145L20 138L11 138L11 134L9 131L10 126L9 121L20 116L25 119L27 117L34 125L36 131Z','#f4ae71',1.9)
      line('M10 125L20 122L29 126 M10 131L20 128L29 132 M11 136L20 134L27 137M25 119L31 124',1.61)
    })
    scriptTurn(q,neck,.035*wave(3)+.045*wave(1),()=>scriptArtistHead(q))
    if(opts.bones)Draft.bones(ctx,[[point(50,28),neck,shoulder,elbow,point(31,141)],[neck,elbowLeft,pen],[neck,point(98,158),point(74,231),point(78,295)]])
  })
}

function scriptBrotherHead(q){
  const {paint,line,fill,grad,wave,glow,colors}=q
  paint('M52 50L57 70L70 89L98 64L84 35Z',grad(73,53,89,79,'#bc6134','#e9ac75'),2)
  paint('M44 18Q56 6 81 15L92 41L84 47L78 57L66 69L56 66L46 54L42 45L43 34L40 27Z',grad(46,12,80,44,'#f7d28b',colors.skin??'#ebb075','#dd9561'),2.1)
  glow(66,43,15,11,'#c15a34',.37)
  const open=scriptBlink(wave,-1.4)
  scriptEyes(q,48,35,.08,open,.87)
  scriptEyes(q,65,33,-.17,open,1.29)
  fill('M42 30L48 25L53 31L49 29L44 32Z M56 31Q66 20 76 27Q67 24 58 33Z M56 52L62 50L65 51L69 52L67 55L63 53L60 54L56 55L51 54Z M56 57L64 56L60 60Z')
  line('M53 29L51 47L53 49L59 47L61 45L64 46M57 34Q64 41 70 40 M55 27Q68 17 76 24 M45 42L48 43 M58 44L64 44L70 46 M73 21L78 28',1.14)
  paint('M40 28C35 18 43 11 50 9Q63 4 75 11Q99 16 95 36L91 46L85 52L84 40Q79 23 64 17L59 12Q57 24 46 26L42 34Z',grad(42,10,91,39,'#f1cb83','#d7ad67','#ab753c'),2)
  line('M42 12Q41 19 46 22M52 8Q45 13 48 24 M59 9L50 22M67 9Q73 18 79 20 M75 12L84 29Q83 20 79 15M84 19Q90 25 89 33 M91 24L91 34M40 23L44 26',1.5)
  paint('M80 33Q81 25 85 30Q91 34 84 43L82 44',colors.skin??'#df9962',1.6)
  line('M84 33L85 38L83 39M88 42L93 36 M90 45L93 41',1.3)
}
function drawScriptBrother(ctx,opts={}){
  atScriptorium(ctx,{...opts,colors:{ink:"#0f0806",...opts.colors}},q=>{
    ctx.translate(0,-295)
    const {paint,line,fill,grad,bristle,colors,wave}=q
    const habit=colors.habit??'#756052'
    const point=Draft.point
    const neck=point(73,67),shoulder=point(107,89),elbow=point(114,145)
    const wrist=point(20+3.6*wave(6)+.8*wave(19),102+1.3*wave(11)+1.5*wave(3))
    paint('M38 166Q13 219 15 295L100 295L106 215L126 207Q151 183 143 151Z',grad(70,155,85,284,'#362823','#533e34',habit,'#695342','#8c7966'),2.25)
    fill('M28 217L37 189L58 213L86 203L109 187L124 185L87 217L81 275L72 282L65 230Z M17 288L28 198L36 267Z','#d0b69a19')
    line('M33 183Q30 225 46 271M88 293L92 217Q99 208 111 207Q137 195 141 167 M88 213L114 197L129 185',1.25)
    bristle(70,262,52,14,.08,'#b6997938')
    q.glow(53,248,33,42,'#ba9d76',.39)
    bristle(58,235,36,44,-1.3,'#59402a32',118)
    paint('M64 54L102 48C127 49 140 82 143 162Q111 174 54 162L54 86L51 74Z',grad(48,101,132,151,'#594739',habit,'#433532'),2.6)
    fill('M78 71L118 111L114 132L104 145L88 139L80 159L61 150L56 106Z','#231b1775')
    paint('M56 151Q102 166 144 156L144 163Q95 173 56 158Z','#b89868',2)
    line('M106 161L113 166 M116 161L123 166 M127 159L132 165 M135 158L141 164',1.3)
    const hold=point(17,150)
    scriptWritingHand(q,wrist,-.4+.052*wave(6),'#ceaf7d')
    q.link(point(67,136),point(wrist.x+9,wrist.y+13),53,()=>{
      paint('M-14 5L-13 20L-8 36L-17 40L-10 56L36 51L38 35L25 -1Z',grad(-7,46,35,38,'#796150','#493933','#88705c'),2.3)
      line('M-8 36Q24 46 34 32 M29 21L36 32',1.4)
    })
    paint('M14 141L10 150L11 154Q8 159 12 160L17 162L25 157L35 162L39 145L24 140L20 136Z','#edb27b',2)
    line('M12 146L9 152L12 156 M14 143L12 154L16 158 M15 160L20 160',1.3)
    scriptTurn(q,shoulder,.013*wave(3),()=>{
      paint('M89 120Q93 128 80 148L35 143L28 157L36 188C38 204 60 193 84 174Q124 144 117 91Z',grad(111,127,69,197,'#45332c','#695144',habit,'#695445'),2.5)
      fill('M37 151L80 148L95 161L86 158L67 172L60 171L49 184Z M82 173L108 133L94 166Z','#3324244f')
      line('M67 185Q84 169 94 146 M80 147L92 152 M97 143L106 125',1.3)
      bristle(64,167,36,11,-.54,'#d6b39422')
      paint('M50 75L59 58L78 73L99 47C128 52 131 66 138 108C117 115 83 123 53 115Q54 87 50 75Z',grad(60,52,126,119,'#52443a','#6e5648','#9e8974',habit),2.35)
      fill('M56 82L74 99L96 72L116 63L99 71L76 98L61 116L60 96Z M110 78L111 114L120 108L115 104Z','#413328')
      line('M53 75L63 82L75 96L96 70Q109 55 126 69 M60 62L72 88L101 55 M64 92L69 115M110 80L107 113M111 102L111 115',2.1)
      bristle(112,85,31,13,-.66,'#e1c29030')
    })
    scriptTurn(q,neck,.063*wave(2)+.021*wave(4),()=>scriptBrotherHead(q))
    if(opts.bones)Draft.bones(ctx,[[point(66,34),neck,shoulder,elbow,hold],[neck,point(60,138),wrist]])
  })
}

function scriptSlipper(q,ankle,angle,reversed=false){
  q.at(ankle,angle,()=>{
    const {paint,line,grad,fill}=q
    paint('M-5 -21L5 -22L2 4L-5 4Z','#9f633d',1.75)
    paint('M-8 -2L0 -8L8 -9Q7 12 39 18Q37 21 27 20L8 16L-9 10Z',grad(0,-8,0,19,'#38120a','#632815','#3c1c0d'),1.85)
    line('M-5 0Q0 -5 7 -3',1.2)
    fill('M17 13L35 19L25 18Z','#be6d3a76')
  },reversed?-1:1,1)
}
function scriptPieroHead(q,speech){
  const {paint,fill,line,spot,grad,wave,glow,colors,at}=q
  const grey='#baa080',sienna='#9b361d'
  // Ringlets and a long forked beard, lit from the left by a low candle.
  paint('M74 5Q80 -1 89 7L105 5Q114 5 112 16L84 53Q67 56 61 43Q55 13 74 5Z',grad(63,1,83,55,'#e9c394','#9f8167','#c8a886'),2.25)
  paint('M85 33L100 49L97 71L89 76L83 52L74 40Z','#d88356',1.9)
  paint('M74 28Q68 3 90 6L100 10Q110 9 111 25Q116 29 112 35L102 50Q92 58 81 45L76 38Z',grad(70,6,109,43,colors.skin??'#d99360','#f1af7d','#d57e55'),1.75)
  glow(89,29,9,12,'#b01e0d',.77)
  glow(109,19,7,11,'#be2d17',.61)
  glow(107,31,6,7,'#bc260f',.86)
  const open=scriptBlink(wave,2)
  scriptEyes(q,91,27,-.6,open,.99)
  scriptEyes(q,106,20,-.58,open,.76)
  line('M84 26Q86 18 93 18L95 21M100 17Q103 12 108 14M96 20L107 29Q108 34 100 33L98 35L95 33 M85 33Q89 35 94 31 M102 24L107 23',1.25,'#802515')
  fill('M80 22Q79 11 84 11L83 19 M84 28L86 24L94 19L94 21L87 26Z M99 16L101 13L107 12L103 14Z M75 37L86 48L79 44Z','#5c2818')
  line('M96 36Q99 38 99 44 M87 36L91 39L91 43 M92 45L97 49',1.08,sienna)
  paint('M91 7C82 4 85 18 90 14Q94 12 90 8Q95 4 98 10Q106 13 106 5Q103 12 99 9C98 0 88 1 87 6Z',grey,1.5)
  paint('M75 18Q69 21 70 29Q61 27 67 36C63 40 67 48 73 44Q81 49 82 41C87 40 84 34 81 34Q78 26 82 19Q75 20 75 28Q71 25 75 18Z',grey,1.7)
  line('M66 34Q71 36 74 33Q68 44 77 44 M80 23Q72 27 79 34Q74 41 83 41 M77 34L77 40 M106 10L110 13',1.32)
  at({x:103,y:38+speech},-.31,()=>{
    paint('M-6 4C-10 1 1 -4 4 -3Q9 -6 13 -3Q21 -1 24 6C30 7 30 10 35 9C39 14 32 19 23 18L16 14C17 23 13 32 9 31C3 30 7 23 3 20Q-3 17 -6 12C-12 12 -11 6 -6 4Z',grad(-4,-2,22,20,'#af8862','#d9b588',grey,'#85674a'),1.85)
    line('M-6 4Q-8 9 -4 11Q-4 16 2 16 M3 11Q7 17 6 21 M7 10Q12 15 11 21Q6 24 10 29 M10 8Q14 10 13 13Q19 20 11 25 M9 1Q13 0 16 6L20 9Q20 14 26 17 M14 -1Q17 3 23 4 M22 9Q22 12 27 13 M29 10Q26 16 33 15 M8 6L11 9 M-2 9L-3 12M1 14L2 11 M0 3Q-1 1 4 0',1.26)
    line('M-4 5L-3 8 M7 14L8 18 M13 4L16 7 M23 7L26 10 M7 23L10 22',1,'#f6d9ac')
    spot(2,4,4.4,.87+speech*1.2,'#682513',-.09)
    line('M-1 8Q3 9 6 7',1.22,sienna)
  })
}
function drawScriptPiero(ctx,opts={}){
  atScriptorium(ctx,{...opts,colors:{ink:"#100904",...opts.colors}},q=>{
    ctx.translate(0,-260)
    const {paint,grad,fill,line,at,within,glow,bristle,colors,wave}=q
    const point=Draft.point
    const habit=colors.habit??'#786048',pale='#c49e72'
    const speech=Math.max(0,.5+.6*wave(2))*(.5+.5*wave(16)+.24*wave(19))
    const tilt=wave(2)+.15*wave(6)
    const neck=point(81,54),elbow=point(38,146),shoulder=point(45,75)
    const wrist=point(56+tilt*3,104-tilt*5)
    scriptSlipper(q,point(109,243),-.1+.037*wave(2))
    scriptSlipper(q,point(65,243),.095+.043*wave(3))
    const lap='M13 125L71 121Q78 136 108 151C136 165 135 184 130 224L49 225Q37 211 42 186Q4 178 6 144Z'
    paint(lap,grad(64,127,86,222,'#392e24','#7d684e','#584836','#2e291e','#786450'),2.65)
    fill('M12 129Q29 151 55 164Q81 168 67 196L49 218C97 218 109 180 105 165L93 148L91 154L54 139Z','#33261995')
    const fold='M11 131L42 125L80 138L104 156Q122 167 108 189Q89 222 60 224Q42 225 45 188Q26 182 12 167C6 151 7 139 11 131Z'
    paint(fold,grad(13,173,109,192,'#534432',habit,'#91765a','#554334','#806a51'),2.1)
    within(lap,()=>{
      glow(86,146,44,24,'#d8b689',.43)
      fill('M20 144Q31 156 61 164Q91 169 77 194L54 220Q68 192 63 181L45 171Z','#e0c4a026')
      bristle(87,155,45,14,.52,'#3e271f86',77)
      bristle(54,199,34,17,-1.27,'#f0d2a342',81)
      line('M38 180Q26 177 15 165 M51 218Q114 217 132 212 M105 221Q133 183 126 164 M54 156L74 163',1.58,'#2b2119')
    })
    scriptFray(q,lap,[[84,145,53,.56],[64,201,42,-1.23],[100,191,20,-1.24],[107,218,24,-.94],[125,174,30,1.19],[15,151,24,1.4],[64,215,15,.2]])
    const body='M-1 108L6 79L36 41L68 29L103 58L106 97L91 103L85 131L48 147L8 131L11 112Z'
    paint(body,grad(10,60,84,124,'#a38860','#493a2e','#30271e','#5d4c38','#392e22'),2.75)
    line('M9 107L25 111L18 83 M20 105L21 131L14 126 M84 101L74 133 M6 83L23 62L13 80L16 90',2)
    fill('M10 109L19 88L25 90L29 82L30 111Z M44 124L69 137L86 108L48 107Z','#120d0a6b')
    scriptFray(q,body,[[17,84,31,-.05],[23,120,32,1.21],[31,57,23,-.7],[7,105,17,-.3]])
    const collar='M6 84Q19 53 35 29L55 9Q68 1 80 13L79 48L88 52L95 77L99 46L108 60L107 96Q62 113 22 95L7 91Z'
    paint(collar,grad(23,61,98,90,'#a99270','#74604b','#594839','#463829'),2.4)
    line('M27 78Q52 61 81 52 M23 89Q49 99 104 91',1.57,'#ccb08b')
    fill('M25 69L62 58L91 45L86 65L92 80L99 63L94 39L63 39L37 60Z','#231a14')
    const hood='M67 9C43 7 27 31 25 57C21 89 56 56 76 57L88 47Q62 33 67 9Z'
    paint(hood,grad(27,31,55,78,'#b89e76',habit,'#30251d'),2.05)
    line('M58 15C45 29 57 47 58 54 M63 11Q52 33 68 53',1.1,pale)
    scriptFray(q,hood,[[32,40,31,-.93],[63,48,27,1.16]])
    scriptTurn(q,neck,.062*tilt+.022*wave(3),()=>scriptPieroHead(q,speech))
    const angle=-.09*wave(2)+.14*wave(1)
    scriptTurn(q,point(78,119),angle,()=>{
      paint('M86 105L98 116L94 122L103 120Q106 112 110 111L116 109L121 113L121 118L122 123L119 124Q116 122 117 120L110 124L98 130L90 127L85 122Z','#dc9965',2.05)
      line('M98 121Q101 118 104 113 M106 113L113 113L121 115M103 118L112 116L119 118L120 122 M108 121L116 119M85 121L91 118L95 115',1.27)
      paint('M87 105L94 115L87 122L83 119Z','#b59971',1.5)
    })
    scriptTurn(q,elbow,-tilt*.06,()=>{
      const sleeve='M27 104L50 110Q58 115 66 133Q70 149 46 158C26 161 18 140 27 104Z'
      paint(sleeve,grad(24,121,62,145,'#443a2b','#8d7355','#463929',habit),2.5)
      line('M62 141Q59 126 48 110M35 152Q40 159 49 151M47 117Q28 122 30 141',1.37,'#c5ab7b')
      scriptFray(q,sleeve,[[37,148,13,.65],[54,126,23,1.3]])
      at({x:0,y:-1.2*tilt},.016*wave(4),()=>{
        paint('M31 94L60 86L72 84L69 87L33 98Z','#31392b',1.9)
        paint('M52 108L54 99L49 89L50 85L53 83Q54 77 57 81L57 72Q57 68 60 71L62 82L64 91L60 98L61 106L58 121Z','#eda871',1.88)
        line('M54 83L57 90M58 79L59 85M53 89L55 93M61 81L59 76',1.21)
      })
    })
    if(opts.bones)Draft.bones(ctx,[[point(97,26),neck,shoulder,elbow,wrist],[neck,point(82,107),point(110,117)],[neck,point(39,146),point(97,174),point(109,243)]])
  })
}

function scriptElderHead(q) {
  const {paint,fill,line,at,grad,glow,wave,colors}=q
  const grey=colors.beard??'#cdb48f'
  paint('M13 25Q20 -1 61 10L82 28L67 66Q61 80 39 63L20 46Z',grad(14,28,56,28,'#d9a373','#c88464','#cd9b6c'),2.25)
  fill('M18 34L34 26L32 42M42 14Q56 27 57 43L68 48L68 27Z','#8b41296e')
  glow(37,35,15,13,'#c63618',.65)
  glow(21,43,11,11,'#a33821',.53)
  const shut=scriptBlink(wave,3.1)
  at({x:35,y:34},-.55,()=>{
    if(shut>.32)paint('M-5 0Q-1 -3 5 0L-3 2Z','#f0d5a0',.95)
    line('M-6 1Q-4 -2 5 0 M-6 0Q0 6 4 2',1.15)
    line('M-6 -2Q-4 -8 3 -6',1.3,'#753520')
  })
  line('M16 38Q17 34 22 36Q18 39 22 42 M17 34Q22 30 24 33 M28 42L23 47Q22 53 28 52Q34 51 35 47 M30 19Q24 21 28 39 M37 40Q42 40 43 36',1.45,'#832813')
  paint('M40 14L66 18L69 34L62 55L49 49L49 37L43 30Z',grey,1.95)
  line('M46 15Q52 23 60 24Q53 28 61 32Q68 37 60 42L60 52 M63 22Q63 26 59 27L63 30Q69 33 65 40 M56 22Q49 22 57 30L59 37 M46 20L52 33Q58 34 56 39',1.2)
  paint('M35 43C39 41 42 32 46 35Q50 39 50 44Q61 48 59 60Q65 65 61 76Q61 82 54 86L48 94L42 101L38 96Q36 89 39 80Q33 72 36 65L30 61Q29 56 28 51Q27 46 35 43Z',grad(32,46,63,72,'#b09877',grey,'#937a5f',grey),1.85)
  line('M37 44Q40 42 46 46 M42 40Q49 40 54 52Q59 54 56 60L58 66C61 76 51 78 51 86Q44 89 43 97 M45 49Q52 56 50 60Q49 64 53 67C57 75 46 83 46 88 M31 52Q32 60 37 60Q45 66 43 71Q46 76 41 81L41 85 M35 54L41 59 M43 54L47 60L47 66Q53 70 46 80Q39 83 44 89 M39 84L42 91L39 95 M40 35Q49 36 51 41M49 31L52 40',1.18,'#342014')
  line('M36 58L42 63L44 71 M48 46L53 53L53 61Q59 70 56 73 M43 85L47 83 M58 76L55 81',1.05,'#fbda9f')
  fill('M34 47L37 45L40 47L37 49L33 51Z M33 53L37 52L35 55Z','#842616')
}
function drawScriptElder(ctx,opts={}){
  atScriptorium(ctx,{...opts,colors:{ink:"#0f0805",...opts.colors}},q=>{
    ctx.translate(0,-230)
    const {paint,line,fill,grad,glow,wave,bristle,colors}=q
    const habit=colors.habit??'#61513f',light='#b8a07f'
    const point=Draft.point
    const neck=point(72,44),elbow=point(92,110),shoulder=point(97,54)
    const pen=point(16+1.65*wave(8)+2.2*wave(3),58+2.6*wave(4)+1.4*wave(10))
    scriptSlipper(q,point(53,206),-.13,true)
    scriptSlipper(q,point(117,206),-.19+.024*wave(3),true)
    const robe='M61 80L107 70Q144 89 147 111Q154 119 148 130Q141 149 125 158L131 180L116 184Q108 196 113 198Q80 202 31 190Q37 161 51 137Z'
    paint(robe,grad(49,117,128,162,'#504435','#29251d',habit,'#483e30','#786349'),2.3)
    fill('M116 147Q100 156 94 177Q88 195 108 194L116 190L126 161Z','#281e16')
    paint('M122 154L128 173L110 182L104 193Q87 193 96 178Q107 160 122 154Z',grad(94,179,119,188,habit,'#837052'),1.8)
    line('M66 112Q60 126 55 142L76 129 M84 177Q90 156 117 146L137 127 M113 193Q87 199 91 185Q96 164 124 153 M109 181L114 189',1.4)
    line('M33 188Q66 197 99 197 M95 192Q99 196 110 192 M124 155L130 161',1.4,light)
    fill('M38 177Q67 193 88 187L88 194L45 190Z M44 164Q67 158 88 167L88 170L42 169Z M67 145L86 139L74 179L57 174Z','#261f1a55')
    bristle(61,164,51,26,-1.27,'#c1a7793a',155)
    scriptFray(q,robe,[[135,145,42,-.69],[123,167,19,.47],[95,149,18,-.55],[43,168,11,.51]])
    const back='M48 75Q65 38 95 39C101 56 133 58 145 87C162 107 126 119 98 120L85 113L63 141L53 146L49 102Z'
    paint(back,grad(50,116,138,74,'#61523d','#302a23','#4a3e30',habit,'#3f3529'),2.15)
    line('M62 140L55 112 M111 94Q114 83 107 68 M115 86Q125 100 140 101 M113 75L111 100',1.45,'#291d16')
    fill('M116 57Q128 75 133 87L145 99L134 94L119 78Z M106 60L115 96L112 107L99 104L106 98Z','#20180d6b')
    line('M98 113Q123 125 147 107',3.1,'#221914')
    line('M100 115Q126 127 147 109',2.9,'#cfb48a')
    bristle(117,83,33,21,1.14,'#20150f44',61)
    scriptFray(q,back,[[115,114,27,.37]])
    q.link(point(45,110),point(pen.x+3,pen.y+10),45,()=>{
      paint('M-20 -1L-21 41L0 48L17 40L19 24L14 3Z',grad(-20,5,14,27,'#30291f','#514533','#786748'),1.9)
      line('M-9 42L-9 29L-6 21 M11 39L7 21L9 1M13 12L17 32',1.32)
    })
    scriptWritingHand(q,pen,.21+.061*wave(4),'#c39c67','#cf9468')
    const cowl='M13 27Q17 -1 67 5C95 6 110 42 103 58Q92 46 85 49L61 65L62 49L68 29C54 10 31 6 13 27Z'
    paint(cowl,grad(41,6,61,58,'#5f513d','#b59a72','#6e5f49','#30281d'),2.5)
    scriptTurn(q,neck,.052*wave(2)+.025*wave(3),()=>scriptElderHead(q))
    const edge='M14 25Q20 2 55 5Q86 2 93 22L85 33L89 42L76 49L66 66L58 61L69 35Q65 22 43 15Q26 11 14 25Z'
    paint(edge,grad(62,5,48,39,'#b29b7d','#574432','#3e3527'),1.94)
    line('M20 19Q38 5 68 24L77 31Q79 40 70 48L66 58',1.5,light)
    line('M45 10Q61 13 73 21 M59 8L73 14M64 8L72 10 M86 39Q93 34 99 41',1.85)
    scriptFray(q,edge,[[71,10,15,.42]])
    scriptTurn(q,shoulder,.022*wave(3),()=>{
      paint('M31 104Q27 102 17 105L11 109L5 113Q3 117 8 117L17 114L9 120Q8 123 13 121L22 116L15 124Q15 127 20 124L31 117Q36 119 46 119L55 113L47 104Z','#d49b6f',1.55)
      line('M17 114L24 109L29 110M20 117L25 113L30 112M22 104L28 106M11 114L8 117M14 119L12 121',1.01)
      paint('M44 103L58 98L68 114L45 119Q50 110 44 103Z','#b59460',1.6)
      const sleeve='M66 75Q83 30 103 46Q119 61 100 94L93 103Q90 128 67 119L47 103Z'
      paint(sleeve,grad(77,44,90,119,'#9e8764','#78654f','#504333','#746249','#302820'),2.25)
      q.within(sleeve,()=>{
        glow(101,65,23,35,'#a68d6d',.72)
        fill('M52 98L72 93Q89 96 93 109Q83 103 68 106L59 103Z M87 101L105 68L100 93L95 104Z','#251b1375')
        bristle(89,65,35,18,-1.1,'#b8a57a63',63)
      })
      line('M58 92Q67 84 75 96M67 87Q75 84 81 94 M88 109L98 96',1.7)
    })
    if(opts.bones)Draft.bones(ctx,[[point(32,37),neck,shoulder,elbow,point(28,112)],[neck,point(38,102),pen]])
  })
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
const scene={"version":1,"name":"烛光抄写室","size":[1920,1080],"style":{"paper":0.58},"objects":[{"id":"room","type":"scriptWall","x":0,"y":0},{"id":"vault-0","type":"scriptArch","x":-162,"y":108,"seed":1203},{"id":"vault-1","type":"scriptArch","x":665,"y":108,"seed":1204},{"id":"vault-2","type":"scriptArch","x":1492,"y":108,"seed":1205},{"id":"pillar-0","type":"scriptPillar","x":525,"y":242,"seed":1543},{"id":"oculus-0","type":"scriptOculus","x":1421,"y":-65},{"id":"pillar-1","type":"scriptPillar","x":1350,"y":242,"seed":1544},{"id":"oculus-1","type":"scriptOculus","x":1886,"y":-61},{"id":"west-door","type":"scriptDoor","x":20,"y":297},{"id":"floor","type":"scriptFloor","x":0,"y":778},{"id":"reflected-sun","type":"scriptSunbeam","x":1727,"y":1080},{"id":"centre-glow","type":"scriptGlow","x":778,"y":585},{"id":"east-glow","type":"scriptGlow","x":1242,"y":564,"scale":0.84},{"id":"west-glow","type":"scriptGlow","x":226,"y":851,"scale":0.48},{"id":"empty-niche","type":"scriptNiche","x":1081,"y":423},{"id":"niche-shelf","type":"scriptShelf","x":1092,"y":502},{"id":"book-niche","type":"scriptNiche","x":1621,"y":423,"colors":{"trim":"#492a20"}},{"id":"green-book","type":"scriptBook","x":1643,"y":575},{"id":"paper-store","type":"scriptCupboard","x":396,"y":607},{"id":"clay-jar","type":"scriptJar","x":560,"y":741},{"id":"centre-lamp","type":"scriptLamp","x":785,"y":331},{"id":"east-lamp","type":"scriptLamp","x":1252,"y":328},{"id":"seat-0","type":"scriptStool","x":975,"y":741,"flipX":false},{"id":"pad-0","type":"scriptPad","x":975,"y":728,"flipX":false},{"id":"seat-1","type":"scriptStool","x":1435,"y":753,"flipX":false},{"id":"pad-1","type":"scriptPad","x":1435,"y":740,"flipX":false},{"id":"seat-2","type":"scriptStool","x":1900,"y":758,"flipX":false},{"id":"pad-2","type":"scriptPad","x":1900,"y":745,"flipX":false},{"id":"centre-desk","type":"scriptDesk","x":718,"y":707,"seed":718},{"id":"centre-rest","type":"scriptRest","x":832,"y":569,"seed":832},{"id":"centre-leaf","type":"scriptMiniature","x":859,"y":566,"colors":{"paper":"#ffc57a"}},{"id":"purple-ink","type":"scriptInk","x":791,"y":663},{"id":"green-pigment","type":"scriptPigment","x":841,"y":674,"colors":{"paint":"#525219"}},{"id":"gold-pigment","type":"scriptPigment","x":826,"y":680},{"id":"vermillion","type":"scriptPot","x":892,"y":670,"scale":0.77,"colors":{"glaze":"#ca4e27"}},{"id":"black-pigment","type":"scriptPot","x":859,"y":674,"scale":1.24,"colors":{"glaze":"#20120c"}},{"id":"east-desk","type":"scriptDesk","x":1161,"y":742,"seed":1161},{"id":"east-rest","type":"scriptRest","x":1276,"y":604,"seed":1276},{"id":"east-leaf","type":"scriptFolio","x":1303,"y":601,"colors":{"paper":"#d6a76c"}},{"id":"east-pot","type":"scriptPot","x":1254,"y":712,"scale":1.13,"colors":{"glaze":"#20120c"}},{"id":"east-ink","type":"scriptInk","x":1332,"y":691,"scale":0.97,"colors":{"glaze":"#20170d"}},{"id":"far-desk","type":"scriptDesk","x":1707,"y":719,"seed":1707},{"id":"far-rest","type":"scriptRest","x":1823,"y":580,"seed":1823},{"id":"far-leaf","type":"scriptScrap","x":1850,"y":577,"colors":{"paper":"#bea06c"}},{"id":"far-pot-0","type":"scriptPot","x":1775,"y":694,"scale":0.9,"colors":{"glaze":"#692b17"}},{"id":"far-pot-1","type":"scriptPot","x":1808,"y":690,"scale":0.9,"colors":{"glaze":"#b93e1c"}},{"id":"far-pot-2","type":"scriptPot","x":1854,"y":687,"scale":0.9,"colors":{"glaze":"#692b17"}},{"id":"far-pot-3","type":"scriptPot","x":1842,"y":696,"scale":0.9,"colors":{"glaze":"#692b17"}},{"id":"seat-3","type":"scriptStool","x":489,"y":945,"flipX":true},{"id":"pad-3","type":"scriptPad","x":489,"y":932,"flipX":true},{"id":"seat-4","type":"scriptStool","x":1302,"y":921,"flipX":false},{"id":"pad-4","type":"scriptPad","x":1302,"y":908,"flipX":false},{"id":"west-desk","type":"scriptDesk","x":174,"y":917,"seed":174},{"id":"west-rest","type":"scriptRest","x":282,"y":791,"seed":282},{"id":"west-leaf","type":"scriptInitial","x":309,"y":788,"colors":{"paper":"#d89f61"}},{"id":"west-candle","type":"scriptCandle","x":190,"y":853},{"id":"west-ink","type":"scriptInk","x":262,"y":874,"scale":0.93},{"id":"west-pot","type":"scriptPot","x":321,"y":881,"colors":{"glaze":"#692714"}},{"id":"west-cup","type":"scriptPot","x":277,"y":882,"scale":1.1,"colors":{"glaze":"#654729"}},{"id":"books-desk","type":"scriptDesk","x":800,"y":904,"flipX":true,"seed":436},{"id":"books-pot-0","type":"scriptPot","x":625,"y":837,"scale":0.85,"colors":{"glaze":"#5d2815"}},{"id":"books-pot-1","type":"scriptPot","x":639,"y":845,"scale":0.915,"colors":{"glaze":"#5d2815"}},{"id":"books-pot-2","type":"scriptPot","x":673,"y":840,"scale":0.98,"colors":{"glaze":"#a32e16"}},{"id":"books-pot-3","type":"scriptPot","x":703,"y":843,"scale":1.045,"colors":{"glaze":"#5d2815"}},{"id":"lower-codex","type":"scriptCodex","x":682,"y":876},{"id":"top-codex","type":"scriptCodex","x":680,"y":859},{"id":"spare-seat","type":"scriptStool","x":799,"y":950},{"id":"front-desk","type":"scriptDesk","x":1050,"y":907,"seed":1050},{"id":"front-rest","type":"scriptRest","x":1165,"y":768,"seed":1165},{"id":"front-leaf","type":"scriptRubric","x":1192,"y":765,"colors":{"paper":"#cd9d68"}},{"id":"front-pot","type":"scriptPot","x":1168,"y":862,"scale":0.96,"colors":{"glaze":"#291008"}},{"id":"front-ink","type":"scriptInk","x":1216,"y":865,"scale":0.92,"colors":{"glaze":"#2a1c12"}},{"id":"front-bench","type":"scriptBench","x":726,"y":1016},{"id":"high-motes","type":"scriptDust","x":1250,"y":42,"action":"still","seed":7695},{"id":"low-motes","type":"scriptDust","x":1184,"y":336,"action":"still","seed":3900},{"id":"east-light","type":"scriptDust","x":1722,"y":179,"action":"still","seed":8200},{"id":"centre-motes","type":"scriptDust","x":1213,"y":183},{"id":"east-motes","type":"scriptDust","x":1789,"y":70,"seed":1005,"offset":1.3},{"id":"centre-flame","type":"scriptFlame","x":774,"y":574},{"id":"east-flame","type":"scriptFlame","x":1241,"y":571,"offset":3.2},{"id":"west-flame","type":"scriptFlame","x":226,"y":855,"offset":2.1},{"id":"andreas","type":"scriptArtist","x":900,"y":855},{"id":"brother","type":"scriptBrother","x":1350,"y":850},{"id":"piero","type":"scriptPiero","x":375,"y":1018},{"id":"elder","type":"scriptElder","x":1230,"y":1005},{"id":"piero-scroll","type":"pieroScroll","x":107,"y":528}]}
const paint=createPainter(scene,{
  "scriptWall":{draw:drawScriptWall,bounds:[0,0,1920,792],actions:[]},
  "scriptArch":{draw:drawScriptArch,bounds:[-3,-3,691,677],actions:[]},
  "scriptPillar":{draw:drawScriptPillar,bounds:[-4,-2,137,554],actions:[]},
  "scriptOculus":{draw:drawScriptOculus,bounds:[-110,-110,110,110],actions:[]},
  "scriptDoor":{draw:drawScriptDoor,bounds:[-6,-6,352,498],actions:[]},
  "scriptFloor":{draw:drawScriptFloor,bounds:[0,-3,1920,302],actions:[]},
  "scriptSunbeam":{draw:drawScriptSunbeam,bounds:[-206,-105,206,105],actions:[]},
  "scriptGlow":{draw:drawScriptGlow,bounds:[-440,-393,440,393],actions:[]},
  "scriptNiche":{draw:drawScriptNiche,bounds:[-3,-3,138,190],actions:[]},
  "scriptShelf":{draw:drawScriptShelf,bounds:[-4,-2,122,18],actions:[]},
  "scriptBook":{draw:drawScriptBook,bounds:[-2,-4,91,25],actions:[]},
  "scriptCupboard":{draw:drawScriptCupboard,bounds:[-3,-2,140,190],actions:[]},
  "scriptJar":{draw:drawScriptJar,bounds:[-5,-4,113,61],actions:[]},
  "scriptLamp":{draw:drawScriptLamp,bounds:[-25,-2,225,396],actions:[]},
  "scriptStool":{draw:drawScriptStool,bounds:[-4,-4,92,98],actions:[]},
  "scriptPad":{draw:drawScriptPad,bounds:[-4,-6,105,26],actions:[]},
  "scriptDesk":{draw:drawScriptDesk,bounds:[-4,-45,240,156],actions:[]},
  "scriptRest":{draw:drawScriptRest,bounds:[-37,-39,134,140],actions:[]},
  "scriptMiniature":{draw:drawScriptMiniature,bounds:[-4,-30,118,113],actions:[]},
  "scriptInk":{draw:drawScriptInk,bounds:[-3,-3,30,32],actions:[]},
  "scriptPigment":{draw:drawScriptPigment,bounds:[-3,-3,26,16],actions:[]},
  "scriptPot":{draw:drawScriptPot,bounds:[-3,-2,29,31],actions:[]},
  "scriptFolio":{draw:drawScriptFolio,bounds:[-4,-30,118,113],actions:[]},
  "scriptScrap":{draw:drawScriptScrap,bounds:[-4,-30,118,136],actions:[]},
  "scriptInitial":{draw:drawScriptInitial,bounds:[-4,-30,118,113],actions:[]},
  "scriptCandle":{draw:drawScriptCandle,bounds:[-4,-6,58,58],actions:[]},
  "scriptCodex":{draw:drawScriptCodex,bounds:[-3,-3,90,23],actions:[]},
  "scriptRubric":{draw:drawScriptRubric,bounds:[-4,-30,118,113],actions:[]},
  "scriptBench":{draw:drawScriptBench,bounds:[-5,-4,280,134],actions:[]},
  "scriptDust":{draw:drawScriptDust,bounds:[-28,-10,28,114],actions:["drift","still"]},
  "scriptFlame":{draw:drawScriptFlame,bounds:[-30,-37,30,19],actions:["flicker","still"]},
  "scriptArtist":{draw:drawScriptArtist,bounds:[-8,-311,151,6],actions:["paint","still"]},
  "scriptBrother":{draw:drawScriptBrother,bounds:[-9,-292,149,4],actions:["write","still"]},
  "scriptPiero":{draw:drawScriptPiero,bounds:[-6,-263,153,11],actions:["talk","still"]},
  "scriptElder":{draw:drawScriptElder,bounds:[-10,-231,154,6],actions:["write","still"]},
  "pieroScroll":{draw:drawPieroScroll,bounds:[-1,-4,667,263],actions:["text","still"]}
})

return paint
})()
// -scene scriptorium
// +scene workshop
worlds.workshop=(()=>{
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

return paint
})()
// -scene workshop
// +scene glossary
worlds.glossary=(()=>{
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

return paint
})()
// -scene glossary
const {names,featured,verbs,info,links}={"names":{"ship":"红帆愚人船","manuscript":"蓝金手抄本","village":"村口握爪","scriptorium":"烛光抄写室","workshop":"纺线工坊","glossary":"彩绘词条"},"featured":{"ship":["fallingFool","mastFool","hornFool"],"manuscript":["illuminata","scholar","gold-king"],"village":["dog","artist"],"scriptorium":["andreas","piero","brother"],"workshop":["clara-0","spindle-1","thread-1"],"glossary":["cat","frog","hound"]},"verbs":{"still":"静止","blow":"吹动","surge":"涌起","gaze":"凝望","nod":"点头","sway":"摇摆","juggle":"耍双杖","flourish":"挥杖","twirl":"转杖","wave":"挥手","laugh":"大笑","flutter":"飘扬","hide":"掩面","play":"吹奏","peek":"探头","dangle":"倒悬摇晃","shine":"闪耀","bless":"祝福","float":"浮游","reach":"伸手","text":"逐字书写","flicker":"明灭","drift":"飘移","paint":"绘画","write":"抄写","talk":"交谈","burn":"燃烧","listen":"倾听","watch":"注视","spin":"纺线","flame":"烛火摇曳","pray":"祈祷","point":"指示","groom":"理毛","wag":"摇尾巴","breathe":"呼吸","turn":"转身","graze":"吃草","idle":"待机","stand":"站立","kneel":"单膝跪地","shake":"握爪","sit":"坐下","background":"布景","actor":"角色","prop":"道具","ornament":"纹饰","caption":"文字","effect":"光影"},"info":{"shipSky":{"label":"风云天幕","category":"布景"},"boreas":{"label":"北风神","category":"角色"},"cloudScroll":{"label":"卷云带","category":"纹饰"},"zephyr":{"label":"金色风丝","category":"光影"},"shipHills":{"label":"海岸群峰","category":"布景"},"shipSea":{"label":"涌浪海面","category":"布景"},"waveTip":{"label":"浪尖","category":"光影"},"scarletSail":{"label":"绯红大帆","category":"道具"},"shipMast":{"label":"桅杆与横钉","category":"道具"},"bowsprit":{"label":"船首斜桅","category":"道具"},"shipDeck":{"label":"内舷和甲板","category":"道具"},"shipHull":{"label":"船板与舷梯","category":"道具"},"shipPainter":{"label":"红帽旅人","category":"角色"},"flowerFool":{"label":"献花人","category":"角色"},"shipFlowers":{"label":"白百合花束","category":"道具"},"jugglingFool":{"label":"双杖弄臣","category":"角色"},"marotte":{"label":"弄臣戏杖","category":"道具"},"mastFool":{"label":"金轮领舞人","category":"角色"},"bannerFool":{"label":"执旗人","category":"角色"},"shipPennon":{"label":"金色三角旗","category":"道具"},"shyFool":{"label":"掩面人","category":"角色"},"hornFool":{"label":"吹号手","category":"角色"},"shipTrumpet":{"label":"长号角","category":"道具"},"hiddenFool":{"label":"探头人","category":"角色"},"railGrip":{"label":"攀舷手","category":"角色"},"fallingFool":{"label":"倒悬人","category":"角色"},"folioPaper":{"label":"双页羊皮纸","category":"布景"},"bookScript":{"label":"哥特体正文","category":"文字"},"lapis":{"label":"青金石画框","category":"纹饰"},"clouds":{"label":"卷云","category":"纹饰"},"ladder":{"label":"金梯","category":"道具"},"stars":{"label":"星群","category":"光影"},"pantocrator":{"label":"金冠圣像","category":"角色"},"illuminata":{"label":"伊卢米纳塔","category":"角色"},"folioArtist":{"label":"捧书画师","category":"角色"},"ladderLady":{"label":"紫袍女子","category":"角色"},"cardinal":{"label":"红衣主教","category":"角色"},"nunScroll":{"label":"修女对白","category":"文字"},"pieroScroll":{"label":"皮耶罗对白","category":"文字"},"claraScroll":{"label":"克拉拉对白","category":"文字"},"scriptWall":{"label":"抄写室灰泥墙","category":"布景"},"scriptArch":{"label":"石券拱厅","category":"布景"},"scriptPillar":{"label":"方石壁柱","category":"布景"},"scriptOculus":{"label":"透光圆窗","category":"布景"},"scriptFloor":{"label":"石板地坪","category":"布景"},"scriptSunbeam":{"label":"窗下日光","category":"光影"},"scriptDoor":{"label":"拱顶木门","category":"布景"},"scriptNiche":{"label":"拱壁书龛","category":"布景"},"scriptShelf":{"label":"书龛搁板","category":"道具"},"scriptBook":{"label":"绿皮经书","category":"道具"},"scriptCupboard":{"label":"藏纸木柜","category":"道具"},"scriptJar":{"label":"双耳陶缸","category":"道具"},"scriptGlow":{"label":"灯油暖光","category":"光影"},"scriptLamp":{"label":"悬臂油盏","category":"道具"},"scriptCandle":{"label":"铜座蜡烛","category":"道具"},"scriptFlame":{"label":"摇曳烛焰","category":"光影"},"scriptDust":{"label":"金色浮尘","category":"光影"},"scriptDesk":{"label":"橡木书桌","category":"道具"},"scriptRest":{"label":"斜面书架","category":"道具"},"scriptMiniature":{"label":"彩绘手稿","category":"道具"},"scriptInitial":{"label":"饰首字母手稿","category":"道具"},"scriptFolio":{"label":"抄本纸页","category":"道具"},"scriptRubric":{"label":"朱墨手抄本","category":"道具"},"scriptScrap":{"label":"残损羊皮纸","category":"道具"},"scriptPot":{"label":"颜料罐","category":"道具"},"scriptInk":{"label":"敞口墨瓶","category":"道具"},"scriptPigment":{"label":"颜料块","category":"道具"},"scriptCodex":{"label":"红皮手抄书","category":"道具"},"scriptStool":{"label":"雕花木凳","category":"道具"},"scriptPad":{"label":"流苏坐垫","category":"道具"},"scriptBench":{"label":"前景木长凳","category":"道具"},"scriptArtist":{"label":"安德烈亚斯","category":"角色"},"scriptBrother":{"label":"金发修士","category":"角色"},"scriptPiero":{"label":"皮耶罗","category":"角色"},"scriptElder":{"label":"白须抄写员","category":"角色"},"wsPlaster":{"label":"粉墙","category":"布景"},"wsFloor":{"label":"工坊地坪","category":"布景"},"wsClerestory":{"label":"高窗","category":"布景"},"wsRafters":{"label":"木顶梁架","category":"布景"},"wsRack":{"label":"悬挂木架","category":"道具"},"wsShutter":{"label":"木板窗","category":"道具"},"wsBasket":{"label":"编织背篓","category":"道具"},"wsStairs":{"label":"阁楼木梯","category":"布景"},"wsBarrel":{"label":"箍木桶","category":"道具"},"wsPans":{"label":"壁架铁锅","category":"道具"},"wsPotRack":{"label":"锅具吊杆","category":"道具"},"wsKettle":{"label":"吊锅与挂钩","category":"道具"},"wsStove":{"label":"砖砌壁炉","category":"道具"},"wsFire":{"label":"炉火","category":"光影"},"wsChair":{"label":"纺工坐凳","category":"道具"},"wsSpare":{"label":"搁置的纺具","category":"道具"},"wsWindowPainter":{"label":"窗边的画师","category":"角色"},"wsWorker":{"label":"炉边的工人","category":"角色"},"wsChild":{"label":"玩毛线的孩子","category":"角色"},"wsDistaff":{"label":"束绒纺杆","category":"道具"},"wsSpindle":{"label":"垂纺锤","category":"道具"},"wsThread":{"label":"牵引的纱线","category":"道具"},"wsBlonde":{"label":"金发纺妇","category":"角色"},"wsClara":{"label":"克拉拉","category":"角色"},"wsBlue":{"label":"蓝衣纺妇","category":"角色"},"wsRed":{"label":"红衣纺妇","category":"角色"},"wsOchre":{"label":"黄袖纺妇","category":"角色"},"lectern":{"label":"摊开的书","category":"布景"},"glossScript":{"label":"圣人小传","category":"文字"},"vines":{"label":"花叶纹饰","category":"纹饰"},"glossButton":{"label":"书页图标","category":"文字"},"chapel":{"label":"圣龛插画","category":"布景"},"votive":{"label":"祈愿烛","category":"光影"},"pilgrim":{"label":"朝圣者","category":"角色"},"blessing":{"label":"祝祷卷轴","category":"文字"},"manicule":{"label":"指示手","category":"纹饰"},"marginalCat":{"label":"灰猫","category":"角色"},"whiteHound":{"label":"白猎犬","category":"角色"},"toad":{"label":"斑点蟾蜍","category":"角色"},"gryllus":{"label":"长腿异鸟","category":"角色"},"meadow":{"label":"田野","category":"布景"},"house":{"label":"木构房屋","category":"布景"},"tower":{"label":"石塔","category":"布景"},"door":{"label":"拱门","category":"布景"},"steps":{"label":"台阶","category":"布景"},"tree":{"label":"果树","category":"布景"},"bushes":{"label":"灌木","category":"纹饰"},"grass":{"label":"草丛","category":"纹饰"},"sheep":{"label":"小羊","category":"角色"},"woman":{"label":"缝衣妇人","category":"角色"},"boy":{"label":"男孩","category":"角色"},"painter":{"label":"画师","category":"角色"},"hound":{"label":"猎犬","category":"角色"}},"links":{"village":{"artist":"paw","dog":"paw"},"ship":{"jugglingFool":"wands","raisedWand":"wands","lowerWand":"wands","hornFool":"horn","shipTrumpet":"horn","flowerFool":"flowers","shipFlowers":"flowers","bannerFool":"flag","shipPennon":"flag"}}}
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

return {keys:Object.keys(worlds),names,featured,create:createStage}
})()
