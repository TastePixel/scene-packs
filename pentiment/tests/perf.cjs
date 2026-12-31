// COMPOSE: node tests/perf.cjs --new-only --auto [--scene=ship]
// Offline players: node tests/perf.cjs --player --scene=all --auto
// Village baseline: node tests/perf.cjs --baseline=path/to/old.html
// Relative stress test in Chrome's software Canvas 2D. No estimate of GPU, display or animation frame rate.
'use strict'
const { chromium } = require('@playwright/test')
const { parseArgs } = require('node:util')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { existsSync } = require('node:fs')

const { values: opts } = parseArgs({options:{
  scene:{type:'string',default:'village'},player:{type:'boolean'},
  auto:{type:'boolean'}, baseline:{type:'string'}, 'old-only':{type:'boolean'},'new-only':{type:'boolean'},'submit-only':{type:'boolean'},
  frames:{type:'string',default:'55'},warmup:{type:'string',default:'8'},rounds:{type:'string',default:'1'}
}})
function count(name,max) {
  const n=Number(opts[name])
  if(!Number.isInteger(n)||n<1||n>max)throw Error(name+' must be an integer 1–'+max)
  return n
}
const round = x => Math.round(x*1000)/1000
const frames=count('frames',550), warmup=count('warmup',100), rounds=count('rounds',10)
const submitOnly=!!opts['submit-only']
if(opts['old-only'] && opts['new-only'])throw Error('Choose one build or omit both switches')
const sceneKeys=['ship','manuscript','village','scriptorium','workshop','glossary']
const selected=opts.scene==='all'?sceneKeys:[opts.scene]
if(selected.some(key=>!sceneKeys.includes(key)))throw Error('Unknown scene '+opts.scene)
if((opts.baseline||opts['old-only'])&&(opts.player||opts.scene!=='village'))throw Error('The village baseline requires composer mode and --scene=village')
const builds=[]
if(opts['old-only']||opts.baseline&&!opts['new-only'])builds.push({key:'old',name:'village-study',file:resolve(opts.baseline||resolve(__dirname,'../../village-study/PLAY.html'))})
if(!opts['old-only'])for(const scene of selected){
  const file=opts.player?(scene==='ship'?'PLAY.html':scene.toUpperCase()+'.html'):'COMPOSE.html'
  const key=selected.length===1?'new':scene
  const suffix=opts.player?'?play=0&quality='+(opts.auto?'auto':'hd'):'#'+scene
  builds.push({key,name:file+suffix,file:resolve(__dirname,'..',file),suffix})
}
const viewport={width:1440,height:900}
const timeline = Array.from({length:frames},(_,i)=>round((i+.5)*11/frames))

function stats(data) {
  const sorted=[...data].sort((a,b)=>a-b),n=sorted.length
  const median=round((sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2)
  return {median,p95:sorted[Math.ceil(.95*n)-1],mean:round(data.reduce((a,b)=>a+b,0)/n)}
}

async function measure(page,near) {
  if(near)await page.locator('#near').click()
  return page.evaluate(async ({near,timeline,warmup,submitOnly,player})=>{
    await document.fonts.ready
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const scrub=document.querySelector('#scrub')
    if(!player&&(!scrub||scrub.disabled))throw Error('Scrubber is missing or disabled')
    if(near && document.querySelector('#near').getAttribute('aria-pressed')==='false')throw Error('Close-up did not activate')
    const canvas=[...document.querySelectorAll('canvas')].find(c=>c.clientWidth&&c.clientHeight)
    const context=canvas?.getContext('2d')
    if(!context)throw Error('Visible 2D canvas is missing')
    const w=canvas.width,h=canvas.height,x=Math.floor(w*.47),y=Math.floor(h*.74)
    // Lightweight pages have no timeline. Drive their real playback callback
    // with controlled frame timestamps while retaining the wall clock for timing.
    // Each view starts in a freshly loaded, paused page at 0.65 seconds.
    const play=document.querySelector('#play')
    const raf=window.requestAnimationFrame
    let frame,stamp,time=.65
    if(player){
      if(play.dataset.on!=='false')throw Error('Expected paused player')
      window.requestAnimationFrame=fn=>{frame=fn;return -1}
      stamp=performance.now()
      play.click()
    }
    function seek(at) {
      if(player){
        let delta=at-time
        if(delta<1/30)delta+=11
        stamp+=delta*1000
        time=at
        const callback=frame
        frame=null
        if(!callback)throw Error('Missing player animation callback')
        callback(stamp)
      }else{
        scrub.value=String(at)
        scrub.dispatchEvent(new Event('input',{bubbles:true}))
      }
    }
    function read(){context.getImageData(x,y,8,8)}
    // Guard against an empty viewer or a handler that deferred the actual drawing to a later rAF.
    function probe(at) {
      seek(at)
      if(!player&&Math.abs(Number(scrub.value)-at)>.05)throw Error('Invalid range value for '+at+' seconds')
      const a=context.getImageData(0,0,w,h).data
      let hash=0
      for(let i=0;i<a.length;i+=4)hash=(Math.imul(hash,31)+(a[i]<<16)+(a[i+1]<<8)+a[i+2])|0
      return hash
    }
    const checksums=[.25,3,5.5,8].map(probe)
    if(new Set(checksums).size<2)throw Error('Canvas did not change synchronously across sampled times')
    for(let i=0;i<warmup;i++){
      seek((i+.25)*11/warmup)
      if(!submitOnly)read()
    }
    const frameMs=[],dispatchMs=[]
    for(const at of timeline) {
      const started=performance.now()
      seek(at)
      const submitted=performance.now()
      if(!submitOnly)read()
      const ended=submitOnly?submitted:performance.now()
      frameMs.push(Math.round((ended-started)*1000)/1000)
      dispatchMs.push(Math.round((submitted-started)*1000)/1000)
    }
    if(player){play.click();window.requestAnimationFrame=raf}
    return {backing:[w,h],checksums,frameMs,dispatchMs}
  },{near,timeline,warmup,submitOnly,player:!!opts.player})
}

async function run() {
  const start=performance.now()
  const urls={}
  for(const {key,file,suffix=''} of builds){
    if(!existsSync(file))throw Error('Missing '+file)
    urls[key]=pathToFileURL(file).href+suffix
  }
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-accelerated-2d-canvas']})
  const results={}
  const report={
    method:(opts.player?'Playback callback with stepped frame timestamps':'Timeline input dispatch')+
      (submitOnly?', no forced readback during timed samples':' through 8 × 8 px synchronous Canvas readback'),
    caution:'Software Canvas 2D relative stress test. No GPU, display, or FPS inference.',
    browser:browser.version(), viewport, deviceScaleFactor:1, reducedMotion:'reduce',
    flags:['--disable-accelerated-2d-canvas'],frames,warmup,rounds,timelineSeconds:timeline,
    quantiles:'median of sorted samples and nearest-rank p95', results
  }
  try{
    for(let r=0;r<rounds;r++){
      for(const {key,name} of r%2?[...builds].reverse():builds) {
        const page=await browser.newPage({viewport,deviceScaleFactor:1,reducedMotion:'reduce'})
        const errors=[]
        page.on('pageerror',e=>errors.push(e.message))
        try{
          await page.goto(urls[key],{waitUntil:'load'})
          if(key!=='old'&&!opts.player&&!opts.auto){
            await page.locator('#config').click()
            await page.locator('#quality').selectOption('hd')
            await page.locator('#close').click()
          }
          const target=results[key]??={build:name}
          for(const view of ['wide','near']) {
            if(opts.player&&view==='near')await page.reload()
            const sample=await measure(page,view==='near')
            if(errors.length)throw Error(errors.join('\n'))
            if(view==='near' && target.wide.checksums.join()===sample.checksums.join())throw Error('Wide and close-up probes are identical')
            const out=target[view]??={backing:sample.backing,checksums:sample.checksums,frameMs:[],dispatchMs:[]}
            out.frameMs.push(...sample.frameMs)
            out.dispatchMs.push(...sample.dispatchMs)
            out.timingMs=stats(out.frameMs)
            out.dispatchTimingMs=stats(out.dispatchMs)
            console.error(key,view,'round',r+1,'of',rounds,'software ms',JSON.stringify(stats(sample.frameMs)))
          }
        }finally{await page.close()}
      }
    }
  }finally{await browser.close()}
  if(results.old && results.new){
    report.changePercent={}
    for(const view of ['wide','near']){
      const a=results.old[view], b=results.new[view]
      report.changePercent[view]=a.backing.join()===b.backing.join()?
        Object.fromEntries(['median','p95','mean'].map(k=>[k,a.timingMs[k] ? round(100*(b.timingMs[k]/a.timingMs[k]-1)) : null])):
        'Different canvas dimensions, no direct comparison'
    }
  }
  report.elapsedSeconds=round((performance.now()-start)/1000)
  console.log(JSON.stringify(report,null,2))
}
run().catch(err=>{console.error(err);process.exitCode=1})
