import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadScene } from '../core/load.js'
import { catalog, houseParts } from '../catalog.js'
import { library, houseParts as lazyParts } from '../core/library.js'
import { packScene } from '../pack.js'

const json=name=>JSON.parse(readFileSync(new URL('../scenes/'+name+'.json',import.meta.url)))
const dog=json('dog')
const village=json('village')

test('The lazy registry matches the editor catalog',async()=>{
  assert.deepEqual(Object.keys(library),Object.keys(catalog))
  assert.deepEqual(lazyParts,houseParts)
  for(const [key,{load,exportName,bounds,colors,actions}] of Object.entries(library)){
    const entry=catalog[key]
    assert.deepEqual({bounds,colors,actions},{bounds:entry.bounds,colors:entry.colors,actions:entry.actions})
    assert.equal((await load())[exportName],entry.draw)
  }
})
test('Runtime JSON validates hidden entries too, then loads visible modules',async()=>{
  const input=structuredClone(dog)
  input.objects.push({...village.objects[1],visible:false})
  const promise=loadScene(input)
  input.objects[0].type='constructor'
  const paint=await promise
  assert.equal(paint.items.length,1)
  assert.equal(paint.items[0].def.draw,catalog.hound.draw)
  await assert.rejects(loadScene(input),TypeError)
  await assert.rejects(loadScene({...dog,objects:[{...input.objects[1],type:'../fake'}]}),TypeError)
  assert.throws(()=>packScene(input),TypeError)
})
test('Packed modules draw from a single copy of each selected source',async()=>{
  const data={...dog,objects:Array.from({length:10},(_,i)=>({...dog.objects[0],id:'dog'+i,x:20+i*45,offset:i}))}
  data.objects.push({...village.objects[1],visible:false})
  const source=packScene(data)
  assert.equal(source.split('// assets/hound.js').length,2)
  assert.doesNotMatch(source,/drawHouse|drawPainter|drawBoy|class Stage|OffscreenCanvas|\bimport\b/)
  assert.match(packScene(village,true),/class Stage/)
  assert.doesNotMatch(packScene(village,true),/drawTree|dragActor|validateScene|function orchard/)
  const {paint}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
  assert.equal(paint.items.length,10)
  assert.equal(new Set(paint.items.map(item=>item.def.draw)).size,1)
  assert.equal(paint.items[9].opts.offset,9)
  assert.equal(new Set(paint.items.map(item=>item.opts)).size,10)
})
test('Player and packed modules stay in sync, scene names cannot inject markup',()=>{
  assert.doesNotMatch(packScene({...dog,name:'</script><script>alert(1)'}),/<\/script>/)
  for(const name of ['dog','village']){
    const file=new URL('../game/'+name+'.mjs',import.meta.url)
    assert.equal(readFileSync(file,'utf8'),packScene(json(name),name==='village'))
  }
})
