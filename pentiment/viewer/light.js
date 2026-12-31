;(() => {
  const byId = id => document.getElementById(id)
  const canvas = document.querySelector('canvas')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const renderer = new Stage(canvas, {maxCachePixels:1600000})
  const play = byId('play')
  const quality = byId('quality')
  const budget = byId('budget')
  const params=new URLSearchParams(location.search)
  const picker=byId('chapter'), locale=byId('locale')
  const langNames={zh:'简中',en:'EN',ja:'日本語',ko:'한국어',de:'DE',fr:'FR',es:'ES',pt:'PT'}
  for(const [code,label] of Object.entries(langNames))locale.add(new Option(label,code))
  locale.value=Object.hasOwn(strings,params.get('lang'))?params.get('lang'):'zh'
  let labels,title
  function language(){
    const id=locale.value
    labels=strings[id]
    document.documentElement.lang=id
    title=chapters[id][index]
    picker.replaceChildren()
    chapters[id].forEach((name,i)=>picker.add(new Option((i+1)+'  ·  '+name,i)))
    picker.value=String(index)
    byId('prev').setAttribute('aria-label',labels[12])
    byId('next').setAttribute('aria-label',labels[13])
    picker.setAttribute('aria-label',labels[11])
    document.title=title
    canvas.closest('section').setAttribute('aria-label',title)
    byId('wide').textContent=labels[2]
    byId('near').textContent=labels[3]
    byId('composeScene').href='COMPOSE.html#'+keys[index]
    byId('composeScene').textContent=labels[16]
    byId('editScene').textContent=labels[15]
    byId('editScene').href='EDITOR.html?lang='+id+'#'+keys[index]
    quality.setAttribute('aria-label',labels[14])
    ;[...quality.options].forEach((el,i)=>el.textContent=labels[i+4])
    const info=budget.querySelector('summary')
    info.title=labels[10]
    info.setAttribute('aria-label',labels[10])
  }
  function go(i){
    const which=(i+keys.length)%keys.length
    const file=which?keys[which].toUpperCase()+'.html':'PLAY.html'
    location.replace(file+'?lang='+locale.value+'&quality='+quality.value+'&play='+Number(playing))
  }
  picker.onchange=()=>go(+picker.value)
  byId('prev').onclick=()=>go(index-1)
  byId('next').onclick=()=>go(index+1)
  locale.onchange=()=>{language();refresh(true)}
  if(['auto','hd','low'].includes(params.get('quality')))quality.value=params.get('quality')
  language()
  let playing = params.has('play')?params.get('play')==='1':!motion.matches
  let zoom = 1
  let seconds = .65
  let lastPaint = 0
  let frame = 0

  function tick(now) {
    if (now - lastPaint >= 1000 / 30) {
      seconds = (seconds + (now - lastPaint) / 1000) % 11
      lastPaint = now
      renderer.draw(seconds)
    }
    frame = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(frame)
    const label = labels[playing?0:1]
    play.dataset.on=playing
    play.setAttribute('aria-label', label)
    canvas.setAttribute('aria-label', title+' · ' + label)
    if (playing && !document.hidden) {
      lastPaint = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  function refresh(force = false) {
    const mode = quality.value
    const density = mode === 'low' ? 1 : Math.min(1.5, devicePixelRatio)
    const fit = Math.max(16, Math.ceil(canvas.clientWidth * density / 16) * 16)
    const width = mode === 'hd' ? 1920 : Math.min(mode === 'low' ? 768 : 960, fit)
    if (width !== canvas.width) {
      canvas.width = width
      canvas.height = width * 9 / 16
    } else if (!force) return
    renderer.setScene(paint, {zoom,focusX:focus[0],focusY:focus[1]})
    renderer.draw(seconds)
    const {pixels, cache, grain, bytes, fraction} = renderer.stats
    const size = canvas.width + ' × ' + canvas.height
    byId('resolution').textContent = size
    byId('stats').textContent = [
      labels[7]+'　'+size+' · '+pixels.toLocaleString(locale.value)+' px',
      labels[8]+'　'+(cache+grain).toLocaleString(locale.value)+' px',
      labels[9]+'　'+(fraction*100).toFixed(1)+'%',
      labels[10]+'　'+(bytes/1048576).toFixed(2)+' MiB'
    ].join('\n')
    sync()
  }
  function setZoom(value) {
    if (zoom === value) return
    zoom = value
    byId('wide').setAttribute('aria-pressed', zoom === 1)
    byId('near').setAttribute('aria-pressed', zoom > 1)
    refresh(true)
  }
  play.onclick = canvas.onclick = () => {
    playing = !playing
    sync()
  }
  byId('wide').onclick = () => setZoom(1)
  byId('near').onclick = () => setZoom(2.2)
  quality.onchange = () => refresh(true)
  document.addEventListener('keydown', event => {
    if(event.target.tagName!=='SELECT' && ['ArrowRight','ArrowLeft'].includes(event.key)){
      event.preventDefault()
      if(!event.repeat)go(index+(event.key==='ArrowRight'?1:-1))
    }
    if (event.key === 'Escape') budget.open = false
    if ((event.code === 'Space' && event.target === document.body) ||
        (event.target === canvas && ['Space','Enter'].includes(event.code))) {
      event.preventDefault()
      if (!event.repeat) play.click()
    }
  })
  document.addEventListener('pointerdown', event => {
    if (budget.open && !budget.contains(event.target)) budget.open = false
  })
  motion.addEventListener('change', () => {
    if (motion.matches) {
      playing = false
      sync()
    }
  })
  document.addEventListener('visibilitychange', sync)
  const resize = new ResizeObserver(() => refresh())
  window.addEventListener('pagehide', event => {
    cancelAnimationFrame(frame)
    if (!event.persisted) {
      resize.disconnect()
      renderer.destroy()
    }
  })
  window.addEventListener('pageshow', sync)
  refresh(true)
  resize.observe(canvas)
})()
