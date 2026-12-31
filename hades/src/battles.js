// Joint coordinates are shared by the character, blade and afterimage tracks.
const underworldBattle=(()=>{
  const ink='#180d13',tau=2*Math.PI, wave=t=>Math.sin(t*tau)
  function hinge(c,x,y,a){c.translate(x,y);c.rotate(a);c.translate(-x,-y)}
  function poly(c,points,f,s=ink,w=1){
    c.beginPath()
    for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
    c.closePath()
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
  }
  function cut(c,pathData,fill,stroke=ink,w=1.5){path(c,pathData,fill,stroke,w)}
  function bone(c,x,y,u,v,b,e,fill,light){
    c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
    const d=Math.hypot(v-y,u-x)
    poly(c,[-2,-b*.55,4,-b,d*.7,-e*.8,d,-e,d+1,e*.5,d-3,e,d*.5,b*.8,2,b,-2,b*.5],fill,ink,.9)
    poly(c,[0,-b*.37,5,-b*.9,d-1,-e*.5,d-5,e*.15,d*.35,0],light,null)
    c.restore()
  }
  function heroPose(t,k,p) {
    const a=wave(t)*p,b=(1-Math.cos(t*tau))*p*.5,step=Math.min(1.5,b)
    if(k==='brace'||k==='dash'){
      const d=k==='dash',dx=d?step*30:-step*5,dy=d?-8*step:-step*10
      return {x:988+dx,y:484+dy*.45,head:1025+dx-(d?0:8)*step,top:466+dy,lx:1005+dx,ly:465+dy,
        k1:975+dx-7*a,h1:489+dy*1.1,k2:1019+dx-6*a,h2:498+dy,
        ankle1:961+dx-12*a,foot1:505+dy-(d?13:3)*a,ankle2:1013+dx+12*a,foot2:523+dy-(d?10:0)*step,
        ex:1021+dx-4*a,ey:483+dy,hand:1030+dx+(d?13:-10)*step,wrist:471+dy-7*step,angle:0,a,b}
    }
    const thrust=k==='thrust',x=1002+(thrust?17:-4)*step,y=509-6*step
    const ex=1020+(thrust?23:-9)*step,ey=503+(thrust?-4:-12)*step
    return {x,y,head:1015+(thrust?17:-11)*step,top:476-5*step,lx:1009+(thrust?22:-10)*step,ly:490-5*step,
      k1:987+3*a,h1:513-7*step,k2:1029-4*a,h2:523-3*step,ankle1:962,foot1:524-3*a,ankle2:1018+4*a,foot2:550,
      ex,ey,hand:ex+34+(thrust?5:-12)*step,wrist:ey+19+(thrust?-24:-39)*step,
      angle:.77+(thrust?-.91:-1.82)*step+.16*a,a,b}
  }
  function zagreus(c,t,k,p){
    const {x,y,head,top,lx,ly,k1,h1,k2,h2,ankle1,foot1,ankle2,foot2,ex,ey,hand,wrist,a,b}=heroPose(t,k,p)
    const dash=k==='dash'||k==='brace'
    const P=(s,f,w=.85)=>cut(c,s,f,ink,w)
    const white='#ffedd1',flesh='#cd8a63',red='#bf1618'
    for(const [kx,ky,ax,ay,side] of [[k1,h1,ankle1,foot1,-1],[k2,h2,ankle2,foot2,1]]){
      bone(c,x,y,kx,ky,7,5,'#831013',red)
      bone(c,kx,ky,ax,ay,5.5,2.8,'#514d58','#c3b9a3')
      c.save();c.translate(ax,ay);c.rotate(side<0?1.25:.3)
      P('M-4 -3L4 -2L6 1L15 4L4 6L-3 4Z','#be2820')
      path(c,'M-4 4L-2 1L10 3L7 5L16 3L11 7L-2 6Z','#ffbd2d')
      path(c,'M0 4L13 4L9 6L6 4L-4 5','#fff68a');c.restore()
    }
    c.save();c.translate(x,y)
    P('M-14 -9L-3 -14L13 -6L17 8L4 4L-1 7L-17 5L-27 11L-24 -3Z','#362124')
    path(c,'M-23 10L-18 3L3 3L17 8L12 5L-4 0L-23 2','#a79661')
    P('M-12 -12Q-25 -16 -30 -10L-45 -18L-33 -8L-36 -4L-27 -6L-31 3Q-24 -4 -17 0L-8 0Z',red)
    c.restore()
    bone(c,lx+15,ly-4,ex+16,ey-6,6,4,flesh,white)
    bone(c,ex+16,ey-6,hand+4,wrist-4,5,3,'#9a1515','#ffe3c1')
    bone(c,x,y,lx,ly,10,13,'#281f21','#695041')
    bone(c,x+2,y-3,lx+9,ly,2,4,'#ad886a','#ffe8ba')
    c.save();c.translate(lx,ly)
    P('M-12 0Q-9 -15 1 -15L17 -12L19 -5L7 2L5 12L-7 11Z',flesh)
    path(c,'M-11 1Q-8 -13 0 -12L13 -8L10 -1L3 2L2 8L-6 7Z',white)
    P('M-5 -9L12 4L8 12L-8 -3Z','#3a2424')
    c.save();c.translate(dash?-5:20,-8)
    P('M-9 0Q-10 -10 0 -8Q9 -8 7 2L6 7L4 5L1 9L-2 6L-6 8Z','#d2b294')
    path(c,'M-8 -3Q0 -11 6 -3L4 3L0 5L-2 3L-6 5Z','#fff6dc')
    P('M-6 -2L-2 0L-4 3L-6 1ZM1 -1L5 -3L4 1L2 1Z','#24191e')
    c.restore();c.restore()
    c.save();c.translate(head,top);c.rotate((dash?.5:.18)+a*.1)
    P('M-8 -3L4 -6L9 0L9 7L12 9L8 10L6 14L-1 15L-8 9Z',flesh)
    path(c,'M-2 0L8 0L6 5L9 9L5 10L3 13L-1 12Z',white)
    P('M-12 6L-11 1L-16 0L-11 -4L-15 -7L-8 -8L-5 -14L-2 -9L6 -15L4 -9L13 -11L10 -5L15 -4L10 0L8 5L5 1L-3 5L-4 2L-8 9Z','#120d16')
    path(c,'M-11 -7L-5 -4L-4 -10L1 -7L8 -12L6 -6L12 -7L6 -2L-2 0L-6 -3Z','#9d0014')
    path(c,'M0 -6L5 -9L5 -7L8 -7L2 -3Z','#ea2017')
    path(c,'M1 6L7 4L6 7ZM4 11L8 10',ink,ink,.7)
    c.restore()
    bone(c,lx-3,ly,ex,ey,7.6,5,flesh,white)
    bone(c,ex-2,ey-1,hand,wrist,5.9,3.5,'#d38469',white)
    for(const d of [0,.45,.81]){
      const m=(u,f)=>u+(f-u)*d
      bone(c,m(ex,hand)-1,m(ey,wrist)-.5,m(ex,hand)+(hand-ex)*.14,m(ey,wrist)+(wrist-ey)*.14,5,4.8,red,'#ed371b')
    }
    oval(c,hand,wrist,6,5,white,ink,1)
    path(c,'M'+hand+' '+wrist+'l3 -3m-1 5l3 -3',null,flesh,1)
  }
  function blade(c,t,k,p){
    const {hand,wrist,angle}=heroPose(t,k,p)
    c.translate(hand,wrist);c.rotate(angle)
    cut(c,'M-12 -2L20 -4L20 3L-9 2Z','#54080b',ink,1)
    cut(c,'M16 -5L76 -5L98 0L76 6L15 4Z',linear(c,18,0,99,0,['#21060a','#f02115','#ff9929']),'#ffdad1',1.5)
    path(c,'M17 3L50 0L95 1L74 5Z','#fff185a8')
    cut(c,'M10 -8L17 -7L29 0L16 7L11 8L15 0Z','#782215',ink,1)
    path(c,'M24 -4L45 -4L54 0L39 1Z','#fffbf3')
  }
  return {hinge,poly,cut,wave,tau,zagreus,blade}
})()
