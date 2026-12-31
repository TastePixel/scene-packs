// Local origin is the point of contact. Limb joints move relative to the pelvis.
function ori(add,x,y,height,face,pose,lightX,lightY,slope=0){
  const clips={idle:'驻足呼吸',fall:'腾空下落',run:'轻跑',leap:'起跳落地'}
  const actions={[pose]:clips[pose],...clips},s=height/100,link='ori-sein'
  const tau=2*Math.PI, {sin,cos}=Math
  const duration={idle:2600,run:1000,fall:1650,leap:1450}
  const opts={link,frames:24,duration:duration[pose],timings:duration,pad:Math.ceil(.67*height)}
  function arc(k,u,v){
    if(k==='leap'){
      const t=Math.max(0,Math.min(1,(u-.125)/.66))
      return (4*Math.sin(2*tau*u)*(u<.125||u>.785?1:0)-204*t*(1-t))*v
    }
    return k==='fall'?v*10*sin(u*tau):0
  }
  add('hero','奥日','角色',x-height*.86,y-height*1.71,height*1.72,height*1.98,(c,u,k,v)=>{
    const a=tau*u,run=k==='run',jump=k==='leap',air=k==='fall'||jump&&u>=.125&&u<.785
    const hill=run&&slope>0, wave=sin(a)*v, beat=sin(2*a)*v, turn=cos(a)*v
    const curl=jump&&!air?Math.max(0,cos(a-.65))*v:0
    const py=(air?-38:hill?-28:run?-23:-25)+(run?2.3*beat:wave)+5*curl
    const shoulder=air?1:hill?12:run?4+beat:6
    const neck=py+(air?-13:hill?-20:run?-21:-22)+2*curl
    const wind=sin(a-.6)*v
    c.translate(x,y+arc(k,u,v)*s);c.scale(face*s,s)
    const white='#fffefd',cold='#ccdcff'
    const coat=(x1,y1,x2,y2,near=true)=>linear(c,x1,y1,x2,y2,near?[cold,'#efeaff',white,white]:['#ccdbff','#e7efff','#f6faff'])
    const stroke=(d,w,ink)=>path(c,d,null,ink,w)
    glow(c,shoulder,neck+2,62,64,'#8ed5ff67')
    glow(c,shoulder,neck+3,40,45,'#dae2ff59')
    if(!air){c.save();c.rotate(Math.atan(hill?slope:0));glow(c,0,0,31,3,'#fcffff83');c.restore()}
    c.lineCap=c.lineJoin='round'
    c.shadowColor='#d1edff90';c.shadowBlur=2.4*s
    // Draw the tail behind the pelvis, with delayed motion at the tip.
    c.save();c.translate(-2,py);c.rotate((hill?.35:0)+.075*wind)
    const tail=coat(-12,6,-12,-9)
    if(air){
      stroke('M0 3 C-26 3 -13 -25 -20 -40 Q-24 -53 -10 -51',3.1,tail)
      path(c,'M-17 -49 Q-17 -56 -9 -52 L-6 -55 Q-6 -47 -17 -49',white)
    }else if(hill){
      stroke('M-1 0 Q-13 17 -28 6 Q-32 2 -30 -2',4,tail)
      path(c,'M-30 6 Q-39 -2 -28 -4 Q-24 -3 -27 1 Q-31 0 -30 6',white)
    }else{
      const h=run?-11+3*wind:-26+4*wave
      c.beginPath();c.moveTo(-1,1);c.bezierCurveTo(-10,11,-20,4,-24,h+6);c.quadraticCurveTo(-30,h-6,-36,h)
      c.strokeStyle=tail;c.lineWidth=3.2;c.stroke()
      c.translate(-36,h)
      path(c,'M6 -3 C-1 -7 -6 -2 -4 2 Q-1 6 1 1 Q1 -2 6 -3',white)
    }
    c.restore()
    // Knee, ankle and toe in contact space. Each foot travels through one stride.
    const steps=[[17,-15,9,-9,15,0],[10,-13,3,-7,8,0],[3,-11,-5,-6,0,0],[-3,-10,-12,-7,-7,0],[-7,-11,-16,-6,-14,0],[-7,-11,-18,-12,-20,-5],[-4,-10,-14,-12,-16,-2],[0,-10,-10,-12,-14,-3],[7,-12,-5,-13,-8,-5],[13,-15,1,-11,-2,-3],[18,-17,7,-10,4,-2],[19,-16,11,-9,10,-1]]
    function stride(q){
      const f=12*q,i=Math.floor(f),z=f-i
      return steps[i].map((p,j)=>{
        const l=steps[(i+11)%12][j],r=steps[(i+1)%12][j],rr=steps[(i+2)%12][j]
        return p+.5*z*((r-l)+z*(2*l-5*p+4*r-rr+z*(3*(p-r)+rr-l)))
      })
    }
    function foot(side){
      const near=side>0
      let [kx,ky,ax,ay,tx,ty]=run?stride((u+(near?0:.5))%1):air?
        (near?[12,-32+3*wave,4,-23+4*wave,9,-16+5*wave]:[-3,-20,-1,-11+wave,-3,-1+wave]):
        (near?[14,-15,8,-7,17,0]:[-4,-12,-15,-10,-15,0])
      if(hill){
        const back=Math.max(0,-tx/16)
        kx-=5*back;ax-=7*back;tx-=6*back
        ky+=kx*slope-4;ay+=ax*slope-1;ty+=tx*slope
      }
      const ink=near?'#f7f7ff':'#dae3ff'
      const dx=kx-2*side,dy=ky-py
      c.save();c.translate(2*side,py)
      c.rotate(Math.atan2(dy,dx));c.scale(Math.hypot(dx,dy)/16,1)
      path(c,'M-3 0 Q-1 -6 6 -5 Q13 -4 18 -2 Q20 1 17 3 Q8 6 0 4Z',ink)
      c.restore()
      c.beginPath();c.moveTo(kx,ky)
      c.quadraticCurveTo(kx-.65*(kx-ax),ky+.38*(ay-ky),ax,ay)
      c.strokeStyle=ink;c.lineWidth=4.4;c.stroke()
      c.save();c.translate(ax,ay);c.rotate(Math.atan2(ty-ay,tx-ax))
      c.scale(Math.hypot(tx-ax,ty-ay)/10,1)
      path(c,'M-2 -1 Q1 -4 6 -1 L11 -1 Q13 1 9 1.3 Q2 3 -1 2Z',ink)
      c.restore()
    }
    foot(-1)
    function arm(side){
      const near=side>0,w=-side*turn
      const dx=run?-side*4+20*w:side*(air?20:19)+wave*2
      const dy=run?18+w*4-6*Math.abs(turn)-(hill&&near?9:0):air?14+2*side*wave:near?16+wave:10-wave
      const ink=near?'#f8f8ff':'#e1eaff'
      c.save();c.translate(shoulder+side*2,neck+3)
      c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(dx*.43,dy*.09,dx*.98,dy*.42+(run?6*w:0),dx,dy)
      c.strokeStyle=ink;c.lineWidth=6.2;c.stroke()
      c.translate(dx,dy);c.scale(dx<0?-1:1,1);c.rotate(-.24+wave*.1)
      path(c,'M-3 -3 C-5 -2 -7 1 -5 5 Q-4 7 -3 5 L-2 3 Q-1 6 -3 7 Q-4 9 -1 9 Q1 9 2 6 Q4 10 5 6 Q7 2 3 -3Z',ink)
      c.restore()
    }
    arm(-1)
    c.save();c.translate(0,py);c.rotate(Math.atan2(shoulder,py-neck))
    const torso=coat(-9,2,6,-14)
    c.scale(1,Math.hypot(shoulder,py-neck)/21)
    path(c,'M-3 -26 Q-9 -19 -8 -4 Q-8 8 4 5 C12 2 5 -10 6 -20 L3 -26Z',torso)
    c.restore()
    foot(1);arm(1)
    c.save()
    c.translate(shoulder+(air?4:hill?13:run?9:7),neck+(air?-10:run?-11:-19))
    c.rotate((air?.32:run?-.05:-.38)+.055*wave)
    // The far ear tilts back while the narrow front feeler stays above the brow.
    c.save();c.translate(-11,7)
    c.rotate((air?.56:hill?-.11:run?-.02:-.49)+.08*wind)
    path(c,'M-2 3 C-12 -6 -29 -11 -29 -46 Q-15 -37 -11 -29 Q-4 -14 -2 3Z',coat(-21,2,-25,-38))
    path(c,'M-7 -6 Q-20 -16 -25 -37 Q-11 -21 -7 -6','#edcbf26b')
    c.restore()
    c.save();c.rotate((air?.09:hill?-.06:run?.03:-.69)+.04*wind)
    path(c,'M1 -8 Q1 -23 -7 -43 L-8 -26 Q-11 -27 -13 -31 Q-13 -19 -5 -12 L-7 -7Z',white)
    if(!air&&!run)c.rotate(.37)
    path(c,'M6 -9 C9 -16 6 -22 10 -30 C9 -23 14 -18 9 -7Z',white)
    c.restore()
    path(c,'M9 4 Q11 -8 7 -11 C0 -17 -15 -14 -17 -3 Q-21 5 -10 10 C-5 13 6 13 9 9 Q12 7 9 4Z',coat(-17,10,3,-7))
    oval(c,9.3,5.6,1.39,.87,'#6676a9')
    stroke('M7 9 Q6 10 3 9.6',.6,'#747fab7a')
    const eye=k==='idle'?(u===.875?.5:3.05):4.2
    c.shadowBlur=0
    oval(c,0,0,k==='idle'?2.69:3.68,eye,'#34437d',null,0,.33)
    if(eye>1){
      oval(c,-.32,-.23,eye*.61,eye*.70,'#243464',null,0,.25)
      oval(c,.9,-.63,1.23,1.55,'#ffffff')
      oval(c,-1.2,2.1,.77,.55,'#96d7ff')
    }
    c.restore()
  },actions,opts)
  add('sein','赛安','角色',lightX-height*.95,lightY-height*1.48,height*1.9,height*2.48,(c,u,k,v)=>{
    const t=tau*u,angle=sin(t)*v,reach=k==='run'?17:k==='fall'?5:9
    c.translate(lightX+s*angle*reach,lightY+s*(v*(k==='run'?3:5)*sin(2*t)+arc(k,u,v)*.68))
    c.scale(s,s)
    glow(c,0,0,56,57,'#378effab')
    glow(c,0,0,25,25,'#47eaffec')
    glow(c,0,0,14,14,'#f4fffe')
    c.rotate(angle+(k==='leap'?v*sin(t*2)*.8:0))
    for(let i=0;i<3;i++){
      c.rotate(tau/3)
      path(c,'M-7 3 Q-16 -8 0 -7 Q8 -7 5 -14 Q12 -7 0 -4 Q-10 -4 -7 3','#d4feffcd')
    }
    oval(c,0,0,4.5+angle,4.3+angle,"#fff")
  },actions,opts)
}
