import { workshopPen } from './workshop-pen.js'
import { workshopHead } from './workshop-heads.js'
import { workshopCostume } from './workshop-costumes.js'

// Grip at (0,0). Garments use a foot anchor; detached tools use the grip as their origin.
const workshopPatterns = [
  null,
  {hem:228,neck:[-5,-73],elbow:[-88,-5],far:[44,-2],hand:[83,-23],staff:[22,-13,.446,172],cloth:'#b65749',sleeve:'#677e83',wool:'#a39980'},
  {hem:249,neck:[4,-55],elbow:[-95,11],far:[58,17],hand:[104,-21],staff:[24,0,.506,178],cloth:'#705748',sleeve:'#d6c69d',wool:'#a99a81'},
  {hem:254,neck:[-1,-57],elbow:[-92,-1],far:[58,21],hand:[98,-10],staff:[29,-3,.492,161],cloth:'#586b78',sleeve:'#655952',wool:'#a59c88'},
  {hem:252,neck:[5,-46],elbow:[-77,-1],far:[59,15],hand:[93,-3],staff:[25,-4,.502,167],cloth:'#ac6651',sleeve:'#bb674b',wool:'#ce6047'},
  {hem:231,neck:[-1,-73],elbow:[-89,-22],far:[36,3],hand:[77,-3],staff:[30,-9,.471,177],cloth:'#887663',sleeve:'#7e6d5e',wool:'#ce8b2c'}
]
function workshopMotion(p,i) {
  const a=workshopPatterns[i], r=p.rad
  const pull=Math.sin(7*r+i*.82)-Math.sin(i*.82)
  const counter=Math.sin(7*r+i*.82+.97)-Math.sin(i*.82+.97)
  const sway=Math.sin(4*r+i*.72)-Math.sin(i*.72)
  const arc=-.072*pull
  const farArc=.116*counter
  const [ex,ey]=a.elbow,[fx,fy]=a.far,[hx,hy]=a.hand
  const cos=Math.cos(arc),sin=Math.sin(arc)
  const x=ex*(1-cos)+ey*sin,y=ey*(1-cos)-ex*sin
  const u=fx+(hx-fx)*Math.cos(farArc)-(hy-fy)*Math.sin(farArc)
  const v=fy+(hx-fx)*Math.sin(farArc)+(hy-fy)*Math.cos(farArc)
  return {a,pull,counter,sway,arc,farArc,x,y,u,v}
}

function workshopArms(p,i,m,cloth,skin) {
  const {ink,paint:w,line:l,fill:f,grad:g,pivot,hinge,end,scuff,glow}=p
  const {a,arc,farArc}=m
  const [ex,ey]=a.elbow,[fx,fy]=a.far,[hx,hy]=a.hand
  const shirt=i===4?'#b8674c':i===2?'#ebdfbe':i===5?'#e8b642':i===3?'#a59b87':'#76868b'
  const cuff=i===3?'#d5c9b2':i===4?'#c97751':i===5?'#e7b43c':'#e1d5b7'
  const trim=i===4?'#a34830':'#4b4234'
  const sleeve=a.sleeve
  const fore=g(37,-32,55,19,'#574537',shirt,shirt,'#a5866a')
  const handPigment=g(-8,-15,36,8,'#be6b4d',skin,'#f6d8ae','#cc8962')
  // Distant shoulder and elbow. Rotating only the forearm keeps the seam at the joint.
  pivot(fx,fy,0,(fx-8)/43,(fy+59)/68)
  w('M-41 -61L-29 -68Q-21 -54 -8 -48Q-2 -40 12 -29L14 -6Q14 13 -5 12Q-13 9 -18 -4L-36 -31Z',fore,2.45)
  f('M-26 -47L-13 -34L-22 -32L-30 -35ZM-29 -25L-10 -12L-18 -8L-17 -3L-5 9L-17 2Z','#382d255a')
  l('M-31 -45L-21 -38L-13 -36M-33 -34L-20 -28L-6 -29M-25 -21L-14 -14L-5 -14',1.2)
  if(i!==4)w('M-42 -60L-34 -66L-22 -51L-15 -34L-25 -30L-38 -34Z',cloth,1.62)
  end()
  hinge(fx,fy,farArc)
  pivot(hx,hy,Math.atan2(hy-fy,hx-fx),Math.hypot(hx-fx,hy-fy)/61,1)
  w('M-75 -3Q-59 -19 -34 -14L-3 -12L-3 11L-32 16Q-76 21 -75 -3Z',g(-48,-16,-39,18,shirt,cuff,cuff,'#735542'),2.23)
  f('M-64 10L-43 0L-56 14ZM-48 -14L-31 -4L-41 -3L-29 14L-39 15ZM-27 -14L-21 -7L-13 -7L-20 -3L-18 13L-24 14Z','#392b236f')
  w('M-27 -13L-3 -12L-2 11L-26 14Z',cuff,1.62)
  l('M-49 -14Q-55 2 -41 14M-31 -14L-24 -3L-25 14M-13 -10L-11 9',1.42,trim)
  scuff(-56,1,16,22,-.33,'#f6eac545')
  end()
  pivot(hx,hy,i===1?-.23:i===2?-.28:.12)
  w('M-12 -10L2 -11Q11 -17 8 -26Q11 -30 14 -25Q19 -19 15 -13L25 -13L32 -20Q37 -23 40 -20L32 -7Q38 -9 38 -5L28 3L14 9L-10 12Z',handPigment,1.92)
  f('M13 -16L16 -11L31 -14L26 -9L35 -8L20 -2L13 -5L9 4L10 -5Z','#aa553a87')
  l('M31 -7L14 -3L7 -4M16 -11L12 -8L11 -4M24 -13L15 -8M7 -6L4 -8M14 5L23 6M30 -8L24 -7L29 -12M37 -20L34 -17',1.1)
  glow(-2,-1,8,'#ea826247')
  end()
  end()

  // Near shoulder and hanging sleeve.
  pivot(ex,ey,0,(-ex-34)/50,(ey+69)/64)
  w('M-18 -12L19 -67Q33 -81 47 -65Q54 -58 48 -41L29 -6L27 14L-1 16Q-22 12 -18 -12Z',g(17,-70,39,3,'#362d2b',sleeve,sleeve,'#392f28'),2.6)
  f('M-8 -10L16 -23L0 -12L11 -12L8 -4L15 -1L1 6ZM27 -53L33 -43L26 -40L27 -13L16 -4L24 -31Z','#23191b69')
  f('M9 -50L22 -66L17 -43L12 -34L16 -37L4 -18ZM-10 -2L-3 3L-7 11L2 11L-11 15Z','#e9dcbc44')
  if(i===2||i===4||i===3){
    w('M13 -59L25 -74L40 -73Q60 -62 47 -41L34 -27L14 -34Z',i===2?cloth:'#d2c09c',1.97)
    f('M17 -56L32 -69L19 -47L34 -54L18 -34ZM19 -34L32 -41L44 -39L47 -34L38 -26Z','#45302d9b')
    l('M19 -64L32 -72L46 -67M39 -62Q30 -44 17 -40M26 -39L26 -33',1.7)
    if(i===3)l('M19 -61L18 -43L13 -39M21 -59L21 -43L16 -39',2)
  }
  l('M7 -33L18 -21L25 -20M14 -18L24 -13M1 -15L17 -12L28 -1M3 1L14 5',1.35)
  scuff(13,-25,21,21,.35,'#faf1d636')
  end()
  hinge(ex,ey,arc)
  pivot(-27,7,Math.atan2(7-ey,-27-ex),Math.hypot(-27-ex,7-ey)/63,1)
  w('M-79 -8Q-71 -23 -44 -17L-2 -11L4 13L-27 18L-61 16Q-84 10 -79 -8Z',g(-47,-19,-43,19,'#423130',sleeve,sleeve,'#46372e'),2.3)
  f('M-69 10Q-63 -9 -44 -16L-54 -3L-55 -6L-58 12ZM-43 16L-46 11Q-30 7 -32 -14L-24 -13L-26 -5L-22 -7L-26 5L-38 12L-30 15Z','#3c2d276c')
  w('M-29 -14L-5 -12L-1 14L-21 17Q-36 0 -29 -14Z',i===5?'#e4b242':i===3?sleeve:i===4?'#af6044':'#ece1c0',1.88)
  l('M-48 -17Q-58 2 -44 15M-39 -11L-47 -3L-48 9M-24 -14L-26 -10L-25 1L-19 15M-12 -9L-11 10',1.56)
  f('M-65 -6L-52 -14L-62 -2L-61 7L-68 2ZM-24 -10L-14 -3L-17 -2L-23 8Z','#fbf0d34a')
  scuff(-43,-2,15,19,.39,'#d2b0925e')
  end()
  // Four overlapping fingers follow the spindle grip.
  w('M-33 3L-25 4L-17 -8L-11 -13L-5 -13L2 -11L8 -11Q12 -8 7 -6L11 -4Q12 -1 8 0L10 3Q10 6 6 6L6 9Q5 12 1 10L-6 7L-15 7Q-20 15 -31 13L-35 11Z',g(-12,-12,-15,12,'#fae1c2',skin,'#d6815f'),2)
  f('M-14 -9L-15 -3L-18 -3L-16 -8ZM-5 -3L6 3L6 1L4 6L-1 4L-9 3L-14 1L-9 -1Z','#a7563777')
  l('M-9 -8L0 -7L7 -5M-10 -4L-1 -2L8 1M-9 1L-6 1L6 6M-18 -3L-17 -5M-17 2L-14 0M-5 7L-2 7',1.26)
  end()
}

function workshopSpinner(ctx,opts,i) {
  const p=workshopPen(ctx,opts,0,workshopPatterns[i].hem)
  const m=workshopMotion(p,i)
  const {a,sway,pull}=m
  const skin=opts.colors?.skin??'#efb08b', cloth=opts.colors?.cloth??a.cloth
  workshopCostume(p,i,cloth,skin)
  workshopArms(p,i,m,cloth,skin)
  p.pivot(a.neck[0]+.94*sway,a.neck[1]+.61*pull,.044*sway+.022*pull)
  workshopHead(p,i,skin)
  p.end()
  p.end()
}
export function drawWorkshopBlonde(c,o={}){workshopSpinner(c,o,1)}
export function drawWorkshopClara(c,o={}){workshopSpinner(c,o,2)}
export function drawWorkshopBlue(c,o={}){workshopSpinner(c,o,3)}
export function drawWorkshopRed(c,o={}){workshopSpinner(c,o,4)}
export function drawWorkshopOchre(c,o={}){workshopSpinner(c,o,5)}

function workshopTool(c,o) {
  const p=workshopPen(c,o)
  const i=workshopPatterns[o.seed]?o.seed:1
  const m=workshopMotion(p,i)
  const [x,y,a,len]=m.a.staff
  const angle=a+.025*m.sway
  return {p,m,x,y,len,angle}
}
export function drawWorkshopDistaff(c,o={}) {
  const {p,m,x,y,len,angle}=workshopTool(c,o)
  const {paint:w,fill:f,line:l,grad:g,pivot,end,scuff}=p
  pivot(x,y,angle,1,len/175)
  const wool=o.colors?.wool??m.a.wool
  w('M-3 5L-2 -165L2 -164L3 5Z','#a47a4d',1.85)
  w('M-16 -69L-21 -75L-25 -99Q-27 -113 -16 -128L-18 -136L-11 -141L-12 -152L-7 -159L-9 -168Q-9 -174 1 -179Q11 -177 10 -169L8 -159L15 -150L12 -140L18 -135L16 -125Q28 -109 23 -94L19 -80L12 -68L9 -64L2 -68L-6 -62L-9 -68Z',g(-23,-98,23,-123,'#56473d',wool,'#f3dbc0',wool,'#574337'),2.55)
  f('M-24 -103L-19 -108L-18 -96L-13 -115L-13 -123L17 -126L19 -117L12 -109L20 -112L23 -99L18 -94L11 -96L14 -89L0 -82L-5 -91L-8 -83L-17 -77Z',wool)
  f('M-23 -100L-13 -94L-7 -97L-2 -93L3 -108L6 -101L17 -104L5 -98L-10 -94L-10 -92L-20 -92ZM-10 -79L2 -72L7 -66L12 -79L20 -85L9 -83L4 -77L-12 -85Z','#41261d6f')
  f('M-17 -115L-12 -115L-17 -97L-19 -98ZM6 -115L14 -124L18 -118L13 -119L11 -114L18 -112L9 -112ZM-9 -73L0 -66L-6 -65L-8 -70Z','#fff6e667')
  l('M-7 -160L7 -158M-4 -176L0 -162L0 -173M-13 -147L11 -144M-17 -137L15 -133L14 -127L-16 -132M-12 -148L10 -136M-10 -141L13 -148M-12 -126L12 -124M-1 -90Q16 -101 17 -110M-17 -99L-12 -85L-6 -81M-4 -65L-5 -61M2 -66L2 -61M18 -71L16 -65',1.7)
  l('M-13 -140L13 -152M-10 -144L8 -141M-15 -135L0 -127L14 -128',1.65,'#eae3cf')
  scuff(-15,-94,13,31,.06,'#f3e8c784',26)
  scuff(13,-79,17,22,-.4,'#fff7dd83',26)
  scuff(10,-112,14,36,.23,'#47221d47',27)
  end()
  end()
}
export function drawWorkshopThread(c,o={}) {
  const {p,m,x,y,len,angle}=workshopTool(c,o)
  const {penLine,end}=p
  const wool=o.colors?.wool??m.a.wool
  const u=m.u+20,v=m.v-6
  const d=len*.45, xx=x+d*Math.sin(angle)+10, yy=y-d*Math.cos(angle)
  penLine(xx,yy,u,v,3.9)
  penLine(xx,yy,u,v,1.43,wool)
  penLine(m.x+7,m.y-3,u,v,4.35)
  penLine(m.x+6,m.y-3,u,v,1.67,wool)
  end()
}
export function drawWorkshopSpindle(c,o={}) {
  const {p,m}=workshopTool(c,o)
  const {paint:w,fill:f,line:l,grad:g,pivot,end,penLine}=p
  const wool=o.colors?.wool??m.a.wool
  pivot(m.x,m.y,-.041*m.counter+.02*Math.sin(10*p.rad))
  w('M-5 -12L0 -21L5 -11Z','#e8d5a7',1.8)
  w('M-3 9L3 10L3 98L0 103L-3 98Z','#af8351',2.1)
  l('M.2 12L.6 96',1.15,'#f8d499')
  w('M-3 24Q-11 42 -6 64L2 72Q14 57 5 25Z',g(-9,45,11,44,'#3e2e19',wool,'#fff0c8',wool,'#402b18'),2.3)
  for(let j=0;j<7;j++){
    const y=28+j*5+Math.sin(22*p.rad+j*.8)*.8
    const w=4.7+2*Math.sin(j*.5)
    penLine(-w,y,w,y+3,1.6)
  }
  w('M-12 74L-9 68L8 68Q16 73 10 80L4 84L-7 83L-12 78Z',g(-10,76,10,71,'#715236','#f7dc9b','#a78253','#ebcb92'),2.25)
  l('M-10 75L4 75M-4 78L6 78M-8 65L4 65',1.22)
  f('M-1 68L4 68L5 83L3 83Z','#ffefd991')
  end()
  end()
}
