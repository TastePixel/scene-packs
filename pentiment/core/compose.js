export function prepareItems(scene,catalog) {
  const items=[]
  for(const obj of scene.objects){
    if(obj.visible===false)continue
    const def=catalog[obj.type]
    const opts={...obj,colors:{...scene.style?.colors?.[obj.type],...obj.colors}}
    const moving=def.actions.length>0 && obj.action!=='still' && obj.speed!==0
    items.push({obj,def,opts,moving})
  }
  return items
}

export function drawItem(ctx,item,time,bones=false) {
  const {def,opts}=item
  opts.time=opts.action==='still' ? .65 : (opts.offset??0)+time*(opts.speed??1)
  opts.bones=bones
  def.draw(ctx,opts)
}

// A host can draw directly, or pass this prepared composition to Stage.
export function createPainter(scene,catalog) {
  const items=prepareItems(scene,catalog)
  function paint(ctx,time=0,bones=false) {
    ctx.save()
    for(const item of items)drawItem(ctx,item,time,bones)
    ctx.restore()
  }
  return Object.assign(paint,{scene,items})
}
