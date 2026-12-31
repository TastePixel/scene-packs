// Fractured stone, turned shafts and ink washes for the architectural scenes.
function twFill(c,x,y,w,h,color) {
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}
function twLine(c,d,color='#42283880',w=1){path(c,d,null,color,w)}
function twCracks(c,x,y,w,h,step,seed){
  const r=rand(seed)
  c.save()
  c.beginPath();c.rect(x,y,w,h);c.clip()
  let prev=[]
  for(let j=-1;j<Math.ceil(h/step)+2;j++){
    const row=[]
    for(let i=-1;i<Math.ceil(w/step)+2;i++){
      const p=[x+(i+r()*.9)*step,y+(j+r()*.9)*step]
      row.push(p)
      const n=row.length-1
      if(prev.length&&n){
        const a=prev[n-1],b=prev[n],d=row[n-1]
        path(c,'M'+a+' L'+b+' '+p+' '+d+'Z',r()>.5?'#fcf5e509':'#1f12200b','#43132626',.65)
        if(r()<.13)path(c,'M'+a+'L'+[a[0]+step*.04,a[1]+step*.1]+' '+[a[0]+(b[0]-a[0])*.44,a[1]+(b[1]-a[1])*.44]+'Z','#32102390')
      }
    }
    prev=row
  }
  c.restore()
}
function twCloud(c,x,y,w,h,color,seed=1){
  const r=rand(seed)
  c.save();c.translate(x,y);c.scale(w,h)
  for(let j=0;j<9;j++){
    const rr=.94+r()*.07
    const p=new Path2D()
    let n=0
    for(let i=0;i<=1080;i++){
      const a=i*Math.PI/540
      n=n*.90+(r()-.5)*.016
      const d=rr+n+Math.sin(5*a)*.06+Math.cos(12*a)*.032+Math.sin(27*a)*.02
      p.lineTo(d*Math.cos(a),d*Math.sin(a))
    }
    c.globalAlpha=.15;c.fillStyle=color;c.fill(p)
  }
  c.restore()
}
function twDust(add,id,x,y,w,h,n,seed=2,color='#fff'){
  add('stars-'+id,'浮光 '+id,'光影',x,y,w,h,(c,u,k,p)=>{
    const r=rand(seed),t=u*Math.PI*2
    for(let i=0;i<n;i++){
      const a=r()*Math.PI*2,b=t+a
      const xx=x+16+r()*(w-32)+4*p*Math.sin(b),yy=y+16+r()*(h-32)+5*p*Math.cos(b)
      const s=.3+Math.pow(r(),4)*2.1
      c.globalAlpha=.55+.42*Math.sin(b)
      if(s>1.5)glow(c,xx,yy,6,6,'#9ebfffaa')
      oval(c,xx,yy,s,s*.55,color,null,1,.9)
    }
  },{gleam:'闪烁'},{duration:4500+seed*47,frames:18})
}
function twColumn(c,x,y,w,h,fill,ink='#5f253c80'){
  c.save()
  c.translate(x,y);c.scale(w/40,h/300)
  path(c,'M0 0H40L36 16V42L30 56V80L34 98V121L26 140V159L35 182V200L28 212V245L35 253V300H5V253L12 245V212L5 200V182L14 159V140L6 121V98L10 80V56L4 42V16Z',fill,ink,.9)
  path(c,'M4 42H36L10 70V56ZM14 145L26 142V159L35 182L5 200L28 212L12 231V212L5 200V182L14 159Z','#320f211a')
  for(const [a,b] of [[0,40],[17,33],[40,37],[54,25],[80,26],[98,32],[115,33],[120,33],[142,15],[158,16],[181,34],[187,30],[199,34],[213,20],[244,20],[255,36],[262,33],[297,36]]){
    twFill(c,20-b/2,a,b,3,fill)
    twLine(c,'M'+(20-b/2)+' '+a+'h'+b+'m0 3h-'+b,ink,.9)
  }
  c.restore()
}
function twArch(c,x,y,w,h,r,fill,ink='#5b273c88'){
  const center=x+w/2,base=y+h
  const d='M'+x+' '+y+'h'+w+'v'+h+'H'+(center+r)+'v-'+r+'a'+r+' '+r+' 0 0 0 -'+2*r+' 0v'+r+'H'+x+'Z'
  path(c,d,fill,ink,.9)
  c.save();c.clip(new Path2D(d))
  twCracks(c,x,y,w,h,Math.max(19,w*.47),Math.round(x+y))
  twLine(c,'M'+(center-r*1.23)+' '+(base-r)+'a'+r*1.23+' '+r*1.23+' 0 0 1 '+2.46*r+' 0',ink,.6)
  c.restore()
}
function twTier(c,x,y,w,h,n,fill,ink='#451d3569',gap=.68){
  const step=w/n,r=step*gap/2,top=Math.min(h*.43,r*2.6)
  for(let i=0;i<n;i++)twArch(c,x+step*i,y,step,top,r,fill,ink)
  for(let i=0;i<=n;i++)twColumn(c,x+i*step-(1-gap)*step*.5,y+top,step*(1-gap),h-top,fill,ink)
  for(const a of [y,y+top,y+h-1]){
    twFill(c,x-step*.19,a-1,w+step*.38,2,fill)
    twLine(c,'M'+(x-step*.19)+' '+a+'h'+(w+step*.38),ink,.9)
  }
}
function twFlower(add,i,x,y,h,color,dx=0){
  const w=Math.max(24,Math.round(h*.32))
  const a=Math.min(x,x+dx)-w-12
  add('sprig-'+i,'枝灯 '+i,'植被',a,y-h-22,Math.abs(dx)+2*w+24,h+24,(c,u,k,p)=>{
    const t=Math.sin(u*Math.PI*2)*p,r=rand(i+571)
    c.translate(x,y);c.transform(1,0,t*(k==='gust'?.068:.021),1,0,0)
    const top=-h*.55,x2=dx
    const pen=Math.max(1,h*.017)
    twLine(c,'M0 0 V'+(top*.48)+' Q0 '+(top*.72)+' '+x2*.5+' '+top*.72+'T'+x2+' '+top+'V-'+h,color,pen)
    for(let j=0;j<5;j++){
      const left=(j%2===0?1:-1),b=x2+left*(.12+r()*.75)*w,q=-h*(.57+r()*.42)
      const z=top-(j%3)*h*.065
      twLine(c,'M'+x2+' '+z+'Q'+b+' '+z+' '+b+' '+(z-12)+'V'+q,color,pen*.32)
      const s=2+r()*h*.017
      twFill(c,b-s,q-s,s*2,s*2,j===2?color:'#535052ad')
    }
    twFill(c,x2-2,-h,4,4,color)
  },{sway:'随风轻摆',gust:'阵风'},{duration:3800+i*192,frames:18,pad:44})
}
function twShard(add,id,x,y,w,h,color,seed){
  add('shard-'+id,'悬石 '+id,'碎片',x-15,y-19,w+30,h+38,(c,u,k,p)=>{
    const t=2*Math.PI*u
    c.translate(x+w*.5+1.6*p*Math.sin(t),y+h*.5+5*p*Math.cos(t))
    c.rotate(.044*p*Math.sin(t));c.translate(-w*.5,-h*.5)
    const d='M0 '+h*.4+'L'+w*.22+' 0 '+w+' '+h*.3+' '+w*.89+' '+h*.66+' '+w*.39+' '+h+' '+w*.06+' '+h*.66+'Z'
    path(c,d,color,'#901c3577',.95)
    c.clip(new Path2D(d))
    path(c,'M0 '+h*.4+'L'+w*.55+' '+h*.55+' '+w+' '+h*.3+'V'+h+'H0Z','#500e324f')
    path(c,'M0 '+h*.4+'L'+w*.55+' '+h*.55+' '+w*.39+' '+h+'H0Z','#ffaaa638')
    twCracks(c,0,0,w,h,w*.64,seed)
  },{lift:'升降'},{duration:3600+seed*70,frames:20})
}
