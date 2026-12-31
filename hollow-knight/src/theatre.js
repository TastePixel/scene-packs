// Gold, crimson and overgrown variants of the same terraced amphitheatre.
function stageHall(add,theme){
  const forest=theme==='moss', red=theme==='grimm'
  const [ink,dark,shadow,mid,metal,rim,sky,fire,haze]={
    grimm:['#1d0c1c','#37152b','#66213d','#a3445d','#d66874','#ffb194','#451836','#ef4768','#fa3964'],
    moss:['#04120f','#0a201e','#22493f','#527966','#91986d','#ffe8a3','#102424','#80ab6b','#96edb3'],
    paint:['#150e32','#1f1739','#4b385a','#986869','#eaa877','#fff7b6','#523451','#ffda94','#ffe0b2']
  }[theme]
  const W=forest?2500:1920,H=forest?1047:1080
  const X=forest?1266:red?1072:1096, Y=forest?60:89, scale=forest?.95:1
  const sx=x=>X+(x-1072)*scale,sy=y=>Y+(y-89)*scale
  function obj(id,label,kind,x,y,w,h,paint,clips,opts){
    add(id,label,kind,sx(x),sy(y),w*scale,h*scale,(c,...p)=>{
      c.translate(sx(0),sy(0));c.scale(scale,scale);paint(c,...p)
    },clips,opts)
  }
  add('vault','远廊与天光','远景',0,0,W,H,c=>{
    const r=rand(1674)
    c.fillStyle=sky;c.fillRect(0,0,W,H)
    glow(c,X,320,forest?998:1400,1080,fire)
    glow(c,X,420,730,550,fire)
    c.save(); c.filter='blur(12px)'
    c.translate(sx(0),sy(0));c.scale(scale,scale)
    path(c,'M-340 140 Q40 196 336 35 Q442 -21 558 -54 Q682 270 732 251 Q757 284 780 307 Q812 256 909 456 L439 501 L-300 280 M1305 120 Q1490 66 1558 -51 L2210 -51 L2231 326 Q1717 242 1658 204 L1644 446 L1460 494 Q1488 173 1422 220 Q1413 293 1411 470 L1350 466 L1345 223Z',sky+'df')
    if(red){
      path(c,'M745 190 Q791 -105 1030 -31 L1110 177 Q970 -106 807 137Z',fire)
      glow(c,1054,352,556,340,fire)
    }else{
      for(let i=0;i<6;i++){
        const x=627+i*122
        path(c,'M'+x+' -45 l90 0 -60 635 -183 0Z',rim+(forest?'18':'77'))
      }
      glow(c,1111,274,600,393,rim+(forest?'38':'cc'))
    }
    c.restore()
    const chorus=canvasTile(Math.ceil(W/4),163),d=chorus.getContext('2d')
    for(let i=0;i<1380;i++){
      const x=r()*W/4,y=r()*95+30+13*Math.sin(x/50)
      oval(d,x,y,4+6*r(),7+r()*13,[ink,mid,shadow,dark,metal][i%5]+'66')
      oval(d,x-2,y-6,2,2,rim+'60')
    }
    c.save();c.filter='blur(7px)';c.drawImage(chorus,0,forest?248:286,W,652);c.restore()
    for(let i=0;i<320;i++){
      glow(c,r()*W,r()*810,24+r()*112,28+r()*129,(i%3?ink:rim)+'0d')
    }
  })
  function capital(c){
    const grad=(x,a,y,b,colors)=>linear(c,x,a,y,b,colors)
    path(c,'M-138 -72H138V314H-138Z',grad(-138,0,138,0,[shadow,dark,ink,dark,dark,mid,shadow]),ink)
    const r=rand(883)
    for(let i=0;i<47;i++){
      const x=r()*270-135
      path(c,'M'+x+' -70v350',null,(i%4?ink:metal)+'32',1+r()*5)
    }
    for(const x of [-128,-104,94,123])path(c,'M'+x+' -70v350',null,ink+'85',5)
    path(c,'M-175 304Q-116 252 118 272L173 299Q149 350 151 383L161 399Q127 448 143 479L130 542L-139 534L-158 400L-134 374Z',grad(-157,0,157,0,[shadow,dark,ink,ink,shadow,dark]),ink)
    for(const y of [272,293,319,506,556,603,635,668]){
      c.save();c.translate(0,y)
      path(c,'M-154 29Q-156 -1 0 0Q159 1 155 27L148 57Q132 42 0 43Q-151 47 -144 60Z',grad(-152,0,152,0,[shadow,dark,ink,dark,mid,shadow]),ink)
      path(c,'M-153 23Q-137 -7 89 1Q133 4 153 18Q125 7 -15 7Q-118 11 -153 23',grad(-147,0,145,0,[mid,ink,ink,rim,mid]))
      c.restore()
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      for(const [x,y,k,skew] of [[65,266,1,0],[95,340,.66,0],[54,348,.8,-.19],[105,382,.59,0],[22,359,.93,-.38],[99,457,.47,0],[33,439,.62,-.3]]){
        c.save();c.translate(x,y);c.transform(k,0,skew,k,0,0)
        path(c,'M-43 149C17 58 4 -3 69 6C98 -4 149 16 103 45Q74 55 54 108L43 149Z',grad(18,13,57,72,[ink,mid,shadow,ink,ink]),ink)
        path(c,'M22 95Q80 -18 116 27Q106 -29 22 95',grad(24,93,80,4,[dark,shadow,rim]))
        path(c,'M27 117Q60 55 96 35Q72 36 27 117',shadow)
        c.restore()
      }
      c.restore()
    }
    path(c,'M-155 512Q-31 463 159 512L95 326Q0 285 -109 332Z',grad(0,330,0,510,[ink+'00',ink+'e0',ink+'f9']))
  }
  for(const side of [-1,1]){
    const x=1072+604*side
    obj('pillar-'+(side+1),'卷叶巨柱','建筑',x-200,-65,400,820,c=>{
      c.translate(x,0);c.scale(-side,1);capital(c)
    })
  }
  obj('throne','旋纹王座','建筑',920,80,305,571,c=>{
    c.translate(1072,88)
    const f=(d,col,w=2.5)=>path(c,d,col,ink,w)
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      f('M0 87C174 45 161 180 105 212Q84 271 76 337L101 410H-2Z',linear(c,2,195,123,189,[mid,shadow,ink,shadow,mid]))
      f('M12 181C151 246 160 85 63 87Q5 102 12 181',linear(c,32,89,93,185,[metal,shadow,ink]))
      f('M29 155C43 94 117 120 105 158C94 191 56 177 71 149Q85 138 85 162Q73 154 81 170Q94 166 91 150C85 120 48 135 49 164Q58 207 115 175C94 211 50 213 29 155',linear(c,54,120,61,192,[rim,shadow,ink,metal]),1.8)
      f('M76 335Q82 247 114 263C141 281 171 215 105 222Q64 230 42 309Z',linear(c,90,221,117,268,[rim,mid,ink]))
      f('M23 339C29 249 112 175 137 205Q90 216 66 319L46 349Z',linear(c,96,196,129,224,[rim,shadow,ink,mid]))
      for(const y of [267,300,358,400]){
        c.save();c.translate(0,y)
        f('M61 68Q70 -18 99 4Q124 7 101 17Q84 24 81 64Z',linear(c,93,3,86,28,[rim,shadow,ink]))
        c.restore()
      }
      c.restore()
    }
    f('M0 145Q92 198 0 384Q-81 207 0 145',linear(c,-50,174,41,196,[dark,metal,mid,shadow]))
    for(let i=0;i<6;i++)path(c,'M-34 '+(208+i*19)+'q25 -45 67 0',null,ink,2)
    f('M-29 169C-101 110 -40 62 4 0Q19 30 46 62Q90 141 25 171Z',linear(c,-63,43,35,140,[rim,metal,mid,shadow]))
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      path(c,'M9 124Q22 75 51 72M18 149Q39 118 63 121M8 53Q16 29 15 26M19 70Q28 46 32 46',null,ink,2)
      c.restore()
    }
    oval(c,0,61,17,22,mid,ink);oval(c,0,61,6,8,metal,ink,2)
    f('M0 183C-44 171 -37 100 1 106C38 103 40 175 0 183Z',linear(c,-25,125,32,151,[rim,metal,mid]))
    for(const s of [1,-1])oval(c,s*15,166,5,9,ink,null,0,s*.23)
    for(const s of [1,-1]){
      c.save();c.scale(s,1)
      f('M12 308H66L64 359Q115 324 125 356Q84 370 84 423H0Z',linear(c,10,335,105,382,[ink,shadow,dark,metal]))
      f('M39 423C61 319 118 401 84 425Q92 372 39 423',linear(c,50,375,45,406,[rim,shadow,ink]))
      oval(c,89,249,18,9,shadow)
      c.restore()
    }
    for(const y of [423,458,510]){
      const x=y-323
      path(c,'M-'+(x*.85)+' '+y+'q'+(x*.85)+' -15 '+(x*1.7)+' 0l11 52h-'+(x*1.7+22)+'Z',linear(c,-x,0,x,0,[ink,metal,shadow,dark,shadow,metal,ink]),ink,2)
    }
  })
  obj('aureole','王座逆光','光影',380,-60,1350,880,c=>{
    glow(c,1082,325,634,506,fire+(red?'4e':forest?'65':'28'))
    if(!red)for(let i=0;i<4;i++)glow(c,650+174*i,173,75,653,rim+'37')
    if(theme==='paint'){
      c.save();c.filter='blur(16px)'
      for(const x of [695,919,969,1102,1221]){
        path(c,'M'+x+' -63l99 0 -90 692 -192 0Z',linear(c,711,-60,712,542,['#fff3ae59','#ffdbc334','#f9b76a00']))
      }
      c.restore()
      glow(c,1072,337,538,420,'#ff9c5e0a')
    }
  })
  function spectator(c,style){
    const shell=linear(c,-39,0,38,0,[shadow,mid,metal,mid,shadow])
    const mask=linear(c,-20,-12,20,20,[rim,metal,mid,shadow])
    path(c,'M-23 18Q-49 62 -29 105L30 104Q48 44 22 12Z',shell,ink)
    c.save();c.clip(new Path2D('M-23 18Q-49 62 -29 105L30 104Q48 44 22 12Z'))
    for(let i=0;i<4;i++)path(c,'M-42 '+(49+i*24)+'q25 -22 88 -15',null,dark,2.6)
    if(style===0)path(c,'M-44 24L-13 19Q40 64 44 101L20 103Q3 60 -44 24',shell,dark,3)
    c.restore()
    c.save()
    if(style===1)c.scale(1,1.43)
    if(style===2)c.scale(1.46,.85)
    const hood=style===1?'M-10 18C-68 -9 -31 -64 0 -41C34 -65 64 -4 12 15Z':'M-6 19C-65 18 -38 -41 -4 -41C47 -40 57 15 8 17Z'
    path(c,hood,linear(c,0,-44,0,18,[rim,mid,shadow,mid]),ink,2.5)
    path(c,'M0 -41V-10M-24 -33Q-14 -32 -5 -7M23 -33Q15 -34 6 -6M-35 -12Q-28 -17 -18 -8M36 -11Q26 -14 19 -8',null,dark,2.4)
    path(c,'M-34 -15Q-35 -25 -25 -32L-18 -28Q-21 -17 -34 -15',rim+'9c')
    c.restore()
    c.save()
    if(style===1)c.scale(.73,1.38)
    path(c,'M-23 13Q-25 1 -13 -8L-3 -14Q9 -14 19 -3Q39 30 -10 23Q-21 22 -23 13Z',mask,dark)
    path(c,'M-23 12Q-20 -8 -2 -13Q12 -12 20 1M-14 21Q6 27 19 19',null,rim,2)
    for(const s of [-1,1])oval(c,s*10,10,5.9,8,dark,null,0,-s*.23)
    c.restore()
  }
  const r=rand(916)
  for(let row=0;row<2;row++){
    for(let i=0,x=forest?-140:-15;x<(forest?2250:2030);i++,x+=52+r()*22+row*7){
      if(!row&&((x>310&&x<660)||(x>1500&&x<1810)))continue
      const y=598+row*99+(r()-.55)*48-(x<380?(380-x)*.29:x>1810?(x-1810)*.28:0)
      const k=.85+r()*.15+row*.13,dir=x>1072?-1:1,style=Math.floor(r()*3)
      const animate=row===1&&i%5===2
      obj('fan-'+row+'-'+i,'看台观众 '+(row+1)+'·'+(i+1),'观众',x-79,y-92,158,230,(c,u,a,p)=>{
        c.translate(x,y);c.scale(k*dir,k);c.rotate(-.075)
        if(animate)c.translate(0,Math.sin(u*6.283185)*p*4)
        spectator(c,style)
      },animate?{sway:'随乐晃动'}:{},{duration:2904+71*i})
    }
  }
  add('gallery','看台横梁','建筑',0,sy(694),W,H-sy(694),c=>{
    c.translate(sx(0),sy(0));c.scale(scale,scale)
    const arc='M-400 630 Q1090 934 2350 653'
    path(c,arc+'V1180H-400Z',linear(c,900,753,900,983,[mid,shadow,dark,ink]),ink)
    for(let i=0;i<22;i++){
      c.translate(0,3+r()*5);path(c,arc,null,i%4===2?metal+'5a':ink+'42',r()*7)
    }
    c.translate(0,-112)
    for(const x of [172,733,991,1476,1765]){
      oval(c,x,976,154,165,linear(c,x,812,x+30,971,[metal,mid,dark,ink]),dark,4)
      for(let i=0;i<2;i++)oval(c,x,976,142-i*20,151-i*20,linear(c,x,831+i*16,x,961,[mid,shadow,dark]),ink,6)
    }
  })
  add('stage-light','看台氛围','光影',0,0,W,H,c=>{
    const edge=linear(c,0,0,W,0,[ink+'ca',ink+'78',shadow+'29',haze+'11',haze+'22',shadow+'33',ink+'ac',ink+'cf'])
    c.fillStyle=edge;c.fillRect(0,0,W,H)
    glow(c,X,803,900,505,haze+(red?'a1':'7b'))
    if(!red&&!forest){
      glow(c,592,193,92,708,rim+'65')
      c.fillStyle=linear(c,0,0,W,0,['#02001c1e','#09062767','#3707361a','#ac432404','#29092e16','#15053666','#08072c27'])
      c.fillRect(0,0,W,H)
      c.fillStyle=linear(c,0,42,0,H,['#f59e620c','#df623820','#30155912','#08021f84'])
      c.fillRect(0,0,W,H)
    }
  })
  if(forest)return
  const d=red?0:27
  for(const [i,x] of [264+d,332+d].entries()){
    add('standard-'+i,'仪仗台座 '+(i+1),'建筑',x-115,443,230,489,c=>{
      c.translate(x,0)
      const br=linear(c,-15,0,16,0,[ink,shadow,ink,ink,shadow])
      path(c,'M-11 909Q2 823 -11 702Q4 596 -6 508H5Q-3 586 12 702Q-3 810 13 917Z',br,ink)
      if(!i){
        path(c,'M-106 468Q-16 431 106 468Q-3 570 -106 468',linear(c,-85,470,106,470,[shadow,ink,dark,ink,mid]),ink,4)
        path(c,'M-94 469Q-17 444 97 469',null,mid,3)
      }else{
        oval(c,0,707,19,21,br,ink,4)
      }
      for(const y of [702,734,747])oval(c,0,y,10,6,br,ink)
    })
  }
}
function stageFloor(add,red){
  add('flagstones','舞台石板','建筑',0,899,1920,181,c=>{
    const ink=red?'#0a0410':'#04021d', hue=red?'#552c4a':'#3b305b'
    const r=rand(1821)
    c.fillStyle='#010104';c.fillRect(0,921,1920,160)
    path(c,'M-4 916Q736 897 1279 921L1928 910V991H-5Z',linear(c,0,922,0,973,[red?'#eb6880':'#b3867b',hue,ink]),ink,5)
    for(let j=0;j<4;j++){
      for(let x=-50;x<1960;x+=65+r()*120){
        const y=941+28*j+r()*16
        oval(c,x,y,120,34,linear(c,x,y-36,x+9,y+15,['#716179',hue,ink,'#020107']),ink,4,(r()-.5)*.18)
        path(c,'M'+(x-101)+' '+(y-9)+'q50 -29 166 -12q-86 -10 -166 12',ink+'9a')
      }
    }
    glow(c,1070,924,600,184,red?'#f43b79bf':'#fff6cd6c')
    c.fillStyle=linear(c,0,913,0,1045,[ink+'00',ink+'88','#000000'])
    c.fillRect(0,913,1920,174)
  })
}
function stageShadow(add,moss){
  const x=moss?1308:897,y=moss?794:869, d=moss?-1:1, k=moss?.95:1
  const black=moss?'#0c261e':'#1c071f',pink=moss?'#d3fdd4':'#ffd4ef'
  add('smoke','暗影残响','特效',x-(moss?408:57),y-92,468,207,(c,u,a,p)=>{
    const t=Math.sin(2*Math.PI*u)*p,r=rand(175)
    c.translate(x,y);c.scale(k*d,k)
    c.filter='blur(1px)'
    for(let i=0;i<44;i++){
      const z=60+r()*254,b=(r()-.5)*78
      oval(c,z+33*t,b+Math.sin(i)*8*t,3+r()*14,3+r()*12,black+'a6')
    }
    c.filter='blur(3px)'
    for(let i=0;i<8;i++)path(c,'M-10 13q57 '+(i*8-50)+' '+(108+r()*75)+' '+(i*7-48+10*t)+'q-61 30 -119 20',black+'bf')
  },{fade:'逸散'},{duration:1510,link:'dash'})
  add('hero','小骑士 · 暗影冲刺','角色',x-225,y-138,450,228,(c,u,a,p)=>{
    const s=Math.sin(2*Math.PI*u)*p
    c.translate(x-53*d*s,y+4*s);c.scale(d*k,k);c.rotate(-.08*s)
    c.filter='blur(3px)'
    path(c,'M-19 -7Q-27 -43 -3 -89Q4 -84 -7 -54L-6 -27L15 -32Q22 -61 19 -86Q49 -82 29 -31Q47 -25 39 -7Q57 -19 108 -23L55 3Q108 20 123 12Q107 45 44 28Q60 51 30 44L16 33Q-26 35 -19 -7',black)
    c.shadowColor=pink;c.shadowBlur=15;c.filter='blur(1.5px)'
    oval(c,7,7,6,9,'#fffffa',null,0,-.33);oval(c,-12,9,3,7,pink+'ce',null,0,-.41)
    c.filter='none'
    glow(c,12,8,64,20,pink+'85')
  },{dash:'匿影穿行'},{duration:1510,link:'dash'})
}
function stageKnight(add,arena){
  const ink=arena?'#211831':'#291d47',x=arena?864:966,y=arena?552:472
  add('hero','小骑士 · 腾空','角色',x-102,y-115,165,238,(c,u,a,p)=>{
    const s=Math.sin(Math.PI*2*u)*p
    c.translate(x+7*s,y-20*s);c.rotate((arena?-.21:.12)+s*.06)
    path(c,'M-16 17Q-23 42 -17 51Q-18 80 -10 68L-2 53Q3 43 8 58Q22 40 11 30L20 24L10 12Z',ink,ink)
    c.save();c.translate(-2,22);c.rotate(.15*s)
    path(c,'M10 4Q-38 31 -39 22Q-55 23 -43 15Q-36 6 -31 7Q-38 -5 -22 -8L10 4',linear(c,-32,-8,-28,25,['#bab2ba','#585687','#696587']),ink,3)
    path(c,'M8 4Q-9 2 -29 7Q-5 7 -1 7Q-7 14 -40 15L-20 15Q0 14 8 4',ink,ink,2)
    c.restore()
    path(c,'M-21 -20Q-32 -43 -16 -58L-16 -50L-11 -53Q-22 -33 -11 -26L8 -26Q14 -39 7 -50L11 -49L7 -58Q26 -51 20 -24Q35 -11 26 14Q25 30 7 26Q-25 29 -27 13Q-30 -12 -21 -20L-15 -15', '#fffefd',ink,3)
    oval(c,6,4,5.8,9.8,ink);oval(c,24,5,2.7,8,ink)
  },{jump:'跃起'},{duration:2070,link:'vault'})
}
