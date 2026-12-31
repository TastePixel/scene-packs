import { Draft } from '../core/drawing.js'

// Miniature heads are centred on the bridge of the nose.
export function iconHead(c,x,y,size=1,flip=false,angle=0,t=0,beard=false){
  c.save()
  c.translate(x,y)
  c.scale(flip?-size:size,size)
  c.rotate(angle)
  const {paint:P,line:L,fill:F,spot:S,grad:G}=Draft.pen(c,'#231914')
  const skin=G(-11,0,17,7,'#f8ecd4','#ebc398','#d58764')
  P('M-13 -15Q-8 -23 6 -20Q22 -18 15 -1Q20 -6 18 2Q17 6 12 6L6 14L-4 19Q-12 20 -13 10Q-17 -2 -13 -15Z',skin,1.6)
  S(5,6,6,3,'#ca452644')
  S(-12,5,2.5,2,'#d56a4a90')
  F('M-13 -3Q-11 -9 -7 -6L-6 -4Q-11 -6 -13 -3M-4 -3Q1 -11 8 -6L10 -3Q4 -7 -4 -3','#36251e')
  const blink=Math.pow(Math.max(0,Math.cos(t*3+.7)),55)
  for(const [dx,n] of [[2,1],[-11,.57]]){
    c.save()
    c.translate(dx,0)
    c.scale(n,1)
    if(blink<.65){
      P('M-5 1Q-1 -3 5 0Q2 4 -5 1','#fff4d7',.8)
      S(-2,.8,1.6,1.7,'#1f1718')
    }
    L('M-5 1Q0 -4 6 1M-5 4L-1 5',1)
    c.restore()
  }
  L('M-6 -3L-10 6L-6 7L-3 6 M-11 11Q-8 9 -4 11L0 10 M-9 13L-6 13 M14 -1L12 4',1.1)
  if(beard){
    P('M-13 8Q-20 25 -4 35Q8 33 13 19L15 5Q9 9 6 6L-4 7L-7 9Q-15 5 -13 8Z','#dfd5c3',1)
    L('M-12 11Q-11 17 -15 19M-10 15Q-4 22 -9 25 M-2 14Q3 21 -2 24M4 11Q12 18 4 24M9 12L12 11M-3 26Q-2 28 -6 31',.8,'#96806e')
    L('M-10 11Q-7 13 -3 11',1.6)
  }
  c.restore()
}

export function iconHand(c,x,y,angle,scale=1){
  c.save()
  c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
  const {paint:P,line:L}=Draft.pen(c,'#251a17')
  P('M-6 2Q-10 -6 -9 -16L-10 -29Q-9 -32 -7 -30L-5 -20L-6 -34Q-5 -37 -3 -34L-1 -21L-1 -36Q1 -38 2 -34L3 -21L5 -32Q7 -34 8 -30L7 -12Q13 -21 15 -18Q16 -17 12 -11L7 0Z','#efc598',1.3)
  L('M-6 -16L2 -14M7 -12L2 -8M-7 -20L-6 -16 M-2 -20L-2 -17M2 -21L2 -18',.7)
  c.restore()
}
export function ringlets(c,x,y,scale=1){
  c.save()
  c.translate(x,y);c.scale(scale,scale)
  const {paint:P,line:L,grad:G}=Draft.pen(c,'#241917')
  P('M-15 9Q-24 0 -18 -6Q-21 -14 -12 -19Q-7 -27 9 -21Q16 -21 18 -8Q21 0 30 5Q36 9 30 14Q32 22 19 25L1 23Q16 17 10 11Q15 6 9 2L6 -8Q2 -17 -10 -13Q-17 -10 -15 9Z',G(-17,-15,16,17,'#a05d2b','#ebbd72','#835125'),1.65)
  L('M-17 -8Q-9 -27 7 -16Q12 -13 12 -7Q11 -1 20 3Q28 7 24 13Q30 18 20 21M-11 -18Q5 -25 13 -14Q15 -5 23 -1M5 -12Q13 -6 9 -2M13 7Q22 11 18 15L13 21',1.2)
  L('M-11 -15L-4 -17M17 0Q26 5 28 11M15 6Q22 10 21 17',1,'#fee2a3')
  c.restore()
}
