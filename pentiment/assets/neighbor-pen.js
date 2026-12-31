import { Draft } from '../core/drawing.js'

function neighborBlink(time, period, phase) {
  const position = (time + phase) % period
  return 1 - .98 * Math.max(0, 1 - Math.abs(position - .13) / .105)
}

// Static outlines share Draft's bounded path cache. Articulated strokes are drawn directly.
export function neighborPen(c, colors) {
  const ink = colors?.ink ?? '#1b1513'
  const black = ink === '#1b1513' ? '#130f10' : ink
  c.lineCap = c.lineJoin = 'round'
  function path(d, fill, width=1.65, stroke=ink) {
    const shape = Draft.shape(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(shape)
    }
    if (width) {
      c.lineWidth = width
      c.strokeStyle = stroke
      c.stroke(shape)
    }
  }
  function stroke(d, width=1, color=ink) { path(d, null, width, color) }
  function wash(d, color) { path(d, color, 0) }
  function dot(x,y,rx,ry,color=ink,angle=0) {
    c.beginPath()
    c.ellipse(x,y,rx,ry,angle,0,2*Math.PI)
    c.fillStyle = color
    c.fill()
  }
  function shade(x,y,X,Y,...stops) {
    const g = c.createLinearGradient(x,y,X,Y)
    for (let i=0;i<stops.length;i++) g.addColorStop(i/(stops.length-1), stops[i])
    return g
  }
  function blush(x,y,r) {
    const g = c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,'#cc4d31a3')
    g.addColorStop(.55,'#de56375f')
    g.addColorStop(1,'#cf543100')
    dot(x,y,r,r,g)
  }
  function hinge(x,y,angle,dx=0,dy=0) {
    c.save()
    c.translate(x+dx,y+dy)
    c.rotate(angle)
    c.translate(-x,-y)
  }
  // A scraped wash, a few fibres cut through each stroke.
  function dry(x,y,width,length,angle,color,n=16) {
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.fillStyle=color
    for (let i=1;i<=n;i++) {
      const dx=(i*.618034%1-.5)*width, dy=(i*.41421356%1-.5)*length*.68
      const w=width/n*(.5+i*.179%1), h=length*(.14+i*.416%1*.37)
      c.beginPath()
      c.moveTo(dx,dy-h)
      c.lineTo(dx-w,dy+.2*h)
      c.lineTo(dx+.06*w,dy+h)
      c.lineTo(dx+.35*w,dy-.28*h)
      c.fill()
    }
    c.restore()
  }
  return {ink,black,path,stroke,wash,dot,shade,blush,hinge,dry,blink:neighborBlink}
}
