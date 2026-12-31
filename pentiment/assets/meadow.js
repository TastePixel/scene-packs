import { Draft } from '../core/drawing.js'

// Distant orchard, hay fields and the village green. Painted from back to front.
export function drawMeadow(c,opts={}){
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
