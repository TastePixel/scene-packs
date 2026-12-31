// Ink borders and small lights shared by the underwater and cave scenes.
const azTurn=2*Math.PI
function azEdge(c,pts,fill,rough=12,seed=38){
  const r=rand(seed)
  c.beginPath()
  c.moveTo(...pts[0])
  function split(x,y,a,b,depth,d){
    if(depth<=0||Math.hypot(a-x,b-y)<2){c.lineTo(a,b);return}
    const X=(x+a)/2+d*(r()-.5),Y=(y+b)/2+d*(r()-.5)
    split(x,y,X,Y,depth-1,d*.62)
    split(X,Y,a,b,depth-1,d*.62)
  }
  for(let j=1;j<pts.length;j++)split(...pts[j-1],...pts[j],9,rough)
  c.closePath();c.fillStyle=fill;c.fill()
}
function azWash(c,pts,rgb,rough=25){
  for(let n=0;n<9;n++)azEdge(c,pts,rgb,rough,598+n)
}
// Bright, out-of-focus points interspersed with elongated pinpricks.
function azStars(add,id,x,y,w,h,n,color='#f2ffff',speed=1){
  const r=rand(n*123+Math.floor(x))
  const dots=Array.from({length:n},()=>[.5+(r()-.5)*r(),.5+(r()-.5)*r(),.25+Math.pow(r(),4)*1.9,r()*azTurn])
  add('glints-'+id,'流光 '+id,'光影',x-14,y-20,w+28,h+40,(c,u,k,p)=>{
    const z=u*azTurn
    for(const [a,b,s,t] of dots){
      const X=x+a*w+Math.sin(z+t)*3*p,Y=y+b*h-Math.sin(t+z)*6*p
      c.globalAlpha=Math.max(.07,Math.min(.97,.54+.41*Math.sin(t+z*2)*p))
      oval(c,X,Y,s*.7,s*1.14,color,null,0,.57*Math.sin(t))
      if(s>1.65){c.globalAlpha*=.45;glow(c,X,Y,4*s,4*s,'#87cbff')}
    }
  },{spark:'浮光闪烁'},{frames:22,duration:Math.round(4200/speed)})
}
function azLamp(add,id,x,y,s,color='#f5f4c3',hue='#82d9ff'){
  const a=s*.5,R=s<60?s*6:s*.83
  add('light-'+id,'方灯 '+id,'光影',x-R-14,y-R-14,2*R+28,2*R+28,(c,u,k,p)=>{
    const phase=u*azTurn,pulse=Math.sin(phase)*p*.13,drift=Math.sin(phase+.4)*p*2
    c.translate(x,y+drift)
    if(k==='rise'){
      const shift=(1-Math.cos(phase))*p
      c.translate(0,-Math.min(9,s*.15)*shift);c.rotate(.055*shift)
      glow(c,0,0,R,R,color+'81')
    }
    c.globalAlpha=Math.min(1,.74+pulse)
    glow(c,0,0,R,R,hue+'9e')
    glow(c,0,0,R*.77,R*.77,color+'58')
    c.globalAlpha=(s>100?.68:.85)+pulse*.5
    const r=rand(103)
    c.shadowColor=hue;c.shadowBlur=14+pulse*19
    const g=linear(c,-a,-a,a,a,[color+'e0',color+'ac',color+'dd',color+'bb'])
    c.fillStyle=g;c.fillRect(-a,-a,s,s)
    c.shadowBlur=0
    c.strokeStyle=color;c.lineWidth=s>100?1.4:.65;c.strokeRect(-a,-a,s,s)
    if(s>100){
      c.save();c.clip(new Path2D('M-'+a+' -'+a+'h'+s+'v'+s+'h-'+s+'Z'))
      azWash(c,[[-a,-a],[-a,.57*a],[.38*a,.76*a],[.95*a,-.36*a],[.3*a,-a]],color+'1e',a*.2)
      for(let i=0;i<s*s/9;i++)oval(c,s*(r()-.5),s*(r()-.5),.8,1.2,r()<.5?'#fffde62e':'#64474410')
      c.restore()
    }
    for(let i=0;i<24;i++){
      const t=r()*azTurn,b=a*(1.1+.24*r())+8*Math.sin(phase+t)*p
      c.globalAlpha=.54+.4*Math.sin(phase+t)
      oval(c,b*Math.sin(t),b*Math.cos(t),r()*1.7+.2,r()+.6,color)
    }
  },{breathe:'灯光明灭',rise:'升起发光'},{frames:24,duration:3800+id*290,pad:60})
}
function azSprig(add,id,x,y,h,color='#000711',tips='cap',flip=false){
  const s=Math.abs(h)/100
  add('stem-'+id,'细枝 '+id,'植被',x-52*s,h>0?y-h*1.08:y-2,s*104,109*s+4,(c,u,k,p)=>{
    c.translate(x,y);c.scale(s,h/100)
    c.transform(1,0,Math.sin(u*azTurn)*.025*p,1,0,0)
    if(flip)c.scale(-1,1)
    path(c,'M0 0V-95M0 -54Q-24 -54 -24 -73V-79M0 -30Q18 -30 18 -44V-53M0 -48Q33 -48 33 -59V-65',null,color,1.65)
    for(const [a,b,f] of [[0,-95,1],[-24,-79,.48],[18,-53,.69],[33,-65,.8]]){
      c.save();c.translate(a,b);c.scale(f,f)
      if(tips==='cap')path(c,'M-13 0Q0 -12 13 0Z',color)
      if(tips==='box'){c.fillStyle=color;c.fillRect(-4,-6,8,8)}
      if(tips==='seed')oval(c,0,1,5,6,color)
      c.restore()
    }
  },{lean:'枝条摇动'},{frames:18,duration:4200+id%7*410,pad:8})
}
function azLeaves(add,id,x,y,h,angle,color){
  const a=x+Math.sin(angle)*h,b=y-h*Math.cos(angle),s=h*.55
  add('frond-'+id,'叶片 '+id,'植被',Math.min(x,a)-s,Math.min(y,b)-s,Math.abs(a-x)+2*s,Math.abs(y-b)+2*s,(c,u,k,p)=>{
    c.translate(x,y);c.rotate(angle+.075*Math.sin(u*azTurn)*p)
    c.scale(h/100,h/100)
    if(k==='grow'){
      const bend=(1-Math.cos(azTurn*u))*p
      c.transform(1+.08*bend,0,-.065*bend,1-.14*bend,0,0)
    }
    path(c,'M0 0C-24 -24 -18 -76 0 -100Q39 -55 0 0Z',linear(c,-18,-40,19,-40,[color+'d5',color+'96',color]),color,1)
    path(c,'M0 0Q-2 -59 0 -100M-1 -42Q4 -66 14 -70',null,color,1.7)
  },{lean:'轻摇',grow:'迎流舒展'},{frames:20,duration:3600+(id%9)*240,pad:3})
}
function azFloaters(add,id,x,y,w,slope,n){
  const r=rand(239+id),specks=Array.from({length:n},()=>[r(),r()*azTurn,r()*1.9+.7])
  add('spores-'+id,'荧光孢子 '+id,'光影',x-20,y-Math.max(0,-slope)-47,w+40,Math.abs(slope)+81,(c,u,k,p)=>{
    for(const [a,t,s] of specks){
      const X=x+a*w+Math.cos(u*azTurn+t)*2*p,Y=y+slope*a+13*Math.sin(t)+p*7*Math.sin(u*azTurn+t)
      c.globalAlpha=.53+Math.sin(u*azTurn+t)*.41
      glow(c,X,Y,s*5,s*5,'#cadb6e80')
      path(c,'M'+X+' '+Y+'l'+(-s)+' '+(-s*2)+'h'+(2*s)+'Z','#f3ffb5')
    }
  },{bob:'上下浮游'},{frames:18,duration:3200+id*271})
}
function azShelf(add,id,x,y,w,h,n,tone,line,amount=.14){
  add('shelf-'+id,'层岩 '+id,'地形',x-3,y-3,w+12,h+10,c=>{
    const r=rand(id*639)
    c.translate(x,y)
    for(let i=n-1;i>=0;i--){
      const t=i/n,b=h*(t+1/n),a=t*h,d=w*(1-t)*amount,l=d*(.8+r()*.4),right=w-d*(.75+r()*.45)
      const edge=new Path2D()
      edge.moveTo(l,a+4)
      const swing=Math.min(7,(h/n)*.38)
      for(let j=1;j<=12;j++){
        const p0=l+(right-l)*(j-1)/12,p1=l+(right-l)*j/12
        const m=a+4+swing*(.5+Math.sin(j*.65+i*.3))
        if(r()<.14)edge.bezierCurveTo(p0-10,m+2,p0+23,m+5,p1,m+4)
        else edge.bezierCurveTo(p0+12,m,p1-10,m+(r()-.5)*swing,p1,m)
      }
      const body=new Path2D(edge)
      body.lineTo(right-(t<1?5:0),b+7);body.lineTo(l+7,b+7);body.closePath()
      c.fillStyle=tone;c.fill(body)
      c.strokeStyle=line;c.lineWidth=1+r()*1.6;c.stroke(edge)
      if(i===0||r()>.65){
        const ledge=new Path2D(edge)
        ledge.bezierCurveTo(right-15,a-4,l+10,a-4,l,a+4)
        c.fillStyle=line;c.fill(ledge)
      }
    }
  })
}
