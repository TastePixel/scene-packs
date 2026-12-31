scenes.asphodel=function(add){
 const {hinge,poly,cut,wave,tau,zagreus}=underworldBattle
 const ink='#190a09',fire='#fe4710',gold='#ffd342',ash='#542c23'
 const at=(c,x,y,s,a,draw)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);draw();c.restore()}
 function chips(c,r,x,y,w,h,n,col,d=8){
   for(let i=0;i<n;i++){
     const u=x+r()*w,v=y+r()*h,s=(.2+r())*d
     poly(c,[u,v,u-s*.18,v-s*r(),u+s*.8,v-s*r(),u+s,v-s*.2,u+s*r(),v+s*.46],col,null)
   }
 }
 function skull(c,x,y,s,a,col,bg=ink){
   at(c,x,y,s,a,()=>{
     cut(c,'M-14 0Q-21 -18 -5 -19Q15 -22 16 -7L13 3L15 6L9 9L5 16L-5 15L-7 11L-13 9L-16 4Z',col,bg)
     path(c,'M-13 -9L-8 -17L6 -18L10 -14L0 -15L-13 -6M-5 11L3 13L4 15L-4 14','#ffdc8f38')
     path(c,'M-12 -4L-5 -6L-3 2L-7 5L-12 3ZM2 2L4 -6L12 -7L10 1L6 5ZM-4 9L0 4L2 10ZM4 -18L1 -14L4 -10L-2 -14ZM-7 9L-4 16L-4 11L0 16L1 12L4 16L7 9L7 16L-5 17Z',bg)
   })
 }
 add('magma','地下熔流','地形',0,0,1920,1080,c=>{
   c.fillStyle=linear(c,130,300,1780,692,['#320703','#dc2509','#f42f0a','#ff961c','#ff3c08'])
   c.fillRect(0,0,1920,1080)
   glow(c,161,293,310,205,'#f01a00')
   path(c,'M0 746L195 770L1786 362L1920 472L1920 610Q1900 734 1790 761L1831 739Q1728 864 1622 881L1686 872Q1491 893 1374 924L1400 899L1238 1038Q1143 1056 821 1088L876 1070Q630 1100 447 1035L229 993L247 1008L0 840Z',linear(c,83,891,1800,831,['#ab2c12','#fff36c','#ffc421']))
   path(c,'M0 0H1920V535L1866 625L1913 589L1737 777L1642 825L1488 839L1244 955L1156 978L1168 965Q1050 1052 783 1052C499 1049 312 1029 117 892L47 878L86 867L0 799Z',linear(c,0,725,0,1050,['#160908','#521403']))
   path(c,'M0 0H330L113 576L0 760ZM1590 0H1920V389Z',linear(c,0,0,0,278,['#a91304','#ff2404','#760906']))
   chips(c,rand(22),0,0,1920,1080,1600,'#7d120512',19)
 })
 add('basalt','龟裂的玄武岩','地形',62,0,1858,1030,c=>{
   const r=rand(381)
   const shape='M94 559L217 204L750 -16L1558 -28L1920 262V506L1809 641L1603 762L932 986L482 990L99 811Z'
   cut(c,shape,linear(c,863,22,870,946,['#191623','#42202a','#211925','#31140f']),ink,6)
   c.clip(new Path2D(shape))
   glow(c,952,415,737,490,'#c86455')
   glow(c,344,621,340,212,'#211f2c')
   glow(c,1381,103,365,196,'#252037')
   for(let y=30;y<913;y+=27)for(let x=85;x<1930;x+=48){
     const a=x+r()*50,b=y+r()*14
     at(c,a,b,.56+r(),r()*.8-.4,()=>{
       const w=7+r()*18
       poly(c,[-28,0,-w,-12,-6,-15,10,-10,w,-14,29,1,w-6,10,1,15,-9,11,-25,9],r()>.5?'#0f030d22':'#c18d7f12','#0f040a52',1.2)
       poly(c,[-29,0,-23,8,-10,10,-6,14,-25,10,-29,5,-35,8], '#16010582',null)
       poly(c,[6,11,14,8,23,1,17,9], '#e88e7828',null)
     })
   }
   for(const [x,y,s] of [[474,438,.8],[1192,554,.72],[1475,306,1],[866,506,1.5],[805,124,.6]]){
     at(c,x,y,s,0,()=>{
       for(let i=0;i<26;i++){
         at(c,0,0,.7+r(),r()*tau,()=>{
           const l=40+(s===1.5?58:110)*r()
           poly(c,[0,-14,25,-8,l*.68,0,l,11,l*.71,4,l*.45,8,26,6,55,25],s===1.5?'#2b0d0b99':'#1b050872',null)
           poly(c,[0,-8,20,-13,l*.75,-6,l,8,l*.79,-4,32,0],s===1.5?'#b8644e':'#21090d67','#1c050c91',1)
         })
       }
     })
   }
   for(const [x,y,s] of [[881,494,1],[630,614,1.16],[419,727,.95]]){
     at(c,x,y,s,0,()=>{
       cut(c,'M-135 -4L-86 -31L-95 -60Q-68 -51 -50 -48L-42 -57L45 -48L104 8L121 46L89 62L59 43L4 73L-82 14L-123 16Z',linear(c,50,-49,-63,60,['#7c4132','#e47f54','#8a4333']),ink,3)
       path(c,'M-141 -7L-89 -33L-107 -61L-96 -58L-65 -31L-67 -18L-80 -17L-94 6L-111 2ZM-31 1L-30 -27L11 -37L-15 -23ZM36 -34L70 -26L104 2L120 41L96 46L77 18L61 12L69 9ZM-35 49L-58 34L-40 31L-17 34ZM-61 -40L-48 -45L-53 -24Z',ink)
       chips(c,r,-92,-41,166,79,36,'#4e1b147d',4)
     })
   }
   chips(c,r,92,25,1800,830,3300,'#1e0e164d',3.4)
 })
 function stele(c,x,y,s,a,col){
   at(c,x,y,s,a,()=>{
     cut(c,'M-39 59L-49 -26L-34 -59L5 -78L37 -59L47 -35L41 57Z',col,ink,3)
     cut(c,'M-35 -24L-32 -48L4 -65L38 -45L42 42L8 68L-29 59Z','#12060a4f',ink,1.4)
     cut(c,'M-27 -16L-22 -45L5 -57L30 -37L32 59L-17 66Z',col)
     cut(c,'M-15 20L-11 5L16 2L21 44L-11 53ZM-8 16L11 10L14 41L-6 43Z',null,ink,1)
     path(c,'M-4 22l9 -2l-4 11l5 2l-6 8M8 23L10 37M-26 -27L-14 -9L-24 -11M18 -8L31 -19',null,ink,1.6)
     skull(c,4,-26,1.06,.11,col==='#25171a'?'#664432':'#85412b')
     for(let i=0;i<4;i++)oval(c,-22+i*15,-1,2,3,ink)
     path(c,'M-43 40L-45 -26L-32 -50L-35 -26ZM-19 -46L4 -61L26 -45L0 -55Z','#87372549')
   })
 }
 add('catacombs','骸骨回廊','建筑',0,0,1920,491,c=>{
   const r=rand(501)
   for(let i=0;i<4;i++)at(c,7+i*134,371-i*138,1,0,()=>{
     cut(c,'M-70 90Q-52 -208 22 -252L124 -306L138 -277L87 -236L227 -36L213 4Q90 -124 73 -221L52 -194L26 -107L11 31Z',linear(c,9,-222,36,1,['#372016','#171010','#482014']),ink,3)
     path(c,'M-24 -113L0 -215L15 -220L3 -190ZM50 -258L99 -282L83 -267L62 -260L72 -271ZM12 -104L20 -133L23 -110Z',ink)
   })
   cut(c,'M83 477L165 209L722 -40H1609L1920 205V384L1556 82L774 45L302 348Z','#130506')
   for(let i=0;i<17;i++)stele(c,646+55*i,47-94*Math.sin(i*.3),1.18,.06,'#2c1820')
   cut(c,'M1545 0L1616 31L1660 0L1721 91L1782 15L1845 111L1799 191L1595 54Z',fire)
   for(let i=0;i<5;i++)at(c,1692+i*35,52+i*21,.9,0,()=>{
     cut(c,'M-31 -171L-25 -80L-48 -47L-3 15L-9 77L14 80L12 20L31 -3L16 -123Z','#1f0b09',ink,3)
     path(c,'M-15 -108L-10 -66L-34 -44L-1 4L-25 -42L0 -60L-3 -100Z','#8b321e')
   })
   for(let j=0;j<2;j++)for(let i=0;i<8;i++)stele(c,194+i*90-j*30,322-i*53-j*78,1.42,-.2-r()*.14,j?'#231217':'#41201b')
   glow(c,618,127,440,148,'#e359172b')
   for(let i=0;i<64;i++){
     const x=110+11*i,y=409-(x-110)*.55
     at(c,x,y,.6+r(),r()*.4-.2,()=>{
       const h=15+r()*34
       poly(c,[-13,13,-9,-h*.8,-3,-h,3,-h*.9,8,-9,15,2,8,15],r()>.5?'#361918':'#251113')
       poly(c,[-7,10,-8,-h*.8,-1,-h,-2,-h*.8,-4,8],'#703b2b70',null)
     })
   }
   for(const [x,y] of [[440,266],[668,146]])for(let i=0;i<31;i++)skull(c,x+r()*54+(30-i),y-58+i*1.9,.4+.47*r(),r()-.5,i%2?'#9e3d17':'#d3702c')
   chips(c,r,172,0,630,305,260,'#1507057f',5)
 })
 function altar(c,x,y,s,col){
   at(c,x,y,s,0,()=>{
     cut(c,'M-54 91L-51 -13L-38 -76L30 -84L45 -8L60 76Z','#27130e',ink,3)
     for(let i=0;i<4;i++)at(c,(i-1.6)*16,-24+Math.abs(2-i)*6,1,0,()=>{
       cut(c,'M-6 10L-4 3L5 0L7 17L4 39L9 44L6 57L3 81L17 91L17 100L9 99L5 94L-4 90L-5 53L-8 37L-5 26Z',col)
       skull(c,0,-4,.65,.26,col)
     })
     cut(c,'M-52 17Q-3 45 50 13L53 31Q0 64 -53 31ZM-41 -60Q-2 -34 42 -54L37 -69L-29 -77Z',col,ink,3)
     cut(c,'M-46 -34L-40 -80L-7 -105L27 -88L41 -47L18 -28L-16 -15Z','#3b2720',ink,3)
     path(c,'M-40 -63L-10 -93L9 -86L27 -65L0 -60L-28 -33Z',ink)
     oval(c,18,-76,3,2,'#fb3912')
   })
 }
 add('north-ossuary','殉葬台','建筑',382,0,139,162,c=>altar(c,445,62,1,'#a24b2e'))
 add('east-ossuary','祭骨柱','建筑',1636,304,138,201,c=>altar(c,1705,412,.86,'#725744'))

 // Oblique pools. Each contour has a steady shoreline and a moving, scalloped interior.
 function pool(id,name,x,y,sw,sh,seed){
   add(id,name,'熔岩',x-sw*1.51,y-sh*1.86,sw*3.02,sh*3.72,(c,t,k,p)=>{
     const r=rand(seed),a=wave(t)*p
     c.translate(x,y);c.scale(sw,sh)
     glow(c,0,0,1.5,1.83,'#ff3903')
     const colors=['#de2607','#ff6514','#ff9b0c','#ffdd20','#fff369','#ffffaa']
     for(let j=0;j<6;j++){
       const points=[],d=1-j*.118
       for(let i=0;i<96;i++){
         const theta=i*tau/96,q=d*(.93+r()*.115+.047*wave(t*2+i*.12+j*.2)*p)
         points.push(q*Math.cos(theta)+a*.018*j,q*Math.sin(theta)+wave(t+i*.03)*.02*p)
       }
       poly(c,points,colors[j],null)
       for(let i=0;i<20;i++){
         const angle=tau*r()
         oval(c,d*(.18+r())*Math.cos(angle)+a*.03,d*Math.sin(angle),.02+r()*.15,.02+r()*.118,colors[j],null,1,r()*.8-.4)
       }
     }
     for(let i=0;i<44;i++){
       const theta=r()*tau,d=.42+r()*.58,u=Math.sin(theta)*d+a*.042,v=Math.cos(theta)*d+a*.02
       const color=colors[i%4],w=.028+r()*.086
       oval(c,u,v,w,w*.67,color,null,1,r()*.9-.45)
       oval(c,u,v+.037,w*.78,w*.33,colors[3+i%3])
     }
     for(let i=0;i<13;i++){
       const a=r()*1.9-.95,b=r()*.93-.4,u=(3*t+r())%1
       oval(c,a,b-u*.54*p,.02*(1-u),.06*(1-u),i%2?fire:'#fff795')
     }
   },{surge:'熔浆起伏'})
 }
 pool('west-vent','西侧熔池',789,233,164,73,34)
 pool('east-vent','东侧熔池',1494,129,145,65,51)
 pool('near-vent','栅栏后熔池',597,687,154,62,10)
 pool('seep','岩缝渗流',1655,346,130,39,87)
 add('slag','熔岩石丘','地形',772,21,272,196,c=>{
   const r=rand(43)
   for(const [x,y,s,a] of [[891,56,1.13,-.2],[958,69,.83,.45],[993,88,.67,.72],[830,103,.82,-.62],[855,97,.78,.53],[975,103,.76,.37],[942,95,.82,-.27],[860,78,.8,.14],[909,125,.88,.14]]){
     at(c,x,y,s,a,()=>{
       cut(c,'M-33 11L-21 -9L21 0L39 24L42 57L29 61L21 34L17 21L12 72L-11 78L-2 21L-11 26L-29 53L-42 51Z',linear(c,-34,0,35,13,['#d39a6a','#924522','#40231a','#a28574']),ink,3)
       cut(c,'M-38 4Q-34 -11 3 -9Q39 -9 37 4L33 17L15 21L1 27L-22 16Z','#a73b12',ink,2)
       path(c,'M-36 1L-15 6L12 6Q32 4 36 -2L34 15Q18 14 7 23L-7 21L-16 14L-32 12Z','#ff7b1e')
       path(c,'M-23 9L-13 9L1 15L16 11L34 12L29 16L12 19L3 25L-6 24Z','#ffec73')
       path(c,'M-26 33L-27 44L-34 51L-39 46L-32 30ZM25 24L32 32L34 46L29 42Z','#ff7b19')
       chips(c,r,-26,11,54,32,12,'#250d0b9e',2)
     })
   }
   for(let i=0;i<130;i++){
     const x=872+(r()+r()-1)*82,y=168+(r()+r()-1)*35
     at(c,x,y,.36+r(),r()*tau,()=>{
       cut(c,'M-8 -2L-4 -7L5 -5L8 2L2 7L-6 5Z',i%2?'#764136':'#673635',ink,.7)
       path(c,'M-8 -2L-3 -6L5 -4L2 -1Z','#ae6a5e')
     })
   }
 })
 function enemyHealth(c,x,y,w,hp){
   c.translate(x,y)
   cut(c,'M-11 -4L0 -12L10 -5L8 5L0 11L-11 6Z','#231a17',gold,1)
   skull(c,0,0,.51,0,'#f6ebdd')
   oval(c,-3,-1,1.3,1.6,'#f44');oval(c,3,-1,1.3,1.6,'#f44')
   cut(c,'M18 -21L32 -21L32 -15Q31 -8 25 -7Q18 -9 18 -15Z',linear(c,17,-20,31,-8,['#fff9bb','#261713','#7c5e31']),'#e8e3ce',1.3)
   c.fillStyle='#0d0807';c.fillRect(13,-6,w+4,12)
   c.fillStyle='#611209';c.fillRect(15,-4,w,8)
   c.fillStyle='#ffe70f';c.fillRect(15,-3,w*hp,6)
   c.strokeStyle='#dfd4c3';c.lineWidth=1;c.strokeRect(14,-5,w+2,10)
 }
 add('wraith-bar','投弹者护甲','界面',368,145,176,54,c=>enemyHealth(c,387,177,130,.24))
 add('bomber','投弹者','敌人',420,191,150,180,(c,t,k,p)=>{
   const a=wave(t)*p
   c.translate(491+3*a,284+4*a)
   cut(c,'M-19 -3L-17 16L5 15L12 36L22 48L17 22L10 11L2 13L0 -8Z','#82201b','#fff731',2)
   c.save();hinge(c,6,-25,.3*a)
   cut(c,'M2 -26L16 -34L28 -44L44 -41L38 -34L46 -24L42 -13L34 -20L33 -26L25 -13L19 -18L21 -31L6 -18Z','#bb1a12','#fff321',2)
   path(c,'M24 -37L36 -41L33 -36L39 -23L30 -30L23 -24Z','#ff6018')
   c.restore()
   cut(c,'M-28 -12Q-26 -36 0 -48L15 -45L18 -39L5 -15L8 0L4 9L-19 11L-16 6L-23 4L-24 14L-30 8L-26 2L-32 -3Z','#9f1b15','#fff520',2.4)
   path(c,'M-20 -32L-5 -43L9 -44L6 -40L-5 -35L-14 -34L1 -33L-9 -17L-18 -15L-21 -4L-27 -8L-22 -15ZM-21 0L-12 -2L-13 7L-18 5ZM-5 -14L3 -13L3 1L0 6Z','#ff5312')
   path(c,'M-26 -13L-21 -20L-14 -12L-21 -8ZM-22 2L-19 -4L-14 -2L-16 2ZM4 -13L-6 -9L-3 5L-8 11L-2 10Z','#3d0b15')
 },{pitch:'扬臂投掷'})
 for(const [id,name,x,y] of [['shade-one','亡魂甲',310,272],['shade-two','亡魂乙',349,249]]){
   add(id,name,'敌人',x-36,y-88,72,134,(c,t,k,p)=>{
     let v=wave(t+(id==='shade-one'?0:.2))*p
     c.translate(x+v*2,y-5*v)
     path(c,'M-9 29Q-12 18 -12 -6L-5 -30Q-9 -68 4 -64Q11 -62 4 -34Q16 -12 12 4L9 18L7 8L-1 26L-3 14L-16 30Z',linear(c,0,-41,0,24,['#ff4d07','#f32707','#5d0903']))
     path(c,'M-7 -14L-3 -27L-3 -5L-6 12L-5 -13M2 -19L6 -6L7 7L2 1','#a91e0b')
     oval(c,3,-44,6,12,ink,null,1,.22);oval(c,6,-47,1.7,2.4,fire);oval(c,1,-44,1.6,2.4,fire)
   },{haunt:'游荡'})
 }
 function coffin(c,x,y,s){
   at(c,x,y,s,0,()=>{
     const bronze=linear(c,0,13,12,174,['#241311','#44281d','#945338','#35221d'])
     cut(c,'M-8 43L86 -6L294 77L276 147L186 197L17 118Z',bronze,ink,3)
     cut(c,'M-5 45L95 -3L283 79L181 130Z','#1e0a06',ink,2)
     path(c,'M-4 44L89 1L104 99L45 68Z','#2d0e0a')
     for(let j=0;j<2;j++)at(c,j?287:0,j?79:44,1,0,()=>{
       c.transform(j?-.59:1,j?.45:.48,0,1,0,0)
       cut(c,'M1 4L177 4L177 57L11 56Z','#382118','#160906',4)
       cut(c,'M15 14H168L164 49L21 46Z','#342127','#b5682a',2)
       path(c,'M2 6H180V12H41L21 9L1 10M24 43L51 33L36 41H113L162 26L147 40L160 45H24Z','#ce7d37')
       path(c,'M44 17L35 19L50 31L53 19L104 19L136 27L155 19L167 27V14Z','#120705')
     })
     for(const [a,b] of [[0,44],[277,78],[178,140]]){
       at(c,a,b,.86,0,()=>{
         cut(c,'M-14 7L-12 25L4 61L16 66L13 54L21 19L19 3Z','#72605b','#251615',2)
         path(c,'M-11 9L-3 26L6 21L18 15L7 27L9 46L1 30L-8 24ZM6 52L12 60L14 48L8 43Z','#2c2023')
         skull(c,2,8,.91,.06,'#b48f70')
         oval(c,3,3,12,7,'#d37b15');oval(c,0,0,4,4,'#ffd662')
       })
     }
     at(c,92,113,1.1,.43,()=>{
       cut(c,'M-35 -20L-18 -5L1 -26L29 -15L24 8L11 23L-7 27L-27 9Z','#4e3123',ink,2)
       skull(c,0,0,1.12,0,'#775446')
       oval(c,7,-1,4,4,'#f78413');oval(c,-7,0,3,5,'#f98415')
     })
   })
 }
 add('sarcophagus','西侧石棺','建筑',226,234,356,239,c=>coffin(c,258,257,1))
 add('grave','东侧石棺','建筑',1439,392,304,226,c=>coffin(c,1476,417,.91))
 add('scorch','灼烧轨迹','特效',1090,156,691,214,(c,t,k,p)=>{
   const a=wave(t)*p,r=rand(4754)
   glow(c,1448,255+7*a,328,90,'#c58949a2')
   for(let i=0;i<180;i++){
     const q=r()*tau,d=r()*.78+.44,x=1554+Math.sin(q+a*.11)*135*d,y=263+Math.cos(q+a*.11)*56*d
     oval(c,x,y,3+r()*27,1+r()*5,i%3?'#9c102830':'#5e081430',null,1,a*.1-q*.13)
   }
   chips(c,r,1195+a*25,214,422,82,160,'#e3a25b45',4)
 },{trail:'残焰'})
 add('bird','骷髅头','敌人',1380,44,225,220,(c,t,k,p)=>{
   const a=wave(t)*p
   c.translate(1492,162-5*a)
   for(let i=0;i<2;i++){
     c.save();hinge(c,i?15:-5,-2,(i?1:-1)*a*.25)
     if(i)c.transform(-1,0,0,1,15,3)
     cut(c,'M-15 -8L12 4L3 13L-8 33L-5 38L-11 47L-20 43L-42 49L-37 44L-52 43L-48 39L-24 39L-16 33L-6 17L-19 10Z','#ebe7dc','#fff958',1.4)
     path(c,'M-16 1L5 6L-7 18L-11 8L-17 11M-30 41L-14 35L-10 24L-12 39Z','#30202b')
     c.restore()
   }
   cut(c,'M-33 0Q-37 -48 10 -57Q61 -65 65 -31L62 -21Q56 15 13 6L7 16L-11 11L-20 13Z','#6b628a','#fff45d',2.5)
   path(c,'M0 -48L9 -57L-3 -23L-14 -9L-13 -20L-24 -1L-22 11L-7 4L-2 7L8 -5L27 -42L28 -31L17 -9L5 2L15 2L40 -17L49 -40L51 -30L47 -15L29 0L49 -6L60 -27L55 -1L40 8L-18 12L-29 5L-32 -16Z',ink)
   path(c,'M-29 -29L-13 -43L-14 -21L-12 -12L-16 -9L-15 -1L-25 0L-27 5L-29 -16L-35 -11Z','#fff6f9')
   c.save();hinge(c,-28,-23,.29*a)
   cut(c,'M-52 -35L-57 -61L-53 -70L-50 -47L-45 -77L-41 -73L-44 -53L-33 -78L-31 -69L-39 -37L-21 -54L-12 -45L-24 -12L-35 -6L-41 10L-46 2L-61 9L-68 2L-62 -27Z','#e8b4ce','#ffef3c',2)
   path(c,'M-50 -40L-61 -57L-50 -45L-54 -26L-46 -33L-32 -38L-33 -27L-39 -17L-35 -10L-52 0L-63 8L-67 -10L-58 -31Z','#382235')
   poly(c,[-63,-14,-55,-8,-50,-6,-52,-14],fire,null);poly(c,[-48,-7,-41,-15,-39,-8,-46,-6],fire,null)
   c.restore()
   chips(c,rand(13),-17,-57-a*5,60,49,24,'#c51209',7)
 },{step:'抬爪'})

 // Flame, soot and shrapnel have the same ignition but separate ballistic paths.
 const clips={erupt:'爆燃',smolder:'余烬'},flare={link:'eruption'}
 function detonation(t,k,p){
   const fade=(1-Math.cos(t*tau))*.5*Math.min(1.23,p)
   return {dx:wave(t)*p,dy:fade*(k==='erupt'?-43:26),scale:1-fade*(k==='erupt'?.29:.68),fade}
 }
 add('heat','烈焰反光','特效',554,21,994,621,(c,t,k,p)=>{
   const {scale}=detonation(t,k,p)
   c.globalCompositeOperation='lighter'
   glow(c,1029,355,485*scale,277*scale,'#ff8035a0')
   glow(c,1050,443,268*scale,187*scale,'#e75b0bd8')
 },clips,flare)
 add('blast','爆炸火团','特效',693,10,705,620,(c,t,k,p)=>{
   const r=rand(6742),{dx,dy,scale}=detonation(t,k,p)
   c.translate(1047+dx*5,362+dy)
   c.scale(scale,scale)
   glow(c,0,-31,329,248,'#ff5505')
   glow(c,-2,-29,302,249,'#ff8101')
   for(let i=0;i<43;i++){
     const a=i*tau/43,q=1-.5*r(),d=36+r()*47,x=Math.cos(a)*154*q*1.32,y=-36+Math.sin(a)*125*q+dx*4*Math.sin(i)
     const g=c.createRadialGradient(x,y,1,x,y,d)
     g.addColorStop(0,'#ffce12');g.addColorStop(.62,'#fc6c19ce');g.addColorStop(1,'#ff300000')
     oval(c,x,y,d,d,g)
   }
   path(c,'M-208 28Q-212 -89 -161 -109Q-121 -168 -70 -145Q7 -218 121 -154L173 -106Q226 -89 193 -36L165 27Q169 74 87 93L25 116Q-29 146 -70 101L-135 68Z',linear(c,-202,0,144,12,['#fc7b23','#ff9229','#ffc31a','#ff951a']))
   for(let j=0;j<2;j++){
     for(let i=0;i<40;i++){
       const a=i*tau/40+.18*j+dx*.035,ang=a+1.5+dx*.17,d=10+31*r(),w=.76+r()*.25,span=(j?.69:1)
       const x=Math.cos(a)*211*w*span+dx*Math.sin(i*2)*4,y=-33+Math.sin(a)*145*w*span+dx*3*Math.cos(i)
       const g=c.createRadialGradient(x,y,1,x,y,d*1.5)
       g.addColorStop(0,'#fffa6f');g.addColorStop(.43,'#ffbb27');g.addColorStop(.72,'#ff6612a9');g.addColorStop(1,'#ff482600')
       oval(c,x,y,d*1.5,d*1.5,g)
       at(c,x,y,d/30,ang,()=>{
         path(c,'M-29 8Q-25 -26 -3 -24Q32 -28 28 12Q15 -6 -2 8L-17 0L-14 8Z',i%3?'#ffef50':'#fff178')
         path(c,'M-23 4Q-9 -26 21 -12Q15 -16 13 -1L4 -4L-4 1Z','#fffaa8')
         if(i%3)path(c,'M-18 -18Q4 -41 19 -22Q0 -31 -18 -18','#ffe327')
       })
     }
   }
   for(let i=0;i<68;i++){
     const a=r()*tau+dx*.06,q=r(),x=31+Math.cos(a)*121*q,y=-26+Math.sin(a)*117*q,d=10+r()*38
     const g=c.createRadialGradient(x,y,0,x,y,d*1.44)
     g.addColorStop(0,'#ffffea');g.addColorStop(.4,'#fffebf');g.addColorStop(.67,'#fff972e9');g.addColorStop(1,'#ffdb2100')
     oval(c,x,y,d*1.44,d*1.44,g)
   }
   glow(c,55,-40,160,193,'#ffffeb9c')
   glow(c,-86,-7,97,75,'#ff5a1ff6')
   glow(c,-86,-13,74,70,'#ff7822')
   for(let i=0;i<42;i++){
     const q=r(),d=5+15*r(),x=65+Math.sin(i)*116*q+dx*4,y=-36+Math.cos(i)*123*q
     oval(c,x,y,d,d,'#ffffe93b','#ffdd334a',2.4)
     glow(c,x-2,y-3,d,d,'#ffffdeb5')
   }
   for(let i=0;i<11;i++){
     const x=7+r()*45,y=46+i*4,d=19+r()*14
     glow(c,x,y,d*2,d*2,'#fff875');oval(c,x,y,d,d,'#ffffacaa')
   }
 },clips,flare)
 add('smoke','烟尘','特效',700,0,675,431,(c,t,k,p)=>{
   const r=rand(102),{dx,dy,scale,fade}=detonation(t,k,p)
   c.translate(1043+dx*14,234+dy-40*fade)
   c.scale(.88+.12*scale,1)
   c.globalAlpha=.75+fade*.12
   for(let i=0;i<85;i++){
     const x=r()*290-154,y=r()*78-39+Math.sin(x*.04)*13+aNoise(i),d=24+r()*37
     function aNoise(j){return dx*Math.sin(j)*6}
     const g=c.createRadialGradient(x,y,1,x,y,d)
     g.addColorStop(0,i%3?'#542d3359':'#ffeac373');g.addColorStop(.68,i%3?'#fffad21c':'#e4c3b03b');g.addColorStop(1,'#ffcdae00')
     oval(c,x,y,d,d,g)
   }
   for(let i=0;i<21;i++){
     const q=i*.05,x=-143+q*310,y=3-52*Math.sin(q*Math.PI)+25*r()+Math.sin(i*.7)*12+dx*5*Math.sin(i),d=24+r()*39
     glow(c,x,y,d*1.23,d*1.24,'#fffebf')
     glow(c,x,y+12,d,d,'#fff6ce')
     glow(c,x+6,y+30,d*.8,d*.7,'#78414257')
   }
   chips(c,r,-206,2,429,67,115,'#41212770',2.24)
 },clips,flare)
 add('sparks','迸射火星','特效',642,0,815,668,(c,t,k,p)=>{
   const r=rand(751),{dx,scale,fade}=detonation(t,k,p)
   c.translate(1049,337)
   c.save();c.scale(scale,scale)
   for(let i=0;i<17;i++){
     const a=r()*2.8-1.48,d=(i%2?148:182)+r()*50,len=12+r()*64
     at(c,0,0,1,a+dx*.03,()=>{
       glow(c,0,-d,8,len,'#ff8e0a')
       poly(c,[-2,-d,0,-d-len*.37,3,-d,0,-d+len],i%3?'#fff283be':'#fff9bd',null)
     })
   }
   for(const a of [.18,.28,-.29])at(c,0,0,1,a+dx*.035,()=>{
     const d=a===.18?239:203
     glow(c,0,-d+28,12,72,'#f30')
     glow(c,0,-d+15,6,58,'#ffb211')
     poly(c,[-2,-d,0,-d-8,3,-d,0,-d+75],a===.18?'#fffccd':'#ffbe29',null)
   })
   c.restore()
   for(let i=0;i<71;i++){
     const q=r(),s=(t*2+r())%1,v=.7+r()*.6,
       x=(r()-.59)*75+q*q*70+dx*(r()-.5)*32+fade*54*(v-.74),
       y=q*202+(r()-.45)*44+fade*(s-.65)*168
     const d=.4+3*r()**3
     oval(c,x,y,d,d*(1+r()),i%4?'#ae1409':'#fd4d17',null,1,3.2*r())
   }
 },clips,flare)
 add('player-shadow','扎格列欧斯投影','角色',908,460,227,146,(c,t,k,p)=>{
   const q=(1-Math.cos(t*tau))*.5*Math.min(1.5,p)
   c.translate(k==='dash'?q*30:-q*5,-9*q)
   path(c,'M968 502L993 503L1000 516L1025 520L1007 521L1023 530L1031 529L1020 539L995 522L982 532L989 520L965 510L973 519L947 499L960 503Z','#160808ce')
   glow(c,991,515,66,19,'#150603')
 },{brace:'掩面格挡',dash:'弓身冲刺'},{link:'runner'})
 add('hero','扎格列欧斯','角色',904,390,210,175,zagreus,{brace:'掩面格挡',dash:'弓身冲刺'},{link:'runner'})
 add('foundation','祭台断崖','建筑',0,188,1920,845,c=>{
   const b='M75 634L132 684L484 831L844 845L1105 695L1206 678L1334 515L1377 566L1506 469L1593 508L1721 373L1788 406L1823 267L1929 300V576L1780 664L1542 756L1346 891L1059 994L516 1001L103 835L8 772Z'
   cut(c,b,linear(c,0,497,0,1007,['#1c0c0b','#160705','#32110a']),ink,3)
   const r=rand(778)
   c.clip(new Path2D(b))
   for(let i=0;i<105;i++){
     const x=79+i*18,y=978-Math.abs(x-762)**1.8*.0011
     at(c,x,y,.75+r()*.35,0,()=>{
       cut(c,'M-12 -44L-14 -63L7 -69L14 -45L10 -34L10 13L16 25L-14 25L-7 10L-8 -26Z','#421e19')
       path(c,'M-10 -61L-3 -46L-8 -23L-9 -47L-14 -58ZM-5 -65L7 -60L9 -40L5 -51Z',ink)
     })
   }
   for(let i=0;i<9;i++)stele(c,484+i*83,829+r()*36,1.32,-.2,'#25171a')
   for(let i=0;i<8;i++)stele(c,1167+i*118,762-i*58-r()*46,1.85,-.31,'#251318')
   glow(c,1680,830,512,390,'#ff3a0738')
 })
 add('buttress','西南断壁','建筑',37,620,468,385,c=>{
   cut(c,'M74 660L477 874L463 973L426 1001L79 837Z','#2b1716',ink,2.5)
   cut(c,'M74 674L437 904L461 969L189 875L82 819Z','#251216')
   path(c,'M77 767L180 834L223 842L339 889L234 851L266 873L101 804ZM104 821L310 923L282 900L361 934L357 894L377 932L409 967L390 974Z',ink)
   chips(c,rand(803),151,784,233,79,29,'#1d0d0c',8)
 })
 for(const [j,x,y,s,a] of [[1,653,698,1,-.04],[2,838,676,1.08,.05],[3,1119,650,1.13,.12],[4,1332,602,1.27,.24],[5,1513,543,1.2,.25],[6,1659,464,1.15,.23],[7,1776,407,1.06,.22]]){
   const dx=j===1?0:j===2?29:36
   add('rib-'+j,'巨兽肋骨 '+j,'建筑',x-213,y-75,330,482,c=>{
     const r=rand(489+j)
     at(c,x,y,s,a,()=>{
       const f=-dx
       const shape='M-34 2L-18 -10L23 -8L38 20Q55 73 38 150L'+(f+27)+' 306Q'+f+' 320 '+(f-42)+' 312L'+(f-48)+' 302Q-39 165 -37 128L-40 84Z'
       cut(c,shape,linear(c,-27,4,53,290,['#382316','#765538','#543124','#bc4320']),ink,2.2)
       c.clip(new Path2D(shape))
       path(c,'M-39 7L-13 21L-22 116L-27 235L-59 312H-130ZM4 56L30 67L48 66L47 90L12 101L0 94Z','#ef9f4f24')
       path(c,'M-46 2L-23 25L-18 14L-8 29L-8 19L6 26L25 13L30 29L40 67L27 68L31 22L39 43L46 21L23 -15H-44ZM-31 21L-19 16L-15 30L-26 37L-30 30ZM-15 43L-8 46L-4 52L-17 50ZM-38 81L-28 79L-28 97L-36 94ZM-34 98L-25 104L-28 113L-35 105Z',ink)
       for(let i=0;i<35;i++){
         const x=r()*94-59,y=r()*310
         oval(c,x,y,1+r()*4,1+r()*6,'#6837235d')
       }
       path(c,'M29 48l3 2m-2 3l3 2M-32 124l7 5m-4 3l6 4M-59 251l8 5m-10 -1l5 3M31 90l-3 7',null,ink,1.4)
       glow(c,0,300,119,206,j>3?'#fa551bba':'#ec46145e')
     })
   })
 }
 add('pikes','黑铁矛栅','建筑',121,435,320,462,c=>{
   for(const [i,x,y,s] of [[0,190,589,.81],[1,217,556,.88],[2,247,524,1],[3,320,564,.96],[4,351,616,.88],[5,383,676,.73]]){
     at(c,x,y,s,0,()=>{
       if(i>=3)c.transform(-1,0,0,1,0,0)
       const bronze=linear(c,-22,0,39,0,['#150b0c','#6c5527','#24190f','#120a0c'])
       cut(c,'M-9 1L1 -48L15 -2L2 10L14 21L7 27L9 129L71 228L62 239L64 295L38 289L37 251L-24 154L-8 141L-5 14Z',bronze,ink,3)
       path(c,'M1 -25L9 -5L4 1L1 -6L-3 2L-4 -9ZM-5 12L6 13L3 19L12 21L0 25Z','#c67835')
       path(c,'M-2 31L-7 151L-18 157L41 249L44 293M-8 -8L1 -39L13 -4',null,'#866233',2)
     })
   }
   path(c,'M274 660L284 710L301 672L294 709L305 725L300 736L279 736L265 713Z','#b04e23')
   skull(c,287,768,1.16,0,'#872e17')
 })

 for(const [i,x,y,s] of [[1,148,610,1],[2,416,745,.98],[3,1856,51,.99],[4,1590,-101,1.04]]){
   const link='torch-'+i
   add('braziers-'+i,'火盆柱 '+i,'建筑',x-76,Math.max(0,y-48),152,Math.min(243,y+198),c=>{
     at(c,x,y,s,0,()=>{
       const bronze=linear(c,-56,0,55,0,['#251517','#6e3529','#251018','#b87347','#1d0e0c'])
       for(let j=0;j<3;j++)oval(c,0,166-j*14,58-j*5,23,bronze,ink,3)
       cut(c,'M-42 128L-24 61L-34 7L36 6L24 64L41 126L51 139L45 151Q0 180 -44 152L-50 140Z','#12060b',ink,3)
       cut(c,'M-48 125Q-1 168 48 125L45 148Q0 181 -46 148Z',bronze,ink,3)
       for(let j=-5;j<=5;j++){
         const a=j*.238
         oval(c,Math.sin(a)*58,163+Math.cos(a)*17,7.8,5.4,'#8d4626',ink,1.5,-a*.25)
         oval(c,Math.sin(a)*58-1,161+Math.cos(a)*17,4,1.6,'#d17c42')
         poly(c,[j*8,141-j*j*.42,j*8+4,144-j*j*.41,j*8+3,156-j*j*.4],ink,null)
       }
       for(let j=-2;j<=2;j++){
         at(c,j*9,36,1,-j*.099,()=>{
           const h=102-3*j*j
           cut(c,'M-6 2L-4 -6L2 -10L7 0L3 21L4 '+(h-15)+'L9 '+(h-4)+'L4 '+h+'L-7 '+(h-1)+'L-4 '+(h-21)+'L-3 16Z',j%2?'#b66036':'#e99554',ink)
           path(c,'M-4 1L-1 -4L3 4L0 24L1 73L-3 86Z','#ffc476')
         })
       }
       skull(c,0,29,1.1,0,'#76524c')
       cut(c,'M-41 -11Q-29 -50 6 -40L18 -19L38 -29Q50 17 17 29L-13 30L-35 20Z',bronze,ink,2)
       oval(c,0,-2,39,19,'#441716',ink,3)
       path(c,'M-37 10Q1 29 40 7L38 13Q0 35 -36 15Z','#120810')
     })
   },{},{link})
   if(i<4)add('flame-'+i,'摇曳火苗 '+i,'熔岩',x-115,Math.max(-135,y-215),230,306,(c,t,k,p)=>{
     const r=rand(2681+i),a=wave(t*3)*p,b=wave(t*5)*p
     c.translate(x,y)
     glow(c,0,-40,112,121,'#ff480db0')
     glow(c,0,-20,74,93,'#ff3804')
     for(let j=0;j<3;j++)at(c,(j-1)*11,-18,1,(j-1)*.23,()=>{
       c.transform(1,0,.13*wave(t*2+j)*p,1,0,0)
       const h=66+7*a+j*3
       path(c,'M-8 20L-16 8L-21 -18L-14 -42L-8 -39L-12 -'+h+'L14 -41L13 -34L21 -28L16 -8L17 0L8 19Z',j===0?fire:'#ff9416')
     })
     path(c,'M-11 6L-27 -7L-31 -34L-14 -47L-9 '+(-67+b*4)+'L19 -59L27 -40L22 -12L10 2Z','#ffd60d')
     for(let j=0;j<6;j++){
       const f=(t*3+r())%1
       oval(c,(r()-.5)*76+a*5,-18-f*149,1+2*(1-f),2+2*(1-f),j%3?fire:'#fff25e')
     }
     glow(c,1,-27,40,48,'#fff759')
   },{flicker:'火舌翻腾'},{link})
 }
 add('bird-bar','骷髅头护甲','界面',1408,14,235,58,c=>{
   at(c,1528,25,1,0,()=>{cut(c,'M0 -10L9 -4L8 5L0 10L-9 5L-9 -4Z','#355e99','#96dbff')
    for(let i=0;i<3;i++){c.rotate(Math.PI/3);path(c,'M0 -8V8M-2 -6L0 -4L2 -6M-2 6L0 4L2 6',null,'#ecffff',1.4)}
    c.fillStyle='#a3d0ff';c.font='bold 16px sans-serif';c.rotate(-Math.PI);c.fillText('1',10,5)
   })
   enemyHealth(c,1424,52,177,.37)
 })
 for(const [id,name,x,y] of [['wall-embers','骨廊余烬',687,109],['flying-embers','东侧飞火',1642,330]]){
   add(id,name,'特效',x-172,y-171,344,322,(c,t,k,p)=>{
     const r=rand(x)
     for(let j=0;j<53;j++){
       const f=(t*2+r())%1,dx=x+(r()-.5)*234+wave(t+j*.34)*p*13,dy=y+(r()-.5)*133+28-53*f,d=.54+4*r()
       glow(c,dx,dy,d*4,d*4,'#ff2e05be')
       oval(c,dx,dy,d,d*1.11,j%3?'#ed290b':'#ffb71f')
       if(j%3===0)oval(c,dx,dy,d*.54,d*.58,'#fff56a')
     }
   },{embers:'飞溅'})
 }
}
