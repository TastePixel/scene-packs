import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validateScene, prepareScene, compileScene } from '../core/scene.js'
import { catalog } from '../catalog.js'
import { orchard } from '../scenes/remix.js'
import { gesture } from '../core/motion.js'

const village=JSON.parse(readFileSync(new URL('../scenes/village.json',import.meta.url)))
test('Modules and scene preparation work without a DOM or an owned canvas',async ()=>{
  for(const entry of Object.values(catalog)){
    const mod=await import('../'+entry.file)
    assert.equal(mod[entry.exportName],entry.draw)
  }
  assert.equal(typeof compileScene(village),'function')
  assert.equal(prepareScene(village).length,13)
})
test('Reproducible JSON, separate options and shared geometry for two dogs',()=>{
  const config=orchard(1518)
  assert.deepEqual(orchard(1518),config)
  assert.notDeepEqual(orchard(1519),config)
  const dogs=prepareScene(JSON.parse(JSON.stringify(config))).filter(it=>it.obj.type==='hound')
  assert.equal(dogs.length,2)
  assert.equal(dogs[0].def.draw,dogs[1].def.draw)
  assert.notEqual(dogs[0].opts.colors.fur,dogs[1].opts.colors.fur)
  assert.notEqual(dogs[0].opts.action,dogs[1].opts.action)
  assert.equal(dogs[1].opts.colors.fur,config.style.colors.hound.fur)
})
test('Hidden objects are skipped and 11 s closes the pose loop',()=>{
  assert.equal(prepareScene({...village,objects:village.objects.map(o=>({...o,visible:false}))}).length,0)
  assert.deepEqual(gesture(0),gesture(11))
})
test('Invalid inputs are rejected before rendering',()=>{
  const obj={id:'dog',type:'hound',x:200,y:400}
  for(const changes of [{type:'toString'},{type:'__proto__'},{action:'eval'},{colors:{fur:'url(image)'}},{scale:0},{scale:99},{x:NaN},{seed:Infinity},{flipX:1},{y:null},{parts:[]},{onload:'test'}]){
    assert.throws(()=>validateScene({...village,objects:[{...obj,...changes}]}))
  }
  assert.throws(()=>validateScene({...village,objects:[obj,obj]}))
  assert.throws(()=>validateScene({...village,style:{paper:11}}))
})
test('Dialogue fields belong to scrolls and survive scene preparation',()=>{
  const sample={id:'line',type:'claraScroll',x:20,y:35,speaker:'Clara',lines:['Choose','your','words.']}
  const read=changes=>prepareScene({...village,objects:[{...sample,...changes}]})[0].opts
  assert.deepEqual(read({}).lines,sample.lines)
  for(const changes of [{type:'nunScroll'},{type:'hound'},{lines:[' ']},{speaker:3},{lines:['a'.repeat(73)]}])assert.throws(()=>read(changes))
})
