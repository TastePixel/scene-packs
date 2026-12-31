import { Draft } from '../core/drawing.js'

export function drawBushes(c,opts={}){
  c.save()
  Draft.place(c,opts,1258,804)
  const {paint:P,fill:F,line:L,at}=Draft.pen(c,opts.colors?.ink??'#12281d')
  const r=Draft.random(opts.seed??483)
  function leaf(x,y,w,h,angle,color){
    at({x,y},angle,()=>{
      P('M0 0 C-23 -44 -18 -94 -2 -99 Q14 -100 16 -52 Q20 -13 0 0Z',color,1.05)
      F('M-5 -3 Q-17 -64 -2 -95 Q-12 -34 2 -5Z','#1d352443')
      L('M0 0 Q-8 -32 -3 -92 M-3 -8 Q-4 -48 11 -64 M-3 -3 Q-7 -34 -13 -52 M-10 -18 L-12 -39 M4 -10 Q13 -30 12 -52',.85)
    },w/31,h/100)
  }
  leaf(1230,801,99,165,-.19,'#475029')
  leaf(1286,795,86,220,-.014,opts.colors?.leaf??'#3f5031')
  leaf(1290,800,45,139,.07,'#2d4934')
  for(let i=0;i<6;i++)leaf(1201+i*23,804,33+11*r(),19+32*r(),r()-.5,'#596230')
  c.restore()
}

export function drawGrass(c,opts={}){
  c.save()
  Draft.place(c,opts)
  const {fill:F}=Draft.pen(c)
  const r=Draft.random(opts.seed??97)
  for(let k=0;k<17;k++){
    const u=(r()-.5)*56,dx=u*.6,h=r()*44+4
    const a=new Path2D()
    a.moveTo(u,0)
    a.quadraticCurveTo(u+dx*.53,-h,u+dx,-h)
    a.quadraticCurveTo(u+dx*.42+7,-h*.65,u,0)
    F(a,opts.colors?.blade??'#22432ba6')
  }
  c.restore()
}
