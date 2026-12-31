// 孢子洞窟。蘑菇压缩、垂直击光与骑士反弹共用相位。
scenes.mushrooms=function(add){
  const wave=t=>Math.sin(2*Math.PI*t),ink='#051121'
  const link={duration:1560,link:'bounce',frames:28}
  function lift(u,k){return Math.min(k,1.65)*Math.sin(Math.PI*u)**2}
  add('fog','湿润洞壁','远景',0,0,1920,1080,c=>{
    path(c,'M0 0H1920V1080H0Z',linear(c,0,66,0,979,['#030406','#050910','#040908','#0e2e36','#133549']))
    glow(c,930,454,543,504,'#1a407d')
    glow(c,934,609,686,542,'#104986d2')
    glow(c,989,572,450,345,'#5598d2')
    glow(c,1159,784,601,438,'#4a9687cb')
    glow(c,1061,711,168,162,'#faff84ad')
    glow(c,1864,844,402,452,'#000804')
  })
  function colony(c,x,y,w,h,size,light,n,s){
    const r=rand(s)
    for(let j=0;j<n;j++){
      c.save()
      const cx=x+w*r(),cy=y+h*r(),scale=size*(.3+.78*r())
      c.translate(cx,cy);c.rotate(-1+r()*2)
      c.scale(scale*.67,scale*(.46+.27*r()))
      c.beginPath();c.ellipse(0,0,1,1,0,0,2*Math.PI);c.clip()
      c.fillStyle=linear(c,0,-1,0,1,['#0e1a29','#1e3340','#081524'])
      c.fillRect(-1,-1,2,2)
      for(let k=0;k<5;k++)for(let i=-3;i<=3;i++){
        const px=.364*i+.13*(k%2)+r()*.11,py=-.69+k*.33+r()*.12
        c.globalAlpha=(.28+.66*r())*(1.05-px*px)*Math.min(1,(py+1)*1.26)
        oval(c,px,py,.07+r()*.074,.068+r()*.066,light,null,0,.64)
      }
      c.restore()
    }
  }
  const walls=[
    [0,0,239,740,141,'#495038',30,.58],[324,-12,320,328,156,'#e38f69',8,.49],
    [531,107,208,237,121,'#ff9450',7,.94],[580,350,439,280,97,'#ffbb90',17,.46],
    [1303,0,606,733,143,'#52542c',26,.41],[1130,390,339,350,105,'#eb8e69',6,.77],
    [639,-76,429,359,114,'#fc956d',17,.53],[321,568,202,286,85,'#cca05a',5,.35],
    [1594,308,277,382,105,'#e88860',6,.34]
  ]
  walls.forEach(([x,y,w,h,z,light,n,alpha],i)=>{
    add('colony-'+i,'菌落 '+(i+1),'远景',x-z,y-z,w+2*z,h+2*z,c=>{
      c.globalAlpha=alpha
      colony(c,x,y,w,h,z,light,n,618+i*547)
    })
  })
  ;[[1085,149,92,76,.53],[1214,467,90,79,-.18],[569,300,77,58,-.48],[1022,494,61,50,.2],[843,605,58,38,-.27],[1286,550,49,35,-.3]].forEach(([x,y,w,h,a],i)=>{
    add('cap-'+i,'发光菌盖 '+(i+1),'远景',x-w-15,y-w-15,2*w+30,2*w+30,c=>{
      c.translate(x,y);c.rotate(a)
      const r=rand(x)
      c.globalAlpha=.69
      if(i===0||i===2)c.scale(1,-1)
      oval(c,0,0,w,h,linear(c,0,-h,0,h,['#21334da0','#253d52','#16264470']))
      for(let j=0;j<5;j++){
        const n=[3,6,6,5,4][j],b=-h*.81+j*.325*h
        for(let t=0;t<n;t++){
          const s=(t-(n-1)/2)*w*.29+r()*4
          oval(c,s,b+r()*14,w*(.067+.053*r()),h*(.052+.076*r()),r()<.48?'#f39564':'#ffed95',null,0,r()+.3)
        }
      }
      glow(c,0,0,w*1.11,h,'#ffd47a4f')
    })
  })
  add('bloom','磷光雾','远景',508,224,951,726,c=>{
    glow(c,961,577,437,322,'#639adf64')
    glow(c,891,556,167,147,'#fbfec4a2')
    glow(c,989,612,255,228,'#bcc9ff5c')
  })
  add('beds','水边蕨丛','植被',572,732,1348,348,c=>{
    const r=rand(804)
    for(let i=0;i<76;i++){
      const x=596+1324*r(),y=909+95*r(),h=80+r()*114
      const g=linear(c,x,y-h,x,y,['#aac3739e','#53959877','#1523327e','#13334c8a'])
      if(i%3)oval(c,x,y,36,25+r()*52,g,null,0,r()-.5)
      else{
        c.save();c.translate(x,y);c.scale(1,h*.0053)
        path(c,'M0 0 Q37 -104 13 -137 Q-8 -161 9 -171 M20 -107 Q-1 -110 -12 -133',null,g,9)
        c.restore()
      }
    }
  })
  add('plume','毒雾喷口','特效',922,584,258,360,(c,u,a,k)=>{
    const r=rand(606)
    for(let i=0;i<34;i++){
      const f=(r()+u)%1,x=1057+(11+f*55)*wave(i*.24)+5*k*wave(u),y=902-223*f
      const w=14+40*f
      c.globalAlpha=.58*(1-f**6)
      glow(c,x,y,w,w*1.27,'#f1ff95')
    }
  },{haze:'升腾'},{duration:2770})
  ;[[159,433,.49],[41,769,.5],[1599,233,1.02]].forEach(([x,y,z],i)=>{
    add('spore-'+i,'漂浮孢子 '+(i+1),'角色',x-181*z,y-223*z,362*z,445*z,(c,u,a,k)=>{
      const t=wave(u)*k
      c.translate(x+14*t*z,y+18*t*z)
      c.scale(z,z);c.rotate(-.06*t)
      const outline='#02070a'
      oval(c,-6,-122,48,42,'#16262d',outline,5)
      oval(c,32,-108,45,31,'#1a3032',outline,5)
      oval(c,104,-70,20,21,'#122023',outline,4)
      c.save()
      c.scale(1-.035*t,1+.024*t)
      path(c,'M-117 6 C-115 -89 -51 -132 35 -107 C130 -80 149 53 50 102 Q45 119 29 110 Q19 90 11 105 Q-5 129 4 138 Q-11 143 -16 132 Q-25 142 -37 138 Q-16 101 -38 95 Q-42 98 -36 111 C-73 104 -117 64 -117 6Z',linear(c,37,-106,-58,89,i===2?['#605742','#ad9f77','#938e71','#808869']:['#bea37e','#dbc39a','#9c9772'] ),outline,4)
      for(const [x,y,w,h] of [[-64,-86,20,23],[-91,-91,9,17],[56,-85,5,10],[54,-51,9,18],[88,-28,8,17],[-111,3,6,21]])oval(c,x,y,w,h,'#1e3536',outline,4,-.59)
      c.restore()
      for(const d of [-1,1]){
        if(i<2&&a==='sleep'){
          c.save();c.scale(d,1);path(c,'M31 61 Q60 92 75 42',null,outline,9);c.restore()
        }else oval(c,-7+46*d,65,16,12*(1-.41*t),outline,null,0,.22*d)
      }
    },i===2?{float:'浮游',sleep:'小憩'}:{sleep:'小憩',float:'浮游'},{duration:3050+340*i})
  })
  ;[[943,824,1],[1520,786,-1]].forEach(([x,y,d],i)=>{
    add('spring-'+i,'弹跳菌 '+(i+1),'植被',x-93,y-91,186,1172-y,(c,u,a,k)=>{
      const s=wave(u)*k, squash=i?4*s:17*k*wave(u)*Math.exp(-lift(u,k)*2)
      c.translate(x,y)
      const g=linear(c,-10,0,20,0,['#412937','#95544c','#ffcc89','#794334'])
      const stem='M'+(-30*d)+' 303 C'+(-64*d)+' 131 '+(77*d)+' 116 0 '+(8+squash)
      path(c,stem,null,ink,21);path(c,stem,null,g,16)
      c.translate(4*s,squash);c.scale(d*(1+.024*s),1-.06*s);c.rotate(.36+.076*s)
      oval(c,0,0,43,39,linear(c,0,-43,0,38,['#ffdf9d','#d77579','#312753','#151944']),ink,4)
      for(let j=0;j<3;j++)oval(c,0,-30+j*10,18+j*12,8+j*5,j?'#100d473f':'#febb8c',ink,3)
      for(let j=0;j<10;j++)oval(c,32*wave(.1*j),11*wave(.3*j),2,3,'#f7a687')
      glow(c,-26,-27,39,31,'#ffe8a3')
    },i?{sway:'摇摆'}:{bounce:'回弹'},i?{duration:2220}:link)
  })
  add('acid','酸液水面','地形',0,914,1920,166,c=>{
    path(c,'M0 953H1920V1080H0Z',linear(c,0,953,0,1080,['#86c46f42','#39a2a22e','#13344467']))
    glow(c,1081,955,650,39,'#e1ff91bf')
    const g=linear(c,534,963,1860,963,['#cbf68620','#fffdb0','#ffffe8','#fffca5','#d5d58d5e'])
    path(c,'M529 953H1920',null,g,7)
    path(c,'M545 957 Q795 951 1176 955 T1920 951',null,g,3)
  })
  add('bubbles','水泡','特效',569,926,1351,102,(c,u,a,k)=>{
    const r=rand(145)
    for(let i=0;i<84;i++){
      const x=592+1308*r(),w=1.8+r()*8.5
      const y=954+((i%3)?r()*37:0)+wave(u)*k*4
      const ink=x>1470?'#fff8925c':'#ffffa2bd'
      glow(c,x,y,w*2,w*2,ink)
      oval(c,x,y,w,w*.94,null,ink,2.7)
    }
  },{bubble:'冒泡'},{duration:2030})
  add('fringe','近岸黑藻','植被',423,864,1497,216,c=>{
    const r=rand(343)
    for(let j=0;j<99;j++){
      const x=482+r()*1494,y=966+r()*120,w=14+36*r()
      if(x<605)oval(c,x,Math.max(y-44,933),w,43,'#060f19',ink)
      c.save();c.translate(x,y)
      if(x>800&&x<1370)c.globalAlpha=.48
      path(c,'M0 160Q26 63 10 42 Q-13 11 0 5 M16 71 Q54 39 31 21',null,'#020307',12)
      c.restore()
    }
  })
  add('rebound','下劈弹光','特效',776,462,302,488,(c,u,a,k)=>{
    const r=rand(835)
    c.globalAlpha=Math.max(.1,1-lift(u,k))
    const g=linear(c,0,565,0,793,['#fd7bff','#ffc4ff','#fba4ef'])
    glow(c,940,681,136,201,'#ff6ea759')
    path(c,'M930 783 L901 609 L923 665 L920 558 L938 703 L947 543 L949 726 L980 568 L977 606 L1003 549 L952 785Z',g)
    for(let j=0;j<58;j++){
      oval(c,946+176*(r()-.52),721+r()*146,1+r()*3,1+r()*3,'#ff8cbabf')
    }
  },{bounce:'回弹'},link)
  function shift(c,u,k){c.translate(967+11*wave(u)*k,539-100*lift(u,k))}
  add('hero','小骑士','角色',842,246,248,382,(c,u,a,k)=>{
    const s=wave(u)*k
    shift(c,u,a==='bounce'?k:.23*k)
    c.rotate(.13*s)
    c.save();c.rotate(-s*.22)
    path(c,'M-20 -1 Q-31 8 -22 22 L-20 16 Q3 17 -14 39 Q15 35 8 -4Z',ink,ink)
    path(c,'M-25 -12 L-62 -69 L9 -11Z','#ffe6bc',ink,3)
    path(c,'M-51 -15 Q-14 -34 42 9 Q38 15 8 7 Q-20 0 -51 -15Z','#415566',ink,3)
    path(c,'M-33 -15 Q-11 -6 -3 -8',null,ink,2)
    c.restore()
    path(c,'M-27 -45 Q-47 -65 -21 -78 L-22 -72 L-18 -70 Q-41 -47 5 -53 Q39 -52 18 -76 L22 -77 L19 -82 Q48 -67 30 -46 Q37 -3 8 0 Q-29 3 -27 -45Z','#fffdf3',ink,3)
    oval(c,-9,-12,8,5,ink,null,0,.25)
    oval(c,18,-15,8,5,ink,null,0,-.45)
  },{bounce:'下劈反弹',hover:'滞空'},link)
  add('crescent','骨钉光弧','特效',778,239,260,480,(c,u,a,k)=>{
    shift(c,u,k);c.rotate(.14*wave(u)*k)
    c.globalAlpha=Math.max(.04,1-lift(u,k)*1.7)
    glow(c,-71,6,65,130,'#ffffcabd')
    path(c,'M-59 -62 Q-96 -22 -83 55 L-79 44 L-69 99 L-69 49 L-53 80 Q-80 3 -59 -62Z','#fff')
  },{bounce:'劈击'},link)
  caveGrain(add,.029,[948,645,959,587,'#01051765'])
}
