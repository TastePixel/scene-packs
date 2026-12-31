// 头、斗篷、双足和骨钉以颈部为父锚点。所有动作的第一格均可回到选图姿态。
function cast(key,add) {
  const poses={
    'dirtmouth':[1028,807,'rest','#17152a','#fffefd','#3f466b',0],
    'lake-of-unn':[975,716,'leap','#031723','#e0faf5','#1a747e',-.35],
    'city-of-tears':[1023,740,'strike','#0a142f','#fcfbff','#526287',-.13],
    'crystal-peak':[790,598,'dash','#342c5d','#fffffe','#372e5c',.12],
    'false-knight':[1336,739,'strike','#101636','#eef5ff','#353d5c',-.12],
    'white-palace':[993,574,'float','#343654','#fff','#727e9b',-.19]
  }
  const [x,y,main,ink,shell,cloth,angle]=poses[key]
  const all={rest:'静坐',leap:'跃起',strike:'挥斩',dash:'冲刺',float:'滞空',walk:'行走'}
  const clips={[main]:all[main],...all}
  const link={duration:main==='strike'?1320:main==='dash'?1080:2160,link:'knight',frames:24}
  const tau=Math.PI*2
  function place(c,u,a,k){
    const s=Math.sin(u*tau)*Math.min(k,1.5),f=Math.sin(Math.PI*u)**2*Math.min(k,1.5)
    c.translate(x,y)
    if(a==='leap'||a==='float'){c.translate(-s*12,-f*(a==='float'?20:34));c.rotate(-.14*s)}
    if(a==='dash')c.translate(30*s,-5*f)
    if(a==='strike'){c.translate(8*f,main==='strike'&&key==='false-knight'?12*f:-3*f);c.rotate(s*.08)}
    if(a==='walk')c.translate(0,-3*Math.abs(s))
    return [s,f]
  }
  if(main==='dash'){
    add('wake','水晶冲刺 · 尾焰','特效',0,132,974,875,(c,u,a,k)=>{
      const [s,f]=place(c,u,a,k)
      const r=rand(43)
      c.scale(1-.18*f,1-.1*f)
      const flare='M-38 -96 Q-54 -172 -198 -241 L-139 -185 L-280 -216 L-160 -146 Q-270 -190 -364 -138 L-299 -112 L-525 -76 L-268 -58 L-546 -36 L-315 -20 L-489 20 L-283 25 L-391 109 L-205 69 L-236 134 L-143 97 L-212 199 Q-73 148 -33 36 L-105 -23 Z'
      glow(c,-190,-15,445,320,'#fff5ffff')
      for(const b of [32,17,4]){
        c.save();c.filter='blur('+b+'px)'
        path(c,flare,linear(c,-546,0,-62,0,['#fff0','#ffffffaa','#fff','#fff']))
        c.restore()
      }
      const g=linear(c,-620,0,-92,0,['#ffffff00','#ffffff7a','#ffffffff'])
      for(let i=0;i<62;i++){
        const py=r()*168-94,l=240+r()*272+46*s
        oval(c,-l*.58,py,l*.47,1+r()*2.9,g,null,0,(r()-.5)*.04)
      }
    },{dash:all.dash},link)
  }
  if(main==='strike'){
    add('arc','骨钉 · 月牙刀光','特效',x-318,y-240,455,407,(c,u,a,k)=>{
      const [s,f]=place(c,u,a,k)
      const boss=key==='false-knight'
      c.translate(-6,-34)
      c.rotate(s*.43)
      c.scale(boss?1.25:1,1)
      c.globalAlpha*=.035+.965*Math.pow((1+Math.cos(tau*u))/2,4)
      const curve=boss?'M52 -42 C-10 -88 -137 -54 -147 -9 Q-152 28 -18 45 Q-155 -23 11 -18 L-14 -32 Q5 -40 52 -42Z':'M13 -58 Q-123 -34 -142 11 Q-132 44 0 51 Q-165 12 13 -58 Z'
      const light=linear(c,-122,-10,26,0,['#fff','#fff','#ffffffda','#fff0'])
      for(let r of [12,4,1]){
        c.save();c.filter='blur('+r+'px)';path(c,curve,light);c.restore()
      }
      for(let i=0;i<4;i++){
        c.save();c.translate(i*4,i*7)
        path(c,boss?'M-136 -4 Q-100 -78 31 -52':'M-127 6 Q-98 -40 32 -61',null,light,i===2?5:1.7)
        c.restore()
      }
    },{strike:all.strike},link)
  }
  const fill='#0b1120'
  add('hero','小骑士','角色',x-158,y-177,316,292,(c,u,a,k)=>{
    const [s,f]=place(c,u,a,k)
    const sit=a==='rest',run=a==='walk',dash=a==='dash',rise=a==='leap'
    const battle=a==='strike', hover=a==='float'
    // The returning stroke crosses the front of the body just before the bright frame.
    const swing=battle ? -.46*s-2.95*Math.min(k,1.1)*Math.pow(Math.sin(Math.PI*u**3),2) : 0
    const breath=sit ? -2.2*f : -1.4*s
    const p=(d,v,b=ink,w=3)=>path(c,d,v,b,w)
    c.save()
    if(dash)c.scale(-1,1)
    if(battle||rise) {
      c.save()
      c.translate(0,rise?2:18);c.rotate((rise?-.87:-.18)+swing);if(rise)c.scale(1.23,1)
      p('M-12 -3 L20 -5 L90 1 L20 4 L-12 3 Z','#b7bcca',ink,2.4)
      p('M15 -7 Q7 0 16 8',null,ink,4)
      c.restore()
    }
    c.save()
    c.rotate(dash?-1.34:rise?-.88:hover?-.46:0)
    p('M-14 -9 L13 -8 Q20 22 8 27 L-10 27 Q-17 18 -14 -9Z',fill)
    for(let j=-1;j<=1;j+=2){
      c.save();c.translate(j*6,22);c.rotate(j*(run?s*.82:rise?-.3+s*.5:dash?.18:sit?.06*s:.12+.18*s))
      p(sit?'M-4 -3 Q-6 20 -1 23 Q5 22 4 -3':'M-4 -4 Q-6 19 0 20 Q4 19 4 11 Q9 3 4 -5',fill,ink,2)
      c.restore()
    }
    c.restore()
    c.save()
    c.translate(0,breath)
    c.rotate(.055*s)
    if(sit){
      for(let j of [-1,1]){
        c.save();c.scale(j,1)
        p('M-3 0 Q-5 20 5 30 Q14 34 29 30 Q23 26 20 15 L13 -6Z',cloth)
        p('M3 1 Q9 24 18 30 M8 -1 Q13 18 24 26',null,ink,2)
        c.restore()
      }
    } else if(dash||rise||hover){
      c.save()
      c.rotate(rise?-.54:hover?.13:0)
      c.scale(dash?1.27:.82,1)
      p('M-12 -3 Q-2 17 30 11 Q46 12 66 '+(7+5*s)+' Q56 2 62 -2 Q50 -2 56 -9 Q42 -18 35 -19 Q10 -20 -12 -3Z',cloth)
      p('M-6 -4 Q7 9 56 -2 M5 -8 Q32 -13 50 -8 M-4 3 Q24 15 46 7',null,ink,2.5)
      p('M4 -2 Q30 2 52 -5',null,'#bcd8ff6b',2)
      c.restore()
    } else {
      c.rotate(s*.12)
      p('M-12 -4 Q-12 28 9 33 Q28 37 35 29 Q25 23 25 11 Q20 -3 15 -6Z',cloth)
      p('M-5 1 Q-3 20 22 31 M4 -2 Q8 14 30 29 M12 -2 Q18 9 28 19',null,ink,2.4)
      p('M-10 0 Q-16 14 -11 21 L-6 10Z',cloth)
    }
    c.restore()
    // 绘制面具和两角。坐姿正面和奔跑侧面的透视不同。
    c.translate(0,breath)
    c.rotate((dash?-angle:angle)+(sit?f*.15:.06*s))
    if(sit){
      p('M-28 -40 C-46 -59 -33 -78 -18 -83 L-22 -76 L-17 -74 Q-36 -56 -18 -47 Q0 -50 18 -47 Q34 -57 20 -75 L24 -77 L20 -83 C41 -80 48 -55 28 -40 L28 -17 Q28 3 0 1 Q-27 2 -28 -16 Z',shell)
      for(const j of [-1,1])oval(c,j*14.7,-17,7.6,7.8*(1-.93*Math.pow(Math.min(1,Math.max(0,-s)),15)),'#292639')
    } else {
      c.scale(rise?1.03:1,1)
      p('M-19 -41 Q-25 -64 -14 -78 Q-11 -76 -12 -71 L-9 -70 Q-15 -57 -10 -43Z',shell)
      const head='M-25 -12 Q-31 -39 -16 -45 Q-9 -49 5 -48 Q13 -64 8 -82 L12 -80 L13 -76 L17 -71 Q21 -56 14 -45 Q26 -43 26 -21 Q29 -1 9 -1 Q-20 4 -25 -12 Z'
      p(head,shell)
      oval(c,-12.5,-17.5,5.9,9.9,ink,null,0,-.09)
      oval(c,-25.1,-17,2.6,7.6,ink,null,0,.02)
    }
    c.restore()
  },clips,link)
}
