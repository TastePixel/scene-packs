const plain = value => value!==null && typeof value==='object' && !Array.isArray(value)
function check(ok, message) {
  if(!ok) throw new TypeError(message)
}
function knownKeys(obj, allowed, path) {
  check(plain(obj), path+' 应为对象')
  for(const key of Object.keys(obj))check(allowed.includes(key),path+' 不支持字段 '+key)
}
const fields=['id','type','x','y','scale','flipX','visible','shadow','seed','speed','offset','action','colors','parts','speaker','lines']

// Validate before resolving asset modules.
export function checkScene(scene,catalog,houseParts) {
  function colorsFor(type,colors) {
    check(Object.hasOwn(catalog,type),'素材类型无效 '+type)
    if(colors===undefined)return
    knownKeys(colors,Object.keys(catalog[type].colors),type)
    for(const [name,tone] of Object.entries(colors)){
      check(typeof tone==='string' && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(tone),name+' 需使用十六进制颜色')
    }
  }
  knownKeys(scene,['version','name','size','style','objects'],'场景')
  check(scene.version===1 && typeof scene.name==='string' && scene.name.length>0 && scene.name.length<=40,'需填写场景名称并使用版本 1')
  check(Array.isArray(scene.size) && scene.size.length===2 && scene.size.every(n=>Number.isInteger(n)&&n>0&&n<=16384),'画幅尺寸无效')
  const style=scene.style===undefined?{}:scene.style
  knownKeys(style,['paper','colors'],'画风')
  if(style.paper!==undefined)check(Number.isFinite(style.paper)&&style.paper>=0&&style.paper<=1,'纸纹强度应在 0 和 1 之间')
  if(style.colors!==undefined){
    check(plain(style.colors),'配色应为对象')
    for(const [type,colors] of Object.entries(style.colors))colorsFor(type,colors)
  }
  const ids=new Set()
  check(Array.isArray(scene.objects)&&scene.objects.length<=256,'场景应包含至多 256 件素材')
  for(const obj of scene.objects){
    knownKeys(obj,fields,'物件')
    const {id,type,action,parts}=obj
    check(typeof id==='string' && /^[\w-]{1,64}$/.test(id) && !ids.has(id),'物件 ID 无效或重复 '+id)
    ids.add(id)
    check(typeof type==='string','缺少素材类型')
    colorsFor(type,obj.colors)
    for(const key of ['x','y','scale','seed','offset','speed']){
      if(key!=='x' && key!=='y' && obj[key]===undefined) continue
      check(Number.isFinite(obj[key])&&Math.abs(obj[key])<=1e9,id+' 的 '+key+' 无效')
    }
    if(obj.scale!==undefined)check(obj.scale>0&&obj.scale<=32,id+' 缩放超出范围')
    for(const key of ['visible','shadow','flipX']){
      if(obj[key]!==undefined)check(typeof obj[key]==='boolean',id+' 的 '+key+' 必须为布尔值')
    }
    if(action!==undefined)check(catalog[type].actions.includes(action),id+' 不支持该动作')
    if(obj.speaker!==undefined||obj.lines!==undefined){
      check(['pieroScroll','claraScroll','nunScroll'].includes(type),id+' 不是对白卷轴')
      const validText=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max
      if(obj.speaker!==undefined)check(validText(obj.speaker,24),id+' 人名长度无效')
      if(obj.lines!==undefined)check(Array.isArray(obj.lines)&&obj.lines.length>=1&&
        obj.lines.length<=(type==='nunScroll'?1:3)&&obj.lines.every(s=>validText(s,72)),id+' 对白行数或长度无效')
    }
    if(parts!==undefined)check(type==='house' && Array.isArray(parts) && parts.every(p=>houseParts.includes(p)),id+' 房屋部件无效')
  }
  return scene
}
