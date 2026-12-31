import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname, relative, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { catalog } from './catalog.js'
import { validateScene } from './core/scene.js'

const root=dirname(fileURLToPath(import.meta.url))

// Flatten this kit's single-line named imports. Source files use unique top-level names.
export function bundle(files){
  const seen=new Set()
  const scripts=[]
  function include(file){
    if(seen.has(file))return
    seen.add(file)
    const body=readFileSync(resolve(root,file),'utf8')
      .replace(/^import \{[^}]+\} from '([^']+)';?$/gm,(_,ref)=>{
        include(relative(root,resolve(root,dirname(file),ref)).split(sep).join('/'))
        return ''
      })
      .replace(/^export \{[^}]+\};?$/gm,'')
      .replace(/^export (?=function |const |class )/gm,'')
    if(/^(import |export )/m.test(body))throw Error('Unsupported syntax in '+file)
    scripts.push('// '+file+'\n'+body.trim())
  }
  for(const file of files)include(file)
  return scripts.join('\n;\n')
}

// Only registered modules referenced by visible instances become part of the output.
export function sceneSource(data,withStage=false){
  const scene=validateScene(data)
  const objects=scene.objects.filter(obj=>obj.visible!==false)
  const types=new Set(objects.map(obj=>obj.type))
  const files=['core/compose.js']
  const entries=[]
  for(const type of types){
    const {file,exportName,bounds,actions}=catalog[type]
    files.push(file)
    entries.push(JSON.stringify(type)+':{draw:'+exportName+',bounds:'+JSON.stringify(bounds)+',actions:'+JSON.stringify(actions)+'}')
  }
  if(withStage)files.push('core/stage.js')
  const style={...scene.style}
  if(style.colors)style.colors=Object.fromEntries(Object.entries(style.colors).filter(([type])=>types.has(type)))
  const json=JSON.stringify({...scene,objects,style:scene.style && style}).replaceAll('<','\\u003c')
  return bundle(files)+'\n;\nconst scene='+json+'\nconst paint=createPainter(scene,{\n  '+entries.join(',\n  ')+'\n})\n'
}

export function packScene(data,withStage=false){
  return sceneSource(data,withStage)+(withStage?'export { paint, scene, Stage }\n':'export { paint, scene }\n')
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2)
  const [input,output]=args
  if(!input?.endsWith('.json') || !/\.m?js$/.test(output) || args.length>3 ||
     (args.length===3 && args[2]!=='--stage')){
    throw Error('Usage: node pack.js scene.json game.mjs [--stage]')
  }
  const code=packScene(JSON.parse(readFileSync(input,'utf8')),args[2]==='--stage')
  writeFileSync(output,code)
  console.log(output,Buffer.byteLength(code),'bytes')
}
