scenes['tilted-tower']=add=>{
  add('sky','绯色天空','远景',0,0,1920,1080,c=>{
    c.fillStyle=linear(c,137,616,1820,45,['#fff4e8','#ffd8cd','#ffc2b9','#eca5a6']);c.fillRect(0,0,1920,1080)
    const r=rand(102)
    for(let i=0;i<22;i++)stoneWash(c,122+i,210+r()*1650,r()*400,140+r()*200,165,i%2?'#ffd2c4':'#fff0db',.10)
    glow(c,1443,238,505,465,'#fff6ef81')
  })
  add('sun','落日','光影',387,91,962,960,c=>{
    oval(c,864,587,403,398,'#fffdf8f7')
    glow(c,861,548,457,451,'#ffffffad')
    for(const r of [404,414,421,428]){
      oval(c,864,586,r,r,null,'#fffefaee',r===414?2.6:1.6)
    }
  })
  add('storm','赤云','远景',1090,418,830,607,c=>{
    const r=rand(67)
    for(let i=0;i<45;i++){
      const x=1270+r()*780,y=744+131*Math.sin(x/174)+r()*106
      stoneWash(c,i,x,y,112,90+r()*50,i%2?'#d50032':'#eb1207',.27,.22)
    }
    glow(c,1612,825,410,209,'#fe004b91')
  })
  add('city','破碎斜塔','建筑',1010,391,910,689,c=>{
    c.translate(1231,575);c.rotate(.338)
    const g=linear(c,-5,-130,515,281,['#5d0711','#6b141c','#ac113e','#43041c'])
    const shape=new Path2D('M-73 50H0V-2 L58 -55 V-81 L53 -87H57 V-120L63 -123L64 -156 L76 -189 116 -201 161 -177 166 -159 172 -156 V-132L181 -127 174 -114V-97L181 -91L175 -80 179 -53H183L179 -48 V48 H274L286 58 298 49 519 50 532 68 520 83 542 102 579 99 605 145 665 120 698 65 800 60 V500H-73Z')
    function arch(x,y,w,h){
      shape.moveTo(x,y+h);shape.lineTo(x+w,y+h);shape.lineTo(x+w,y+w*.5);shape.arc(x+w/2,y+w*.5,w/2,0,Math.PI,true);shape.closePath()
    }
    for(let i=0;i<3;i++)arch(77+i*36,-28,10,32)
    arch(110,-98,10,49)
    for(let i=0;i<6;i++)arch(-35+i*72,97,i?11:18,260)
    c.fillStyle=g;c.fill(shape,'evenodd');c.clip(shape,'evenodd')
    for(let j=-181;j<268;j+=28)path(c,`M-74 ${j} h750`,null,'#27011936',1.3)
    path(c,'M54 -113L190 -119 165 -39 120 20V63L93 33V-72Z M20 48L60 -54V-7Z M-65 199V137Q-33 38 -3 136V177H-30V106H-46V208Z','#39021056')
    glow(c,322,217,285,198,'#e4296569')
    for(let j=-105;j<340;j+=33)for(const x of [57,177,0,-73]){c.fillStyle='#32001f77';c.fillRect(x-2,j,7,4)}
  })
  add('hills','近处山脊','地形',0,427,1920,653,c=>{
    path(c,'M0 450 Q440 382 864 704 C1188 957 1374 851 1579 913 Q1686 943 1716 1000L1920 1008V1080H0Z',linear(c,782,591,1131,1120,['#430005','#b10720','#730423']))
    const r=rand(2004)
    for(let j=0;j<32;j++){
      const x=782+r()*1012
      stoneWash(c,j,x,1268-440*Math.sin((x-778)*.0022)+r()*98,125,82,j%2?'#f2305a':'#b51536',.185,.3)
    }
  })
  add('cliff','左侧断崖','地形',0,0,1036,1080,c=>{
    path(c,'M0 0H186L514 354 548 351 569 370 595 362 608 398 597 441 624 446 620 461 695 538 962 504 1030 526 996 597 422 1080H0Z',linear(c,391,100,108,1052,['#1c0003','#4e0500','#6f0c03']))
    path(c,'M0 20L205 143 352 310 302 398 203 448 467 443 301 506 261 642 91 653 0 628Z','#010001')
    path(c,'M506 357L548 390 590 369 605 432 703 541 563 563 353 625 309 551Z',linear(c,404,610,616,380,['#8b09086a','#6c0701']))
    path(c,'M375 376L400 359 421 367 423 400 391 412 372 401Z M399 318L402 307 409 317Z M412 320L423 324 420 332Z','#080003')
  })
  hero(add,956,771,38,1,'run','#8f1221','#8a2120')
  sandMotes(add,1,542,42,1351,412,'#ffffffef',619,.95)
  sandMotes(add,2,1034,103,558,485,'#fffbffff',130,.76)
  for(let i=1;i<=7;i++){
    const x=1396+(i%3)*13,y=445+11*i
    add('star-'+i,'塔窗星点 '+i,'光影',x-21,y-21,44,44,(c,u,k,p)=>{
      const angle=Math.PI*2*u+(i-1)*2,r=1.5+p*.68*Math.cos(angle)
      glow(c,x,y,r*5,r*3,'#9589fca1')
      oval(c,x,y,r*1.6,r*.7,'#e8f8ff',null,0,.31)
    },{spark:'闪烁'},{frames:18,duration:2268})
  }
}
