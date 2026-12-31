import { Draft } from '../core/drawing.js'

// A reproducible variation of the same place. Returns ordinary, editable scene data.
export function orchard(seed = 1518) {
  const r = Draft.random(seed)
  const rows = [
    ['#8b8e40','#bca346','#ab4436','#634638'],
    ['#435b41','#80944f','#806135','#463936'],
    ['#9b6034','#ba914c','#5c576f','#855a3c']
  ]
  const [leaf, light, cap, fur] = rows[seed%rows.length]
  const trees = [158, 414, 1550, 1770].map((x,i) => ({
    type:'tree',id:'fruit'+i,x:x+Math.floor(r()*96),y:668+Math.floor(r()*133),
    scale:(112+Math.floor(r()*60))/100,seed:seed*7+i,flipX:i%2===0
  })).sort((a,b)=>a.y-b.y)
  const x=910+Math.floor(200*r())
  return {
    version:1, name:'果园相遇', size:[1920,1080],
    style:{paper:.53,colors:{tree:{leaf,light}, painter:{cap,coat:'#6c7262'}, hound:{fur}}},
    objects:[
      {id:'land',type:'meadow',x:0,y:0,seed},
      {id:'farm',type:'house',x:-213,y:0,scale:.82,colors:{timber:'#6c4d37'}},
      {id:'edge',type:'bushes',x:786,y:682,scale:.72},
      ...trees,
      {id:'wool',type:'sheep',x:1238,y:460,scale:1.25},
      {id:'child',type:'boy',x:524,y:872,flipX:true,shadow:true,offset:seed%5,colors:{sleeve:cap}},
      {id:'watcher',type:'hound',x:1437,y:894,action:'sit',scale:.76,offset:2.5,flipX:true,shadow:true,colors:{fur:'#a67545'}},
      {id:'artist',type:'painter',x,y:962,action:'shake',shadow:true},
      {id:'dog',type:'hound',x:x-260,y:960,action:'shake',shadow:true}
    ]
  }
}
