scenes['moss-charger']=function(add){
  stageHall(add,'moss')
  const ink='#03100f',hue='#184035'
  const moss=(c,x,y,w,h,seed,dense)=>{
    const r=rand(seed)
    const tuft='M0 10Q-15 5 -10 -2Q-6 -6 -3 1Q-8 -15 1 -12Q7 -11 6 -3Q17 -11 11 3Z'
    const pal=['#070e18','#0c2827','#0a201f','#102e29','#1f4536','#18472e','#243844','#162133']
    oval(c,x,y,w*.91,h*.91,ink)
    for(let i=0;i<dense;i++){
      const a=r()*Math.PI*2,b=Math.sqrt(r())
      const dx=Math.sin(a)*b,dy=Math.cos(a)*b,k=r()*.47+.55
      c.save();c.translate(x+dx*w,y+dy*h);c.scale(k,k);c.rotate((r()-.5)*1.67)
      path(c,tuft,pal[Math.floor(r()*pal.length)],ink,1.7)
      if(dy<-.41&&r()<.25)oval(c,-2,-8,3,3,'#b1d08e88')
      c.restore()
    }
  }
  add('ceiling','苔窟悬岩','远景',787,0,980,213,c=>{
    const r=rand(107)
    for(let i=0;i<81;i++){
      let x=840+828*r()
      const h=27+r()*177*(.51+.45*Math.sin(x/74))
      path(c,'M'+x+' -4 l12 0 -5 '+h+' q-6 7 -7 -'+h,linear(c,x,0,x+7,0,['#01090499','#0a201d40','#0e271da9']))
    }
  })
  add('ivy','左柱藤蔓','建筑',550,0,300,511,c=>{
    const r=rand(740)
    for(let i=0;i<86;i++){
      const y=r()*454,x=684+y*.24+r()*111-64
      c.save();c.translate(x,y);c.rotate(r()*1.47-1.07)
      path(c,'M0 28Q-42 -16 -4 -21Q20 -23 0 28',linear(c,-11,0,11,0,['#0a1415','#123729',ink]),ink,2)
      path(c,'M-3 -19L0 28',null,ink,1.6)
      c.restore()
    }
  })
  add('ivy-right','右柱苔衣','建筑',1905,126,210,390,c=>moss(c,2003,323,73,157,258,475))
  for(const [i,x] of [1066,1225,1523,1744,1926].entries())add('post-'+i,'古旧立柱 '+(i+1),'建筑',x-64,643,128,247,c=>{
    c.translate(x,696);c.rotate((i%3-1)*.063);c.scale(i%3?.6:1,1)
    path(c,'M-28 188L-18 8Q-37 7 -14 -14Q15 -27 26 8L20 9L36 187Z',linear(c,-20,0,18,0,[ink,'#66816a',hue,'#1b3d33',ink]),ink,4)
    path(c,'M-24 7Q-4 -3 26 7M10 9L12 156',null,ink)
  })
  for(const side of [-1,1]){
    add('hedge-'+(side+1),'两侧苔坡','前景',side<0?0:1980,93,side<0?680:520,888,c=>{
      c.translate(side<0?0:2500,0);c.scale(-side,1)
      const r=rand(side<0?624:526)
      path(c,'M0 225L428 474Q528 632 538 908H-21Z',linear(c,0,395,115,753,[ink,'#020405','#091712']),ink)
      for(let j=0;j<6;j++){
        const x=7+r()*446
        path(c,'M'+x+' 838q-23 -294 24 -267q51 22 28 218q21 -330 -45 -254q-45 55 -7 303',linear(c,x,733,x+62,784,[ink,'#193631','#030405']),ink)
      }
      c.translate(0,side>0?108:0);if(side>0)c.scale(.76,.92)
      for(let i=0;i<6;i++){
        const x=i*92
        moss(c,x+21,x*.52+285,137,124,748+i*3,457)
      }
      glow(c,254,577,464,274,'#000000e8')
    })
  }
  add('trails','疾冲残线','特效',390,643,740,231,(c,u,a,p)=>{
    const s=Math.sin(Math.PI*2*u)*p
    c.translate(s*37,0);c.filter='blur(2px)'
    const r=rand(6465)
    for(let i=0;i<12;i++){
      const x=r()*206+507,y=742+r()*67
      path(c,'M'+x+' '+y+'q130 -46 301 -11q-145 -21 -301 11',ink+'ae')
    }
  },{stream:'拉长'},{link:'dash',duration:1510})
  stageShadow(add,true)
  add('charger','大型苔藓冲锋者','角色',733,0,1120,787,(c,u,a,p)=>{
    const s=Math.sin(2*Math.PI*u)*p,t=Math.sin(Math.PI*u)**2*p
    const jump=a==='leap'
    c.translate(1210+(jump?-65*s:6*s),334+(jump?98*t:19*t))
    c.rotate(jump?-.056*s:.068*t)
    c.scale(1-(jump?.018:.119)*t,1+(jump?-.028:.095)*t);c.translate(-1210,-334)
    const edge='#09251c'
    const body=linear(c,1060,145,1156,513,['#24583d','#226e51','#216351','#165147'])
    path(c,'M1085 220Q1170 166 1316 186Q1462 223 1523 302Q1480 337 1372 368Q1349 429 1181 478C1010 534 923 420 1017 296Q1038 248 1085 220Z',body,edge,4)
    // Curled, overlapping tufts following the direction of growth.
    function fronds(x,y,segments,amp,seed,closed){
      const r=rand(seed)
      let line='M'+x+' '+y
      for(const [tx,ty] of segments){
        const len=Math.hypot(tx-x,ty-y),steps=Math.round(len/12)
        const vx=(tx-x)/steps,vy=(ty-y)/steps
        for(let i=0;i<steps;i++){
          const k=amp*(.49+r())*steps/len
          line+=' q'+(vx*1.71+vy*k)+' '+(vy*1.71-vx*k)+' '+vx+' '+vy
        }
        x=tx;y=ty
      }
      path(c,line,closed?body:null,edge,3.3)
    }
    c.save()
    c.translate(1321,310);c.rotate(.032*s);c.translate(-1321,-310)
    fronds(1278,155,[[1351,161],[1425,194],[1472,215],[1491,249],[1552,278],[1588,311],[1566,349],[1538,372],[1461,393],[1418,406],[1385,424],[1291,455],[1201,481]],15,717,true)
    fronds(1360,172,[[1417,203],[1471,273],[1494,337],[1451,394]],13,452,false)
    fronds(1362,187,[[1404,227],[1427,279],[1424,343],[1390,407]],11,417,false)
    fronds(1245,194,[[1283,151],[1328,161],[1362,196],[1377,234],[1405,290],[1413,335],[1381,396],[1348,421]],13,127,true)
    fronds(1161,187,[[1253,152],[1309,164],[1345,220],[1371,286],[1334,322]],11,454,false)
    c.restore()
    fronds(1025,278,[[1065,224],[1147,176],[1238,180],[1301,209],[1334,274]],14,725,true)
    fronds(1036,263,[[1084,217],[1160,219],[1218,238],[1259,293],[1263,339],[1253,395],[1230,432]],11,329,false)
    fronds(1306,284,[[1312,320],[1301,350]],11,275,false)
    fronds(1367,344,[[1371,382],[1332,419]],12,76,false)
    path(c,'M987 418Q966 367 1036 264Q980 360 987 418','#458361')
    for(const [x,y,rx,ry,angle] of [[1012,435,11,31,-.56],[1074,396,21,42,-.33]]){
      oval(c,x,y,rx,ry,'#091e16',null,0,angle)
      oval(c,x+6,y+13,4.5,7.1,'#ffc27a',null,0,angle)
      glow(c,x+6,y+14,14,14,'#ffbd4a44')
    }
  },{leap:'腾跃',curl:'蜷身'},{duration:2630,link:'dash'})
  add('floor','苔藓地毯','前景',0,683,2500,364,c=>{
    const r=rand(805)
    c.fillStyle=ink;c.fillRect(0,852,2500,209)
    for(let i=0;i<126;i++){
      const x=2500*r(),y=x>999&&x<1527?35*r():148*r()
      path(c,'M'+x+' 876q-17 -76 12 -'+y+'q-14 43 -3 '+y,linear(c,x,0,x+8,0,['#030505','#1c3a27',ink]),ink,3)
    }
    for(let i=0;i<22;i++)moss(c,i*124,942-r()*27,166,88,61+56*i,373)
    for(const [x,y] of [[67,831],[810,864],[1650,897],[1850,865],[2185,896],[2479,790]])moss(c,x,y,110,75,x,269)
    c.fillStyle=linear(c,0,860,0,1037,['#00010000','#000000af','#000000']);c.fillRect(0,859,2500,191)
  })
  add('shafts','潮湿的逆光','光影',0,0,2500,1047,c=>{
    glow(c,1327,923,823,362,'#47c27855')
    glow(c,1780,289,793,622,'#b3ffe426')
    glow(c,2494,210,582,950,'#b3ffe433')
    glow(c,128,988,540,699,'#000000cf')
  })
  add('pollen','苔藓孢子','特效',0,0,2500,926,(c,u,a,p)=>{
    const t=2*Math.PI*u,r=rand(131)
    for(let i=0;i<60;i++){
      const x=r()*2530+Math.sin(t)*p*r()*14,y=r()*801+Math.sin(2*t)*p*r()*28,radius=1+r()*3
      glow(c,x,y,4*radius,4*radius,'#fff9ac43')
      oval(c,x,y,radius,radius,'#fffdb7be')
      if(i%7===0)for(let j=0;j<8;j++)oval(c,x,y,radius*.38,radius*3,'#fffcb979',null,0,j*.398)
    }
  },{rise:'漂动'},{duration:5670,frames:36})
}
