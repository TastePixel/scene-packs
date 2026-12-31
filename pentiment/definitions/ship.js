import { drawShipSky, drawBoreas, drawZephyr, drawCloudScroll, drawShipHills, drawShipSea, drawWaveTip } from '../assets/ship-water.js'
import { drawScarletSail, drawShipMast, drawBowsprit, drawShipDeck, drawShipHull } from '../assets/ship-wood.js'
import { drawShipPainter, drawFlowerFool, drawShipFlowers, drawJugglingFool, drawMarotte, drawMastFool, drawBannerFool, drawShipPennon, drawShyFool, drawHornFool, drawShipTrumpet, drawHiddenFool, drawRailGrip, drawFallingFool } from '../assets/ship.js'
import { asset } from './asset.js'

const shipSkin={ink:'#100c0b',skin:'#dfaf8c'}
export const shipCatalog={
  shipSky:asset('风云天幕',drawShipSky,'ship-water',[0,0,1920,301],{blue:'#163667',mist:'#b4b6b0'}),
  boreas:asset('北风神',drawBoreas,'ship-water',[-179,-164,125,139],{blue:'#1c3659',chalk:'#ada590'}),
  cloudScroll:asset('卷云带',drawCloudScroll,'ship-water',[-4,-7,345,47],{cloud:'#d9dfd4'}),
  zephyr:asset('金色风丝',drawZephyr,'ship-water',[-3,-9,365,172],{gold:'#ffbd4d'},['blow','still']),
  shipHills:asset('海岸群峰',drawShipHills,'ship-water',[-3,-95,1923,5],{hill:'#39607a',far:'#507588'}),
  shipSea:asset('涌浪海面',drawShipSea,'ship-water',[0,0,1920,784],{haze:'#b3b5a5',ocean:'#687f7e',deep:'#455a5a'}),
  waveTip:asset('浪尖',drawWaveTip,'ship-water',[-101,-60,91,12],{light:'#d2d4bc',dark:'#234440'},['surge','still']),
  scarletSail:asset('绯红大帆',drawScarletSail,'ship-wood',[-166,-7,298,448],{sail:'#db8f8e',shadow:'#862d2b'}),
  shipMast:asset('桅杆与横钉',drawShipMast,'ship-wood',[-30,-804,63,27],{oak:'#ae784a',ink:'#5e3520'}),
  bowsprit:asset('船首斜桅',drawBowsprit,'ship-wood',[-68,-313,310,79],{oak:'#b6804c',ink:'#533018'}),
  shipDeck:asset('内舷和甲板',drawShipDeck,'ship-wood',[-630,-253,559,108],{oak:'#ab7443',ink:'#663b1f'}),
  shipHull:asset('船板与舷梯',drawShipHull,'ship-wood',[-578,-346,618,229],{oak:'#bc8a55',ink:'#633b20',light:'#d6aa77'}),
  shipPainter:asset('红帽旅人',drawShipPainter,'ship',[-78,-411,83,24],{...shipSkin,coat:'#89725a',cap:'#a74934',hose:'#344945',tunic:'#a95644',hair:'#ac7941'},['gaze','still']),
  flowerFool:asset('献花人',drawFlowerFool,'ship',[-104,-226,94,6],{...shipSkin,hood:'#4e693f',coat:'#93372c',brocade:'#b48b37'},['nod','still']),
  shipFlowers:asset('白百合花束',drawShipFlowers,'ship',[-100,-87,39,38],{ink:'#100c0b',leaf:'#597040',flower:'#d0ab64'},['sway','still']),
  jugglingFool:asset('双杖弄臣',drawJugglingFool,'ship',[-87,-351,170,75],{...shipSkin,ochre:'#b48633',blue:'#435e70',coat:'#94382d'},['juggle','still']),
  marotte:asset('弄臣戏杖',drawMarotte,'ship',[-80,-47,132,78],{ink:'#100c0b',oak:'#865831',green:'#4a6843',red:'#932f21'},['flourish','twirl','still']),
  mastFool:asset('金轮领舞人',drawMastFool,'ship',[-165,-233,241,224],{...shipSkin,green:'#416548',gold:'#d0ab4b',red:'#96392a'},['wave','still']),
  bannerFool:asset('执旗人',drawBannerFool,'ship',[-136,-265,138,92],{...shipSkin,red:'#95402e',gold:'#d3ae50',green:'#3c624e'},['laugh','still']),
  shipPennon:asset('金色三角旗',drawShipPennon,'ship',[-55,-265,368,55],{ink:'#100c0b',gold:'#c89938',red:'#9a3828',oak:'#775432'},['flutter','still']),
  shyFool:asset('掩面人',drawShyFool,'ship',[-113,-260,144,79],{...shipSkin,coat:'#385b54',gold:'#be973d',hood:'#204c4a',red:'#923223'},['hide','still']),
  hornFool:asset('吹号手',drawHornFool,'ship',[-95,-159,127,121],{...shipSkin,gold:'#c89e43',red:'#a34936',leaf:'#355c41'},['play','still']),
  shipTrumpet:asset('长号角',drawShipTrumpet,'ship',[-65,-39,124,41],{...shipSkin,brass:'#c49738'},['blow','still']),
  hiddenFool:asset('探头人',drawHiddenFool,'ship',[-83,-68,95,62],{...shipSkin,gold:'#c79a3d',red:'#a5452e'},['peek','still']),
  railGrip:asset('攀舷手',drawRailGrip,'ship',[-22,-16,22,18],shipSkin),
  fallingFool:asset('倒悬人',drawFallingFool,'ship',[-112,-160,144,205],{...shipSkin,green:'#547052',red:'#943529',gold:'#b58c32'},['dangle','still'])
}
