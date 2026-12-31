// 姿态以用户第 05 张图的挥锤瞬间为零点。盔甲、关节和锤柄共用持握坐标。
scenes['false-knight'] = function(add) {
  const ink='#10112f', dark='#020318', tau=2*Math.PI
  function pivot(c,x,y,a) {
    c.translate(x,y)
    c.rotate(a)
    c.translate(-x,-y)
  }
  function pose(c,u,action,power) {
    const k = Math.sin(tau*u)*power, arc = Math.sin(Math.PI*u)**2*power
    const ready = action==='guard' ? arc*.27 : Math.min(.89,arc*(.58-.29*Math.sin(tau*u)))
    c.translate(-18*ready, 4*k+7*ready)
    pivot(c,714,750,-ready*.07)
    return ready
  }
  const clips={slam:'抡锤', guard:'收锤戒备'}
  const sync={duration:1800,link:'strike'}
  function warrior() {
    add('bracers','假骑士 · 足甲','角色',455,765,430,155,(c,u,a,power=1)=>{
      const heel=5*Math.sin(u*tau)*power
      path(c,'M561 795 L530 828 L495 898 L540 879 L661 851 L653 796 Z M745 825 L762 897 L792 898 L830 873 L870 891 L840 829 Z',
        linear(c,496,790,509,892,['#242855','#626996','#171934']),dark,4)
      c.translate(0,heel)
      path(c,'M493 898 L510 860 Q537 855 552 860 L539 880 Z M763 895 L830 819 L864 872 L823 892 L813 887 L805 899 Z',
        '#565d88',dark)
      path(c,'M497 896 L530 880 L509 882 M811 897 L831 879 L851 880','#242444')
    },{step:'重心转移'},sync)
    add('false-knight','假骑士 · 胸甲与面罩','角色',455,475,550,441,(c,u,action,power=1)=>{
      const r=pose(c,u,action,power)
      const pen=(d,fill,stroke=ink,w=3.7)=>path(c,d,fill,stroke,w)
      const sheen=linear(c,668,561,636,883,['#8285ac','#8e8dad','#d2d2e0','#bfbdd0','#44486f'])
      const shell='M525 702 C538 636 635 538 754 565 C833 575 872 626 906 690 Q921 781 843 835 Q794 898 651 878 Q572 869 542 813 Q514 770 525 702 Z'
      pen(shell,sheen)
      c.save()
      c.clip(new Path2D(shell))
      glow(c,652,763,220,154,'#f9ede07e')
      glow(c,562,679,89,83,'#37457597')
      for (const d of [
        'M519 636 Q570 624 660 647 L789 699 L859 786',
        'M515 716 Q704 728 806 764 L858 804 L827 862',
        'M521 788 Q611 801 793 810 Q822 843 827 885',
        'M544 840 Q621 861 746 858 Q756 860 776 884'
      ]) {
        c.save()
        c.translate(1,-4)
        pen(d,null,'#fff9eeb0',4)
        c.restore()
        pen(d,null,'#26254a',3)
      }
      pen('M539 636 Q688 510 835 601 M526 774 Q526 799 592 856',null,'#fbf3fb9e',10)
      c.restore()
      // 两只角先于面罩转动，背后的甲叶补足被前臂挡住的部分。
      pivot(c,791,701,.12*r)
      pen('M900 673 Q945 616 906 531 Q965 571 955 670 L938 723 Z',linear(c,906,601,954,591,['#e2e3ef','#979fbb','#858cb1']))
      pen('M910 534 Q972 619 936 680',null,'#dcd8e3b8',6)
      pen('M787 614 Q822 535 857 520 Q816 579 828 653 L794 669 Z','#9b9dba')
      pen('M799 591 Q835 528 854 525',null,'#d3d1e2ad',4)
      pen('M796 592 Q836 602 874 636 Q908 620 937 690 Q959 749 915 792 L851 825 L782 736 L757 698 Z',linear(c,769,606,952,794,['#44477c','#a9afca','#4f5480','#8d94bc']))
      pen('M826 610 Q865 618 895 664 M822 637 Q864 633 901 682 M860 820 Q905 728 882 680 L896 659 Q898 678 938 682',null)
      pen('M897 646 Q918 644 929 683 M832 613 Q869 633 882 680',null,'#dedce6bf',5)
      pen('M778 739 Q775 723 799 698 Q850 672 882 700 C910 724 896 776 851 819 Q819 803 794 740 Z',linear(c,789,722,881,787,['#969dbd','#737ca6','#9a9fc1']))
      pen('M850 819 Q892 775 892 716 L933 711 L936 763 Q915 805 850 819 Z','#8790b1')
      pen('M665 657 Q735 595 825 632 Q876 644 889 674 L863 707 Q816 718 744 683 L731 689 Z','#747bae')
      pen('M813 681 Q829 653 858 647 Q878 655 892 677 L881 697 L824 706 Z','#9094b3')
      for(const [x,y,rx,ry,a] of [[846,779,12,21,-.47],[869,762,6,10,-.45],[898,766,3.7,8,.78],[892,786,4.9,18,.73]])
        oval(c,x,y,rx,ry,'#181833',null,0,a)
      glow(c,840,687,48,42,'#daeeffbd')
      oval(c,840,687,8,8,'#d6e9fc')
    },clips,sync)
    add('mace-trail','假骑士 · 挥击风压','特效',274,189,1020,613,(c,u,a,power=1)=>{
      const r=pose(c,u,a,power)
      pivot(c,874,821,-r)
      c.globalAlpha*=1-r
      c.filter='blur(6px)'
      const wind=linear(c,834,361,1162,628,['#909ce79c','#ccd8f3ad','#717aac64'])
      for (const d of ['M739 331 C846 391 972 358 1190 524 Q1234 581 1204 620 C1116 533 1036 485 739 331 Z',
        'M791 425 Q940 469 1107 617 Q1129 649 1089 635 Q954 506 791 425 Z',
        'M773 336 Q1073 461 1170 586 Q1175 621 1138 602 Q1014 479 773 336 Z']) path(c,d,wind)
    },clips,sync)
    add('mace','假骑士 · 长柄战锤','道具',470,288,838,605,(c,u,a,power=1)=>{
      const r=pose(c,u,a,power)
      pivot(c,874,821,-r)
      const edge='#15163b'
      path(c,'M863 812 L1091 643 L1106 658 L878 833 Z',linear(c,929,739,949,765,['#6b72ab','#b8bedb','#4f5385']),edge)
      path(c,'M854 841 Q843 819 896 800 Q916 819 888 841 Q870 853 854 841 Z','#737ba2',edge)
      oval(c,876,821,26,9,'#9299bd',edge,3,-.6)
      path(c,'M1092 651 Q1114 580 1175 533 Q1212 509 1244 581 Q1265 640 1217 673 Q1157 713 1092 666 Z',
        linear(c,1131,572,1202,689,['#6574ac','#474d85','#464974','#7a81aa']),edge,4)
      path(c,'M1096 655 Q1169 638 1198 600 Q1252 579 1247 625 Q1246 679 1182 693 Q1134 697 1096 667 Z','#555e90',edge)
      path(c,'M1082 643 Q1086 671 1106 667',null,edge)
      for(const [x,y] of [[1110,673],[1159,669],[1207,647],[1246,635]]) oval(c,x,y,11,11,'#7b86ae',edge,3)
      c.save()
      c.filter='blur(6px)'
      path(c,'M875 383 Q1086 463 1196 573 Q1210 610 1152 618 Q1101 544 875 383 Z',linear(c,875,383,1182,600,['#717eb100','#8092ca83','#6172ad9e']))
      c.restore()
    },clips,sync)
    add('gauntlet','假骑士 · 肩甲与持锤手','角色',629,491,430,260,(c,u,a,power=1)=>{
      const r=pose(c,u,a,power)
      const ax=874+111*Math.cos(r)-100*Math.sin(r),ay=821-100*Math.cos(r)-111*Math.sin(r)
      const elbowX=851-88*r, elbowY=688+7*r
      c.translate(elbowX,elbowY)
      c.rotate(Math.atan2(ay-elbowY,ax-elbowX)-.24)
      c.scale(Math.hypot(ax-elbowX,ay-elbowY)/138,1)
      c.translate(-851,-688)
      path(c,'M949 708 Q999 683 1024 712 Q1026 743 980 746 L943 725 Z','#8c93b6',ink)
      path(c,'M984 695 Q1038 710 971 740 M1002 700 Q1045 721 986 743',null,ink)
      const arm=linear(c,921,650,917,735,['#969bbc','#797da4','#515887'])
      path(c,'M877 675 L907 654 L978 689 Q1003 716 975 732 L889 737 Q867 728 864 704 Z',arm,ink,3.6)
      path(c,'M895 666 L904 659 L974 690 Q991 709 974 725',null,'#d9d9e5',6)
      path(c,'M848 689 Q892 647 905 701 Q882 737 852 705 Z','#777da0',ink)
      path(c,'M849 693 Q878 657 900 695',null,'#c5cbe2',7)
    },clips,sync)
    add('pauldron','假骑士 · 左肩护甲','角色',597,546,240,200,(c,u,a,power=1)=>{
      const r=pose(c,u,a,power)
      pivot(c,721,646,-.45*r)
      path(c,'M655 646 C660 574 785 550 807 620 Q820 670 774 704 C703 730 648 697 655 646 Z',linear(c,690,579,769,708,['#8186b1','#6d6e99','#858bb2']),ink,4)
      path(c,'M660 652 Q665 592 749 581 M756 582 Q794 584 805 627',null,'#cdcde095',5)
      path(c,'M729 709 C697 673 712 593 745 580',null,ink)
    },clips,sync)
  }

  function spiral(c,x,y,rad,phase,hue='#3c4781') {
    c.save()
    c.translate(x,y)
    c.rotate(phase)
    c.scale(rad/50,rad/50)
    oval(c,0,0,47,47,'#000111')
    for(let i=0;i<18;i++){
      const r=1-i*.037
      c.scale(r,r)
      const g=linear(c,-9,-47,7,-12,[hue,'#18204b','#020520','#020213'])
      path(c,'M-19 -41 Q-12 -58 3 -53 Q15 -48 15 -28 Q14 -14 7 -6 L-1 0 Q-8 -26 -19 -41 Z',g,'#010115',2.6)
      path(c,'M-12 -42 Q-5 -52 3 -50 Q13 -40 11 -34',null,'#a2c1ff31',3)
      c.scale(1/r,1/r)
      c.rotate(.49)
    }
    c.restore()
  }
  function stone(c,x,y,w,h,bright) {
    c.save()
    c.translate(x,y)
    c.scale(w/96,h/28)
    path(c,'M0 25 Q-4 1 8 2 Q30 -1 86 2 Q98 2 96 23 L88 26 Q75 23 58 25 L10 28 Z',
      linear(c,0,2,0,26,[bright,'#19265a','#0f1342','#000115','#04061b']),dark,2.3)
    path(c,'M5 13 Q4 4 13 5 L85 5 L91 8 L56 6 L14 8 Z','#a4ceff5c')
    c.restore()
  }
  // 漫射光靠近破损地面。结构独立于背光，移开前景仍可见连续石墙。
  add('vault','遗忘十字路 · 洞厅','地形',0,0,1920,1080,c=>{
    c.fillStyle='#000005'
    c.fillRect(0,0,1920,1080)
    const fog=c.createRadialGradient(1231,852,12,1204,711,806)
    ;['#84a2d4','#455c9f','#101b56','#070a24','#010105','#000000'].forEach((s,i)=>fog.addColorStop(i/5,s))
    c.fillStyle=fog
    c.fillRect(0,0,1920,1080)
    glow(c,1517,829,490,477,'#4050a580')
    glow(c,659,657,412,370,'#13205b82')
    glow(c,388,784,378,317,'#24376dae')
    glow(c,143,898,232,242,'#1c3179')
    const rnd=rand(555)
    c.globalAlpha=.39
    for(let i=0;i<80;i++){
      const x=593+rnd()*947, y=272+rnd()*596, w=6+rnd()*11
      oval(c,x,y,w*.88,w*2.1,'#01031b49','#03031d',3)
      for(let n=-2;n<4;n++)
        oval(c,x,y+n*w*.86,w*(1-.035*n*n),w*.56,null,'#070724',3)
    }
    for(let i=0;i<12;i++){
      const x=478+116*i
      path(c,`M${x} 113 L${x+4} 913 L${x+25} 913 L${x+12} 113 Z`,'#01021770')
    }
  })
  for(const [i,x] of [559,905,1272].entries()){
    add('vault-arch-'+i,'尖拱石龛 '+(i+1),'建筑',x-124,343,242,575,c=>{
      c.translate(x,376)
      c.globalAlpha=[.66,.76,.65][i]
      path(c,'M-98 520 L-92 212 Q-94 78 -4 -4 Q91 65 97 228 L105 535',
        linear(c,-99,114,85,141,['#020422','#28376a20','#415eac4a','#03061d']),dark,11)
      path(c,'M-84 177 Q-70 72 -4 17 Q72 77 89 174 M8 5 Q88 71 101 197',null,i===2?'#6588d9':'#0f173c',3)
      for(let j=0;j<3;j++){
        c.translate(0,74)
        path(c,'M-84 55 L-2 0 L83 55 M-17 12 L-2 25 L12 12',null,'#010325',5)
        path(c,'M-84 53 L-2 -2 L83 53 M-13 12 L-2 21',null,i===2?'#b5d2ff':'#1f2e6a',2)
      }
    })
  }
  add('vault-mist','蓝色反光','特效',228,235,1625,684,c=>{
    for(const [x,y,w,h,col] of [[1418,818,338,481,'#739ae8b5'],[1075,849,417,420,'#4970bb96'],[1282,572,227,352,'#697fd583'],[545,638,220,271,'#20387593']])
      glow(c,x,y,w,h,col)
    const rnd=rand(212)
    for(let i=0;i<61;i++)glow(c,416+1268*rnd(),362+527*rnd(),150,170,'#465ec216')
  })
  for(const [i,[x,y,a,s]] of [[1069,740,.1,31],[1036,785,.19,16],[1364,456,.21,16],[1593,665,-.24,31],[999,390,-.07,17],[1295,847,-.19,31],[1548,772,-.15,16]].entries()){
    add('cocoon-'+i,'岩壁虫茧 '+(i+1),'道具',x-55,y-72,110,145,c=>{
      c.translate(x,y)
      c.rotate(a)
      c.scale(s/30,s/30)
      c.globalAlpha=.36
      oval(c,0,0,29,41,linear(c,-31,0,31,0,['#101942','#5378bd','#0a1242','#020828']),'#0b0c38',4)
      path(c,'M-24 -2 Q-35 -29 -7 -39 Q-24 -35 -24 -2 M-29 2 Q-21 -16 29 -7 M-28 17 Q-19 6 23 10',null,'#81a7e1',5)
    })
  }
  for(const i of [0,1]){
    add('gate-'+i,i?'右侧石柱':'暗处洞壁','建筑',i?1740:0,0,i?180:121,908,c=>{
      const rnd=rand(733)
      c.translate(i?1810:38,0)
      if(!i)c.scale(-1,1)
      c.fillStyle=i?'#000109':'#00000693'
      c.fillRect(-28,0,150,903)
      if(i){
        for(let j=0;j<24;j++) stone(c,-49+rnd()*9,j*27,67+rnd()*45,29, j%2?'#18204a':'#293267')
        path(c,'M-47 653 Q20 703 43 623 Q61 583 121 575 M-47 650 Q19 692 40 617 Q69 554 121 566',null,'#101946',16)
        path(c,'M-47 647 Q23 706 42 623 Q63 578 122 573',null,'#475698',3)
        for(let j=0;j<8;j++)oval(c,j*11-41,651+5*Math.sin(j*.6),7,17,linear(c,-28,636,2,686,['#303e85','#020319','#7c8edc']),dark,3,-.4)
        for(let j=0;j<3;j++)stone(c,-29-j*6,839+18*j,61+j*30,27,'#232b67')
        for(let j=0;j<5;j++){
          const x=-41+j*8
          path(c,`M${x} 667 l-1 196 l4 28 l3 -25 l-1 -201 Z`,linear(c,x,651,x,895,['#020315','#10113c','#a9b6e7']),ink,1.5)
          for(let n=0;n<11;n++)oval(c,x+3,684+n*18,3,10,null,'#020317',1.7)
        }
      }
      for(let j=0;j<10;j++)spiral(c,i?77+rnd()*60:13+rnd()*47,26+j*88,rnd()*59+42,rnd()*tau,i?'#212b69':'#0f153d')
      if(!i){c.fillStyle=linear(c,-82,0,54,0,['#00000000','#00000085','#000000aa']);c.fillRect(-82,0,136,880)}
    })
  }
  add('rubble','坍塌碎石堆','地形',0,730,1766,179,c=>{
    const rnd=rand(3322)
    for(let i=0;i<68;i++){
      const x=rnd()*1745,y=880+21*rnd(),r=9+19*rnd()
      c.globalAlpha=.45
      oval(c,x,y,r,r*1.1,linear(c,x-r,y,x+r,y+8,['#0b124a','#9bb3e7','#536595','#222757']),'#0b1144',2,-.38)
    }
    c.globalAlpha=.96
    for(const [x,y] of [[250,856],[371,831],[418,854]]) {
      for(let j=0;j<4;j++)oval(c,x+j*2,y+j*29,36+5*j,54,linear(c,x-38,y,x+30,y,['#293b70','#040922','#010215','#0c1543']),'#192659',2)
      path(c,`M${x-39} ${y-19} q28 -24 69 -8 M${x-51} ${y+18} q14 -20 98 -14`,null,'#4d5b90',4)
    }
  })
  function smoke(c,x,y,size,rnd,color) {
    glow(c,x,y,size*1.25,size*1.3,color)
    for(let j=0;j<28;j++){
      const a=rnd()*tau,d=rnd()*size*.96,r=5+rnd()*size*.44
      c.globalAlpha=.22+rnd()*.31
      glow(c,x+Math.cos(a)*d,y+Math.sin(a)*d,r,r,color)
    }
    c.globalAlpha=1
  }
  for(const [i,[x,y,angle]] of [[390,443,.29],[675,206,-.3],[921,12,.04],[1267,99,-.34]].entries()){
    add('meteor-'+i,'橙光落石 '+(i+1),'特效',x-145,Math.max(0,y-558),290,Math.min(y+196,754),(c,u,a,power=1)=>{
      const rnd=rand(i+779)
      const shift=Math.sin(tau*u)*power*52
      for(let j=1;j<=13;j++){
        const py=y-41*j+shift*.59
        if(py>-61)smoke(c,x+19*(Math.sin(j*2.1)*(1-power)+Math.sin(j*2.1+u*tau)*power),py,24+rnd()*23,rnd,'#345ab976')
      }
      c.translate(x+10*Math.sin(tau*u)*power,y+shift)
      c.rotate(angle+.4*Math.sin(u*tau)*power)
      c.scale(i===0?.87:1,1)
      const core=linear(c,0,-45,0,39,['#555990','#02041e','#0b0417','#070314','#625789'])
      oval(c,0,0,53,37,core,'#222759',4)
      for(let j=-1;j<2;j++) oval(c,j*27,0,24,36,null,'#6971a3c4',3.3)
      for(const [x1,y1,r] of [[-47,0,12],[-30,27,10],[10,28,18],[45,-4,15],[5,-37,9],[-20,-33,7]]){
        glow(c,x1,y1,r*2.5,r*2.5,'#ff8b5895')
        oval(c,x1,y1,r,r*.83,'#f5b397d8')
        oval(c,x1,y1,r*.48,r*.44,'#e38f7f96')
      }
      glow(c,0,0,79,77,'#fcb5aa20')
    },{fall:'坠落与升烟'},{duration:2100+i*210})
  }
  add('smoke','地面尘雾','特效',0,389,709,601,(c,u,a,power=1)=>{
    const rnd=rand(3153)
    for(let i=0;i<17;i++){
      const x=335+rnd()*176+27*(Math.cos(i)*(1-power)+Math.cos(u*tau+i)*power)
      smoke(c,x,548+i*18+18*(Math.sin(i*.3)*(1-power)+Math.sin(u*tau+i*.3)*power),60,rnd,'#344c9489')
    }
    for(let i=0;i<10;i++)glow(c,i*38,869+15*(Math.sin(i*.3)*(1-power)+Math.sin(u*tau+i*.3)*power),130,42,'#5277c38c')
  },{puff:'烟尘翻卷'},{duration:4300})
  add('fallen','倒下的卫兵','角色',1010,782,202,124,c=>{
    path(c,'M1062 863 Q1062 815 1112 818 L1145 828 Q1176 819 1196 841 Q1155 829 1145 863 Q1130 891 1107 889 Z','#bbc1d9',dark,3.5)
    for(const [x,y] of [[1140,856],[1127,831],[1082,813]])oval(c,x,y,9,6,dark,null,0,-.75)
    oval(c,1073,862,49,52,'#4e5895',dark,4,-.54)
    oval(c,1053,869,25,42,'#68719d',dark,3,-.38)
    oval(c,1041,842,10,5,dark,null,0,-.7)
    oval(c,1059,867,11,6,dark,null,0,-.57)
    path(c,'M1091 901 Q1139 841 1071 811 M1110 855 L1128 857',null,dark,4)
  })
  add('left-fallen','烟尘下的甲壳','角色',0,783,182,118,c=>{
    c.globalAlpha=.64
    oval(c,74,854,94,34,linear(c,92,825,100,880,['#03091e','#425587','#5476b2']),'#081032',3,.22)
    for (let j=0; j<5; j++){
      c.save()
      c.translate(j*22-10,849+j*2)
      path(c,'M-4 12 Q8 -48 34 -43 M11 -4 Q20 -33 40 -41',null,'#01061e',4)
      c.restore()
    }
    glow(c,74,869,133,61,'#5a76bbdd')
  })
  add('fallen-geo','遗落的吉欧','道具',908,839,80,58,(c,u,a,power=1)=>{
    oval(c,955,867,20,21,'#02071e')
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4
      const x=955+Math.sin(a)*12,y=867+Math.cos(a)*13
      oval(c,x,y,6,7,linear(c,x,y-6,x,y+6,['#7085c9','#29356c','#070d2f']),ink,1.5,-a)
    }
    glow(c,951+8*Math.sin(u*tau)*power,858,16,14,'#86b4ffd1')
  },{shine:'反光'})
  warrior()
  add('floor','断裂石板平台','地形',0,888,1920,192,c=>{
    const rnd=rand(133)
    c.fillStyle='#000005'
    c.fillRect(0,903,1920,177)
    for(let x=-55;x<1920;x+=83+9*rnd())stone(c,x,910+rnd()*2,92,29,'#223365')
    for(let x=-55;x<1920;x+=95+rnd()*4)stone(c,x,893+rnd()*3,99,26,x>600?'#5565ad':'#131835')
    for(let j=0;j<97;j++) spiral(c,12+rnd()*1900,954+rnd()*136,10+rnd()*42,rnd()*tau,'#151d49')
    for(let j=0;j<49;j++){
      const x=8+rnd()*1909, y=942+rnd()*55
      oval(c,x,y,16,11,linear(c,x-4,y-11,x+4,y+6,['#283370','#101740','#000006']),dark,2,rnd()*tau)
    }
  })
  for(const [i,[x,y,r]] of [[58,981,44],[231,967,67],[350,975,44],[551,996,36],[804,993,64],[924,985,63],[1035,983,52],[1164,976,46],[1288,976,60],[1412,961,65],[1550,979,42],[1798,958,67]].entries()){
    add('shell-'+i,'岩层化石 '+(i+1),'地形',x-r-16,y-r-16,r*2+32,r*2+32,c=>{
      spiral(c,x,y,r,i*2.3,i<5?'#1d2854':'#6171bf')
      const shade=linear(c,x,y-r,x,y+r,['#00000004','#00000a63','#000000fc'])
      oval(c,x,y,r+4,r+5,shade)
    })
  }
  add('foreground-shade','化石 · 底部投影','光影',0,919,1920,161,c=>{
    c.fillStyle=linear(c,0,919,0,1080,['#00000000','#000000ba'])
    c.fillRect(0,919,1920,161)
  })
  add('shockwave','冲击波 · 蓝雾','特效',0,478,1910,486,c=>{
    const rnd=rand(290)
    for(const [x,y] of [[289,806],[374,575],[1089,826],[1595,847],[1684,777],[1790,826],[1723,722],[1614,784],[131,875]]) {
      smoke(c,x,y,48,rnd,'#3f5aad69')
    }
    for(const [x,y] of [[489,773],[462,791],[397,812],[14,824],[93,784]]){
      path(c,`M${x} ${y} q12 -13 44 -21 Z`,linear(c,x,y,x+44,y-21,['#e7edff03','#e4deff91','#dae5ff00']))
    }
  })
  add('spores','洞厅微光','特效',0,0,1920,942,(c,u,a,power=1)=>{
    for(const [j,[x,y,r]] of [[27,226,6],[123,84,3],[334,276,4],[358,283,3],[605,454,6],[832,357,7],[926,286,4],[1293,303,4],[1388,338,9],[1514,626,7],[1731,697,9],[1581,819,10],[1464,730,3],[114,261,3],[532,28,4],[1848,781,4]].entries()){
      c.save()
      c.translate(x+9*Math.sin(u*tau)*power,y+11*Math.sin(u*tau*2)*power*Math.cos(j))
      glow(c,0,0,r*3.1,r*3.1,'#d2ddfd6b')
      glow(c,0,0,r*1.35,r*1.35,'#f2f6ffcd')
      c.restore()
    }
  },{float:'浮沉'},{duration:4500})
  for(const [i,[x,y,w,h]] of [[190,418,191,367],[532,121,466,482],[728,318,542,470]].entries()){
    add('shards-'+i,'碎裂岩屑 '+(i+1),'特效',x-159,Math.max(0,y-289),w+244,h+(i===1?230:499),(c,u,a,power=1)=>{
      const rnd=rand(321+i)
      const coords=[
        [[182,457],[273,361],[132,593],[261,586],[224,614],[178,713],[256,814],[305,578],[210,770],[170,644],[349,766],[238,660],[154,522],[287,484],[218,362],[312,291],[316,569],[215,791],[167,723],[340,792],[118,441],[236,498],[211,584],[195,747],[295,233]],
        [[647,596],[753,588],[634,377],[611,420],[656,403],[512,350],[679,230],[716,171],[799,126],[768,360],[792,292],[945,269],[655,554],[642,375],[653,406],[645,428],[679,241],[902,394]],
        [[732,405],[812,444],[873,401],[785,500],[739,437],[1012,848],[1122,746],[1223,465],[873,376],[766,403],[816,462],[844,469],[834,443],[727,403],[876,391]]
      ][i]
      for(const [sx,sy] of coords){
        const s=8+rnd()*14, t=Math.sin(u*tau)*power
        c.save()
        c.translate(sx+t*(rnd()-.5)*56,sy+t*35)
        c.rotate(rnd()*tau+.7*t)
        c.scale(s,i===1?s*.47:s)
        path(c,'M-1 -.6 L-.17 -1 Q.4 -.9 .8 -.26 L1 .22 L.52 .87 L-.83 .42 Z',linear(c,0,-1,0,1,['#01021a','#1d264d','#00010b']),'#01020f',.17)
        path(c,'M-.8 -.6 L-.24 -.92 L.27 -.69',null,'#4e5792',.08)
        c.restore()
      }
    },{crack:'飞溅'},sync)
  }
  for(const [j,[x,y,w,h,particles]] of [
    [108,362,294,440,[[186,434,10],[295,445,11],[250,548,12],[263,590,9],[296,742,8],[232,657,6],[164,573,6]]],
    [555,123,425,500,[[763,206,8],[773,224,7],[901,223,12],[847,289,7],[777,333,11],[764,316,7],[760,365,10],[649,433,6],[672,432,4],[621,521,5],[638,482,4],[643,500,4]]],
    [889,487,166,255,[[991,653,5],[975,570,5],[963,555,2]]]
  ].entries())add('sparks-'+j,'橙色火星 '+(j+1),'特效',x-19,y-50,w+38,h+100,(c,u,a,power=1)=>{
    for(const [sx,sy,r] of particles){
      c.save()
      c.translate(sx+16*Math.sin(tau*u)*power,sy-32*Math.sin(tau*u)*power*Math.sin(sx))
      c.rotate(Math.sin(sy)*.45+(sx<700&&sx>530?1:0)+.32*Math.sin(tau*u)*power)
      glow(c,0,0,r*3,r*3,'#ff55002f')
      oval(c,0,0,r,r+4,j?'#ff963f':'#d57731')
      c.restore()
    }
  },{flare:'余烬上扬'},sync)
}
