function hud(key,add) {
  const [count,filled,level,geo]={
    'dirtmouth':[4,4,1,2005],'lake-of-unn':[5,5,.12,278],
    'city-of-tears':[4,3,.84,1],'crystal-peak':[4,4,0,0],
    'false-knight':[5,5,1,49],'white-palace':[4,2,0,null],
    grimm:[9,9,.32,32],hive:[9,9,1,11757],mushrooms:[4,2,.7,null],jellyfish:[5,5,.46,2],
    monochrome:[5,5,0,0],arena:[4,4,0,3400],map:[4,4,.31,2927],
    'blue-cave':[9,6,0,11676],paintmaster:[9,9,.55,11676],'moss-charger':[9,6,0,51]
  }[key]
  const [dx,dy]={dirtmouth:[-5,-4],'city-of-tears':[0,-3],map:[-4,-3],mushrooms:[-10,-9]}[key]||[0,0]
  const cracked=key==='moss-charger'
  if(cracked){
    const layer=add,scale=.82
    add=(id,label,type,x,y,w,h,draw,...options)=>layer(id,label,type,336+x*scale,8+y*scale,w*scale,h*scale,(c,...args)=>{
      c.translate(336,8);c.scale(scale,scale);draw(c,...args)
    },...options)
  }
  const ink='#050511'
  add('crest','灵魂容器 · 羽饰','界面',109+dx,52+dy,260,154,(c)=>{
    c.translate(dx,dy)
    const silver=linear(c,160,70,165,138,['#fffefd','#f7edf2','#beb8c0','#fcf7ff'])
    path(c,'M227 98 Q279 113 355 103 L351 116 Q286 130 227 108Z',silver,ink,2)
    path(c,'M134 165 Q112 104 171 78 Q187 71 194 65 L192 78 C218 74 236 89 282 82 Q275 93 254 96 Q262 102 276 99 L281 118 Q253 112 206 94 Q131 79 134 165Z',silver,ink,3)
    path(c,'M138 112 Q148 100 168 94 Q170 86 192 78 M190 92 Q205 88 245 103 L268 99 M250 105 L262 104',null,'#675a675e',2)
  })
  add('soul','灵魂容器 · 液面','界面',105+dx,65+dy,164,164,(c,u,a,k)=>{
    c.translate(187+dx,146+dy)
    const s=Math.sin(2*Math.PI*u)*k
    if(level===1){c.shadowColor='#ffebe6d0';c.shadowBlur=10}
    oval(c,0,0,56,55,linear(c,0,-55,0,58,['#15172a','#252748','#364467']),ink)
    c.shadowBlur=0;c.save();c.beginPath();c.arc(0,0,54,0,7);c.clip()
    path(c,'M-29 5 C-31 -40 35 -39 29 7 M39 -5 Q38 31 -4 36 L-25 32',null,'#44517766',5)
    const y=55-112*level+3*s
    c.beginPath();c.moveTo(-60,y);c.quadraticCurveTo(0,y+s*5-5,60,y+3);c.lineTo(60,60);c.lineTo(-60,60);c.fillStyle=level===1?'#fff8f5':'#fff9fe';c.fill()
    if(cracked)path(c,'M-57 -20L-48 -49L5 -60L59 -43L56 -10L28 -40L14 -31L16 -19L5 -26L-3 -22L-25 -33L-48 -9Z','#020811',ink,3)
    if(cracked)path(c,'M14 -31L22 -7L30 8L26 20L37 33 M30 8L18 6L9 1 M-25 -33L-9 -14L0 -18',null,ink,3)
    if(level>.5){
      if(level===1)c.filter='blur(1.6px)'
      for(const j of [-1,1])oval(c,25*j,22,17,13,'#35334a',null,0,-j*.64)
    }
    c.restore()
    if(level===1)glow(c,0,0,74+1.7*s,74+1.7*s,'#fff4ef6b')
  },{pulse:'灵魂律动'},{duration:3000})
  for(let j=0;j<count;j++){
    const x=288+58*j+dx
    add('mask-'+(j+1),'面具 '+(j+1)+(j>=filled?' · 空':''),'界面',x-25,78+dy,50,65,(c,u,a,k)=>{
      c.translate(x,110+dy)
      const z=1+.07*Math.sin(Math.PI*u)**2*k;c.scale(z,z)
      const dark=j>=filled
      path(c,'M0 23 Q-18 14 -17 -5 C-15 -26 14 -26 17 -6 Q18 13 0 23Z',linear(c,-15,-8,13,0,dark?['#191832','#282741','#232442']:['#eee0eb','#fff4f6','#e0cbdc']),ink,2.9)
      if(!dark)for(const i of [-1,1])oval(c,i*6.9,8.5,3.15,5.25,ink,null,0,-i*.34)
    },{pulse:'跳动'},{duration:1600+j*160})
  }
  if(count===9){
    for(const [i,[x,y,r]] of [[96,132,12],[100,174,13],[121,208,16]].entries()){
      add('reserve-'+(i+1),'灵魂储备 '+(i+1),'界面',x-23,y-23,46,46,c=>{
        c.translate(x,y)
        oval(c,0,0,r,r,linear(c,-r,-r,r,r,['#676982','#222339','#3b394d']),ink,3)
        if(key==='hive'&&i){
          c.beginPath();c.arc(0,0,r-2,0,i===1?Math.PI:Math.PI*2)
          c.fillStyle='#fff9fa';c.fill()
        }
      })
    }
  }
  if(geo===null)return
  add('geo','吉欧 · 徽记','界面',248+dx,147+dy,76,77,(c,u,a,k)=>{
    c.translate(287+dx,187+dy)
    c.rotate(Math.sin(u*6.283185)*k*.18)
    oval(c,0,0,24,24,'#000')
    for(const [x,y,r] of [[-13,-12,-.5],[1,-16,.15],[14,-8,-.3],[-16,3,-.45],[-3,-2,.27],[8,2,.03],[17,6,.48],[-10,15,-.94],[4,13,-.37]]){
      oval(c,x,y,6.5,8.3,linear(c,x-3,y-7,x+3,y+7,['#fffef2','#d5f1fd','#51637b']),ink,1.9,r)
    }
  },{rock:'转动'},{duration:3600})
  add('balance','吉欧 · 数量 '+geo,'界面',314+dx,148+dy,150,73,(c)=>{
    c.font='49px "Times New Roman",serif'
    c.fillStyle='#fffdf9';c.fillText(String(geo),322+dx,206+dy)
  })
}
