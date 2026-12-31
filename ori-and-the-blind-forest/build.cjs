const fs=require('node:fs'),path=require('node:path')
const {buildEditor}=require('./src/editor/build.cjs')
process.chdir(__dirname)
const read=p=>fs.readFileSync('src/'+p,'utf8')
const keys=['waterfall-pool','vine-crossing','sulphur-pool','thorn-pit','mossy-boulder','thorn-ledge']
let js=['core','runtime','finish','hero','violet','water','canopy'].filter(n=>fs.existsSync('src/'+n+'.js')).map(n=>read(n+'.js')).join('\n')
for(const k of keys)js+='\n// +scene '+k+'\n'+read(k+'.js')+'\n// -scene '+k+'\n'
js+="return {names,featured,keys:Object.keys(scenes),create(key){if(!Object.hasOwn(scenes,key))throw Error('Unknown scene');return createStage(key)}}\n})()\n"
new Function(js)
fs.writeFileSync('TastePixelScenes.js',js)
if(process.argv.includes('--engine'))process.exit()
const {sku,version,author,titles,labels}=JSON.parse(read('labels.json'))
fs.writeFileSync('ori-motion.html',buildEditor(js,{sku,version,author,titles,labels}))
const names=JSON.parse(read('chapters.json'))
const player=read('player.html').replace('/*SCENES*/',JSON.stringify(names)).replace('/*TITLES*/',JSON.stringify(titles))
fs.writeFileSync('PLAY.html',player)
