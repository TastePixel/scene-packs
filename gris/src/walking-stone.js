scenes['walking-stone']=add=>{
  const wine='#620c20',rose='#d92f3c',ink='#91303877'
  add('sky','天光','远景',0,0,1440,900,c=>{
    twFill(c,0,0,1440,900,linear(c,0,0,0,900,['#f9e9dd','#fff4eb','#fff8f4']))
    twCloud(c,180,89,288,340,'#f5b4b72e',44)
    twCloud(c,1022,125,367,360,'#f3c1b523',1)
    glow(c,1256,668,289,442,'#fbd7d66e')
    twCloud(c,7,488,247,401,'#ffdecd39',53)
  })
  add('sun','白日','光影',1150,185,428,428,(c,u,k,p)=>{
    const tt=Math.cos(u*2*Math.PI)*p
    glow(c,1364,399,177+16*tt,177+16*tt,'#fffefade')
    oval(c,1364,399,81,81,'#fffdf8a1')
  },{shine:'光晕呼吸'},{frames:16,duration:4650})
  add('dunes','远丘','地形',0,799,1440,101,c=>{
    const r=rand(79)
    for(let i=0;i<6;i++){
      const y=840+i*12
      let d='M0 902'
      for(let x=0;x<1450;x+=4)d+='L'+x+' '+(y+Math.sin(.014*x+i)*3+Math.cos(.062*x+i)*2+r()*3)
      path(c,d+'V902Z',['#ffc3c5','#fa9099','#ed7980','#ff5866','#dc3c41','#de252f'][i])
    }
    glow(c,999,896,612,96,'#ffbbabc9')
  })
  for(const [i,[x,y,w,h,f]] of [[0,380,49,69,'#fac5c3'],[52,383,22,24,'#d5a6a6']].entries())
    twShard(add,i+1,x,y,w,h,f,5+i*6)
  add('bridge','栈桥','建筑',0,388,427,463,c=>{
    twLine(c,'M0 598H420M0 619H392M0 609L12 598L33 619L57 598L81 619L101 598L125 619L147 598L167 619L192 598L214 619L238 598L260 619L282 598M326 598L347 619L368 598L389 619L412 598',wine,2)
    for(const [x,y,r] of [[39,642,21],[84,663,42],[91,657,34],[216,647,21],[302,663,44],[309,665,37]]){
      twLine(c,'M'+x+' '+y+'a'+r+' '+r+' 0 0 1 '+(2*r)+' 0',wine,1.4)
    }
    for(const [x,y,h] of [[40,559,130],[83,598,143],[127,388,224],[170,598,159],[215,493,280],[259,598,98],[302,598,207],[390,525,327]]){
      twLine(c,'M'+x+' '+y+'v'+h,wine,x===127?1.8:1.45)
      for(let j=y+9;j<y+h;j+=54)oval(c,x,j,2,3,wine)
      if(y!==598)path(c,'M'+(x-4)+' '+(y+22)+'l4 -12l4 12l-4 8Z',wine)
    }
    twLine(c,'M112 546H148M104 465H151M31 567H49M143 513V544M128 450Q111 458 128 491M155 618L215 663H302M169 664L216 620M234 662H258',wine,1.3)
  })
  for(const [i,x,y,r] of [[1,127,618,16],[2,237,663,13]]){
    add('dial-'+i,'吊环 '+i,'建筑',x-51,y-2,102,98,(c,u,k,p)=>{
      const t=2*Math.PI*u
      c.translate(x,y);c.rotate((k==='swing'?.22:.033)*Math.sin(t)*p)
      const yy=(i===1?45:35)+(k==='pull'?7:1)*Math.sin(t)*p
      twLine(c,'M0 0V'+(yy-r),wine,1.2)
      oval(c,0,yy,r,r,null,wine,1.7)
      oval(c,0,yy,i===1?6:11,i===1?6:11,null,wine,1.2)
      if(i===1)oval(c,0,yy,2,2,wine)
      else{
        twLine(c,'M0 '+(yy+13)+'v17',wine,1)
        oval(c,0,yy+35,5,5,null,wine,1.2)
      }
    },{swing:'摇荡',pull:'升降'},{frames:20,duration:2960+i*45})
  }
  const legs=[[596,696,535,890,514],[630,721,576,879,546],[670,749,602,889,603],[678,749,646,880,628],[710,772,694,894,670],[747,778,765,890,794],[794,758,806,890,855],[827,732,836,889,875],[851,708,887,891,947],[887,669,945,889,1017]]
  for(const [i,[x,y,end,foot,m]] of legs.entries()){
    const x0=Math.min(x,end,m)-46,ww=Math.max(x,end,m)-x0+54
    add('leg-'+(i+1),'石足 '+(i+1),'生灵',x0,y-82,ww,999-y,(c,u,k,p)=>{
      const phase=u*2*Math.PI+i*.69
      const a=Math.sin(phase)*p,b=Math.cos(phase)*p
      const color=linear(c,x,y,end,foot,[i<5?'#85111b':'#dd071f',i<5?'#b22b28':'#f53645',i<5?'#8b1d21':'#dd4352'])
      const l=end+(k==='walk'?14:3)*a,y2=foot-(k==='walk'?12:3)*Math.max(0,b)
      const knee=m+(k==='walk'?10:3)*b
      const r=rand(88+i)
      for(let j=0;j<6;j++){
        const offset=r()*6-3
        c.globalAlpha=j===0?.83:.25
        const d='M'+(x+offset)+' '+y+'Q'+(knee+offset)+' '+(y+59)+' '+(l+offset*.35)+' '+y2+' Q'+(knee+(i<5?-13:13)+offset)+' '+(y+62)+' '+(x+(i<5?-11:11)+offset)+' '+(y-9)+'Z'
        path(c,d,color,color,j===0?1.4:.54)
      }
    },{walk:'迈步',idle:'屈伸'},{frames:24,duration:2160})
  }
  add('palace','行宫','建筑',439,28,560,771,c=>{
    const outline='M712 38Q520 133 471 250Q430 431 467 562L482 585L477 602Q506 667 615 722L676 770L734 793Q789 769 888 681Q980 616 981 556Q1001 421 972 269Q934 131 712 38Z'
    path(c,outline,linear(c,668,38,763,792,['#610316','#400013','#8a071e','#bb2633','#d31b3a']))
    c.clip(new Path2D(outline))
    const fill=linear(c,473,172,929,574,['#b31326','#7f0616','#530414','#83141e'])
    path(c,'M444 271L714 38L658 174L599 301V371L540 447L439 449Z',fill)
    path(c,'M475 245L710 37L612 252L592 295V367H473Z','#ea1d2f49')
    path(c,'M596 301L742 110L712 38L461 246L490 301Z','#ef273028')
    path(c,'M580 374L970 54L1021 290L879 264L745 442Z','#29091655')
    for(const [x,y,w,h] of [[672,103,94,202],[763,59,101,148],[693,245,87,195],[845,345,105,174],[766,184,79,250]]){
      const f=linear(c,x,y,x+w,y+h,['#9c1221','#760b1c','#640818'])
      twFill(c,x+1,y+24,w-2,h-24,'#2d000ad4')
      twArch(c,x,y,w,125,w*.41,f,'#51021487')
      for(const a of [x-7,x+w-10])twColumn(c,a,y+120,17,h-120,f,'#360917ad')
    }
    path(c,'M760 305L760 90H876L864 141H818Z M852 297L869 146H983L981 188Z M593 306L666 210V366L590 381Z','#36001280')
    path(c,'M440 475L595 372L689 366L766 443L934 443V561L789 632L603 706L457 621Z',linear(c,500,315,857,657,['#921020','#b4111a','#991813','#7b0b11']))
    twCloud(c,881,472,104,70,'#d73e1336',16)
    for(const [x,y,w,h] of [[812,452,38,98],[861,474,35,61],[641,546,37,109],[691,543,79,114],[768,544,41,67]]){twFill(c,x+4,y+15,w-8,h-18,'#4b02088f');twTier(c,x,y,w,h,1,'#ad131c','#730e1862',.79)}
    twCracks(c,439,38,554,752,85,713)
    path(c,'M463 602V562H501L494 570L517 558L606 601H636L686 642L741 653L801 603L785 706L712 794Z','#ce2a397d')
    twFill(c,472,561,169,40,'#6a0517')
    twTier(c,479,541,163,61,7,'#ab1a20','#78101a91')
    const hill='M654 782Q684 705 734 688Q740 665 783 651Q825 632 819 594Q847 555 914 528Q967 486 989 501L989 615L748 815Z'
    path(c,hill,linear(c,941,492,731,777,['#cd0c48','#de103c','#df243c']),'#ff9a9c7a',1)
    twCloud(c,918,630,114,104,'#ff005339',29)
    glow(c,460,562,234,278,'#ff44468f')
    glow(c,875,461,235,163,'#dd390632')
    twLine(c,'M462 301H594M462 306H593M461 319H594M593 370H678M663 213L677 142M681 145Q704 121 739 151M711 38L732 130','#4203138d',3)
  })
  for(const [i,x,y] of [[1,714,0],[2,865,115]]){
    add('finial-'+i,'风标 '+i,'建筑',x-17,y,35,66,c=>{
      twLine(c,'M'+x+' '+y+'v52m-12 -46h24',wine,2)
      path(c,'M'+x+' '+y+'l-5 12l5 10l5 -10Z',wine)
    })
  }
  add('slope','斜坡','地形',0,645,740,255,c=>{
    const d='M-10 654L36 670L244 767L394 841L413 849L431 837L447 841L460 853Q510 845 590 878L706 904H-5Z'
    path(c,d,linear(c,190,686,201,901,['#830119','#a30625','#c5142c','#eb2639']))
    c.clip(new Path2D(d))
    twCracks(c,0,661,651,245,122,77)
    for(let i=0;i<9;i++){
      const x=-22+i*49
      oval(c,x+24,892,25,68,'#64051993')
      twArch(c,x,786,51,84,21,'#b40d29',ink)
      twColumn(c,x-4,848,8,66,'#b61327',ink)
    }
    glow(c,300,884,172,141,'#ff526471')
  })
  add('orb','光环','光影',214,793,137,107,(c,u,k,p)=>{
    const t=p*Math.sin(2*Math.PI*u)
    glow(c,281,861,39+7*t,39+7*t,'#fff0dca3')
    oval(c,281,861,3.1,3.1,'#fff3da')
  },{shine:'光晕呼吸'},{frames:16,duration:2310})
  for(const [i,x,y] of [[1,1114,779],[2,885,833],[3,1158,842],[4,1332,882]]){
    add('spike-'+i,'石笋 '+i,'地形',x-33,y-29,74,932-y,c=>{
      path(c,'M'+(x-23)+' 903L'+(x-4)+' '+y+'l7 2L'+(x+34)+' 906Z',linear(c,x,y,x,900,['#ea1730','#f46964','#f9736b9e']))
      if(i===1)path(c,'M1107 774L1111 754L1117 770ZM1118 767L1120 774L1123 770Z',rose)
    })
  }
}
