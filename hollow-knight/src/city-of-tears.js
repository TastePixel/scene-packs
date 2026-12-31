scenes['city-of-tears'] = function(add) {
  const ink='#060923', ebony='#020317', tau=Math.PI*2
  const grad=(c,x,y,X,Y,...stops)=>linear(c,x,y,X,Y,stops)
  function mirrored(c,draw) {
    for(const sign of [-1,1]){c.save();c.scale(sign,1);draw(sign);c.restore()}
  }
  function soldier(c,u,act,power=1) {
    const wave=power*Math.sin(tau*u), jab=act==='stab'?power*Math.sin(Math.PI*u)**8:0
    const shell=grad(c,807,632,874,723,'#54698e','#949cba','#566688')
    const p=(d,f=null,s=ink,w=4)=>path(c,d,f,s,w)
    c.lineCap='round';c.lineJoin='round'
    p('M809 725 L816 762 Q793 772 788 789 Q801 768 822 765 Q821 753 814 720 M779 709 L758 749 Q727 768 723 788 L747 766 L765 755 L790 719',ink)
    c.translate(781,727);c.rotate(.025*wave-jab*.17);c.translate(-781-jab*14,-727+3*wave)
    p('M811 656 L784 632 L750 632 L742 624 L730 623 L726 630 L736 627 L741 632 L730 642 L744 641 L754 636 L782 636 L811 667 Z',ink)
    p('M823 655 C774 675 764 718 790 734 C806 748 829 727 839 710 Z',shell)
    p('M798 679 Q783 716 828 722 M816 665 Q787 707 839 712',null,ink,4)
    c.save()
    c.translate(801,715);c.rotate(.07*wave-jab*.14);c.translate(-801-jab*22,-715)
    p('M616 635 L761 678 L783 704 Z',grad(c,708,666,704,689,'#8698bc','#f3dbe1','#808fb0'),ink,3)
    p('M746 684 L827 717',null,ink,7)
    p('M754 680 L741 678 L744 686 L759 695 L770 695 L768 687 Z',ink)
    c.restore()
    c.translate(836,712);c.rotate(-wave*.062);c.translate(-836,-712)
    p('M821 638 C800 654 791 711 831 717 L854 696 L835 650 Z',shell)
    p('M832 653 C798 701 840 736 871 724 C903 707 916 626 904 596 Q896 645 872 657 Q891 634 883 601 Q870 663 832 653 Z',shell)
    p('M835 710 Q842 725 851 717 Q867 735 874 715 Q866 722 865 710 Q845 696 835 710','#fff5ef')
    oval(c,842,700,11,12,'#ffbe92',ink,3)
    glow(c,846,697,18,18,'#fdd5c19f')
  }
  function heavy(c,u,act,power=1){
    const wave=power*Math.sin(tau*u), rush=act==='charge'?power*Math.sin(Math.PI*u)**6:0
    const shell=grad(c,1388,601,1430,766,'#7f8aa6','#707a98','#394568')
    const p=(d,f=null,s=ink,w=4)=>path(c,d,f,s,w)
    c.lineJoin='round';c.lineCap='round'
    p('M1431 734 L1473 759 Q1497 759 1518 747 L1483 749 L1446 727 Z M1393 739 L1371 749 Q1342 750 1319 790 L1335 790 Q1344 761 1386 759 Z',ink)
    c.translate(1374,744); c.rotate(wave*.019-rush*.123);c.translate(-1374-rush*65,-744+wave*3)
    p('M1419 653 L1482 628 L1525 652 L1543 646 L1554 653 L1557 662 L1547 654 L1539 652 L1543 665 L1527 667 L1519 657 L1478 635 L1438 655Z',ink)
    p('M1295 789 L1299 729 L1323 727 L1309 792 Z',grad(c,1295,0,1323,0,'#030615','#162344','#313651'))
    p('M1351 636 Q1447 567 1473 687 Q1486 751 1413 754 Q1346 754 1339 694 Z',shell)
    p('M1461 656 Q1466 745 1386 749 M1446 627 Q1442 718 1353 727',null,ink,5)
    c.save()
    c.translate(1370,728); c.rotate(.025*wave-.21*rush);c.translate(-1370-rush*19,-728)
    p('M1236 724 L1336 690 L1381 741 Z',grad(c,1323,694,1314,734,'#8795b6','#ebdce0','#aca2ad'),ink,3)
    p('M1343 697 Q1335 715 1350 721 Q1377 723 1370 698 Z','#202c53')
    c.restore()
    c.translate(1352,680); c.rotate(.03*wave); c.translate(-1352,-680)
    p('M1325 643 Q1333 616 1337 617 L1356 648 Z',shell)
    p('M1309 659 Q1291 699 1331 704 Q1341 716 1363 697 L1357 657 Z','#faf7fd')
    p('M1307 655 Q1293 624 1302 601 Q1322 642 1362 630 Q1379 626 1373 609 Q1386 612 1386 630 C1433 693 1359 729 1342 689 Q1335 710 1319 694 Q1304 691 1307 655 Z',shell)
    oval(c,1357,678,14,16,'#ffa663',ink,4)
    oval(c,1354,674,4,4,'#fff0bd')
    p('M1307 666 Q1294 694 1325 697 Z','#ffa154',ink,3)
    oval(c,1309,679,2,4,'#ffecbb')
    glow(c,1355,679,20,20,'#ffce8266')
  }
  function airborne(c,u,act,power=1){
    const wave=power*Math.sin(tau*u), dive=act==='dive'?power*Math.sin(Math.PI*u)**4:0
    const shell=grad(c,502,124,625,256,'#26345a','#515c78','#39445e')
    const p=(d,f=null,s=ebony,w=4)=>path(c,d,f,s,w)
    c.translate(554+8*wave+44*dive,213+19*wave+72*dive);c.rotate(.028*wave+dive*.25);c.translate(-554,-213)
    c.lineCap='round';c.lineJoin='round'
    c.save()
    c.translate(554,192);c.rotate(.22*power*Math.sin(tau*4*u));c.scale(1,1-.23*power*(1-Math.cos(tau*4*u)))
    c.filter='blur(6px)'
    for(let j=0;j<5;j++)oval(c,-55,-55+j*7,68,25,'#b8b1a52f',null,0,-.62+j*.22)
    c.restore()
    p('M528 207 L501 192 L462 207 L455 224 L457 205 L444 211 L449 203 L437 207 L439 199 L448 197 L463 201 L502 187 L530 190 Z',ebony)
    c.save();c.translate(546,248);c.rotate(.13*wave);c.translate(-546,-248)
    p('M537 251 L536 295 Q507 329 509 341 Q524 311 544 298 L547 256 M551 264 L572 289 Q555 308 554 323 L580 289 L563 255',ebony)
    c.restore()
    p('M568 254 L671 325 L578 244 Z','#5b657c',ebony,3)
    p('M528 199 Q509 270 561 267 Q587 263 585 219 Z',shell)
    p('M523 224 Q545 249 583 246 M522 250 Q545 263 577 261 M534 201 L565 214',null)
    p('M522 160 Q519 229 581 236 L599 201 Q576 174 522 160 Z',shell)
    p('M577 211 Q571 240 614 233 Q639 217 616 202 Z','#eddfd5')
    p('M561 158 C530 226 595 254 622 209 Q664 153 638 110 Q634 154 614 161 Z',shell)
    oval(c,591,209,12,14,'#c98e59',ink,4,.5)
    oval(c,617,222,5,10,'#ffc275',ink,3,.55)
  }
  function paver(c,x,y,w,h,colors,border=ink) {
    c.fillStyle=grad(c,x,y,x,y+h,...colors)
    c.strokeStyle=border; c.lineWidth=2.4
    c.beginPath();c.roundRect(x,y,w,h,[10,7,8,6]);c.fill();c.stroke()
  }
  add('vault','地下水道','远景',0,0,1920,1080,c=>{
    const r=rand(572)
    c.fillStyle=grad(c,0,0,0,1080,'#142450','#0b1538','#2c4774','#304978','#0b1740')
    c.fillRect(0,0,1920,1080)
    glow(c,1075,723,840,539,'#5e8cad')
    glow(c,1169,684,434,279,'#a5c5ec')
    for(let j=0;j<74;j++) {
      const x=r()*1920
      c.fillStyle=j%2?'#2972a114':'#17275725'
      c.fillRect(x,0,r()*23,r()*660)
      glow(c,x,r()*960,90,152,'#6885b914')
    }
    const noise=document.createElement('canvas')
    noise.width=noise.height=170
    const ctx=noise.getContext('2d'), grain=ctx.createImageData(170,170)
    for(let i=0;i<grain.data.length;i+=4) {
      const tone=r()>.5?255:10
      grain.data.set([tone,tone,tone,r()*6],i)
    }
    ctx.putImageData(grain,0,0)
    for(const scale of [1,3,8]) {
      c.save();c.scale(scale,scale)
      c.fillStyle=c.createPattern(noise,'repeat');c.fillRect(0,0,1920/scale,1080/scale)
      c.restore()
    }
  })
  ;[[222,599,1],[642,611,.74],[1222,600,1.05],[1706,735,.89]].forEach(([x,y,k],i)=>{
    add('arch-'+i,'引水廊拱 '+(i+1),'建筑',x-283,y-363,566,706,c=>{
      c.save(); c.translate(x,y); c.scale(k,k); c.filter='blur(1.65px)'; c.globalAlpha=i===2 ? .26 : i===1||i===3 ? .21 : .44
      const r=rand(849+i)
      c.lineWidth=4
      path(c,'M-160 297 L-160 -56 C-130 -292 114 -268 155 -56 L166 297 L204 297 L205 -93 C135 -414 -149 -407 -204 -91 L-220 297 Z','#101d41','#1f3457',7)
      for(let j=0;j<18;j++){
        const a=(j+.5)*Math.PI/18
        c.save()
        c.translate(Math.cos(a)*199,-Math.sin(a)*276-17)
        c.rotate(-a)
        paver(c,-29,-24,59,48,['#435f88','#253d68','#182c4d'],'#122447')
        c.restore()
      }
      mirrored(c,()=>{
        paver(c,131,-63,65,359,['#51678b','#091636'])
        for(let j=0;j<4;j++) oval(c,166,-36-j*9,42,12,'#1d355e','#324365',4)
      })
      path(c,'M-135 -65 Q-85 -214 0 -189 Q12 -22 89 22 Q-110 11 -135 -65Z','#0d1641')
      for(let j=0;j<39;j++){
        const x=-118+r()*170, len=42+r()*157
        path(c,'M'+x+' -199 L'+(x+r()*18-12)+' '+(len-139)+' L'+(x+14)+' -170','#0b163f')
      }
      c.restore()
    })
  })
  ;[[686,904],[812,896],[1440,946],[1792,333],[1901,391],[950,559]].forEach(([x,y],i)=>{
    add('drain-'+i,'泄水孔 '+(i+1),'建筑',x-65,y-57,130,225,c=>{
      const a= i>=3 ? .27 : .78
      c.globalAlpha=a
      oval(c,x,y,38,39,'#122650','#52719b',3)
      oval(c,x+2,y+5,26,24,'#020d29','#273769',4)
      c.fillStyle=grad(c,x,y+10,x+30,y+10,'#4d72a055','#2c5183a1','#2d3a621f','#89b8df59')
      if(i!==3&&i!==4)c.fillRect(x-12,y+16,31,141)
    })
  })
  add('retaining-wall','石砖护堤','建筑',1530,433,390,647,c=>{
    const r=rand(135)
    c.globalAlpha=.38;c.filter='blur(2px)'
    for(let j=0;j<18;j++){
      for(let x=1944;x>1842-14*j+r()*42;x-=72) {
        paver(c,x-84+j%2*25,452+j*34,70,36,['#253b66','#182655','#0f2042'],'#152347')
      }
    }
  })
  add('ambient','廊下阴影','远景',0,161,1920,700,c=>{
    c.fillStyle=grad(c,0,195,0,650,'#02133800','#0412339e','#12234c55','#121c3b00')
    c.fillRect(0,195,1920,455)
    glow(c,701,429,548,225,'#0a153662')
    glow(c,373,556,477,276,'#030c3274')
  })
  function railing(c,near) {
    const dark=near?'#03041b':'#091433', light=near?'#151e38':'#162a51'
    const p=(d,w=3)=>path(c,d,null,dark,w)
    mirrored(c,()=>{
      p('M0 70 Q21 124 153 77 L153 205 M0 80 Q17 143 159 86 M0 90 Q7 154 159 114 M0 110 Q25 183 155 151 M0 120 Q24 160 21 208 M0 70 Q13 101 21 77 M4 189 L48 209')
      path(c,'M0 205 V99 Q29 90 0 77 L0 22 L-5 49 L-2 75 Q-30 85 0 98',light,dark)
      path(c,'M0 50 L6 32 L0 16 L-7 32Z',dark,dark)
      path(c,'M130 205 C128 121 170 128 153 106 C157 126 137 126 134 110 Q129 128 89 121 Q81 125 91 137 Q100 140 101 130 Q99 126 96 130 M135 133 Q128 101 111 129 Q97 153 77 147 Q54 137 80 120 M30 206 Q39 146 86 145 Q109 121 120 180 M0 135 C44 185 82 146 59 142 C38 135 41 157 53 155 L50 149',null,dark,4)
      p('M113 204 Q93 184 31 172 M22 148 L22 76 M83 121 Q80 97 62 101')
      p('M153 145 L153 58',4)
      oval(c,153,51,6,12,dark)
    })
    oval(c,153,177,22,42,light,dark)
    p('M131 161 Q152 152 175 159 M132 194 Q153 188 175 193',4)
  }
  for(let i=0;i<7;i++){
    add('railing-'+i,'长廊围栏 '+(i+1),'建筑',i*312+11,0,364,246,c=>{
      c.translate(193+i*312,15)
      c.scale(1.02,1)
      c.globalAlpha=.8; c.filter='blur(1px)'
      railing(c,false)
    })
  }
  add('promenade','上层长廊','建筑',0,0,1920,278,c=>{
    c.filter='blur(1px)'
    for(let x=-22;x<1920;x+=94) paver(c,x,214,95,31,['#374a72','#10204b','#0e1935'])
    path(c,'M392 222 V-8 H407 V92 Q464 9 613 -29 Q818 22 847 80 V-11 H860 V218 H848 V91 Q814 29 619 -21 Q464 19 409 106 V222 Z','#0f1b3d','#060d26')
    for(let x of [401,858]) path(c,'M'+(x-20)+' 107 L'+x+' 58 L'+(x+13)+' 99 L'+x+' 92Z','#152550','#050c25')
  })
  add('rose','尖塔花饰','道具',905,96,181,710,c=>{
    c.translate(996,0); c.lineJoin='round'
    const dark='#0a1334', en='#5b7893'
    c.filter='blur(.55px)'
    path(c,'M0 137 L11 206 H3 L9 233 H3 C70 326 6 315 9 365 L-5 425 L-22 340 Q-45 302 -5 232 L-15 229 L-5 222 L-12 209 Z','#0e1e44',ebony,3)
    path(c,'M0 245 L0 795',null,'#182659',4)
    mirrored(c,()=>{
      path(c,'M0 243 C26 206 58 355 11 318 C31 312 50 329 17 371 C26 338 59 358 47 327 C38 308 16 326 30 334 Q36 338 37 328 M0 396 C17 365 60 383 45 347 Q39 337 33 344 Q30 353 41 354 Q42 348 39 350 M22 312 C45 298 19 224 0 245','#1d2f54',dark)
      path(c,'M23 314 C50 308 19 196 0 245 M17 369 Q51 350 48 366 Q40 377 18 380 M24 373 Q42 339 36 333',null,'#64809e',2)
      for(let j=0;j<5;j++){
        oval(c,6,268+j*10,4,6,en,dark,2,-.41)
        oval(c,14,279+j*10,3.5,6,en,dark,1.5,-.46)
        oval(c,24-j,301+j*10,3,5,en,dark,2,-.18)
        oval(c,10,399-j*7,3.5,13,en,dark,1.6,.77)
      }
      oval(c,5,429,5,24,'#435581',dark,3,-.24)
      oval(c,7,328,5,7,null,en,4)
      oval(c,6,356,3,5,en)
      oval(c,12,347,3,3,en)
    })
    for(let y=453;y<478;y+=8) oval(c,0,y,8,5,'#304776',dark,2)
  })
  ;[0,1].forEach(i=>{
    add('lamp-'+(i+1),'双翼街灯 '+(i+1),'建筑',i?1178:230,340,530,495,(c,u,a,power=1)=>{
      const x=i?1443:498
      c.translate(x,i?-19:0);c.filter='blur(1px)'
      const iron='#02041a'
      path(c,'M-3 734 L-4 435 L-61 405 Q-15 430 -5 414 L0 401 L5 414 Q26 433 61 405 L4 435 L3 739 Z',iron,iron,2)
      path(c,'M-23 814 Q-8 793 -8 754 L0 728 L8 759 Q8 793 20 819 Z','#152556',ink)
      for(let j=0;j<4;j++)oval(c,0,748+j*6,10+j*2,4,'#030717','#26385c',2)
      mirrored(c,()=>{
        const p=(d,w=6)=>path(c,d,null,iron,w)
        p('M0 453 C7 414 43 451 24 456 C11 460 10 440 28 442 C38 443 60 430 45 425 C30 420 36 439 41 430 M-2 467 C19 472 28 490 14 490 C5 490 9 479 14 482 M1 427 Q36 426 43 410 Q46 391 57 401 Q62 411 56 411')
        p('M2 426 C45 433 49 386 64 429 C73 449 56 486 83 497 Q112 504 102 488 Q91 479 88 490 Q88 496 96 492 M62 437 Q69 423 79 487 L76 447 Q72 407 56 411')
        p('M49 436 Q62 450 58 473 Q57 486 72 485 M65 448 Q48 445 56 457 Q63 460 60 452',4)
        const lampX=i?112:94
        c.translate(lampX,550)
        oval(c,0,-42,4,8,iron)
        path(c,'M-21 -16 Q-20 -24 -13 -30 L-6 -31 L0 -39 L8 -32 L14 -31 L23 -16 Z','#263653',iron,3)
        oval(c,0,0,22,21,'#d5e8ff','#62769a',2)
        const pulse=power*Math.sin(tau*u)
        c.globalAlpha=Math.min(1,.86+.12*pulse)
        glow(c,0,0,135,133,'#d6e7ff9a')
        glow(c,0,0,84,101,'#fff5edb5')
      })
    },{glimmer:'暖光明灭'},{duration:3200+i*230})
  })
  add('reflections','堤下水流','远景',286,749,1310,331,c=>{
    const r=rand(44)
    for(let j=0;j<136;j++){
      const x=410+r()*1060, y=759+r()*300
      oval(c,x,y,1+r()*1.8,3+r()*5,'#98baf72b')
    }
  })
  add('arch-light','雾中反光','特效',224,213,1514,861,c=>{
    glow(c,998,646,602,370,'#abd7ed78')
    glow(c,1310,555,177,184,'#fee6f588')
    glow(c,1316,540,102,91,'#fcf5ffbf')
    glow(c,582,579,158,172,'#fbe8e850')
  })
  ;[[1222,729,71,66],[1196,719,52,78]].forEach(([x,y,w,h],i)=>{
    add('carapace-'+i,'甲壳茧 '+(i+1),'道具',x-w-12,y-h-14,w*2+24,h*2+27,c=>{
      const shade=grad(c,x-w,y,x+w,y,'#405b8b','#8ba5c8','#3a5480','#4d6580','#172740')
      c.filter='blur(1.25px)'
      const d='M'+(x-w)+' '+(y+44)+' Q'+(x-w-6)+' '+(y-h)+' '+x+' '+(y-h)+' Q'+(x+w+3)+' '+(y-h)+' '+(x+w)+' '+(y+25)+' L'+(x+w)+' '+(y+66)+' H'+(x-w)+'Z'
      path(c,d,shade,'#213858')
      c.clip(new Path2D(d))
      c.translate(x,y)
      for(const Y of [-61,-40,0,26,49]){
        c.beginPath();c.moveTo(-w,Y-10);c.quadraticCurveTo(0,Y-26,w,Y-6)
        c.strokeStyle='#293957';c.lineWidth=7;c.stroke()
        c.translate(0,-3);c.strokeStyle='#dce6e6';c.lineWidth=4;c.stroke();c.translate(0,3)
      }
      glow(c,-16,-52,50,61,'#c2d6f18a')
    })
  })
  add('wrought-iron','左端护栏','建筑',-125,493,571,335,c=>{
    c.translate(169,513);c.scale(1.32,1.36)
    c.lineCap='round'
    railing(c,true)
    path(c,'M161 208 V47 L154 34 L161 20 L169 34 L163 47 V208Z',ebony,ebony,3)
    path(c,'M-8 206 V51 L-14 42 L-8 10 L-4 44 L-8 53 V211 M3 207 V53 L-4 39 L3 10 L10 39 L3 54 V211',ebony,ebony,4)
    c.translate(-182,0)
    paver(c,0,50,10,137,['#526180','#0c1027'])
  })
  add('remains','遗落的护甲','道具',-30,678,255,129,c=>{
    path(c,'M-8 684 L67 711 Q101 696 98 741 Q96 784 68 797 L-8 791','#384263',ebony,5)
    path(c,'M68 717 Q64 730 38 737 Q89 765 66 756 Q41 759 63 780 L-10 764 L-11 695 Z','#202745',ink,4)
    oval(c,141,759,37,46,'#19223c',ebony,5,-.62)
    oval(c,128,762,25,40,'#6c6f82',ebony,5,-.83)
    path(c,'M105 728 Q137 734 173 753 L168 774 Q145 784 142 769 L152 757 L101 736 Z','#090c22',ebony,3)
  })
  ;[[613,757],[1091,771]].forEach(([x,y],i)=>{
    add('shard-'+i,'碎裂墙石 '+(i+1),'道具',x-65,y-61,130,113,c=>{
      c.translate(x,y)
      if(i)c.scale(-.6,.6)
      path(c,'M-56 38 L-42 -2 L-12 -18 L-15 -36 L44 -45 L54 29 L39 48Z','#040726','#142348',4)
      path(c,'M-41 -2 L-16 -22 L2 32 M14 28 L9 -34 L34 -39 L37 48 M-16 -22 L13 -36 L-15 -36',null,'#27385e',5)
      oval(c,8,35,56,7,'#181e3f',ink,4)
    })
  })
  add('flood','积水倒影','地形',0,968,1920,112,(c,u,a,power=1)=>{
    const r=rand(372)
    c.fillStyle=grad(c,0,996,0,1080,'#101f3c00','#07122f','#131f49')
    c.fillRect(0,975,1920,109)
    for(let j=0;j<88;j++) {
      let x=r()*1920,y=1006+r()*9-5
      glow(c,x+12*(Math.sin(j)+power*(Math.sin(u*tau+j)-Math.sin(j))),y,48+r()*76,r()*7+1,'#74b6dc59')
    }
  },{ripple:'波纹'},{duration:4300})
  add('quay','石砌栈道','地形',-66,778,1686,242,c=>{
    const r=rand(491)
    c.fillStyle=grad(c,0,817,0,1010,'#030615','#03061b9e','#0e1a3100')
    c.fillRect(0,820,1584,187)
    c.lineJoin='round'
    for(const [x,n] of [[202,3],[352,3],[1045,4],[1518,2]]){
      for(let j=0;j<6;j++)for(let k=0;k<n;k++) {
        if(r()<.23&&x<1500)continue
        c.globalAlpha=x===1518 ? .83 : .3+r()*.34
        paver(c,x+k*44+j%2*8,831+j*29,43,31,['#172c57','#090e2b','#16234b'])
        c.globalAlpha=1
      }
    }
    for(let j=0;j<4;j++){
      for(let x=-20;x<1581;){
        const w=r()*53+29, y=798+j*11+r()*6
        const col=j===0?['#667bac','#284268','#0c1630']:j===1?['#394e7c','#132347','#07132d']:['#263868','#0d1739','#080c21']
        oval(c,x,y,w/2,8+r()*10,linear(c,x-3,y-15,x+5,y+12,col),ink,3,r()*.2-.1)
        oval(c,x-w/5,y-6,w/7,3,'#7191af34')
        x+=w*.74
      }
    }
    for(let j=0;j<61;j++){
      oval(c,r()*1590,814+r()*33,r()*18+8,r()*7+3,'#131f43',ink,2,.39-r()*.7)
    }
  })
  add('sentry-air','飞翼哨兵','角色',298,-48,594,696,airborne,{hover:'振翅盘旋',dive:'俯冲'},{duration:1820})
  add('sentry','长枪哨兵','角色',408,461,630,425,soldier,{brace:'枪尖格挡',stab:'挺枪'},{duration:1500})
  add('sentry-heavy','重甲哨兵','角色',947,480,667,413,heavy,{breathe:'横刀戒备',charge:'突进'},{duration:1990})
  ;[203,402,624,853,1301,1486,1721].forEach((x,i)=>{
    add('rill-'+i,'落水光线 '+(i+1),'特效',x-22,0,46,1080,c=>{
      c.globalAlpha=i===6 ? .89 : i<2 ? .05 : .17
      c.fillStyle=grad(c,x-7,0,x+8,0,...(i===6?['#070c1a','#000108','#020627','#292e55','#010315']:['#0f293800','#72b1d2','#1f3265','#6095c2','#34588700']))
      c.fillRect(x-7,0,16,1080)
      if(i===2||i===3||i===4)c.fillRect(x+19,0,2,1080)
    })
  })
  add('rain','落雨','特效',0,0,1920,1080,(c,u,act,power=1)=>{
    const r=rand(551)
    for(let j=0;j<406;j++){
      const x=r()*1920, h=3+r()*10, start=r(), y=(start+u*(1+j%2))%1*1102-11
      const a=.04+r()*.19
      if(power<1){
        const still=start*1102-11
        c.globalAlpha=a*(1-power)*Math.min(1,Math.abs(still-58)/240)
        oval(c,x,still,1.2,h,'#aedbff')
      }
      c.globalAlpha=Math.min(1,power*a)*Math.min(1,Math.abs(y-58)/240)
      oval(c,x,y,.6+r(),h,'#aedbff')
    }
  },{rain:'雨幕'},{duration:1500,frames:30})
  ;[[1266,992],[1423,891],[1651,957],[1783,922],[1783,963],[1918,965]].forEach(([x,y],i)=>{
    add('post-'+i,'岸边立桩 '+(i+1),'道具',x-41,y-62,100,281,c=>{
      c.translate(x,y)
      c.rotate(-.041)
      c.filter='blur(1.5px)'
      path(c,'M-12 203 L-11 7 L9 7 L16 208','#050a1e','#1b3252',5)
      oval(c,0,0,18,20,'#030817','#1d3152',4)
      oval(c,0,-1,6,7,'#243954')
    })
  })
  add('shadow','边缘暗部','特效',0,0,1920,1080,c=>{
    const shade=c.createRadialGradient(1107,621,379,1107,621,1210)
    shade.addColorStop(0,'#03051200');shade.addColorStop(.58,'#01021142');shade.addColorStop(1,'#00020cd6')
    c.fillStyle=shade; c.fillRect(0,0,1920,1080)
    c.fillStyle=grad(c,0,773,0,1080,'#01041500','#040b201c','#01022052')
    c.fillRect(0,774,1920,306)
  })
}
