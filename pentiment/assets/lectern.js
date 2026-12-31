import { Draft } from '../core/drawing.js'
import { rubric } from './letter.js'
import { quillText } from './ink-text.js'

// The silhouette, binding and shadow are continuous under the movable ornaments.
export function drawLectern(c,o={}){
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

export function drawGlossScript(c,o={}){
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
export function drawMarginVines(c,o={}){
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
export function drawGlossControl(c,o={}){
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
