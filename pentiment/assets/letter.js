import { Draft } from '../core/drawing.js'

// Compact broad-nib alphabet. Each glyph carries its own advance in pen units.
const chanceryLetters=(()=>{
  const stem='M0 4L4 0L7 3L6 12L9 14L6 17L2 14L3 5Z'
  const arc='M5 5L11 0L15 3L14 12L16 14L13 17L10 14L11 5L9 3L6 7Z'
  const staff='M2 1L1 -4L6 -8L10 -7Q4 -7 6 1L5 12L8 14L5 17L1 14Z'
  const round='M2 4L9 0L15 4L14 13L7 17L1 13ZM6 2L5 12L10 15L11 5Z'
  return {
    a:[16,'M1 4L7 0L14 3L13 12L16 14L13 17L9 14L6 17L0 13L3 8L10 6L10 5L4 3L2 6ZM6 9L4 12L8 14L10 12L10 7Z'],
    b:[16,staff+' M5 5L11 0L15 4L14 13L6 17L4 14L10 14L11 6L8 4L5 7Z'],
    c:[13,'M1 4L9 0L13 2L10 5L5 3L5 12L9 14L14 11L8 17L1 13Z'],
    d:[16,'M0 -4L6 -8Q5 -6 15 2L14 13L7 17L1 13L2 5L9 1Q3 -5 0 -4ZM6 3L5 12L10 15L11 5L9 2Z'],
    e:[14,'M1 5L8 0L14 4L5 11L9 14L14 11L8 17L1 13ZM5 3L5 9L10 5Z'],
    f:[11,'M2 4Q1 -9 11 -9L16 -7L13 -4Q8 -9 7 -5L6 2L13 1L11 4L6 4L5 15L1 23L2 5L-2 6Z'],
    g:[16,'M2 4L9 0L17 2L14 5L13 16Q12 27 1 22L1 19L5 18Q2 22 7 22Q12 20 9 14L6 17L1 13ZM6 2L5 12L8 14L10 12L10 5Z'],
    h:[16,staff+' M5 5L11 0L15 3L14 14Q12 23 6 23Q11 20 10 14L11 6L8 4L5 7Z'],
    i:[8,stem+' M3 -2L10 -8L11 -6Z'],
    j:[8,'M0 3L5 0L7 4L6 16Q4 24 -4 22Q3 21 2 14L3 5ZM3 -2L10 -8L11 -6Z'],
    k:[15,staff+' M5 5L11 0L15 3L7 8L14 14L16 13L12 18L5 10L5 8L10 5L9 3Z'],
    l:[8,staff],
    m:[24,stem+arc+' M14 4L20 0L24 3L23 12L25 14L22 17L19 14L20 5L18 3L14 7Z'],
    n:[16,stem+arc],o:[16,round],
    p:[16,'M0 4L5 0L6 4L11 0L16 4L14 13L6 17L2 24L2 5ZM6 6L6 13L10 15L11 5L9 3Z'],
    q:[16,round+' M10 12L14 12L14 24L10 20Z'],
    r:[13,stem+' M6 4L10 0L15 2L12 5L9 4L5 7Z'],
    s:[14,'M1 5Q3 -1 10 1L15 0L10 4L5 3L4 5L7 8L10 6L14 10L13 13L6 17L0 15L4 12L11 14L8 9L5 11Z'],
    t:[11,'M-1 4L8 -4L7 1L13 1L11 4L7 4L6 12L10 14L13 12L8 17L2 14L3 4Z'],
    u:[16,'M0 4L4 0L7 3L6 12L8 14L11 11L11 3L15 0L14 12L17 14L13 17L10 14L6 17L2 14L3 5Z'],
    v:[15,'M0 3L4 0L7 3L6 12L10 14L11 6L8 3L13 0L15 4L14 12L6 17L2 14L3 5Z'],
    x:[15,'M0 3L4 0L9 6L14 0L15 4L10 8L14 14L17 13L12 17L6 10L2 17L0 14L5 8Z'],
    y:[15,'M0 3L4 0L7 3L6 12L10 14L11 6L8 3L13 0L15 4L14 14Q13 27 0 22L0 20Q12 25 10 15L6 17L2 14L3 5Z'],
    z:[14,'M0 4L5 0L14 2L6 11Q18 10 12 19Q9 25 -1 22L0 19Q10 25 10 16Q8 13 1 16L9 5Z'],
    A:[28,'M0 1Q11 -12 17 -3L24 -11Q19 -1 24 11L27 11L22 16L17 14L15 7L11 11L13 14L8 18L6 15L0 14L7 8L10 9Q13 5 8 2ZM14 1L10 7L15 5Z'],
    M:[49,'M-2 7Q1 -9 15 -8L23 -4L28 -8L34 -3L41 -6L45 -2L40 2L40 10L48 12L41 17L33 12L33 0L29 -2L28 11L33 14L26 17L21 12L22 1L17 0L16 16L0 14Q5 5 12 6L14 -2Q2 -5 -2 7Z'],
    '.':[7,'M0 14L4 11L7 14L3 17Z'],',':[7,'M0 14L4 11L7 14L0 21L2 17Z'],
    "'":[6,'M0 0L4 -6L6 -4Z'],':':[8,'M1 14L5 11L8 14L4 17Z M1 5L5 2L8 5L4 8Z'],
    ' ':[7,'']
  }
})()
export function rubric(c,text,x,y,width,height,tone='#4d3020',red='#bd2018'){
  const letters=[...text].map(k=>[k,chanceryLetters[k]??chanceryLetters[k.normalize('NFD')[0].toLowerCase()]??chanceryLetters[' ']])
  const units=letters.reduce((sum,[k,[w]])=>sum+w+.65,0)
  c.save()
  c.translate(x,y)
  c.scale(width/units,height/16)
  for(const [k,[w,d]] of letters){
    if(d){
      c.fillStyle=k==='M'||k==='A'?red:tone
      c.fill(Draft.shape(d),'evenodd')
      if(k==='é'||k==='ê')c.fill(Draft.shape('M5 -2L12 -8L13 -6Z'))
    }
    c.translate(w+.65,0)
  }
  c.restore()
}

