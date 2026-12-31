// 共享右向起跳动作。颈、腿、披风用独立局部变换。
function caveKnight(add,x,y,angle,ink,cloth){
  add('hero','小骑士','角色',x-112,y-165,204,247,(c,u,a,k)=>{
    const s=Math.sin(u*Math.PI*2)*k,f=(1-Math.cos(u*Math.PI*2))*k/2
    const p=(d,v)=>path(c,d,v,ink,3.2)
    c.translate(x+9*s,y-(a==='leap'?36:10)*f)
    c.rotate(angle-.08*s)
    c.save()
    c.rotate(-.13*s)
    p('M-15 -3 Q-21 9 -10 27 Q-13 51 -6 42 Q0 39 -2 28 Q9 20 8 32 Q16 31 14 18 Q7 1 10 -5Z',ink)
    c.restore()
    c.save()
    c.rotate((angle>.16?.9:0)+.15*s)
    p('M12 -7 Q8 14 -10 18 Q-31 20 -37 28 L-36 23 L-43 27 Q-44 18 -30 5 L-37 -1 L-33 -10 L-20 -2Z',cloth)
    p('M-43 25 Q-39 9 -19 6 Q-11 6 -9 -5 M-37 23 C-30 11 -8 17 1 -4 M7 -6 Q6 11 11 16 Q21 13 14 -9Z')
    c.restore()
    c.rotate(.05*s)
    p('M-26 -15 Q-32 -38 -19 -44 C-28 -59 -21 -78 -12 -83 L-13 -76 L-9 -75 Q-17 -60 -10 -49 L9 -49 Q15 -65 5 -76 L8 -79 L4 -84 Q23 -79 16 -48 Q32 -39 24 -9 Q24 2 6 0 Q-24 2 -26 -15Z','#fffefe')
    oval(c,6,-19,5.7,9.7,ink)
    oval(c,24,-18,3.1,8.7,ink)
  },{hover:'滞空',leap:'跃起'},{duration:1920})
}
// 每个场景离线生成一张无缝细纹底样，复用画笔铺印。
function caveGrain(add,alpha,vignette){
  add('patina','手绘细纹','特效',0,0,1920,1080,c=>{
    if(vignette){
      const [x,y,w,h,color]=vignette
      c.save();c.translate(x,y);c.scale(w,h)
      const shade=c.createRadialGradient(0,0,.28,0,0,1)
      shade.addColorStop(0,'#0000');shade.addColorStop(1,color)
      c.fillStyle=shade;c.fillRect(-x/w,-y/h,1920/w,1080/h);c.restore()
    }
    const r=rand(791),tile=canvasTile(223,223),t=tile.getContext('2d')
    for(let i=0;i<26800;i++){
      t.fillStyle=i%2?'#fff':'#000'
      t.globalAlpha=r()*alpha
      t.fillRect(r()*223,r()*223,1.9,1.8)
    }
    c.fillStyle=c.createPattern(tile,'repeat')
    c.fillRect(0,0,1920,1080)
  })
}
