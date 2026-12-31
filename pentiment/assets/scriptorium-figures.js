import { Draft } from '../core/drawing.js'
import { atScriptorium } from './scriptorium-pen.js'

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
export function drawScriptArtist(ctx,opts={}){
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
export function drawScriptBrother(ctx,opts={}){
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
export function drawScriptPiero(ctx,opts={}){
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
export function drawScriptElder(ctx,opts={}){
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
