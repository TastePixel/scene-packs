import {buildEditor} from './build.cjs'
import {sceneSource} from '../pack.js'
import {catalog} from '../catalog.js'

const featured={
  ship:['fallingFool','mastFool','hornFool'],manuscript:['illuminata','scholar','gold-king'],
  village:['dog','artist'],scriptorium:['andreas','piero','brother'],
  workshop:['clara-0','spindle-1','thread-1'],glossary:['cat','frog','hound']
}
const links={
  village:{artist:'paw',dog:'paw'},
  ship:{jugglingFool:'wands',raisedWand:'wands',lowerWand:'wands',hornFool:'horn',shipTrumpet:'horn',
    flowerFool:'flowers',shipFlowers:'flowers',bannerFool:'flag',shipPennon:'flag'}
}
function group(type){
  if(/Scroll$|^blessing$|^gloss(Script|Button)$|^bookScript$/.test(type)&&type!=='cloudScroll')return 'caption'
  if(/^(zephyr|waveTip|script(Sunbeam|Glow|Dust|Flame)|wsFire|votive|stars)$/.test(type))return 'effect'
  if(/^(cloudScroll|clouds|vines|manicule|lapis|grass|bushes)$/.test(type))return 'ornament'
  if(/^(boreas|shipPainter|.*Fool|railGrip|pantocrator|illuminata|folioArtist|ladderLady|cardinal|script(Artist|Brother|Piero|Elder)|ws(WindowPainter|Worker|Child|Blonde|Clara|Blue|Red|Ochre)|pilgrim|marginalCat|whiteHound|toad|gryllus|sheep|woman|boy|painter|hound)$/.test(type))return 'actor'
  if(/^(ship(Sky|Hills|Sea)|folioPaper|script(Wall|Arch|Pillar|Oculus|Floor|Door|Niche)|ws(Plaster|Floor|Clerestory|Rafters|Stairs)|lectern|chapel|meadow|house|tower|door|steps|tree)$/.test(type))return 'background'
  return 'prop'
}

export function buildTracks({read,write,json,js,scenes,chapters}){
  const keys=Object.keys(scenes)
  const codes=['en','ja','ko','fr','de','es','pt']
  const terms=json('editor/verbs.json')
  const table={...json('editor/room-labels.json'),...json('editor/book-labels.json')}
  for(const [zh,...row] of Object.values(terms))table[zh]=row
  chapters.zh.forEach((name,i)=>table[name]=codes.map(lang=>chapters[lang][i]))
  const labels=Object.fromEntries(codes.map((lang,i)=>[lang,Object.fromEntries(Object.entries(table).map(([name,row])=>[name,row[i]]))]))
  const titles={zh:'隐迹渐现',en:'Pentiment',ja:'Pentiment',ko:'펜티먼트',fr:'Pentiment',de:'Pentiment',es:'Pentiment',pt:'Pentiment'}
  const config={sku:'pentiment',version:'2.0.0',author:'Obsidian Entertainment',titles,labels}
  const names=Object.fromEntries(keys.map((k,i)=>[k,chapters.zh[i]]))
  const verbs=Object.fromEntries(Object.entries(terms).map(([k,v])=>[k,v[0]]))
  const info=Object.fromEntries(Object.entries(catalog).map(([type,{label}])=>[type,{label,category:verbs[group(type)]}]))
  let engine='globalThis.TastePixelScenes=(()=>{\n"use strict"\nconst worlds={}\n'
  for(const key of keys){
    engine+='// +scene '+key+'\nworlds.'+key+'=(()=>{\n'+sceneSource(scenes[key])+'\nreturn paint\n})()\n// -scene '+key+'\n'
  }
  engine+='const {names,featured,verbs,info,links}='+js({names,featured,verbs,info,links})+'\n'
  engine+=read('editor/runtime.js')+'\nreturn {keys:Object.keys(worlds),names,featured,create:createStage}\n})()\n'
  const runtime=new Function('globalThis',engine+'return globalThis.TastePixelScenes')({})
  write('labels.json',JSON.stringify(config,null,2)+'\n')
  write('TastePixelScenes.js',engine)
  write('EDITOR.html',buildEditor(engine,config))
  const layerRows=[['场景','场景 ID','物件 ID','名称','分类','层级','绘制锚点 X','锚点 Y','逻辑左','逻辑上','宽','高','原图宽','原图高','原图对应锚点 X','原图对应锚点 Y','联动组','默认动作','可能遮挡此件的更高层（边界相交）','绘制函数','源码']]
  const clips=[['场景 ID','物件 ID','动作 ID','动作名','类型','总时长 ms','姿势数','每帧时长 ms']]
  const refs=json('batch.json').selected
  for(const [i,key] of keys.entries()){
    const film=runtime.create(key)
    const ref=refs[i]
    for(const t of film.layers){
      const {x,y,type}=scenes[key].objects[t.order],def=catalog[type]
      const front=film.layers.slice(t.order+1).filter(l=>l.origin.x<t.origin.x+t.tile.width&&t.origin.x<l.origin.x+l.tile.width&&
        l.origin.y<t.origin.y+t.tile.height&&t.origin.y<l.origin.y+l.tile.height)
      layerRows.push([names[key],key,t.id,t.name,film.categories[t.type],t.order,x,y,t.origin.x,t.origin.y,t.tile.width,t.tile.height,
        ref.width,ref.height,Math.round(x*ref.width/film.width),Math.round(y*ref.height/film.height),t.link||'',t.cfg.active,
        front.map(l=>l.id).join(' '),def.exportName,def.file])
      for(const [action,title] of Object.entries(t.names)){
        const frames=film.frames(t,action)
        clips.push([key,t.id,action,title,action==='still'?'静止':'补作',film.duration(frames),frames.length,frames.map(f=>f.ms).join(' ')])
      }
    }
  }
  const csv=rows=>'\uFEFF'+rows.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'
  write('TastePixelScenes-layers.csv',csv(layerRows))
  write('TastePixelScenes-actions.csv',csv(clips))
}
