import { Draft } from '../core/drawing.js'

// A pollarded orchard tree. Vary the crown and fruit without changing the silhouette bounds.
export function drawTree(ctx, opts = {}) {
  const random = Draft.random(opts.seed ?? 481)
  const { ink='#24271a', bark='#795338', leaf='#576537', light='#939a51', fruit='#ae492f' } = opts.colors ?? {}
  ctx.save()
  Draft.place(ctx, opts)
  const { paint, line, grad, spot, at } = Draft.pen(ctx, ink)
  const trunk = grad(-30,0,31,0,'#392d21',bark,'#957755',bark)
  function crown(x, y, scale) {
    at({x,y}, random()*.4-.2, () => {
      paint('M-3 3C-36 12-53-9-50-31Q-72-54-46-79Q-47-112-17-114Q5-146 26-115C53-116 62-82 50-71Q69-48 48-26Q48 6 14-3Z',
        grad(-36,-102,35,-5,light,leaf,'#384528'),2.1)
      for (let i=0;i<23;i++) {
        const u=random()*2-1
        const v=(random()*2-1)*Math.sqrt(1-u*u)
        at({x:41*u,y:-60+v*49}, random()*2-1, ()=>{
          line('M-8 2Q-4-7 5-9 M-3 5Q4-5 8-5',1.4,i%3?'#313f26ba':'#d4c27eab')
          if(i%6===1) {
            paint('M0-2C-12-7-7 11 0 10C7 9 10-5 0-2Z',fruit,1.2)
            line('M0 0Q1-5 6-6',1.1)
            spot(-2,1,1,2,'#fff0a889')
          }
        })
      }
    },scale,scale)
  }
  spot(0,-2,60,6,'#3a351a36')
  crown(6,-171,1.35)
  paint('M-48 0Q-18-9-18-41L-17-113Q-27-151-82-190L-77-198Q-33-181-11-152L0-213L10-210L7-143Q26-157 76-189L85-181Q22-135 14-110L20-28Q25-11 53 1L20-3L2-1L-12-5Z',trunk,2.8)
  line('M-25-6Q-6-28-8-61L-12-121 M-15-143L-48-172 M-1-71Q-8-113 12-129L51-166 M5-38L4-69 M1-26L2-10 M10-70Q7-24 23-10',1.5)
  line('M-4-35L-3-61 M-6-113L-21-152 M12-99L13-76',1.8,'#d5ad75')
  crown(-86,-164,1.15)
  crown(77,-162,1.07)
  crown(-12,-233,1.22)
  ctx.restore()
}
