// 蜂巢。腹刺随俯冲转向，两侧翅膀绕胸甲铰接。
scenes.hive=function(add){
  const wave=t=>Math.sin(t*Math.PI*2), ink='#713d40'
  function lance(c,u,a,power){
    const t=wave(u)*power, thrust=a==='dive'?power*.5*(1-Math.cos(2*Math.PI*u))**3/8:0
    const wing=wave(3*u)*power
    c.translate(1139-67*thrust+4*t,149+130*thrust+9*t)
    c.rotate(.036*t+.09*thrust)
    const edge=(d,f)=>path(c,d,f,ink,3)
    for(const side of [-1,1]){
      c.save()
      c.translate(26*side,8);c.rotate(side*(.2*wing-.18*thrust));c.scale(side,1)
      if(side<0)edge('M-15 34 C-2 5 20 -27 67 39 Q36 13 11 37 Z','#ffe3ab')
      edge('M-20 40 C31 -2 55 62 40 99 Q32 61 4 61 Z',linear(c,12,15,43,79,['#ffce94','#fff9d8','#fff']))
      c.restore()
    }
    edge('M-6 -61 Q-18 -79 4 -98 C16 -105 21 -93 12 -89 Q0 -84 5 -65 Z M39 -51 Q59 -70 66 -55 Q71 -39 45 -51Z','#75515a')
    edge('M-66 -13 Q-55 -46 -17 -65 Q29 -89 61 -28 L78 18 L70 15 Q76 27 80 42 L71 34 Q74 48 71 59 Q57 32 30 38 L-51 47 Q-70 18 -64 3 L-68 8 Q-67 -5 -59 -16 Z',linear(c,-44,-73,52,5,['#67424d','#996d64','#aa7660']))
    edge('M-47 -11 Q-26 -12 9 -19 Q-1 -9 24 -10 Q71 -13 40 46 L14 69 Q5 81 -9 75 Q-76 40 -47 -11Z','#dd967b')
    edge('M-63 -36 C-38 -51 3 -21 -13 3 Q-24 18 -35 -1 Q-55 -36 -63 -36 Z M14 13 C9 -26 65 -10 72 21 Q57 10 24 20 Q15 24 14 13Z','#ffe0af')
    edge('M-35 50 C-37 16 5 20 15 38 Q22 66 -9 65Z','#c77f6b')
    c.rotate(.085*t-.075*thrust)
    edge('M-17 42 Q20 18 13 74 Q8 104 -10 123 Q-1 96 -17 60Z','#ffe5b0')
    edge('M-34 42 Q-24 28 3 48 L-66 163Z',linear(c,-29,41,-17,53,['#ffe6b8','#fffdd6','#fff']))
    glow(c,-33,42,153,150,'#ffcf8b36')
  }
  const hex='M0 -136 L84 -57 Q89 -51 89 -41 L89 49 Q89 57 84 61 L0 139 L-84 60 Q-89 56 -89 49 L-89 -46 Q-89 -54 -84 -57Z'
  add('wax','蜂蜡内壁','远景',0,0,1920,1080,c=>{
    path(c,'M0 0H1920V1080H0Z',linear(c,460,820,1470,250,['#251728','#513740','#887254','#dda467']))
    const r=rand(785)
    for(let i=0;i<295;i++){
      glow(c,1920*r(),1080*r(),70+165*r(),80+218*r(),i%2?'#ffbb6540':'#300e3233')
    }
    c.filter='blur(9px)'
    for(let j=0;j<5;j++)for(let i=-1;i<8;i++){
      c.save()
      c.translate(320+167*i+(j%2)*84,85+j*232);c.scale(.92,.88)
      path(c,hex,i<3?'#1d092770':'#b8713463',i<3?'#ed8d53a0':'#ffda7a90',10)
      c.restore()
    }
  })
  add('sunwell','流蜜光柱','远景',450,0,1470,1080,c=>{
    glow(c,1349,414,851,995,'#ffd370')
    glow(c,1260,987,770,688,'#fff4aacf')
    c.filter='blur(30px)'
    path(c,'M1052 -90 Q1360 203 1600 -87 L1370 301 L1427 1070 L1134 327 L932 43 L1141 139Z','#ffe49eeb')
    path(c,'M1132 246 L1470 357 L1410 1062 L1346 574Z','#fffed2')
    path(c,'M876 245 L1110 665 L736 408Z','#ffbc76a6')
  })
  ;[[1074,216,1.38],[1486,343,1.88],[1487,528,1.13],[1377,-93,1.85],[1850,26,2.1],[1741,1028,1.5],[1622,864,1.2],[2000,230,1.5]].forEach(([x,y,z],i)=>{
    const w=125*z,h=177*z
    add('wax-cell-'+i,'后排巢房 '+(i+1),'远景',x-w,y-h,2*w,2*h,c=>{
      c.translate(x,y);c.scale(z,z);c.filter='blur(11px)'
      path(c,hex,'#ffc0776e','#fff2ad',12)
      path(c,hex,null,'#ffffd2',7)
    })
  })
  ;[[514,356],[415,573],[608,573],[710,785],[613,1003],[807,1006],[1232,1009]].forEach(([x,y],i)=>{
    add('cell-'+i,'琥珀巢房 '+(i+1),'地形',x-116,y-164,232,333,c=>{
      c.translate(x,y)
      const beam=linear(c,0,-130,0,130,['#fff8c0','#ffb162','#ffef99','#ffc16a','#fff6b6'])
      c.save();c.filter='blur(8px)';path(c,hex,'#ffc67740','#ffb065',21);c.restore()
      path(c,hex,linear(c,-89,0,89,0,['#ffc066','#a259484e','#8a405337','#9e473c55','#ffb164']),beam,6)
      c.scale(.676,.71);path(c,hex,null,beam,7)
      c.scale(1.46,1.41)
      path(c,'M-88 -44L-2 -136L-4 -120L-84 -36 M0 -137L86 -53L72 -53Z M-87 49L-5 129L1 139L-90 53 M84 46L89 54L7 130Z','#fffdec')
      glow(c,-35,-90,50,38,'#ffffdcb7')
    })
  })
  function panel(c,x,y,w,h,shaft=false){
    c.save(); c.translate(x,y)
    if(!shaft){c.beginPath();c.roundRect(0,0,w,h,10);c.clip();c.fillStyle='#1a1025';c.fillRect(0,0,w,h)}
    const r=rand(x),fold='M0 -38 L26 -12 26 17 0 39 -26 17 -26 -12Z'
    for(let j=-1;j<Math.ceil(h/64)+1;j++)for(let i=-1;i<=w/64;i++){
      if(shaft && (x===305 && j>6 || i<0 && r()>.37 || i*55+26 > (x===305?154:91)))continue
      c.save()
      c.translate((shaft?55:64)*i+31+(j%2)*31,j*64+33);c.scale(shaft?1:1.14,1.1)
      const alpha=r(),top=j===0&&!shaft
      const shape=top?'M-26 -28 H26 V12 L0 35 L-26 12Z':fold
      path(c,shape,linear(c,-25,-7,25,10,['#331834',alpha<.35?'#120e24':'#2d1a2f','#100b24']),'#10091a',5)
      for(let m=0;m<8;m++)oval(c,r()*35-17,0,r()*4,10+r()*12,'#00032d50')
      path(c,shape,null,linear(c,0,-38,2,26,['#ffba71','#994247','#411e2f','#5d2636']),3)
      path(c,top?'M-20 -25 L19 -25':'M-23 -12 L0 -36 L19 -17',null,shaft?'#ffb454ab':'#ffdc8c',4.4)
      path(c,top?'M-19 -25 L-4 -25':'M-20 -13 L-1 -34',null,'#fff7ce',2)
      c.restore()
    }
    if(!shaft)path(c,'M0 2H'+w+'V'+h+'H0Z',linear(c,0,0,0,h,['#7a365b15','#1004290f','#0303179d']),'#15091e',4)
    c.restore()
  }
  add('wax-cliff','蜂巢峭壁','地形',0,0,505,1080,c=>{
    path(c,'M0 0H464 L448 350 Q395 377 365 481 L322 747 L302 1080 H0Z',linear(c,0,0,180,1020,['#10091c','#05020f','#000','#010105']))
    path(c,'M310 423Q333 337 368 145 L474 312 Q448 397 426 368 Q412 411 402 391 Q381 480 370 436 Q351 533 346 475Z',linear(c,385,409,406,424,['#210a18','#612615','#ec7234','#672516']),'#16081c')
    panel(c,305,-110,180,482,true)
    panel(c,225,435,82,680,true)
  })
  add('platform','中央蜂巢平台','地形',873,749,206,364,c=>panel(c,876,752,199,361))
  add('ledge','右侧悬台','地形',1680,543,240,257,c=>{
    path(c,'M1685 550H1920V773L1874 748L1832 777L1818 765L1784 794L1731 755L1727 742L1696 721Z','#371c31','#160c1d')
    c.save()
    c.clip(new Path2D('M1685 550H1920V773L1874 748L1832 777L1818 765L1784 794L1731 755L1727 742L1696 721Z'))
    panel(c,1685,548,300,277)
    c.restore()
    glow(c,1795,574,169,209,'#db684145')
  })
  add('bee-lancer','刺蜂','角色',936,15,334,456,lance,{hover:'振翅悬停',dive:'俯冲突刺'},{duration:1840})
  add('guardian','重甲巨蜂','角色',1280,680,608,443,(c,u,a,k)=>{
    const t=wave(u)*k,b=wave(u*4)*k
    c.translate(1540+(a==='roll'?-38:14)*t,911-21*t)
    c.rotate((a==='roll'?.24:.035)*t)
    for(const i of [-1,1]){
      c.save()
      c.translate(68,i*40);c.rotate(.28+i*.11+b*.07)
      oval(c,54,-49,68,11,'#ead1a6a6','#493339b0',3)
      for(let j=0;j<6;j++)oval(c,46+10*wave(j/7),-89+j*15,32-15*wave(j/7),1.6,'#513c47a6')
      c.restore()
    }
    path(c,'M-149 -35 Q-128 -82 -47 -112 Q4 -141 20 -133 L12 -125 L62 -130 L52 -121 Q93 -118 107 -94 L98 -95 Q127 -78 146 -50 L131 -54 Q171 -18 146 42 L153 32 Q150 61 123 81 Q177 48 161 -24 Q185 8 170 52 Q128 105 80 121 L89 132 Q63 129 22 139 L41 132 Q-28 163 -111 75 Q-167 12 -149 -35Z',linear(c,-21,-116,48,128,['#6d5559','#705157','#795556','#59414c']),'#34252d',4)
    path(c,'M115 -75 Q186 -40 196 56 L146 90 Q187 47 148 -17 L153 -1 L133 -47Z','#35252d')
    for(const [x,y,s] of [[-85,5,.91],[-133,-20,.44]]){
      oval(c,x,y,22*s,29*s,'#322023',null,0,s>.6?.98:.24)
    }
    path(c,'M-104 -54 Q-117 -64 -68 -84 Q-45 -124 -15 -108 Q-29 -94 -60 -86 Q-88 -69 -104 -54Z M-53 -34 Q-57 -42 -23 -60 Q-7 -91 20 -99 Q18 -80 -22 -58 Q-34 -32 -53 -34Z','#56444c','#392a32',4)
    glow(c,-117,-22,204,199,'#ffd29323')
  },{fly:'急振翅',roll:'翻身冲锋'},{duration:2270})
  ;[[1771,104],[1300,1076]].forEach(([x,y],i)=>{
    add('bee-'+i,'工蜂 '+(i+1),'角色',x-93,y-90,186,171,(c,u,a,k)=>{
      const s=wave(u)*k
      c.translate(x+18*s,y-9*s);c.rotate(.08*s)
      if(i)c.scale(-1,1)
      for(let j=-1;j<=1;j++)oval(c,-19+j*13,29,2,10,'#352114')
      path(c,'M-27 -19 Q-13 -32 13 -28 Q16 -36 19 -24 Q44 0 28 23 Q21 40 -18 28 L-38 16 L-34 8 L-41 -6 L-32 -10 L-35 -17Z','#74543c','#281d19',3)
      path(c,'M-13 -25 Q-31 -16 -14 23 Q-25 4 -29 12 Q-31 -4 -26 -15 M-22 -22 L-37 -12 L-33 10 L-22 24','#c79b71','#281d19',3)
      for(const j of [-1,1]){
        oval(c,13+11*j,17,6,9,'#261812',null,0,.23*j)
        oval(c,-4+14*j,-37,7,17,'#f9d0afae','#503835',3,j*.23+.26+.22*wave(4*u)*k)
      }
    },{buzz:'绕行'},{duration:1760+i*314})
  })
  ;[[457,581,15],[1523,674,5],[1578,46,3],[1274,286,3],[1696,175,2],[1057,455,4],[1882,798,4],[1167,364,3],[735,731,2]].forEach(([x,y,r],i)=>{
    add('pollen-'+i,'花粉 '+(i+1),'特效',x-4*r-17,y-4*r-31,r*8+34,r*8+62,(c,u,a,k)=>{
      c.translate(x+7*wave(u)*k,y-15*wave(u)*k)
      glow(c,0,0,4*r,4*r,'#ffcc61')
      glow(c,0,0,2*r,2*r,'#fff7b7')
      oval(c,0,0,r,i===1?r*3:r,i===1?'#ffac57ae':'#fffec1ce')
    },{drift:'散落'},{duration:3250+270*i})
  })
  caveKnight(add,972,614,.08,'#1d132b','#5c5a75')
  caveGrain(add,.019,[1190,572,1290,1416,'#0b0b1455'])
}
