scenes.arena=function(add){
  const ink='#24172e', rim='#d7bf8c',purple='#574660',haze='#fff1ce'
  add('coliseum','竞技场穹顶','远景',0,0,1920,1080,c=>{
    const r=rand(576)
    c.fillStyle=linear(c,0,0,0,1010,['#0e0a23','#251833','#493a4f','#776460','#4a5040'])
    c.fillRect(0,0,1920,1080)
    for(let i=0;i<138;i++){
      const x=r()*1930
      path(c,'M'+x+' -2v'+(200+r()*641),null,linear(c,x,0,x,600,[ink+'20',(i%4?rim:ink)+'21',rim+'00']),r()*16)
    }
    glow(c,0,250,703,675,'#9e2e1c83')
    glow(c,1038,853,807,617,'#e6ca89a4')
    c.save();c.filter='blur(6px)'
    for(let i=0;i<43;i++){
      c.save()
      const x=r()*1940
      c.translate(x,780-409*Math.abs(x-937)/941-206*r())
      const k=r()*.76+.51;c.scale(k,k);c.rotate((r()-.5)*.87)
      oval(c,0,19,46,71,i%3?'#556b66':'#705b5b',ink)
      path(c,'M-28 -7Q-48 -14 -42 -44Q-34 -20 -19 -34Q0 -45 23 -33Q36 -23 39 -44Q52 -24 27 -11Q44 -1 42 18L22 13L9 26L6 11L-4 11L-9 19L-17 11L-42 19Q-40 0 -28 -7',i%4?'#fff2cf':'#c8b798',purple)
      for(const side of [-1,1])oval(c,side*17,-7,7,10,purple)
      c.restore()
    }
    c.restore()
    path(c,'M-3 738Q949 993 1923 726V1084H-5Z',linear(c,44,758,1804,769,[ink,'#634f54','#776551','#645d58','#25122a']),ink,6)
    for(let i=0;i<40;i++){
      let x=r()*1930
      path(c,'M'+x+' '+(858-.000127*(x-911)**2)+'q9 106 -3 227',null,(i%3?ink:rim)+'24',2+r()*32)
    }
    path(c,'M-3 738Q949 993 1923 726',null,rim+'71',17)
    // The front row catches light from the projectile.
    for(let i=0;i<16;i++){
      const x=106+i*111+r()*26,y=810-Math.pow(x-856,2)*.00026-26*r()
      c.save();c.translate(x,y);c.rotate((r()-.5)*.65)
      const tint=linear(c,-53,0,57,34,[ink,'#455566','#64646b','#3b354a'])
      oval(c,0,9,61,83,tint,ink)
      for(const k of [-1,1])path(c,'M'+(k*51)+' 12q'+(-46*k)+' 14 0 36M'+(k*20)+' -64q'+(28*k)+' 24 '+(24*k)+' 84',null,purple,4)
      path(c,'M-30 -8Q-52 -20 -37 -40Q-39 -19 -20 -25Q1 -38 25 -20Q42 -20 41 -41Q51 -26 34 -10Q46 -2 46 16L22 15L12 27L10 15L-10 18L-16 29L-20 16L-39 18Q-42 -2 -30 -8',i%3?'#ffeece':'#d2b194',purple,2.4)
      for(const k of [-1,1])oval(c,19*k,-3,7,9,'#412a35',null,0,-k*.38)
      c.restore()
    }
    for(let x=556;x<1320;x+=79){
      const y=858-.000139*(x-899)**2
      path(c,'M'+x+' '+y+'q25 22 16 232h54q-16 -140 6 -232Z',linear(c,x,904,x+68,914,['#29233c55','#32233e3f','#2e1f3248']))
      path(c,'M'+x+' '+(y+2)+'h69',null,'#edde986a',9)
    }
  })
  add('lord','愚人领主','建筑',621,0,491,863,c=>{
    const deep='#291a34',pale='#a69e87'
    const f=(d,v)=>path(c,d,v,deep,4)
    f('M706 832Q718 632 733 315L762 208Q850 202 912 213L979 293L1038 850Z',linear(c,747,255,1010,806,['#415165','#274252','#1c2b38',ink]))
    f('M765 214Q852 216 919 389L781 243L845 400M743 479L735 827M958 340L1017 822',null)
    f('M787 473Q786 661 734 729Q788 808 963 841Q1029 695 945 489Z',linear(c,743,498,920,740,['#575453','#4d433f',ink]))
    f('M787 604Q861 700 944 621L953 655Q858 706 788 622ZM807 687Q881 764 955 681L969 741Q865 801 792 746Z','#736651')
    f('M758 3C705 137 749 319 860 336C963 307 928 80 863 -8Q989 109 948 346Q1011 405 955 422Q983 455 1063 363L980 522L958 494Q948 620 871 623Q761 570 771 498L684 414Q753 451 772 428Q725 415 765 370Q680 176 758 3Z',linear(c,713,93,968,563,[pale,'#8a8e7b','#b5ad93','#6e6b62']))
    f('M858 336Q890 341 864 395L882 515L872 625L867 483L852 416L866 372ZM811 424Q840 426 847 450Q820 446 811 424M823 473L773 451L846 528L795 474L724 605L847 501',ink)
    f('M650 624Q714 683 743 647Q751 606 673 620Q726 598 755 619Q739 577 669 604Q790 542 819 605L849 657L806 676L779 723L749 693Z',linear(c,731,576,825,681,['#ffebbf','#ac836b','#814635']))
    oval(c,812,639,19,11,ink,null,0,.65)
    for(const [x,y] of [[800,679],[830,724],[849,800],[904,683]])f('M'+x+' '+y+'q-11 18 22 48q-9 -40 -22 -48',pale)
  })
  add('fangs','斗场骨刺','建筑',78,0,1665,1080,c=>{
    const cols=['#3b2a40','#836957','#b09a76']
    for(const [x,y,b] of [[334,-136,152],[489,156,304],[637,534,534],[1240,225,1226],[1536,8,1638],[1078,515,1211]]){
      path(c,'M'+x+' '+y+' Q'+(x-97*(x<b?-1:1))+' '+(y+396)+' '+b+' 1085 l127 0 Q'+(b+139)+' 751 '+x+' '+y,linear(c,b,705,b+123,741,cols),ink,3)
    }
    path(c,'M1337 1089Q1359 654 1338 226Q1385 191 1431 277L1574 470Q1410 765 1405 1084',linear(c,1350,740,1510,663,['#a99873','#866850',ink]),ink)
    path(c,'M1329 369L1416 274L1450 315L1516 335M210 580Q307 418 335 429M278 455Q304 379 331 387',null,ink,5)
  })
  add('wall','骨壁','前景',1730,0,190,1080,c=>{
    const r=rand(4163)
    for(let i=0;i<7;i++){
      c.save();c.translate(1902,935-146*i);c.rotate((r()-.5)*1.3)
      oval(c,0,0,86,159,linear(c,-102,0,36,0,[purple,ink,'#10081d']),ink,5)
      for(let j=0;j<5;j++)oval(c,-54,-47+j*25,10,7,'#0a0319',null,0,-.41)
      c.restore()
    }
  })
  for(const [i,x,y,k] of [[0,400,526,.76],[1,1291,419,.98],[2,1646,399,1.41],[3,307,883,-.89],[4,1194,895,-.66],[5,12,283,1.75]]){
    add('lantern-'+i,'雕花灯笼 '+(i+1),'道具',Math.max(0,x-173),0,x<50?210:342,1080,(c,u,a,p)=>{
      const s=Math.sin(u*2*Math.PI)*p
      c.translate(x,y)
      if(k>0){
        c.translate(0,-151);c.rotate(.033*s);c.translate(0,151)
        path(c,'M0 -599V-119',null,ink,6)
      }else path(c,'M0 36V307',null,ink,8)
      c.scale(Math.abs(k),k)
      const line='#20152d'
      path(c,'M0 -124Q-20 -98 0 -96Q27 -81 0 -60L-37 13Q-33 49 0 77Q32 51 39 16L1 -56Q-19 -35 -7 -31Q17 -23 6 -43',null,line,6)
      path(c,'M-29 23Q-31 -37 0 -43Q23 -42 31 21Q18 46 -12 41Z','#ffc68a')
      path(c,'M-32 9L34 8M-36 22H37M-31 35Q0 48 31 35M-16 42L0 59L14 43M-20 6Q-8 -17 -21 -35Q-5 -31 0 -54L15 -35L19 4L0 -4L-37 13M-10 10Q-22 43 0 37Q24 37 12 14M-5 -9Q-6 -20 0 -20Q8 -17 7 -5Z',null,line,4)
      glow(c,0,4,93,118,'#ffc47962')
    },k>0?{sway:'悬灯摇动'}:{},{duration:3850+i*141})
  }
  for(const [i,x,dir] of [[0,1780,-1],[1,114,1]])add('chain-'+i,'悬索 '+(i+1),'建筑',i?88:1392,253,469,827,c=>{
    c.translate(x,i?648:303);c.rotate(-dir*.4)
    for(let y=0;y<863;y+=23)oval(c,0,y,5,17,null,i?'#392234b0':'#301b34c2',5)
  })
  add('backlight','燃光与尘雾','光影',0,0,1920,1080,c=>{
    glow(c,854,896,966,572,'#aff88869')
    c.save()
    c.filter='blur(4px)'
    for(const [x,y,w,k] of [[473,435,58,4],[1269,674,68,5],[55,211,35,4]]){
      c.save()
      c.translate(x,y);c.scale(w/60,w/60)
      for(let i=0;i<k;i++){
        c.rotate(2*Math.PI/k)
        path(c,'M0 4Q-34 -44 26 -51Q69 -40 46 -15C48 -47 5 -29 0 4','#fff5e589')
        oval(c,16,-28,33,17,'#fff5db35')
      }
      c.restore()
    }
    c.restore()
    glow(c,502,750,421,470,'#ffe0db99')
    glow(c,1380,709,723,614,'#ffe6c46e')
    glow(c,1457,503,486,373,'#ff8a40ba')
    glow(c,1007,832,355,412,'#f7b89c57')
  })
  for(const [i,x,y] of [[0,355,985],[1,604,985],[2,854,985],[3,1310,651],[4,1558,651],[5,-96,651]]){
    add('platform-'+i,'绞索平台 '+(i+1),'建筑',x-9,y-15,267,Math.min(1080-y+15,439),c=>{
      c.translate(x,y)
      for(const px of [38,105]){
        path(c,'M'+px+' 57V458',null,ink,12)
        path(c,'M'+px+' 57V458',null,purple,4)
      }
      path(c,'M0 1H246V76H0Z',linear(c,0,0,0,76,[rim,purple,ink,ink,purple,ink]),ink,5)
      for(const h of [3,13,50,66])path(c,'M3 '+h+'h241',null,rim+'77',4)
      for(const x of [0,247]){
        c.save();c.translate(x,0);if(x)c.scale(-1,1)
        for(let j=0;j<5;j++){
          path(c,'M'+(j*5)+' 2l'+(-4+4*j)+' 77M-4 66L41 -3',null,ink,7)
          path(c,'M'+(j*5)+' 3l'+(-4+4*j)+' 74M-4 66L41 -3',null,'#927c71',2)
          oval(c,j*6,4,4,6,rim,ink,3)
        }
        c.restore()
      }
      for(const r of [27,19,10,4])oval(c,125,39,r,r,linear(c,125,39-r,125,42+r,[rim,purple,ink]),ink,3)
    })
  }
  for(const [i,x,y] of [[0,62,541],[1,1574,555]])add('sentinel-'+i,'重甲斗士 '+(i+1),'角色',x-154,y-155,300,277,(c,u,a,p)=>{
    const s=i?-1:1,t=Math.sin(Math.PI*2*u)*p
    c.translate(x,y);c.scale(s,1)
    path(c,'M-45 111Q-46 71 -20 70M70 108Q52 71 25 49',null,ink,10)
    c.scale(1,1-.026*t)
    const f=(d,v)=>path(c,d,v,ink,4)
    f('M-86 1Q-83 -60 -26 -63Q-12 -81 -2 -110Q3 -84 16 -78L11 -67Q65 -52 72 -14Q103 -7 117 24Q119 64 85 65L64 6Q51 73 1 94Q-87 78 -86 1Z',rim)
    f('M-75 -7Q-10 61 79 -5Q87 59 7 92Q-66 74 -75 -7',linear(c,-43,31,56,60,['#574256','#654755','#41273f']))
    f('M-67 30Q5 104 77 22M-64 -30Q-20 -17 66 -32M-68 -29Q0 -129 71 -22M5 -23L6 21',null)
    for(const x of [-31,0,31])oval(c,x,-39,6,16,ink,null,0,-x*.016)
    f('M66 -20Q103 -37 114 -11L74 -2Z',rim)
  },{breathe:'呼吸'},{duration:2917,link:'bolt'})
  add('gladiator','持刃斗士','角色',290,595,477,431,(c,u,a,p)=>{
    const f=(d,v)=>path(c,d,v,ink,4.3)
    const s=Math.sin(u*Math.PI*2)*p,t=Math.sin(u*Math.PI)**2*p
    f('M488 986Q489 944 517 909H542Q572 936 559 986Q556 941 532 927Q502 941 488 986',ink)
    c.translate(532,918);c.rotate(.05*s);c.translate(-532,-918)
    f('M509 757Q445 846 533 932Q594 874 568 788Z',linear(c,484,840,587,822,['#86595b','#664252','#49374e']))
    f('M532 795Q553 843 545 875Q576 850 549 788ZM480 852Q520 882 551 874L559 894Q501 899 476 869Q496 922 533 932L553 915Q476 902 478 857','#958465')
    for(const y of [821,846])oval(c,528,y,5,7,ink,null,0,-.3)
    f('M492 774Q465 756 487 742Q580 748 592 785L552 807Q500 788 509 777L540 784Q532 751 492 774','#ae9a79')
    f('M459 745Q514 718 592 763Q621 800 544 804L515 793Q549 781 459 745',linear(c,537,743,527,800,['#a7876c','#51374b','#7d5b60','#35203a']))
    f('M474 745Q550 736 558 802M513 737Q595 771 587 793M503 751Q554 755 597 777',null)
    c.translate(469,859);c.rotate(a==='slash'?.57*t:-.23*t);c.translate(-469,-859)
    f('M503 901Q456 847 421 834Q445 821 396 782Q384 777 382 795Q366 751 391 750C420 751 434 821 478 848L462 859L495 899','#746a84')
    f('M481 862Q417 892 433 869Q449 865 468 846Z',ink)
  },{slash:'挥刃',guard:'架刀'},{duration:1840,link:'vault'})
  stageKnight(add,true)
  add('projectile','复仇之魂','特效',991,402,929,353,(c,u,a,p)=>{
    const s=Math.sin(2*Math.PI*u)*p
    c.translate(121*s,4*s);c.filter='blur(2px)'
    const r=rand(819)
    c.shadowColor='#fff4cb';c.shadowBlur=25
    glow(c,1540,596,235,124,'#ffc880cc')
    for(let i=0;i<13;i++){
      const x=r()*141+1282
      path(c,'M'+x+' '+(555+50*r())+'L1530 542L1564 632Z','#fffbd9cc')
    }
    path(c,'M1364 577C1678 422 1628 664 1535 632L1415 621L1456 613Z','#fff')
    c.shadowBlur=0
    oval(c,1572,593,17,11,'#c5855bc1',null,0,.62)
    for(let j=0;j<12;j++)oval(c,1283+141*r(),522+r()*39,2+r()*5,4,haze)
  },{blast:'飞射'},{duration:1670,link:'bolt'})
  add('arc','劈斩轨迹','特效',599,240,694,760,(c,u,a,p)=>{
    const s=Math.sin(u*2*Math.PI)*p
    c.translate(932,590);c.scale(1+s*.09,1+.11*s);c.rotate(-.064*s);c.translate(-932,-590)
    c.globalAlpha=.93+.034*s;c.filter='blur(1px)'
    c.shadowColor='#ffdcfa';c.shadowBlur=23
    glow(c,952,602,231,297,'#ffd9ff42')
    path(c,'M920 644Q889 368 932 358Q970 355 948 567L939 431L932 586L933 402L926 451ZM914 699Q983 745 943 858Q915 854 919 732L931 786Z','#fff')
    for(const [x,y,w,v] of [[1016,471,20,-90],[1023,477,48,-79],[1052,490,62,-71],[992,528,54,-43],[993,550,118,-4],[1007,614,62,80],[1043,613,122,48],[987,678,92,24],[1057,704,84,24],[1077,520,78,2],[963,713,47,19]]){
      path(c,'M'+x+' '+y+' q'+(w*.37)+' '+(v*.53)+' '+(w-8)+' '+(v-2)+' q16 -7 14 8 q-8 16 -'+w+' '+(-v), '#fff')
    }
    for(let i=0;i<5;i++)oval(c,742,349+i*107,52,4,'#fffbef91',null,0,-.04)
    for(const [x,y] of [[976,505],[972,648],[992,602],[1120,570],[1040,768],[1105,682],[1029,853]])oval(c,x,y,17,8,'#fff',null,0,.15)
  },{strike:'迸发'},{duration:2070,link:'vault'})
  add('glitter','金色微尘','特效',0,0,1920,1080,(c,u,a,p)=>{
    const r=rand(71),s=Math.sin(u*Math.PI*2)*p
    for(let i=0;i<66;i++){
      const x=25+r()*1870,y=r()*1080+s*r()*29,h=2+r()*11
      glow(c,x,y,h,h,'#fff9bbaf')
      if(i%3===0)oval(c,x,y,1.7,1.7,haze)
    }
  },{scatter:'浮动'},{duration:4753})
  add('mist','暖色薄雾','光影',0,0,1920,1080,c=>{
    glow(c,1450,469,451,377,'#ffc37432')
    glow(c,1071,742,480,539,'#ffe9ff25')
    glow(c,203,728,285,428,'#ffb68736')
    const w=c.createRadialGradient(991,642,245,948,602,1038)
    w.addColorStop(0,'#0b062000');w.addColorStop(.56,'#10092129');w.addColorStop(1,'#080317a4')
    c.fillStyle=w;c.fillRect(0,0,1920,1080)
  })
}
