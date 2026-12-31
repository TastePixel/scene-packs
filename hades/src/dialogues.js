// Two conversations. Letter contours, metalwork, paper and copy remain separate from the portraits.
const hadesDialogue=(()=>{
  const ink='#08050a'
  const sin=u=>Math.sin(u*Math.PI*2)
  const bell=u=>(1-Math.cos(2*Math.PI*u))/2
  const turn=(c,x,y,a)=>{c.translate(x,y);c.rotate(a);c.translate(-x,-y)}
  function pen(c){
    const p=(s,f,k=ink,w=1.6)=>path(c,s,f,k,w)
    return [p,(s,f)=>path(c,s,f), (s,k=ink,w=1.2)=>path(c,s,null,k,w),
      (x,y,w,h,f,k=ink,l=1.3,a=0)=>oval(c,x,y,w,h,f,k,l,a),
      (x,y,i,j,...colors)=>linear(c,x,y,i,j,colors)]
  }
  // The last visible frame eases back into the first one.
  function glint(c,x,y,r){
    glow(c,x,y,2*r,2*r,'#ffbd2f56')
    path(c,`M${x-r} ${y}l${r*.88} -1l${r*.12} -${r*1.35}l1 ${r*1.35}l${r} 1l-${r} 1l-1 ${r*1.35}l-${r*.12} -${r*1.35}Z`,'#fffaba')
  }
  function owl(add){
    add('owl','雅典娜的猫头鹰','立绘',172,398,173,128,(c,t,key,v)=>{
      const [p,f,s,e,g]=pen(c)
      const tilt=key==='tilt',look=sin(t)*v, shut=tilt?0:Math.min(1,(bell(2*t)**16)*v)
      p('M234 465 Q249 451 283 463 L286 486 Q287 503 262 509 Q223 504 234 465','#896649')
      f('M229 472 Q248 489 284 479 L264 505 250 506 Q227 502 229 472','#150c0d')
      for(let i=0;i<5;i++)e(247+i*6,507,2.9,4,'#a78055','#130d10',1,-.1)
      turn(c,259,502,(tilt?.22:.043)*look)
      c.translate(look*(tilt?-1:1.5),-bell(t)*v*2)
      p('M226 443 L290 443 L288 478 Q286 499 259 501 Q225 499 226 473Z',g(226,477,288,483,'#413022','#c09256','#86633e'))
      f('M228 466 Q235 490 251 499 Q229 500 226 472Z','#08070a')
      for(const x of [241,274]){
        e(x,459,17,17,'#100f19')
        for(let i=0;i<12;i++){c.save();turn(c,x,459,i*.23+.18);s('M'+x+' 472v3','#ddbc8c',1);c.restore()}
        e(x,459,12,12,g(x-4,449,x,472,'#19203d','#8199bd','#b4cad2'),'#110e17',1)
        e(x+look*(tilt?.6:2.3),459+look*.65,8.2,8.4,'#020306',null)
        e(x-3+look,455,1.15,1,'#505575',null)
        if(shut>.01){
          c.save(); c.beginPath(); c.arc(x,459,12.5,0,7); c.clip()
          c.fillStyle='#ae8554';c.fillRect(x-13,446,26,1+12*shut);c.fillRect(x-13,471-12*shut,26,13)
          s('M'+(x-12)+' '+(447+12*shut)+'q12 3 24 0',ink,2)
          c.restore()
        }
      }
      e(258,479,11,11,'#faf7a0','#181115',1)
      e(244,479,2.3,2.3,'#f4df92','#171419',.9);e(274,479,2.3,2.3,'#f4df92','#171419',.9)
      e(258,494,2.2,2.2,'#fff59f')
      p('M258 451 Q242 462 258 476 Q274 464 258 451','#606add')
      f('M258 453L258 472 252 461Z','#acbbee')
      p('M208 429 Q222 433 257 431 L314 433 Q290 449 258 450 Q228 445 208 429',g(230,426,239,447,'#866440','#fffeb2','#69412e'))
      p('M220 432 L258 448 L303 433 Q275 431 220 432','#fffaa1','#36201d',1)
      e(258,439,2.9,2.9,'#c0fdf8')
    },{tilt:'歪头观察',blink:'眨眼巡望'},{pad:16})
  }
  function panel(add,athena){
    const gold='#d6b451'
    add('dialogue-panel','黑金对话框与羊皮纸','对话',641,602,1020,418,c=>{
      const [p,f,s,e,g]=pen(c)
      const metal=g(655,705,1638,681,'#473505','#fae98d','#796417','#ddbc49','#f4e487','#4f3c07')
      p('M675 660L1582 650 1610 633 1651 675 1625 989 801 1012 722 1012 649 723Z','#010103','#060406',5)
      p('M678 667L1615 654 1644 674 1621 976 731 976Z',metal,'#030002',5)
      p('M685 680L1635 680 1613 970 738 970Z','#080609','#372606',2)
      p('M691 754L716 741 1136 745 1140 718 1627 721 1609 966 742 966Z','#e4dfdb','#71655f',1.4)
      f('M692 759L717 744 1138 747 1143 720 1626 721 1626 731 1132 745 741 789 759 961 742 962Z','#cbc8ba')
      f('M704 833L741 855 765 891 875 966 863 965 764 897 736 856 705 841Z M1624 764L1585 850 1563 859 1516 926 1464 966 1456 966 1515 917 1557 854 1584 845Z','#8e838252')
      s('M685 671L1573 658 M707 677L1600 665','#a5997d',4)
      s('M692 683L1591 669 M1102 686L1571 677','#cabb91',1.4)
      s('M690 690L1632 681 1618 969 M742 970L1607 974','#523d05',3)
      s('M1220 689L1610 684 M756 971L987 973 1021 971 M1367 972L1506 974','#fae395',1.6)
      s('M772 988L807 982 968 984 1043 990 1293 986 1564 984','#73190c',2)
      f('M797 982l10 7 6-7 5 7 5-7 8 5 5-6 9 6 5-5 8 5 5-6 14 8 5-5 8 6 9-7 7 6 9-6 11 5 6-6 43 5 17-4 22 6 132 1-118-6Z','#ce5a09')
      for(let i=0;i<5;i++){
        c.save(); c.translate(1616-i*27,678); c.rotate(.72-i*.135); c.scale(1-i*.13,1-i*.1)
        p('M25 -14Q-17 -46 -41 -23Q-25 -6 2 -13L-13 3Q20 -9 25 -14',g(-2,-9,-12,-30,'#271d03','#8b6218','#ffdf6e','#876006'),'#060404',3)
        f('M-32 -23Q-15 -25 -2 -17Q-25 -20 -32 -23','#171203')
        c.restore()
      }
      p('M664 693Q632 747 675 759L690 788 714 927 728 980 739 972L691 746Z',metal,'#090606',4)
      s('M681 748C653 770 640 717 667 722Q681 725 675 741Q670 751 661 737Q669 732 670 740','#161007',4)
      e(730,971,6,6,'#ffeb82','#342309',2)
      const rng=rand(724)
      for(let i=0;i<80;i++){const x=706+rng()*915;c.fillStyle=['#13e19355','#c62aca55',ink,'#000'][i%4]; c.fillRect(x,693+rng()*17,2+rng()*12,1+rng()*2)}
    })
    add('dialogue-plaque','铭牌与朱红月桂','对话',638,531,530,227,c=>{
      const [p,f,s,e,g]=pen(c)
      p('M665 638 L1155 606 1156 619 1106 624 1103 739 680 732Z',g(696,665,1144,637,'#413922','#cfb88a','#615843','#a59161'),'#080504',3.5)
      p('M678 643 L1105 622 1099 734 688 725Z',g(690,686,1108,773,'#6f4e07','#dcae2e','#e9d766','#57410b','#ac8508'),'#000',4)
      p('M685 648L1096 631 1094 726 699 720Z','#3c382f','#120c07',2)
      f('M1056 633L1094 631 1094 651 1063 648Z','#070406')
      s('M752 640L1092 624M826 725L963 727','#fff6a3',2)
      s('M698 700Q738 602 923 614 M706 698L672 576 M695 704L711 540 M728 633L768 602','#060408',7)
      s('M705 666L712 545 M696 655L674 583',gold,2)
      for (const [x,y,a,z] of [[948,614,.07,.62],[913,614,-.11,.7],[844,604,-.21,.58],[800,615,-.18,1.15],[739,618,-1.04,.62],[739,641,-.81,1.14],[714,661,-1.42,.76],[716,690,-1.05,.93],[689,689,-1.58,1],[707,723,-.66,.81],[706,731,-2.11,1]]) {
        c.save();c.translate(x,y);c.rotate(a);c.scale(z,z)
        p('M-5 4Q5 -26 65 -4Q40 23 -5 4',g(12,0,64,0,...(x>900?['#ec8825','#ffca21']:['#640102','#f22b04'])),'#050206',4)
        f('M-6 3Q26 -6 45 0Q34 8 -6 3','#070308')
        c.restore()
      }
    })
    const glyph={
      A:'M1 29L9 3 18 29M5 23L14 19',Z:'M2 3L16 3 2 28 16 28',G:'M14 3L2 16 11 28 17 17 12 17',
      R:'M3 29L3 3 14 13 4 21M9 18L17 28',E:'M15 3L2 16 16 28M8 14L14 18',
      U:'M2 3L2 29 16 22 16 3',S:'M14 3L3 14 15 20 4 29',T:'M1 3L18 3 M10 4V29',
      H:'M2 3V29 M16 3V29 M2 20L16 15',N:'M2 29V3L16 28V3'
    }
    add('speaker','发言人姓名与称号','对话',768,641,299,76,c=>{
      const name=athena?'ATHENA':'ZAGREUS'
      const start=914-name.length*11.5
      for(let i=0;i<name.length;i++){
        c.save(); c.translate(start+23*i,651)
        path(c,glyph[name[i]],null,'#e3e1dc',5.3)
        c.restore()
      }
      c.fillStyle='#cd5026'; c.textAlign='center';c.font='600 19px "Avenir Next",Arial,sans-serif'
      c.fillText(athena?'Gᴏᴅᴅᴇss ᴏғ Wɪsᴅᴏᴍ':'Pʀɪɴᴄᴇ ᴏғ ᴛʜᴇ Uɴᴅᴇʀᴡᴏʀʟᴅ',914,708,277)
    })
    const lines=athena?['Here on Olympus is the opposite of everything about that','lifeless squalor you reside in. Fight on and come to us!']:['Greetings, Father. My ransacking was a delight, thank you',"for asking. So, I'll just be on my way again."]
    lines.forEach((line,i)=>add('dialogue-line-'+(i+1),'台词 · 第'+(i+1)+'行','对话',757,809+40*i,817,45,c=>{
      c.translate(764,844+40*i);c.fillStyle='#292725'; c.strokeStyle='#292725'
      c.font='700 32px "Avenir Next",Arial,sans-serif'
      c.scale((i?(athena?729:582):(athena?787:795))/c.measureText(line).width,1)
      c.lineWidth=.6;c.strokeText(line,0,0);c.fillText(line,0,0)
    }))
    add('dialogue-flare','铭牌掠光','特效',704,586,461,90,(c,t,k,v)=>{
      const x=741+382*t
      c.globalAlpha=Math.min(1,.35+bell(t)*v)
      glint(c,x,640-16*t,14)
    },{shine:'金线流光'})
  }
  return {panel,owl,pen,turn,sin,bell,glint}
})()


function hadesSpeaker(add,house){
  const {pen,turn,sin,bell}=hadesDialogue
  add('footspray','扎格列欧斯的投影','光影',890,511,113,64,c=>{
    c.translate(958,house?548:554)
    const [p,f]=pen(c)
    f(house?'M-51 2Q-23 8 -44 -8L-22 -3Q-6 -9 33 -4L24 0H42L-2 6Z':'M-42 4L-31 0 -37 -8 -29 -7 -30 -17 -19 -14 -17 -23 -9 -13 6 -9 17 -4 7 5Z','#05040ad9')
  })
  add('hero','扎格列欧斯 · 远景','角色',900,412,123,159,(c,t,k,v)=>{
    const [p,f,s,e,g]=pen(c)
    c.translate(957,house?485:488)
    if(house)c.scale(-1,1)
    const r=sin(t)*v
    p('M-10 4L-15 21 -15 33 -20 45 -24 48 -13 51 -8 33 1 24 10 44 12 59 6 64 18 60 17 41 13 32 13 13 6 0Z','#4c5572')
    f('M-11 -1L-14 25 -10 30 -3 18 0 24 12 42 16 36 11 15 9 1Z','#850c19')
    s('M-23 47L-17 47M10 62L17 60','#bc3c2d',3)
    c.translate(0,-r*1.8)
    p('M-6 -40L-13 -28 -15 -11 -20 -4 -16 -1 -8 -12 0 -19 12 1 8 18 -7 10 -13 -2 -2 -7 18 -37Z','#7e6a62')
    p('M-6 -41Q3 -46 16 -38L9 -25 14 -9 4 -2 -10 -7 -11 -22Z','#c19a83')
    p('M-11 -7L12 -16 13 -8 10 14 16 39 5 24 -5 16 -12 0','#a41323')
    f('M-13 -17L4 -29 5 -15 14 -10 12 3 1 -3 -11 -5Z','#27171c')
    e(-3,-8,3,4,'#77503e')
    p('M6 -41L0 -24 -12 -16 -12 -25Z','#473844')
    c.save()
    turn(c,8,-32,house?.12*r:.05*r)
    p(house?'M7 -42L18 -40 23 -25 35 -12 32 -4 17 -16 6 -27Z':'M4 -40L16 -36 25 -21 20 -15 17 -1 12 5 12 -5 15 -20 2 -31Z','#d0ae93')
    p(house?'M8 -40L21 -39 21 -33 12 -25Z':'M4 -37L14 -39 23 -31 20 -22 8 -26Z','#adadb0')
    s(house?'M19 -22l6 -6M24 -15l5 -6':'M16 -17l6 2M13 -4l5 2','#a81228',4)
    if(house) {
      turn(c,-5,-33,-.09*r)
      p('M-8 -43L-19 -33 -23 -21 -44 -15 -49 -22 -38 -22 -24 -32 -17 -40Z','#b79f85')
      s('M-20 -31l6 5 M-32 -26l4 7','#b00b11',5)
    }
    c.restore()
    for(let n=0;n<3;n++)e(5+n*4,-37+n*2,4,5,'#827e75')
    turn(c,-3,-43,.06*r)
    p('M-10 -53L6 -49 3 -42 -4 -35 -8 -39Z','#a57664')
    p('M-11 -46L-10 -53 -17 -55 -6 -54 -16 -62 0 -56 -2 -62 6 -56 13 -56 8 -49 2 -43 -6 -47Z','#120d17')
    f('M-11 -51L-4 -50 -6 -54 3 -50 11 -54 9 -50 0 -46Z','#b00918')
    s('M-8 -43L-4 -44','#130b0b')
  },{breathe:house?'摊手回应':'等候神谕'})
}
