// The three fights share a frame design. Badges and meters stay separately selectable.
function hud(key,add){
  const arena=key==='champions',lava=key==='asphodel'
  const ink='#08060d',gold='#e8c778',bright='#fff6b6'
  function layer(id,name,x,y,w,h,paint,clips){
    add('hud-'+id,name,'战斗界面',x,y,w,h,paint,clips)
  }
  function words(c,text,x,y,size,align='left',color='white'){
    c.save();c.translate(x,y);c.transform(1,0,-.065,1,0,0)
    c.textAlign=align;c.font='1000 '+size+'px Arial, sans-serif';c.strokeStyle=ink;c.lineWidth=3
    c.strokeText(text,0,0);c.fillStyle=color;c.fillText(text,0,0)
    c.lineWidth=.7;c.strokeStyle=color;c.strokeText(text,0,0);c.restore()
  }
  function cut(c,s,col,line=ink,w=1.5){path(c,s,col,line,w)}
  const gem=(c,x,y,r,color,edge)=>cut(c,'M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z',color,edge,1.6)
  function wreath(c,x,y,size,tint){
    c.save();c.translate(x,y);c.scale(size,size)
    for(let i of [-1,1]){
      c.save();c.scale(i,1)
      cut(c,'M0 0Q11 -1 17 -14Q14 -4 1 2Z',tint)
      for(let j=0;j<4;j++){c.save();c.translate(3+j*3,-j*j*.67);c.rotate(-j*.3);cut(c,'M0 0Q-3 -4 1 -6Q3 -1 0 0M0 1Q4 0 6 2Q2 4 0 1',tint,ink,.6);c.restore()}
      c.restore()
    }c.restore()
  }
  function frame(c,w,h){
    const g=linear(c,0,0,w,0,['#48362c','#a27c39','#514331','#887848','#44322c'])
    for(const [i,col] of [ink,g,ink,'#8a7862','#030205'].entries()){
      c.fillStyle=col;const pad=[-4,-1,1,3,4][i];c.fillRect(pad,pad,w-pad*2,h-pad*2)
    }
    for(const x of [0,w])for(const y of [0,h]){
      c.save();c.translate(x,y);c.scale(x?-1:1,y?-1:1)
      cut(c,'M-3 -3Q1 -5 4 -1L8 2L3 3L1 9L-3 4Z','#827156')
      cut(c,'M-1 -1L4 2L2 4Z',bright,null)
      c.restore()
    }
  }
  const letters={
    A:'M1 19L7 1L13 19M4 13H10',B:'M1 19V1Q20 2 3 10Q21 15 1 19',C:'M12 2L1 10L12 19',
    E:'M12 1L2 10L12 19M2 10L11 9',F:'M2 19V2L13 1M2 10L10 9',
    G:'M12 1L1 10L8 19L13 10H8',H:'M2 1V19M12 1V19M1 11L12 9',I:'M3 1V19',
    M:'M1 19L3 2L9 14L15 1L17 19',N:'M2 19V1L12 18V1',O:'M7 1L1 11L7 19L13 9Z',
    R:'M2 19V1L12 6L3 11L13 19',S:'M12 1L2 8L11 12L2 19',
    T:'M1 2L13 1M7 2V19',U:'M2 1V15L7 19L12 14V1',Y:'M1 1L7 11L12 1M7 11V19',',':'M2 17L0 21'
  }
  function nameplate(id,title,cx,w,amount,ghost=false){
    layer(id,title+' · 首领条',cx-w/2-42,20,w+84,70,(c,u,a,p)=>{
      c.save();c.translate(cx,29)
      const glyphs=Array.from(title), step=l=>l===' '?11:l===','?6:l==='I'?7:l==='M'?21:16
      c.save();c.translate(-glyphs.reduce((s,l)=>s+step(l),0)/2,0)
      for(const letter of glyphs){
        if(letters[letter]){path(c,letters[letter],null,ink,6);path(c,letters[letter],null,'white',2.9)}
        c.translate(step(letter),0)
      }c.restore()
      c.globalAlpha=ghost?.27:.89;c.translate(-w/2,33)
      frame(c,w,15)
      for(const j of [1,-1]){
        c.save();c.translate(j>0?0:w,0);c.scale(j,1)
        cut(c,'M0 1L-36 -5C-43 12 -22 17 -4 15L4 17L4 1Z','#7c7343',ink,2)
        for(let r=0;r<9;r++)cut(c,'M-5 5L'+(-34+2*r)+' '+(-2+2*r),null,ink,.9)
        cut(c,'M-6 0V15H-3V0Z',gold)
        c.restore()
      }
      c.fillStyle='#270e0e';c.fillRect(6,5,w-12,6)
      const fill=(w-12)*(amount-.02*p*(1-Math.cos(u*Math.PI*2)))
      c.fillStyle=linear(c,0,4,0,12,['#ff7368','#c11113','#970c0e']);c.fillRect(6,5,fill,6)
      c.fillStyle='#fff6cf';c.fillRect(6+fill,5,2,6)
      c.restore()
    },{hurt:'生命条回落'})
  }
  if(arena){nameplate('theseus','THESEUS',720,335,.87,true);nameplate('minotaur','THE MINOTAUR',1199,335,.81)}
  else if(!lava)nameplate('megaera','MEGAERA, THE FURY',960,684,.921)
  const boons=arena?['spin','fang','shot','gust','bolt']:lava?['frost','fang','rush','lance','bolt']:['sword','fang','rush','boot','curse']
  const hues={spin:'#8dff32',fang:arena?'#0bbfff':'#ff0035',shot:'#fcee73',gust:'#83ff35',bolt:'#483b4a',frost:'#2666ff',rush:'#8edf28',lance:'#ff89fc',sword:'#554244',boot:'#423642',curse:'#284aff'}
  const labels={spin:'旋风',fang:'獠牙',shot:'箭矢',gust:'疾风',bolt:'雷击',frost:'冰霜',rush:'俯冲',lance:'闪光',sword:'双剑',boot:'疾行',curse:'咒印'}
  layer('loom','祝福栏 · 金属背板',12,230,80,603,c=>{
    cut(c,'M19 273L51 237L82 273V'+(lava||arena?796:710)+'l-31 32 -32 -32Z',linear(c,18,0,82,0,['#120e14','#423621','#120e14']),'#322918',3)
    cut(c,'M24 271L51 247L78 271V'+(lava||arena?790:706)+'l-27 25 -27 -25Z','#100c10','#675735')
  })
  boons.forEach((k,i)=>{
    const x=50,y=300+i*94,hue=hues[k],on=!['sword','boot','bolt'].includes(k)
    layer('boon-'+i,'祝福 · '+labels[k],-3,y-54,107,108,(c,u,a,p)=>{
      c.translate(x,y);gem(c,0,0,49,'#131012','#594226');gem(c,0,0,45,on?gold:'#312522');gem(c,0,0,41,ink);gem(c,0,0,37,on?linear(c,-16,-23,18,20,[hue,'#0a0816',hue]):'#0d0a0c',ink)
      if(on){
        for(let j=0;j<4;j++){gem(c,0,43,3,'#fff3b6');c.rotate(Math.PI/2)}
        glow(c,0,0,33,33,hue+'af')
        c.save();c.globalAlpha=Math.min(1,.2+.16*p*Math.sin(u*Math.PI*2));glow(c,2,0,35,35,'#fff');c.restore()
      }
      if(k==='sword')for(const sign of [1,-1]){
        c.save();c.scale(sign,1);cut(c,'M-16 -16L-8 -14L9 4L14 2L16 6L13 9L18 14L14 18L9 13L6 16L2 14L4 9L-14 -8Z',hue);c.restore()
      }
      if(k==='boot'){cut(c,'M-18 12L3 -8L7 0L1 4L7 9L4 14L-2 8L-14 15ZM4 -12L10 -13L12 -8L7 -6Z',hue);path(c,'M-17 -9H-3M-15 -4H-7M-19 2H-12',null,hue,2)}
      if(k==='bolt')cut(c,'M-15 15L5 -20L2 2L14 -7L7 15H-4L3 5Z',hue)
      if(k==='fang'||k==='curse'){
        for(const sign of [1,-1]){c.save();c.scale(sign,1)
          cut(c,'M0 31L12 16L12 9L29 -2L17 -4L5 2L0 0',hue)
          cut(c,'M0 -25L10 -19L14 -9L9 -14L7 -6L4 -16L2 -8L0 -14',k==='curse'?'#60cfff':'#ffe6f8')
          cut(c,'M0 0L6 -4L4 3L0 6',bright,null);c.restore()}
        glow(c,0,-1,18,17,'#fff9ffbd')
      }
      if(k==='shot'||k==='rush'){
        cut(c,'M-28 -2L-12 -11L18 -8L29 -1L17 7L-6 12Z','#24212a')
        cut(c,'M-16 1L0 -6L18 -3L3 -2L16 2L2 3Z','#fffb99',null);gem(c,17,0,4,'#fff','white')
        path(c,'M-14 -8L-3 -17L1 -16M-18 9L-1 18L6 15',null,hue,3)
      }
      if(k==='frost'||k==='spin'||k==='gust'||k==='lance'){
        c.rotate(-.2);for(let j=0;j<3;j++){
          cut(c,'M-21 -14Q0 -23 23 3Q12 17 -12 22Q21 6 -21 -14',j%2?hue:'white',ink,1)
          c.scale(.76,.76);c.rotate(.54)
        }gem(c,-8,-1,9,'#fff',ink)
      }
    },on?{pulse:'神力闪动'}:{})
  })
  if(arena||lava)layer('level','祝福 · 等级',20,406+(arena?94:0),60,42,c=>{
    c.translate(50,427+(arena?94:0));c.fillStyle=ink;c.fillRect(-23,-16,46,28);words(c,'Lv.2',0,5,19,'center')
  })
  const plusY=arena?535:346
  layer('plus','额外增益',79,plusY-42,81,84,c=>{
    gem(c,119,plusY,37,'#0a0912c9','#4c4643')
    words(c,arena?'+14':'+2',119,plusY+10,26,'center')
  })
  if(arena){
    layer('heat','热度刻度',30,9,85,74,c=>{
      cut(c,'M36 55L34 32L45 36L43 18L53 25L63 11L73 50L60 69L46 68Z','#ff9034','#ffe176',3)
      cut(c,'M39 45L57 32L69 46L56 67L43 57Z','#fff7c2')
      cut(c,'M42 48L62 45L52 55L45 55Z','#ba2822')
      words(c,'4',88,64,24)
    })
    for(const [i,x] of [1,14].entries())layer('extra-'+i,'武器强化 '+x,84,313+i*96,82,79,c=>{
      c.translate(124,347+96*i);gem(c,0,0,37,ink)
      cut(c,i?'M-20 -23L16 22L-8 -20Z':'M-19 -2Q-17 -35 16 -14Q27 -1 -1 15L1 2L-16 11Z','#ed9f37',gold,3)
      c.fillStyle=ink;c.fillRect(-27,19,44,22);words(c,String(x),-14,38,17,'center')
      oval(c,11,29,9,9,'#ffd518',ink);words(c,'↻',10,35,13,'center','#ffde47')
    })
  }
  if(arena||lava)layer('token','纪念物',3,716,93,119,c=>{
    gem(c,50,782,43,ink,gold);c.translate(50,770)
    cut(c,'M-17 0Q-14 -28 10 -20L18 4L9 17L-14 13Z',lava?'#d5b6ff':'#6751a1',ink)
    cut(c,'M-17 1Q0 -16 15 3L7 10L-14 4Z','#151333')
    words(c,arena?'★★':'★',0,37,14,'center','#ffe96e')
  })
  const hp=lava?71:arena?175:66,max=lava?125:arena?252:75
  layer('life','生命值',24,988,462,55,c=>{
    c.translate(51,1004);frame(c,317,30)
    c.fillStyle='#191516';c.fillRect(8,8,301,13);c.fillStyle='#892324';c.fillRect(8,8,301*hp/max,13)
    c.fillStyle='#ff001c';c.fillRect(8+301*hp/max,8,3,13)
    wreath(c,-6,13,.74,'#92111a')
    words(c,hp+' / '+max,332,22,24)
  })
  for(let i=0;i<(arena?3:lava?2:1);i++)layer('return-'+i,'死里逃生 '+(i+1),86+32*i,954,32,47,c=>{
    c.translate(101+32*i,980);oval(c,0,0,12,12,ink,gold,2)
    cut(c,'M-8 0L-3 -7L7 -6L8 3L2 8L-5 5Z','#f7b987');cut(c,'M-9 -4L-3 -10L6 -8L9 -1L2 -4L-2 -1Z','#c3201d')
    path(c,'M-5 1L-2 2M1 1L5 0M-2 5H2',null,ink,1.4)
  })
  layer('cast','血石数量',502,976,128,77,c=>{
    c.translate(532,1015);c.scale(.71,1);gem(c,0,0,22,ink,gold);gem(c,0,0,17,'#ad0403');glow(c,0,3,12,11,'#fffca5');c.scale(1/.71,1)
    words(c,lava||arena?'3 / 3':'1 / 1',24,10,24)
  })
  if(!arena&&!lava)layer('call','神力能量槽',22,1007,362,73,(c,u,a,p)=>{
    c.translate(51,1047);frame(c,317,25)
    for(let j=0;j<4;j++){c.fillStyle='#292626';c.fillRect(8+j*76,8,70,10)}
    c.fillStyle='#fce52b';c.fillRect(9,9,114,8)
    glow(c,40,13,60,9,'#ffaf05')
    for(let j=0;j<34;j++){
      const f=(u*3+j*.29)%1;c.globalAlpha=1-f;glow(c,15+j*2.13+11*f,12-21*f*p,7,6,'#ff6921')
    }
  },{flare:'能量溢出'})
  for(let j=0;j<2;j++)layer('currency-'+j,j?'金币':'仙酒',1780,977+50*j,140,52,c=>{
    c.translate(1891,1003+j*50)
    words(c,String(j?(lava?481:arena?1130:349):(lava?1:arena?11:3)),-30,9,27,'right')
    oval(c,0,0,13,13,j?'#ffda36':'#a4bdd4',ink,2)
    if(j)cut(c,'M-4 -11L0 0L4 -11L6 0L0 8L-6 0Z','#822017')
    else{cut(c,'M-11 -1Q0 -5 10 -3Q10 11 0 11Q-9 11 -11 -1Z','#f6a61b');oval(c,0,-14,7,4,'#5f1e8a',ink)}
  })
}
