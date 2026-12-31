// The same brittle, translucent spines recur on the seed pod and the bramble banks.
const vTau=Math.PI*2
function vSpike(c,x,y,a,s,ink,edge,shade,bend=0){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
  c.transform(1,0,bend,1,0,0)
  path(c,'M-.62 .06Q-.17 -.1 0 -1Q.13 -.18 .65 .11Q0 -.04 -.62 .06',linear(c,0,-1,0,.07,[edge,ink,shade]))
  path(c,'M0 -1 Q.12 -.22 .59 .1L.18 .17Z',shade)
  path(c,'M-.49 .03Q-.18 -.07 0 -1Q-.04 -.17 -.49 .03',edge)
  c.restore()
}
function vSpore(add){
  add('spore','荆刺孢子','生物',1600,230,366,348,(c,u,k,p)=>{
    const beat=Math.sin(u*vTau)*p, unfurl=(1-Math.cos(u*vTau))*.5*p
    c.translate(1779,458)
    glow(c,0,-2,161,134,'#fe45dd8c')
    c.scale(1+.03*beat,1-.04*beat)
    c.rotate(k==='roll'?-vTau*u*p:.045*beat)
    c.translate(0,-31)
    const r=rand(394)
    for(let i=0;i<16;i++){
      const a=vTau*i/16-.19+.13*r()
      const len=13+19*r()+([0,2,13].includes(i)?27:0)+(k==='open'?10*unfurl:0)
      vSpike(c,Math.sin(a)*78,-Math.cos(a)*52,a,len,'#ea74cb','#fff6ff','#833d89',r()*.45-.2)
    }
    oval(c,0,6,90,62,linear(c,0,-63,0,71,['#da9ed7','#7c315d','#301333','#a41e73']))
    for(let i=0;i<32;i++){
      const a=i%13*vTau/13+.16*r(),d=i<13?.87:i<23?.58:.32
      const x=d*82*Math.sin(a),y=4-d*62*Math.cos(a)
      const w=10+r()*19
      oval(c,x,y,w,w*.9,linear(c,x,y-w,x+w*.2,y+w,['#cc84cc','#60245f','#320d44','#6f254c']),null,0,a)
      glow(c,x-3,y+5,w*.9,w*.69,i%3?'#fa528aa1':'#d477c28a')
      glow(c,x-3,y-w*.78,w*.72,4,'#ffe7ff9a')
      if(i<13) vSpike(c,x,y,a+.41*r(),12+r()*16+unfurl*4,'#7c3b72','#ffb6ed','#330f3c',r()*.5)
    }
    for(let j=0;j<120;j++){
      const a=r()*vTau,d=Math.sqrt(r()),x=Math.sin(a)*82*d,y=Math.cos(a)*61*d
      glow(c,x,y,7+r()*24,3+r()*14,r()<.4?'#4530739f':'#ad428249')
    }
    c.globalCompositeOperation='lighter'
    for(let j=0;j<40;j++){
      const a=r()*2.8-1.4,d=.9+.16*r()
      oval(c,Math.sin(a)*80*d,-Math.cos(a)*63*d,4+r()*8,1+r()*3,'#9dacff40',null,0,a)
    }
    glow(c,-18,12,56,46,'#ff405c55')
    glow(c,24,24,31+7*beat,31,'#ff729453')
    glow(c,0,-50,102,42,'#89acf875')
    glow(c,4,28,56,38,'#fc6e978f')
    for(let j=0;j<28;j++){
      const a=r()*2.6-1.3
      glow(c,Math.sin(a)*81,-Math.cos(a)*59,7+9*r(),5+r()*7,'#898bff82')
    }
    glow(c,0,62,102,27,'#df036b52')
    c.globalCompositeOperation='source-over'
    glow(c,-14,-6,107,89,'#71265079')

  },{open:'舒展尖刺',roll:'原地滚动'},{frames:24,duration:2580,pad:35})
}

// Fractured basalt, with sparse flecks of reflected light on the upper facets.
function vStone(c,x,y,w,h,base,light,r,angle=0){
  c.save();c.translate(x,y);c.rotate(angle)
  const shape=new Path2D()
  for(let i=0;i<10;i++){
    const a=i*vTau/10, len=.7+r()*.38
    shape.lineTo(w*len*Math.sin(a),-h*len*Math.cos(a))
  }
  shape.closePath()
  c.clip(shape)
  c.fillStyle=linear(c,w*.3,-h,w*.06,h,[light,base,'#010107ba']);c.fill(shape)
  for(let j=0;j<14;j++){
    const u=w*(2*r()-1),v=h*(2*r()-1),s=.12+r()*.81
    c.fillStyle=r()>.48?'#00000d25':'#b3bbff0d'
    c.beginPath();c.moveTo(u,v);c.lineTo(u+w*s,v-h*s*.23)
    c.lineTo(u+w*s*(1-r()*.42),v+h*s*(r()-.3));c.lineTo(u-w*r()*.4,v+h*r()*.48);c.fill()
  }
  c.restore()
}
function vShelf(c,d,box,fill,seed,factor=1){
  const [x,y,w,h]=box,r=rand(seed)
  c.save()
  path(c,d,fill);c.clip(new Path2D(d))
  for(let i=0;i<Math.ceil(w*h/2400);i++){
    const a=x+r()*w,b=y+r()*h,z=r()**2*55+12
    c.save();c.globalAlpha*=factor*(.12+r()*.48)
    vStone(c,a,b,z,z*(.38+r()*.64),'#0d0c14','#8277aa75',r,r()*2-1)
    c.restore()
  }
  c.restore()
  surface(c,d,x,y,w,h,seed,factor*.7)
}
function vWeb(add,i,x,y,rx,ry,alpha,twist=0){
  add('web-'+i,'蛛网 '+i,'植被',x-rx*1.3,y-ry*1.32,rx*2.6,ry*2.64,c=>{
    const r=rand(447*i)
    c.save();c.translate(x,y);c.scale(rx/100,ry/100);c.globalAlpha=alpha*.85
    const strands=14,points=[]
    for(let j=0;j<strands;j++){
      const a=j*vTau/strands+twist+.18*r(),d=75+42*r()
      points.push([d*Math.cos(a),d*Math.sin(a),r()*11-5])
    }
    const ink='#bbc1ff85'
    for(let j=0;j<strands;j++){
      const [ax,ay,o]=points[j], [bx,by]=points[(j+1)%strands]
      path(c,'M0 0Q'+(ax*.5+o)+' '+(ay*.5+o)+' '+ax+' '+ay,null,ink,.4+r())
      for(let m=1;m<12;m++){
        if(r()<.15)continue
        const scale=m/10, sag=.7+.19*r()
        c.beginPath();c.moveTo(ax*scale,ay*scale)
        c.quadraticCurveTo((ax+bx)*sag*.5*scale,(ay+by)*sag*.5*scale,bx*scale,by*scale)
        c.strokeStyle=ink;c.lineWidth=.3+.8*r();c.stroke()
        if(r()<.11)oval(c,ax*scale,ay*scale,1,1,'#bfe6ff')
      }
    }
    for(let j=0;j<28;j++){
      const [ax,ay]=points[Math.floor(r()*strands)], [bx,by]=points[Math.floor(r()*strands)]
      c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(ax*.2,by*.2,bx,by)
      c.strokeStyle='#a0afff55';c.lineWidth=.37;c.stroke()
    }
    if(i>=3 && i<=6){
      for(let j=0;j<84;j++){
        const a=vTau*r(),z=58+26*r(),x=Math.cos(a)*z,y=Math.sin(a)*z
        glow(c,x,y,12,13,'#758aff35')
      }
    }
    c.restore()
    vDefocus(c,3,.25)
  })
}
// The curved seams between individual knots carry the highlights.
function vBriars(add,i,points,scale,shade,mid,light,alpha=1){
  const x=points.map(v=>v[0]),y=points.map(v=>v[1]),pad=80*scale
  const a=Math.min(...x),b=Math.min(...y)
  add('bramble-'+i,'棘藤 '+i,'植被',a-pad,b-pad,Math.max(...x)-a+pad*2,Math.max(...y)-b+pad*2,c=>{
    const r=rand(302*i+603),knots=[]
    for(let j=1;j<points.length;j++){
      const [ox,oy]=points[j-1],dx=points[j][0]-ox,dy=points[j][1]-oy
      const steps=Math.ceil(Math.hypot(dx,dy)/(17*scale))
      for(let v=0;v<steps;v++)knots.push([ox+dx*v/steps,oy+dy*v/steps,Math.atan2(dy,dx)])
    }
    for(let l=1;l>=0;l--){
      for(const [px,py,angle] of knots){
        c.save();c.globalAlpha=alpha*(l?.67:1)
        c.translate(px,py);c.rotate(angle);c.scale(scale,scale)
        c.translate(r()*8-4,l*18+r()*18-9)
        const bright=r()<.2?mid:light
        const rr=8+r()*11
        oval(c,0,0,rr,rr,linear(c,0,-rr,0,rr,[bright,mid,shade,shade]))
        oval(c,-2,1,rr*.65,rr*.65,shade)
        glow(c,-1,3,rr*.62,rr*.58,mid)
        for(let j=0;j<4;j++){
          const a=-1.3+j*.78+r()*.5
          c.save();c.rotate(a);c.translate(0,-rr+4)
          const len=9+r()*25
          vSpike(c,0,1,r()*.7-.3,len,mid,bright,shade,r()*.53-.22)
          path(c,'M-8 1 Q-1 -5 8 2 Q3 0 1 5 Q-1 0 -8 1',r()>.57?bright:mid)
          c.restore()
        }
        for(let j=0;j<11;j++)oval(c,r()*32-16,r()*23-14,r()*3,r()*2,r()<.5?'#07001650':'#ffe2e020',null,0,r()*3)
        c.restore()
      }
    }
    vDefocus(c,5,.38)
  })
}
function vDrape(add,i,x,y,len,color,scale=1){
  add('leaf-strand-'+i,'悬叶 '+i,'植被',x-50*scale,y-15,100*scale,len+42,(c,u,k,p)=>{
    c.translate(x,y);c.transform(1,0,p*.037*Math.sin(u*vTau),1,0,0)
    const r=rand(i*394)
    c.beginPath()
    for(let y=0;y<len;y+=5)c.lineTo(Math.sin(y*.055+i)*6,y)
    c.strokeStyle=color;c.lineWidth=2.4*scale;c.stroke()
    for(let y=4;y<len;y+=7*scale){
      for(const dir of [-1,1]){
        const x=Math.sin(y*.055+i)*6
        c.save();c.translate(x,y);c.scale(dir*scale,scale)
        c.rotate(r()*.89-.3)
        const d=8+r()*13
        path(c,'M0 0 Q'+d+' -5 '+d+' 13 Q4 10 0 0',color)
        path(c,'M0 0 Q'+d+' -5 '+d+' 13 Q11 4 0 0','#ceccff10')
        c.restore()
      }
    }
  },{sway:'藤叶摇曳'},{duration:3700+i*163,frames:20,pad:8})
}
function vFungus(add,i,x,y,h,cap){
  add('mushroom-'+i,'洞穴菇 '+i,'植被',x-h,y-h*1.16,h*2,h*1.3,(c,u,k,p)=>{
    c.save();c.translate(x,y);c.scale(h,h);c.transform(1,0,.05*p*Math.sin(u*vTau),1,0,0)
    path(c,'M-.13 0Q-.17 -.29 -.08 -.57L.17 -.6Q.07 -.33 .23 -.05Z',linear(c,-.16,0,.21,0,['#ab6478','#4f283b','#a4536e']))
    oval(c,-.09,-.48,.52,.11,'#4a2139')
    path(c,'M-.62 -.46 C-.64 -.87 -.42 -1.09 -.01 -.99 C.26 -.97 .43 -.75 .44 -.51 Q-.04 -.59 -.62 -.46',linear(c,0,-1,0,-.46,['#c790aa',cap,'#873e55']))
    glow(c,-.35,-.75,.19,.22,'#ffd4dc57')
    c.restore()
  },{nod:'菌盖轻摆'},{duration:4100+i*120,frames:14,pad:4})
}
function vSparks(add,i,x,y,w,h,col,num,link=''){
  add('mist-drops-'+i,'荧光孢尘 '+i,'特效',x,y,w,h,(c,u,k,p)=>{
    const r=rand(i*915)
    for(let j=0;j<num;j++){
      const t=(r()+u)%1,size=r()*2.3+.48
      const a=x+16+r()*(w-32)+p*6*Math.sin(vTau*t+j),b=y+h-14-t*(h-28)
      c.save();c.globalAlpha=Math.sin(t*Math.PI)*(.38+.62*r())
      glow(c,a,b,size*4,size*4,col+'69')
      oval(c,a,b,size*.7,size,col,null,0,.46)
      c.restore()
    }
  },{rise:'向上飘散'},{duration:3940+i*891,frames:31,pad:12,link})
}

// Put a layer out of focus without losing its independent silhouette.
function vDefocus(c,spread,mix,opaque=false){
  const w=c.canvas.width,h=c.canvas.height
  const fog=canvasTile(Math.ceil(w/spread),Math.ceil(h/spread))
  const ctx=fog.getContext('2d')
  ctx.imageSmoothingQuality='medium'
  ctx.filter='blur(0.82px)'
  ctx.drawImage(c.canvas,0,0,fog.width,fog.height)
  c.save();c.resetTransform()
  if(mix===1&&!opaque)c.clearRect(0,0,w,h)
  c.globalAlpha=mix
  c.drawImage(fog,0,0,w,h)
  c.restore()
}
