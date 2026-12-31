// Rebuild the drawing library and standalone editor with Node 24.
const fs=require('node:fs'),{join}=require('node:path')
const {buildEditor}=require('./src/editor/build.cjs')
const read=name=>fs.readFileSync(join(__dirname,'src',name),'utf8')
const write=(name,content)=>fs.writeFileSync(join(__dirname,name),content)
const keys=["broken-hand","water-steps","open-water","rose-tower","lantern-perch","tilted-tower","wind-platforms","ink-chase","forest-friend","hands-and-vines","red-bird","open-palm","light-tree","glowing-leaves","cave-lantern","desert-tree","walking-stone"]
let js=['core','runtime','hero','stone','azure','towers','dunes'].map(n=>read(n+'.js')).join('\n')
for(const id of keys)js+='\n// +scene '+id+'\n'+read(id+'.js')+'\n// -scene '+id+'\n'
js+="return {names,featured,keys:Object.keys(scenes),create(key){if(!Object.hasOwn(scenes,key))throw Error('Unknown scene');return createStage(key)}}\n})()\n"
new Function(js)
write('TastePixelScenes.js',js)
if(process.argv.includes('--engine'))process.exit(0)
const labels={},titles={zh:'格里斯'}
const langs=['en','ja','ko','fr','de','es','pt']
for(const code of langs){labels[code]={};titles[code]='GRIS'}
for(const file of ['stone','azure','towers','scenes','base']){
  for(const line of read(file+'.txt').trim().split(/\r?\n/)){
    if(!line.trim())continue
    const [key,...words]=line.split('|').map(s=>s.trim())
    if(words.length!==7)throw Error(line)
    langs.forEach((code,i)=>{labels[code][key]=words[i]})
  }
}
// Expand only instance names used in the drawings.
for(const key of read('instances.txt').trim().split(/\r?\n/)){
  const [,root,suffix]=key.match(/^(.*?)(\s*\d+)$/u)
  for(const code of langs){
    if(!labels[code][root])throw Error('Missing translation for '+root)
    labels[code][key]=labels[code][root]+' '+suffix.trim()
  }
}
const html=buildEditor(js,{sku:'gris',version:'1.0.0',author:'Nomada Studio',labels,titles})
write('gris-motion.html',html)
