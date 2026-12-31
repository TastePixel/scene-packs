import { Draft } from '../core/drawing.js'
import { quillText } from './ink-text.js'

function dialogue(c,o,speaker,lines,w,h,labelWidth,lengths,italic=false){
  c.save()
  Draft.place(c,o)
  const v=o.colors??{},edge=v.edge??'#271b1b'
  const {paint:P,fill:F,grad:G,line:L}=Draft.pen(c,edge)
  const m=w*.5
  const tab='M'+(w-46)+' 39l-1 -22q33 -22 42 -3l6 13 -6 25Z'
  P(tab,'#76522b',6)
  L('M'+(w-46)+' 17l24 8 -3 14',6)
  const fold='M7 '+(h-4)+'q12 38 56 32l42 -4H'+(m-17)+'l12 30 28 -13q9 -10 3 -39Z'
  P(fold,G(5,h,7,h+34,'#a37a43','#795b39','#553f25'),7)
  P('M'+(m-4)+' '+(h+25)+'q34 0 9 19l-4 2Z','#ede6d4',4)
  const sheet='M5 '+(h+5)+'L5 71Q5 36 41 36H'+(w-33)+'q21 3 27 -4l-1 '+(h-55)+'q0 21 -24 22L35 '+h+'Q13 '+(h-1)+' 5 '+(h+5)+'Z'
  P(sheet,G(0,35,0,h,'#d19e64','#fdf4d8',v.paper??'#fffbee','#fffdf4','#fff9e9','#f1d8a5'),6)
  const side=G(4,0,46,0,'#ac6d356e','#d6934400')
  F(sheet,side)
  F(sheet,G(w-6,0,w-42,0,'#a95e2d66','#99621e00'))
  L(sheet,5.3)
  P('M'+(m-labelWidth/2)+' 3h'+labelWidth+'v40H'+(m-labelWidth/2)+'Z',G(0,4,0,44,'#594939','#988970','#665342'),5)
  quillText(c,o.speaker??speaker,m-labelWidth/2+9,33,labelWidth-18,33,'#fff4d9','Georgia,serif','normal',o.speaker?'center':false)
  const stage=((o.time??0)%11+11)%11
  const rows=o.lines??lines
  const reveal=o.action==='still'?1:1-Draft.ease((stage-2.5)/.5)+Draft.clamp((stage-3.2)/4.6)
  const face=italic?'"Snell Roundhand","Apple Chancery","URW Chancery L",Georgia,serif':'Georgia,serif'
  const lineHeight=(h-126)/Math.max(rows.length-1,1)
  rows.forEach((text,i)=>{
    const length=o.lines?w-71:lengths[i]
    c.save()
    c.beginPath()
    c.rect(15,46,(length+38)*Draft.clamp(reveal*rows.length-i),h-48)
    c.clip()
    quillText(c,text,36,rows.length===1?(h+59)/2:89+i*lineHeight,length,italic?39:32,v.ink??'#381f12',face,italic?'italic bold':'bold',!!o.lines)
    c.restore()
  })
  c.restore()
}
export function drawPieroScroll(c,o={}){
  dialogue(c,o,'Piero',['Art is illusion, storytelling, but in their most','sublime form, these images illuminate a','path to truth.'],660,196,93,[583,526,174])
}
export function drawClaraScroll(c,o={}){
  dialogue(c,o,'Clara',['You think it takes a brave man to commit','a murder?'],655,190,90,[576,146],true)
}
export function drawNunScroll(c,o={}){
  dialogue(c,o,'Illuminata',['Two hundred years ago.'],385,124,171,[308])
}
