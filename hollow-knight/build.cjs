// Node 24. Bundle only local drawing code and the editor interface.
const fs=require('node:fs')
const {join}=require('node:path')
const src=name=>fs.readFileSync(join(__dirname,'src',name),'utf8')
const write=(name,content)=>fs.writeFileSync(join(__dirname,name),content)
const keys=['dirtmouth','lake-of-unn','city-of-tears','crystal-peak','false-knight','white-palace','grimm','hive','mushrooms','jellyfish','monochrome','arena','map','charms','dialogue','blue-cave','paintmaster','moss-charger']
let js=['core','knight','hud','runtime','theatre','caverns'].map(x=>src(x+'.js')).join('\n')
for(const k of keys)js+='\n// +scene '+k+'\n'+src(k+'.js')+'\n// -scene '+k+'\n'
js+="return {names,featured,keys:Object.keys(scenes),create(key){if(!Object.hasOwn(scenes,key))throw Error('未知场景');return createStage(key)}}\n})()\n"
new Function(js)
write('TastePixelScenes.js',js)
if(fs.existsSync(join(__dirname,'src/editor.html'))){
  const html=src('editor.html').replace('/* ENGINE */',()=>js.replace(/<\/script/gi,'<\\/script')).replace('/* EDITOR */',()=>src('editor.js'))
  write('hollow-knight-motion.html',html)
}
