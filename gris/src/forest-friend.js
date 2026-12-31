scenes['forest-friend']=add=>{
  add('sky','云天','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,791,6,1222,1001,['#faede1','#faf6ed','#faf7eb','#f2e2da'])
    c.fillRect(0,0,1920,1080)
    stoneWash(c,2,354,975,1149,470,'#efbec7',.39,.18)
    stoneWash(c,4,1382,1021,425,193,'#8ac8a7',.47,.18)
  })
  for(const [j,[x,w,h,s]] of [[448,30,490,.62],[519,282,605,.53],[951,36,660,.63],[1043,49,741,.72],[1204,23,837,.81],[1845,79,1088,.81]].entries()){
    add('tree-'+j,'玫红树干 '+(j+1),'植被',x-8,-2,w+16,h+3,c=>{
      c.globalAlpha=s
      path(c,'M'+x+' -3h'+w+'v'+h+'h-'+(w-5)+'Z',linear(c,x,-3,x+w,h,['#e67582','#dc677c','#b34f65']),'#7d273c9f',1.45)
      for(let i=1;i<=w/22;i++)path(c,'M'+(x+19*i)+' -4l4 '+h,null,'#792c461d',1.1)
    })
  }
  function pipe(id,x,y,w,h,color,line){
    add(id,'方芽树 '+id.slice(-1),'植被',x,y,w,h,c=>{
      c.translate(x,y)
      c.scale(w/100,h/100)
      const r=rand(x)
      for(let i=0;i<8;i++){
        const a=10+i*11,b=4+r()*42,d=55+(i%3)*8
        path(c,'M94 104V'+(d+13)+'Q94 '+d+' 78 '+d+'H'+(a+7)+'Q'+a+' '+d+' '+a+' '+(d-7)+'V'+b,null,color,i%3===0?1.2:.6)
        path(c,'M'+(a-3)+' '+(b-2)+'h6v4h-6Z',line,'#7d3b431f',.3)
      }
    })
  }
  pipe('bud1',1622,163,237,565,'#c43e5580','#58756f6b')
  pipe('bud2',778,87,171,456,'#b1304464','#4c565774')
  add('sapling','弯曲的红树','植被',739,-4,306,595,c=>{
    path(c,'M745 588V189C745 77 772 51 848 51H950Q1012 49 1016 -9H1032Q1024 77 947 77H856C800 77 778 96 778 193V582Z',linear(c,931,25,767,552,['#e85062','#be314a','#9c1737']),'#5e2637bd',2.5)
    path(c,'M766 548V180Q766 100 798 81M757 191L773 175 756 137M815 85L845 54M953 53L960 75',null,'#48243587',1.4)
  })
  add('bark','暗红树皮','植被',-1,-1,303,437,c=>{
    path(c,'M0 0H296L256 390 40 435 0 406Z',linear(c,17,4,174,401,['#271021','#562337','#8f3547','#a52249']))
    for(const x of [79,142])path(c,'M'+x+' 349Q183 91 '+(327+x*.2)+' -38',null,'#bf986688',6.8)
    stoneWash(c,9,73,240,201,134,'#d72861',.54,.17)
  })
  add('hills','远坡','地形',1061,629,865,451,c=>{
    path(c,'M1065 699Q1156 694 1358 765C1513 807 1654 895 1922 882V1084H1183Z',linear(c,1240,728,1259,1053,['#ab666b81','#75b69b4d','#8530474d']))
    const r=rand(1178)
    for(let j=0;j<48;j++)path(c,'M1081 '+(690+r()*37)+'C1244 698 1594 '+(879+r()*22)+' 1927 '+(870+r()*42),null,'#844b5f16',r()*2)
    path(c,'M1568 1081Q1649 922 1716 936Q1766 925 1792 981Q1833 955 1852 985L1924 1013V1084Z','#60304192')
    glow(c,1630,920,254,218,'#f9e8e043')
  })
  add('shrub','圆叶灌木','植被',729,415,207,226,(c,u,k,p)=>{
    const d=Math.sin(u*6.283)*p
    c.transform(1,0,.027*d,1,-14*d,0)
    path(c,'M778 588V490M795 577Q793 514 779 490M793 538Q794 461 841 456M806 543Q821 501 862 506M901 605Q901 489 850 477Q856 458 805 472M876 539L853 478M760 507L784 585',null,'#654a3a95',2.6)
    const r=rand(556)
    for(const [x,y,size] of [[773,470,12],[760,492,8],[784,484,9],[836,456,11],[855,478,15],[873,473,12],[812,537,13],[900,574,13],[908,588,5]]){
      const a=x+Math.sin(u*6.28+r()*4)*p*2
      const col=linear(c,a,y-size,a+4,y+size,['#abc400','#607b34','#207842'])
      oval(c,a,y,size,size,col,'#5a383eaa',2.6)
      oval(c,a-4,y-.25*size,size*.5,size*.75,'#fff29c33')
    }
  },{sway:'迎风摇曳'},{frames:23,duration:3352,pad:12})
  add('slope','赭色斜坡','地形',0,320,1920,760,c=>{
    const edge='M-7 341C152 365 302 412 461 418S672 503 927 619C1164 725 1419 857 1541 969Q1597 1009 1707 1086'
    path(c,edge+'H-7Z',linear(c,425,806,1357,1119,['#dda180','#dcad95','#cfa997','#96ad8e','#76a28c']))
    c.save();c.clip(new Path2D(edge+'H-7Z'))
    glow(c,278,917,346,397,'#f2c6a595')
    glow(c,1085,1076,316,247,'#d087957e')
    stoneWash(c,225,210,990,320,389,'#fff1d3',.11,.1)
    const f=linear(c,376,408,1472,849,['#86223d','#9e3144','#401221','#150b17','#142527','#0b0e20'])
    c.strokeStyle=f;c.lineWidth=31;c.stroke(new Path2D(edge))
    c.restore()
    const r=rand(5668)
    for(let i=0;i<1050;i++){
      c.save()
      const dy=r()**2*158-4
      c.translate(-dy*.34,dy)
      c.globalAlpha=(1-dy/169)*(.08+r()*.14)
      c.strokeStyle=f
      c.lineDashOffset=r()*150
      c.setLineDash([r()*144,18+r()*142,38,19+r()*46])
      c.lineWidth=r()*2+.2
      c.stroke(new Path2D(edge))
      c.restore()
    }
    path(c,'M696 526Q747 484 766 548Z','#66233dcc','#43182f',2)
    glow(c,775,619,194,131,'#82c5a550')
    glow(c,1302,839,210,165,'#0c09187b')
  })
  add('wanderer','方块伙伴','生灵',1203,542,240,308,(c,u,k,p)=>{
    const a=u*Math.PI*2,d=Math.sin(a)*p,b=(1-Math.cos(a))*p
    const lift=k==='hop'?b*16:b*2.6
    const outline='#312b3dc2'
    c.translate(1315,822)
    for(const j of [-1,1])path(c,'M'+j*18+' -27l'+(j*10+d*4)+' '+(j*10+34-lift)+'L'+(j*17+8*d)+' '+(j*10+31-lift)+'Z','#633447',outline,1.2)
    c.translate(0,-lift)
    c.rotate(.03*d)
    path(c,'M-15 -42L-26 -23 -19 -22 -14 -12 -10 -11 -8 -5 9 -6 14 -10 19 -21 25 -22 17 -43Z','#7b9c9c',outline,1.8)
    path(c,'M-20 -22H19M-13 -12H13',null,outline,2.3)
    path(c,'M-59 -124L54 -128 57 -36 -53 -32Z',linear(c,-49,-110,58,-61,['#98b5aa','#80a4aa','#638b8e']),outline,1.4)
    path(c,'M10 -125L54 -128 57 -36 12 -32Z','#274e6c66',outline,1)
    path(c,'M-48 -124L-29 -78 -32 -36M-21 -123L-11 -88 11 -100 34 -65 48 -125M12 -32L34 -65',null,'#54415682',.83)
    for(let x of [-45,-5])oval(c,x,-43,3.7,Math.max(.7,5-p*Math.pow(Math.sin(a),12)*4),'#322639')
    for(let j=0;j<3;j++)path(c,'M'+(-39+j*10)+' -126v-13h-2l2 4 3 -4h-3',null,'#8e3544',1.2)
  },{step:'小步走',hop:'蹦跳'},{frames:24,duration:1320,link:'companion',pad:23})
  add('bloom','头顶花朵','植被',1240,577,156,142,(c,u,k,p)=>{
    const a=u*6.283,d=Math.sin(a)*p,lift=(1-Math.cos(a))*p*(k==='hop'?16:2.6)
    c.translate(1315,822-lift)
    c.rotate(.03*d)
    c.translate(0,-125)
    c.rotate(.07*d)
    path(c,'M0 1V-66M0 -9L-24 -28M0 -9L21 -30M-1 -35L-14 -60',null,'#5e2636',1.9)
    for(const [x,y,m,n] of [[-17,-23,-55,-63],[1,-43,1,-99],[-2,-45,-24,-86],[12,-23,53,-62]]){
      stoneLeaf(c,x,y,m+3*d,n,'#a72b36','#e34c4fae','#682534d0')
    }
  },{step:'小步走',hop:'蹦跳'},{frames:24,duration:1320,link:'companion',pad:85})
  for(let j=0;j<7;j++){
    const [x,y]=[[1177,611],[1186,676],[1181,691],[1264,621],[1211,630],[1109,694],[1167,703]][j]
    add('crumb-'+j,'苔屑 '+(j+1),'碎片',x-9,y-9,18,18,(c,u,k,p)=>{
      const phase=u*2*Math.PI
      c.translate(x+Math.sin(phase)*p*7,y+Math.sin(phase+j)*p*6)
      c.rotate(phase+j*.84)
      path(c,'M-3 -4L4 -3 5 3 -4 4Z','#4d6053bd')
    },{hover:'浮旋'},{frames:20,duration:1770+j*180,pad:19})
  }
  add('hero','格里斯','角色',776,240,342,402,(c,u,k,p)=>{
    const a=u*Math.PI*2,S=Math.sin(a)*p,C=Math.cos(a)*p
    const jump=k==='jump',run=k==='run'
    const ink='#341b28'
    c.translate(892,443+(jump?-26*(1-C):run?8*Math.sin(2*a):3*S))
    for(const j of [-1,1]){
      const stride=run?j*C:jump?j*.56:j*.03
      const kneeX=29+stride*78,kneeY=85+stride*11-j*11*S
      const toeX=88+stride*76,toeY=134+stride*16-j*19*S
      path(c,'M23 36L'+(kneeX-3)+' '+kneeY+'Q'+(kneeX+21)+' '+(kneeY+21)+' '+toeX+' '+toeY+'Q'+(kneeX+35)+' '+(kneeY+24)+' '+(kneeX+5)+' '+kneeY+'L56 49Z',j===-1?'#281722':'#844952',ink,.7)
    }
    const w=run?9*S:jump?18:4*S,b=run?6*C:jump?-11:8*S
    c.translate(0,2*S)
    path(c,'M-39 58Q-9 119 116 81L94 19Z',linear(c,17,78,113,55,['#ebc6bc','#8a5c68','#bd817c']),ink,1.2)
    path(c,'M-39 58Q-8 119 118 74L99 45Z','#bb9297',ink,1)
    path(c,'M58 22Q148 14 128 -34Q159 -14 '+(134+w)+' '+(36+b)+'Q109 89 44 93Z',linear(c,114,-27,88,77,['#9e6973','#ffd2c4','#aa7e80']),ink,1.15)
    path(c,'M-7 -76C-22 -35 -11 41 -39 58C7 100 '+(113+w)+' '+(78+b)+' '+(127+w)+' '+(7+b)+'Q'+(123+w)+' '+(-36+b)+' 136 -34C120 -51 102 -33 68 -42Q35 -51 -7 -76Z',linear(c,4,-47,111,86,['#31151d','#451a26','#33131e']),ink,1.6)
    path(c,'M36 -18L90 17 34 -11Z','#0f0911')
    path(c,'M-9 -61L-16 -80 -9 -84 -2 -71Z','#f0b9b0',ink,1)
    const r=rand(6532)
    for(let j=0;j<22;j++)oval(c,7+107*r(),-27+r()*76,.36+r()*.54,.56+r(),j%3?'#e1d3ffa1':'#71cbf9a6')
    c.translate(-10,-81)
    c.rotate(.066*S)
    path(c,'M-26 -18L-26 -9 -29 -5 -26 -4 -25 2 -18 9 -6 5 6 -16Z','#ffe6dc',ink,1.2)
    path(c,'M-31 -14Q-30 -25 -21 -27Q-14 -48 13 -38Q34 -40 '+(30+w*.4)+' -24Q37 -4 13 -3L3 -6Q2 5 -10 1L-15 -10Z',linear(c,-20,-41,6,-5,['#8f93a8','#76a3aa','#47747d']),ink,1.45)
    path(c,'M-31 -7Q-34 -21 -24 -24Q-16 -33 -9 -21L-4 -15 -9 -16 -11 -9 -9 -1 -17 -4 -16 -16 -20 -10 -23 -18 -23 -10Z',linear(c,-12,-26,-14,-11,['#382333','#2c4051','#180e1c']),ink,1)
    for(let j=0;j<4;j++){
      c.save();c.translate(j*2,j*4)
      path(c,'M-20 -29Q-15 -43 -1 -35C8 -29 17 -36 '+(30+w*.26-j*3)+' -22',null,'#2b2e3ca3',.97)
      c.restore()
    }
    path(c,'M-25 -6L-21 -4M-25 0L-23 0M-24 3L-21 2M-24 -8L-20 -7',null,'#742936',1.4)
    oval(c,-20,-6,1.1,1.4,ink)
  },{run:'迈步',jump:'跃起',float:'悬停'},{frames:24,duration:1216,pad:50})
  stoneMotes(add,1,755,146,471,608,95)
  stoneMotes(add,2,814,759,852,266,119)
}
