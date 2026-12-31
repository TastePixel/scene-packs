// A periodic field of directional brush marks, generated once at load time.
let mineral
function stoneField(){
  if(mineral)return mineral
  const random=rand(9893),tile=canvasTile(768,768),brush=tile.getContext('2d')
  const grid=Float32Array.from({length:256*256},()=>random()*2-1)
  function field(x,y,n){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
    const a=i&(n-1),b=(i+1)&(n-1),l=(j&(n-1))<<8,h=((j+1)&(n-1))<<8
    return (grid[l+a]*(1-u)+grid[l+b]*u)*(1-v)+(grid[h+a]*(1-u)+grid[h+b]*u)*v
  }
  const img=brush.createImageData(768,768)
  for(let j=0,k=0;j<768;j++)for(let i=0;i<768;i++,k+=4){
    const u=i/768,v=j/768,d=field(8*u,8*v,8),x=u+d*.023,y=v+field(16*u,16*v,16)*.018
    let z=field(x*16,y*16,16)*.46+field(x*32,y*32,32)*.32+field(x*64,y*64,64)*.2+field(x*128,y*128,128)*.15+(random()-.5)*.19
    const t=128+z*92
    img.data[k]=t;img.data[k+1]=t;img.data[k+2]=t;img.data[k+3]=255
  }
  brush.putImageData(img,0,0)
  for(let i=0;i<7500;i++){
    const x=random()*768,y=random()*768,w=1+random()**3*18
    oval(brush,x,y,w,.4+random()*w*.34,random()<.5?'#efefef15':'#16161617',null,0,field(x/64,y/64,16)*1.9)
  }
  return mineral=tile
}
function surface(c,svg,x,y,w,h,seed,intensity=1){
  const r=rand(seed)
  c.save()
  c.clip(new Path2D(svg))
  c.translate(x,y)
  c.globalCompositeOperation='overlay'
  c.globalAlpha*=Math.min(1,.85*intensity)
  const p=c.createPattern(stoneField(),'repeat')
  p.setTransform(new DOMMatrix().translate(r()*768,r()*768).scale(.62+r()*.44,.46+r()*.52))
  c.fillStyle=p;c.fillRect(0,0,w,h)
  c.restore()
}
function haze(c,x,y,rx,ry,color,seed){
  const r=rand(seed)
  c.save()
  c.globalAlpha*=.58
  glow(c,x,y,rx,ry,color)
  c.globalAlpha*=.42
  for(let i=0;i<14;i++){
    const t=r()*Math.PI*2,d=Math.sqrt(r())*.66,s=.19+r()*.4
    glow(c,x+Math.cos(t)*rx*d,y+Math.sin(t)*ry*d,rx*s,ry*s,color)
  }
  c.restore()
}
