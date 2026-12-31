// 古董商店。背景、货架与器物、对话角色、姓名、三行正文和卷叶分隔饰可独立编辑。
scenes.dialogue=function(add){
  const ink='#010217',cream='#fffef4',wave=u=>Math.sin(u*Math.PI*2)
  const pen=c=>(d,f,w=4,s=ink)=>path(c,d,f,s,w)
  const iron=(c,x,y,W,H)=>linear(c,x,y,x+W,y+H,['#e0aaa6','#636185','#222954','#060e31','#29355d','#050516'])
  const column=(c,x,y,h,w)=>{
    const d=pen(c)
    c.save();c.translate(x,y);c.scale(w,h/360)
    d('M-4 360L-7 61L-18 39L-15 32Q-5 15 0 -58Q6 17 14 32L19 38L7 61L6 360Z',iron(c,-16,50,32,0))
    for(let i=0;i<3;i++)oval(c,0,40+i*8,19-i*2,7,iron(c,-13,34+i*8,11,12),ink,3)
    c.restore()
  }
  add('sky','雨城远景','地形',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,55,0,925,['#174270','#345d91','#829fcd','#496799']);c.fillRect(0,0,1920,1080)
    const r=rand(98)
    for(let i=0;i<18;i++)glow(c,1367+r()*566,308+r()*630,r()*52,581,'#e9edf618')
    c.filter='blur(12px)';path(c,'M1550 850L1671 478L1709 558L1828 630L1892 884Z','#17476d69')
  })
  add('rain','窗外细雨','光效',1227,0,693,1080,(c,u,a,p)=>{
    const r=rand(534)
    for(let i=0;i<118;i++){
      const x=1243+r()*677,y=(r()*1420+u*1420)%1420-318
      path(c,'M'+x+' '+y+'v'+(47+r()*271),null,'#d0e6ff19',.6+r()*1.3)
      if(y>824)glow(c,x,y,4,4,'#add0f588')
    }
    c.globalCompositeOperation='destination-in';c.fillStyle='rgba(0,0,0,'+Math.min(1,.56+.23*(p-1))+')';c.fillRect(0,0,1920,1080)
  },{fall:'窗外落雨'},{duration:2530,frames:32})
  add('hall','商店内墙','建筑',0,0,1324,870,c=>{
    c.fillStyle='#010315';c.fillRect(0,0,1300,861)
    glow(c,1040,716,538,522,'#242b58')
    for(let i=0;i<11;i++){
      const y=364+i*50
      path(c,'M-20 '+y+' q159 -88 388 13',null,'#05071c',47)
      for(let j=0;j<4;j++)path(c,'M'+(12+j*88+i%2*18)+' '+(y-74)+'l-12 45',null,'#01010d',4)
    }
    for(let i=0;i<5;i++)column(c,357+i*176,520-i*48,340+i*44,1.2)
    oval(c,156,690,57,59,'#091033',ink,6)
    for(let j=0;j<2;j++){
      c.save();c.translate(156,690);c.scale(j?-1:1,1)
      path(c,'M-4 31Q8 13 15 21Q43 31 25 37 M-2 -23Q2 6 12 -5Q26 -24 14 -27Q8 -20 16 -22M23 -16Q40 -24 35 -4',null,'#343856',6)
      c.restore()
    }
  })
  add('arch','弧形花窗','建筑',922,181,744,697,c=>{
    const d=pen(c)
    d('M1248 851V406Q1461 224 1632 276V852Z',linear(c,1260,655,1632,650,['#b99da7','#ebd2cc','#58618a','#ffded0']),5)
    glow(c,1427,680,259,290,'#ffd8ee9c')
    for(let i=0;i<5;i++){
      c.save();c.translate(0,i*109)
      const b='M1262 485 Q1342 353 1394 412 Q1453 296 1528 407 Q1581 369 1635 287'
      d(b,null,12,'#212749');d(b,null,5,'#795f76')
      d('M1533 521 C1588 480 1580 360 1631 421',null,9,'#151734')
      c.restore()
    }
    column(c,1389,339,519,.84);column(c,1437,562,283,.71);column(c,1278,486,377,1.08)
    c.save();c.translate(1089,333)
    for(const k of [-1,1]){
      c.save();c.scale(k,1)
      for(let i=0;i<5;i++){
        const f='M0 3Q50 -73 181 -44Q87 -32 0 3Z'
        c.rotate(.18)
        d(f,iron(c,162,-60,0,68))
      }
      c.restore()
    }
    c.restore()
  })
  function pot(c,x,y,s,v){
    c.save();c.translate(x,y);c.scale(s,s)
    const d=pen(c)
    if(v===1){
      d('M-12 0Q-18 -26 -5 -33L1 -66L9 -31Q24 -6 12 0Z',iron(c,-11,-3,31,9))
      d('M-13 -31Q-1 -26 12 -32',null,4)
    }else if(v===2){
      oval(c,0,-19,19,23,iron(c,-19,-31,29,9),ink,4,-.56)
      for(let k=0;k<3;k++)oval(c,4-k*5,-29+k*10,4,3,ink,'#da9c90',2)
    }else{
      oval(c,-9,-38,8,7,iron(c,-11,-46,10,12),ink,3)
      oval(c,0,-15,21,21,iron(c,12,-34,-23,30),ink,4)
      path(c,'M-14 -33Q1 -27 17 -4 M-19 -26Q-4 -29 9 4',null,ink,3)
    }
    c.restore()
  }
  for(const [i,X,Y,w,h] of [[0,688,446,170,394],[1,957,381,270,463]]){
    add('shelf-'+i,'藏品架 '+(i+1),'建筑',X-32,Y-45,w+65,h+57,c=>{
      const d=pen(c)
      d('M'+X+' '+(Y+h)+'v-'+(h-135)+'Q'+(X+w*.5)+' '+(Y-111)+' '+(X+w)+' '+(Y+132)+'V840','#070c2d')
      d('M'+X+' '+(Y+132)+'q'+w*.48+' -249 '+w+' 0',null,12,iron(c,X,Y,0,154))
      const r=rand(47+i)
      for(let j=1;j<=5;j++){
        const y=Y+82*j
        d('M'+X+' '+y+'q'+w*.51+' 17 '+w+' 0',null,12,iron(c,X,y-4,w*.14,12))
        for(let k=0;k<Math.floor(w/19);k++){
          const x=X+22+k*16
          if((j===1&&Math.abs((x-X)/w-.5)>.19)||y>837)continue
          pot(c,x,y,r()*.43+.23,k%3===0?1:0)
        }
      }
      column(c,X,Y+101,h-101,1);column(c,X+w,Y+99,h-99,1)
    })
  }
  add('pile','待鉴定的古物','道具',541,533,293,313,c=>{
    const r=rand(79),d=pen(c)
    d('M563 667L790 673L783 698L568 697Z',iron(c,583,660,0,45))
    for(let j=0;j<20;j++)pot(c,585+r()*152,658-r()*45,.5+r()*.52,j===19?2:0)
    column(c,612,669,163,1)
  })
  add('sunbeam','窗光','光效',745,221,1120,837,(c,u,a,p)=>{
    c.globalAlpha=.85+.065*p*wave(u);glow(c,1333,690,497,402,'#adc7ff86')
  },{bloom:'雨中漫光'},{duration:4900})
  add('lemm','古董商勒姆','角色',1062,512,198,239,(c,u,a,p)=>{
    const d=pen(c),f=wave(u)*p
    d('M1097 721Q1119 623 1166 627Q1218 633 1222 726Z',iron(c,1207,632,-20,84))
    c.translate(1161,704)
    if(a==='nod'){c.rotate(.067*f);c.translate(0,5*f)}
    c.translate(-1161,-704)
    d('M1128 647C1144 631 1169 628 1156 598Q1175 603 1177 626Q1208 606 1179 564C1215 588 1214 627 1185 643Q1170 688 1207 718H1095Q1134 690 1128 647Z',linear(c,1179,599,1136,698,['#ebc3b1','#956766','#cc9b94','#a57075']))
    d('M1129 647Q1117 661 1116 695Q1136 697 1129 647Z M1185 646Q1207 630 1211 673L1205 668Q1211 695 1188 704Q1173 691 1185 646Z',linear(c,1180,641,1210,694,['#d4a29e','#65526a']))
    d('M1135 697L1127 715 M1145 701L1141 717 M1151 706V717 M1160 701L1165 717 M1171 700L1182 716',null,3)
    const eye=a==='blink'?1-Math.min(.93,p*Math.sin(u*Math.PI)**18):1
    oval(c,1148,669,7.5,10*eye,'#0a081a',null,0,-.56)
    oval(c,1173,670,4.4,9*eye,'#120d1c',null,0,.17)
    d('M1187 642C1211 616 1200 591 1190 582',null,3,'#f6c8af')
  },{nod:'点头讲述',blink:'眨眼倾听'},{duration:3020})
  add('relic','柜台藏品','道具',984,626,136,135,c=>pot(c,1049,729,1.81,0))
  add('counter','锁扣柜台','道具',856,685,601,182,c=>{
    const d=pen(c)
    d('M885 844L914 725L1095 716L1315 721Q1465 692 1430 838H885Z',iron(c,924,733,364,103))
    for(let i=0;i<3;i++){
      c.save();c.translate(0,i*40)
      d('M898 738Q980 722 1104 761Q1234 714 1432 735',null,5)
      d('M902 743Q965 727 1106 765Q1235 720 1424 738',null,3,'#6970ac6b')
      c.restore()
    }
    for(let i=0;i<18;i++)d('M'+(920+28*i)+' 722l-25 118',null,4,'#0405188e')
    for(let k=0;k<5;k++){
      c.save();c.translate(910+k*76,720)
      d('M-5 16Q-1 -11 74 -3L84 15Z',iron(c,6,-5,0,23))
      c.restore()
    }
    oval(c,1103,792,21,34,iron(c,1084,769,38,18),ink,5)
    oval(c,1103,801,9,20,'#01010b')
    for(let j=0;j<2;j++)d('M1087 '+(807-j*23)+'q16 -15 32 0',null,3,'#9690ab')
    d('M1335 742Q1355 686 1448 747Q1441 772 1335 742Z',iron(c,1375,709,-22,51))
  })
  add('hero','小骑士','角色',1225,693,118,159,(c,u,a,p)=>{
    const d=pen(c)
    d('M1266 811L1266 838L1276 837L1279 816L1288 840H1294L1291 804Z','#010215')
    d('M1266 780L1257 821L1270 810L1297 832L1294 802L1307 796L1292 787Z','#ae8f92')
    d('M1268 788Q1256 818 1272 824L1295 836Q1295 811 1285 795Z','#555571')
    d('M1266 801L1296 822M1268 809L1295 829M1269 792L1295 813',null,2.5)
    c.translate(1282,790);c.rotate(wave(u)*.06*p);c.translate(-1282,-790)
    d('M1265 743Q1265 720 1286 711L1282 719L1286 721Q1274 728 1275 741L1293 746Q1303 733 1299 718L1300 714Q1318 732 1304 755Q1310 800 1277 794Q1247 794 1249 775Q1249 752 1265 743Z','#fffdf7')
    oval(c,1255,764,4.5,9,ink,null,0,.28);oval(c,1275,769,6.5,10,ink,null,0,.29)
  },{listen:'侧耳倾听'},{duration:3590})

  add('floor','店门石阶','地形',0,836,1920,244,c=>{
    c.fillStyle='#000';c.fillRect(0,846,1920,250)
    for(let i=0;i<82;i++)for(let j=0;j<2;j++){
      const x=i*20,y=841+j*15
      path(c,'M'+x+' '+y+'q2 -4 23 1l-5 22h-28Z',iron(c,x,y,0,24),ink,2)
    }
    for(let i=0;i<24;i++){
      const y=844+i*10
      path(c,'M1633 '+y+'H1930',null,linear(c,1672,y,1875,y,['#000','#284775','#6276a0','#143367','#365387']),5)
    }
  })
  add('door','店门剪影','建筑',0,0,1686,920,c=>{
    const r=rand(38)
    path(c,'M0 0H1491Q1681 65 1630 375Q1631 167 1533 442L1514 465L1462 304L1054 206L564 430L0 734Z','#000')
    for(let j=0;j<145;j++){
      const x=r()*1568,h=193+Math.pow(Math.abs(1130-x)/1050,1.4)*359+r()*157
      path(c,'M'+x+' 65l'+(r()*25)+' '+h+'l12 -'+h,'#000')
    }
    for(let j=0;j<6;j++){
      const x=1479+27*j
      column(c,x,j*23-36,180,.5)
      path(c,'M'+(x-11)+' '+(j*23)+'l32 24v190h-32Z','#000')
    }
    path(c,'M452 910L437 585L410 541L455 415L577 413L539 547L548 905Z M1518 908L1517 445L1493 404L1519 285L1563 359L1540 445L1535 908Z','#000')
    for(let j=0;j<3;j++){
      c.save();c.translate(30+455*j,0)
      path(c,'M0 0Q201 65 430 0 M0 13Q200 86 422 13',null,'#07102a',7)
      c.restore()
    }
  })
  for(const [i,x,y] of [[1,717,676],[2,795,640],[3,1380,636],[4,1640,834]]){
    add('finial-'+i,'前景尖顶 '+i,'建筑',x-88,y-21,176,963-y,c=>{
      c.translate(x,y)
      path(c,'M-67 112L-17 96L-4 41L-19 36L0 -13L18 38L5 41L17 96L67 112Z M-18 106L-12 51H13L20 110L45 234H-40Z','#00000b')
      if(i!==3)oval(c,0,22,20,22,'#000005')
    })
  }
  add('veil','文字底色','菜单',0,0,1698,1080,c=>{
    c.fillStyle=linear(c,0,0,0,1080,['#0006','#0007','#0003','#0000','#0001'])
    c.fillRect(0,0,1312,1080)
    c.fillStyle=linear(c,0,0,1698,0,['#000b','#0004','#0000','#0000']);c.fillRect(0,0,1698,1080)
  })
  const group={link:'story'}
  add('flourish','上方卷草','菜单',657,27,615,109,c=>{
    c.translate(962,65)
    for(const k of [-1,1]){
      c.save();c.scale(k,1)
      const f=d=>path(c,d,null,cream,5.4)
      f('M39 16C34 12 48 11 44 23C40 31 21 28 23 12C26 -3 43 -8 44 5 M60 14C51 16 50 7 62 11 C78 29 90 1 118 8 C138 13 128 38 110 30 C99 23 114 13 115 22 M93 15C86 35 71 37 81 21')
      f('M141 15C128 16 132 4 142 7C152 17 131 22 128 23C112 37 156 53 155 23 C155 10 138 10 142 28 M146 16C172 20 197 -12 219 11 Q222 24 207 17 C198 7 184 18 193 29 Q216 34 253 15 C298 8 284 41 276 25')
      c.restore()
    }
    oval(c,0,0,14,20,null,cream,4)
    path(c,'M-11 -9H11M-11 0H11M-10 9H10 M-15 30Q-11 14 0 48Q11 14 15 30 M-8 34L0 48L8 34',null,cream,4)
  },{},group)
  add('response','下方卷草','菜单',738,374,448,99,(c,u,a,p)=>{
    c.translate(962,431+2*p*wave(u))
    for(const k of [-1,1]){
      c.save();c.scale(k,1)
      path(c,'M0 17Q21 -14 12 -16Q6 -17 10 -12 M32 12C24 21 19 -4 52 1Q63 -14 55 0C103 53 130 -22 96 -6Q76 7 122 2Q145 -6 111 -16Q104 -5 117 -4Q192 -23 189 -4Q184 6 181 -4',null,cream,5.5)
      c.restore()
    }
  },{pause:'等待回应'},{link:'story',duration:2310})
  for(const [i,t,w] of [
    [0,"There's a forgotten history hidden in this kingdom's antiques, though",1110],
    [1,'few seem willing to look. Others just come to claw away at the',1021],
    [2,'cracks and ruins.',267]
  ]){
    const y=169+65*i
    add('text-'+i,'对白 '+(i+1),'文字',390,y-46,w+15,66,c=>{
      c.translate(396,y);c.font='41px "Times New Roman",serif';c.fillStyle=cream
      c.scale(w/c.measureText(t).width,1);c.fillText(t,0,0)
    },{},group)
  }
  add('name','勒姆的姓名牌','文字',90,875,404,163,c=>{
    c.fillStyle='#fff'
    c.textAlign='center'
    c.font='small-caps 38px "Times New Roman",serif';c.letterSpacing='10px';c.fillText('Relic Seeker',293,922,350)
    c.font='small-caps 104px "Times New Roman",serif';c.letterSpacing='7px';c.fillText('Lemm',290,1001,251)
  })
}
