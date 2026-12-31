import { Draft } from './drawing.js'
import { drawItem } from './compose.js'

// Optional fixed-camera player. Static backgrounds only need to be restored where an
// actor can move. Source modules don't allocate a surface or assume a particular DPI.
export function surface(w,h) {
  if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h)
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  return canvas
}

function makeGrain(ctx) {
  const tile=surface(96,96)
  const brush=tile.getContext('2d')
  const random=Draft.random(44)
  const grain=brush.createImageData(96,96)
  const a=grain.data
  for(let i=0;i<a.length;i+=4){
    const tone=random()+random()-1
    a[i]=tone<0?41:252
    a[i+1]=tone<0?28:246
    a[i+2]=tone<0?25:203
    a[i+3]=Math.abs(tone)*31
  }
  brush.putImageData(grain,0,0)
  return {tile,pattern:ctx.createPattern(tile,'repeat')}
}

function intersect(a,b){
  return a.left<b.right && b.left<a.right && a.top<b.bottom && b.top<a.bottom
}

export function region(item,view) {
  const {x,y,scale=1,flipX}=item.opts
  const [l,t,r,b]=item.def.bounds
  const {k,dx,dy,w,h}=view
  const left=Math.max(0,Math.floor((x+(flipX?-r:l)*scale)*k+dx)-2)
  const right=Math.min(w,Math.ceil((x+(flipX?-l:r)*scale)*k+dx)+2)
  const top=Math.max(0,Math.floor((y+t*scale)*k+dy)-2)
  const bottom=Math.min(h,Math.ceil((y+b*scale)*k+dy)+2)
  if(left>=right||top>=bottom)return null
  return {left,right,top,bottom}
}

// Coalesce overlapping actor areas once per layout change, not per animation frame.
const boxArea=b=>(b.right-b.left)*(b.bottom-b.top)
function patchesFor(items,view){
  const boxes=[]
  for(const item of items){
    if(!item.moving)continue
    const box=region(item,view)
    if(!box)continue
    for(let i=boxes.length-1;i>=0;i--){
      const other=boxes[i]
      if(!intersect(box,other))continue
      const joined={left:Math.min(box.left,other.left),top:Math.min(box.top,other.top),
        right:Math.max(box.right,other.right),bottom:Math.max(box.bottom,other.bottom)}
      // A narrow overlap must not turn two distant limbs into one screen-sized patch.
      if(boxArea(joined)>boxArea(box)+boxArea(other))continue
      boxes.splice(i,1)
      Object.assign(box,joined)
      i=boxes.length
    }
    boxes.push(box)
  }
  return boxes
}

export class Stage {
  constructor(canvas,{maxCachePixels=400000}={}) {
    this.canvas=canvas
    this.ctx=canvas.getContext('2d')
    this.maxCachePixels=maxCachePixels
    this.patches=[]
    this.grain=null
  }
  release(){
    for(const patch of this.patches){
      patch.tile.width=0
      patch.tile.height=0
    }
    this.patches=[]
    this.dragged=null
  }
  destroy(){
    this.release()
    this.grain=null
    this.items=[]
    this.base=[]
    this.overlay=[]
    this.clip=null
    this.scene=null
  }
  setScene({scene,items},{zoom=1,focusX=818,focusY=935,bones=false}={}){
    this.release()
    this.items=items
    this.scene=scene
    this.bones=bones
    const {width:w,height:h}=this.canvas
    const [sw,sh]=scene.size
    const fit=Math.min(w/sw,h/sh)
    const k=fit*zoom
    const dx=(w-sw*fit)/2-focusX*(k-fit)
    const dy=(h-sh*fit)/2-focusY*(k-fit)
    this.view={w,h,k,dx,dy}
    const paper=scene.style?.paper??0
    this.strength=paper && Math.min(1,paper+(zoom-1)*.13)
    this.grain=paper?(this.grain||makeGrain(this.ctx)):null
    this.hasField=items.some(item=>item.obj.type==='meadow')
    const boxes=patchesFor(items,this.view)
    this.area=boxes.reduce((a,b)=>a+boxArea(b),0)
    this.animated=boxes.length>0
    // Static layers with no animated object underneath can stay in the background.
    this.base=[]
    this.overlay=[]
    const active=[]
    for(const item of items){
      const box=region(item,this.view)
      if(!box)continue
      if(item.moving||active.some(other=>intersect(box,other))){
        this.overlay.push(item)
        active.push(box)
      }else this.base.push(item)
    }
    // Crowded or very large custom scenes fall back to direct painting.
    this.cached=this.animated && this.area<=Math.min(this.maxCachePixels,w*h*.74)
    this.clip=new Path2D()
    if(this.cached){
      for(const {left:x,top:y,right,bottom} of boxes){
        const width=right-x,height=bottom-y
        this.clip.rect(x,y,width,height)
        this.patches.push({x,y,tile:surface(width,height)})
      }
    }
    this.dirty=true
    return this
  }
  get stats(){
    const pixels=this.canvas.width*this.canvas.height
    const cache=this.patches.reduce((n,p)=>n+p.tile.width*p.tile.height,0)
    const grain=this.grain?96*96:0
    return {pixels,cache,grain,bytes:4*(pixels+cache+grain),patches:this.patches.length,
      fraction:this.animated?(this.cached?cache/pixels:1):0}
  }
  texture(){
    if(!this.grain)return
    const c=this.ctx
    const {w,h}=this.view
    c.save()
    c.globalAlpha=this.strength
    c.globalCompositeOperation='source-atop'
    c.fillStyle=this.grain.pattern
    c.fillRect(0,0,w,h)
    if(this.hasField){
      c.scale(w,h)
      const shade=c.createRadialGradient(.55,.47,.34,.55,.47,.75)
      shade.addColorStop(0,'#532f1600')
      shade.addColorStop(1,'#24100937')
      c.fillStyle=shade
      c.fillRect(0,0,1,1)
    }
    c.restore()
  }
  draw(time=0){
    const c=this.ctx
    const {w,h,k,dx,dy}=this.view
    if(!this.dirty && !this.animated)return
    c.save()
    c.resetTransform()
    if(this.dirty || !this.cached){
      c.clearRect(0,0,w,h)
      c.setTransform(k,0,0,k,dx,dy)
      for(const item of this.base)drawItem(c,item,time,this.bones)
      c.resetTransform()
      for(const {tile,x,y} of this.patches){
        tile.getContext('2d').drawImage(this.canvas,x,y,tile.width,tile.height,0,0,tile.width,tile.height)
      }
      c.setTransform(k,0,0,k,dx,dy)
      for(const item of this.overlay)drawItem(c,item,time,this.bones)
      this.dirty=false
    }else{
      c.clip(this.clip)
      for(const {tile,x,y} of this.patches){
        c.clearRect(x,y,tile.width,tile.height)
        c.drawImage(tile,x,y)
      }
      c.setTransform(k,0,0,k,dx,dy)
      for(const item of this.overlay)drawItem(c,item,time,this.bones)
    }
    c.resetTransform()
    this.texture()
    c.restore()
  }
}
