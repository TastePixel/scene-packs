// Canvas coordinates are local to the asset. x and y locate its top left,
// or its top right when flipX is enabled. The scene placement for the tower is x=1700.
export function drawHouse(ctx, opts = {}) {
  paintVillageJoinery(ctx, opts, 'house', 0, 0, 1280, 826)
}

export function drawTower(ctx, opts = {}) {
  paintVillageJoinery(ctx, opts, 'tower', 1700, 0, 240, 820)
}

export function drawArchedDoor(ctx, opts = {}) {
  paintVillageJoinery(ctx, opts, 'door', -46, 248, 260, 460)
}

export function drawStoneSteps(ctx, opts = {}) {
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
