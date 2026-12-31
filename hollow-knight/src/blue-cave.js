// 蓝色洞穴。近景发光花冠与远处的蓝蝶各有独立振幅和周期。
scenes['blue-cave']=function(add){
  const wave=t=>Math.sin(Math.PI*2*t)
  add('shaft','蓝色天井','远景',0,0,1920,1080,c=>{
    path(c,'M0 0H1920V1080H0Z',linear(c,120,0,1736,0,['#030419','#112159','#3183c7','#132155','#070719']))
    glow(c,937,684,746,771,'#87efff')
    glow(c,845,701,584,476,'#90e8ff')
    glow(c,1275,523,368,405,'#229dff')
    glow(c,688,732,242,552,'#9be4f67e')
    path(c,'M0 0H1920V1080H0Z',linear(c,0,-150,0,993,['#000326a3','#00042000','#060c2318']))
    c.filter='blur(29px)'
    path(c,'M662 -12 Q849 323 786 566 Q807 822 688 1119 L822 991 Q866 436 876 -53Z','#060d432e')
    const r=rand(80)
    c.filter='none'
    for(let j=0;j<210;j++)glow(c,r()*1920,r()*1074,71+135*r(),108+164*r(),j%2?'#08225313':'#8feaff0d')
  })
  function stone(c,x,y,w,h,facing,r){
    c.save()
    c.translate(x,y);c.scale(facing*w/65,h/58)
    c.rotate(.28*r()-.2)
    const form='M-52 -39 Q0 -74 39 -39 Q69 -24 54 19 Q40 56 -3 49 Q-55 56 -60 3Z'
    path(c,form,linear(c,-14,-38,51,20,['#040f27','#143776','#174782','#091932','#060922']),'#020619',4)
    for(let j=0;j<5;j++){
      c.save();c.translate(j*13,-5);c.rotate(j*.19)
      path(c,'M-20 -22 Q5 14 -23 45',null,'#060824be',4)
      path(c,'M-27 -26 Q-12 -6 -16 20',null,'#4aa2dc4d',6)
      c.restore()
    }
    c.restore()
  }
  for(const [i,d] of [[0,1],[1,-1]]){
    const x=d===1?0:1176
    add('ridge-'+i,'后侧岩脊 '+(i+1),'远景',x,0,744,1080,c=>{
      const r=rand(331+i)
      c.translate(i?1920:0,0);c.scale(d,1)
      c.globalAlpha=.53;c.filter='blur(12px)'
      for(let j=0;j<10;j++)stone(c,280+r()*162,j*142,157+r()*74,120+r()*81,1,r)
      c.filter='none'
      glow(c,119,500,510,925,'#032150c7')
    })
    add('bluff-'+i,'岩壁 '+(i+1),'地形',x,0,744,1080,c=>{
      const r=rand(114+i)
      c.translate(i?1920:0,0);c.scale(d,1)
      path(c,'M0 0 H348 Q407 212 364 387 Q395 635 334 791 L355 1080H0Z','#010722')
      for(let j=0;j<22;j++){
        const y=-45+j*58,edge=326+48*wave(j*.12)+r()*33
        stone(c,edge-47,y,70+r()*40,54+r()*38,1,r)
        if(j%3===1)for(let l=0;l<11;l++)oval(c,edge+r()*20,y+65*r(),5+2*r(),9,'#0c2758','#010519',3,.55*r())
      }
      const p='M0 0H302 C360 195 269 337 303 463 Q333 626 284 798 L338 1080H0Z'
      path(c,p,linear(c,189,0,300,0,['#010207','#020415','#0215384e']))
      path(c,'M0 0H495V1080H0Z',linear(c,237,0,408,0,['#000','#000000a4','#00000000']))
      if(i)glow(c,280,621,474,711,'#1a488977')
    })
  }
  ;[[1033,48,114,.84],[932,381,175,.78],[701,716,111,1],[1186,716,111,.3],[933,1051,173,.42]].forEach(([x,y,w,a],i)=>{
    add('landing-'+i,'浮岩 '+(i+1),'地形',x-w/2-22,y-18,w+44,111,c=>{
      c.globalAlpha=a
      c.translate(x,y)
      c.scale(w/112,1)
      const r=rand(x)
      path(c,'M-51 10Q-61 62 -13 61 Q37 68 53 33L52 9Z','#05143b','#04092d',4)
      for(let j=-5;j<=5;j++)oval(c,j*7.6,38-7*Math.abs(j)/5,6,23,linear(c,0,14,0,65,['#06132b','#0b2152','#154282']),'#000734',2.4,.1*j)
      for(let j=-4;j<=4;j++)oval(c,j*10,25+r()*6,14,10,linear(c,0,20,0,39,['#0f2861','#020c38','#16397c']),'#000734',2.4,-.3)
      for(let j=-3;j<=3;j++){
        const y=r()*4
        oval(c,j*14,10+y,12,10,linear(c,0,y,0,19,['#5bace3','#144485','#041440']),'#030b31',2.8,.41*wave(j*.23))
        oval(c,j*14-3,5+y,4,2,'#89d8f88a')
      }
      glow(c,-39,4,43,27,'#80ffff45')
    })
  })
  ;[[680,347,68],[796,389,8],[1073,394,8],[834,529,10],[1147,519,10],[497,160,8],[825,758,7],[1141,649,12],[1082,733,13],[1340,643,8],[1029,612,4],[934,720,7],[700,564,7],[589,452,9],[742,695,9],[867,85,9],[1105,623,18],[1299,646,9]].forEach(([x,y,w],i)=>{
    add('spark-'+i,'蓝光 '+(i+1),'特效',x-5*w-14,y-5*w-28,10*w+28,10*w+56,(c,u,a,k)=>{
      c.translate(x+5*k*wave(u),y+11*k*wave(u))
      c.globalAlpha=i?.72-.11*k*wave(u):.14
      glow(c,0,0,5*w,5*w,'#82efff')
      glow(c,0,0,2*w,2*w,'#ccffff')
    },{drift:'微光漂浮'},{duration:2430+i*108})
  })
  function wings(c,s,small){
    glow(c,0,-26,109,107,small?'#00adff9b':'#008bffa3')
    for(const d of [-1,1]){
      c.save();c.scale(d*(1-.28*s),1+.03*s)
      const body=small?'M0 2 C3 -25 22 -83 34 -79 C57 -72 35 -26 16 -7 C65 -38 63 4 16 11 L0 10Z':'M1 4 Q-18 -36 28 -78 C57 -110 70 -52 20 -17 Q54 -10 37 7 Q24 15 7 5 Q9 24 -3 20 L-9 6Z'
      path(c,body,linear(c,0,-85,0,15,['#85fbff','#53dffa','#45b9ff','#51d5ff']),small?'#7afaff':'#1677cd',5)
      path(c,'M4 -27 Q17 -86 41 -80 Q17 -81 4 -27 M3 -1 Q33 -37 37 -6 Q32 -23 3 -1','#e2fdffbb')
      c.restore()
    }
    glow(c,0,-2,48,37,small?'#ebffff':'#80f2ff')
  }
  const moths=[[197,252,1.26,.06,16],[422,163,.76,-.03,6],[452,448,1.14,.13,10],[798,219,1.12,.04,8],[750,1008,.79,0,11],[1116,900,1.03,.1,6],[1652,725,1.51,-.23,8],[1790,616,1.06,-.05,5],[1088,184,.28,0,2],[1493,723,.33,0,2],[1405,812,.4,0,3],[1293,585,.33,-.3,3],[226,1038,.39,.1,2],[909,180,.3,-.4,2],[386,1002,.55,.14,3],[640,911,.3,-.15,2],[1776,947,.33,.23,2],[995,895,.3,.12,2],[940,874,.26,-.1,2],[922,119,.29,-.13,2],[370,302,.28,-.23,2],[833,29,.31,0,3],[783,82,.36,.13,2],[544,20,.3,.15,2],[575,1063,.38,.04,2],[1730,661,.42,-.06,2],[1504,473,.33,-.05,3],[628,611,.3,-.17,2],[1545,927,.26,.09,2]]
  moths.forEach(([x,y,z,a,b],i)=>{
    const pad=132*z+51
    // 远蝶固定离焦，用局部笔刷预绘，播放时只移动和收展。
    const tile=canvasTile(2*pad,2*pad), brush=tile.getContext('2d')
    brush.translate(pad,pad)
    brush.lineJoin=brush.lineCap='round'
    brush.filter='blur('+b+'px)'
    brush.scale(z,z)
    brush.globalAlpha=i<8?.82:.7
    wings(brush,0,true)
    add('wisp-'+i,'洞蝶微光 '+(i+1),'特效',x-pad,y-pad,2*pad,2*pad,(c,u,act,k)=>{
      c.translate(x+9*k*wave(u),y-16*k*wave(u))
      c.rotate(a+.08*k*wave(u))
      c.scale(1-.15*k*wave(2*u),1)
      c.drawImage(tile,-pad,-pad)
    },{fly:'振翅浮游'},{duration:1940+123*i})
  })
  ;[[454,524,.91,.46,350,592],[1455,563,1,-.12,1550,668],[480,793,.95,.76,366,920],[492,872,.66,.84,392,921],[1471,57,.95,.12,1551,-73],[386,850,.6,.42,376,883]].forEach(([x,y,z,angle,bx,by],i)=>{
    add('stalk-'+i,'蓝蝶枝蔓 '+(i+1),'植被',Math.min(x,bx)-22,Math.min(y,by)-21,Math.abs(x-bx)+44,Math.abs(y-by)+45,c=>{
      c.translate(x,y);const w=bx-x,h=by-y
      const stem='M0 0 Q'+(.28*w)+' '+(.82*h)+' '+w+' '+h
      path(c,stem,null,'#0b204b',12)
      path(c,stem,null,'#2366ae',6)
    })
    add('butterfly-'+i,'蓝蝶 '+(i+1),'植被',x-187,y-188,374,350,(c,u,a,k)=>{
      const s=wave(u)*k,t=(1-Math.cos(2*Math.PI*u))*k
      c.translate(x,y)
      if(a==='drift')c.translate(33*s,-17*t)
      c.rotate(angle+.13*s);c.scale(z,z)
      wings(c,wave(2*u)*k,false)
    },{beat:'振翅',drift:'绕枝轻舞'},{duration:1650+i*83})
  })
  caveKnight(add,876,594,.28,'#153560','#5178a8')
  caveGrain(add,.025)
}
