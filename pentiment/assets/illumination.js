import { Draft } from '../core/drawing.js'
import { rubric } from './letter.js'

export function drawFolioPaper(c,o={}){
  c.save()
  Draft.place(c,o)
  const {grad:G,wash,spot}=Draft.pen(c)
  const paper=o.colors?.paper??'#efdfbc'
  const rnd=Draft.random(o.seed??128)
  c.fillStyle=G(0,0,1920,0,'#c5a475',paper,'#fbeccf','#eeddb9','#e7d5b2',paper,'#dbc18e')
  c.fillRect(0,0,1920,1080)
  c.fillStyle=G(0,0,0,1080,'#83603246','#fff8ed10','#fff4c743','#a36d1e12')
  c.fillRect(0,0,1920,1080)
  for(let i=0;i<250;i++)wash(1920*rnd(),rnd()*1080,10+100*rnd(),i%3?'#9b623610':'#fffde62e')
  for(let i=0;i<4000;i++)spot(rnd()*1920,rnd()*1080,.3+rnd()*1.6,rnd(),i%2?'#62381815':'#fffdef39',rnd()*4)
  c.fillStyle=G(887,0,1015,0,'#89692b00','#82531e08','#75522319','#55442f4f','#43351b9a','#76542838','#815b1d18','#73542800')
  c.fillRect(887,0,128,1080)
  c.fillStyle='#51371846'
  c.fillRect(961,0,3,1080)
  c.restore()
}

export function drawBookScript(c,o={}){
  c.save()
  Draft.place(c,o)
  const {line:L,grad:G}=Draft.pen(c)
  const color=(o.colors?.ink??'#563220').slice(0,7),red=o.colors?.rubric??'#bf190f'
  const rows=[
    ['vous en prie par amour :',618],['écoutez en grande application',713],
    ['de cet entendement subtil',657],['qui est en vous et en grande',693],
    ['diligence. Autrement faute',691],["d'être ainsi disposés tous",612],
    ['ceux qui entendront cela le',668],['comprendront mal.',499],
    ['Maintenant comprenez avec',748],['humilité un exemple simple',681],
    ["emprunté à l'amour mondain",746],['et appliquez le pareillement à',747],
    ["l'amour divin :",379]
  ]
  const rnd=Draft.random(o.seed??53)
  L('M70 0V1080 M829 0V1080 M0 91H960',1.6,'#90583084')
  for(let i=-1;i<16;i++){
    const y=151+i*64
    L('M'+(47+15*rnd())+' '+y+'l800 '+(rnd()-1)*4,1.2,'#935d3380')
    if(i>=0&&i<rows.length){
      const [text,w]=rows[i]
      const tone=G(65,0,758,0,color+'ba',color+'d6',color,color+'cf',color)
      rubric(c,text,69,y-35,w,32,tone,red)
    }
    c.save()
    c.globalAlpha=.036
    c.translate(822,y+26)
    c.scale(-1,1)
    rubric(c,rows[(i+3)%rows.length][0],0,0,692,29,'#684825','#684825')
    c.restore()
  }
  c.restore()
}

export function drawLapis(c,o={}){
  c.save()
  Draft.place(c,o)
  const rnd=Draft.random(o.seed??7186)
  const {grad:G,line:L,spot}=Draft.pen(c)
  c.fillStyle=G(0,0,0,1010,'#132257','#1a2e66','#304e96','#688bde','#3d68af','#275098','#476ab0','#152553')
  c.fillRect(7,7,734,996)
  c.save()
  c.beginPath()
  c.rect(15,18,719,982)
  c.clip()
  for(let i=0;i<74;i++){
    const y=140+i*2.1,dx=rnd()*70
    L('M-32 '+(y+dx)+'Q230 '+(y-530)+' 558 '+(y-276)+'T830 '+y,2+rnd()*20,i%4?'#ced8ed0c':'#080d341c')
  }
  for(let i=0;i<800;i++)spot(732*rnd(),997*rnd(),5+rnd()*65,rnd()*14,i%3?'#10103909':'#f4eeff0c',rnd()-.5)
  for(let i=0;i<4500;i++)spot(728*rnd(),1000*rnd(),.2+1.4*rnd(),rnd(),i%3?'#0503113e':'#e1f5eb4c',rnd()*6)
  c.restore()
  for(const [offset,width,col] of [[7,15,'#211d17'],[7,10,'#c19a3b'],[4,3,'#ffe686'],[10,3,'#221a24'],[15,3,'#0d0d13'],[18,3,'#c2a33a']]){
    c.lineWidth=width
    c.strokeStyle=col
    c.strokeRect(offset,offset,748-offset*2,1013-offset*2)
  }
  for(let j=0;j<4;j++){
    c.save()
    c.translate(j===1||j===2?748:0,j>1?1013:0)
    c.rotate(Math.PI*j/2)
    const len=j%2?1013:748
    for(let i=0;i<350;i++){
      c.fillStyle=rnd()>.5?'#fff9b950':'#17131869'
      c.fillRect(rnd()*len,rnd()*19,rnd()*19,1+rnd()*2)
    }
    c.restore()
  }
  c.restore()
}

export function drawCloudBank(c,o={}){
  c.save()
  Draft.place(c,o)
  const {line:L,paint:P,spot}=Draft.pen(c)
  const rnd=Draft.random(o.seed??30)
  const col=o.colors?.foam??'#e2e7ec'
  c.beginPath()
  c.rect(0,-19,712,100)
  c.clip()
  const wave='M-14 29 Q-4 15 10 26 Q33 34 39 18 C43 6 28 17 27 2 Q28 -7 46 -5 Q60 -12 71 -3 Q86 -2 86 9 Q86 17 69 15 Q60 27 77 30 Q95 29 101 18'
  for(let x=-27;x<770;x+=87){
    c.save()
    c.translate(x,7*rnd()+7)
    c.rotate(rnd()*.16-.08)
    c.scale(.99,.95+rnd()*.45)
    for(let k=0;k<6;k++){
      const x0=37+12*k
      L('M'+x0+' 33q-1 17 16 20',2+rnd()*2,k%3?'#eaa9989c':'#ffefe5aa')
    }
    L(wave,38,'#e1cbd173')
    L(wave,25,'#5d70b8b0')
    L(wave,14,'#31344ec5')
    L(wave,11,col)
    for(let i=0;i<25;i++)spot(92*rnd(),37*rnd(),8*rnd(),1+2*rnd(),i%2?'#fdf9ef36':'#586ba321',rnd())
    c.restore()
  }
  c.restore()
}
export function drawLadder(c,o={}){
  c.save()
  Draft.place(c,o)
  const {line:L}=Draft.pen(c)
  const r=Draft.random(o.seed??33)
  c.rotate((r()-.5)*.44)
  const tone=o.colors?.gold??'#dbb74e'
  for(const pen of [[7,'#78502177'],[4.4,tone],[1.1,'#ffe58f94']]){
    L('M1 0L-1 122 M37 0L36 122',...pen)
    for(let i=0;i<6;i++)L('M-2 '+(9+20*i)+'l41 1',...pen)
    c.translate(-.55,-.65)
  }
  c.restore()
}
export function drawStars(c,o={}){
  c.save()
  Draft.place(c,o)
  const r=Draft.random(o.seed??180),t=(o.time??0)*Draft.tau/11
  const {line:L}=Draft.pen(c)
  for(let i=0;i<43;i++){
    const x=r()*520,y=r()*251
    c.save()
    c.translate(x,y)
    c.rotate(r()*6)
    const q=.55+.45*Math.sin(t*2+i*3.31)
    const b=.6+q*.43
    c.scale(b,b)
    c.globalAlpha*=.48+q*.52
    L('M-10 1L9 -2 M-5 -9L6 8 M-6 9L4 -9 M-1 -4L1 2',1.9+r()*1.2,i%3?o.colors?.gold??'#f7ce54':'#e58d30')
    c.restore()
  }
  c.restore()
}
