import { asset } from './asset.js'
import { drawLectern, drawGlossScript, drawMarginVines, drawGlossControl } from '../assets/lectern.js'
import { drawChapel, drawVotive, drawShrineFigure, drawBlessing, drawManicule } from '../assets/shrine.js'
import { drawMarginalCat, drawWhiteHound, drawMarginalToad, drawGryllus } from '../assets/marginalia.js'

export const glossaryCatalog={
  lectern:asset('摊开的书',drawLectern,'lectern',[0,0,1920,1080],{paper:'#fff2c4'}),
  glossScript:asset('圣人小传',drawGlossScript,'lectern',[0,-20,1392,957],{ink:'#4a3220'}),
  vines:asset('花叶纹饰',drawMarginVines,'lectern',[243,58,1740,960]),
  glossButton:asset('书页图标',drawGlossControl,'lectern',[-30,-30,30,30]),
  chapel:asset('圣龛插画',drawChapel,'shrine',[-5,-7,1011,465]),
  votive:asset('祈愿烛',drawVotive,'shrine',[-48,-85,48,15],{shine:'#ffab27a8'},['flame','still']),
  pilgrim:asset('朝圣者',drawShrineFigure,'shrine',[-68,-34,61,184],{},['pray','still']),
  blessing:asset('祝祷卷轴',drawBlessing,'shrine',[-9,-10,265,100]),
  manicule:asset('指示手',drawManicule,'shrine',[-55,-6,30,318],{},['point','still']),
  marginalCat:asset('灰猫',drawMarginalCat,'marginalia',[-109,-124,168,104],{coat:'#8c7b78'},['groom','still']),
  whiteHound:asset('白猎犬',drawWhiteHound,'marginalia',[-236,-81,205,101],{fur:'#fffaf1'},['wag','still']),
  toad:asset('斑点蟾蜍',drawMarginalToad,'marginalia',[-141,-79,179,103],{jade:'#3d928a'},['breathe','still']),
  gryllus:asset('长腿异鸟',drawGryllus,'marginalia',[-72,-106,90,110],{plumes:'#436582'},['turn','still'])
}
