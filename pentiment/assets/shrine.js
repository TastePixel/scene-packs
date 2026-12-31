import { Draft } from '../core/drawing.js'
import { iconHead, ringlets } from './icons.js'
import { quillText } from './ink-text.js'

export function drawChapel(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,line:L,fill:F,grad:G,spot:S,within,wash}=Draft.pen(c,'#30241d')
  const r=Draft.random(o.seed??72)
  const frame='M112 44Q125 -4 243 0Q630 13 928 0L1001 434L86 432Q28 431 2 454Z'
  P(frame,'#dfb34f',3)
  for(const [dx,dy,sx,sy,col] of [[3,3,.994,.982,'#ad9962'],[10,8,.98,.957,'#382c25'],[15,13,.97,.936,'#b1a38a'],[18,17,.963,.918,'#49362b']]){
    c.save();c.translate(dx,dy);c.scale(sx,sy);P(frame,col,2);c.restore()
  }
  const interior='M127 54Q142 9 237 18Q622 26 912 19L973 410Q649 415 112 411Q49 410 25 420Z'
  P(interior,G(132,42,860,362,'#2a211c','#553d33','#62443a','#533c31'),2)
  within(interior,()=>{
    F('M142 0H662V337H88Z',G(158,32,614,22,'#332820','#695044','#665448','#49352a'))
    F('M647 6H952V338H647Z','#745442')
    L('M645 0L649 332M93 333L970 317',5)
    for(let j=0;j<7;j++){
      let x=87
      const y=j*49+13
      for(let k=0;k<5;k++){
        const w=94+Math.floor(r()*69)
        if(x+w>643)break
        P('M'+x+' '+y+'l15 -6 '+(w-19)+' 4 2 47 -'+(w-17)+' 3 -11 -11Z',j%2?'#24170b1a':'#e3cba515',1.8,'#37291fa8')
        x+=w
      }
    }
    for(let j=0;j<4;j++){
      let x=46-(j%2)*34
      for(let k=0;k<14;k++){
        const w=68+r()*24
        P('M'+x+' '+(338+24*j)+'l9 -8 '+(w-22)+' 1 10 8 -6 11 -'+(w-21)+' 0Z',k%2?'#49362a':'#624937',1.4)
        x+=w
      }
    }
    P('M417 42L531 54L522 218L409 190Z','#593b20',2)
    P('M435 58L517 70L509 189L422 175Z','#8d7039',2)
    S(467,137,27,25,'#594822');S(467,137,24,22,'#bd8b35')
    L('M437 125Q449 107 480 142T498 155M451 137L485 115M469 106L473 156',3,'#655129')
    P('M737 112L781 84L836 101L843 196L736 194Z','#422d21',3)
    P('M730 112L768 74L788 77L852 111L832 116L786 98Z','#5b4032',2)
    for(let i=0;i<9;i++)L('M776 175q'+(r()*55-22)+' -35 '+(r()*52-29)+' -50',2.4,'#746637')
    for(const [x,y,w,h] of [[124,264,93,116],[342,295,105,87],[728,243,187,96]]){
      P('M'+x+' '+y+'h'+w+'v'+h+'h-12v-'+(h-14)+'h-'+(w-25)+'v'+(h-9)+'h-13Z','#442e23',3)
      P('M'+x+' '+y+'l21 -16h'+(w-7)+'l-13 17Z','#755542',2)
    }
    F(interior,G(84,332,308,400,'#130e0988','#3720110c','#150f0500'))
    wash(840,156,239,'#ffb64c8a')
    wash(220,198,144,'#f4813957')
  })
  c.restore()
}
export function drawVotive(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,spot:S,wash,grad:G}=Draft.pen(c)
  const t=Draft.tau*(o.time??0)/11
  S(0,1,16,4,'#50311c')
  P('M-6 0L-7 -30Q0 -27 7 -30L6 0Z','#c8894b',1.5,'#643815')
  c.translate(0,-35)
  c.rotate(.18*Math.sin(t*9)+.1*Math.cos(t*16))
  wash(0,-2,40+4*Math.sin(t*7),o.colors?.shine??'#ffab27a8')
  P('M0 4Q-9 2 0 -12Q10 1 0 4Z','#ffb505',.7,'#ffea45')
  S(0,0,2,3,'#fff77c')
  c.restore()
}
export function drawShrineFigure(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,line:L,fill:F,grad:G,spot:S}=Draft.pen(c,'#241a17')
  const t=(o.time??0)*Draft.tau/11,w=Math.sin(t*3)
  if(o.seed===1){
    P('M-16 34L-25 148L-34 175L-8 175L-1 107L24 153L18 175L43 175L39 154L24 54Z','#474840',2)
    P('M-18 32L16 27L37 109L-38 108Z','#934d3c',2)
    P('M-21 16L-40 29L-38 82L-23 84L-10 48L-7 73L18 78L15 30L30 63L19 80L35 91L50 58L30 19L0 11Z',G(-12,19,20,65,'#88715b','#655449'),2)
    P('M22 79L36 85L30 100L19 96Z','#aa8569',2)
    L('M-19 20L-15 38M15 17L-2 31M-16 35L3 36M-7 78L22 83',2)
    ringlets(c,0,0,1)
    iconHead(c,-4,1,.85,false,.1*w,t)
  }else{
    const seated=o.seed===2
    if(seated)c.scale(1.04,.78)
    const robe=seated?'#66484b':'#cbb6a0'
    P('M-28 4Q-33 -24 5 -24Q29 -24 29 16L40 40Q49 76 46 119L51 170L-55 170L-48 88L-56 48Z',G(-47,0,42,65,'#ad9e91',robe,seated?'#432d32':'#a58c74'),2.2)
    P('M-31 -3Q-23 -22 4 -20L29 -4L22 34Q-3 56 -28 24L-25 -4Q0 -11 17 -4Q8 -12 -31 -3Z',seated?'#c09e90':'#dec9ae',1.4)
    iconHead(c,0,1,.98,seated,.05*w,t)
    P('M-26 0Q-7 -15 19 -6L22 1Q26 -19 6 -19Q-16 -20 -26 0Z','#ddc8ad',1.3)
    P('M-22 6Q-11 22 12 18L22 4Q22 27 5 31Q-22 31 -22 6Z','#c9b5a0',1.1)
    L('M-26 -6L12 -16 M-32 20Q-23 52 6 47L24 34M-35 82Q-24 121 1 112Q28 108 32 91M-40 117Q-10 157 32 127M-26 127L-31 159L20 159L25 132',1.4,'#3f2b28')
    P('M-2 64L-7 41Q-3 35 1 39L6 61Z','#c7926f',1.2)
    P('M-37 37Q-67 60 -49 78L-4 66L-8 49L-32 59 M31 27Q57 56 32 79L1 65L3 42L24 55',robe,1.8)
  }
  c.restore()
}
export function drawBlessing(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,line:L,grad:G}=Draft.pen(c)
  P('M2 5L252 5L250 52L260 94L252 73L-4 73Z',G(0,4,0,77,'#d7b886','#fff2d2','#fffbe7','#e9cda3'),2,'#65432e')
  P('M90 -6H173V8H89Z','#7c6451',1.7)
  quillText(c,'Gertrude',100,5,61,12,'#f9efd4','Georgia,serif','normal')
  const lines=['Bless you, Andreas. Maybe I’ll see you','by the shrine of Saint Satia one of','these days.']
  lines.forEach((s,i)=>quillText(c,s,13,25+17*i,[224,210,64][i],14,'#492914','Georgia,serif','italic bold'))
  L('M103 45L171 45',1.4,'#a63424')
  P('M79 51h9v8h-9Z','#aa3d2b',0)
  c.restore()
}
export function drawManicule(c,o={}){
  c.save()
  Draft.place(c,o)
  const {paint:P,line:L}=Draft.pen(c,'#43281d')
  c.rotate(.012*Math.sin((o.time??0)*Draft.tau*2/11))
  P('M-4 275L-3 8Q0 -5 3 8L5 262C10 258 13 251 20 257L14 278L-8 307Q-27 310 -40 288L-43 274Q-40 267 -36 274L-31 282L-35 267Q-34 259 -28 262L-21 278L-25 260Q-22 252 -16 259L-10 274Z','#efd5b9',3.2)
  L('M0 4L0 264M-32 286Q-20 274 -5 282M-27 301Q-26 288 -14 286',1.1,'#ae6042')
  c.restore()
}
