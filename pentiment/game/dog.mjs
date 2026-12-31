// core/compose.js
function prepareItems(scene,catalog) {
  const items=[]
  for(const obj of scene.objects){
    if(obj.visible===false)continue
    const def=catalog[obj.type]
    const opts={...obj,colors:{...scene.style?.colors?.[obj.type],...obj.colors}}
    const moving=def.actions.length>0 && obj.action!=='still' && obj.speed!==0
    items.push({obj,def,opts,moving})
  }
  return items
}

function drawItem(ctx,item,time,bones=false) {
  const {def,opts}=item
  opts.time=opts.action==='still' ? .65 : (opts.offset??0)+time*(opts.speed??1)
  opts.bones=bones
  def.draw(ctx,opts)
}

// A host can draw directly, or pass this prepared composition to Stage.
function createPainter(scene,catalog) {
  const items=prepareItems(scene,catalog)
  function paint(ctx,time=0,bones=false) {
    ctx.save()
    for(const item of items)drawItem(ctx,item,time,bones)
    ctx.restore()
  }
  return Object.assign(paint,{scene,items})
}
;
// core/drawing.js
// Canvas drafting tools. Distances are in scene units, angles in radians.
const Draft = (() => {
  const tau=2*Math.PI
  const point=(x,y)=>({x,y})
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>clamp(x)**2*(3-2*clamp(x))
  const lerp=(a,b,t)=>a+(b-a)*t
  const offset=(p,x,y,a=0)=>point(p.x+Math.cos(a)*x-Math.sin(a)*y,p.y+Math.sin(a)*x+Math.cos(a)*y)
  const vector=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
  const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  function hinge(a,b,u,v,side) {
    const d=Math.max(.001,length(a,b))
    const s=Math.min(u,Math.max(-u,(u*u-v*v+d*d)/(2*d)))
    return offset(a,s,side*Math.sqrt(Math.max(0,u*u-s*s)),vector(a,b))
  }
  function random(seed) {
    let n=seed
    return ()=>{n=Math.imul(1664525,n)+1013904223|0;return (n>>>0)/4294967296}
  }
  const paths=new Map()
  function shape(d) {
    if(d instanceof Path2D)return d
    if(!paths.has(d)){
      if(paths.size>=768)paths.delete(paths.keys().next().value)
      paths.set(d,new Path2D(d))
    }
    return paths.get(d)
  }
  // Call between save and restore to give any asset a local anchor.
  function place(ctx,{x=0,y=0,scale=1,flipX=false},ax=0,ay=0){
    ctx.translate(x,y)
    ctx.scale(flipX ? -scale : scale,scale)
    ctx.translate(-ax,-ay)
    ctx.lineJoin=ctx.lineCap='round'
  }
  function pen(c,ink='#170f0e'){
    c.lineJoin='round';c.lineCap='round'
    function paint(d,fill,wd=2.1,color=ink) {
      const p=shape(d)
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(wd){c.strokeStyle=color;c.lineWidth=wd;c.stroke(p)}
    }
    function spot(x,y,rx,ry,color,rad=0){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,rad,0,tau);c.fill()
    }
    function within(d,fn) {c.save();c.clip(shape(d));fn();c.restore()}
    function at(p,angle,fn,sx=1,sy=1){c.save();c.translate(p.x,p.y);c.rotate(angle);c.scale(sx,sy);fn();c.restore()}
    function grad(x,y,u,v,...stops){
      const g=c.createLinearGradient(x,y,u,v)
      stops.forEach((tone,j)=>g.addColorStop(j/(stops.length-1),tone))
      return g
    }
    function wash(x,y,r,col){
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g
      c.fillRect(x-r,y-r,r*2,r*2)
    }
    function link(a,b,n,fn){at(a,vector(a,b)-Math.PI/2,fn,1,length(a,b)/n)}
    return {paint,spot,within,at,grad,wash,link,
      line:(d,w=1.2,col=ink)=>paint(d,null,w,col),
      fill:(d,col=ink)=>paint(d,col,0)}
  }
  function bones(c,segments) {
    const visited=new Set()
    c.save();c.lineCap='round'
    for(const pts of segments){
      c.beginPath()
      for(const v of pts){c.lineTo(v.x,v.y);visited.add(v)}
      c.lineWidth=5;c.strokeStyle='#2e1815cc';c.stroke()
      c.lineWidth=2;c.strokeStyle='#ffda78';c.stroke()
    }
    for(const p of visited){
      c.beginPath();c.arc(p.x,p.y,3.5,0,tau);c.fillStyle='#ae3921';c.fill()
      c.lineWidth=1.5;c.strokeStyle='#fff1ae';c.stroke()
    }
    c.restore()
  }
  return {place,shape,tau,point,offset,clamp,ease,lerp,length,hinge,pen,random,bones}
})()
;
// core/motion.js
// Both actors work in world coordinates until their final display offsets.
const cycleSeconds=11
function gesture(seconds){
  const t=(seconds%cycleSeconds+cycleSeconds)%cycleSeconds
  const step=(a,b)=>Draft.ease((t-a)/(b-a))
  // Release the paw before moving the wrist away. Bring the wrist back first.
  const offer=1-step(2.35,3.18)+step(8.45,9.42)
  const reach=1-step(3.15,4.70)+step(7.09,8.44)
  const stand=step(3.52,5.1)-step(6.35,7.96)
  const foot=step(4.29,5.19)-step(6.26,7.21)
  const lean=step(3.23,3.94)-step(3.94,4.92)+step(6.35,7.1)-step(7.1,7.98)
  const shake=step(.14,.66)-step(.69,1.29)+.64*(step(1.39,1.77)-step(1.77,2.2))+step(9.44,10.08)-step(10.08,10.83)
  const palm=Draft.point(908-1.65*shake,837-9*shake)
  return {time:t,offer,palm,reach,foot,stand,lean,shake,bones:false}
}
;
// assets/hound.js
// A seated sighthound, drawn in the 1920 × 1080 village coordinate system.
const renderVillageHound = (() => {
  const { sin, cos, PI, hypot, sqrt, atan2 } = Math;
  const rest = [-2.23, -1.99, -1.56, -1.09, -.57, -.1];
  const lengths = [17, 16, 14, 12, 9, 7];
  const radii = [7.5, 5.3, 3.8, 2.7, 1.65, 1, .3];
  const defaults = { ink: '#180f10', fur: '#5d493f', tongue: '#c7826d' };
  const turn = ([x, y], a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
  const move = ([x, y], [dx, dy]) => [x + dx, y + dy];
  const diff = ([x, y], [u, v]) => [x - u, y - v];
  const length = ([x, y]) => hypot(x, y);
  const angle = ([x, y]) => atan2(y, x);
  const scaled = ([x, y], s) => [x * s, y * s];
  const mix = (a, b, f) => move(a, scaled(diff(b, a), f));
  const unit = v => scaled(v, 1 / (length(v) || 1));

  // The elbow is the lower of the two circle intersections.
  function elbow(base, wrist, upper, lower) {
    const axis = diff(wrist, base);
    const d = Math.max(.01, length(axis));
    const u = unit(axis);
    const along = (upper * upper - lower * lower + d * d) / (2 * d);
    const lateral = sqrt(Math.max(0, upper * upper - along * along));
    return move(base, move(scaled(u, along), scaled([-u[1], u[0]], lateral)));
  }

  return function render(ctx, pose, opts) {
    const t = pose.time || 0;
    const lift = Math.max(0, Math.min(1, pose.offer || 0));
    const palm = pose.palm || { x: 908, y: 837 };
    // Complete cycles match the village's eleven-second tableau.
    const phase = 2 * PI * t / 11;
    const stand = pose.stand || 0;
    const breath = sin(phase * 7);
    const pant = (1 + sin(phase * 15)) / 2;
    const colors = opts.colors ?? defaults;
    const ink = colors.ink ?? defaults.ink;
    const fur = base => colors.fur && colors.fur !== defaults.fur ? colors.fur : base;
    const umber = '#372521';
    const frame = (x, y, a, render) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      render();
      ctx.restore();
    };
    function paint(d, fill, width = 1.9, color = ink) {
      const p = typeof d === 'string' ? Draft.shape(d) : d;
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill(p);
      }
      if (width) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.stroke(p);
      }
    }
    const wash = (d, color) => paint(d, color, 0);
    const line = (d, width = 1.1, color = umber) => paint(d, null, width, color);
    function shade(x0, y0, x1, y1, ...colors) {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
      return g;
    }
    function dot(x, y, rx, ry, color) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, 2 * PI);
      ctx.fillStyle = color;
      ctx.fill();
    }
    const pelvis = [714, 899];
    const shoulder = [791 + lift * 1.8, 832 - lift * 5 + breath * 1.1];
    const poll = [829 + 1.6 * sin(phase * 4) + lift, 731 + breath * 1.4 + (1 - lift) * 4 - stand * 2];
    const tilt = .031 * sin(phase * 4 + .6) + .021 * cos(phase * 6) - .032 * lift - .22 * stand;
    const headPoint = (x, y) => move(poll, turn([x, y], tilt));

    // Cubic approach: lift away from the floor and clear the fingertips
    // before the pad comes to rest on the moving palm.
    const path = (floor, takeoff, crest, contact) => {
      const r = 1 - lift;
      return r ** 3 * floor + 3 * r ** 2 * lift * takeoff +
        3 * r * lift ** 2 * crest + lift ** 3 * contact;
    };
    const pad = [path(834, 851, 869, palm.x), path(957, 950, 778, palm.y)];
    const pawAngle = sin(PI * lift) * (.38 - .29 * lift);
    const wrist = diff(pad, turn([16, 5], pawAngle));
    const joint = elbow(shoulder, wrist, 56.5, 68.5);
    const nearShoulder = [787 + lift, 828 + breath * .24];
    const nearWrist = [795, 950];
    const nearElbow = elbow(nearShoulder, nearWrist, 52.1, 70.5);
    const nearHip = [713, 902], farHip = [727, 898];
    const stifle = [745, 899], hock = [713, 950];
    const farStifle = [760, 893], farHock = [732, 948];

    function tail() {
      const spine = [[691, 911]];
    rest.forEach((a, i) => {
        const swing = .34 * sin(phase * 11 - i * .32) + .09 * sin(phase * 18 - i * .48);
        spine.push(move(spine[i], turn([lengths[i], 0], a + swing)));
      });
      const side = sign => spine.map((p, i) => {
        const tangent = diff(spine[Math.min(i + 1, 6)], spine[Math.max(0, i - 1)]);
        const r = radii[i];
        return move(p, turn([0, r * sign], angle(tangent)));
      });
      // Only immutable outlines enter the shared path cache.
      function sweep(path, points, end) {
        for (let i = 1; i < end; ++i) {
          const p = points[i], next = points[i + 1];
          path.quadraticCurveTo(p[0], p[1], (p[0] + next[0]) / 2, (p[1] + next[1]) / 2);
        }
        path.lineTo(...points[end]);
      }
      const outer = side(1), inner = side(-1).reverse();
      const ribbon = new Path2D();
      ribbon.moveTo(...outer[0]);
      sweep(ribbon, outer, 6);
      ribbon.lineTo(...inner[0]);
      sweep(ribbon, inner, 6);
      ribbon.closePath();
      paint(ribbon, shade(666, 837, 675, 915, '#775b46', fur('#533b34'), '#3a2928'), 1.8);
      const highlight = new Path2D();
      highlight.moveTo(...spine[1]);
      sweep(highlight, spine.slice(1, 5), 3);
      line(highlight, .78, '#c5956466');
      return spine;
    }

    // Common local paw coordinates. The pad meets the palm at (16, 5).
    function toes(origin, a, light, color) {
      frame(...origin, a, () => {
        if (color) paint('M-3 0 Q-3 -5 1 -6 C6 -5 9 -7 14 -6 Q21 -7 23 -3 Q27 -1 26 3 Q25 5 22 4 Q20 6 17 5 Q13 5 10 4 L1 4 Q-2 3 -3 0Z',
          color, 1.68);
        wash('M1 1 C10 3 12 -1 17 2 Q19 -1 23 1 L25 3 L22 4 L17 4.4 L10 3.6 L2 3Z', '#2f1d2073');
        line('M14 -3 Q18 -1 17 4 M20 -4 Q23 -2 22 3', 1.14, ink);
        wash('M18 3 L20 5 Q21 2 18 3 M23 2 L25 4 L25 2Z', light ? '#c7a580' : '#94775c');
        if (light) line('M6 -3 Q10 -5 13 -4', 1.1, '#cba17d88');
      });
    }

    function offeredLeg() {
      // Taper both bones into a single contour, with a round elbow and narrow carpus.
      const upper = diff(joint, shoulder), lower = diff(wrist, joint);
      const normal = v => turn(unit(v), PI / 2);
      const upperN = normal(upper), lowerN = normal(lower);
      const b = (f, w) => move(mix(shoulder, joint, f), scaled(upperN, w));
      const f = (s, w) => move(mix(joint, wrist, s), scaled(lowerN, w));
      const sum = move(upperN, lowerN);
      const bend = unit(sum);
      const tip = move(joint, scaled(bend, 11));
      // Trim the inside bend according to its angle. A fixed radius crosses the
      // forearm when the dog folds the elbow tightly against its chest.
      const cosine = Math.max(.25, length(sum) / 2);
      const crook = move(joint, scaled(bend, -8 / cosine));
      const inset = 4 + 8 * sqrt(1 - cosine * cosine) / cosine;
      const padPoint = (x, y) => move(wrist, turn([x, y], pawAngle));
      const coat = shade(...shoulder, ...wrist, '#372928', fur('#534036'), fur('#694d3b'));
      const limb = new Path2D();
      limb.moveTo(...b(0, 16));
      limb.quadraticCurveTo(...b(.52, 10), ...b(.87, 7));
      limb.quadraticCurveTo(...tip, ...f(.15, 7));
      limb.bezierCurveTo(...f(.4, 6), ...f(.86, 4), ...f(.94, 4));
      limb.quadraticCurveTo(...padPoint(-1, 4), ...padPoint(10, 4));
      limb.quadraticCurveTo(...padPoint(13, 5), ...padPoint(17, 5));
      limb.quadraticCurveTo(...padPoint(20, 6), ...padPoint(22, 4));
      limb.quadraticCurveTo(...padPoint(25, 5), ...padPoint(26, 3));
      limb.quadraticCurveTo(...padPoint(27, -1), ...padPoint(23, -3));
      limb.quadraticCurveTo(...padPoint(21, -7), ...padPoint(14, -6));
      limb.quadraticCurveTo(...padPoint(6, -6), ...padPoint(2, -6));
      limb.quadraticCurveTo(...padPoint(-1, -6), ...f(.92, -5));
      limb.quadraticCurveTo(...f(.55, -5), ...f(inset / length(lower), -8));
      limb.quadraticCurveTo(...crook, ...b(1 - inset / length(upper), -8));
      limb.quadraticCurveTo(...b(.4, -18), ...b(0, -16));
      limb.closePath();
      paint(limb, coat);
      const fold = new Path2D();
      fold.moveTo(...b(.67, 2));
      fold.quadraticCurveTo(...b(.74, -4), ...b(.83, 1));
      line(fold, 1.08, '#321d1e');
      const light = new Path2D();
      light.moveTo(...f(.39, -3));
      light.quadraticCurveTo(...f(.58, -3.7), ...f(.87, -3));
      line(light, .9, '#bc987350');
      toes(wrist, pawAngle, false);
    }

    function rearLeg(far) {
      const hip = far ? farHip : nearHip;
      const knee = far ? farStifle : stifle;
      const heel = far ? farHock : hock;
      const toe = move(heel, [far ? 27 : 36, 5]);
      const k = diff(knee, hip), h = diff(heel, hip), p = diff(toe, hip);
      frame(...hip, 0, () => {
        const coat = far ? fur('#422e28') : shade(-8, -19, 20, 58, '#755845', fur('#5d463b'), '#4b362d');
        paint(`M-22 7 C-19 -12 21 -26 ${move(k, [4, -11])}
          Q${move(k, [16, 1])} ${move(k, [-1, 12])}
          C${move(k, [-9, 21])} ${move(h, [4, -10])} ${move(h, [9, -3])}
          Q${move(h, [10, 2])} ${move(p, [6, -6])}
          L${move(p, [6, 3])} L${move(h, [-4, 5])}
          Q${move(h, [-12, 4])} ${move(h, [-6, -6])} L-4 37
          Q-35 35 -22 7Z`, coat);
        if (!far) {
          wash('M-21 8 C-15 23 3 26 11 9 Q9 27 -4 35 Q-32 35 -21 8Z', '#35222270');
          line('M-3 35 Q7 22 10 9 M11 43 Q18 36 23 28', 1.25);
          line('M-14 -3 Q-6 -10 10 -13 M-10 -1 L2 -8', .95, '#cda37555');
        }
        toes(p, 0, !far, far ? fur('#483026') : fur('#64493a'));
        wash(`M${move(p, [-6, -3])} l12 -1 v7 h-12Z`, far ? fur('#483026') : fur('#573f32'));
      });
    }

    function trunk() {
      const [x, y] = poll;
      const back = move(poll, [-14, -3]);
      const throat = headPoint(18, 10);
      const brisket = move(shoulder, [25 + breath * .9, 4]);
      const coat = shade(733, 802, 807, 894, '#6c5446', fur(defaults.fur), '#523f36', '#3d2d2a');
      const body = new Path2D();
      body.moveTo(...back);
      body.bezierCurveTo(x-40, y+13, 783, 782, 753, 801);
      body.bezierCurveTo(721, 823, 684, 851, 680, 896);
      body.quadraticCurveTo(674, 939, 710, 940);
      body.bezierCurveTo(733, 922, 737, 891, 766, 878);
      body.quadraticCurveTo(...move(shoulder, [28, 38]), ...brisket);
      body.bezierCurveTo(...move(shoulder, [19, -22]), x-13, y+53, ...throat);
      paint(body, coat, 2.12);
      const shadeEdge = new Path2D();
      shadeEdge.moveTo(...headPoint(7, 2));
      shadeEdge.bezierCurveTo(798, 770, 814, 788, 786, 823);
      shadeEdge.quadraticCurveTo(795, 863, 741, 890);
      shadeEdge.quadraticCurveTo(825, 868, brisket[0]-1, brisket[1]);
      shadeEdge.bezierCurveTo(805, 806, 815, 784, ...throat);
      shadeEdge.closePath();
      wash(shadeEdge, '#2b1d204f');
      wash('M691 860 Q712 829 750 808 Q735 832 714 842 Q697 865 691 860Z', '#a87b5338');
      const glint = new Path2D();
      glint.moveTo(...headPoint(-14, 3));
      glint.quadraticCurveTo(791, 756, 783, 774);
      line(glint, 1.03, '#bb916a6b');
      line('M707 844 Q724 825 738 821 M712 845 L722 835 M714 847 L719 842', .9, '#ba886547');
    }

    function plantedLeg() {
      const [sx, sy] = nearShoulder;
      const [ex, ey] = nearElbow;
      const [wx, wy] = nearWrist;
      const coat = shade(sx - 24, sy, sx + 15, ey + 4, '#674b3e', fur('#6b5144'), '#513a31');
      const leg = new Path2D();
      leg.moveTo(sx-21, sy-15);
      leg.bezierCurveTo(sx+13, sy-40, sx+31, sy-11, sx+15, sy+30);
      leg.quadraticCurveTo(ex+6, ey-6, ex+6, ey+2);
      leg.quadraticCurveTo(wx+1, wy-25, wx+6, wy-3);
      leg.quadraticCurveTo(wx+7, wy+1, wx+11, wy+2);
      leg.lineTo(wx+9, wy+10);
      leg.quadraticCurveTo(wx-4, wy+12, wx-5, wy-1);
      leg.quadraticCurveTo(wx-9, wy-33, ex-6, ey+3);
      leg.bezierCurveTo(ex-11, ey-12, sx+5, sy+12, sx-13, sy+7);
      paint(leg, coat, 1.86);
      const dark = new Path2D();
      dark.moveTo(sx+9, sy-24);
      dark.quadraticCurveTo(sx+22, sy+7, ex+5, ey-5);
      dark.bezierCurveTo(ex+6, ey-21, sx+14, sy+11, sx+9, sy-24);
      dark.closePath();
      wash(dark, '#412a2559');
      const folds = new Path2D();
      folds.moveTo(sx-33, sy+21);
      folds.quadraticCurveTo(sx-31, sy+36, sx-17, sy+38);
      folds.moveTo(sx-24, sy+30);
      folds.lineTo(sx-16, sy+34);
      folds.moveTo(ex-5, ey-6);
      folds.quadraticCurveTo(ex, ey-11, ex+3, ey-4);
      line(folds, 1.15, '#36221e');
      const light = new Path2D();
      light.moveTo(ex-3, ey+11);
      light.lineTo(wx-3, wy-16);
      line(light, .92, '#b990656b');
      toes([wx - 2, wy + 6], 0, true, fur('#644834'));
      wash(`M${wx-4} ${wy-3} l9 0 5 8 -12 2Z`, fur('#50382e'));
    }

    function ears() {
      const flick = .06 * sin(phase * 5) + .34 * Math.pow(Math.max(0, cos(phase * 6 + 2)), 18);
      frame(-4, -8, flick * .65, () => {
        paint('M-14 4 Q-17 -8 -22 -15 Q-10 -13 0 -6 L5 0Z', '#422d27', 1.65);
      });
      return flick;
    }

    function face() {
      frame(...poll, tilt, () => {
        const flick = ears();
        const coat = shade(4, -23, 15, 18, '#7e604e', fur('#614c3f'), '#584339');
        const j = .018 + pant * .048;
        // Hinged lower jaw and tongue share a root but not a tip.
        frame(19, 3, j, () => {
          paint('M-7 -8 Q9 -5 16 3 Q25 7 28 13 Q19 12 14 8 Q9 6 2 9 L-9 12Z', '#493129', 1.86);
          wash('M8 -3 Q21 3 27 11 Q19 7 7 5Z', '#231519');
          paint('M17 6 L19 3 L21 7Z', '#ead3ac', .76);
          frame(11, 1, pant * .11, () => {
            const tongue = new Path2D();
            tongue.moveTo(0, -1);
            tongue.bezierCurveTo(9, -1, 24, 7, 27, 18 + pant*2);
            tongue.quadraticCurveTo(29, 25 + pant*2, 24, 23 + pant*2);
            tongue.quadraticCurveTo(23, 14, 16, 10);
            tongue.quadraticCurveTo(11, 5, 0, 4);
            tongue.closePath();
            paint(tongue, shade(0, 0, 23, 19, '#86423e', colors.tongue ?? defaults.tongue, '#9d5147'), 1.65);
            line('M8 3 Q18 9 21 14', .85, '#763634');
          });
        });
        // A soft open edge joins the base of the jaw to the moving neck.
        const skull = 'M-18 -4 Q-14 -18 2 -20 Q18 -28 33 -20 Q39 -16 50 -16 Q66 -16 66 -11 Q63 0 53 1 Q34 -2 28 5 Q22 12 10 15';
        wash(skull + ' Q-8 21 -19 4Z', coat);
        line(skull, 2, ink);
        wash('M-8 -15 Q15 -25 31 -18 Q21 -20 15 -17 L7 -15Z', '#d0a17150');
        wash('M29 -14 L35 -15 Q44 -13 59 -13 L56 -10 L41 -10Z', '#cb9c6a55');
        wash('M37 -5 Q49 -4 60 -7 Q55 0 44 -1 L29 3Z', '#3b232348');
        paint('M58 -15 Q63 -16 67 -13 Q69 -10 64 -7 L60 -7 Q56 -9 58 -15Z', '#25191a', 1.35);
        line('M59 -13 Q62 -14 65 -12', 1.15, '#b79578');
        wash('M57 -9 Q62 -11 65 -8 L62 -6Z', '#100b0b');
        line('M60 -7 Q58 -6 59 -2 M25 6 Q28 1 34 2', 1.32, ink);
        for (const [x, y] of [[44, -7], [49, -7.5], [53, -6], [47, -4.3]]) dot(x, y, .78, .67, '#3c2824');
        wash('M32 2 L34 5 L36 1Z', '#efe0bc');
        line('M32 2 L34 5 L36 1', .94, ink);

        // The dark pupil sits against the upper lid, looking up at the painter.
        frame(24, -8, .1, () => {
          ctx.scale(.8, .93);
          const blinkPhase = (t + .75) % (11 / 3);
          const open = Math.min(1, Math.abs(blinkPhase - 2.45) / .094);
          wash('M-9 -1 Q-4 -10 2 -7 Q10 -6 10 2 L4 4 L-8 4Z', '#4228206b');
          line('M-10 -6 Q-6 -11 3 -8', 1.43, '#30201e');
          if (open > .1) {
            ctx.save();
            ctx.scale(1, open);
            paint('M-7 4 Q-4 -5 -1 -6 Q5 -4 7 3 Q3 5 -7 4Z', '#f6e7c4', 1.22);
            dot(2.3 + .35 * sin(phase * 3), -1.1, 2.7, 4.1, '#34231d');
            dot(3.1, -2.2, 1.78, 2.4, '#160e0f');
            dot(3.2, -.9, .86, .92, '#fff6d6');
            ctx.restore();
          }
          const lid = new Path2D();
          lid.moveTo(-7, 2);
          lid.quadraticCurveTo(-1, 2 - 13 * open, 7, 1);
          line(lid, 1.5, ink);
          line('M-7 5 Q-2 7 2 6', .82, '#a77956');
        });

        frame(-8, -3, flick, () => {
          const ear = shade(-22, -11, -8, 11, '#80614d', fur('#634638'), '#533831');
          paint('M12 -5 Q5 -18 -24 -17 Q-20 -13 -14 -6 L-18 -8 Q-12 0 -6 1 L-9 3 Q-7 10 4 11',
            ear, 2.03);
          wash('M-17 -14 Q1 -13 6 0 Q-3 -7 -10 -6Z', '#3f272487');
          line('M-16 -14 Q-8 -10 -6 -5 M-2 -4 Q0 0 4 1', 1.09, umber);
        });
        line('M-13 12 Q-7 16 -2 14 M8 13 Q10 14 14 12', .91, '#39221e');
      });
    }

    function rig(tailSpine) {
      const chains = [
        tailSpine,
        [pelvis, farHip, farStifle, farHock, [774, 953]],
        [pelvis, nearHip, stifle, hock, [760, 955]],
        [pelvis, shoulder, poll, headPoint(61, -11)],
        [poll, headPoint(-30, -20)],
        [shoulder, nearShoulder, nearElbow, nearWrist, [810, 956]],
        [shoulder, joint, wrist, pad]
      ];
      for (const chain of chains) {
        const bones = new Path2D();
        bones.moveTo(...chain[0]);
        for (let i = 1; i < chain.length; i++) bones.lineTo(...chain[i]);
        line(bones, 5, '#2e1815cc');
        line(bones, 2, '#ffda78');
        for (const [x, y] of chain) {
          dot(x, y, 4.25, 4.25, '#fff1ae');
          dot(x, y, 2.8, 2.8, '#ae3921');
        }
      }
    }

    if (opts.shadow) dot(754, 958, 78, 6, '#34200e21');
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const tailSpine = tail();
    rearLeg(true);
    offeredLeg();
    trunk();
    rearLeg(false);
    plantedLeg();
    face();
    if (opts.bones) rig(tailSpine);
  };
})();

// Positions the hound at its feet. The seated pose keeps its idle movement.
function drawHound(ctx, opts = {}) {
  const { action = 'sit', time = 0 } = opts;
  const pose = action === 'shake' ? gesture(time) : { time: (time % 11 + 11) % 11 };
  ctx.save();
  Draft.place(ctx, opts, 754, 960);
  renderVillageHound(ctx, pose, opts);
  ctx.restore();
}
;
const scene={"version":1,"name":"猎犬","size":[480,320],"objects":[{"id":"dog","type":"hound","x":206,"y":278,"action":"sit","shadow":true}]}
const paint=createPainter(scene,{
  "hound":{draw:drawHound,bounds:[-112,-272,180,16],actions:["sit","shake"]}
})
export { paint, scene }
