import { Draft } from '../core/drawing.js'

export function drawScarletSail(c,o={}){
  c.save();Draft.place(c,o,1050,0)
  const {sail='#db8f8e',shadow='#862d2b'}=o.colors??{}
  const {grad:G,fill:F,line:L,within:C}=Draft.pen(c),r=Draft.random(o.seed??561)
  const cloth='M887 -5 C970 69 999 169 1033 283 L1053 414 Q1115 452 1166 440 C1295 378 1389 151 1317 -5Z'
  F(cloth,G(956,168,1275,46,shadow,'#ae504f',sail,sail))
  C(cloth,()=>{
    F('M940 -8 Q1040 112 1127 402 L1072 393 Q1023 128 900 0Z','#6e252822')
    for(let i=0;i<360;i++){
      const x=861+Math.pow(r(),1.75)*485,h=60+r()**2*527
      const k=(1444-x)*.00081
      const y=i%3===0?r()*490:-22
      const d=new Path2D();d.moveTo(x+k*y,y)
      d.quadraticCurveTo(x+k*y+h*k*.8,y+h*.43,x+k*y+h*k*.91,y+h)
      L(d,.3+2*r()**2,i%4===0?'#f8c8b13e':i%2?'#7b161e30':'#3e19171d')
    }
  })
  L('M1317 -5 C1389 151 1295 378 1166 440 M887 -5 C970 69 999 169 1033 283',2.1,'#76282167')
  c.restore()
}

export function drawShipMast(c,o={}){
  c.save();Draft.place(c,o,1014,788)
  const {oak='#ae784a',ink='#5e3520'}=o.colors??{}
  const {grad:G,paint:P,line:L,at:A}=Draft.pen(c,ink)
  A(Draft.point(1015,803),.052,()=>{
    P('M-11 8 L-9 -815 L11 -815 L10 8Z',G(-11,0,11,0,ink,oak,'#caa36b','#ddbd84',oak),2.6)
    L('M-5 7 L-6 -337 M1 -608 L0 -808 M3 6 L5 -238 M7 -469 L6 -703',1.4,'#4b291747')
    L('M-3 -585 L-3 -751 M2 -238 L3 -510 M3 -525 L3 -757 M-3 8 L-1 -165',1.45,'#e4d19e97')
    P('M-10 -265 L-18 -272 L-15 -280 L-7 -276 L43 -227 Q49 -223 44 -219 Q40 -215 36 -219Z',oak,2)
    P('M-10 -313 L-33 -325 Q-41 -331 -36 -336 L-32 -338 L30 -295 Q29 -286 24 -286Z',oak,2)
    L('M-25 -329 L27 -291 M-10 -270 L41 -219',1.7,'#efd28d6f')
    P('M42 -227 Q36 -224 38 -218 Q47 -213 45 -223Z','#80522d',1.3)
  })
  c.restore()
}

export function drawBowsprit(c,o={}){
  c.save();Draft.place(c,o,1395,530)
  const {oak='#b6804c',ink='#533018'}=o.colors??{},r=Draft.random(o.seed??617)
  const {grad:G,paint:P,line:L,at:A,within:C}=Draft.pen(c,ink)
  A(Draft.point(1689,232),.746,()=>{
    const d='M-16 6 Q-23 205 -59 462 L48 462 Q17 219 13 -1 Q0 -5 -16 6Z'
    P(d,G(-29,0,25,0,ink,oak,'#8b5732',oak,'#6e3e21'))
    C(d,()=>{
      for(let i=-54;i<=55;i+=2+r()*3){
        const p=new Path2D();p.moveTo(i*.3,-5);p.quadraticCurveTo(i*.36+r()*6,190,i*1.13,464)
        L(p,1+r()*2,i%1>.23?ink:'#d4a66d')
      }
      let y=38
      for(let j=0;j<8;j++){
        A(Draft.point(0,y),-.051,()=>{
          P('M-55 -6 Q-18 -3 60 -15 V-6 Q4 5 -55 2Z','#b68d5a',2.4)
          L('M-56 -2 L58 -11',1.6,'#deb379')
        })
        y+=42+j*3
      }
    })
  })
  c.restore()
}

export function drawShipDeck(c,o={}){
  c.save();Draft.place(c,o,902,750)
  const {oak='#ab7443',ink='#663b1f'}=o.colors??{},r=Draft.random(o.seed??456)
  const {paint:P,grad:G,within:C,line:L,fill:F}=Draft.pen(c,ink)
  const d='M281 626 L310 527 L519 500 L589 585 Q570 627 663 664 C727 738 1094 703 1305 581 Q1408 562 1447 517 Q1481 711 1210 849 L812 855 L302 745Z'
  P(d,G(800,678,800,837,'#b77f4b',oak,'#6e442a','#a36635'))
  C(d,()=>{
    for(let x=640;x<1410;x+=4+r()*8){
      const p=new Path2D();p.moveTo(x,556);p.lineTo(x+27,772);L(p,.8+r()*1.8,x%10>8?'#f4cb8161':'#4329149b')
    }
    F('M560 740 C904 769 1199 742 1427 592 L1414 801 L660 875Z',G(829,742,865,807,'#ac733e','#c6945c'))
    L('M560 740 C904 769 1199 742 1427 592',5)
    L('M810 761 C1105 762 1332 662 1406 620 M755 789 C1105 801 1332 686 1406 636 M884 820 Q1221 797 1395 666',2.2)
    for(let j=0;j<123;j++){
      const x=290+220*r(),p=new Path2D();p.moveTo(x,606);p.lineTo(x+8*r(),480)
      L(p,r()*3,j%2?'#5c2e1a2e':'#e8b57140')
    }
  })
  P('M276 642 L313 546 L328 558 L333 619 L297 685Z',G(283,638,328,613,'#744624',oak,ink))
  L('M281 634 L304 674 M279 644 L301 680 M287 620 L310 658 M290 611 L309 645 M294 596 L313 636 M299 583 L321 627 M303 572 L323 620 M310 565 L325 610',1.6)
  c.restore()
}

// A single fair curve gives each strake its upward turn at the prow.
function shipBoard(x){
  const a=(x-444)/1026
  return 658+155*(1-(1-a*1.62)**2)-173*Math.pow(a,10)
}
export function drawShipHull(c,o={}){
  c.save();Draft.place(c,o,863,842)
  const {oak='#bc8a55',ink='#633b20',light='#d6aa77'}=o.colors??{},r=Draft.random(o.seed??83)
  const {grad:G,paint:P,line:L,fill:F,within:C}=Draft.pen(c,ink)
  P('M305 751 L297 670 Q288 640 329 614 L500 598 L520 500 L586 584 C571 625 597 653 657 650 Q677 645 683 666 C703 732 740 755 791 785 L771 854Z',G(349,666,724,750,'#7a4b29',oak,light))
  P('M329 614 L500 598 Q548 617 504 655 L330 685 Q359 654 329 614Z',G(417,612,428,674,'#80552f',oak,ink),2.7)
  L('M521 503 L574 586 Q552 641 611 658 L663 665 Q729 770 749 772 L531 650 L532 638 Q554 614 521 590 L528 555 L529 591 M522 539 Q527 548 564 585 Q549 635 592 655 Q615 669 658 671 L676 704 M503 600 L519 510 M533 646 Q553 604 517 594',1.7,'#8a512d')
  L('M585 662 L644 675 M579 606 Q564 637 610 655 L651 657 M509 592 L518 527 L522 534 M672 684 Q688 720 734 758',3.3,'#f4ce8c7b')
  P('M305 758 L328 676 Q426 668 471 654 L859 851Z',G(422,655,395,720,'#b1804c','#79502d'))
  const transom='M303 770 Q286 696 296 662 Q304 629 332 616 C361 624 407 669 370 675 Q323 679 317 711Z'
  P(transom,oak,2.4)
  C(transom,()=>{
    for(let j=0;j<21;j++){
      const d=new Path2D(),x=307+j*4
      d.moveTo(x-54,605);d.quadraticCurveTo(x+17,641,x-15,710+j*2);L(d,1.2+r()*2.7,j%3?ink:light)
    }
  })
  for(let j=0;j<3;j++){
    c.save();c.translate(j<2?j*61:127,j*28)
    P('M331 694 Q333 683 345 682 L515 655 Q531 653 537 667 L344 709 Q331 708 331 694Z',G(412,665,419,700,'#b68753','#8f5a31','#5b351d'),2.3)
    L('M345 686 L517 657 L532 663',2,'#cca064b2')
    c.restore()
  }
  P('M326 716 Q356 706 420 703 L413 722 L310 740Z M311 744 L417 732 L412 747 L310 772 L301 764Z','#784723',2.6)
  const strake='M305 766 Q365 786 436 656 L458 657 C571 750 752 799 958 812 C1102 827 1308 798 1448 525 C1493 684 1492 824 1367 930 Q1242 1039 1142 1068 L692 1068 Q467 1033 386 948 Q324 882 305 766Z'
  P(strake,G(855,720,834,1070,light,oak,'#ba8b55','#a2723f','#74411f'),1.9,'#8f592f')
  C(strake,()=>{
    F('M257 745 Q409 780 446 632 L536 1050 L300 948Z',G(318,869,484,788,'#764222','#a06739','#b47a46','#7e4827'))
    for(let j=0;j<148;j++){
      const x0=414+r()*905,y0=r()*322,Lg=80+r()*840
      const d=new Path2D()
      for(let x=x0-350;x<Math.min(x0+Lg,1510);x+=39)d.lineTo(x,shipBoard(x)+y0+1.6*r())
      L(d,1+r()*2.9,j%3===1?'#4b29152e':'#efd59a36')
    }
    for(let j=0;j<118;j++){
      const x=251+163*r(),d=new Path2D()
      d.moveTo(x,631);d.quadraticCurveTo(x+20,913,x+121,1042)
      L(d,.44+r()*2.8,j%3===1?'#4b291533':'#efd59a21')
    }
    for(const y0 of [47,145,249]){
      const d=new Path2D()
      for(let x=455;x<1503;x+=4)d.lineTo(x,shipBoard(x)+y0+1.1*r())
      L(d,1.5+r()*2)
      if(y0>170)continue
      for(let x0=461;x0<1496;x0+=81){
        const edge=new Path2D()
        for(let x=x0;x<=x0+81;x+=3)edge.lineTo(x,shipBoard(x)+y0+11+(x>x0+54?17:0)+1.6*r())
        edge.lineTo(x0+81,shipBoard(x0+81)+y0+12)
        L(edge,1.7)
      }
    }
    L('M306 804 Q351 836 466 743 M307 815 L326 837 L337 831 L342 851 L357 847 L354 833 L372 830 L379 845 L395 833 L391 819 L411 805 L421 826 L431 817 L425 801 L469 773 M347 913 Q423 951 500 825 M350 931 L391 942 L398 951 L414 946 L412 935 L435 917 L449 937 L467 925 L458 906 L483 884 M451 1011 Q492 952 521 927',2)
    L('M460 655 C692 837 1091 842 1276 733 Q1356 684 1446 525',5.5,'#f3d8a2ac')
  })
  P('M429 652 Q450 642 465 644 L545 1038 L500 1024Z',G(450,710,506,700,'#a27545','#85502b',oak,light),2)
  P('M401 659 Q393 653 402 649 Q452 619 466 636 L467 645 Q423 652 401 659Z',light,2.7)
  L('M431 656 L502 1013 M445 650 L534 1026 M404 652 L406 657 M413 646 L416 654 M429 638 L430 651 M438 636 L439 646 M457 631 L458 643',2.4,'#683819ad')
  L('M459 659 L520 928 M463 660 L477 745 M445 636 L446 641 M434 643 L433 646',3.6,'#ebc991b3')
  c.restore()
}
