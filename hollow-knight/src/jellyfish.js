// 水母观察室。半透明触须、保藏槽和上下走廊分层。
scenes.jellyfish=function(add){
  const wave=t=>Math.sin(Math.PI*2*t), ink='#060e12'
  const brass=(c,x,y,w)=>linear(c,x,y,x+w,y,['#46351d','#d6aa6a','#594c35','#0b2424','#142e2b','#06181e','#76724f','#372d18'])
  add('atrium','观测站内墙','远景',0,0,1920,1080,c=>{
    path(c,'M0 0H1920V1080H0Z',linear(c,240,238,1670,692,['#070f0d','#365b40','#387766','#3d755c','#244737','#03130e']))
    glow(c,731,550,646,716,'#abe788')
    glow(c,523,666,321,307,'#87d6759f')
    const r=rand(178)
    for(let i=0;i<110;i++){
      const x=r()*1691,y=r()*1080
      glow(c,x,y,45+167*r(),138+160*r(),i%2?'#06271843':'#579f652b')
    }
    for(let i=0;i<34;i++){
      const x=300+r()*1300,w=7+r()*18
      c.fillStyle=linear(c,x,0,x+w,0,['#0b151d00','#0c20253f','#f6d09619','#28140f00'])
      c.fillRect(x,0,w,1080)
    }
  })
  ;[448,1610].forEach((x,i)=>{
    add('beam-'+i,'黄铜立柱 '+(i+1),'建筑',x-70,0,140,1080,c=>{
      c.translate(x,0);c.globalAlpha=i?.55:.47
      path(c,'M-19 0H19V1080H-19Z',brass(c,-30,0,60),ink,4)
      for(const y of [148,450,876])path(c,'M-27 '+y+'h54v13h-54Z',brass(c,-35,0,65),ink)
    })
  })
  add('lintel','后墙横梁','建筑',261,0,1420,113,c=>{
    c.globalAlpha=.48
    path(c,'M280 -21H1660V36H280Z',linear(c,0,-16,0,36,['#5b9166','#131d12','#c8a16d']),ink,3)
    for(const x of [478,1250])oval(c,x,35,35,30,brass(c,x-35,0,70))
  })
  ;[[550,0,942,310],[1091,0,512,450],[1157,497,312,326]].forEach(([x,y,w,h],i)=>{
    add('lichen-'+i,'垂藻 '+(i+1),'植被',x,y,w,h,c=>{
      const r=rand(865+i)
      for(let j=0;j<w*.16;j++){
        const ax=x+25+r()*(w-50)
        c.save();c.translate(ax,y)
        c.scale(.5+r(),.1+r()*.82)
        path(c,'M-7 0 H13 Q-10 '+h*.66+' 1 '+h+'Z',linear(c,0,0,0,h,['#02181975','#021e2536']))
        c.restore()
      }
    })
  })
  add('vessel','玻璃保藏槽','建筑',727,40,423,1040,c=>{
    path(c,'M736 51H1141V983 Q1140 1060 1105 1125H774 Q735 1077 736 983Z',
      linear(c,730,0,1137,0,['#d4ffb886','#8bf0c880','#a4fff780','#a2edd386','#d2ffc579']),'#e3ffc43d',3)
    glow(c,929,545,349,555,'#c8fff3a0')
    for(let i=0;i<3;i++)oval(c,938,523,142-18*i,276-19*i,null,'#ffffd22c',2)
  })
  add('canopy','保藏槽顶盖','建筑',686,0,508,479,c=>{
    const g=linear(c,726,0,1150,0,['#6c6b47','#152f29','#153c39','#071d1c','#0f3130','#233f34','#666445'])
    path(c,'M739 31Q947 -150 1151 31L1145 398Q1084 295 1046 140 Q936 239 834 140Q782 294 736 378Z',g,ink,4)
    path(c,'M735 376Q802 156 859 101Q938 170 1019 102Q1107 183 1144 390 Q1084 297 1047 134Q942 228 836 134Q787 296 735 376Z','#86c98f','#0e2322')
    for(const d of [-1,1]){
      c.save();c.translate(940,0);c.scale(d,1)
      path(c,'M-188 80C-246 97 -213 149 -214 192 Q-229 244 -207 305 Q-219 355 -205 376 Q-173 302 -158 221 L-121 137 Q-88 109 -63 98 L-63 79 Z',linear(c,-218,0,-123,0,['#747152','#254343','#233334','#152121']),'#081515')
      path(c,'M-211 193Q-175 164 -92 114 M-208 299Q-182 271 -158 223 M-204 367Q-201 315 -170 276',null,'#081919',4)
      c.restore()
    }
    for(const y of [17,56])path(c,'M718 '+y+' h446 q5 0 5 7 v15q0 7 -7 7H718q-7 0 -7 -7v-17Z',g,ink,3)
    path(c,'M713 21H1164M715 61H1161',null,'#e5c68e54')
    oval(c,1143,430,25,35,'#173331','#786b36',5)
    oval(c,1144,430,7,12,'#f7f5aa',ink)
  })
  add('jelly','水母','角色',676,152,540,970,(c,u,a,k)=>{
    const s=k*wave(u),t=k*wave(2*u)
    c.translate(939+5*s,410+13*s-(a==='surge'?22*(1-Math.cos(Math.PI*2*u))*k:0))
    const g=linear(c,0,173,0,590,['#fff','#cdffff','#8fe5f2','#4d94b472'])
    for(let i=0;i<4;i++){
      const d=-51+i*33
      const cord='M'+d+' 149 C'+d+' 272 '+(d+34+17*s)+' 322 '+(d+22+16*s)+' 445 Q'+(d+11+14*t)+' 531 '+(d+38+17*t)+' 581'
      path(c,cord,null,'#e4ffff25',13);path(c,cord,null,g,5)
    }
    glow(c,0,118,168,231,'#fffffaeb')
    path(c,'M0 19 C30 121 70 70 83 179 Q50 207 35 181 Q11 210 -15 182 Q-39 208 -60 184 Q-89 207 -67 152 Q-58 127 -20 98 Q-5 84 0 19Z','#fffefa')
    c.save()
    c.scale(1+.034*s,1-.04*s)
    for(const d of [-1,1]){
      c.save();c.scale(d,1);c.rotate(.04*s)
      const b='#466b7b80'
      c.globalAlpha=d===-1?.99:.74
      path(c,'M-190 -28 Q-182 43 -93 -2 Q-49 -26 -45 -90 L0 -77 L-18 22 Q-51 57 -104 60 Q-207 86 -190 -28Z',linear(c,-137,-66,-129,83,['#8ebaca8a','#9dcbda9c','#467392b5']),b,4)
      path(c,'M-185 126 C-195 28 -126 53 -87 18 Q-42 -12 -38 -64 L-4 -27 Q-3 66 -57 91 Q-106 116 -112 146Q-123 113 -150 135 Q-155 88 -185 126Z',linear(c,-172,105,-25,-27,['#679cc0ab','#356491c4','#81bad4b6']),b,4)
      path(c,'M-25 -22 C-64 71 -161 59 -161 135 Q-152 123 -148 127 Q-157 141 -142 171 Q-145 124 -127 142 Q-143 116 -97 104 Q-31 78 12 15Z',linear(c,-160,146,-11,21,['#5e8da1','#416594','#82bac6']),b,4)
      c.restore()
    }
    c.restore()
    glow(c,-4,-56,121,139,'#ddfbff54')
    path(c,'M0 1 C-37 -10 -59 -72 -31 -105 C-11 -128 35 -127 41 -90 Q56 -24 0 1Z',linear(c,-35,-94,18,-13,['#fff','#ece9ec','#dcebef']),'#597a7d',4)
    glow(c,32,-74,52,71,'#fffcfa')
    for(const d of [-1,1]){
      oval(c,d*16,-25,6,13,'#57949a',null,0,d*.55)
      oval(c,d*7,-36,3,4,'#44878c',null,0,d*.55)
    }
  },{pulse:'舒展浮游',surge:'收束上升'},{duration:3490,frames:30})
  add('bubbles','气泡','特效',739,175,407,876,(c,u,a,k)=>{
    const r=rand(488)
    for(let i=0;i<34;i++){
      const t=(u+r())%1,x=771+r()*332+wave(u)*k*7,y=1027-803*t,w=3+r()*5
      c.globalAlpha=.53*Math.sin(t*Math.PI)
      oval(c,x,y,w,w,'#ecffff4f','#e4fffb',3.3)
      oval(c,x-w*.4,y-w*.3,w*.33,w*.34,'#fff')
    }
  },{rise:'上浮'},{duration:12580,frames:32})
  ;[0,1].forEach(i=>{
    const right=!!i,x=i?1609:273
    add('wall-'+i,(i?'右':'左')+'墙','建筑',i?1600:0,0,i?320:286,1080,c=>{
      c.translate(x,0);if(i)c.scale(-1,1)
      path(c,'M-400 0H-53V315H3V1100H-400Z','#010303')
      path(c,'M-51 0H-2V308H-51Z M-23 314H0V1080H-23Z',brass(c,-50,0,50),ink)
      path(c,'M-360 0H-44V1100H-360Z',linear(c,-316,0,-27,0,['#000','#000','#000200d1']))
    })
    for(let j=0;j<2;j++){
      const y=j?838:i?501:300,ex=right?(j?1431:1171):446,side=i?-1:1
      add('gallery-'+i+'-'+j,(i?'右廊':'左廊')+(j?'下层':'上层'),'建筑',i?ex-60:0,y-60,i?1920-ex+60:ex+67,349,c=>{
        c.translate(ex,y);c.scale(side,1)
        const w=Math.abs(ex-x)
        const g=linear(c,0,0,0,129,['#604530','#112426','#070910','#080908','#05090b','#3d3623'])
        path(c,'M-860 0H0V105H-'+w+'V135H-860Z',g,'#070907',4)
        path(c,'M-'+w+' 272 Q-'+w+' 114 -31 109 L0 80 H-'+w+'Z',g,'#090908',3)
        path(c,'M-'+(w-3)+' 257 Q-'+(w-11)+' 133 -32 113 M-245 9H10',null,'#d2a3616e',6)
        path(c,'M-32 -13H32V139H-32Z',brass(c,-43,0,83),ink)
        for(const h of [-12,132]){
          oval(c,0,h,42,18,brass(c,-47,0,96),ink)
          path(c,'M-37 '+h+'h74v28h-74Z',linear(c,0,h,0,h+29,['#d5a976','#16221c','#040a09','#817351']),ink)
        }
      })
    }
  })
  add('rail','右廊栏杆','建筑',1322,340,474,168,c=>{
    path(c,'M1343 382H1793V497H1343Z',null,'#0e211e',10)
    for(let i=0;i<6;i++){
      c.save();c.translate(1353+i*75,385)
      path(c,'M17 0 Q51 69 15 71 Q1 62 10 55 Q21 51 21 63 M59 0 Q24 71 59 71 Q76 62 66 55 Q53 52 55 64 M37 0V109',null,'#14271e',4)
      c.restore()
    }
    for(const x of [1342,1584])path(c,'M'+(x-12)+' 488V365 q12 -33 24 0v123Z',brass(c,x-10,0,25),'#0e1711')
  })
  add('watcher','观测者','角色',1352,350,178,159,(c,u,a,k)=>{
    const s=k*wave(u)
    path(c,'M1381 499 L1405 444 L1430 411 L1472 449 L1466 489 L1512 502 L1449 500 Q1435 490 1425 499Z','#8eaede','#060813',4)
    path(c,'M1402 451 Q1452 461 1435 500 M1444 433 Q1485 460 1417 466 Q1407 492 1406 500 M1403 479 L1372 489 L1399 500',null,'#030918',9)
    c.translate(1408,447);c.rotate(.093*s)
    path(c,'M-30 -33 Q-2 -70 42 -55 Q32 -36 43 -22 Q28 1 0 2Z','#14264a',ink,4)
    path(c,'M-24 -1 Q-45 -34 -13 -40 Q17 -44 14 -6 Q1 6 -24 -1Z','#f3fffe',ink,4)
    oval(c,-6,-18,6,12,ink,null,0,-.27)
    oval(c,-23,-16,4,10,ink,null,0,-.26)
  },{observe:'探看'},{duration:2520})
  ;[[459,70],[351,585],[1746,998],[1260,737],[1305,1069]].forEach(([x,y],i)=>{
    add('nurse-'+i,'荧光水母 '+(i+1),'角色',x-98,y-114,196,228,(c,u,a,k)=>{
      const s=wave(u)*k
      c.translate(x+5*s,y+13*s)
      c.scale(i>2?.68:1,i>2?.68:1)
      c.globalAlpha=i===2?.97:i>2?.49:.71
      glow(c,0,0,85,82,'#08ffb7')
      c.filter='blur(3px)'
      c.scale(1+.12*s,1-.1*s)
      path(c,'M-29 0 C-32 -38 29 -40 29 0 Q27 32 18 17 Q4 8 7 24 L-3 23 Q-6 5 -14 24 Q-28 23 -29 0Z','#00ffc6')
      oval(c,5,-13,11,9,'#bdffd485')
    },{pulse:'收缩'},{duration:1970+396*i})
  })
  ;[[474,735],[1245,992],[1567,221],[672,47]].forEach(([x,y],i)=>{
    add('drip-'+i,'冷凝水 '+(i+1),'特效',x-16,y-42,32,105,(c,u,a,k)=>{
      c.translate(x,y+wave(u)*11*k)
      path(c,'M0 -19 Q-16 20 2 23 Q15 20 0 -19Z',i>1?'#85d0d5a6':'#071816c9')
    },{fall:'滴落'},{duration:2370+i*106})
  })
  caveKnight(add,648,521,.12,'#192e3a','#68a2cb')
  add('cable-left','左侧吊索','前景',140,0,295,1080,c=>path(c,'M428 -41L154 451 M432 -73 Q362 850 260 1142',null,'#020505',15))
  add('cable-right','右侧吊索','前景',1191,0,644,1080,c=>path(c,'M1638 -33L1802 512 M1203 541 Q1344 822 1540 1122',null,'#010407c2',13))
  caveGrain(add,.038)
}
