import { library, houseParts } from './library.js'
import { checkScene } from './validation.js'
import { createPainter } from './compose.js'

// Only trusted module paths from the generated library can be loaded.
export async function loadScene(data) {
  const scene=checkScene(structuredClone(data),library,houseParts)
  const types=new Set(scene.objects.filter(obj=>obj.visible!==false).map(obj=>obj.type))
  const entries=await Promise.all([...types].map(async type=>{
    const def=library[type]
    const mod=await def.load()
    return [type,{...def,draw:mod[def.exportName]}]
  }))
  return createPainter(scene,Object.fromEntries(entries))
}
