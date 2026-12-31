import { workshopPen } from './workshop-pen.js'
import { Draft } from '../core/drawing.js'

export function drawWorkshopPlaster(c,o={}){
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

export function drawWorkshopFloor(c,o={}){
  const {paint:w,grad:g,end,scuff}=workshopPen(c,o,0,924)
  w('M-3 1006L247 924L1924 925L1924 1085H-3Z',g(42,923,40,1088,'#74645a','#87756b',o.colors?.floor??'#918177'),2.7)
  const r=Draft.random(28)
  for(let j=0;j<130;j++)scuff(250+r()*1660,945+r()*122,31+r()*65,42,1.45,j%2?'#bba49409':'#2f1c180b',26)
  end()
}

export function drawWorkshopRafters(c,o={}){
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

export function drawWorkshopShutter(c,o={}){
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

export function drawWorkshopClerestory(c,o={}){
  const {paint:w,grad:g,end,scuff,line:l}=workshopPen(c,o)
  w('M1 -42L333 -42L335 59H0Z',g(0,0,332,12,'#a79d90','#e5d8be','#e3d9c5','#d0c3ac'),1.84,'#4d3b31')
  w('M14 -42L156 -41L154 59H15ZM191 -42L316 -42L316 59L191 59Z',o.colors?.light??'#e1d5bc',1.83,'#4f4039')
  w('M154 -42H196V60H153Z','#3d2821',2.5)
  l('M164 -36V24M177 0L180 58M185 10V49',1.45)
  scuff(-5,48,11,26,-.36,'#3527227c',34)
  end()
}

export function drawWorkshopRack(c,o={}){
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

export function drawWorkshopStairs(c,o={}){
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

export function drawWorkshopBasket(c,o={}){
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

export function drawWorkshopBarrel(c,o={}){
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

export function drawWorkshopChair(c,o={}){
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

export function drawWorkshopSpare(c,o={}){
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

export function drawWorkshopStove(c,o={}){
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

export function drawWorkshopFire(c,o={}){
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

export function drawWorkshopPotRack(c,o={}){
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

export function drawWorkshopKettle(c,o={}){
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

export function drawWorkshopPans(c,o={}){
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
