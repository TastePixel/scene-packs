// Coordinates follow the grassy lip of the island, with the waterline at y=648.
scenes['waterfall-pool']=add=>{
  const tau=2*Math.PI, {sin,cos}=Math
  const wash=(c,y,b,...colors)=>linear(c,0,y,0,b,colors)
  function fern(c,x,y,w,h,col,seed,lean=0){
    const r=rand(seed)
    for(let i=0;i<w/1.8;i++){
      const a=x+(r()-.5)*w,l=h*(.2+.8*r()),s=lean*l+(r()-.5)*l*.48
      c.beginPath();c.moveTo(a-3,y)
      c.bezierCurveTo(a+s*.75,y-l*.4,a+s*.3-4,y-l*.7,a+s,y-l)
      c.quadraticCurveTo(a+s*.48+6,y-l*.56,a+3,y)
      c.fillStyle=col[i%col.length];c.fill()
    }
  }
  function stone(c,d,box,fill,seed){
    const [x,y,w,h]=box,r=rand(seed)
    path(c,d,fill)
    surface(c,d,x,y,w,h,seed,.74)
    const boundary=new Path2D(d)
    // Chipped ledges, kept on the same layer as the rock.
    c.save();c.resetTransform()
    const chips=[]
    for(let i=0;i<w*h/33;i++){
      const a=x+r()*w,b=y+r()*h,s=4+r()*15
      if(c.isPointInPath(boundary,a,b)&&(!c.isPointInPath(boundary,a+s,b+s)||!c.isPointInPath(boundary,a-s,b-s))){
        chips.push([a,b,s])
      }
    }
    c.restore()
    for(const [a,b,s] of chips){
      c.save();c.translate(a,b);c.rotate(r()*2);c.scale(s,s*(.31+.56*r()))
      path(c,"M-1 0L-.47 -.66L.36 -.81L1 -.1L.69 .68L-.41 .6Z",b>630?"#031d1df0":b<420?"#211a0ebf":"#25330999")
      path(c,"M-1 0L-.47 -.66L.36 -.81L.1 -.45Z","#93b69c0e");c.restore()
    }
    c.save();c.clip(new Path2D(d))
    for(let j=0;j<3;j++){
      const size=28/Math.pow(2.3,j)
      for(let i=0;i<w*h/size/size*.8;i++){
        const a=x+w*r(),b=y+h*r(),s=(.3+r())*size
        c.save();c.translate(a,b);c.rotate((r()-.5)*1.5);c.scale(s,s*(.4+.5*r()))
        path(c,'M-1 0L-.57 -.69L.22 -.94L.78 -.53L1 .24L.3 .63L-.48 .58Z',r()>.55?'#79b4a406':'#00050922')
        path(c,'M-.98 0L-.54 -.68L.31 -.81L-.29 -.5Z','#c3e3ac05')
        c.restore()
      }
    }
    c.restore()
  }
  function meadow(c,pts,seed){
    const r=rand(seed)
    for(let j=1;j<pts.length;j++){
      const [x,y]=pts[j-1],[a,b]=pts[j]
      for(let row=5;row>=0;row--){
        for(let i=0;i<a-x;i+=.7){
          const u=x+i,v=y+i*(b-y)/(a-x)+row*5+r()*6+sin(u*.1)*1.3
          const pal=[['#f3eca3','#ffffbb','#b2c548','#e6e889'],['#adc335','#bfbc32','#7c9321','#b7b433'],['#86911a','#6d7714','#414f01','#647d0b'],['#44510c','#415907','#2c4905','#5f740a'],['#213908','#293608','#394b0a','#172c08'],['#142107','#25350b','#112808','#0f1805']]
          oval(c,u,v,r()*9+.4,r()*3+.2,pal[row][r()*4|0],null,0,(r()-.5)*1.65)
          if(!row&&r()<.1){
            const s=2+r()*8
            path(c,'M'+u+' '+v+'q-1 -3 '+(r()*6-3)+' -'+s,null,'#eee395',.8)
            glow(c,u,v-s,8,7,'#fff8dc85')
            oval(c,u,v-s,2,.9,r()<.5?'#fffdf3':'#ffc3fd')
          }
        }
      }
    }
  }
  add('canopy','霭中天光','远景',0,0,1920,650,c=>{
    c.fillStyle=linear(c,0,0,1920,100,['#141c0b','#425125','#79d9df','#b0dca0','#a5c8c8','#808869','#3d7a20','#193514','#0f1003'])
    c.fillRect(0,0,1920,650)
    glow(c,813,487,648,463,'#88ffef')
    glow(c,972,64,375,591,'#fffecdce')
    glow(c,65,316,172,371,'#ffc55da8')
    glow(c,790,389,247,225,'#c7ffff9c')
    const r=rand(79)
    for(let i=0;i<58;i++){
      const x=r()*1470,y=r()*658
      glow(c,x,y,r()*160+24,r()*110+15,r()>.5?'#edff9f40':'#32815332')
    }
  })
  const wood=[
    'M561 -30Q574 244 539 362L497 561L390 545L358 -30Z',
    'M734 -10Q762 74 747 157Q677 141 658 81Q654 153 749 174Q766 362 728 565L782 568L806 283Q839 257 904 323Q904 275 805 262Q760 195 789 -10Z',
    'M994 -15Q965 242 879 500L827 564L914 544L1004 236Q1068 156 1047 -45Z',
    'M1139 -26L1136 142Q1126 417 1017 538L1131 522L1234 -52Z'
  ]
  wood.forEach((d,i)=>{
    const [x,w]=[[330,270],[620,312],[767,330],[967,335]][i]
    add('mist-trunk-'+i,'雾中树干 '+(i+1),'远景',x,0,w,595,c=>{
      c.filter='blur('+(i===1?4:10)+'px)'
      path(c,d,wash(c,15,565,'#1046268d','#155d35a0','#45997829'))
    })
  })
  for(const [i,x,y,w,h] of [[1,496,299,260,167],[2,1082,366,290,120],[3,1132,252,220,171],[4,493,171,38,61]]){
    add('draped-'+i,'悬苔横枝 '+i,'植被',x-13,y-93,w+29,h+118,c=>{
      const r=rand(i*651),col=i===1?'#306726':'#455f25a8'
      c.filter='blur(2px)'
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.37,y-10,x+w*.48,y+10,x+w,i===3?y-75:y+9);c.strokeStyle=col;c.lineWidth=14;c.stroke()
      c.filter='none'
      for(let j=0;j<w*.8;j++){
        const t=r(),a=x+w*t,b=y+(i===3?-74*t*t:11*t)+r()*5,l=r()*(.3+.7*Math.abs(sin(t*7)))*h
        c.globalAlpha=.1+r()*.44
        path(c,'M'+a+' '+b+'q-8 9 '+(r()*12-5)+' '+l+'l5 -'+l+'Z',r()<.3?'#809739':col)
      }
    })
  }
  add('sun-shafts','林隙光束','光影',397,0,1080,707,c=>{
    c.save();c.transform(1,0,-.42,1,0,0)
    for(const [a,w,cl] of [[770,90,'#78eaf783'],[866,44,'#ffffd284'],[1020,100,'#fffcce89'],[1131,97,'#f4ffff85'],[1360,101,'#ebef9b60']]){
      c.fillStyle=linear(c,a-w,0,a+w,0,['#ffffff00',cl,'#ffffff00'])
      c.fillRect(a-w,0,w*2,630)
    }
    c.restore()
    glow(c,938,496,453,140,'#cafad34b')
    glow(c,876,481,460,219,'#06999055')
    const r=rand(382)
    for(let j=0;j<110;j++){
      glow(c,540+r()*788,16+r()*533,20+r()*63,19+r()*66,j%3?'#97effc2c':'#45896529')
    }
    glow(c,1047,426,270,205,'#f7fdff6d')
    c.globalCompositeOperation='destination-in'
    c.fillStyle=linear(c,0,445,0,614,['#fff','#ffffff00'])
    c.fillRect(0,0,1920,720)
  })
  add('old-oak','古树盘根','远景',1051,0,869,643,c=>{
    c.filter='blur(3px)'
    path(c,'M1074 578Q1089 500 1174 521L1207 500C1208 448 1281 402 1395 399Q1356 274 1432 222L1440 94Q1507 40 1480 -30L1977 -36L1963 641H1054Z',linear(c,1060,350,1660,99,['#3a8f5e89','#1b6329','#163814','#20290a']))
    path(c,'M1177 603C1356 453 1414 445 1480 408C1583 309 1636 125 1515 -31H1811L1686 612Z','#162b1790')
    path(c,'M1185 573Q1198 358 1394 414Q1231 381 1185 573M1264 449Q1429 328 1500 396Q1295 382 1194 540','#365620a1')
    const r=rand(943)
    for(let j=0;j<62;j++){
      const a=1380+r()*221,b=r()*402
      oval(c,a,b,r()*38,2+r()*4,r()<.63?'#6a8b3a1a':'#17311a33',null,0,r()*.5)
    }
    glow(c,1516,547,297,180,'#7b96395e')
    c.filter='none'
    path(c,'M1192 463Q1242 429 1345 416L1296 439L1317 423L1230 468L1251 436Z M1199 426L1324 410L1272 433Z M1200 511Q1213 427 1318 427Q1226 449 1197 552Z M1406 280L1387 298L1479 275L1410 277L1361 326L1404 321Z','#1c582da3')
    for(let j=0;j<30;j++)oval(c,1241+r()*137,405+r()*25,r()*54,r()*5,j%2?'#3e681d33':'#2c4d253e',null,0,r()*.6-.5)
    glow(c,1293,541,263,111,'#25856188')
  })
  add('bank','对岸林影','远景',0,475,1920,170,c=>{
    c.filter='blur(5px)'
    path(c,'M-12 491H423L592 587Q632 560 680 585L831 590Q917 556 1079 589Q1278 568 1379 522H1922V642H0Z','#1163418c')
    glow(c,945,550,364,64,'#cdf6987d')
  })
  add('surface','潭面倒影','水流',0,584,1920,64,c=>{
    c.fillStyle=wash(c,587,649,'#1b81638a','#90b949','#1f735c','#aefcef','#23eded');c.fillRect(0,584,1920,64)
    glow(c,366,635,405,40,'#7fe6fc');glow(c,1255,622,267,20,'#fff694')
    const r=rand(866)
    for(let i=0;i<1050;i++){
      const x=100+r()*1550,y=589+r()*58
      oval(c,x,y,r()*83,.2+r()*1.4,['#142d1642','#dff5ff34','#07676332','#ffd33949','#3ac9cb76'][i%5],null,0,r()*.02-.01)
    }
  })
  add('deep','碧潭深水','水流',0,646,1920,434,c=>{
    c.fillStyle=wash(c,646,1080,'#10dfe8','#0d9198','#086370','#022443','#001326');c.fillRect(0,646,1920,434)
    glow(c,439,765,592,766,'#1fc5a962');glow(c,195,677,287,309,'#71ffff8e')
    c.save();c.transform(1,0,-.37,1,0,0)
    for(const [x,w] of [[493,89],[577,50],[717,101],[973,153],[1089,64],[1337,113]]){
      c.fillStyle=linear(c,x-w,0,x+w,0,['#68ffff00','#a2ffff3f','#68ffff00']);c.fillRect(x-w,646,2*w,434)
    }
    c.restore()
    const r=rand(384)
    for(let i=0;i<17;i++){const x=r()*680;fern(c,x,1120,14,52+r()*195,['#1a554449','#33795736','#165d5b39'],x)}
    for(let i=0;i<800;i++)oval(c,200+r()*1530,646+r()*434,r()*1.2,r()*1.6,'#eaffff24')
  })
  add('under-arch','水底石拱','地形',765,635,1155,445,c=>{
    stone(c,'M772 644L807 693L777 708L804 762L784 815L826 957L869 1061L900 971L851 924L837 863L849 819Q881 853 953 838L1001 841L1014 774Q1090 754 1128 790L1120 816Q1180 863 1147 923L1240 905L1256 825L1270 737L1310 636L1172 639L1043 655L979 646Z',[775,644,542,390],wash(c,635,989,'#102308','#04201f','#073842','#06292a'),866)
    stone(c,'M1547 641L1519 736L1531 851Q1399 838 1381 806L1262 864L1181 842L1097 915Q997 905 910 949L856 927L787 1087H1941V640Z',[793,640,1127,430],linear(c,1111,676,1359,1020,['#06383e','#052434','#001226','#000314']),298)
    glow(c,915,666,168,115,'#083e1966')
    glow(c,1430,874,369,220,'#00112cde')
    for(const [x,y,h] of [[990,941,110],[1193,883,213],[1394,873,111],[1313,856,64],[1602,909,155]]){
      fern(c,x,y,84,h,['#062d2c77','#04232c9d','#0c433a55','#00142680'],x)
    }
    glow(c,1058,991,258,150,'#00102cc1')
    path(c,'M800 773Q748 700 797 716Q756 753 832 770L800 773M1074 737L1183 730L1113 745Z','#071d28')
    path(c,'M816 757Q757 713 790 672M799 836Q773 806 800 770M819 899Q766 747 848 749M996 780Q1126 728 1160 806',null,'#081f28b0',6)
    path(c,'M847 1060Q827 940 1118 909L1239 836L1282 819L1370 843L1528 804L1616 653H1930V1090H855Z',linear(c,1476,752,1554,1007,['#00182332','#010d1ba8','#000008d5']))
    glow(c,1820,1048,676,352,'#000003fa')
    glow(c,1338,1082,606,133,'#00040891')
    fern(c,1398,946,179,142,['#00152373','#00152268','#04253545','#05161c32'],974)
    glow(c,1395,952,230,112,'#000918ec')
  })
  add('left-wall','水下左崖','地形',0,642,312,438,c=>{
    path(c,'M0 642H83L179 878L160 961L115 993L126 966L103 1005L80 1038L26 1053L0 999Z','#53857791')
    stone(c,'M-8 645L249 646L199 693L213 729L206 758L247 789L227 819L249 855L226 935L178 947L153 930L113 868L40 844L-2 813Z',[0,645,254,308],wash(c,645,935,'#062920','#021b10','#062825','#0c423c'),15)
    glow(c,7,952,287,300,'#0d4938bb')
    path(c,'M0 780Q105 901 207 907L101 885L0 829Z','#001d20a6')
    path(c,'M0 688Q60 704 106 686Q134 776 101 818Q112 718 0 777Z','#04110da3')
    fern(c,224,891,52,167,['#133225','#06292c','#3c5a2d'],534)
    fern(c,134,1117,280,141,['#000e0e','#05222a','#2e4930','#083832'],346)
  })
  add('sunk-star','水草中的星光','特效',1335,734,146,178,(c,t,k,p)=>{
    fern(c,1414,868,68,118,['#374b2996','#7e783489','#3c523e98'],83,p*sin(t*tau)*.09)
    glow(c,1412,872,73,37,'#011326d3');glow(c,1412,842,63,57,'#f4ab374d');glow(c,1412,842,23+5*p*sin(t*tau),23,'#f8ce68b6')
    oval(c,1412,842,5,6,'#ffecab99')
  },{flicker:'水下明灭'},{duration:3800})
  add('bubbles','入水气泡','水流',200,643,310,203,(c,t,k,p)=>{
    const r=rand(338)
    for(let j=0;j<200;j++){
      const u=(r()+t)%1,x=337+(r()-.5)*(114+u*127)+p*7*cos(tau*t+j),y=651+u*(47+r()*143),w=1+4*r()
      c.globalAlpha=(1-u)*.47
      glow(c,x,y,w*2,w*2,'#dbffffb0')
      oval(c,x,y,w*.5,w,'#d9ffff47')
    }
  },{bubble:'卷入深水'},{duration:1770,link:'falls'})
  add('amber-wall','琥珀色峭壁','地形',0,0,250,575,c=>{
    path(c,'M0 0H209L165 75Q113 246 111 327L132 472L174 564L0 542Z',linear(c,0,0,162,452,['#080d05','#353006','#866e23','#1b2609']))
    path(c,'M-10 546Q128 404 52 210Q73 382 46 411L50 387L1 485Z','#d28e355a')
    fern(c,88,0,167,-161,['#0d170986','#191602a2','#1a1f0b46'],130)
    glow(c,95,265,169,260,'#f6da865f')
  })
  add('mist-rock','瀑后岩台','地形',117,0,527,626,c=>{
    c.filter='blur(2px)'
    path(c,'M150 0H432L454 319Q444 450 620 612L204 609Z',linear(c,311,70,510,581,['#22270c','#152e25','#35522e']))
    for(let i=0;i<8;i++)oval(c,476+i*7,453+i*12,27,6,'#365831',null,0,.21)
  })
  for(const [i,x,w,h] of [[1,148,204,573],[2,370,132,557]]){
    add('cascade-'+i,'瀑布水帘 '+i,'水流',x-63,0,w+126,650,c=>{
      c.fillStyle=linear(c,x,0,x+w,0,i===1?['#7cb3b165','#92c7ebbf','#a5e9ff','#6cd4fe','#427cc9']:['#5ba3ca','#75b4d7','#94d8dc','#51a2a2'])
      c.fillRect(x,0,w,h)
      c.fillStyle=wash(c,0,h,'#a791644d','#5c9cdc61','#69eeff70','#104b93a4');c.fillRect(x,0,w,h)
      const r=rand(867+i)
      for(let j=0;j<w*2;j++){
        const a=x+r()*w,b=r()*h
        oval(c,a,b,r()*7,20+r()*190,r()>.5?'#efffff0a':'#0c488109',null,0,.03*r())
      }
      glow(c,x+w*.61,h*.6,w*.64,h*.38,'#67f0ff8d')
      glow(c,x+w*.44,h*.1,w*.63,h*.27,'#5793b970')
      glow(c,x+w*.35,h*.62,w*.41,h*.45,'#b1f7ff94')
      for(let j=0;j<60;j++){
        const a=x+r()*w,b=r()*h
        glow(c,a,b,8+r()*30,40+r()*185,r()>.42?'#66389114':'#a8ffd025')
      }
      glow(c,x+w*.45,h,w*.7,111,'#d9faffc5')
      c.globalCompositeOperation='destination-in'
      c.fillStyle=linear(c,x-54,0,x+w+54,0,['#ffffff00','#fff','#fff','#fff','#fff','#ffffff00'])
      c.fillRect(0,0,1920,650)
      c.fillStyle=linear(c,0,h-27,0,637,['#fff','#ffffff00'])
      c.fillRect(0,0,1920,650)
    })
    add('cascade-stream-'+i,'瀑布流线 '+i,'水流',x-8,0,w+16,h+18,(c,t,k,p)=>{
      const r=rand(383+i)
      for(let j=0;j<108;j++){
        const a=x+4+r()*(w-8),u=(r()+t*(1+j%2))%1,b=u*(h+167)-83
        c.globalAlpha=.07+.33*r()*p
        oval(c,a,b,.4+r()*2,4+r()*113,'#d5fbff74',null,0,.02*r())
        if(j%8===0)oval(c,a,b,1+r(),4+r()*23,'#e3ffff')
      }
    },{stream:'飞流直下'},{duration:1430,frames:26,link:'falls'})
  }
  add('pool-rushes','瀑前芦苇','植被',334,506,160,129,c=>{
    fern(c,416,623,114,106,['#394f29','#778348','#63652e','#204931'],244)
  })
  for(const [i,x,y,w,h] of [[1,247,590,145,64],[2,497,577,110,91],[3,361,622,119,34]]){
    add('foam-'+i,'落水飞沫 '+i,'水流',x-w-30,y-h-34,w*2+60,h+116,(c,t,k,p)=>{
      const r=rand(i*76)
      c.save();c.clip(new Path2D('M0 403H700V648H0Z'))
      glow(c,x,y,w,h,'#eefcffde')
      for(let j=0;j<105;j++){
        const u=(r()+t)%1,a=x+(r()-.5)*w*1.61,b=y+13-u*r()*(1-Math.abs(a-x)/w)*h
        c.globalAlpha=(1-u)*(.64+.23*p)
        glow(c,a,b,10+r()*29,8+r()*40,'#e2f5ffae')
        oval(c,a,b-r()*h*.32,r()*1.3,2,'#c5efffb9')
      }
      c.restore()
    },{mist:'激起白雾'},{duration:1680+i*70,link:'falls'})
  }
  add('fallen-shore','苔岸断木','地形',0,497,430,181,c=>{
    stone(c,'M-9 520L88 541L165 563L230 599L345 618L407 629L362 636L251 626L239 646L101 649L-7 672Z',[0,522,420,149],wash(c,524,660,'#9b9d23','#526511','#182a04','#09180a'),384)
    const r=rand(942)
    for(let i=0;i<114;i++){
      const x=112+r()*251,y=567+(x-112)*.25+r()*17
      oval(c,x,y,r()*38,r()*2,r()<.5?'#04080183':'#e4d7715a',null,0,.27)
    }
    path(c,'M98 548Q258 620 404 629Q327 629 158 586Z','#eef37fae')
    meadow(c,[[0,520],[46,532],[123,551],[162,573]],546)
    glow(c,41,538,150,30,'#ffffbc91')
  })
  add('islet','花岛苔床','地形',759,577,425,78,c=>{
    path(c,'M773 646Q793 616 881 608Q1001 593 1159 646Z',wash(c,604,647,'#c0bc6f','#9daf3f','#3b470d','#152719'))
    meadow(c,[[783,637],[825,625],[868,607],[908,604],[954,604],[1000,608],[1056,616],[1108,634],[1151,639]],37)
    glow(c,963,613,124,20,'#fff79c9c')
  })
  add('island-shore','石门前草坡','地形',1445,507,475,169,c=>{
    stone(c,'M1438 555Q1519 519 1652 543L1985 545V665L1582 656Q1534 592 1502 605L1463 583Z',[1445,530,475,115],wash(c,534,649,'#7f9322','#324004','#121d01','#03090a'),227)
    meadow(c,[[1470,546],[1547,534],[1609,539],[1685,544],[1754,558],[1825,547],[1920,551]],276)
    glow(c,1737,552,115,23,'#fefff060')
  })
  add('timber','斜卧树干','地形',1125,498,455,175,c=>{
    path(c,'M1145 649Q1207 615 1298 585L1377 555L1364 571L1450 536L1511 521L1499 514L1557 506L1538 520L1552 518L1530 531L1545 537L1515 538L1532 550L1473 561L1479 583L1384 609L1366 605L1363 617L1322 617L1293 648Z',linear(c,1367,556,1389,617,['#b6b443','#726224','#342d08','#0d1c02','#040901']))
    const r=rand(62)
    c.save();c.translate(1165,646);c.rotate(-.325)
    for(let i=0;i<289;i++){
      const x=r()*363+10,y=(r()-.22)*40
      oval(c,x,y,r()*42,r()*2.7,y<0?'#fded9893':r()<.42?'#5563109c':'#0809039d',null,0,r()*.32-.16)
    }
    c.restore()
    path(c,'M1277 625L1310 603L1334 604L1364 585L1369 596L1351 594L1337 616Z M1412 565L1466 545L1451 560L1476 560L1412 576Z','#0a1504')
    path(c,'M1204 626L1275 596L1243 608L1351 573M1370 567L1465 533L1551 510',null,'#f2dc8a',2)
  })
  add('grotto','石门上岩窟','地形',1574,0,346,609,c=>{
    path(c,'M1638 546Q1662 421 1794 395L1909 352V556H1862L1851 453L1797 431L1768 542L1751 531L1763 469L1724 496L1683 546Q1728 481 1744 445Q1700 466 1668 552Z','#211f09')
    stone(c,'M1584 347L1648 218L1693 162L1751 143L1720 75L1641 -5L1932 -5V448L1895 447L1858 410L1772 412L1690 381L1674 324L1689 261Z',[1598,0,322,448],linear(c,1574,222,1843,110,['#70522d','#1a1b0c','#111307','#020905']),456)
    path(c,'M1578 355Q1704 155 1722 111L1759 155L1693 205L1662 275L1634 300L1603 361L1635 292Z','#603a2373')
    fern(c,1685,314,72,-112,['#73692580','#9b802685','#2b300b8b'],120)
    fern(c,1772,150,89,-180,['#79752845','#87682066','#2e30095d'],759)
  })
  add('keystone','林边符文石门','道具',1740,393,158,173,c=>{
    path(c,'M1748 556L1776 541L1794 538L1794 410H1876V550Z',linear(c,1786,441,1874,440,['#342923','#a39081','#232e1d','#3f5850','#54625a','#141911','#090b08']))
    path(c,'M1807 540V425H1861V540Z','#49605473','#12150f',4)
    path(c,'M1816 430L1834 485L1852 432M1834 427V542M1818 493L1834 510L1853 485M1818 502L1836 529L1851 506',null,'#1e2721',3)
    oval(c,1834,457,17,29,null,'#2b3229',2)
    oval(c,1834,457,12,22,null,'#a3a78a74',1.5)
    oval(c,1834,466,3,4,'#12160d')
    oval(c,1834,511,11,14,'#172015')
    path(c,'M1834 486V533',null,'#607368',3)
    for(let i=0;i<5;i++)path(c,'M'+(1771+i*5)+' '+(554-i*3)+'l54 -3',null,i%2?'#c6b9a8':'#716759',2)
  })
  add('hollow','右侧树洞','地形',1655,0,265,671,c=>{
    const r=rand(16)
    path(c,'M1658 -3Q1800 80 1849 334Q1936 420 1861 527L1797 561L1740 648H1940V-7Z',linear(c,1758,162,1930,20,['#000802','#221b08','#0b0e02','#524319']))
    for(let i=0;i<150;i++){
      const x=1670+207*r(),y=-5+r()*28
      path(c,'M'+x+' '+y+'q'+(32+r()*95)+' 96 '+(51+67*r())+' '+(32+r()*143),null,r()<.4?'#b98d433e':'#0105045b',1+r()*6)
    }
    fern(c,1876,650,93,168,['#101606','#070a05','#020401'],284,-.1)
  })
  for(const [i,x,y,h] of [[1,52,530,22],[2,890,609,25],[3,1029,617,22],[4,1142,646,21]]){
    add('bloom-'+i,'白花丛 '+i,'植被',x-31,y-h-10,64,h+19,(c,t,k,p)=>{
      const r=rand(i*112)
      for(let j=0;j<10;j++){
        const a=x+(r()-.5)*22,b=y-h*(r()+.15),dx=sin(t*tau+j*.2)*p*3+(r()-.5)*13
        path(c,'M'+a+' '+y+'q-6 -12 '+dx+' '+(b-y),null,'#e0df82',1.1)
        oval(c,a+dx,b,2.5,1.4,'#fffcd2',null,0,dx*.18)
      }
    },{wave:'迎风摇花'},{duration:3200+i*120})
  }
  add('lake-ripples','潭面光纹','水流',0,580,1920,90,(c,t,k,p)=>{
    const r=rand(356)
    for(let i=0;i<126;i++){
      const a=374+r()*1154,b=590+r()*52
      if(a>760&&a<1310&&b>605)continue
      c.globalAlpha=(.43+.39*sin(t*tau+i))*p
      oval(c,a+sin(t*tau+i)*12,b,r()*39+2,.5+r()*.95,i%3?'#ffffd8':'#008a77')
    }
    c.globalAlpha=1
    c.beginPath()
    for(let x=0;x<=1920;x+=6){
      const y=647+p*(sin(x*.089+t*tau)*2+sin(x*.191-t*tau)*2+sin(x*.156+t*tau)*1.2)*Math.exp(-Math.pow((x-295)/210,2))+p*sin(x*.022+t*tau)*1.4
      c.lineTo(x,y)
    }
    c.strokeStyle=linear(c,0,0,1920,0,['#74e4ff47','#e0ffff','#77eaff','#faffbb','#ffd477','#54cfff50','#d4fffd00'])
    c.lineWidth=2;c.shadowColor='#8affff';c.shadowBlur=7;c.stroke()
  },{wave:'泛起波光'},{duration:2410})
  for(const [i,x,y,w,h] of [[1,599,74,290,431],[2,858,228,314,334],[3,1100,5,320,328]]){
    add('sun-dust-'+i,'阳光微尘 '+i,'特效',x-24,y-23,w+48,h+46,(c,t,k,p)=>{
      const r=rand(i*541)
      for(let j=0;j<52;j++){
        const u=(t+r())%1,a=x+r()*w+4*sin(t*tau+j)*p,b=y+h*(1-u),s=r()*1.9
        c.globalAlpha=sin(u*Math.PI)*(.64+.35*cos(t*tau+j))
        glow(c,a,b,7*s,7*s,'#feffb9bc')
        oval(c,a,b,s,s*1.3,'#ffffd9')
      }
    },{float:'随光浮升'},{duration:13350+i*619,frames:32})
  }
  ori(add,949,606,27,1,'idle',937,570)
}
