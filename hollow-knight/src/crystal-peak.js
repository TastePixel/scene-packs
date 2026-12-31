// 按第 04 张的斜向矿道、晶簇折射和背光拆分。晶体各自使用尖端和底座确定轴线。
scenes['crystal-peak'] = function(add) {
  const ink='#080620', tau=2*Math.PI
  function turn(c,x,y,a) {
    c.translate(x,y)
    c.rotate(a)
    c.translate(-x,-y)
  }
  function vein(c,x,y,bx,h,w,tone,highlight,alpha) {
    const rnd=rand(x*13+y*97)
    c.save()
    c.translate(x,y)
    c.rotate(Math.atan2(x-bx,h))
    c.scale(w,Math.hypot(bx-x,h))
    const hip=.23+.22*rnd(), spine=rnd()*.54-.27, left=-.55+rnd()*.14,right=.56-rnd()*.1
    path(c,`M0 0 L${left} ${hip} L${left} 1.28 L${right} 1.28 L${right} ${hip*.93} Z`,linear(c,0,0,.25,1,[highlight,tone,tone]))
    c.globalAlpha*=alpha
    path(c,`M0 0 L${left} ${hip} L${spine} ${hip*.72} L${spine} 1.3 L${right} 1.3 L${right} ${hip*.93} Z`,
      linear(c,-.42,.15,.22,.8,[highlight,'#ffffff3c','#2a086c76']))
    path(c,`M${left} ${hip} L${spine} ${hip*.72} L${right} ${hip*.93} L${right} .88 L${spine} .83 Z`,'#30076350')
    path(c,`M${right} ${hip*.93} L${spine} ${hip*.72} L${spine+.09} .89 L${right} .97 Z`,'#ffffff28')
    path(c,`M0 0 L${left} ${hip} L${left} 1 L${left+.023} .71 L${left+.016} ${hip} Z`,highlight)
    path(c,`M${right} ${hip*.93} L0 0 L${right-.026} ${hip*.93} L${right} 1 Z`,'#fffefc88')
    c.restore()
  }
  function crawler() {
    add('miner','水晶矿工','角色',1718,430,196,211,(c,u,a,power=1)=>{
      const t=Math.sin(u*tau)*power, brace=Math.sin(u*Math.PI)**2*power
      const ready=a==='swing'?brace:brace*.23
      path(c,'M1806 615 Q1811 597 1828 595 L1836 611 L1855 621 Q1819 617 1806 615 Z',ink)
      c.translate(0,t*3+ready*6)
      turn(c,1824,597,-.18*ready)
      path(c,'M1785 535 Q1790 480 1831 487 Q1883 492 1883 553 Q1882 597 1835 606 Q1774 600 1785 535 Z',
        linear(c,1826,486,1823,601,['#34345e','#444978','#302c56','#504974']),ink,4)
      path(c,'M1792 511 Q1810 500 1858 511 Q1858 535 1821 539 Q1781 542 1792 511 Z',
        linear(c,1831,496,1821,540,['#605479','#a698b4']),ink,3.7)
      for(const [x,y,w] of [[1803,516,5],[1829,518,10]]){
        oval(c,x,y,w,10-1*ready,ink,null,0,.32)
        oval(c,x-1,y,2,2.3,'#fccfae')
        glow(c,x-1,y,5,6,'#ff755559')
      }
      path(c,'M1783 548 Q1831 584 1881 543 M1789 580 Q1828 612 1875 575 M1856 512 C1877 531 1856 606 1821 605 M1790 508 Q1849 497 1876 525',null,ink,4)
      path(c,'M1787 524 Q1791 478 1836 490 Q1868 498 1875 524 Q1838 500 1787 524 Z','#36315c',ink,3.6)
      path(c,'M1792 517 Q1810 501 1839 504',null,'#766fa0',3)
      path(c,'M1837 595 Q1849 590 1851 574 L1842 562 L1825 567 Z',ink)
    },{swing:'挥镐蓄力',idle:'站立呼吸'},{duration:2200,link:'miner'})
    add('pick','矿镐','道具',1653,407,250,233,(c,u,a,power=1)=>{
      const r=Math.sin(u*Math.PI)**2*power, t=Math.sin(u*tau)*power
      c.translate(1.5*r,3*t+5*r)
      turn(c,1834,571,Math.min(1.21,r)*(a==='swing'?1.02:.09)-.09*t)
      path(c,'M1769 542 L1772 531 L1845 574 Q1854 578 1845 581 Z','#716998',ink,4)
      path(c,'M1728 563 Q1740 530 1782 532 Q1771 538 1777 549 Q1756 537 1728 563 Z',
        linear(c,1752,533,1758,557,['#9c96bd','#5f527d']),ink,3.5)
      path(c,'M1829 571 q6 -8 16 -6 q6 6 -2 11 Z',ink)
    },{swing:'举镐',idle:'握镐'},{duration:2200,link:'miner'})
    add('helmet','矿工头灯','道具',1671,384,262,210,(c,u,a,power=1)=>{
      const t=Math.sin(u*tau)*power, r=Math.sin(u*Math.PI)**2*power*(a==='swing'?1:.23)
      c.translate(0,t*3+r*6)
      turn(c,1824,597,-.18*r)
      glow(c,1823,479,83,84,'#dcbbff4f')
      oval(c,1823,479,21,20,linear(c,1804,471,1837,487,['#383460','#9e90bd','#554774']),ink,3)
      oval(c,1823,479,16,16,'#3a3261')
      path(c,'M1815 474 Q1820 480 1823 479 L1831 474 Q1826 488 1821 485 Z','#efeaff','#dcd4f3',1.4)
      glow(c,1823,477,34,30,'#fff2fc49')
    },{swing:'头灯跟随',idle:'微光'},{duration:2200,link:'miner'})
  }
  function insect() {
    add('crystal-wings','水晶猎虫 · 翼影','角色',1211,29,258,258,(c,u,a,power=1)=>{
      const t=Math.sin(tau*u)*power
      c.translate(4*t,12*t)
      c.filter='blur(3px)'
      turn(c,1318,205,.12*Math.sin(u*tau*4)*power)
      for(let i=0;i<5;i++){
        turn(c,1318,205,.085)
        path(c,'M1312 205 Q1316 144 1361 117 Q1372 145 1329 207 Z',
          linear(c,1314,200,1352,116,['#e2c4f938','#e9c9f824','#c9abe506']))
      }
    },{fly:'振翼'},{duration:1750,link:'hunter'})
    add('crystal-fly','水晶猎虫','角色',1190,79,249,260,(c,u,a,power=1)=>{
      const t=Math.sin(u*tau)*power
      c.translate(t*4,t*12)
      turn(c,1315,201,a==='dip'?.44*(1-Math.cos(u*tau))*power:t*.08)
      path(c,'M1282 194 Q1266 186 1279 157 Q1293 159 1302 192 Z','#938db4',ink,3)
      path(c,'M1276 213 Q1278 187 1295 186 Q1273 176 1304 143 Q1324 193 1312 213 L1301 236 L1276 226 Z',
        linear(c,1281,189,1318,183,['#8b80a3','#2a3352','#1d2543']),ink,4)
      path(c,'M1283 188 Q1301 190 1316 208 L1345 202 Q1357 205 1346 229 L1326 240 L1294 235 L1275 225 Q1288 207 1316 208',null,ink,4)
      path(c,'M1277 216 Q1277 194 1290 194 Q1298 196 1292 210 Z',ink)
      path(c,'M1278 227 L1260 244 L1289 252 L1286 279 L1308 272 L1316 265 L1328 279 L1333 266 L1349 275 L1351 244 L1359 244 L1354 225 L1344 228 L1336 217 L1314 226 L1300 222 Z',
        linear(c,1270,243,1357,237,['#eab7e9','#ecd2fc','#ac7cc9','#ffc9f6']),'#f2d7ff',3)
      for(const s of [
        'M1286 278 L1289 249 L1300 228 L1316 232 L1325 244 L1308 272 Z',
        'M1316 232 L1337 218 L1347 250 L1333 267 Z',
        'M1270 243 L1289 249 L1300 228 L1281 229 Z',
        'M1316 265 L1325 244 L1333 267 L1328 279 Z'
      ]) path(c,s,'#8a61bd73','#f2dbff',2.4)
      glow(c,1306,246,60,49,'#ffe4ff77')
    },{fly:'悬停',dip:'侧身'},{duration:1750,link:'hunter'})
  }
  add('geode','紫晶矿洞','地形',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,465,0,660,1080,['#0a0b35','#402074','#8b51b4','#8d48af','#44136c'])
    c.fillRect(0,0,1920,1080)
    glow(c,879,542,766,800,'#dc84fcb8')
    glow(c,486,682,653,646,'#ea92ff9f')
    glow(c,102,113,790,413,'#01031b79')
    const rnd=rand(912)
    c.filter='blur(8px)'
    for(let i=0;i<32;i++) {
      const x=1258*rnd()+15, y=440+rnd()*478
      vein(c,x,y,x-300+rnd()*514,655,65+rnd()*127,'#421677a1','#ffc2f889',.5)
    }
    for(const [x,y,bx,h,w] of [[839,12,663,830,280],[935,78,805,870,330],[834,236,1180,1088,403],[386,379,35,723,164],[172,435,233,556,166],[550,413,568,882,261],[1015,182,920,771,191],[1155,362,973,793,278]]){
      vein(c,x,y,bx,h,w,'#b873dc69','#ef9cebba',.32)
    }
    for(let i=0;i<19;i++){
      const x=89+rnd()*1042,y=524+rnd()*512
      path(c,`M${x} ${y} l-85 302 l14 -156 l-55 45 Z`,'#33116e64')
    }
    for(let i=0;i<12;i++){
      const x=741+rnd()*498,y=671+rnd()*330
      path(c,`M${x} ${y} l-37 247 l-44 192 l27 -272 Z`,'#6826887d')
    }
    glow(c,1043,797,570,495,'#f0b9ff8a')
    glow(c,745,578,550,565,'#fff7ff85')
    glow(c,627,814,396,398,'#faaffe75')
    glow(c,187,663,314,393,'#fcafff5a')
    glow(c,883,171,305,537,'#e5aaef3d')
  })
  add('mine-shadow','洞穴阴影','地形',0,0,586,906,c=>{
    c.filter='blur(9px)'
    path(c,'M0 0 H372 L417 139 L341 161 L311 305 L291 421 L219 498 L171 427 L148 526 L83 675 L0 778 Z',
      linear(c,88,0,308,626,['#010123','#26155ec9','#27135364','#40228227']))
    const rnd=rand(431)
    for(let i=0;i<15;i++){
      const x=rnd()*363,y=146+rnd()*454
      path(c,`M${x} ${y} l-32 -85 l16 -167 l72 66 l-33 143 Z`,'#10044754')
    }
  })
  for(const [i,[x,y,w,h,a]] of [[573,517,110,933,-.437],[817,306,89,599,-.33],[1134,128,88,486,-.437]].entries()) {
    const size=i===0?[42,0,1089,1080]:i===1?[381,0,919,1030]:[802,0,804,800]
    add('shaft-'+i,'矿井天光 '+(i+1),'特效',...size,c=>{
      c.translate(x,y)
      c.rotate(a)
      c.filter='blur(22px)'
      const band=linear(c,-w,0,w,0,i===0?['#dff7dc1c','#ffffecd9','#f2f7efef','#fafdffbe','#f8fcff16']:['#fef9eb03','#fffbfb66','#e2d9fc54','#daedfb55','#f8fcff05'])
      path(c,`M${-w*.65} ${-h} L${w*.6} ${-h} L${w*1.3} ${h} L${-w*1.3} ${h} Z`,band)
      glow(c,0,0,w*1.2,h*.94,i===0?'#f8fcff8a':'#f8fcff3c')
    })
  }
  add('cliff','矿道右壁','地形',884,0,1036,1080,c=>{
    c.filter='blur(13px)'
    path(c,'M1127 -35 L1154 179 L1123 245 L1164 321 L1152 367 L1191 416 L1153 450 L1225 555 L1253 609 L1223 683 L1278 808 L1219 998 L1157 1100 H1951 V-35 Z',
      linear(c,1177,583,1800,351,['#5433817b','#231752','#0b0827','#030116']))
    const rnd=rand(975)
    for(let i=0;i<68;i++){
      const y=55+rnd()*955,x=1197+y*.13+rnd()*216
      oval(c,x,y,19+rnd()*52,35+rnd()*82,i%3?'#22144f91':'#6c4fad60',null,0,.41)
    }
    c.filter='none'
    path(c,'M1298 0 Q1320 89 1351 168 L1312 285 L1346 320 L1345 437 L1368 476 L1409 566 L1437 700 L1539 859 H1920 V0 Z',
      linear(c,1301,289,1791,201,['#180d3e81','#100a30bd','#06051ded']))
    for(let i=0;i<20;i++){
      const y=rnd()*614,x=1302+y*.15+Math.sin(y*.03)*7
      path(c,`M${x} ${y} l16 -12 l26 35 l-17 17 l-16 -3 Z`,'#40367557','#0c063241',2)
    }
    glow(c,1366,413,463,355,'#493c897f')
  })
  add('mine-timber','矿井枕木','建筑',1450,0,470,683,c=>{
    const rnd=rand(324)
    for(const y of [51,133,237,324,412,480,559]){
      const x=1517+rnd()*28
      path(c,`M${x} ${y} L1920 ${y+6} V${y+34} L${x} ${y+29} Z`,
        linear(c,x,y,x,y+26,['#28153d','#0e0a25','#1b0f34']),'#09041f',3)
      path(c,`M${x+4} ${y+6} l268 6 M${x+18} ${y+17} l47 5`,null,'#5231615e',2)
    }
    path(c,'M1502 -25 Q1577 264 1576 644 L1618 642 Q1612 326 1543 -23 Z',
      linear(c,1533,334,1600,324,['#110727','#462865','#1c0e36','#231233']),ink,4)
    path(c,'M1530 12 Q1594 323 1598 616 M1548 144 Q1572 293 1574 394',null,'#67317677',3)
    path(c,'M1813 -20 L1843 76 L1826 88 L1835 119 L1856 118 L1920 329 V-20 Z M1858 158 L1872 199 L1860 202 L1870 229 H1890 V174 Z','#02010b')
    glow(c,1701,542,316,345,'#552a883f')
  })
  for(const [i,[x,h,w]] of [[1466,115,39],[1535,50,20],[1589,92,34],[1633,13,14]].entries()){
    add('stalactite-'+i,'垂落岩锥 '+(i+1),'地形',x-w,0,2*w,142,c=>{
      c.translate(x,0)
      path(c,`M${-w*.65} -9 L${w*.55} -9 L${w*.33} ${h*.46} L13 ${h} L4 ${h*.54} Z`,
        linear(c,0,0,w,0,['#110732','#23134d','#090626']),ink,4)
    })
  }
  add('lantern','矿道壁灯','道具',1291,193,363,387,(c,u,a,power=1)=>{
    path(c,'M1555 327 Q1472 275 1464 364 Q1466 394 1491 367 Q1508 361 1490 350 Q1480 354 1489 360 M1553 321 L1543 347 Q1499 288 1468 350',null,'#51457b90',3)
    oval(c,1494,392,20,20,'#ad91a68c')
    path(c,'M1477 389 L1484 398 L1504 386 L1489 390 Z','#c5b7d199')
    glow(c,1494,392,159,158,'#82b1e55c')
    glow(c,1494,392,65+9*Math.sin(tau*u)*power,66+9*Math.sin(tau*u)*power,'#fffbe64c')
  },{dim:'忽明忽暗'},{duration:3000})
  insect()
  add('mine-cart','倾倒的矿车','道具',1687,451,233,184,c=>{
    path(c,'M1703 557 Q1745 439 1897 461 L1930 477 L1930 650 Q1826 612 1765 613 Z',linear(c,1701,518,1893,553,['#211145','#140e36','#090524']),'#0c0623',5)
    path(c,'M1705 557 Q1745 451 1867 460 M1718 545 Q1717 501 1765 480 L1731 500 L1701 496 Q1719 471 1764 477',null,'#271951',6)
    glow(c,1824,559,111,129,'#66499146')
  })
  crawler()
  add('ledge','右侧矿台','地形',1508,598,412,482,c=>{
    c.fillStyle='#000106'
    c.fillRect(1545,631,375,449)
    const rnd=rand(482)
    for(let j=0;j<5;j++)for(let i=0;i<13;i++){
      const x=1569+i*31-rnd()*12,y=651+j*19-rnd()*9
      oval(c,x,y,17+rnd()*16,21,
        linear(c,x,y-21,x+3,y+18,[j?'#211952':'#55407a','#110934','#010110','#000004']),ink,4,.5-rnd())
    }
    path(c,'M1568 658 Q1584 755 1815 685 L1920 717 L1920 1080 L1542 1080 L1542 633 Z',
      linear(c,1571,675,1743,793,['#05020d58','#000006','#000']))
    for(let i=0;i<9;i++){
      const x=1559+8*Math.sin(i*1.4),y=675+i*29
      oval(c,x,y,18,26,linear(c,x-16,y,x+12,y,['#432a64','#0c0420','#010008']),ink,3,-.2)
    }
    for(let i=0;i<20;i++){
      const x=1721+rnd()*158,y=741+rnd()*330
      path(c,`M${x} ${y} l-47 -29 l19 42 l-30 -12 l20 29 l-32 1 l22 18 Z`,
        linear(c,x-28,y-30,x+3,y+7,['#5d2374','#240a35','#000005']))
    }
  })
  add('rails','悬空断轨','道具',1300,576,620,166,c=>{
    for(const [x,y,l] of [[1374,670,21],[1405,651,94],[1432,633,88],[1466,614,71],[1504,609,70]]){
      const arch=`M${x} ${y} q${l*.3} 38 ${l} ${l*.32}`
      path(c,arch,null,'#020016',12)
      path(c,arch,null,'#1b1454',6)
    }
    path(c,'M1324 681 C1378 678 1414 615 1486 608 Q1501 603 1578 619 L1926 617 V634 H1534 Q1462 596 1368 685 L1331 694 Z',
      linear(c,1422,613,1427,693,['#1c1857','#050523','#1c1651']),ink,5)
    path(c,'M1407 697 Q1453 706 1523 641 Q1545 622 1595 628 L1924 626 V638 L1555 640 Q1489 698 1434 713 L1409 712 Z',
      linear(c,1481,627,1515,703,['#30204b','#090924','#251642']),ink,4)
    path(c,'M1332 682 C1377 682 1424 610 1483 611 M1413 700 Q1456 706 1529 640 M1545 631 L1919 629',null,'#56427e82',3)
    oval(c,1698,619,16,12,'#171346',ink,3)
    path(c,'M1673 629 Q1688 581 1715 624 M1686 625 Q1693 579 1703 624',null,ink,4)
  })
  const peaks=[
    [75,730,104,78],[20,817,-4,59],[148,825,27,104],[180,864,202,111],[298,906,52,114],[29,978,91,62],[307,920,297,56],[258,1003,170,76],
    [550,805,369,198],[461,944,401,133],[646,934,478,129],[419,1012,316,84],[263,989,220,58],[605,1002,537,81],
    [737,954,827,96],[826,882,844,139],[863,982,818,74],[959,992,1043,110],[1041,972,1029,95],[1072,963,1134,65],[1125,936,1241,132],
    [1210,812,1339,173],[1391,821,1466,131],[1377,897,1309,94],[1387,855,1425,89],[1565,787,1516,172],[1555,926,1552,89],[1602,1009,1746,72],[1741,1015,1773,67],[1802,1047,1803,42]
  ]
  peaks.forEach(([x,y,bx,w],i)=>{
    const pale= x<1190 && x>330, right=x>1280
    const h=1112-y
    const hi=pale?'#fff5ffea':right?'#e0b5c89c':'#ffccd7d1'
    const low=pale?'#e691d38a':right?'#341969d1':'#8e438ccc'
    const x0=Math.min(x,bx)-w*1.1-17
    add('crystal-'+i,'前景晶柱 '+(i+1),'地形',x0,y-5,Math.abs(x-bx)+w*2.2+34,1089-y,c=>{
      c.globalAlpha=.9
      vein(c,x,y,bx,h,w,low,hi,.76)
    })
  })
  add('refraction','晶簇反射','特效',0,610,1650,470,c=>{
    glow(c,573,972,459,326,'#fff3ffb7')
    glow(c,814,1045,286,246,'#fff7ffc2')
    glow(c,301,984,301,243,'#eac6ff86')
    glow(c,1104,980,254,326,'#ffe0f7ac')
    glow(c,1420,976,227,292,'#cd9feb39')
  })
  add('mineral-haze','矿尘与漫反射','特效',0,0,1590,1080,c=>{
    const dust=rand(657)
    glow(c,317,154,385,218,'#596cb121')
    glow(c,649,323,429,269,'#bd57f338')
    glow(c,834,881,285,400,'#fffafc55')
    for(let j=0;j<5700;j++){
      const x=dust()*1420,y=dust()*1080,r=1+3*dust()
      oval(c,x,y,r,r,dust()<.55?'#ffe2fd05':'#6b359805')
    }
  })
  for(const [i,[x,y]] of [[506,226],[458,392],[322,303],[15,116],[620,52],[754,960]].entries()){
    add('glint-'+i,'折射光屑 '+(i+1),'特效',x-48,y-82,96,164,(c,u,a,power=1)=>{
      const s=Math.sin(tau*u)*power
      c.translate(x+6*s,y+19*s)
      c.rotate(.46+s*.19)
      const r=i===0?23:i===1?12:3
      oval(c,0,0,r*.13,r,'#fbd4ffa8')
      glow(c,0,0,r*.7,1.48*r,'#efcbfa78')
    },{wander:'折射漂移'},{duration:2900+i*200})
  }
}
