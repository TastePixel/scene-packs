import { Draft } from '../core/drawing.js'

export function drawSheep(ctx,opts={}){
  ctx.save()
  Draft.place(ctx,opts)
  const t=opts.time??0
  const {paint:P,line:L,at}=Draft.pen(ctx,'#454531aa')
  const wool=opts.colors?.wool??'#cec38081'
  at({x:0,y:0},.12,()=>{
    P('M-14 7 Q-20 -5 -10 -7 C1 -14 14 -10 16 2 Q13 11 -14 7Z',wool,1.25)
    L('M-13 5 L-14 13 M-10 7 L-9 10 M10 6 L11 12 M5 7 L5 13 M-12 -6 L-18 3 M-4 6 Q4 3 10 1',1.1)
    at({x:13,y:1},.13+.16*Math.sin(t*Draft.tau*4/11),()=>{
      P('M-1 2 L0 -3 6 -2 10 8 5 9Z',wool,1.12)
      L('M3 0 L0 4 M5 4 L6 5',1.15)
    })
  })
  ctx.restore()
}
