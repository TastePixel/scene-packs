// Run after build.js with Chrome and @playwright/test. Optional argument: PNG output folder.
const {chromium}=require('@playwright/test')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const root=path.resolve(__dirname,'..')
const focus={ship:[1030,576],manuscript:[480,431],village:[818,935],
  scriptorium:[908,740],workshop:[1001,750],glossary:[994,444]}
const output=process.argv[2]
const read=file=>fs.readFileSync(path.join(root,file),'utf8')

// Expected dependency closure from the source catalog, independent of core/library.js.
function assetFiles(scene,catalog){
  const names=new Set()
  function include(file){
    if(names.has(file)||!file.startsWith('assets/'))return
    names.add(file)
    for(const [,ref] of read(file).matchAll(/^import .* from ['"]([^'"]+)['"]/gm)){
      include(path.posix.join(path.posix.dirname(file),ref))
    }
  }
  for(const obj of scene.objects)if(obj.visible!==false)include(catalog[obj.type].file)
  return Array.from(names,file=>'/'+file).sort()
}

async function render({key,view,takeImage}){
  const {Stage}=await import('/core/stage.js')
  const game=await import('/game/'+key+'.mjs')
  const w=960,h=540
  const canvas=()=>{
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    c.getContext('2d',{willReadFrequently:true})
    return c
  }
  const auto=new Stage(canvas())
  const packed=new game.Stage(canvas())
  const full=new Stage(canvas(),{maxCachePixels:0})
  const direct=canvas().getContext('2d')
  const read=ctx=>ctx.getImageData(0,0,w,h).data
  const raw=(paint,time)=>{
    direct.clearRect(0,0,w,h)
    direct.save()
    const {k,dx,dy}=full.view
    direct.setTransform(k,0,0,k,dx,dy)
    paint(direct,time)
    direct.restore()
    return read(direct)
  }
  const frame=(stage,time)=>{
    stage.draw(time)
    return read(stage.ctx)
  }
  const failures=[]
  let maxDelta=0,maxAbove=0
  function compare(name,time,a,b,exact=false){
    let above=0,max=0,x0=w,y0=h,x1=-1,y1=-1
    for(let i=0;i<a.length;i+=4){
      const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),
        Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]))
      if(d>max)max=d
      if(d<=(exact?0:16))continue
      above++
      const x=i/4%w,y=Math.floor(i/4/w)
      x0=Math.min(x0,x);x1=Math.max(x1,x)
      y0=Math.min(y0,y);y1=Math.max(y1,y)
    }
    maxDelta=Math.max(maxDelta,max)
    if(!exact)maxAbove=Math.max(maxAbove,above)
    // Skia can round antialiased edges differently when drawing into a clipped region.
    if(exact?max>0:above>w*h*.0001||max>40)failures.push({name,time,max,above,box:[x0,y0,x1,y1]})
  }
  const lazy=window.lazy
  const times=[0,.65,2.8,5.6,8.1,10.9,11]
  auto.setScene(lazy,view)
  packed.setScene(game.paint,view)
  full.setScene(lazy,view)
  const stats=auto.stats
  const tiles=stage=>stage.patches.map(p=>p.tile)
  const old=tiles(auto)
  const pattern=auto.grain
  auto.setScene(lazy,view)
  if(old.some(tile=>tile.width||tile.height)||auto.grain!==pattern)failures.push('Tile release or paper reuse failed')
  const buffers=[...tiles(auto),...tiles(packed)]
  const bufferPixels=buffers.reduce((area,tile)=>area+tile.width*tile.height,0)
  if(bufferPixels!==2*stats.cache)failures.push('Pixel accounting mismatch')
  const packedStats=packed.stats
  let start,image,animated=false
  for(const t of times){
    const expected=frame(full,t)
    const pixels=frame(auto,t)
    compare('patch vs full',t,pixels,expected)
    compare('bundle vs lazy',t,frame(packed,t),pixels,true)
    if(t===0)start=pixels
    if(t===.65&&takeImage)image=auto.canvas.toDataURL().split(',')[1]
    if(t===5.6)animated=pixels.some((v,i)=>Math.abs(v-start[i])>8)
    if(t===11){
      compare('loop',t,pixels,start)
      compare('full loop',t,expected,start)
    }
  }
  if(!animated||!start.some((v,i)=>i%4===3&&v))failures.push('Static or empty frame')
  if([...tiles(auto),...tiles(packed)].some((tile,i)=>buffers[i]!==tile))failures.push('Redraw allocated replacement tiles')
  if(full.stats.cache!==0)failures.push('Cache disabled but allocated')
  // Compare the actual JSON drawing order with Stage's base/overlay partition.
  full.setScene({...lazy,scene:{...lazy.scene,style:{...lazy.scene.style,paper:0}}},view)
  for(const t of [.65,5.6,10.9]){
    const pixels=raw(lazy,t)
    compare('raw vs stage',t,pixels,frame(full,t),true)
    compare('bundle vs raw',t,raw(game.paint,t),pixels,true)
  }
  for(const stage of [auto,packed,full]){
    const old=tiles(stage)
    stage.destroy()
    if(stage.stats.cache||stage.stats.grain||old.some(c=>c.width||c.height))failures.push('Tiles retained after destroy')
  }
  return {stats,packedStats,maxDelta,maxAbove,failures,image}
}

async function check(browser,key,catalog){
  const page=await browser.newPage({viewport:{width:960,height:540},reducedMotion:'reduce'})
  const requests=[],errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  try{
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.origin!=='http://test.invalid')return route.abort()
      if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Six scenes</title>'})
      requests.push(url.pathname)
      const file=path.resolve(root,'.'+url.pathname)
      if(!file.startsWith(root+path.sep)||!/\.(json|m?js)$/.test(file))return route.abort()
      return route.fulfill({path:file})
    })
    await page.goto('http://test.invalid/')
    const data=await page.evaluate(async key=>{
      const {loadScene}=await import('/core/load.js')
      const scene=await (await fetch('/scenes/'+key+'.json')).json()
      const hidden=scene.objects.map(obj=>({...obj,visible:false}))
      const empty=await loadScene({...scene,objects:hidden})
      if(empty.items.length)throw Error('Hidden objects loaded')
      window.load=loadScene
      return scene
    },key)
    const fetched=()=>requests.filter(n=>n.startsWith('/assets/')).sort()
    assert.deepEqual(fetched(),[],key+' hidden scene')
    await page.evaluate(async scene=>{
      window.lazy=await window.load(scene)
      const again=await window.load(scene)
      if(!again.items.every((item,i)=>item.def.draw===window.lazy.items[i].def.draw))throw Error('Drawing function not reused')
    },data)
    const expected=assetFiles(data,catalog)
    assert.deepEqual(fetched(),expected,key+' lazy imports')
    assert.ok(!requests.some(f=>/catalog|stage|viewer|renderer|game/.test(f)),key+' loaded extra modules')
    const errorsByZoom={}
    const [focusX,focusY]=focus[key]
    for(const zoom of [1,2.2]){
      const view={zoom,focusX,focusY}
      const {stats,packedStats,maxDelta,maxAbove,failures,image}=await page.evaluate(render,{key,view,takeImage:!!output})
      assert.deepEqual(stats,packedStats,key+' inconsistent pixel budgets')
      const {pixels,cache,grain,bytes,patches}=stats
      assert.equal(pixels,960*540)
      if(zoom===1)assert.ok(cache>0,key+' did not exercise patch redraw')
      assert.ok(cache>=0&&cache<=Math.min(400000,pixels*.74),key+' excessive cache')
      assert.equal(bytes,4*(pixels+cache+grain))
      if(output)fs.writeFileSync(path.join(output,key+(zoom===1?'':'-near')+'.png'),Buffer.from(image,'base64'))
      console.log(JSON.stringify({key,zoom,modules:expected.length,pixels,cache,grain,patches,rgbaMiB:+(bytes/1048576).toFixed(3),maxDelta,above16:maxAbove}))
      if(failures.length)errorsByZoom[zoom]=failures
    }
    assert.deepEqual(errors,[])
    assert.deepEqual(fetched(),expected,key+' repeated imports')
    assert.deepEqual(requests.filter(n=>n.startsWith('/game/')),['/game/'+key+'.mjs'])
    return errorsByZoom
  }finally{await page.close()}
}

async function run(){
  const {catalog}=await import('../catalog.js')
  if(output)fs.mkdirSync(output,{recursive:true})
  const browser=await chromium.launch({channel:'chrome',args:['--disable-accelerated-2d-canvas']})
  const errors={}
  try{
    for(const key of Object.keys(focus)){
      const failures=await check(browser,key,catalog)
      if(Object.keys(failures).length)errors[key]=failures
    }
    if(Object.keys(errors).length)throw Error(JSON.stringify(errors))
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
