import { Stage, region, surface } from './stage.js'
import { compileScene, drawItem } from './scene.js'

// Editing surfaces exist only during a drag. The player uses Stage directly.
export class VillageRenderer extends Stage {
  setScene(scene,options){
    return super.setScene(compileScene(scene),options)
  }
  release(){
    super.release()
    this.dragLayers=null
  }
  destroy(){
    super.destroy()
    this.probe=null
  }
  // Freeze layers around the chosen object, keeping their original z-order.
  // A moving background must stay behind the other props and figures.
  beginDrag(item,time){
    this.release()
    const {w,h,k,dx,dy}=this.view
    const index=this.items.indexOf(item)
    const layer=(start,end)=>{
      if(start===end)return null
      const tile=surface(w,h)
      const c=tile.getContext('2d')
      c.setTransform(k,0,0,k,dx,dy)
      for(let i=start;i<end;i++){
        const other=this.items[i]
        if(region(other,this.view))drawItem(c,other,time,this.bones)
      }
      this.patches.push({tile,x:0,y:0})
      return tile
    }
    const below=layer(0,index)
    const above=layer(index+1,this.items.length)
    this.dragLayers={item,below,above,previous:region(item,this.view)}
  }
  dragActor(obj,time){
    const item=this.items.find(o=>o.obj===obj)
    if(!item)return
    if(this.dragLayers?.item!==item)this.beginDrag(item,time)
    const {above,below,previous}=this.dragLayers
    item.opts.x=obj.x
    item.opts.y=obj.y
    const next=region(item,this.view)
    if(!previous&&!next)return
    const {w,h,k,dx,dy}=this.view
    const c=this.ctx
    c.save()
    c.resetTransform()
    c.beginPath()
    for(const box of [previous,next]){
      if(box)c.rect(box.left,box.top,box.right-box.left,box.bottom-box.top)
    }
    c.clip()
    c.clearRect(0,0,w,h)
    if(below)c.drawImage(below,0,0)
    if(next){
      c.setTransform(k,0,0,k,dx,dy)
      drawItem(c,item,time,this.bones)
      c.resetTransform()
    }
    if(above)c.drawImage(above,0,0)
    this.texture()
    c.restore()
    this.dragLayers.previous=next
  }
  point(px,py){
    const {k,dx,dy}=this.view
    return {x:(px-dx)/k,y:(py-dy)/k}
  }
  // Hit-test only on pointer-down, from the topmost visible layer. Share a tiny
  // alpha probe across candidates so transparent margins can be clicked through.
  pick(px,py,time){
    const hit=this.point(px,py)
    for(let i=this.items.length-1;i>=0;i--){
      const item=this.items[i]
      const box=region(item,this.view)
      if(!box||px<box.left||px>=box.right||py<box.top||py>=box.bottom)continue
      this.probe??=surface(5,5).getContext('2d',{willReadFrequently:true})
      const probe=this.probe
      probe.clearRect(0,0,5,5)
      probe.save()
      probe.translate(2.5-hit.x,2.5-hit.y)
      drawItem(probe,item,time)
      probe.restore()
      if(probe.getImageData(0,0,5,5).data.some((a,j)=>j%4===3&&a>64))return item.obj
    }
    return null
  }
}
