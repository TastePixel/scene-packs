// Feet provide a stable pivot while the knees, skirt lining and hair move separately.
function hero(add,x,y,h,dir=1,pose='stand',cloth='#352437',hair='#4799a2'){
  const tracks={stand:'迎风站立',run:'迈步',jump:'跃起',float:'悬停',swim:'游动',dive:'俯冲'}
  const clips={[pose]:tracks[pose],...(['swim','dive','float'].includes(pose)?{float:tracks.float,swim:tracks.swim,dive:tracks.dive}:{stand:tracks.stand,run:tracks.run,jump:tracks.jump})}
  const s=h/100
  add('hero','格里斯','角色',Math.floor(x-h*1.42),Math.floor(y-h*1.46),Math.ceil(h*2.84)+1,Math.ceil(h*1.86)+1,(c,u,k,power)=>{
    c.translate(x,y);c.scale(dir*s,s)
    const a=u*Math.PI*2,S=Math.sin(a)*power,C=Math.cos(a)*power
    const run=k==='run',jump=k==='jump',swim=k==='swim',dive=k==='dive',air=k==='float'
    const lift=run?3*Math.sin(2*a):jump?-13*(1-Math.cos(a)):air||swim||dive?6*S:0
    c.translate(0,-30+lift)
    c.rotate((run?.26:jump?.17:swim?.78:dive?2.49:0)+.03*S)
    const ink='#211829',face='#ffe5db',wind=(swim?45:run?29:jump?16:5)+S*4
    for(const side of [1,-1]){
      const bend=side*C, stride=run||swim?bend:0
      const kx=run?9+13*stride:jump?(side>0?13:-8):swim?-3+8*stride:side*1.6
      const ky=run?9-3*stride:jump?10:14
      const fx=run?-6+23*stride:jump?(side>0?-3:-17):swim?-7+11*stride:side*1.3
      const fy=run?25-7*side*S:jump?20+side*5:swim?24:30
      path(c,`M${-2*side} -8 L${kx-1} ${ky} L${fx} ${fy} L${kx+1} ${ky} L${3*side} -8Z`,side>0?ink:'#653e50')
    }
    const edge=-20-wind,tip=-20-1.24*wind,back=-14-1.45*wind,flare=jump||swim?-19:run?-18:0
    c.translate(0,1.2*S)
    path(c,`M${tip} ${-9+flare} Q${edge-4} 12 15 3 L18 -3 2 -48 Z`,swim||air?'#83b6ce':cloth==='#15192b'?'#45658b':run?'#a7a4a8':'#b18594',ink,.42)
    path(c,`M0 -53 Q${edge*.62} ${-36+2*S} ${back} ${-26+flare+3*S} C${tip-1} ${-23+flare} ${tip} ${7+flare} 15 1 Q8 -6 8 -26 Q8 -39 0 -53`,cloth,ink,.45)
    path(c,`M-3 -34 Q-6 -20 ${-12-wind*.4} -13 L-4 -22Z`,'#120e2199')
    path(c,`M${back} ${-26+flare+3*S} Q${tip+10} ${-21+flare} ${tip+8} ${-9+flare} Q${tip-1} ${-11+flare} ${back} ${-26+flare+3*S}`,'#f9dad34f')
    c.translate(0,-54);c.rotate(.07*S)
    path(c,'M-2 4 L-2 -9 9 -13 9 -8 11 -6 9 -5 7 -1 3 -1 1 4Z',face,ink,.5)
    path(c,`M6 -10 Q12 -11 9 -15 Q6 -18 2 -17 C-3 -23 -14 -19 ${-13-2*S} -13 Q${-17-2*S} -6 -9 -5 Q-4 -1 2 -7 L1 -3 Q6 -4 6 -10`,hair,ink,.55)
    path(c,'M-12 -14 Q-8 -19 -2 -15 Q2 -12 6 -14 M-10 -10 Q-5 -13 -2 -9 M-8 -6 Q-4 -10 1 -8',null,'#0a264c83',.55)
    path(c,'M2 -6 Q3 -15 10 -13 L10 -10 8 -11 9 -9 5 -10 5 -6 2 -4Z',ink)
    oval(c,7.7,-7.2,.46,.52,ink)
  },clips,{frames:24,duration:pose==='run'?1152:2304})
}
