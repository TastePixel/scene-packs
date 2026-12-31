import { readFileSync } from 'node:fs'
import { brotliCompressSync } from 'node:zlib'
import { packScene } from '../pack.js'

const read=path=>readFileSync(new URL('../'+path,import.meta.url))
const rows=[]
function measure(name,data){
  rows.push({name,bytes:Buffer.byteLength(data),brotliBytes:brotliCompressSync(data).length})
}
for(const key of ['ship','manuscript','village','scriptorium','workshop','glossary']){
  for(const file of ['scenes/'+key+'.json','game/'+key+'.mjs',key==='ship'?'PLAY.html':key.toUpperCase()+'.html'])measure(file,read(file))
}
for(const file of ['COMPOSE.html','EDITOR.html','game/dog.mjs']){
  measure(file,read(file))
}
const dog=JSON.parse(read('scenes/dog.json'))
for(const count of [1,10,100]){
  const objects=Array.from({length:count},(_,i)=>({
    ...dog.objects[0],id:'dog'+i,x:24+46*(i%10),y:28+30*Math.floor(i/10),scale:.1
  }))
  measure(count+' dogs',packScene({...dog,objects}))
}
console.table(rows)
