// Optional integration tests. Run from this folder's parent with @playwright/test and Chrome available.
const {chromium}=require('@playwright/test')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'..')
const sceneKeys=['ship','manuscript','village','scriptorium','workshop','glossary']
const sceneFile=i=>i===0?'PLAY.html':sceneKeys[i].toUpperCase()+'.html'
const json=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'))
const titles=json('chapters.json')
const strings=json('viewer/strings.json')
const viewports=[[1440,900],[1024,768],[840,390],[768,1024],[620,790],[600,820],[390,844],[375,667],[320,568],[568,320]]

async function checkLayout(page,selectors,sizes=viewports){
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    const issues=await page.evaluate(async selectors=>{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      const bad=[]
      for(const selector of selectors){
        const element=document.querySelector(selector)
        const {x,y,right,bottom,width,height}=element.getBoundingClientRect()
        if(width<=0||height<=0||x < -1||y < -1||right>innerWidth+1||bottom>innerHeight+1)
          bad.push({selector,x,y,width,height})
      }
      return bad
    },selectors)
    assert.deepEqual(issues,[],page.url()+' '+width+' × '+height)
  }
  await page.setViewportSize({width:1440,height:900})
}

async function checkPlayer(page){
  const canvas=page.locator('canvas')
  const click=id=>page.locator('#'+id).click()
  const checksum=()=>canvas.evaluate(c=>{
    const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
    let hash=0
    for(let j=0;j<pixels.length;j+=4)hash=Math.imul(hash,31)+pixels[j]+(pixels[j+1]<<8)+(pixels[j+2]<<16)|0
    return hash
  })
  const navigate=async(i,action)=>{
    await Promise.all([page.waitForURL(url=>url.pathname.endsWith('/'+sceneFile(i))),action()])
    await page.locator('#chapter').waitFor()
    assert.equal(await page.inputValue('#chapter'),String(i))
  }
  async function checkLocale(i,lang){
    const values=await page.evaluate(()=>({
      lang:document.documentElement.lang,
      title:document.title,
      options:[...document.querySelector('#chapter').options].map(o=>o.text),
      buttons:['wide','near','editScene'].map(id=>document.getElementById(id).textContent),
      edit:document.querySelector('#editScene').getAttribute('href'),
      quality:[...document.querySelector('#quality').options].map(o=>o.text),
      navigation:['prev','next'].map(id=>document.getElementById(id).getAttribute('aria-label'))
    }))
    assert.equal(await page.locator('#composeScene').getAttribute('href'),'COMPOSE.html#'+sceneKeys[i])
    assert.equal(values.lang,lang)
    assert.equal(values.title,titles[lang][i][0])
    assert.equal(values.options.length,sceneKeys.length)
    for(const [n,name] of values.options.entries())assert.ok(name.endsWith(titles[lang][n][0]),name)
    assert.deepEqual(values.buttons,[2,3,15].map(n=>strings[lang][n]))
    assert.deepEqual(values.navigation,strings[lang].slice(12,14))
    assert.deepEqual(values.quality,strings[lang].slice(4,7))
    assert.equal(values.edit,'EDITOR.html?lang='+lang+'#'+sceneKeys[i])
  }
  const controls=['canvas','footer','#chapter','#wide','#near','#play','#locale','#quality','summary']
  await page.goto(pathToFileURL(path.join(root,'PLAY.html')).href)
  const locales=['zh','en','ja','ko','fr','de','es','pt']
  assert.deepEqual((await page.locator('#locale option').evaluateAll(items=>items.map(o=>o.value))).sort(),[...locales].sort())
  await checkLocale(0,'zh')
  for(const [i,key] of sceneKeys.entries()){
    assert.equal(await page.inputValue('#chapter'),String(i))
    assert.equal(await page.locator('#play').getAttribute('data-on'),'false')
    const first=await checksum()
    assert.notEqual(first,0,key+' blank canvas')
    await click('near')
    assert.equal(await page.locator('#near').getAttribute('aria-pressed'),'true')
    assert.notEqual(await checksum(),first,key+' close-up')
    await click('wide')
    assert.equal(await checksum(),first,key+' wide reset')
    for(const lang of locales){
      await page.selectOption('#locale',lang)
      await checkLocale(i,lang)
    }
    await page.selectOption('#quality','low')
    assert.equal(await canvas.evaluate(c=>c.width),768)
    await checkLayout(page,controls,[[640,268],[390,844],[320,568]])
    const next=(i+1)%sceneKeys.length
    await navigate(next,()=>click('next'))
    assert.equal(await page.inputValue('#quality'),'low')
    await checkLocale(next,'pt')
  }
  await navigate(5,()=>click('prev'))
  await navigate(0,()=>page.keyboard.press('ArrowRight'))
  await navigate(5,()=>page.keyboard.press('ArrowLeft'))
  await navigate(2,()=>page.selectOption('#chapter','2'))
  await page.selectOption('#locale','zh')
  await page.selectOption('#quality','auto')
  async function checkBudget(maxMiB){
    const stats=await page.locator('#stats').textContent()
    const [pixels,cache]=Array.from(stats.matchAll(/([\d,]+) px/g),m=>Number(m[1].replaceAll(',','')))
    assert.equal(pixels,await canvas.evaluate(c=>c.width*c.height))
    assert.ok(cache>0&&cache<pixels)
    const mib=(pixels+cache)*4/1048576
    assert.ok(stats.endsWith(mib.toFixed(2)+' MiB'),stats)
    assert.ok(mib<=maxMiB,stats)
  }
  const first=await checksum()
  await page.click('summary')
  assert.ok(await page.isVisible('#stats'))
  await checkBudget(2.4)
  await click('near')
  await checkBudget(3.2)
  await click('wide')
  await page.selectOption('#quality','low')
  await checkBudget(1.6)
  await page.selectOption('#quality','hd')
  await checkBudget(9.4)
  assert.deepEqual(await canvas.evaluate(c=>[c.width,c.height]),[1920,1080])
  await page.selectOption('#quality','auto')
  assert.equal(await checksum(),first)
  await click('play')
  await page.waitForTimeout(550)
  await click('play')
  const paused=await checksum()
  assert.notEqual(paused,first)
  await page.waitForTimeout(150)
  assert.equal(await checksum(),paused)
  await click('play')
  await navigate(3,()=>click('next'))
  assert.equal(await page.locator('#play').getAttribute('data-on'),'true')
  await canvas.click()
  assert.equal(await page.locator('#play').getAttribute('data-on'),'false')
  await checkLayout(page,controls,[...viewports,[800,600],[640,268]])
  console.log('Offline player: six chapters, eight languages, close-ups, controls and viewport checks passed')
}

async function run(){
  const browser=await chromium.launch({channel:'chrome',args:['--disable-accelerated-2d-canvas']})
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',acceptDownloads:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(12000)
  try{
    // Serve only local module fixtures via route interception.
    const requests=[]
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.protocol==='file:')return route.continue()
      if(url.origin!=='http://test.invalid')throw Error('Unexpected URL '+url.href)
      if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Integration</title>'})
      requests.push(url.pathname)
      const file=path.resolve(root,'.'+url.pathname)
      if(!file.startsWith(root+path.sep) || !/\.(json|m?js)$/.test(file))return route.abort()
      return route.fulfill({path:file})
    })
    await page.goto('http://test.invalid/')
    await page.evaluate(async()=>{
      const {loadScene}=await import('/core/load.js')
      const dog=await (await fetch('/scenes/dog.json')).json()
      const c=document.createElement('canvas')
      c.width=480
      c.height=320
      const ctx=c.getContext('2d',{willReadFrequently:true})
      const paint=await loadScene(dog)
      paint(ctx,.65)
      const raw=()=>ctx.getImageData(0,0,480,320).data
      const expected=raw()
      if(!expected.some(n=>n))throw Error('No dog')
      const {paint:packed}=await import('/game/dog.mjs')
      ctx.clearRect(0,0,480,320)
      packed(ctx,.65)
      if(!raw().every((n,i)=>expected[i]===n))throw Error('Packed drawing mismatch')
      const dogs=Array.from({length:10},(_,i)=>({...dog.objects[0],id:'dog'+i,x:24+i*46,scale:.14}))
      const many=await loadScene({...dog,objects:[...dogs,{id:'room',type:'house',x:0,y:0,visible:false}]})
      ctx.clearRect(0,0,480,320)
      many(ctx,1.2)
      for(let i=0;i<10;i++){
        if(!ctx.getImageData(46*i,230,46,58).data.some(n=>n))throw Error('Missing instance '+i)
      }
    })
    assert.deepEqual(requests.filter(n=>n.startsWith('/assets/')),['/assets/hound.js'])
    assert.ok(!requests.some(n=>/catalog|stage|viewer|renderer/.test(n)))
    console.log('One dog, then ten, drawing modules fetched once:',requests)
    await page.evaluate(async()=>{
      const {loadScene}=await import('/core/load.js')
      for(const name of ['village','orchard','village']){
        const config=await (await fetch('/scenes/'+name+'.json')).json()
        await loadScene(config)
      }
    })
    const files=requests.filter(n=>n.startsWith('/assets/'))
    assert.equal(new Set(files).size,files.length)
    assert.ok(files.includes('/assets/house.js')&&files.includes('/assets/tree.js'))
    console.log('Across three compositions:',files)
    const results=await page.evaluate(async()=>{
      const {VillageRenderer}=await import('/core/renderer.js')
      const {catalog}=await import('/catalog.js')
      const {orchard}=await import('/scenes/remix.js')
      const village=await (await fetch('/scenes/village.json')).json()
      const c=document.createElement('canvas')
      c.width=640;c.height=360
      const ctx=c.getContext('2d',{willReadFrequently:true})
      const canvasCount=window.OffscreenCanvas
      window.OffscreenCanvas=class {constructor(){throw Error('unexpected offscreen buffer')}}
      const create=document.createElement
      document.createElement=()=>{throw Error('unexpected DOM creation')}
      for(const def of Object.values(catalog)){
        ctx.clearRect(0,0,c.width,c.height)
        ctx.save()
        ctx.setTransform(.4,0,0,.4,0,0)
        const [l,t,r,b]=def.bounds
        def.draw(ctx,{x:800-(r+l)/2,y:450-(t+b)/2,time:1})
        if(ctx.getTransform().a.toFixed(1)!=='0.4')throw Error('transform leak '+def.label)
        ctx.restore()
        if(!ctx.getImageData(0,0,c.width,c.height).data.some((n,i)=>i%4===3&&n))throw Error('blank '+def.label)
      }
      document.createElement=create
      window.OffscreenCanvas=canvasCount
      const view=new VillageRenderer(c)
      const game=await import('/game/village.mjs')
      const packed=new game.Stage(c)
      const {loadScene}=await import('/core/load.js')
      const dynamic=await loadScene(village)
      for(const zoom of [1,2.2]){
        const snapshot=(player,data)=>{
          player.setScene(data,{zoom})
          const snapshots=[]
          for(const t of [.65,2.67,5.6,8.3,10.87]){
            player.draw(t)
            snapshots.push(ctx.getImageData(0,0,c.width,c.height).data)
          }
          player.destroy()
          return snapshots
        }
        const ref=snapshot(view,village)
        for(const paint of [game.paint,dynamic]){
          snapshot(packed,paint).forEach((pixels,k)=>{
            for(let i=0;i<pixels.length;i++){
              if(pixels[i]!==ref[k][i])throw Error('Packed vs full mismatch, zoom '+zoom+', frame '+k)
            }
          })
        }
      }
      console.log('Packed and lazy pixels match')
      const metrics=[]
      for(const [w,zoom,limit] of [[1152,1,400000],[992,2.2,400000],[1920,1,1600000],[1920,2.2,1600000]]){
        c.width=w;c.height=w*9/16
        view.maxCachePixels=limit
        view.setScene(village,{zoom})
        metrics.push({w,zoom,...view.stats})
      }
      const comparisons=[]
      c.width=768;c.height=432
      view.maxCachePixels=400000
      for(const [scene,zoom] of [[village,1],[village,2.2],[orchard(),1]]){
        const read=()=>ctx.getImageData(0,0,c.width,c.height).data
        view.setScene(scene,{zoom,bones:true})
        view.draw(0)
        for(const t of [.15,1.25,2.67,4.33,5.4,6.5,8.1,10.87])view.draw(t)
        const incremental=read()
        view.setScene(scene,{zoom,bones:true})
        view.draw(10.87)
        const full=read()
        let above=0,max=0
        for(let i=0;i<full.length;i++){
          const delta=Math.abs(full[i]-incremental[i])
          if(delta>8)above++
          max=Math.max(max,delta)
        }
        comparisons.push({name:scene.name,zoom,max,above})
      }
      view.destroy()
      return {metrics,comparisons}
    })
    console.log(JSON.stringify(results,null,2))
    for(const row of results.comparisons)assert.ok(row.above<100,'Unexpected redraw difference')
    for(const row of results.metrics){
      assert.ok(row.cache>0&&row.cache<row.pixels)
      if(row.w<1920)assert.ok(row.bytes<=4194304)
    }
    await page.context().setOffline(true)
    await page.goto(pathToFileURL(path.join(root,'COMPOSE.html')).href)
    const click=id=>page.locator('#'+id).click()
    await click('near')
    await click('rig')
    await page.getByText('起身',{exact:true}).click()
    assert.equal(await page.inputValue('#scrub'),'5.6')
    await click('reset')
    const canvas=page.locator('canvas')
    const bounds=await canvas.boundingBox()
    const point=(x,y)=>[bounds.x+x/1920*bounds.width,bounds.y+y/1080*bounds.height]
    await page.mouse.move(...point(1000,784))
    await page.mouse.down()
    await page.mouse.move(...point(1330,673),{steps:4})
    await page.mouse.up()
    await click('config')
    assert.equal(await page.inputValue('#selected'),'artist')
    assert.ok(Number(await page.inputValue('#x'))>1320)
    await click('remix')
    await click('config')
    await page.selectOption('#selected','dog')
    await page.selectOption('#action','sit')
    await click('copy')
    await page.fill('#x','671')
    await page.locator('#x').blur()
    await page.locator('#swatches input').nth(1).fill('#553399')
    const promise=page.waitForEvent('download')
    await click('save')
    const file=await promise
    const data=JSON.parse(fs.readFileSync(await file.path()))
    const copy=data.objects.at(-1)
    assert.equal(copy.action,'sit')
    assert.equal(copy.x,671)
    assert.equal(copy.colors.fur,'#553399')
    assert.equal(data.objects.filter(o=>o.type==='hound').length,3)
    await click('reset')
    await click('config')
    const upload=async data=>page.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
    await upload({version:1})
    await page.waitForSelector('#warning')
    assert.equal(await page.locator('h1').textContent(),'村口握爪')
    await upload(data)
    await page.getByText('果园相遇',{exact:true}).waitFor()
    await click('config')
    await page.selectOption('#selected',copy.id)
    assert.equal(await page.locator('#swatches input').nth(1).inputValue(),'#553399')
    await click('background')
    assert.equal(await page.isDisabled('#play'),true)
    await click('reset')
    await click('play')
    await page.waitForFunction(()=>Number(document.querySelector('#scrub').value)>.23)
    await click('play')
    await checkLayout(page,['canvas','header','footer','.tools','.marks','#config','#scene'])
    for(const key of sceneKeys){
      await page.selectOption('#scene',key)
      assert.equal(new URL(page.url()).hash,'#'+key)
      assert.equal(await page.locator('h1').textContent(),json('scenes/'+key+'.json').name)
      await click('near')
      await click('wide')
      await click('config')
      await page.selectOption('#assetType','tower')
      await click('add')
      assert.equal(await page.inputValue('#selected'),'tower_1')
      await click('lower')
      assert.equal(await page.isEnabled('#raise'),true)
      await click('raise')
      assert.equal(await page.isDisabled('#raise'),true)
      await click('remove')
      await click('background')
      assert.equal(await page.isDisabled('#play'),true)
      await click('showAll')
      assert.equal(await page.isEnabled('#play'),true)
      await click('reset')
    }
    await page.selectOption('#scene','ship')
    await page.reload()
    assert.equal(await page.inputValue('#scene'),'ship')
    await page.mouse.move(...point(1160,133))
    await page.mouse.down()
    await page.mouse.move(...point(1250,133),{steps:4})
    await page.mouse.up()
    await click('config')
    assert.equal(await page.inputValue('#selected'),'scarletSail')
    assert.ok(Math.abs(Number(await page.inputValue('#x'))-1140)<=1)
    await page.selectOption('#assetType','grass')
    await click('add')
    await page.locator('#swatches input').first().fill('#3300ff')
    await page.selectOption('#scene','village')
    await page.selectOption('#scene','ship')
    await click('config')
    const exporting=page.waitForEvent('download')
    await click('save')
    const shipData=JSON.parse(fs.readFileSync(await (await exporting).path()))
    assert.equal(shipData.objects.at(-1).colors.blade,'#3300ffa6')
    await click('play')
    await page.selectOption('#scene','workshop')
    await page.waitForFunction(()=>Number(document.querySelector('#scrub').value)>1)
    await click('play')
    const stopped=await page.inputValue('#scrub')
    await page.waitForTimeout(150)
    assert.equal(await page.inputValue('#scrub'),stopped)
    console.log('Offline composer: all scenes, static drag and draft persistence passed')
    await checkPlayer(page)
    assert.deepEqual(errors,[])
    console.log('Browser checks passed')
  } finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
