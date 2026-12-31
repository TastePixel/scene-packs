// node tests/editor.cjs [scratch-directory] after build.js. All pages run offline.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('@playwright/test')
const root=path.resolve(__dirname,'..')
const scratch=path.resolve(process.argv[2]||path.join(root,'.tmp'))
const keys=['ship','manuscript','village','scriptorium','workshop','glossary']
const json=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const scenes=Object.fromEntries(keys.map(k=>[k,json(path.join(root,'scenes',k+'.json'))]))
const locale=json(path.join(root,'labels.json'))
const picker='#worldTabs select'
const pixels=page=>page.locator('#scene').evaluate(c=>c.toDataURL())

async function enter(page,key){
  const layers=scenes[key].objects.filter(o=>o.visible!==false)
  await page.selectOption(picker,key)
  await page.waitForFunction(({key,n})=>location.hash==='#'+key&&
    document.querySelectorAll('#objects .item').length===n,{key,n:layers.length})
  assert.deepEqual((await page.locator('#objects .item').evaluateAll(rows=>rows.map(r=>r.id))).sort(),
    layers.map(o=>'row-'+o.id).sort())
  assert.ok(await page.locator('#scene').evaluate(c=>{
    const ctx=c.getContext('2d')
    return c.width===960&&c.height===540&&ctx.getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v)
  }),key+' scene is empty or wrong size')
}

async function download(page,folder,key,ext){
  await page.click('#export')
  const wait=page.waitForEvent('download')
  await page.click('#'+ext)
  const file=await wait
  assert.equal(file.suggestedFilename(),'TastePixel-'+key+'.'+ext)
  const dest=path.join(folder,file.suggestedFilename())
  await file.saveAs(dest)
  return dest
}

async function editVillage(page,folder){
  await enter(page,'village')
  const langs=Object.keys(locale.titles)
  for(const [i,lang] of langs.entries()){
    const other=langs[(i+1)%langs.length]
    const word=locale.labels[other]?.['猎犬']??'猎犬'
    await page.fill('#query',word)
    await page.selectOption('#language',lang)
    assert.equal(await page.inputValue('#query'),word)
    assert.equal(await page.textContent('#row-dog b'),locale.labels[lang]?.['猎犬']??'猎犬')
    assert.equal(await page.locator('#objects .item').count(),1)
    assert.equal(await page.getAttribute('html','lang'),lang)
  }
  await page.selectOption('#language','zh')
  await page.fill('#query','Donner la patte')
  assert.deepEqual((await page.locator('#objects .item').evaluateAll(rows=>rows.map(r=>r.id))).sort(),
    ['row-artist','row-dog'])
  await page.fill('#query','CAO DE CACA')
  await page.click('#row-dog .pick')
  const wide=await pixels(page)
  await page.click('#solo')
  assert.ok(wide!==await pixels(page),'Solo preview did not change')
  await page.click('#compare')
  assert.ok(await page.locator('#multi canvas').count()>=2)
  await page.click('#panorama')
  assert.ok(wide===await pixels(page),'Panorama not restored')
  await page.fill('#query','no-such-asset')
  await page.click('#clearFilter')
  const original=await page.inputValue('#x')
  const next=String(+original+52)
  await page.fill('#x',next)
  await page.locator('#x').blur()
  assert.equal(await page.inputValue('#x'),next)
  await page.click('#undo')
  assert.equal(await page.inputValue('#x'),original)
  await page.click('#redo')
  assert.equal(await page.inputValue('#x'),next)
  const count=await page.locator('#strip > button').count()
  assert.ok(count>1)
  await page.click('#copy')
  assert.equal(await page.locator('#strip > button').count(),count+1)
  await page.click('#undo')
  assert.equal(await page.locator('#strip > button').count(),count)
  await page.fill('#dx','13')
  await page.locator('#dx').blur()
  await page.click('#dusk')
  const saved=await download(page,folder,'village','json')
  const data=json(saved)
  assert.equal(data.version,'tp-pentiment-'+locale.version+'-village')
  assert.equal(data.weather,'dusk')
  assert.equal(data.items.dog.x,+next)
  assert.equal(data.items.dog.tracks[data.items.dog.active][0].dx,13)
  await enter(page,'workshop')
  assert.ok(await page.isDisabled('#undo'))
  const workshop=await pixels(page)
  await page.setInputFiles('#file',saved)
  await page.waitForFunction(()=>document.getElementById('note').dataset.key?.includes('不匹配'))
  assert.ok(workshop===await pixels(page),'Wrong scene changed image')
  assert.ok(await page.isDisabled('#undo'))
  await enter(page,'village')
  assert.equal(await page.inputValue('#x'),next)
  await page.click('#undo')
  assert.equal(await page.getAttribute('#day','aria-pressed'),'true')
  await page.click('#redo')
  page.once('dialog',dialog=>dialog.accept())
  await page.click('#resetAll')
  assert.equal(await page.inputValue('#x'),original)
  await page.setInputFiles('#file',saved)
  await page.waitForFunction(()=>document.getElementById('note').dataset.key==='场景项目已导入')
  assert.equal(await page.inputValue('#x'),next)
  assert.equal(await page.inputValue('#dx'),'13')
  assert.equal(await page.getAttribute('#dusk','aria-pressed'),'true')
  const before=await pixels(page)
  const wrong={...data,version:'tp-pentiment-1.0.0-village',weather:'day',items:{}}
  await page.setInputFiles('#file',{name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(wrong))})
  await page.waitForFunction(()=>document.getElementById('note').dataset.key?.includes('不匹配'))
  assert.equal(await page.inputValue('#x'),next)
  assert.ok(before===await pixels(page),'Wrong version changed the scene')
  assert.deepEqual(json(await download(page,folder,'village','json')),data)
  console.log('Eight languages, per-scene undo and redo, JSON restore and rejection passed')
  return data
}

async function reopen(page,copy,folder,key,project){
  await enter(page,key)
  const original=await pixels(page)
  const js=await download(page,folder,key,'js')
  const html=await download(page,folder,key,'html')
  await copy.goto('about:blank')
  await copy.addScriptTag({path:js})
  const result=await copy.evaluate(()=>{
    const film=globalThis.TastePixelScene
    const c=document.createElement('canvas')
    c.width=960;c.height=540
    film.draw(c.getContext('2d'),0)
    return {keys:globalThis.TastePixelScenes.keys,state:film.save(),pixels:c.toDataURL()}
  })
  assert.deepEqual(result.keys,[key])
  assert.deepEqual(result.state,project??{version:'tp-pentiment-'+locale.version+'-'+key,weather:'day',items:{}})
  assert.ok(original===result.pixels,key+' JS export changed pixels')
  await copy.goto(pathToFileURL(html).href)
  assert.deepEqual(await copy.evaluate(()=>globalThis.TastePixelScenes.keys),[key])
  assert.ok(await copy.isHidden('#worldTabs'))
  assert.deepEqual(JSON.parse(await copy.textContent('#embedded')),result.state)
  assert.ok(original===await pixels(copy),key+' HTML export changed pixels')
  await copy.click('#next')
  assert.equal(await copy.inputValue('#scrub'),'1')
  console.log(key,'offline exports passed',fs.statSync(js).size,fs.statSync(html).size)
}

async function narrow(page,folder){
  await enter(page,'village')
  const issues=[]
  for(const [width,height,lang] of [[940,740,'en'],[760,380,'de'],[730,460,'pt'],[416,840,'ko'],[390,844,'fr'],[360,800,'es'],[320,568,'zh'],[320,568,'de'],[320,568,'fr']]){
    await page.setViewportSize({width,height})
    await page.selectOption('#language',lang)
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.click('#export')
    const outside=await page.evaluate(()=>{
      const width=document.documentElement.clientWidth
      const bad=document.documentElement.scrollWidth>width+1?['page']: []
      for(const sel of ['nav','#worldTabs select','#language','#undo','#redo','#load','#export','#menu','#scene',
        '#modes','#lighting','#play','#grid','#fold','#scrub','#copy','#delete','#x','#y']){
        const el=document.querySelector(sel)
        const b=el.getBoundingClientRect()
        if(b.width&&(b.left< -1||b.right>width+1))bad.push([sel,Math.round(b.left),Math.round(b.right)])
      }
      return bad
    })
    if(outside.length){
      issues.push({width,lang,outside})
      await page.screenshot({path:path.join(folder,width+'.png')})
    }
    await page.keyboard.press('Escape')
    if(width<=730){
      await page.click('#fold')
      await page.fill('#query','猎犬')
      await page.click('#row-dog .pick')
      assert.equal(await page.getAttribute('#fold','aria-expanded'),'false')
    }
  }
  assert.deepEqual(issues,[])
}

async function run(){
  fs.mkdirSync(scratch,{recursive:true})
  const folder=fs.mkdtempSync(path.join(scratch,'editor-'))
  const browser=await chromium.launch({channel:'chrome',downloadsPath:folder,args:['--disable-accelerated-2d-canvas']})
  try{
    const context=await browser.newContext({offline:true,acceptDownloads:true,reducedMotion:'reduce',viewport:{width:1440,height:900}})
    const errors=[]
    context.on('page',page=>page.on('pageerror',e=>errors.push(e.message)))
    context.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
    context.setDefaultTimeout(8000)
    const page=await context.newPage(),copy=await context.newPage()
    await page.goto(pathToFileURL(path.join(root,'EDITOR.html')).href+'?lang=zh#ship')
    assert.deepEqual(await page.locator(picker+' option').evaluateAll(options=>options.map(o=>o.value)),keys)
    await page.click('#worldTabs button:first-child')
    await page.waitForSelector('#row-cat')
    assert.equal(await page.inputValue(picker),'glossary')
    await page.click('#worldTabs button:last-child')
    await page.waitForSelector('#row-fallingFool')
    assert.equal(await page.inputValue(picker),'ship')
    const edited=await editVillage(page,folder)
    for(const key of keys)await reopen(page,copy,folder,key,key==='village'?edited:null)
    await narrow(page,folder)
    assert.deepEqual(errors,[])
    console.log('Offline editor checks passed')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
