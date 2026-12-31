import { Draft } from '../core/drawing.js'
import { gesture } from '../core/motion.js'

// The painter is built around the pelvis. The forearm, boot, cap and face
// use their own rest shapes. No frame depends on an image of the courtyard.
const renderVillagePainter=(()=>{
  const {tau,point,offset,lerp,ease,hinge,pen,bones}=Draft
  const skin='#efd1b1',carmine='#973f2f',wine='#541e17'
  const defaults={ink:'#110e0c',coat:'#947967',cap:'#b75c45',hair:'#b98548',tunic:'#b25b46'}
  const blinks=[1.27,4.65,6.06,7.9,10.6]
  // Preserve the painted variations when callers pass the default palette.
  function tone(q,key,base) {
    const color=q.colors[key]
    return color && color!==defaults[key] ? color : (base ?? defaults[key])
  }
  function skeleton(p){
    const {time,stand,lean,foot,reach,palm,shake}=p
    const breath=Math.sin(tau*time*3/11)
    const tilt=lerp(-.207,-.036,stand)-.145*lean-.008*breath
    const root=point(1014-14*stand-20*lean,834-73*stand+.7*breath)
    const base=(x,y)=>offset(root,x,y,tilt)
    const hipL=offset(root,-8,18),hipR=offset(root,14,22)
    const ankleL=point(961,950)
    // Lift the trailing foot off the ground when it slides under the body.
    const ankleR=point(1132-82*foot,938+12*foot-16*Math.sin(Math.PI*foot))
    const kneeL=hinge(hipL,ankleL,85,86,1)
    const kneeR=hinge(hipR,ankleR,92,88,1)
    const neck=base(-4,-101)
    const shoulder=base(27,-84), farShoulder=base(-32,-80)
    const wrist=point(lerp(1018+11*stand,palm.x+29,reach),lerp(shoulder.y+135,palm.y+3,reach))
    const elbow=hinge(shoulder,wrist,67,72,-1)
    const farWrist=point(lerp(980,964,stand)-11*lean,lerp(847,805,stand)+breath)
    const farElbow=hinge(farShoulder,farWrist,55+6*stand,49+16*stand,1)
    return {root,tilt,hipL,hipR,ankleL,ankleR,kneeL,kneeR,neck,shoulder,elbow,wrist,farShoulder,farElbow,farWrist}
  }
  function face(q,p){
    const {paint:P,fill:F,line:L,spot:E,grad:G,wash:W,within:C}=q
    const ink=q.colors.ink ?? defaults.ink
    let blink=1
    for(const t of blinks)blink=Math.min(blink,ease(Math.abs(p.time-t)/.095))
    const gold=G(-53,-65,34,-9,'#694331',tone(q,'hair'),'#d09a57','#785439')
    // Back locks and sideburns stay behind the jaw.
    P('M-52 -54 Q-64 -51 -58 -40 C-57 -33 -69 -32 -62 -21 Q-58 -15 -49 -14 L-42 -8 Q-29 -18 -26 -25 L-23 -42Z',gold)
    L('M-57 -43 C-51 -38 -67 -29 -49 -21 M-60 -31 Q-58 -23 -51 -22',1.25)
    P('M-28 -24 Q-29 -10 -32 -3 L-10 4 6 -9 -5 -40Z',G(-25,-17,-9,-4,'#966047',skin),1.85)
    const head='M-56 -51 Q-48 -66 -29 -66 Q-8 -66 -7 -50 L-7 -39 C-1 -45 4 -42 2 -35 Q1 -27 -10 -26 Q-11 -15 -25 -7 L-31 -5 Q-34 -5 -37 -12 L-42 -19 Q-47 -23 -51 -32 L-54 -39Z'
    P(head,G(-50,-51,-22,-12,'#c9aa88','#f5dfc9','#f1dec3','#cf9d78'),2.05)
    C(head,()=>{
      W(-22,-31,13,'#d9694d81')
      F('M-58 -47 Q-43 -58 -22 -52 L-17 -43 -7 -41 -6 -61 -56 -64Z','#9b624c48')
      F('M-35 -24 L-41 -20 -34 -20 -30 -22Z','#9d59404a')
      F('M-24 -8 L-32 -5 -33 -8 Q-14 -19 -15 -33 L-10 -39 -5 -21Z','#713e302c')
    })
    L('M-6 -35 Q-1 -41 -2 -35 M-6 -34 L-8 -30',1.05)
    F('M-38 -43 Q-32 -53 -24 -51 L-19 -49 Q-28 -49 -36 -41Z')
    F('M-54 -36 Q-53 -43 -46 -42 L-45 -39 Q-51 -40 -54 -35Z')
    if(blink>.17){
      P('M-36 -40 Q-29 -46 -22 -42 Q-25 -35 -32 -35Z','#fff3d7',1.3)
      P('M-51 -34 Q-50 -38 -46 -37 L-42 -30 Q-48 -29 -51 -34Z','#f1deca',1.1)
      E(-32.4+p.stand*1.7,-38.9,2.7,3.5*blink,ink,-.25)
      E(-47.7,-33.9,1.9,2.85*blink,ink,-.36)
      E(-33,-40, .66,.72,'#fbeace')
      F('M-37 -40 Q-31 -47 -20 -43 L-22 -41 Q-27 -44 -37 -39Z')
      L('M-31 -33 Q-24 -35 -22 -39 M-44 -29 L-47 -29',1.1)
    } else L('M-36 -38 Q-31 -34 -22 -42 M-50 -32 Q-48 -29 -43 -32',1.5)
    F('M-37 -43 L-41 -40 -39 -28 -41 -25 -36 -25 -32 -28 -37 -28Z','#c68360')
    L('M-37 -44 Q-42 -41 -40 -37 L-38 -25 Q-38 -23 -32 -26 L-30 -26',1.5)
    F('M-39 -17 Q-34 -18 -30 -21 L-25 -22 -23 -26 Q-25 -19 -34 -16Z')
    L('M-39 -18 L-36 -17 M-27 -24 L-23 -24 M-33 -13 Q-29 -13 -27 -16 M-18 -32 L-14 -35',1.18)
    // Locks in front of the neck, separately inked rather than a single filled head.
    P('M-23 -61 Q-3 -66 4 -53 C9 -48 7 -44 16 -42 Q24 -42 25 -32 Q37 -30 34 -21 Q32 -15 23 -14 C16 -12 27 -2 13 2 Q9 8 -7 4 Q-19 1 -11 -6 C-2 -8 -5 -18 -9 -19 Q-15 -22 -10 -30 C-6 -38 -17 -36 -17 -44Z',gold,2)
    F('M-18 -56 Q-9 -49 -6 -45 C-4 -39 4 -41 4 -33 Q4 -27 11 -27 Q17 -27 18 -17 Q23 -20 20 -25 Q17 -31 10 -33 C6 -46 -5 -44 -6 -57Z','#f0c67b92')
    L('M-12 -54 C-12 -36 -1 -46 1 -34 S15 -31 15 -19 Q20 -10 11 -6 M2 -50 Q1 -42 9 -40 Q18 -38 18 -33 Q19 -28 26 -28 Q34 -24 29 -19 M-10 -29 Q-11 -24 -3 -23 Q8 -21 3 -12 Q-1 -7 -6 -7 Q-11 -5 -8 0 M-8 -1 Q3 5 13 -3 M18 -13 L14 -11',1.46)
    L('M1 -20 Q10 -18 7 -11 M21 -23 L24 -20 M5 1 L9 0',.85,'#63412c')
    // Beret, band, stitched lip.
    P('M-62 -58 C-72 -69 -53 -88 -37 -87 C-28 -87 -25 -81 -12 -84 C2 -86 6 -76 3 -65 Q2 -59 -8 -56 L-22 -55 C-33 -57 -41 -57 -54 -51Z',G(-33,-87,-32,-56,'#ce8570',tone(q,'cap'),'#953729','#67271f'),2.35)
    F('M-59 -74 Q-47 -87 -37 -84 L-26 -81 Q-46 -82 -59 -70Z','#f8be9d74')
    F('M-35 -69 Q-25 -69 -13 -62 L-3 -61 -10 -59 Q-17 -59 -35 -69Z','#482016')
    P('M-69 -46 Q-63 -60 -47 -63 Q-36 -67 -16 -61 Q-3 -58 4 -65 Q11 -68 14 -62 Q13 -52 -8 -54 Q-27 -56 -42 -55 Q-53 -54 -69 -46Z',G(-35,-64,-35,-48,'#ab4d3b',tone(q,'cap','#913524'),'#63241a'),2.1)
    L('M-63 -51 Q-42 -64 -28 -60',1.1,'#d49172')
  }
  function boot(q) {
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-12 -12 Q-2 -10 3 -3 L13 -5 20 10 Q-12 13 -38 12 C-52 11 -49 1 -39 0 L-21 -1Z',G(-37,2,12,1,'#473831','#7e6754','#594839','#8e7560'),2.35)
    F('M-43 5 L-34 1 -19 -1 -9 -11 -13 5 -30 6Z','#483e33')
    L('M-42 11 Q-28 8 18 10 M-23 2 L-19 5 M-13 -6 L-12 9 M3 6 L15 0',1.35)
  }
  function stocking(q,far){
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-17 0 Q-16 -17 2 -15 Q16 -15 16 -1 Q17 13 11 31 L9 83 L-8 85 Q-12 54 -16 32Z',G(-14,0,15,79,far?'#1e3530':'#253933','#426159','#799186','#334943'),2.1)
    F('M-16 6 Q-1 20 -11 65 L-9 81 -2 83 Q-5 50 2 41 Q-3 25 5 12 L-7 2Z','#141c1f46')
    F('M-17 38 L-4 33 -14 41 M-15 45 L-8 45 -13 49 M-12 56 L-2 51 -12 58 M-11 65 L-6 63 -12 69 M-12 73 L-4 70 -10 76 M10 29 L4 33 11 26','#1c2727a6')
    L('M-10 14 Q-1 18 9 13 M9 62 L4 64',1.1,'#13211d')
  }
  function thigh(q){
    q.paint('M-18 0 L-16 81 Q-12 99 7 98 Q18 96 18 84 L23 -2Z',q.grad(-12,19,20,76,'#192b28','#385042','#293e38'),2.1)
  }
  function doublet(q){
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-34 -94 Q-40 -69 -31 -33 L-34 0 Q-8 10 51 3 Q57 -32 51 -77 Q50 -99 20 -107 L-13 -107Z',G(-34,-75,44,-19,'#806353',tone(q,'coat'),'#ad9580','#816653'),2.4)
    F('M-30 -73 L-22 -19 -29 -4 -4 -2 -11 -36 -13 -56 -25 -87 M41 -75 L45 -61 29 -9 46 -3 Q55 -8 53 -52Z','#3c261f50')
    P('M-34 -94 L-15 -82 -15 -32 -6 -63 28 -103 13 -108Z','#b0a58b',1.8)
    L('M-32 -94 Q-8 -82 25 -104 M-17 -76 L-12 -61 M-17 -88 L-14 -70 M-20 -55 L-18 -11 M36 -45 L35 -18 L42 -13 M45 -37 L47 -18',1.32)
    P('M-26 -84 L-5 -78 -4 -73 -27 -80Z',carmine,1.45)
    L('M-27 -85 L-28 -79 M-5 -80 L-4 -73',1.55)
  }
  function skirts(q,stand){
    const {paint:P,line:L,fill:F,grad:G}=q
    const russet=G(-16,-2,14,92,'#873929',tone(q,'tunic'),'#cb846d','#dfad90')
    const coat='M-39 -7 L46 -6 Q50 40 55 77 L42 81 43 86 Q-3 96 -48 77Z'
    P(coat,russet,2.5)
    q.within(coat,()=>{
      q.wash(-29,55,39,'#ede6c270')
      q.wash(36,20,51,'#752c2170')
      F('M-34 6 L37 12 28 19 14 14 1 27 -27 22 -33 34Z M43 28 L47 71 40 56 38 62 39 44Z','#763a305b')
      F('M-26 50 L-22 37 -14 48 -4 43 2 50 11 40 18 45 16 54 -1 51 -15 56Z','#f6d6b528')
    })
    F('M-33 1 L40 0 30 11 -26 17Z M4 16 L8 45 1 41 -2 47 -7 34 -13 15Z','#6b251a45')
    L('M42 14 Q46 58 42 82 M-32 17 L-27 35 M-9 71 L-2 84 M-7 25 L-1 40',1.2,wine)
    q.at(point(-30,1),.94*(1-stand),()=>{
      P('M-13 -4 L31 2 19 78 Q-2 74 -27 61 L-26 28 -29 19Z',G(6,0,-21,60,'#a84836',tone(q,'tunic','#ca8470'),'#dfaa8c'),2.15)
      F('M-12 8 L-21 52 -14 43 -4 23 10 15 15 1Z','#e6b39991')
      L('M-22 25 L-23 59 M17 16 L10 31 M16 21 L14 29',1.3,'#763628')
    })
    P('M-46 -9 Q4 -3 52 -9 L52 4 Q7 11 -47 3Z',G(-36,-2,26,-2,'#732b1e','#ae513b','#803220'),2.2)
    L('M-43 0 Q-16 4 13 3 Q38 2 50 -3',1.4,'#edb992')
  }
  function upper(q,far){
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-20 2 Q-21 -16 -5 -22 Q13 -28 19 -8 Q24 5 19 33 L17 57 Q18 77 4 81 Q-18 81 -19 60 L-21 33Z',G(-20,7,22,63,far?'#715946':'#a18369',tone(q,'coat',far?'#92755a':'#98816c'),far?'#634e40':'#755849'),2.2)
    F('M-22 17 Q-15 24 -13 54 L-16 49 -17 56 -21 43Z M11 -11 Q20 2 14 38 L21 14 18 -1Z','#47342560')
    L('M-18 -3 Q-14 -11 1 -11 M-18 6 Q-14 32 -19 43 M-14 49 L-8 63',1.25)
    L('M-18 -1 Q-17 -11 -3 -14 M-12 0 L-10 23',1.6,'#e1c69260')
  }
  function sleeve(q,far){
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-16 -5 Q-14 -9 -10 -13 Q-3 -11 4 -15 L13 -13 Q17 -11 18 4 L17 22 13 28 18 38 14 49 17 54 11 63 -11 64 -17 58 -14 52 -19 46 -15 33Z',G(-15,0,19,48,'#836956',tone(q,'coat',far?'#7b6251':'#9e8774'),'#5f493a'),2.2)
    F('M-12 6 L-6 19 -9 18 -5 26 -11 23 -14 13Z M-16 23 L-5 39 -14 33 -10 42 4 50 -17 45 -9 56 10 53 17 42 6 52 12 35 -2 32Z','#2c231f67')
    L('M-13 -7 Q-9 -8 -4 -5 M9 -11 L13 -9 M-15 25 Q-7 35 2 37 M17 23 L11 34 M-13 41 Q-5 50 13 50 M-13 50 L5 57',1.3)
    P('M-14 57 Q0 60 13 57 L12 74 -12 74Z',G(-14,62,14,68,'#ab9e83','#dfd9bc','#96886f'),1.8)
    L('M-12 61 Q-1 64 9 61 M-8 68 L-5 73',.95,'#806a54')
  }
  function fist(q){
    const {paint:P,line:L,fill:F,grad:G}=q
    P('M-10 0 L-14 12 Q-14 20 -8 21 Q-6 29 -2 23 Q3 29 5 23 Q12 26 11 15 Q16 16 13 9 L9 0Z',G(-3,0,8,26,skin,'#d6a988'),1.95)
    L('M-8 21 L-8 13 M-2 23 L-3 11 M5 23 L4 12 M11 15 L9 10 M-12 11 L-6 8 -3 10 3 7 6 9',1.24)
    F('M-8 17 L-6 23 -4 19 -1 22 1 18 5 23 10 21 6 25 -8 25Z','#522c2460')
  }
  function hand(q,reach){
    const {paint:P,line:L,fill:F,grad:G}=q

    // Coordinates relative to the wrist. Contact is at (-29,-3).
    q.at(point(0,0),0,()=>{
    P('M1 -9 L-12 -12 Q-18 -12 -25 -17 Q-33 -22 -30 -14 Q-28 -8 -19 -6 L-31 -2 C-40 -2 -48 -7 -47 -1 Q-47 3 -42 6 Q-40 11 -32 12 Q-21 18 -10 16 L4 10Z',G(-28,-16,-15,17,'#ca9575','#efd3b4','#e8b690'),2.05)
    F('M-43 4 L-30 5 Q-23 9 -9 4 Q-18 16 -29 12Z','#be786054')
    L('M-43 5 Q-38 7 -32 7 M-40 9 Q-33 11 -28 11 M-26 14 L-18 14 M-29 -15 L-24 -13',1.04,'#593425')
    },.67+.33*reach,.87+.13*reach)
  }
  function draw(c,p,opts){
    const colors=opts.colors ?? defaults
    const q=pen(c,colors.ink ?? defaults.ink),{at,link}=q
    q.colors=colors
    if(opts.shadow){
      q.spot(948,962,39,4,'#34200e21')
      q.spot(1090-65*p.foot,962,66-31*p.foot,5,'#34200e21')
    }
    const s=skeleton(p)
    const {root,tilt,hipL,hipR,kneeL,kneeR,ankleL,ankleR,neck,shoulder,elbow,wrist,farShoulder,farElbow,farWrist}=s
    link(hipR,kneeR,91,()=>thigh(q))
    link(kneeR,ankleR,86,()=>stocking(q,true))
    at(ankleR,-1.34*(1-p.foot),()=>boot(q),.56+.44*p.foot,1)
    link(hipL,kneeL,85,()=>thigh(q))
    link(kneeL,ankleL,85,()=>stocking(q,false))
    at(ankleL,0,()=>boot(q))
    link(farShoulder,farElbow,64,()=>upper(q,true))
    at(root,tilt,()=>doublet(q))
    at(root,tilt*.66,()=>skirts(q,p.stand))
    link(farElbow,farWrist,71,()=>sleeve(q,true))
    at(farWrist,-.12,()=>fist(q))
    const nod=.042*Math.sin(p.time*tau*3/11)+.04*p.shake+.16*p.stand-.12*p.lean
    at(neck,nod,()=>face(q,p))
    link(shoulder,elbow,67,()=>upper(q,false))
    link(elbow,wrist,72,()=>sleeve(q,false))
    at(wrist,-1.39*(1-p.reach),()=>hand(q,p.reach))
    if(p.bones)bones(c,[
      [ankleL,kneeL,hipL,root,hipR,kneeR,ankleR],
      [farWrist,farElbow,farShoulder,neck,shoulder,elbow,wrist,offset(wrist,-29,-3,-1.39*(1-p.reach))],
      [root,neck,offset(neck,-30,-36,nod)]
    ])
  }
  return draw
})()

// (x, y) positions the ground anchor. Only "shake" changes stance.
export function drawPainter(ctx, opts={}) {
  const {time=0,action='stand'}=opts
  const upright=action==='kneel'?0:1
  const pose=action==='shake'?gesture(time):{
    time:(time%11+11)%11, stand:upright, foot:upright, reach:1-upright,
    lean:0, shake:0, palm:Draft.point(908,837)
  }
  pose.bones=opts.bones
  ctx.save()
  Draft.place(ctx,opts,1014,962)
  renderVillagePainter(ctx,pose,opts)
  ctx.restore()
}
