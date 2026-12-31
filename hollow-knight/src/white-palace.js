scenes['white-palace'] = function(add) {
  const ink='#191931', edge='#30365a', pearl='#fcfcff', tau=2*Math.PI
  const grad=(c,x,y,X,Y,...stops)=>linear(c,x,y,X,Y,stops)
  function mirror(c,draw) {
    for (const sign of [1,-1]) {c.save(); c.scale(sign,1); draw(sign); c.restore()}
  }
  function moth(c,u,act,power=1) {
    const wave=power*Math.sin(tau*u), lift=1-Math.cos(tau*u)
    c.translate(0,act==='dip'?30*power*lift:10*wave)
    c.rotate(.06*wave)
    glow(c,0,0,90,86,'#ffffff9f')
    oval(c,0,2,48,46,grad(c,0,-44,0,37,pearl,'#8c97ae','#434c68'),edge,4)
    oval(c,0,2,44,43,null,pearl,4)
    path(c,'M-2 -43 Q-6 -21 -3 -7',null,edge,4)
    path(c,'M-33 24 Q-28 3 -4 -8 Q27 5 27 25 Q15 47 -2 46 Q-22 45 -33 24',grad(c,-26,31,22,0,pearl,'#b7bfd3','#67718a'),edge,4)
    path(c,'M-5 -5 Q-24 7 -30 26 Q-21 42 -1 43 Q16 39 25 26 Q21 7 -5 -5',null,pearl,3)
    path(c,'M-5 -4 L-4 35 L-28 21 Q-19 0 -5 -4','#fff')
    c.save()
    c.translate(-2,28); c.scale(1,1-.86*Math.min(power,1)*Math.pow(lift/2,13))
    mirror(c,()=>{
      oval(c,12,0,13,6,pearl,edge,3,-.56)
      path(c,'M0 9 Q12 12 20 0 L3 4Z',edge,edge,2)
    })
    c.restore()
    c.translate(-2,-41)
    mirror(c,()=>{
      c.rotate(-.37*power*Math.sin(4*tau*u))
      path(c,'M1 2 C18 -1 37 -21 49 -16 C44 -3 14 4 1 2',pearl,edge,3)
      path(c,'M0 5 Q15 -19 43 -24 Q30 1 0 5',pearl,edge,3.5)
      path(c,'M7 1 Q27 -6 39 -20',null,'#d1dbec',3)
    })
  }
  function sentinel(c,u,act,power=1) {
    const wave=power*Math.sin(tau*u), reach=act==='thrust'?power*Math.pow(Math.sin(Math.PI*u),6):0
    const armor=grad(c,625,723,734,848,'#fffefd','#c1c0c7','#878593')
    const p=(d,f,s=ink,w=4)=>path(c,d,f,s,w)
    c.lineJoin='round'; c.lineCap='round'
    p('M694 845 Q681 879 674 898 Q647 912 625 970 Q656 918 677 909 Q711 868 705 837 Z',armor)
    p('M715 840 L724 906 Q699 941 713 974 Q713 937 733 904 L737 861 Z',armor)
    c.translate(699,858)
    c.rotate(.019*wave+.12*reach); c.translate(-699,-858+2*wave)
    p('M687 820 Q630 869 627 893 Q664 880 693 856 L725 909 L721 865 L753 920 L727 811 Z',armor)
    p('M655 758 Q661 816 709 847 Q783 778 758 697 Q747 728 717 726 Z',armor)
    p('M690 813 C716 799 746 798 746 803 M752 715 Q749 741 742 754',null)
    p('M671 784 L686 710 L752 698 L761 710 L732 778Z',ink)
    c.save()
    c.translate(712,746); c.rotate(.025*wave); c.translate(-712,-746)
    p('M680 711 C703 737 720 630 745 579 L729 670 L765 580 L744 675 L780 594 L748 738 Q742 754 722 736 Q687 714 680 758Z',grad(c,717,582,718,744,'#fff','#fbfaf9','#d2d1d7'))
    p('M709 729 Q717 742 730 743 Q721 733 709 729','#ffc2a7',null)
    c.restore()
    p('M653 772 Q685 755 746 755 Q753 768 750 789 L672 797 Z',armor)
    p('M606 765 Q639 709 680 684 Q696 725 691 778 Q641 787 606 765Z',grad(c,673,696,641,773,pearl,'#a6a4ad'))
    p('M638 720 L655 716 Q670 744 669 779 M611 767 Q650 788 693 780',null)
    p('M746 785 L776 764 L793 785 L767 801 Z',armor)
    c.save()
    c.translate(609,801)
    c.rotate(-.025*wave-.07*reach); c.translate(-609+reach*29,-801)
    p('M582 800 C647 806 758 792 770 773 Q781 723 835 729 C893 727 972 757 941 782 Q938 763 923 766 Q899 737 883 748 Q874 736 834 738 L827 738 L833 745 Q777 747 804 762 L809 769 L793 766 Q777 797 684 804 Q625 808 582 800 Z',grad(c,734,748,747,803,'#7c8198','#3c405a'))
    p('M604 794 Q584 782 597 771 Q606 763 616 775 L640 787 Q669 789 656 809 L651 812 Q654 797 642 800 L625 794 Q628 804 616 811 Q618 797 604 794',armor)
    p('M612 791 Q610 781 620 777 M623 793 Q625 784 630 785 M636 794 Q639 782 645 789',null)
    p('M751 796 C751 819 788 813 800 790 Q806 781 793 778 Q784 778 785 788 Q773 778 772 790 Q767 782 759 797 Z',armor)
    p('M772 789 Q781 800 770 803 M783 784 Q793 797 781 802',null)
    c.restore()
  }

  add('mist','白色晨光','远景',0,0,1920,1080,c=>{
    c.fillStyle=grad(c,0,0,0,1080,'#273154','#bacde6','#646e91')
    c.fillRect(0,0,1920,1080)
    glow(c,970,516,1010,760,'#ddfcff')
    const r=rand(971)
    for(let i=0;i<96;i++) glow(c,230+r()*1480,220+r()*740,85+r()*230,100+r()*144,'#f3ffff1c')
    for(let i=0;i<42;i++) glow(c,570+r()*877,215+r()*482,140,148,'#f6ffff69')
    for(let i=0;i<41;i++) glow(c,230+r()*1490,238+r()*636,33,38,'#ffffffbc')
    const noise=document.createElement('canvas')
    noise.width=noise.height=177
    const ctx=noise.getContext('2d'), grain=ctx.createImageData(177,177)
    for(let i=0;i<grain.data.length;i+=4) {
      const tone=r()>.5?255:10
      grain.data.set([tone,tone,tone,r()*13],i)
    }
    ctx.putImageData(grain,0,0)
    for(const scale of [1,2,7]) {
      c.save(); c.scale(scale,scale)
      c.fillStyle=c.createPattern(noise,'repeat')
      c.fillRect(0,0,1920/scale,1080/scale)
      c.restore()
    }
  })
  function leaves(c,s,x,y,w,h,count,radius,f,b,scale=1){
    const r=rand(s)
    for(let i=0;i<count;i++) {
      let t=r()*tau, k=Math.sqrt(r()), cx=x+Math.cos(t)*k*w, cy=y+Math.sin(t)*h*k
      let angle=.9*Math.cos(t)+r()-.5, size=radius*(.24+r()*.76)
      c.save(); c.translate(cx,cy);c.rotate(angle)
      oval(c,0,0,size*.52*scale,size,i%3?f:b,b,1.8)
      if(i%3===0)oval(c,-size*.16,0,size*.22,size*.71,f)
      if(i%4===0)path(c,'M0 '+size+' Q-5 0 3 -6',null,b,1.5)
      c.restore()
    }
  }
  ;[[184,967,140],[928,915,260],[1090,965,213],[1500,970,165],[1725,1010,130]].forEach(([x,y,r],i)=>{
    add('shrub-'+i,'远庭银叶 '+(i+1),'植被',x-r-56,y-r-60,2*r+112,r*2+122,c=>{
      c.globalAlpha=.82
      oval(c,x,y,r*.93,r*.91,'#4b5476')
      leaves(c,97+i,x,y,r,r,215,r*.109,'#94a8c5','#515d81')
      leaves(c,924+i,x,y-42,r*.91,r*.55,166,r*.098,'#c0d2e4','#7285a7')
    })
  })
  const darkMetal=['#12152c','#505a7b','#252948','#8999ba','#454b6b','#121327']
  ;[307,716,1187,1618].forEach((x,i)=>{
    add('shaft-'+i,'窗框立柱 '+(i+1),'建筑',x-106,0,212,998,c=>{
      c.translate(x,0)
      c.fillStyle=grad(c,-22,0,22,0,...darkMetal)
      c.fillRect(-22,0,44,971)
      for(let sign of [-1,1]){
        c.save();c.scale(sign,1)
        path(c,'M0 991 Q32 943 31 844 Q43 858 72 968 L90 980 M0 108 Q61 214 92 206 Q78 262 0 313',grad(c,0,0,76,0,...darkMetal),ink)
        for(let j=0;j<7;j++){
          oval(c,14+j*9,289-10*j,33,9,'#6c7797',ink,3,-.4)
          oval(c,10+4*j,855+12*j,26,8,'#525d7e',ink,2,-1.1)
        }
        c.restore()
      }
    })
  })
  ;[562,964,1348].forEach((x,i)=>{
    add('vault-'+i,'穹顶拱券 '+(i+1),'建筑',x-207,0,414,928,c=>{
      c.translate(x,0)
      const metal=grad(c,0,74,0,780,'#1b203e','#31375d','#535f86','#778caf')
      path(c,'M-15 854 L-18 539 L-44 317 L-104 169 L-179 90 Q0 10 175 80 Q80 140 48 310 L14 539 L16 879',metal,edge,3)
      for(let j=0;j<11;j++) {
        let k=1-j*.065
        oval(c,0,117+j*17,k*52,k*20,'#808aad','#1f2440',4)
        oval(c,0,124+j*17,k*51,k*19,metal,ink,3)
      }
      mirror(c,()=>{
        for(let j=0;j<4;j++) {
          c.save();c.translate(j*14,-j*3)
          path(c,'M-2 314 Q12 73 154 75 Q49 107 18 306 L9 344 Z',grad(c,4,109,72,166,...darkMetal),ink,3)
          path(c,'M3 310 Q26 102 155 76 Q55 93 12 320',null,'#a5b1cd',2)
          c.restore()
        }
        path(c,'M12 288 Q16 330 62 300 L47 328 Q37 345 22 458 L17 600 L14 817 L2 874 L-1 452 Z',metal,edge,3)
        for(let j=0;j<10;j++) {
          let h=11+j*1.9
          oval(c,18+22*Math.sin(j*.35),309+13*j,h*.4,h,'#7683a6',edge,3,-.56+j*.09)
        }
        for(let j=0;j<5;j++) oval(c,13,448+j*15,18,9,'#97a8c1',edge,3,.62)
        path(c,'M5 729 L8 527 Q19 488 37 510 Q15 547 12 742',metal,edge)
      })
    })
  })
  ;[562,1301].forEach((x,i)=>{
    add('urn-'+i,'露台花座 '+(i+1),'建筑',x-126,569,252,410,c=>{
      c.translate(x,0)
      path(c,'M-78 953 L-53 876 L-36 692 L46 666 L69 867 L96 957',grad(c,-79,0,85,0,...darkMetal),ink)
      for(let j=-4;j<=4;j++) path(c,'M'+j*10+' 725 L'+j*16+' 887',null,'#8b98bd85',5)
      for(let j=0;j<5;j++)oval(c,0,892+j*13,68+j*5,13,'#475375','#282c4f')
      leaves(c,61+i,8,672,81,59,94,26,'#8c9db6','#2c3254')
    })
  })
  ;[344,390,474,894,923,962,1054,1111,1653].forEach((x,i)=>{
    add('stem-'+i,'白枝 '+(i+1),'植被',x-95,685,201,295,(c,u,a,power=1)=>{
      c.translate(x,965);c.scale(i%2?-1:1,.6+.16*(i%3));c.rotate(.06*power*Math.sin(tau*u))
      path(c,'M-15 0 C1 -80 -34 -189 -19 -236 Q-14 -190 -2 -167 Q41 -213 33 -277 Q56 -202 3 -153 L2 -84 Q40 -143 59 -124 Q8 -102 6 -66 L2 -9 Z','#c1cada','#5b6484',4)
    },{bend:'随风拂动'},{duration:4700+i*140})
  })
  add('bloom','庭心柔光','特效',284,-22,1360,1150,c=>{
    glow(c,973,544,667,555,'#edffff9d')
    glow(c,937,824,419,289,'#d5eeff99')
    glow(c,1012,811,375,260,'#fdffff6b')
    glow(c,1190,374,393,365,'#f9ffff66')
  })
  ;[[302,346,224,14],[309,685,118,17],[1371,270,152,24],[1511,311,166,29],[1663,341,96,26]].forEach(([x,y,h,size],i)=>{
    add('leaf-'+i,'垂叶 '+(i+1),'植被',x-h-52,y-h-56,h*2+104,h*2+112,c=>{
      leaves(c,831+i,x,y,i<2?17:h*.77,h,i<2?49:182,size,'#8c94b3','#222946')
    })
  })
  ;[62,1860].forEach((x,i)=>{
    add('pillar-'+i,'边廊 '+(i+1),'建筑',x-(i?341:117),-4,458,984,c=>{
      c.translate(x,0); c.scale(i?-1:1,1)
      path(c,'M-88 0 L324 0 L316 213 Q281 268 231 271 Q73 297 71 540 L68 977 H-111 Z',grad(c,-72,0,97,0,'#090916','#050616','#30344d','#0c0d24','#4b557a'),ink)
      for(let j=0;j<7;j++){
        oval(c,-10,622+19*j,94,26,'#141831','#01020c',6)
        oval(c,-9,613+19*j,90,23,'#313757','#0d0d22',4)
      }
      for(let j=0;j<7;j++) {
        path(c,'M-56 '+(280+j*17)+' Q57 '+(465+j*18)+' 193 '+(225+j*12),null,'#696d91',4)
        path(c,'M0 '+(550+j*20)+' L75 '+(450+j*29)+' L75 '+(488+j*29)+' L19 '+(567+j*18),null,'#040611',5)
      }
      path(c,'M-80 258 Q42 468 226 270 Q-14 465 -60 282',ink,edge,4)
    })
  })
  add('canopy','顶棚剪影','植被',0,0,1920,542,c=>{
    const d='M0 503 Q115 508 173 350 Q219 259 293 268 Q381 35 530 102 Q619 123 666 257 Q763 257 808 139 Q850 77 977 41 Q1043 71 1099 211 Q1216 289 1439 151 Q1567 28 1648 199 Q1696 268 1786 300 Q1896 415 1920 381 V0 H0 Z'
    path(c,d,'#000002','#060616',4)
    const r=rand(982)
    for(const [x,y] of [[64,350],[131,346],[264,207],[396,96],[665,205],[1063,138],[1180,198],[1373,157],[1499,92],[1708,201],[1865,320]]) {
      for(let j=0;j<66;j++) oval(c,x+r()*132-81,y+r()*110-47,r()*14+3,6+r()*24,'#010107',null,0,r()*3)
    }
  })
  ;[[430,749],[646,686],[702,714],[1065,728],[1163,810],[1507,833],[1602,583]].forEach(([x,h],i)=>{
    add('vine-'+i,'垂藤 '+(i+1),'植被',x-113,0,226,h+40,(c,u,a,power=1)=>{
      const r=rand(6770+i)
      const bend=power*Math.sin(tau*u)*26
      const cx=t=>x+bend*t*(2*t-1)
      path(c,'M'+x+' 0 Q'+(x-bend*.5)+' '+h/2+' '+(x+bend)+' '+h+' Q'+(x+5-bend*.5)+' '+h/2+' '+(x+11)+' 0','#040510')
      for(let j=0;j<45;j++) {
        const y=(.13+r()*.8)*h, a=r()*1.7-.9, sx=r()*.6+.46
        const dx=r()*43-21
        c.beginPath(); c.moveTo(cx(y/h),y-19); c.lineTo(cx(y/h)+dx,y)
        c.strokeStyle='#070817'; c.lineWidth=4; c.stroke()
        oval(c,cx(y/h)+dx,y,sx*13,sx*28,grad(c,x-29,y,x+23,y,'#15172b','#04050e','#0d0e1b'),null,0,a)
      }
    },{drift:'轻摆'},{duration:5300+i*270})
  })
  add('terrace','石质露台','地形',0,950,1920,130,c=>{
    const r=rand(9043)
    c.fillStyle='#000';c.fillRect(0,962,1920,130)
    for(let j=0;j<4;j++)for(let x=-110;x<1930;){
      const w=61+r()*87, y=[958,965,979,994][j], h=[9,17,22,48][j]
      c.fillStyle=grad(c,x,y,x,y+h,'#e7eef7','#394058','#000')
      c.strokeStyle='#070819';c.lineWidth=3
      c.beginPath();c.roundRect(x,y,w,h,[11,5,3,3]);c.fill();c.stroke()
      x+=w
    }
  })
  add('guard','王宫守卫','角色',493,493,651,599,sentinel,{guard:'持戟戒备',thrust:'前刺回收'},{duration:2350})
  ;[[1295,506],[1409,687]].forEach(([x,y],i)=>{
    add('wing-'+(i+1),'飞翼哨兵 '+(i+1),'角色',x-116,y-122,232,345,(c,u,a,power=1)=>{
      c.translate(x,y); c.rotate(i ? .12 : -.11); moth(c,u,a,power)
    },{hover:'振翅悬停',dip:'俯冲回升'},{duration:1900+430*i})
  })
  ;[237,318,566,755,819,1327,1418,1506,1595].forEach((x,i)=>{
    add('blade-'+i,'近景草 '+(i+1),'植被',x-152,792,304,310,(c,u,a,power=1)=>{
      c.translate(x,1084); c.rotate(.04*power*Math.sin(tau*u)+.18*Math.sin(4*i))
      const r=rand(91+i)
      for(let j=0;j<4;j++) {
        c.save(); c.translate(53-r()*107,0); c.scale((j%2?-1:1)*(.42+r()*.54),.40+r()*.75)
        path(c,'M-18 0 Q-42 -65 -18 -118 Q-13 -72 -8 -62 Q19 -138 -8 -214 Q37 -164 13 -110 Q36 -163 40 -181 Q53 -119 8 -68 L12 5 Z','#02030a')
        c.restore()
      }
    },{sway:'摇曳'},{duration:3900+i*315})
  })
  add('shade','回廊暗部','特效',0,0,1920,1080,c=>{
    const r=rand(711)
    for(let i=0;i<132;i++){
      const x=r()*1920, y=975+r()*80
      oval(c,x,y,8,8+r()*31,'#060713a6',null,0,r()*2-1)
    }
    const g=c.createRadialGradient(1002,589,433,1002,589,1140)
    g.addColorStop(0,'#00000900'); g.addColorStop(.67,'#00031370'); g.addColorStop(1,'#00000cce')
    c.fillStyle=g;c.fillRect(0,0,1920,1080)
    c.fillStyle=grad(c,0,870,0,1080,'#00000000','#00000a23','#000')
    c.fillRect(0,870,1920,210)
  })
}
