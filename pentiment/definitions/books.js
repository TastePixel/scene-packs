import { asset } from './asset.js'
import { drawFolioPaper, drawBookScript, drawLapis, drawCloudBank, drawLadder, drawStars } from '../assets/illumination.js'
import { drawNunScroll, drawPieroScroll, drawClaraScroll } from '../assets/scroll.js'
import { drawPantocrator, drawIlluminata, drawFolioArtist, drawLadderLady, drawCardinal } from '../assets/illuminated-figures.js'

const rollColors={paper:'#fffbee',ink:'#381f12',edge:'#271b1b'}
export const bookCatalog={
  folioPaper:asset('双页羊皮纸',drawFolioPaper,'illumination',[0,0,1920,1080],{paper:'#efdfbc'}),
  bookScript:asset('哥特体正文',drawBookScript,'illumination',[-1,0,960,1080],{ink:'#563220',rubric:'#bf190f'}),
  lapis:asset('青金石画框',drawLapis,'illumination',[-2,-3,751,1016]),
  clouds:asset('卷云',drawCloudBank,'illumination',[0,-20,712,81],{foam:'#e2e7ec'}),
  ladder:asset('金梯',drawLadder,'illumination',[-36,-13,73,137],{gold:'#dbb74e'}),
  stars:asset('星群',drawStars,'illumination',[-16,-16,536,267],{gold:'#f7ce54'},['shine','still']),
  pantocrator:asset('金冠圣像',drawPantocrator,'illuminated-figures',[-162,-106,137,156],{gold:'#dbac46'},['bless','still']),
  illuminata:asset('伊卢米纳塔',drawIlluminata,'illuminated-figures',[-133,-38,69,250],{robe:'#554e55'},['float','still']),
  folioArtist:asset('捧书画师',drawFolioArtist,'illuminated-figures',[-104,-44,91,258],{tunic:'#be6550'},['reach','still']),
  ladderLady:asset('紫袍女子',drawLadderLady,'illuminated-figures',[-54,-48,62,198],{silk:'#6a3450'},['reach','still']),
  cardinal:asset('红衣主教',drawCardinal,'illuminated-figures',[-63,-44,81,159],{scarlet:'#d53a20'},['bless','still']),
  nunScroll:asset('修女对白',drawNunScroll,'scroll',[-1,-4,391,190],rollColors,['text','still']),
  pieroScroll:asset('皮耶罗对白',drawPieroScroll,'scroll',[-1,-4,667,263],rollColors,['text','still']),
  claraScroll:asset('克拉拉对白',drawClaraScroll,'scroll',[-1,-4,663,258],rollColors,['text','still'])
}
