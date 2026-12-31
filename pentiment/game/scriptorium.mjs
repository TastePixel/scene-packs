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
export { paint, scene, Stage }
