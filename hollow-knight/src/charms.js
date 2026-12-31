// 护符使用局部的 80×80 绘图坐标。同一枚护符在收藏、装备槽和详情中复用轮廓。
scenes.charms=function(add){
  const ink='#030211', white='#fff', wave=u=>Math.sin(Math.PI*u*2)
  function mirror(c,fn){
    for(const k of [1,-1]){c.save();c.scale(k,1);fn(k);c.restore()}
  }
  function stamp(c,kind){
    const shade=(...colors)=>linear(c,-34,-17,27,27,colors)
    const edge=(s,f,w=2,k=ink)=>path(c,s,f,k,w)
    const blue=shade('#c5d6ff','#0b163c','#597ab4','#0c1835','#6e96d3')
    const rose=shade('#ffe5db','#7b4c6d','#e59daf','#473247','#ffe1d2')
    const brass=shade('#ffedbc','#674553','#24223c','#eda987','#331827')
    const dark=shade('#08091a','#30293c','#060514'),ice=shade('#fff','#7ea8d6','#122748','#ebd9fe')
    const disk=(r,f,s=ink)=>oval(c,0,0,r,r,f,s,2)
    if(kind==='amber'){
      edge('M0 -40L29 -22Q45 0 29 23L0 40L-30 23Q-44 0 -29 -23Z',shade('#ffd67b','#c87511','#ffb13c','#612406','#fb9236'),2,'#fff2c9')
      edge('M0 -24L18 -10L18 12L0 26L-18 12L-18 -10Z',shade('#a24f0d','#fff9b6','#542319','#8d420b'),3,'#fff3b5')
      path(c,'M0 -40V-24M0 40V26M-29 -22L-18 -10M29 -22L18 -10M29 23L18 12M-30 23L-18 12',null,'#fff3b5',2.4)
      glow(c,-9,-19,16,18,'#fff')
      return
    }
    if(kind==='dream'||kind==='wheel'){
      const dream=kind==='dream'
      disk(36,dream?'#441731':ink,dream?'#ffdaae':'#b4c4d1')
      c.shadowColor='#ffcdaa';c.shadowBlur=dream?4:0
      for(let i=0;i<12;i++){
        c.rotate(Math.PI/6)
        if(dream)oval(c,0,-12,12,26,null,'#ffddbf',1.1)
        else edge('M0 -38L5 -25L0 -8L-5 -25Z',rose)
      }
      disk(dream?23:8,dream?null:blue,white);return
    }
    if(kind==='lens'||kind==='eye'){
      disk(39,kind==='eye'?rose:shade('#fff','#457492','#052046','#fff'),'#ffebfc')
      if(kind==='eye'){
        disk(28,rose);disk(11,blue);disk(6,ink)
        path(c,'M-39 -15Q-27 -28 0 -30T38 -18 M-39 11Q-29 6 -24 12 M25 8L38 12 M-29 29Q0 39 32 24',null,ink,2)
      }else{
        const r=rand(192)
        for(let i=0;i<35;i++)oval(c,r()*48-24,r()*46-21,4,7,ice,'#080923',1,-.42)
        glow(c,-20,-23,32,31,'#fffeff')
      }
      return
    }
    if(kind==='guard'){
      disk(39,blue);disk(35,dark);disk(27,brass);disk(22,dark)
      for(let i=0;i<12;i++){
        c.rotate(Math.PI/6);oval(c,0,-36,8,4,ice,ink,2)
        edge('M-6 -5 Q-13 -20 2 -15Q7 -12 1 -11',null,2,'#61677c')
      }
      return
    }
    if(kind==='plume'){
      for(let i=-4;i<=4;i++){
        c.save();c.translate(0,37);c.rotate(i*.23)
        c.scale(1,1-Math.abs(i)*.09)
        edge('M0 0L-8 -53L-4 -56L-3 -76L3 -76L4 -56L8 -53Z',ice);c.restore()
      }
      return
    }
    if(kind==='needle'){
      mirror(c,()=>{for(let i=0;i<4;i++)oval(c,18,16-i*7,23-i,7,brass,ink,1.5,-.43)})
      edge('M-5 -2C-58 -3 -26 -37 0 -36C35 -36 54 -2 5 -2Q2 61 0 40Q-5 38 -5 -2Z',shade('#ffeed9','#968f8b','#ede3cc','#66677c'))
      for(const x of [-15,15])oval(c,x,-14,10,6,ink)
      return
    }
    if(kind==='wing'||kind==='pearl'){
      disk(38,kind==='pearl'?ice:dark)
      mirror(c,()=>{
        for(let i=0;i<5;i++){c.rotate(.23);oval(c,13+i*2,-19,6,20-i*1.8,kind==='pearl'?ice:rose,ink,1.3,.24)}
      })
      if(kind==='pearl'){disk(20,shade('#fff','#9590b0','#fff'));return}
      mirror(c,()=>oval(c,15,19,7,16,rose,ink,2,.69));return
    }
    if(kind==='petal'){
      disk(38,'#eeecf2','#fff')
      mirror(c,()=>{for(let i=0;i<4;i++){c.rotate(.39);edge('M0 13Q-9 0 0 -34Q13 -7 0 13',ice,1.2)}})
      return
    }
    if(kind==='seal'){
      disk(36,dark)
      c.rotate(-.7)
      for(let i=0;i<4;i++){c.save();c.translate(0,-21+i*13);edge('M-32 0Q0 12 32 0L25 13Q0 26 -23 16Z',brass);c.restore()}
      edge('M-4 35V-37H4V35Z',ice);return
    }
    if(kind==='scarab'||kind==='halo'){
      disk(38,dark)
      mirror(c,()=>{
        for(let i=0;i<9;i++){c.rotate(.37);oval(c,0,-35,7,4,rose,ink,1.6)}
        if(kind==='scarab')oval(c,14,-31,13,5,ice,ink,2,-.74)
      })
      if(kind==='scarab'){
        disk(23,blue)
        oval(c,0,-16,14,13,ice,ink,2)
        for(const x of [-7,7])oval(c,x,-14,4,6,ink)
        for(let j=0;j<6;j++){c.rotate(Math.PI/3);oval(c,0,16,9,6,ice,ink,2)}
        disk(9,ice);return
      }
    }
    if(kind==='crest'||kind==='heart'||kind==='thorn'){
      disk(37,dark)
      mirror(c,()=>{
        for(let j=0;j<4;j++){
          c.save();c.translate(0,8*j);c.scale(1-.11*j,1)
          edge('M1 16Q1 -34 31 -28Q40 -24 38 -4Q32 -24 1 16Z',kind==='crest'?brass:kind==='thorn'?rose:blue)
          c.restore()
        }
      })
      if(kind==='heart')edge('M0 37L-23 1L0 -36L23 1Z M0 -36V31',rose)
      return
    }
    if(kind==='halo')c.scale(.8,.8)
    const shell=kind==='halo'?shade('#acffff','#157cb9','#121342','#57c1ff'):blue
    disk(39,shell)
    mirror(c,()=>{
      edge('M1 33C31 35 42 17 33 -9Q29 -33 11 -29L6 -20Q15 -12 8 -1Q0 7 1 33Z',shell)
      edge('M1 30Q25 32 17 8Q10 -1 1 0Q-4 9 1 30Z',shell)
      edge('M0 15C27 26 42 -10 23 -25Q23 -4 7 2Q2 4 0 15Z',shell)
      path(c,'M28 -16C36 10 16 15 4 12 M16 24Q27 24 31 19',null,'#bbd7ff9c',1.8)
    })
    edge('M-17 -34Q-1 -45 17 -34C21 -14 11 4 0 4 Q-18 0 -17 -34Z',linear(c,-17,0,17,0,['#0c2453','#7198d8','#1e386c','#162c55','#7d9edf','#0c2145']))
    edge('M-17 -21 Q0 -31 17 -21 M-10 -4Q0 -13 10 -4',null)
  }
  add('interior','休憩处暗景','建筑',0,0,1920,1080,c=>{
    c.fillStyle='#000';c.fillRect(0,0,1920,1080)
    glow(c,907,805,827,724,'#201e1e');glow(c,1540,525,330,355,'#100602')
    for(let i=0;i<8;i++){
      c.save();c.translate(129+210*i,867)
      path(c,'M0 0Q5 -181 101 -237Q201 -178 205 0 M0 0Q6 -292 101 -313Q196 -264 205 0 M0 0V-532M100 0V-239',null,'#040305aa',6)
      c.restore()
    }
    for(let i=0;i<21;i++)oval(c,15+i*87,891,68,16,'#09080a','#030305',6,-.2)
  })
  add('hero','长椅上的小骑士','角色',820,682,158,188,c=>{
    path(c,'M882 783L860 824 L888 820L896 843L904 823L943 836L917 778','#08070a')
    path(c,'M871 749Q855 716 886 717Q859 751 916 746L924 717Q945 723 928 754Q934 799 902 798Q857 793 871 749Z','#252323','#040307',4)
    for(const x of [887,915])oval(c,x,784,8,6,'#020104')
  })
  add('bench','铁艺长椅','道具',752,760,297,132,c=>{
    path(c,'M781 866V820H1005V866M949 813Q995 742 1012 813 M797 815Q789 761 836 802',null,'#030207',11)
  })
  add('divider','收藏区分隔线','菜单',133,451,1032,14,c=>{
    path(c,'M140 458H1158',null,linear(c,150,0,1150,0,['#fff0','#fffd','#fff','#fffc','#fff0']),4)
  })
  const title=(id,s,x,y,w,h,bold=false,center=false)=>{
    add(id,s,'文字',x-5,y-h-6,w+10,h+28,c=>{
      c.fillStyle=white;c.font=(bold?'bold ':'')+h+'px "Times New Roman",serif'
      if(center)c.textAlign='center'
      c.scale(w/c.measureText(s).width,1);c.fillText(s,(x+(center?w*.5:0))*c.measureText(s).width/w,y)
    })
  }
  title('heading','Charms',895,111,119,34,true)
  title('equipped','Equipped',204,223,138,36)
  title('notches','Notches',207,413,92,28)
  title('collection','Collection',207,516,151,36)
  title('propede','Propede Shell',1369,249,232,38,true)
  title('cost','Cost',1409,306,51,28)
  title('desc-1','Protects its bearer with a hard shell while',1208,555,465,27)
  title('desc-2','focusing SOUL.',1208,590,180,27)
  title('desc-3','The shell is not indestructable, and will shatter if',1208,658,548,27)
  title('desc-4','it absorbs too much damage.',1208,692,318,27)
  title('equip','Equip',1628,904,61,25)
  add('equip-key','装备按键','菜单',1698,870,54,54,c=>{
    c.beginPath();c.roundRect(1705,878,39,38,6);c.strokeStyle=white;c.lineWidth=1.5;c.stroke()
    c.fillStyle=white;c.font='22px sans-serif';c.fillText('Z',1718,905)
  })

  for(const [side,left] of [['left',true],['right',false]]){
    const k=left?1:-1,X=left?0:1927
    title('tab-'+side,'Inventory',left?120:1679,108,131,31)
    add('button-'+side,'物品栏切换 '+(left?'左':'右'),'菜单',left?77:1755,43,101,83,c=>{
      const x=left?119:1761
      c.beginPath();c.roundRect(x,50,49,25,4);c.fillStyle=white;c.fill()
      c.fillStyle=ink;c.font='25px "Times New Roman",serif';c.fillText(left?'LT':'RT',x+8,72)
      c.translate(X,0);c.scale(k,1)
      path(c,'M86 100L103 89L97 100L104 113Z M95 88L105 101L94 112',null,white,3)
    })
    add('filigree-'+side,'角花 '+(left?'左':'右'),'菜单',left?56:1561,81,320,925,c=>{
      c.translate(X,0);c.scale(k,1)
      const line=(d,w=4)=>path(c,d,null,white,w)
      line('M97 250C99 232 78 259 100 263C134 260 57 149 111 137C161 126 168 165 301 127 M90 164C158 90 172 174 348 99',4.8)
      line('M90 164 Q142 163 118 145C111 172 149 166 134 156')
      line('M102 467C85 449 136 450 74 518C133 583 89 593 101 570 M109 476Q97 508 123 518Q96 533 110 572M87 497L72 518L87 540L85 519L102 508L109 519L101 531L85 519Z')
      line('M95 830 C78 831 82 801 100 819C116 841 74 869 86 912C107 902 115 924 94 933C73 929 95 906 95 925 M117 953C141 962 128 927 113 939C79 974 150 1004 211 976Q246 959 279 969',5)
      line('M155 980Q110 966 162 971Q168 947 135 945Q134 929 114 930 M89 906Q106 913 117 927Q102 894 122 906Q130 913 121 914 M232 968Q259 962 257 977Q252 986 246 976')
      line('M122 967 Q132 991 187 981 M82 899 L88 911',2)
    })
  }
  add('flourish','标题花饰','菜单',437,79,1038,110,c=>{
    c.translate(955,0);mirror(c,()=>{
      path(c,'M0 152C118 146 113 77 226 112C249 118 274 110 262 98C246 95 252 110 258 105 M119 134C100 121 124 112 177 123Q282 151 306 125C329 91 282 96 290 118Q297 129 300 115C306 163 408 87 464 114',null,white,4.4)
      path(c,'M2 152L12 164L0 173L5 163L0 156 M129 120C200 81 267 184 427 106Q474 95 500 102 M136 113Q110 124 113 111Q116 103 123 112',null,white,3.3)
    })
  })
  add('footer','底部花饰','菜单',648,927,618,78,c=>{
    c.translate(959,0)
    mirror(c,()=>path(c,'M19 969 C101 888 132 1009 230 966 C316 948 290 988 283 976 M24 966C103 933 116 987 171 976Q157 948 160 964 M20 964Q23 985 29 972',null,white,5))
    oval(c,0,965,9,13,null,white,3);path(c,'M-9 961H9M-9 970H9',null,white,3)
  })
  for(const [i,x] of [337,389,439,490,540,589,640,1497,1544].entries()){
    const y=i>6?300:404,lit=i<5||i>6
    add('notch-'+i,'槽位 '+(i+1),'菜单',x-28,y-28,56,56,c=>{
      if(lit)glow(c,x,y,22,22,'#fff')
      oval(c,x,y,9,9,lit?'#eee':'#131e2d',lit?'#d9d9e1':'#212f41',3)
      oval(c,x,y,4,4,lit?white:'#040408',lit?'#bebeca':'#131523',2)
    })
  }
  const selected={equip:'装备脉冲',glint:'高光扫过'}
  function item(id,kind,x,y,s,lit,active=false){
    const b=Math.ceil(54*s)
    add(id,kind?'护符 · '+kind:'空位 '+id,'菜单',x-b,y-b,b*2,b*2,(c,u,a,p)=>{
      c.translate(x,y);c.scale(s,s)
      if(!kind){
        const rim=linear(c,0,-15,9,15,['#26232a','#414047','#262427'])
        oval(c,0,0,16,16,rim,'#040506',2);oval(c,0,0,9,9,'#212023','#050505',3);return
      }
      c.globalAlpha=lit?1:.55
      if(active){
        const t=p*Math.sin(u*Math.PI)**2
        if(a==='equip'){c.scale(1+.078*t,1+.078*t);glow(c,0,0,43,43,'#99cafe')}
        stamp(c,kind)
        if(a==='glint'&&t){
          c.globalCompositeOperation='source-atop'
          c.globalAlpha=Math.min(1,t)
          c.rotate(.35)
          const x=u*130-65
          c.fillStyle=linear(c,x-12,0,x+12,0,['#fff0','#bcdcffb8','#fff0'])
          c.fillRect(x-12,-46,24,92)
        }
      }else stamp(c,kind)
    },active?{glint:selected.glint,equip:selected.equip}:{},{link:active?'shell':'',duration:2620})
  }
  for(const [i,k] of ['scarab','amber','crest',null].entries())item('worn-'+i,k,256+i*109,312,k?1.12:.94,true)
  add('selection','选中角标','菜单',560,506,160,165,(c,u,a,p)=>{
    c.translate(640,589);const v=wave(u)*p
    glow(c,0,0,75,75,'#729befa6')
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2)
      c.save();c.translate(2*v,2*v)
      path(c,'M33 61C19 55 27 71 44 58Q62 51 50 50Q46 66 62 59Q50 38 62 31Q68 38 59 37',null,white,4)
      c.restore()
    }
  },{focus:'焦点闪动'},{link:'shell',duration:1940})
  const rows=[
    ['scarab','wheel',null,'crest','shell','wing',null,null,'halo'],
    ['heart','eye',null,'seal','thorn','plume',null,null,null],
    [null,null,'guard','needle','lens',null,'petal',null,null],
    [null,'amber','dream',null,null,'pearl',null,null,null]
  ]
  rows.forEach((row,j)=>row.forEach((kind,i)=>{
    const x=228+102*i+(j%2?55:0)+(kind==='shell'?4:0),y=589+90*j,id=j+'-'+i
    item(kind==='shell'?'shell':'slot-'+id,kind,x,y,1,!['scarab','crest','amber'].includes(kind),kind==='shell')
    if(['halo','heart','plume','petal','pearl'].includes(kind)){
      add('new-'+id,'未读蓝点 '+id,'光效',x-66,y-54,39,42,(c,u,a,p)=>{
        c.translate(x-46,y-33);c.globalAlpha=.86+.065*wave(u)*p
        glow(c,0,0,18,18,'#548cf7');oval(c,0,0,5,5,'#7fbdff')
      },{spark:'提示闪动'},{duration:2020+i*172})
    }
  }))
  item('shell-large','shell',1487,419,1.51,true,true)
}
