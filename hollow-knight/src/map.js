// 以画面坐标保留地图每个出入口，文字、图标、站牌均可单独移动。
scenes.map=function(add){
  const pen=c=>(s,f,w=4,edge='#01020b')=>path(c,s,f,edge,w)
  const wave=u=>Math.sin(u*Math.PI*2)
  function cap(c,r,x,y,l,a){
    c.save();c.translate(x,y);c.rotate(a);c.scale(l/100,l/100)
    const shape='M-101 12 C-101 -58 -64 -100 -6 -97 Q79 -102 100 -6 Q117 91 7 102Q-93 98 -101 12Z'
    pen(c)(shape,linear(c,3,-100,15,97,['#182738','#17263a','#0d1e32','#030b1b']))
    c.clip(new Path2D(shape))
    for(let i=0;i<46;i++){
      const X=164*r()-87,Y=152*r()-109
      c.globalAlpha=.2+.58*r()
      oval(c,X,Y,3+r()*7,4+r()*4,'#cd7b4c',null,0,.5*r())
    }
    c.restore()
  }
  add('cavern','菌菇洞窟','地形',0,0,1920,1080,c=>{
    c.fillStyle='#00040a';c.fillRect(0,0,1920,1080)
    glow(c,826,614,1240,720,'#1d4978')
    glow(c,867,615,643,454,'#1a6269b0')
    const r=rand(314)
    for(let i=0;i<82;i++){
      const x=r()*2000
      glow(c,x,450+r()*377,43+r()*86,151,r()>.28?'#32427652':'#0a151d9a')
    }
    for(let i=0;i<36;i++){
      let x=r()*2000,y=524+r()*105
      if(i<19){x=i*109;y+=9}
      cap(c,r,x,y,61+57*r(),r()*2-1.2)
    }
    for(let i=0;i<55;i++)cap(c,r,i*37,669+r()*165,53+r()*25,r()*2-1)
    for(let i=0;i<108;i++)cap(c,r,i*18,754+r()*99,16+r()*26,r()*2-1)
    for(let i=0;i<105;i++)cap(c,r,r()>.42?1600+r()*390:r()*358,r()*257-17,57+r()*78,r()*3)
    glow(c,868,756,516,373,'#c6e7d6ab')
    glow(c,940,404,111,85,'#f1c07754')
  })
  add('ledge','悬空菌台','地形',758,0,284,225,c=>{
    const r=rand(1)
    c.fillStyle='#020815';c.fillRect(826,20,135,133)
    for(let i=0;i<19;i++)cap(c,r,845+r()*79,33+85*r(),20+r()*25,r())
    oval(c,893,79,75,83,'#000816ac')
  })
  function stalk(c,x,y,X,Y,s,small,u){
    const stem='M'+X+' '+Y+'Q'+(x+46*s)+' '+(Y*.49+y*.51)+' '+(x+u)+' '+y
    pen(c)(stem,null,s*33)
    pen(c)(stem,null,s*25,'#182636')
    pen(c)(stem,null,s*9,'#3c4047')
    c.translate(x+u,y);c.scale(s,s)
    if(small){
      const r=rand(x)
      pen(c)('M-49 19Q-46 -46 4 -40Q41 -38 47 2Q44 26 -49 19Z','#0f1926')
      for(let i=0;i<21;i++)oval(c,(r()-.48)*62,-29+r()*19,3,2+r()*3,'#985a40')
      oval(c,0,13,47,16,'#02030b','#000',4)
      for(let i=-5;i<6;i++)path(c,'M0 8 q'+(i*6)+' 3 '+(i*8)+' 15',null,'#16233d99',2)
    }else{
      oval(c,0,0,39,36,linear(c,0,-37,-4,31,['#f4af83','#4c193a','#1e1230','#090919']),'#010115',4,-.53)
      pen(c)('M-34 13C-15 49 51 15 29 -24Q2 11 -34 13Z','#130921')
      oval(c,-8,-18,24,12,'#391431','#14061a',4,-.6)
      oval(c,-12,-21,13,4,'#edac93',null,0,-.56)
      const r=rand(x)
      for(let i=0;i<10;i++)oval(c,r()*95-51,r()*84-46,r()*5,3,'#c5215494')
    }
  }
  for(const [i,[x,y,X,Y,s]] of [[1531,394,1490,849,1],[1273,548,1251,828,.94],[1214,537,1403,864,1],[1141,523,1316,870,1.06],[1113,567,1237,854,.79],[509,758,498,840,1],[739,759,756,840,1.18],[1338,759,1316,840,1.2]].entries()){
    add('fungus-'+i,'菌菇 '+(i+1),'植被',Math.min(x,X)-82,y-79,Math.abs(x-X)+183,Y-y+105,(c,u,a,p)=>{
      stalk(c,x,y,X,Y,s,i>4,6*wave(u)*p)
    },{bend:'菌柄摆动'},{duration:3950+i*333})
  }
  add('hero','查看地图的小骑士','角色',830,670,140,177,(c,u,a,p)=>{
    c.translate(0,-3*wave(u)*p)
    const d=pen(c)
    d('M881 776L857 774L882 792L873 822L884 816L905 823L909 807L929 824L918 776Z','#132238')
    d('M880 737Q880 712 906 700L900 711Q887 720 899 732L916 734Q926 729 921 710Q946 735 923 750Q932 788 898 784Q853 780 880 737Z','#b6b1a9',3)
    oval(c,902,768,7,9,'#000415')
  },{look:'低头查看'},{duration:3600})
  add('moss','苔藓与土层','地形',0,735,1920,345,c=>{
    const r=rand(1993)
    c.fillStyle='#000';c.fillRect(0,823,1920,270)
    for(let i=0;i<44;i++)rock(c,37*i,829)
    function rock(c,x,y){oval(c,x,y,51,8,'#222539','#020314',4)}
    for(let i=0;i<460;i++)cap(c,r,r()*2020-50,824+r()*84,9+r()*16,r())
    c.fillStyle=linear(c,0,820,0,943,['#0000','#0002','#000']);c.fillRect(0,820,1920,188)
    for(let i=0;i<26;i++)cap(c,r,r()*172+1760,710+r()*145,20+14*r(),r())
  })
  add('shade','地图阅读暗角','光效',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,0,0,1920,0,['#000c','#0004','#0000','#0006','#000d'])
    c.fillRect(0,0,1920,1080)
    c.fillStyle=linear(c,0,0,0,1080,['#0008','#0006','#0000','#0001','#0006'])
    c.fillRect(0,0,1920,1080)
  })
  for(const [i,[x,y,r]] of [[706,313,11],[600,460,10],[621,397,7],[1158,319,6],[1436,464,5],[1280,299,6],[183,1022,9],[1176,938,8],[1318,1023,5],[735,1058,5],[907,320,3],[600,353,3],[1011,329,3],[1326,509,5],[641,523,6],[555,103,7],[721,468,4],[889,67,5]].entries()){
    add('spore-'+i,'金色孢子 '+(i+1),'光效',x-43,y-57,86,114,(c,u,a,p)=>{
      c.translate(x+4*p*wave(u*2),y-11*p*wave(u))
      c.globalAlpha=(i>14?.38:.72)+.12*p*wave(u)
      glow(c,0,0,r*2,r*2,'#f3a332c0');oval(c,0,0,r,r,'#cc622755')
    },{drift:'上下浮动'},{duration:3140+i*102})
  }

  const group={link:'map'}
  const outline=(c,str,color='#ffffed',fill='#5d593abb')=>{
    c.shadowColor='#f3f7c069';c.shadowBlur=3
    path(c,str,fill,color,2.7)
  }
  add('routes','真菌荒地通路','菜单',535,177,800,743,c=>{
    const edge=linear(c,0,197,0,910,['#ffffff','#ffffea','#fbf992'])
    outline(c,'M1058 190 Q1033 192 1034 207 V344H1030V356H1035V421H1020V405Q1020 399 1014 399H938Q935 399 935 406V452H907L906 540H897Q892 528 852 528V520H865V490Q865 482 857 481V472H878Q875 448 844 461Q828 485 831 519H839V527L821 532H727Q720 532 720 540H706L703 532H632Q622 532 614 542V570H578Q574 571 574 582H615V615H707V555H723V568L770 569V554H783V578L776 581V605H749Q742 605 742 620H818V632H750Q734 635 734 647V674H669L665 680H659V659H595L586 681L577 659H565V705L641 706V690H666V711H759V674H750V668H893V663H962V667H981V692H995V700H914V716H911V728H915V765H865V824H1096V817H1148V895H1143V908H1206V881Q1193 862 1171 882H1163V866H1206V751Q1206 734 1184 735V729H1282V699Q1230 678 1160 702Q1146 706 1124 695C1093 677 1033 685 1030 717H1024V621H997V614H1115V604H1127V613H1270V605H1323V594H1315V581H1273Q1269 559 1235 559H1134Q1102 561 1097 602H1065V585H1072V566H1091V528H1250V452H1258Q1258 422 1253 422H1223Q1207 425 1207 435H1200Q1200 416 1188 416H1108L1102 422H1090V375Q1091 364 1078 363V357H1118L1154 361H1204Q1208 323 1166 338L1161 343H1099L1091 348V211Q1091 190 1071 190',edge)
    outline(c,'M960 399V446H951V565L945 563L940 566L935 563L927 565L920 563L916 565H906V551H894V565H798V579Q804 581 804 596H851Q860 596 860 602V654Q886 654 911 645V613H875V588Q875 579 885 579H954Q973 579 973 596H930V645Q950 644 974 657H981V524Q984 501 1030 503V509Q1088 495 1091 517H1098Q1145 487 1206 516V449H1199V456L1194 458L1188 456L1179 458L1170 456L1165 458L1155 456L1141 458L1137 456L1128 458L1120 456H1107V435H1086V443L1078 441L1069 444L1062 441L1052 444L1041 442H1035V433H960',edge,null)
    // 擦去通路内中空部分，使背景物件透过。
    c.globalCompositeOperation='destination-out'
    path(c,'M953 451L959 449L961 435H1033V446H1088V437H1105V459H1202V451H1204V513Q1145 485 1095 515Q1084 495 1032 506V500Q983 499 979 524V654Q958 642 932 642V598H976Q975 577 954 577H885Q873 577 873 588V615H909V643L862 652V600L854 594H806L801 567H895L896 553H904V568H953Z','#000')
    c.globalCompositeOperation='source-over'
    outline(c,'M959 434H1036M966 433V413L973 399M1000 434V413L995 399M1008 433V399M1249 453L1254 423 M1137 577h12v6h-12Z M1160 576h9v6h-9Z M1195 576h29v9h-29Z M1283 604l3 -22h6l2 22 M1021 614v-13l6 4q7 -35 18 -1l7 -3v13M1032 614v-14l5 -7l5 7v14M1037 583v7',edge,null)
    outline(c,'M915 765V700H994 M928 765V758H978V711H986V729H1061V710H1098V729H1169V735Q1148 735 1148 750V805H1098C1093 767 1028 778 1024 803H1017V765Z',edge,null)
    c.globalCompositeOperation='destination-out'
    path(c,'M930 763V760H980V714H984V731H1063V712H1096V731H1167V733Q1146 734 1146 750V803H1100C1093 765 1027 776 1022 801H1019V763Z','#000')
    c.globalCompositeOperation='source-over'
    outline(c,'M871 824L874 805L882 792L893 805L895 824M877 824V813H886V824M899 824L903 803L912 786L921 803L924 824M907 824V812H915V824M872 804H922M966 824L971 800L979 807L990 786L999 803L1003 824M981 824L984 805H999M1046 824L1039 813L1047 792L1056 813L1050 824',edge,null)
  },{},group)

  add('queens-station','王后驿站站厅','菜单',540,522,192,108,c=>{
    outline(c,'M550 620V599Q558 588 571 598V620Z M574 570H614V541L623 533H702L707 540V615H615V582H574Z','#fff','#424353cd')
    outline(c,'M645 559h33v9h-33ZM645 587h33v9h-33Z','#fff','#11111cb8')
  },{},group)
  for(const [i,x,y] of [[0,1138,351],[1,592,610]]){
    add(i?'west-station':'station',i?'西侧站牌':'北侧站牌','菜单',x-74,y-74,148,148,(c,u,a,p)=>{
      c.translate(x,y)
      const t=Math.sin(Math.PI*u)**2*p
      if(a==='ping'){
        c.globalAlpha=t*.5
        oval(c,0,0,25+u*40,25+u*40,null,'#a3f9ff',3.4)
        c.globalAlpha=1
      }else{
        c.scale(1+.09*t,1+.09*t)
        glow(c,0,0,30+t*14,30+t*14,'#5deeff')
      }
      oval(c,0,0,24,24,'#02031a','#010219',3)
      oval(c,0,0,21,21,linear(c,0,-22,0,20,['#252652','#050822','#010111']),'#fff',2.2)
      path(c,'M-16 12V-4H-13V-15H13V-4H16V12L12 13V4H-12V13ZM-11 -12L-4 -10L0 -4L4 -10L11 -12L3 -12L0 -10L-3 -12Z M-8 -8L-5 -4H-9Z M5 -4L8 -8L9 -4Z','#6fe9ff')
      for(const x of [-7,7])oval(c,x,-5,2,2,'#182051')
    },{pulse:'站点脉冲',ping:'向外扩散'},{link:'map',duration:i?3470:2590})
  }
  for(const [id,label,text,x,y,size,max,dir] of [
    ['region','真菌荒地','Fungal Wastes',960,104,34,254,0],['fog','雾之峡谷','Fog Canyon',524,524,27,127,-1],
    ['queen','王后驿站','Queen’s Station',695,512,22,138,0],['cross','遗忘十字路','Forgotten Crossroads',1231,211,27,222,2],
    ['city','泪水之城','City of Tears',1393,569,27,133,1],['mantis','螳螂村','Mantis Village',1080,755,23,127,0]]){
    add(id,label,'菜单',Math.floor(x-max/2)-9,y-size-11,max+24,size+75,c=>{
      c.shadowBlur=5;c.shadowColor='#020312';c.fillStyle=id==='region'?'#fff2':id==='mantis'?'#fafcbf':'#fff'
      c.font=size+'px "Times New Roman",serif';c.textAlign='center';c.fillText(text,x,y,max)
      if(!dir)return
      c.translate(...(dir===2?[1135,247]:dir===1?[1368,600]:[567,545]))
      if(dir<0)c.scale(-1,1)
      if(dir===2)c.rotate(-Math.PI*.5)
      path(c,'M-18 0H6 M-3 -4Q8 0 -3 5 M2 -8L18 0L2 9Q10 0 2 -8M11 -3L8 0L11 2',null,'#fff',2.4)
    },{},group)
  }
}
