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
export { paint, scene, Stage }
