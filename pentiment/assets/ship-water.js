// Pigment strokes are laid once for the broad, still bands of sky and water.
import { Draft } from '../core/drawing.js'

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

export function drawShipSky(c,o={}){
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

export function drawCloudScroll(c,o={}){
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
export function drawBoreas(c,o={}){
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

export function drawZephyr(c,o={}){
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

export function drawShipHills(c,o={}){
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

export function drawShipSea(c,o={}){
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
export function drawWaveTip(c,o={}){
  c.save();Draft.place(c,o)
  const {light='#d2d4bc',dark='#234440'}=o.colors??{}
  const t=(o.action==='still'?0:(o.time??0)-.65)*Draft.tau/11
  c.translate(Math.sin(t*3)*4,Math.sin(t*5)*3)
  seaCrest(c,Draft.random(o.seed??92),.95,light,dark)
  c.restore()
}
