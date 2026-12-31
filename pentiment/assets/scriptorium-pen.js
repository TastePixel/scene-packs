import { Draft } from '../core/drawing.js'

// The point of the reed pen lays down little beads of ink beside a continuous stroke.
// Low-opacity stains and short dry marks use the same local seed at every exposure.
export function atScriptorium(ctx, opts, paint) {
  ctx.save()
  try {
    Draft.place(ctx,opts)
    const colors=opts.colors||{}
    const ink=colors.ink??'#1b100e'
    const pen=Draft.pen(ctx,ink)
    const random=Draft.random(opts.seed??1530)
    const between=(a,b)=>a+(b-a)*random()
    const plus=n=>between(-n,n)
    const pick=a=>a[Math.floor(random()*a.length)]
    const fade=(alpha,fn)=>{
      const before=ctx.globalAlpha
      ctx.globalAlpha*=alpha
      fn()
      ctx.globalAlpha=before
    }
    function dry(points,w=2.8,color=ink,opacity=1) {
      const d=new Path2D(), flecks=new Path2D()
      let [x,y]=points[0]
      d.moveTo(x,y)
      for(let i=1;i<points.length;i++){
        const [u,v]=points[i]
        const n=Math.max(1,Math.round(Math.hypot(u-x,v-y)/3))
        const deviation=plus(Math.min(.95,n*.031))
        for(let j=1;j<=n;j++){
          const t=j/n, drift=4*t*(1-t)*deviation
          const a=x+(u-x)*t+plus(.34)+drift,b=y+(v-y)*t+plus(.34)-drift
          d.lineTo(a,b)
          if(j%2){
            const size=w*between(.51,.97)
            flecks.rect(a+plus(.52*w)-size*.5,b+plus(.52*w)-size*.5,size,size*.85)
          }
        }
        x=u;y=v
      }
      fade(opacity,()=>pen.line(d,w*.79,color))
      fade(opacity*.72,()=>pen.fill(flecks,color))
    }
    function rub(x,y,w,h,tone,amount=110,size=1.5) {
      const d=new Path2D()
      for(let j=0;j<amount;j++){
        const u=plus(1), v=plus(1)
        if(u*u+v*v>1)continue
        const n=between(.16,1.28)*size
        d.rect(x+w*u,y+h*v,n,n*between(.33,.92))
      }
      pen.fill(d,tone)
    }
    function glow(x,y,rx,ry,col,alpha) {
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(rx,ry)
      const g=ctx.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,col)
      g.addColorStop(1,col.slice(0,7)+'00')
      ctx.fillStyle=g
      ctx.globalAlpha*=alpha
      ctx.fillRect(-1,-1,2,2)
      ctx.restore()
    }
    function stroke(x,y,w,h,col,slant=0) {
      const d=new Path2D()
      d.moveTo(x,y)
      d.lineTo(x+.34*w,y-.42*h+.34*slant)
      d.lineTo(x+.75*w,y-.31*h+.75*slant)
      d.lineTo(x+w,y+slant)
      d.lineTo(x+.64*w,y+.41*h+.64*slant)
      d.lineTo(x+.21*w,y+.29*h+.21*slant)
      d.closePath()
      pen.fill(d,col)
    }
    function bristle(x,y,w,h,angle,col,n=42) {
      pen.at({x,y},angle,()=>{
        const d=new Path2D()
        for(let j=0;j<n;j++){
          const sy=plus(h*.5),sx=plus(w*.4),len=w*between(.07,.54)
          d.moveTo(sx,sy)
          d.lineTo(sx+len*.2,sy+between(.1,1.1))
          d.lineTo(sx+len,sy+plus(1.25))
          d.closePath()
        }
        pen.fill(d,col)
      })
    }
    const t=opts.action==='still'?.65:(opts.time??.65)
    const phase=Draft.tau*((t%11+11)%11-.65)/11
    const wave=(cycles,shift=0)=>Math.sin(phase*cycles+shift)
    paint({...pen,ctx,opts,colors,ink,random,between,plus,pick,dry,rub,stroke,bristle,glow,fade,wave,phase})
  } finally {
    ctx.restore()
  }
}
