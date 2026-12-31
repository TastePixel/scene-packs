import { Draft } from '../core/drawing.js'
import { atScriptorium } from './scriptorium-pen.js'

// Architecture. Arch bays, imposts, door surround and masonry can be rearranged individually.
export function drawScriptWall(ctx,opts={}) {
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

export function drawScriptArch(ctx,opts={}) {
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

export function drawScriptPillar(ctx,opts={}) {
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

export function drawScriptOculus(ctx,opts={}) {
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

export function drawScriptFloor(ctx,opts={}) {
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

export function drawScriptSunbeam(ctx,opts={}) {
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

export function drawScriptDoor(ctx,opts={}) {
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

export function drawScriptNiche(ctx,opts={}) {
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
export function drawScriptShelf(ctx,opts={}) {
  atScriptorium(ctx,opts,q=>{
    q.paint('M0 2L114 0L119 6L116 15L0 15Z',opts.colors?.wood??'#5c2f20',3,'#30170e')
    q.dry([[2,5],[61,4],[116,5]],2.8,'#210e08')
  })
}
export function drawScriptBook(ctx,opts={}) {
  atScriptorium(ctx,opts,({paint,fill,line,colors})=>{
    paint('M2 3L46 0L85 3L87 14L81 19L34 22L3 18Z',colors.cover??'#353419',3,'#090703')
    paint('M4 7L34 10L34 19L3 16Z','#715a28',1.8)
    line('M2 9L31 13M8 13L32 15 M38 10L80 4L78 16L38 19Z M34 8L37 20 M8 8L48 5L74 3',1.5)
    for(let i=0;i<3;i++)fill('M'+(42+i*14)+' 13l6 -6 7 5 -6 5Z','#84651d')
  })
}

export function drawScriptCupboard(ctx,opts={}){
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
export function drawScriptJar(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,grad,line,rub,colors})=>{
    const clay=colors.clay??'#47291e'
    line('M21 10Q3 -3 3 15Q3 23 22 30 M87 8Q104 -3 104 14Q103 23 86 30',11,'#281211')
    line('M21 10Q3 -3 3 15Q3 23 22 30 M87 8Q104 -3 104 14Q103 23 86 30',3.7,clay)
    paint('M21 2Q55 5 85 2Q104 23 77 56L30 57Q2 39 21 2Z',grad(23,6,64,52,'#543121',clay,'#361f16'),4.1,'#281211')
    line('M21 4Q54 20 84 3M59 26L65 37L64 25 M71 17L73 34',2.9,'#281211')
    rub(48,27,34,24,'#17090465',261,1.6)
  })
}

export function drawScriptGlow(ctx,opts={}){
  atScriptorium(ctx,opts,({glow,colors})=>{
    glow(0,0,440,393,colors.light??'#efb579',.49)
    glow(0,0,151,157,colors.light??'#efb579',.18)
  })
}
export function drawScriptLamp(ctx,opts={}){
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
export function drawScriptCandle(ctx,opts={}){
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
export function drawScriptFlame(ctx,opts={}){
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
export function drawScriptDust(ctx,opts={}){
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
export function drawScriptDesk(ctx,opts={}){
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
export function drawScriptRest(ctx,opts={}){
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
export function drawScriptMiniature(ctx,opts={}){scriptLeaf(ctx,opts,'painting')}
export function drawScriptInitial(ctx,opts={}){scriptLeaf(ctx,opts,'initial')}
export function drawScriptFolio(ctx,opts={}){scriptLeaf(ctx,opts,'text')}
export function drawScriptRubric(ctx,opts={}){scriptLeaf(ctx,opts,'rubric')}
export function drawScriptScrap(ctx,opts={}){scriptLeaf(ctx,opts,'torn')}

export function drawScriptPot(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,grad,fill,line,rub,colors})=>{
    paint('M4 2Q10 5 20 2L24 10Q27 23 19 24Q12 27 4 24Q-5 14 4 2Z',grad(1,3,22,24,colors.glaze??'#442419','#301610'),2.6)
    line('M6 4Q10 8 18 4',2)
    fill('M3 10L7 7L6 16Z M5 19L8 22L3 20Z','#ffd2864a')
    rub(4,13,4,7,'#d18a433e',19)
  })
}
export function drawScriptInk(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,grad,colors,line})=>{
    paint('M5 7L5 1H21L20 7Q29 12 24 23Q12 35 2 22Q-2 14 5 7Z',grad(9,4,19,25,colors.glaze??'#37242d','#25191b'),2.5,'#0c0708')
    paint('M4 2Q14 -1 21 2L17 8H6Z','#2a1e1c',2.3)
    line('M4 6Q12 16 21 7',2.4)
  })
}
export function drawScriptPigment(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,line,colors})=>{
    paint('M1 2L21 0L23 11L0 13Z',colors.paint??'#b5712f',1.95)
    line('M0 0L9 2L20 1',1.2)
  })
}
export function drawScriptCodex(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,line,colors,fill,dry,rub})=>{
    paint('M1 4L12 0H78L86 5L85 18L9 19L2 15Z',colors.cover??'#803721',3,'#0e0704')
    dry([[1,5],[8,7],[84,5],[85,17]],2.8,'#100705')
    fill('M8 9L14 10L14 17L10 17 M32 6L40 6L39 17L34 16 M65 7L69 15L78 11L77 8Z','#391712')
    line('M7 7L5 15 M15 8L16 17 M30 7L33 17 M55 8L57 17 M77 6L78 16',2.5,'#140703')
    line('M11 2L23 4 M58 3L69 3',1.7,'#a45639')
    rub(49,13,26,7,'#23140d51',42)
  })
}
export function drawScriptStool(ctx,opts={}){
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
export function drawScriptPad(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,line,colors})=>{
    paint('M3 15L0 5Q3 -3 44 2C78 3 78 -8 93 12L100 19L92 21L85 14L85 16Z',colors.cloth??'#74603d',2.2)
    line('M1 8L64 9L83 7 M4 11L80 12 M86 8L96 19M82 12L89 19',1.5)
  })
}
export function drawScriptBench(ctx,opts={}){
  atScriptorium(ctx,opts,({paint,grad,fill,dry,bristle,colors})=>{
    paint('M2 127L0 2L273 0L276 128Z',grad(0,3,58,102,colors.wood??'#2b1c14','#1c130f','#271812'),4.1,'#0d0604')
    dry([[2,43],[273,41]],5.1,'#0c0804')
    bristle(134,20,154,31,.01,'#1109085e',101)
    fill('M7 55L65 80L174 50Z','#07040530')
  })
}
