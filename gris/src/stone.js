// The broken sculptures share the same grain, fissures and botanical line work.
function stoneWash(c,seed,x,y,rx,ry,color,opacity=.23,rough=.07){
  const random=rand(seed)
  c.save()
  for(let j=0;j<9;j++){
    const p=new Path2D()
    function edge(a,b,m,n,d){
      if(!d){p.lineTo(m,n);return}
      const k=(random()-.5)*rough*Math.pow(2,d)*.15
      const l=(a+m)/2+k*rx,q=(b+n)/2+(random()-.5)*rough*ry*Math.pow(2,d)*.15
      edge(a,b,l,q,d-1);edge(l,q,m,n,d-1)
    }
    const size=1-random()*.2
    let a=x+rx*size,b=y
    p.moveTo(a,b)
    for(let i=1;i<=32;i++){
      const m=x+rx*size*Math.cos(i*Math.PI/16),n=y+ry*size*Math.sin(i*Math.PI/16)
      edge(a,b,m,n,4)
      a=m;b=n
    }
    c.globalAlpha=opacity/8
    c.fillStyle=color
    c.fill(p)
  }
  c.restore()
}
function stoneFacet(c,shape,colors,bounds,cracks='',tone='#23283178',weight=1.25){
  const [x,y,w,h]=bounds
  path(c,shape,linear(c,x,y,x+w,y+h,colors),tone,weight)
  c.save()
  c.clip(new Path2D(shape))
  const r=rand(Math.floor((x+y)*193))
  for(let i=0;i<6;i++){
    const a=x+w*r(),b=y+h*r()
    path(c,'M'+a+' '+b+'l'+(r()-.3)*w+' '+(r()-.4)*h+'l'+(r()-.5)*w+' '+(r()-.5)*h+'Z',i%2?'#0c272e12':'#fffcf318')
  }
  if(w+h>190){
    stoneWash(c,x,y%2?x+w/4:x+w*.7,y+h*.3,w*.53,h*.54,'#fffaf7',.14,.14)
    stoneWash(c,y,x+w*.65,y+h*.9,w*.34,h*.46,'#122d42',.08,.2)
  }
  if(cracks)path(c,cracks,null,tone,weight*.65)
  c.restore()
}
function stoneFragment(add,n,x,y,w,h,palette,animated=false){
  const r=rand((n+71)*8374236)
  const u=.15+r()*.6,v=.08+r()*.28
  const shape='M0 '+v*h+'L'+u*w+' 0 '+w+' '+(.05+r()*.26)*h+' '+w*(1-r()*.14)+' '+h*.78+' '+w*(.28+r()*.42)+' '+h+' '+w*.09+' '+h*.83+'Z'
  const cracks='M0 '+v*h+'L'+w*.58+' '+h*.42+' '+w+' '+h*.17+' M'+w*.58+' '+h*.42+'L'+w*.5+' '+h+'M'+w*.58+' '+h*.42+'L'+u*w+' 0'
  add('chip-'+n,'石屑 '+n,'碎片',x-3,y-3,w+6,h+6,(c,t,k,p)=>{
    const a=t*Math.PI*2
    c.translate(x+w/2+Math.sin(a)*p*2,y+h/2+Math.sin(a)*p*5)
    c.rotate((1-Math.cos(a))*.064*p)
    c.translate(-w/2,-h/2)
    stoneFacet(c,shape,palette,[0,0,w,h],cracks,'#1d272e99',1.15)
    path(c,'M0 '+v*h+'L'+u*w+' 0 '+w*.58+' '+h*.42+'Z','#21232e29')
  },animated?{hover:'浮旋'}:{},{frames:24,duration:3600+n*170,pad:20})
}
function stoneLeaf(c,x,y,X,Y,a,b,line='#24545290'){
  const w=Math.hypot(X-x,Y-y)
  c.save()
  c.translate(x,y)
  c.rotate(Math.atan2(Y-y,X-x))
  c.scale(w/100,w/100)
  path(c,'M0 0Q38 -37 100 0Q55 37 0 0Z',linear(c,0,0,90,0,[a,b]),line,1)
  path(c,'M0 0Q34 2 100 0',null,line,.78)
  path(c,'M0 0Q38 -37 100 0Z','#ffffff23')
  c.restore()
}
function stoneBranch(add,n,x,y,w,h,stem,leaves,colors,thick=5){
  add('leaf-'+n,'叶枝 '+n,'植被',x,y,w,h,(c,u,k,p)=>{
    const a=Math.sin(2*Math.PI*u)*p
    path(c,stem,null,'#20242770',thick+1.65)
    path(c,stem,null,colors[0],thick)
    for(const [i,[a0,b0,a1,b1]] of leaves.entries()){
      const f=(Math.sin(2*Math.PI*u+i*.42)-Math.sin(i*.42))*p
      stoneLeaf(c,a0,b0,a1+f*3,b1+a*6,colors[0],colors[1],colors[2])
    }
  },{breeze:'迎风摇曳'},{frames:28,pad:20,duration:3700+n*250})
}
function stoneMotes(add,n,x,y,w,h,count,bright='#ffffff'){
  const r=rand(8393+n)
  const dots=Array.from({length:count},()=>[x+w*r(),y+h*r(),.5+Math.pow(r(),4)*2.8,r()*6.28])
  add('motes-'+n,'星尘 '+n,'光影',x-6,y-6,w+12,h+12,(c,u,k,p)=>{
    for(const [a,b,s,q] of dots){
      const d=u*Math.PI*2
      const i=a+Math.sin(d)*p*7,j=b+Math.sin(d+q)*p*7
      c.globalAlpha=.62+.38*Math.cos(d+q)
      if(s>2)glow(c,i,j,s*3,s*3,'#d6caff99')
      oval(c,i,j,s*.46,s,bright,null,0,.7)
    }
  },{glitter:'明灭'},{duration:4600+n*160,frames:24,pad:23})
}
// The palm appears at two different scales, with distinct fractures and reflections.
function stonePalm(add,rose){
  const s=rose ? .7 : 1,tx=rose?307:0,ty=rose?221:0
  const cols=rose?['#276795','#8587a6','#d3a3c2','#71a9be','#245877']:['#b04d60','#b94a51','#615b68','#577578','#749fa4']
  const line=rose?'#36587f99':'#2a2028b9'
  function chunk(id,name,box,d,cracks,shift,highlight){
    const [x,y,w,h]=box
    add(id,name,'地形',x*s+tx-3,y*s+ty-3,w*s+6,h*s+6,c=>{
      c.translate(tx,ty);c.scale(s,s)
      stoneFacet(c,d,linearPalette(shift),box,cracks,line,1.3)
      if(highlight)path(c,highlight,'#ffe3e22e',line,.55)
    })
  }
  function linearPalette(shift){return shift.map(i=>cols[i])}
  chunk('stone-index','石掌食指',[754,628,342,110],'M766 709L803 678Q854 656 916 657L970 646 1079 642 1088 696 1023 720 923 716 892 724 814 726Z','M886 656L897 723M1041 643L980 716M942 648L964 678 956 716',rose?[2,2,2,1]:[0,2,3])
  chunk('stone-palm','石掌',[648,630,511,232],'M651 689L697 699 696 672 698 642Q717 621 738 668L748 719 760 746 786 666Q809 669 813 695L803 747 824 759 870 756 901 745 940 742 955 718Q958 692 984 684L1044 644 1080 642 1082 647 1126 637 1138 654 1150 647 1138 706 1087 811 1022 831 977 841 945 854 906 847 769 834 708 792Z','M651 689L673 727 701 724 697 699M698 642L704 730 722 739 748 719 699 730M722 739L754 810 708 749 733 798M760 746L803 747 824 759 842 777 902 778 926 762 970 751 970 778 976 805 969 846M786 666L795 706 814 695M761 748L813 827 976 838 951 854M754 811L813 827 787 842M901 778L914 798M940 742L970 742 970 751 1018 732 1138 654M1041 644L1082 647 1079 680M1027 730L1097 776M1118 668L1094 772 1088 808M970 781L1038 824M976 805L995 796',[0,1,2,3,4],'M979 751L1138 654 1111 738 1088 808 1023 829 976 805Z')
  chunk('stone-wrist','断腕',[1087,647,204,184],'M1092 816L1158 654Q1235 650 1275 726L1190 824 1177 815 1095 821Z','M1100 816L1138 818 1129 759M1154 665L1231 671 1177 753 1177 815M1177 753L1240 786M1274 725L1240 765',[3,4,3])
  if(!rose){
    chunk('stone-arm','石雕手臂',[1194,714,464,380],'M1198 831L1282 720Q1448 857 1650 1022L1610 1100 1432 1100Z','M1220 851L1244 782 1265 771 1286 721M1335 766L1265 771 1324 948M1413 826L1422 974 1377 1041M1510 900L1468 1043 1554 1097',[3,4,4,3],'M1261 747L1336 766 1413 826 1422 976 1345 983 1204 837Z')
  }
}
