import { Draft } from '../core/drawing.js'

// Pen strokes are in manuscript units. Each asset has its own origin and pigment overrides.
export function workshopPen(c,opts,ax=0,ay=0) {
  c.save()
  Draft.place(c,opts,ax,ay)
  const ink=opts.colors?.ink??'#100d0c'
  const {paint,fill,line,grad,within,wash,spot,at}=Draft.pen(c,ink)
  const rad=2*Math.PI*((opts.action==='still'? .65:opts.time??0)-.65)/11
  function pivot(x,y,rotation=0,sx=1,sy=1) {
    c.save()
    c.translate(x,y)
    c.rotate(rotation)
    c.scale(sx,sy)
  }
  function end(){c.restore()}
  function hinge(x,y,rotation) {
    pivot(x,y,rotation)
    c.translate(-x,-y)
  }
  // Tapered strokes of a nearly dry brush.
  function scuff(x,y,w,h,angle,color,n=14) {
    pivot(x,y,angle)
    c.fillStyle=color
    c.beginPath()
    for(let j=1;j<=n;j++){
      const u=w*((j*.6180339)%1-.5)
      const v=h*((j*.41421356)%1-.5)
      const a=w/n*(.6+(j*.241)%1), b=h*(.16+(j*.373)%1*.31)
      c.moveTo(u,v-b)
      c.lineTo(u+a,v+b*.4)
      c.lineTo(u,v+b)
      c.lineTo(u-a*.45,v)
    }
    c.fill()
    end()
  }
  // Rafter lines, winding thread and other strokes whose endpoints change.
  function penLine(x,y,u,v,width=1.4,color=ink) {
    c.strokeStyle=color
    c.lineWidth=width
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(u,v)
    c.stroke()
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color)
    g.addColorStop(1,color.slice(0,7)+'00')
    spot(x,y,r,r,g)
  }
  return {c,ink,rad,paint,fill,line,grad,within,wash,spot,at,pivot,end,hinge,scuff,penLine,glow}
}

export function workshopBlink(phase,offset) {
  const d=Math.abs(Math.sin(1.5*phase+offset))
  return Math.min(1,.04+10*d)
}

// Local 3/4 view. The upper lash and the brow are separate from the blinking lid.
export function workshopEye(p,x,y,width,angle,lids,gaze=1,down=0,mood=0) {
  const {pivot,end,ink,line,paint,fill,spot,c}=p
  pivot(x,y,angle,width/17,1)
  line('M-8 -3Q-2 -9 6 -4',1,'#714432')
  pivot(0,-8,mood)
  fill('M-10 2Q-7 -2 3 -2Q8 -2 10 2L4 1L-3 1L-8 3Z',ink)
  end()
  pivot(0,0,0,1,lids)
  paint('M-8 0Q-1 -7 8 0Q1 4 -8 0Z','#fff4dc',1.16)
  spot(gaze,down-.4,2.95,3.15,ink)
  spot(gaze+.8,down-1.8,.66,.64,'#fff2cc')
  end()
  c.fillStyle=ink
  c.beginPath()
  c.moveTo(-11,-1)
  c.quadraticCurveTo(-2,-10*lids,8,.2)
  c.quadraticCurveTo(-1,-5*lids,-8,1)
  c.closePath()
  c.fill()
  line('M-6 2L-1 3L5 2',.79)
  end()
}
