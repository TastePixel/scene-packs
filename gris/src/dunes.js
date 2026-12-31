function sandEdge(c,x1,y1,x2,y2,r,rough){
  if(Math.hypot(x2-x1,y2-y1)<3){c.lineTo(x2,y2);return}
  const h=rough*(r()-.5),a=(x1+x2)/2,b=(y1+y2)/2+h
  sandEdge(c,x1,y1,a,b,r,rough*.62)
  sandEdge(c,a,b,x2,y2,r,rough*.62)
}
function sandMotes(add,id,x,y,w,h,col,n,size){
  const r=rand(x+y)
  const dots=Array.from({length:n},()=>[r()*w,r()*h,r()*6.28,(.4+r()**5*2)*size])
  add('drift-'+id,'风尘 '+id,'光影',x-48,y-45,w+96,h+90,(c,u,k,p)=>{
    const a=2*Math.PI*u
    for(const [dx,dy,t,s] of dots){
      c.globalAlpha=.54+.43*Math.sin(a+t)
      oval(c,x+dx+p*14*Math.sin(a+t),y+dy+p*8*Math.cos(t+a),s,s*.58,col,null,0,t)
    }
  },{gust:'随风飘散'},{frames:24,duration:3200})
}
function sandChip(add,id,x,y,d,col,size=1){
  add('chip-'+id,'赤岩碎块 '+id,'碎片',x-size*62-23,y-size*62-24,size*124+46,size*124+48,(c,u,k,p)=>{
    const a=2*Math.PI*u
    c.translate(x,y+Math.sin(a)*p*6)
    c.rotate(.1*p*Math.sin(a));c.scale(size,size)
    path(c,d,col,'#81233661',1.2)
    c.clip(new Path2D(d))
    path(c,'M-56 -42 L5 -4 45 -32 5 44 -40 50Z','#430a2230')
    path(c,'M-56 -42 L5 -4 15 -57Z','#ffbea92f')
  },{turn:'悬转'},{frames:20,duration:3400+id*43})
}
