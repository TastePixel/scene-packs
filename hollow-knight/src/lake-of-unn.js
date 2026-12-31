// 乌恩之湖。相互独立的武器关节、桥段、苔丛、水波与发光孢子。
scenes['lake-of-unn'] = function(add) {
  const ink='#010a16', wave=t=>Math.sin(2*Math.PI*t)
  const osc=(u,k,p)=>wave(p)+k*(wave(u+p)-wave(p))
  const spin=(c,x,y,a)=>{c.translate(x,y);c.rotate(a);c.translate(-x,-y)}
  const v=(c,x,y,h,...colors)=>linear(c,x,y,x,h,colors)
  const pen=c=>(d,f,k=ink,w=3.4)=>path(c,d,f,k,w)
  function mist(c,x,y,w,h,color) {
    c.save()
    c.translate(x,y);c.scale(w,h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    for(const [i,a] of ['ff','d4','7e','30','00'].entries())g.addColorStop(i/4,color+a)
    oval(c,0,0,1,1,g)
    c.restore()
  }
  function moss(c,x,y,w,h,seed,palette,border) {
    const r=rand(seed)
    for(let j=0;j<7;j++){
      const count=22-j*2
      for(let i=0;i<count;i++){
        const dx=2*(i+r()*.55)/count-1,t=1-j*.135-.09*r()
        const X=x+w*dx*t,Y=y-h*Math.sqrt(Math.max(0,1-dx*dx))*t
        const colour=palette[Math.min(palette.length-1,Math.floor((1-t)*palette.length+r()*1.5))]
        oval(c,X,Y,3.5+r()*4,6+r()*8,colour,border,2.3,dx*.85+r()*.7-.34)
      }
    }
  }
  add('cavern','湖畔岩壁','远景',0,0,1920,1080,c=>{
    path(c,'M0 0H1920V1080H0Z',v(c,0,0,1080,'#042e38','#055559','#013342','#054456','#057066','#238e71'))
    mist(c,424,390,621,384,'#0788a1')
    mist(c,894,310,505,436,'#228c7b')
    mist(c,1205,343,502,344,'#047788')
    mist(c,984,655,402,574,'#51ecd0')
    mist(c,649,775,607,339,'#0a94a0')
    const r=rand(7015)
    for(let j=0;j<390;j++){
      c.globalAlpha=.08+r()*.29
      mist(c,1612*r(),1020*r(),31+r()*128,17+r()*86,j%3?'#051d30':'#32877f')
    }
  })
  for(const [i,x,y,w,h,a] of [[0,154,468,289,182,.29],[1,663,518,229,202,-.1],[2,321,675,192,174,-.48],[3,1103,215,116,77,.1],[4,1307,355,309,124,-.76]]){
    add('stone-'+i,'多孔岩壳 '+(i+1),'远景',x-w-60,y-w-60,w*2+125,w*2+150,c=>{
      c.translate(x,y);c.rotate(a)
      c.filter='blur(9px)';c.globalAlpha=.55
      const g=v(c,0,-h,h,'#03172b','#175060','#031731','#082343')
      oval(c,0,0,w,h,g,'#102e48',8)
      oval(c,0,15,w*.94,h*.97,null,'#051b32',22)
      const r=rand(98+i)
      for(let j=0;j<11;j++){
        const angle=j*2.39,s=Math.sqrt(j/11)
        oval(c,s*Math.sin(angle)*w*.74,s*Math.cos(angle)*h*.65,17+r()*39,19+r()*42,'#001626','#0c384d',7,angle)
      }
      path(c,'M-'+.86*w+' '+.63*h+'q'+.72*w+' '+.76*h+' '+1.64*w+' 0',null,'#0c6072',19)
    })
  }
  add('refraction','湖面折光','光影',0,0,1920,1080,c=>{
    c.globalAlpha=.76
    mist(c,955,413,295,337,'#77d6ab')
    mist(c,833,647,390,325,'#05869b')
    mist(c,1016,676,274,365,'#61fff8')
    mist(c,860,877,708,277,'#08d9b8')
    mist(c,1212,655,259,210,'#0eeade')
    mist(c,563,854,480,207,'#06ae9c')
    let r=rand(9445)
    for(let i=0;i<236;i++){
      c.globalAlpha=.02+r()*.20
      mist(c,137+r()*1271,42+r()*1002,26+r()*125,12+r()*64,i%4?'#5bd5ba':'#0c456e')
    }
    c.globalAlpha=1
    // Layer translucent, independently seeded noise tiles at three physical scales.
    for(const [size,scale,weight] of [[151,2,.052],[67,7,.043],[37,24,.047]]){
      const sheet=canvasTile(size,size)
      const t=sheet.getContext('2d')
      const ink=t.createImageData(size,size)
      for(let j=0;j<ink.data.length;j+=4){
        const f=r()-.55
        ink.data[j]=f>0?151:2
        ink.data[j+1]=f>0?251:11
        ink.data[j+2]=f>0?233:43
        ink.data[j+3]=Math.abs(f)*weight*510
      }
      t.putImageData(ink,0,0)
      c.save()
      c.scale(scale,scale)
      c.fillStyle=c.createPattern(sheet,'repeat')
      c.fillRect(0,0,1920/scale,1080/scale)
      c.restore()
    }
    for(let i=0;i<64;i++){
      c.globalAlpha=.12+.24*r()
      mist(c,920+r()*467,445+r()*272,10+r()*60,19+r()*37,i%2?'#64ffb7':'#9cd7cc')
    }
    c.globalAlpha=1
    const g=c.createRadialGradient(1022,645,414,1022,645,1165)
    g.addColorStop(0,'#00121e00');g.addColorStop(1,'#00060693')
    path(c,'M0 0H1920V1080H0Z',g)
  })
  add('lakeside','岸边远草','植被',893,477,737,596,c=>{
    const r=rand(629)
    for(let i=0;i<24;i++){
      const x=990+r()*516
      c.save(); c.translate(x,1080-.68*(x-935)-r()*107)
      c.globalAlpha=.17+r()*.25
      c.rotate(.36*r())
      path(c,'M0 0Q12 -35 -18 -109Q16 -80 6 0','#43d3a3','#138794',3)
      for(let j=0;j<6;j++)oval(c,(-1)**j*11,-24-j*15,7,15,'#20d8a0','#086f80',2,(-1)**j*.95)
      c.restore()
    }
    for(let i=0;i<8;i++){
      c.globalAlpha=.21+.064*i
      moss(c,1050+66*i,996-41*i,105,92,93+i,['#45d8af','#127f91','#023548','#021422'],'#005161')
    }
  })
  add('high-moss','高处垂苔','植被',1278,0,239,261,c=>{
    c.translate(1382,86);c.rotate(-1.38)
    moss(c,-50,42,85,70,193,['#042855','#04163d','#001031','#000b20'],ink)
    moss(c,42,81,100,142,222,['#054937','#002338','#000d22','#020917'],'#000913')
  })
  add('shrine','湖畔神殿','建筑',1325,0,595,793,c=>{
    const p=pen(c)
    const body='M1354 780C1325 537 1345 156 1443 -10H1930V786Z'
    p(body,linear(c,1350,490,1849,139,['#106076','#061626','#0a2c34','#061619','#000102']),'#010808',8)
    c.clip(new Path2D(body))
    for(let j=0;j<6;j++){
      c.save()
      c.translate(-10+9*j,122-93*j)
      c.scale(1,1+.02*j)
      p('M1318 612C1425 172 1708 102 1972 248L1955 340C1751 188 1446 292 1318 612Z',linear(c,1382,474,1745,127,['#063b4b','#0f4049','#08242a','#061419','#020408']),'#000509',9)
      path(c,'M1345 538Q1534 97 1916 244Q1544 161 1345 538','#010c14b2')
      path(c,'M1347 550C1485 241 1799 122 1934 307Q1600 143 1347 550','#08313795')
      path(c,'M1476 342L1564 253L1515 318ZM1662 232L1764 222L1728 240','#30525731')
      c.restore()
    }
    p('M1377 756Q1439 465 1587 380Q1488 466 1428 756Z','#061524a7',ink,4)
    p('M1484 487Q1572 477 1596 524Q1662 539 1657 616M1738 314Q1723 355 1726 397',null,'#000008',7)
    p('M1426 756Q1593 561 1687 514L1689 528Q1586 566 1482 749','#061423','#03131c',4)
    c.globalAlpha=.62
    mist(c,1410,482,231,240,'#1a6b87')
    const r=rand(4902)
    for(let j=0;j<64;j++){
      c.globalAlpha=r()*.07
      oval(c,1344+r()*557,r()*747,8+r()*16,16+r()*50,'#317786',null,0,.63+r()*.76)
    }
  })
  add('arch','水蓝拱门','建筑',1598,314,262,468,(c,u,act,power=1)=>{
    const p=pen(c)
    p('M1660 750C1660 506 1683 399 1726 394Q1787 410 1822 750Z',linear(c,1654,423,1792,412,['#095675','#092033','#083144','#042126','#04202c']),'#01040a',6)
    p('M1687 727Q1691 482 1724 434Q1754 433 1804 727Z',v(c,0,432,722,'#000412','#081231','#103565','#185778','#09415a'),ink,5)
    c.save();c.clip(new Path2D('M1687 727Q1691 482 1724 434Q1754 433 1804 727Z'))
    c.globalAlpha=Math.min(1,.55+.25*power*wave(u))
    mist(c,1732,639,103,126,'#347cc0')
    c.restore()
    p('M1663 737L1683 725L1806 725L1824 738L1815 744L1829 759L1663 757L1675 743Z','#0a3039')
    p('M1673 743L1811 743M1793 660L1799 731',null,ink,4)
  },{glint:'映光'},{duration:4180})
  for(const [i,x,y,w,h] of [[0,1327,812,74,141],[1,1411,805,85,97],[2,1496,801,81,101],[3,1571,775,103,75],[4,1665,799,67,58]]){
    add('bank-bush-'+i,'门前蕨丛 '+(i+1),'植被',x-w-24,y-h-35,2*w+52,h+62,c=>{
      moss(c,x,y,w,h,41+i,i%2?['#094d62','#0a2743','#042342','#010718']:['#075739','#034935','#011829','#000919'],ink)
    })
  }
  for(const [i,x,y,s] of [[0,1405,772,-.29],[1,1438,777,.7],[2,1467,770,.42],[3,1497,762,1.1],[4,1517,768,-.7],[5,1561,774,-.41],[6,1606,763,.18]]){
    add('reed-'+i,'湖岸长叶 '+(i+1),'植被',x-75,y-176,149,190,(c,u,act,power=1)=>{
      c.translate(x,y);c.rotate(s*.25+.05*power*wave(u))
      c.scale(1,.75+.25*Math.abs(s))
      path(c,'M-8 3Q-12 -93 4 -152Q-3 -92 4 2Z',linear(c,-7,-60,4,-60,['#06111b','#005e44','#021625']),ink,3)
    },{sway:'风摇'},{duration:3560+i*250})
  }
  for(const [i,x] of [[0,596],[1,983]]){
    add('reflection-'+i,'桥墩倒影 '+(i+1),'水纹',x-36,802,72,284,(c,u,act,power=1)=>{
      c.translate(x,814);c.transform(1,0,.025*power*wave(u),1,0,0)
      path(c,'M-14 0H14V267H-14Z',v(c,0,0,270,'#02142691','#08343855','#06333c00'))
    },{ripple:'水纹'},{duration:4300+i*370})
  }
  add('roots','水边枯枝','植被',1004,854,186,226,c=>{
    const p=pen(c)
    p('M1040 1045Q1043 994 1094 974Q1139 983 1120 930Q1098 903 1126 884Q1140 886 1127 902Q1117 911 1133 919L1141 938L1150 931Q1140 896 1160 901L1163 932Q1165 949 1143 951Q1129 980 1111 987L1136 1043Z',v(c,0,883,1017,'#116369','#052539','#068378'),ink,3)
    p('M1101 1025Q1075 978 1059 1010Q1029 952 1055 983Q1065 992 1077 970Q1056 954 1078 950Q1101 967 1087 988L1118 1030','#075357','#03262d',3)
  })
  for(const [i,x,w] of [[0,380,398],[1,778,416],[2,1194,375],[3,1569,351]]){
    add('span-'+i,'卷叶栏杆桥段 '+(i+1),'建筑',x-12,740,w+30,96,c=>{
      const p=pen(c)
      c.translate(x,758)
      p('M0 66H'+w,null,ink,5)
      for(let n=0;n<3;n++){
        c.save()
        c.translate(n*w/3,0);c.scale(w/409,1)
        p('M7 20C23 16 24 44 43 45Q49 43 47 26Q45 14 35 21Q29 26 36 30Q42 30 39 26M19 18Q34 42 48 48Q58 58 48 66Q40 67 41 56Q42 53 46 58M129 20C113 16 112 44 93 45Q87 43 89 26Q91 14 101 21Q107 26 100 30Q94 30 97 26M117 18Q102 42 88 48Q78 58 88 66Q96 67 95 56Q94 53 90 58',null,ink,4)
        for(const j of [4,68,132]){
          c.save();c.translate(j,44)
          const k=j===68?1.2:.74
          oval(c,0,0,11*k,18,null,ink,3.6)
          p('M-'+10*k+' -7q'+10*k+' -3 '+20*k+' 0M-'+10*k+' 5q'+10*k+' 2 '+20*k+' 0',null,ink,3)
          c.restore()
        }
        c.restore()
      }
      const g=v(c,0,-2,21,'#287d7b','#054b51','#030616','#00070f')
      for(let j=0;j<3;j++){
        const a=j*w/3,z=a+w/3
        p('M'+a+' 0H'+z+'V20H'+a+'Z',g,'#020510',2.8)
        path(c,'M'+(a+4)+' 2H'+(z-4),null,'#7db59791',2)
      }
    })
  }
  for(const [i,x] of [[0,381],[1,778],[2,1195]]){
    add('pier-'+i,'桥墩 '+(i+1),'建筑',x-34,742,68,348,c=>{
      const p=pen(c)
      c.translate(x,750)
      p('M-13 52H14V335H-13Z',linear(c,-13,0,14,0,['#04514e','#030819','#000312','#05162a','#174649']))
      for(const [y,w,h] of [[0,20,10],[8,25,21],[30,22,14],[46,18,23]]){
        p('M-'+(w-3)+' '+y+'h'+(w*2-6)+'q4 0 4 6v'+(h-10)+'q0 5 -7 5h-'+(2*w-13)+'q-5 0 -5 -5v-'+(h-9)+'Z',v(c,0,y,y+h,'#296662','#062735','#011322','#000511'),ink,3)
        oval(c,-w*.65,y+5,4,3,'#3f938f6d')
      }
    })
  }
  add('brace','拱形铁架','建筑',1230,764,289,243,c=>{
    const p=pen(c)
    p('M1247 827Q1446 818 1483 964L1506 824Z','#030b15','#18463f',4)
    for(let i=0;i<3;i++){
      c.save();c.translate(1416+i*30,848+i*16+10*i*i)
      p('M15 0C13 -17 -16 -22 -19 -5Q-22 14 -1 11C16 8 -3 -9 -5 -1',null,'#226054',2)
      c.restore()
    }
    for (let j=0;j<3;j++){
      c.save();c.translate(1368+j*54,849+j*15);c.rotate(.39+j*.24)
      p('M1 -9Q26 -23 27 2Q26 15 16 12Q3 8 11 1Q16 -4 18 4M-18 0Q-6 -13 3 -2Q8 11 25 14',null,'#42716a',2.5)
      c.restore()
    }
    p('M1261 835Q1423 827 1482 972L1495 796L1396 830Q1450 848 1474 920',null,'#1c5952',3)
  })
  add('outcrop','桥头岩礁','地形',1448,754,472,326,c=>{
    const r=rand(390)
    path(c,'M1496 798Q1566 754 1920 760V1080H1484Z','#010413')
    for(let j=0;j<6;j++){
      for(let x=1500;x<1920;x+=38+r()*39){
        const y=778+j*32+r()*14
        oval(c,x,y,26+22*r(),9+r()*8,v(c,x,y-14,y+9,'#326759','#053438','#020613','#01010b'),'#010708',3.2,r()*.45-.27)
      }
    }
    for(const [x,y] of [[1505,816],[1513,884],[1508,951]]){
      oval(c,x,y,33,32,linear(c,x-29,y,x+17,y,['#08504b','#051232','#000210']),ink,4)
    }
  })
  add('water','乌恩之湖','水纹',-110,953,2030,127,(c,u,act,power=1)=>{
    path(c,'M0 1002H1920V1080H0Z',v(c,0,1002,1080,'#0396787e','#3da179df'))
    c.globalAlpha=.72
    mist(c,816,1006,868,19,'#96d99e')
    mist(c,879,1001,974,11,'#e8f8d2')
    c.globalAlpha=1
    const r=rand(2312)
    for(let j=0;j<23;j++){
      const x=144+r()*1431,y=1000+osc(u,power,r())*3
      oval(c,x,y,52+r()*119,.6+r()*1.6,'#bcffc152')
    }
    for(let j=0;j<17;j++){
      const x=94+r()*1450+osc(u,power,.23*j)*8,y=1009+r()*59
      glow(c,x,y,7+r()*33,8,'#c2efb13d')
    }
  },{ripple:'粼粼波光'},{duration:4300,link:'lake'})
  add('foam','泡沫','水纹',0,963,1558,155,(c,u,act,power=1)=>{
    const r=rand(155)
    for(const [i,x] of [51,63,89,148,319,405,417,427,576,631,641,698,707,792,1088,1156,1166,1233,1308,1373,1385,1470,1485].entries()){
      const q=i*.122, k=4+6*r()
      const X=x+11*osc(u,power,q),Y=1001+3*osc(u*2,power,q*2)+i%3
      const s=k*(.93+.19*osc(u,power,q))
      glow(c,X,Y,s*1.85,s*1.7,'#c7fbcee0')
      oval(c,X,Y,s,s*.94,'#41b28346','#dcffe09f',2.2)
      oval(c,X-s*.31,Y-s*.52,s*.33,s*.13,'#ffffffad',null,0,-.51)
    }
    for(let i=0;i<6;i++){
      const x=170+r()*1210+osc(u,power,.3*i)*25,y=1040+osc(u,power,i*.42)*20
      oval(c,x,y,9,8,null,'#ccff9226',4)
    }
  },{float:'气泡升降'},{duration:4300,link:'lake'})
  add('near-shore','近岸剪影','地形',1360,728,560,352,c=>{
    const r=rand(376)
    path(c,'M1416 1090Q1547 795 1920 770V1080Z','#000004')
    for(let i=0;i<220;i++){
      const x=1440+r()*480,y=1057-(x-1440)*.56+23*r()
      oval(c,x,y,6+r()*9,6+r()*20,'#000005',null,0,-.32-r())
    }
  })
  for(const [i,x,y] of [[0,1575,976],[1,1649,894],[2,1742,851],[3,1843,843],[4,1912,824]]){
    add('shore-moss-'+i,'近岸苔丛 '+(i+1),'植被',x-122,y-125,230,231,c=>{
      c.translate(x,y);c.rotate(-.52)
      moss(c,0,0,95,76,7824+i,i%2?['#155a40','#023c3c','#021622','#01040e']:['#083d41','#022439','#010912','#000008'],ink)
      const r=rand(i+854)
      for(let j=0;j<12;j++)glow(c,r()*131-69,-r()*66,5,6,'#7ce695')
    })
  }
  add('sentinel','苔藓骑士','角色',239,395,610,388,(c,u,action,power=1)=>{
    const p=pen(c), a=power*wave(u), jab=action==='thrust'?Math.min(power,1.08)*Math.pow((1-Math.cos(2*Math.PI*u))/2,4):0
    const shield=action==='block'?Math.min(power,1.22)*(.5-.5*Math.cos(2*Math.PI*u)):0
    const dx=-5*a+42*jab,dy=-2.4*a+10*jab+11*shield
    const shell=v(c,513,531,692,'#818781','#5d8293','#376591','#143859')
    p('M428 758Q422 719 '+(447+dx)+' '+(682+dy)+'L'+(465+dx)+' '+(693+dy)+'Q430 714 428 758Z','#000515')
    p('M506 756Q533 694 '+(482+dx)+' '+(678+dy)+'L'+(463+dx)+' '+(692+dy)+'Q515 699 506 756Z','#000515')
    c.translate(dx,dy)
    c.save()
    const reach=165*jab,lift=-56*Math.sin(Math.PI*jab)-20*shield+6*jab
    p('M419 591L'+(390+reach)+' '+(611+lift)+'L'+(405+reach)+' '+(625+lift)+'L437 622Z',ink)
    c.translate(reach,lift)
    spin(c,396,612,.029*a-2.265*jab-.21*shield)
    p('M407 612L373 644L364 642L292 748L384 655L381 648L412 628Z',linear(c,289,723,364,742,['#3c6c86','#5495a1','#32668e']))
    p('M385 608L372 644L400 621Z','#020915')
    c.restore()
    c.save()
    spin(c,458,665,.027*a+.168*jab)
    p('M399 628Q432 697 469 700L490 674L504 617Z','#2384a4')
    p('M417 668Q442 704 487 677',null)
    p('M425 542C406 588 370 591 388 606Q379 639 392 629Q393 655 405 649Q412 673 427 665Q442 685 450 673Q454 678 458 668Q472 674 480 655Q490 668 503 637Q501 654 511 629Q532 640 515 576Q498 566 490 551Z',v(c,417,549,685,'#c5dbc0','#9ed6c3','#6dc3b4','#439aa3'),ink,4)
    c.save()
    spin(c,448,550,.049*a+.08*jab)
    c.save()
    spin(c,455,506,.076*power*wave(u*2))
    p('M469 509C476 489 461 485 459 491Q453 478 444 484Q430 473 425 481Q400 463 408 486Q415 498 440 501Z','#9cceba')
    p('M441 511Q421 516 417 507Q403 516 400 505Q388 511 384 501Q371 505 367 488Q371 482 385 490Q398 479 406 489Q416 482 424 494Q431 489 441 511Z','#aaddc6')
    c.restore()
    p('M425 549Q431 539 436 511Q441 499 460 504Q477 506 482 531L494 559Q484 558 477 549C468 575 443 569 425 549Z',linear(c,433,512,471,567,['#51b8b8','#3a949e','#469bad']),ink,4)
    oval(c,461,545,7.3,13,'#030921',null,0,.16+.08*a)
    c.restore()
    c.restore()
    c.translate(13*jab+9*shield,-48*jab-16*shield)
    spin(c,532,612,-.048*a-.29*jab+.33*shield)
    p('M513 532Q513 553 517 606L542 688C561 703 574 585 513 532Z',shell,ink,4)
    p('M515 600Q520 564 539 564M524 636Q539 597 555 601M538 685Q540 651 556 644',null,ink,3.5)
    p('M519 544Q545 575 551 642',null,'#bae6cc97',3.5)
  },{guard:'警戒',thrust:'突刺',block:'举盾'},{duration:2550,frames:30})
  add('lake-fly','湖面飞虫','动物',447,8,717,403,(c,u,action,power=1)=>{
    const p=pen(c), a=power*wave(u), dart=action==='dart'?power*(1-Math.cos(Math.PI*2*u)):0
    c.translate(17*a+36*dart,13*power*wave(u*2)-13*dart)
    spin(c,890,243,.025*a-.06*dart)
    c.save()
    spin(c,793,242,.07*a)
    p('M839 242Q756 244 670 243Q624 247 571 229Q582 226 657 233L838 239Z','#367d81')
    c.restore()
    for(const [i,wing] of [
      'M935 244Q913 159 842 154Q883 163 925 246Z',
      'M916 240Q847 152 776 167Q813 165 833 174Q801 173 796 177Q839 174 901 244Z',
      'M896 240Q793 175 737 197Q780 194 799 202Q772 197 747 214Q781 194 871 244Z',
      'M864 242Q766 196 716 239Q747 221 839 242Z'
    ].entries()){
      c.save()
      spin(c,921-i*23,244,(-.14+i*.03)*osc(u*4,power,i*.015))
      p(wing,linear(c,785,163,882,244,['#56a59a','#cae0d2','#94bcb3','#65a39f']),ink,3.4)
      c.restore()
    }
    for(let j=0;j<4;j++){
      c.save()
      c.translate(889+j*13,253+j*2);c.rotate(.054*osc(u*3,power,j*.1)-j*.049)
      p('M0 0Q-41 8 -56 3Q-76 6 -100 16Q-75 8 -52 9Q-34 2 0 7Z','#358887')
      c.restore()
    }
    p('M830 242Q851 230 883 242Q890 232 910 240Q918 229 931 238Q952 236 969 249C948 262 897 265 857 254Q835 252 830 242Z',v(c,861,234,260,'#27777b','#025566','#184954'))
    p('M838 244L964 251M862 237L853 247L875 257M894 237L886 249L901 262M927 237L919 250L927 259M950 241L944 251L950 257',null,ink,3)
  },{beat:'振翅',dart:'疾飞'},{duration:2650,frames:32})
  add('loose-leaves','被扬起的叶片','植被',750,612,235,181,(c,u,act,power=1)=>{
    for(const [i,x,y,a] of [[0,820,702,-.71],[1,842,696,-.74],[2,867,699,.97],[3,859,724,.84],[4,889,740,-.73],[5,875,748,-1.18],[6,845,754,-.5],[7,913,756,-1.27]]){
      c.save();c.translate(x+16*osc(u,power,i*.25),y-22*power*(.5-.5*Math.cos(2*Math.PI*u)));c.rotate(a+osc(u*2,power,i*.21)*.38)
      path(c,'M0 12Q-11 0 -2 -12Q7 -10 0 12Z','#0b8578',ink,3)
      c.restore()
    }
  },{drift:'翻飞'},{duration:1940})
  for(const [i,x,y,s] of [[0,212,335,5],[1,249,175,8],[2,498,748,12],[3,580,625,3],[4,731,688,4],[5,1020,486,7],[6,1131,652,5],[7,1286,65,4],[8,1286,559,4],[9,1445,881,9],[10,1659,416,11],[11,1688,577,6],[12,1828,512,7]]){
    add('spore-'+i,'发光孢子 '+(i+1),'光影',x-69,y-69,138,138,(c,u,act,power=1)=>{
      c.translate(x+19*power*wave(u),y+19*power*wave(u*2))
      c.globalAlpha=Math.min(1,.78+.21*osc(u*2,power,.2*i))
      const f=s*(1+.16*power*wave(u*3))
      mist(c,0,0,2.1*s,2.1*s,'#a4f593')
      for(let j=0;j<12;j++)oval(c,0,0,f*.19,f,'#d9ff91ba',null,0,j*.262)
      oval(c,0,0,f*.41,f*.39,'#ffffff')
    },{float:'发光漂浮'},{duration:4330+i*227})
  }
}
