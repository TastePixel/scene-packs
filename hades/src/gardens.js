// Shared brushwork for the two views of Elysium. Coordinates are in the 1920 × 1080 stage.
function elysianBrush(add){
  const ink='#100b19',pi=Math.PI, wave=t=>Math.sin(t*pi*2)
  function at(c,x,y,fn,sx=1,sy=sx,a=0){
    c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()
  }
  function brush(c){
    const p=(d,f=null,s=ink,w=1.7)=>path(c,d,f,s,w)
    const f=(d,color)=>path(c,d,color)
    const l=(d,s,w)=>path(c,d,null,s,w)
    const e=(x,y,w,h,col,s,b=1.5,a)=>oval(c,x,y,w,h,col,s,b,a)
    const g=(x,y,w,h,col)=>glow(c,x,y,w,h,col)
    const v=(y,b,...stops)=>linear(c,0,y,0,b,stops)
    const h=(x,a,...stops)=>linear(c,x,0,a,0,stops)
    const t=(...args)=>at(c,...args)
    return {p,f,l,e,g,v,h,t}
  }
  function obj(id,name,kind,x,y,box,paint,clips,options){
    const [left,top,w,h]=box
    add(id,name,kind,x+left,y+top,w,h,(c,u,k,a)=>{
      c.translate(x,y)
      paint(c,brush(c),u,k,a)
    },clips,options)
  }
  function crown(c){
    const {p,l,f,e}=brush(c)
    p('M-9 1L-13 -4L-9 -3L-14 -12L-6 -10L-7 -14L-1 -11L3 -15L3 -11L12 -15L9 -9L15 -8L9 -5L12 -2L7 4L0 6Z','#171123')
    f('M-10 -8L-5 -7L-7 -11L-1 -7L3 -10L2 -6L11 -11L6 -3L1 -4L-4 -2Z','#482033')
    for(let i=0;i<9;i++){
      const x=i*2.5-10,y=1-Math.abs(x)*.35
      e(x,y,2.6,1.35,i%3===2?'#ff5214':'#c40b23','#390617',.55,x<0?.9:-.9)
    }
    l('M-11 -4Q-1 5 10 -4','#ed1a28',.8)
    p('M-7 1Q-4 7 6 3L1 9L-5 8Z','#130f19',ink,.9)
  }
  // Wings, brow, nose guard and laurel of the bronze wall medallion.
  function relief(c){
    const {p,f,l,e,g,h,t}=brush(c)
    const brass=h(-160,166,'#51583b','#868649','#6d661c','#6d772f','#2f340b','#111311')
    e(2,-2,189,143,'#151523',ink,5,.3)
    e(2,-6,179,134,brass,'#212126',4,.3)
    e(-4,-4,159,123,'#23251d','#878741',4,.33)
    p('M-148 -75Q-96 -170 9 -131Q141 -95 164 24Q126 -40 67 -55Q-47 -92 -148 -75Z','#49481e')
    for(let i=0;i<28;i++){
      const a=i*.105-2.98
      t(165*Math.cos(a)-36*Math.sin(a),47*Math.cos(a)+124*Math.sin(a)-5,()=>p('M0 0Q-12 -17 -7 -25Q7 -16 0 0Z',i<12?'#6a6530':'#403c10','#171718',1.1),1,1,a-1.18)
    }
    p('M-136 -45Q-119 -126 -83 -114L-26 -85L-36 -105Q-8 -102 11 -74L40 -99Q76 -71 95 -35Q139 -22 165 52L120 55L128 97L58 79L48 100L-61 57L-80 84L-122 52L-110 15L-151 20Z',brass,'#151315',4)
    p('M-120 -46Q-97 -92 -72 -70Q-58 -40 -30 -32L-71 -39L-98 -55L-126 -30M22 -44Q-8 -10 1 14Q20 -26 58 -15Q77 -11 86 -2L68 -32L42 -26Z','#262219')
    p('M-28 -85L-6 -67L27 -74L2 -45L-15 -19L-21 29L-42 42L-47 -22Z',h(-50,9,'#5b511e','#9f9835','#473703'))
    f('M-39 -42L-31 -66L-35 -21L-38 23L-43 19Z','#e3c97e')
    l('M-101 -21Q-69 -35 -46 -18L-62 -8L-92 -14M-2 8Q19 -4 40 13Q28 30 -2 8','#11120f',7)
    p('M-112 -6L-59 4L-90 7Q-73 38 -40 49L-53 29L-22 51L-11 28L0 48L24 33L63 24L86 32L78 58L24 68L12 58L-1 70L-50 61L-77 44Z','#262320')
    p('M-144 25Q-202 -10 -185 58Q-180 102 -136 88Q-99 72 -123 49Q-143 31 -156 51Q-168 69 -143 70Q-156 61 -144 55Q-122 60 -143 76Q-175 89 -171 48L-139 59M48 64Q102 55 121 113Q118 155 70 141Q32 132 46 110Q62 89 90 104Q109 123 84 126Q72 124 75 117Q85 124 88 115Q78 103 61 113Q66 130 92 129Q107 128 104 115L78 94L10 98',brass,'#171514',3)
    l('M-143 95Q-108 141 53 132Q167 175 227 115','#0f0c15',14)
    l('M-143 95Q-108 141 53 132Q167 175 227 115','#788357',8)
    l('M-129 99Q-112 123 -32 127M68 138Q140 165 196 129','#a4b392',2)
    p('M-147 81L-184 131L-81 126L-92 109L-137 110Z','#55576f')
    f('M-148 81L-176 123L-140 107Z','#98c5ab')
    p('M-45 137L-32 155L-22 133Z','#8286a5')
  }
  function flame(c,u,a,blue=false){
    const {f,g,t}=brush(c)
    const r=rand(258)
    g(0,0,130,125,blue?'#03f9ff55':'#ff6b225e')
    for(let i=0;i<4;i++){
      const k=1-i*.13
      t(0,4,()=>{
        let d='M-34 24L-51 -11L-39 -7L-49 -43L-28 -34'
        for(let j=0;j<9;j++){
          const x=-26+j*8,y=-32-Math.sin(j*.49)*18-r()*19+wave(u*3+r())*a*8
          d+='L'+x+' '+y
        }
        f(d+'L49 -14L46 6L27 34L4 43Z',(blue?['#11d2ee','#12fff3','#3dffff','#51ffff']:['#f64309','#ff9f10','#ffeb12','#ffff61'])[i])
      },k,k)
    }
    for(let i=0;i<10;i++){
      const x=r()*95-50,y=-42-((u*2+r())%1)*48
      t(x,y,()=>f('M0 0L-2 -9L2 -3Z',blue?'#32fffc':'#ff5a00'),1,1,wave(u+i*.33)*.45)
    }
  }
  function flowers(c,n,w,h,seed,colors){
    const {f,l,e,t}=brush(c),r=rand(seed)
    for(let j=0;j<n;j++){
      const a=r()*6.28,s=Math.sqrt(r()),x=w*s*Math.cos(a),y=h*s*Math.sin(a)
      const fill=colors[Math.floor(r()*colors.length)]
      t(x,y,()=>{
        l('M0 0L2 9M2 6L6 3','#092822a6',.7)
        f('M0 1Q-6 2 -5 -2Q-4 -4 0 -3Q-3 -7 1 -6Q5 -6 3 -2Q9 -4 7 0Q6 3 2 1Q4 4 0 4Z',fill)
        l('M-5 0Q-8 -5 -1 -4M4 0L8 -2','#071a2822',1.5)
        e(1,0,1.1,.9,'#0a233793')
      },.32+r()*.66,.35+r()*.59,r()-.5)
    }
  }
  return {obj,brush,at,ink,pi,wave,crown,relief,flame,flowers}
}
