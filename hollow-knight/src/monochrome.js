// 灰雾洞窟。甲壳与颅骨各用独立的转轴，尖喙外形作为明暗分界的裁剪线。
scenes.monochrome=function(add){
  const ink='#030305', wave=u=>Math.sin(u*2*Math.PI), pen=c=>(d,f,w=5,s=ink)=>path(c,d,f,s,w)
  const rock=(c,x,y,l,w,a,light=.5)=>{
    c.save();c.translate(x,y);c.rotate(a);c.scale(l/100,w/100)
    pen(c)('M-62 -50 Q-32 -39 32 -52 Q61 -56 53 -16 L46 50 Q13 35 -56 51 Q-68 33 -62 -50Z',
      linear(c,0,-50,7,43,['#0f0f0f','#262524','#383735','#121112','#020204']),7)
    c.globalAlpha*=light
    path(c,'M-51 -35 Q-16 -27 29 -41 Q44 -41 37 -32 L-28 -14 L-42 12Z','#c7c1b85f')
    c.restore()
  }
  function stone(c,x,y,w,h,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w/100,h/90)
    for(let i=0;i<4;i++){
      const r=95-i*21,n=8-i
      for(let j=0;j<n;j++){
        const a=Math.PI*(1.03+j/n)
        rock(c,r*Math.cos(a),r*Math.sin(a),r*.36,31,a+Math.PI*.5)
      }
    }
    c.restore()
  }
  add('hollow','潮湿岩壁','地形',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,136,0,1080,['#000','#09090c','#686462','#443f3c','#262224','#635f5a','#100f11']);c.fillRect(0,0,1920,1080)
    glow(c,975,743,1020,588,'#958f8b8e');glow(c,54,602,612,815,'#040404c8');glow(c,1908,535,850,510,'#070606c4')
    const r=rand(117)
    for(let i=0;i<54;i++)glow(c,r()*1900,350+r()*710,12+r()*85,80+r()*300,r()>.52?'#fffffa0b':'#00000020')
    for(let i=0;i<3;i++){for(let j=0;j<9;j++){
      const left=i<2,y=j*158-64
      if(i!==1||j<5)rock(c,left?(i?164:-10)-y*.14:1900,y,179,205,.3*r())
    }}
    for(const x of [351,452,546,587,1030,1164]){
      c.save();c.translate(x,0)
      let dx=0
      for(let i=0;i<15;i++){
        const nx=dx+r()*75-32
        path(c,'M'+dx+' '+(i*72)+' q'+(nx-dx)+' 25 '+(nx-dx)+' 72 q5 -38 '+(dx-nx)+' -72',i<6?'#16161483':'#b5b4ac61','#dfdfdc26',2)
        dx=nx
      }
      c.restore()
    }
  })
  add('vault','洞顶化石','地形',0,0,1920,585,c=>{
    const r=rand(74)
    path(c,'M0 480L315 289L561 372L932 142Q1208 302 1920 323V0H0Z','#010102')
    for(let i=0;i<15;i++) rock(c,96+i*58,443-i*24-45*Math.sin(i*.41),60,215,-.49)
    for(let i=0;i<32;i++)rock(c,i*65,20+32*Math.sin(i*.86),67,62,-.39+r())
    for(let i=0;i<6;i++)rock(c,1586+i*71,33+i*38,81,180,-.6)
    for(let i=0;i<80;i++){
      const x=r()*1920,y=r()*325+124
      path(c,'M'+x+' 0l'+(r()*53)+' '+y+'l13 -'+y+'Z',r()<.5?'#000':'#02020564')
    }
  })
  add('back-haze','洞口冷光','光效',0,286,1660,734,(c,u,a,p)=>{
    c.globalAlpha=.85+.07*wave(u)*p;glow(c,740,519+19*wave(u)*p,797,136,'#dfdad55d')
    glow(c,930,889,580,95,'#f4efe865')
  },{waft:'雾带起伏'},{duration:6600,frames:30})

  add('giant','洞窟巨虫','角色',1000,105,750,971,(c,u,a,p)=>{
    const draw=pen(c),w=wave(u)*p,turn=a==='turn',lift=(turn?-3:8)*w
    c.translate(0,lift*.34)
    for(let i=0;i<3;i++){
      c.save();c.translate(1434,844-i*112);c.rotate(-.32)
      const f=linear(c,-200,-141,102,110,['#827f7b','#3a3839','#121114','#050406','#222124','#030203'])
      draw('M-247 -36 Q-203 -151 -47 -157 C155 -168 286 -81 248 13 Q199 183 -30 167 Q-237 153 -247 -36Z',f,8)
      draw('M-233 34 Q-137 131 24 101 Q178 78 238 2',null,7,'#92898743')
      draw('M-239 20 Q-146 137 15 91 Q141 69 237 -13',null,16,'#070609af')
      glow(c,-129,-49,152,140,'#aaa2a124')
      c.restore()
    }
    c.translate(0,lift)
    for(let j=0;j<5;j++){
      c.save();c.translate(1334+j*63,450+j*j*5);c.rotate(j*.25-.16)
      draw('M-54 -56Q-41 -129 -14 -114C89 -111 107 -62 84 75L36 144Q-31 94 -58 13Z',linear(c,2,-110,-8,130,['#5f5a56','#323134','#17151a','#010102','#282625','#000']),7)
      draw('M-18 -94 Q45 -92 69 -38',null,7,'#a6a19c54')
      c.restore()
    }
    for(let i=0;i<6;i++)rock(c,1320+36*i,362+7*Math.sin(i),39,61,-.16)
    draw('M1347 405 Q1522 365 1521 468 Q1549 485 1512 572 Q1500 625 1446 616 L1360 555 Q1357 533 1332 511Q1311 475 1347 405Z',linear(c,1370,401,1346,549,['#605e5c','#2e2c2f','#151317','#020203','#1c191c']),8)
    draw('M1349 432 C1363 400 1460 423 1485 439L1429 431 Q1360 444 1350 460Z','#89857d41',3,'#64615e42')
    draw('M1359 553Q1414 565 1445 604',null,5,'#706b6b41')
    // 活动颅甲。两条喙刺与颅底的负形保持连续。
    c.translate(1382,447);c.rotate((turn?-.12:.019)*w);c.translate(-1382,-447)
    draw('M1203 456Q1265 339 1359 306Q1312 478 1374 554Q1271 524 1198 592Z','#030206')
    for(let i=0;i<13;i++)oval(c,1349-52*Math.sin(i*.24)+13*Math.cos(i*6),348+i*15,9+7*Math.cos(i*2)**2,7,'#242225',ink,4,-.62+i*.09)
    for(let i=0;i<3;i++){
      c.save();c.translate(1242+i*29,540+i*4)
      draw('M0 0Q-10 48 -58 98Q-13 110 64 3Z',linear(c,-29,0,36,45,['#030305','#353338','#050409','#484646','#070609']),6);c.restore()
    }
    const skull='M1283 222 Q1288 303 1208 334 C1110 362 1083 409 1101 518 Q1112 579 1161 617 C1183 635 1172 680 1200 650 L1233 608 L1230 598 Q1261 568 1269 536 Q1236 536 1249 507 L1295 471 C1274 449 1331 428 1330 412 Q1299 400 1335 364 Q1393 282 1377 239Q1352 285 1299 309Q1299 245 1283 222Z'
    draw(skull,linear(c,1151,364,1325,538,['#cbc6bf','#bdb9b4','#605f60','#29272e','#575452','#161419']),5)
    c.save();c.clip(new Path2D(skull))
    path(c,'M1108 541Q1119 453 1163 409Q1173 394 1225 373Q1359 320 1379 262Q1296 369 1223 388Q1139 441 1151 572Z','#7d7a7946')
    path(c,'M1180 572Q1160 446 1230 401Q1326 353 1366 288 Q1296 364 1225 386Q1120 447 1180 572','#2b2a3048')
    path(c,'M1203 548Q1175 469 1220 419 L1313 352L1217 489Z','#26242b69')
    path(c,'M1272 327Q1287 302 1286 271 L1294 313Z','#544f505d')
    glow(c,1126,391,108,164,'#dfdcd781')
    c.restore()
    for(const [x,y,rx,ry] of [[1173,547,21,36],[1141,492,9,16],[1215,457,19,17]]){
      glow(c,x,y,rx*1.6,ry*1.7,'#000')
      oval(c,x+2,y+5,rx+1,ry+1,linear(c,x,y,x,y+ry,['#09080d','#bebbb6']),null,0,-.27)
      oval(c,x,y,rx,ry,'#000','#050407',2,-.24)
    }
  },{breathe:'俯身呼吸',turn:'转头低望'},{link:'prison',duration:3950,frames:30})
  function joint(c,x,y,X,Y,s){
    c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x))
    c.scale(Math.hypot(X-x,Y-y)/142,s)
    pen(c)('M-4 0 Q8 -18 18 -9 Q60 -4 128 -8Q153 -15 143 8L128 10Q79 4 11 11Z',linear(c,0,-11,0,9,['#8a8782','#4d4b4b','#0a090b','#030304']))
    oval(c,1,-1,9,10,'#242225',ink,5);oval(c,-2,-5,5,3,'#696562')
    c.restore()
  }
  for(const [i,x,y,kx,ky,tx,ty] of [[0,1198,909,1034,905,970,1016],[1,1150,934,1254,1000,1074,1039],[2,1416,865,1475,1000,1390,1042],[3,1370,865,1260,1013,1104,970]]){
    add('leg-'+i,'节肢 '+(i+1),'角色',Math.min(x,kx,tx)-91,y-32,Math.max(x,kx,tx)-Math.min(x,kx,tx)+130,1080-y+32,(c,u,a,p)=>{
      const h=ky-wave(u)*6*p
      joint(c,x,y,kx,h,1.1);joint(c,kx,h,tx,ty,.9);joint(c,tx,ty,tx-65,1078,.71)
    },{flex:'关节舒张'},{link:'prison',duration:3950,frames:30})
  }
  add('arm','探向笼架的前爪','角色',812,615,562,253,(c,u,a,p)=>{
    const y=806+wave(u)*8*p
    oval(c,1311,730,46,56,'#020204')
    for(let i=0;i<4;i++)oval(c,1322-i*6,740,19-i*3,28-i*3,'#262527',ink,5,-.4)
    joint(c,1300,729,1124,y,1.2)
    joint(c,1125,y-5,1054,y-33,.8);joint(c,1122,y+6,1064,y+3,.85)
    joint(c,1054,y-33,950,721,.65);joint(c,1066,y+1,957,710,.67)
    for(let i=0;i<3;i++)joint(c,947,710-i*13,839+i*21,642+i*27,.63)
  },{reach:'抬爪探近'},{link:'prison',duration:3950,frames:30})
  add('cage-back','牢笼托座','道具',774,602,260,478,c=>{
    for(let i=0;i<5;i++)path(c,'M'+(806+i*45)+' 635v450',null,ink,11)
    pen(c)('M783 628L1007 629L946 686H851Z',linear(c,0,626,0,690,['#4b4948','#09080b','#282728','#020103']),6)
    for(let i=0;i<3;i++){
      c.save();c.translate(851+i*48,651)
      pen(c)('M11 30Q-16 6 -5 -6 Q7 -13 11 5Q-4 -10 11 30','#454343',4);c.restore()
    }
  },{},{link:'prison'})
  add('hero','小骑士','角色',820,505,160,215,(c,u,a,p)=>{
    const s=wave(u)*p
    c.translate(0,-s*4)
    pen(c)('M870 620 Q864 656 836 652 Q876 692 954 662L922 623Z','#151518',4)
    c.translate(897,629);c.rotate(s*.06);c.translate(-897,-629)
    pen(c)('M867 592 C844 569 867 546 884 549L875 556L879 558Q857 580 886 586L914 588 Q931 580 919 562L924 561 L918 552C942 554 939 588 924 597L920 618Q898 642 863 621Z','#fdfdfc',3.3)
    for(const x of [880,907])oval(c,x,616,7,10,ink)
  },{peek:'探头张望'},{duration:3190})
  add('bars','前排笼柱','道具',766,603,268,477,c=>{
    for(const [x,w] of [[786,18],[834,17],[876,12],[928,28],[976,21],[1007,19]]){
      pen(c)('M'+x+' 628v460',null,w)
    }
    pen(c)('M782 632Q780 619 810 622L1000 622Q1018 623 1015 631',null,14)
  },{},{link:'prison'})
  for(const [i,x,y] of [[1,1732,0],[2,482,-230],[3,152,-130],[4,1300,-520]]){
    add('roots-'+i,'垂落根须 '+i,'植被',Math.max(x-256,0),0,Math.min(1920,x+218)-Math.max(0,x-256),y+955,c=>{
      const r=rand(i*335)
      for(let k=0;k<40;k++){
        const X=x+r()*358-191,h=y+320+r()*620
        if(h<20)continue
        const w=3+12*r()
        path(c,'M'+X+' 0q '+(r()*25)+' '+(h*.62)+' '+w+' '+h+'l'+w+' -'+h,i===1?'#040305':linear(c,0,320,0,640,['#010101','#000b']))
      }
      for(let k=0;k<(i===1?13:4);k++){
        c.save();c.translate(x+r()*288-133,y);c.rotate(r()*.43-.21)
        const d='M0 0Q-21 236 21 337C52 449 -45 464 8 530Q73 613 16 667L5 792'
        pen(c)(d,null,9);pen(c)(d,null,3,'#706e6751');c.restore()
      }
    })
  }
  add('stones','堆积的壳骸','地形',0,789,1920,291,c=>{
    const r=rand(888)
    for(let i=0;i<30;i++){
      const x=r()*2100
      stone(c,x,1145-Math.max(0,x-1370)*.47-r()*58,45+r()*68,38+52*r(),(r()-.6)*1.5)
    }
    for(let j=0;j<15;j++)rock(c,655+j*72,1078,77,65,r()*.4)
    for(const x of [99,390]){
      c.save();c.translate(x,1081)
      for(let i=0;i<(x===99?3:5);i++)rock(c,i*13,-32*i,35,35,.4)
      pen(c)('M31 -86 L88 -169 L63 -120Z','#272628',3)
      c.restore()
    }
  })
  add('mist','下层流雾','光效',0,701,1920,379,(c,u,a,p)=>{
    glow(c,830+49*wave(u)*p,932,938,176,'#e9e3d86a')
    glow(c,965,1064,839,146,'#b4a99d48')
  },{waft:'雾气流动'},{duration:5400})
  add('edge','暗角','光效',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,0,1920,0,['#0008','#0000','#0000','#0000','#000b']);c.fillRect(0,0,1920,1080)
    path(c,'M430 1080Q510 978 505 1011L474 1080 M833 1080Q915 984 908 1009L882 1080','#000')
  })
  for(const [i,[x,y,size]] of [[190,520,14],[740,534,7],[308,742,7],[121,675,7],[110,893,7],[787,1055,14],[681,960,8],[705,977,8],[853,989,7]].entries()){
    add('dust-'+i,'黑色浮尘 '+(i+1),'光效',x-36,y-54,72,105,(c,u,a,p)=>{
      c.globalAlpha=i<6?1:.51
      oval(c,x+wave(u)*7*p,y-wave(u)*16*p,size,size,'#000')
    },{float:'悬浮'},{duration:2950+i*310})
  }
}
