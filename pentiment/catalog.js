import { asset } from './definitions/asset.js'
import { shipCatalog } from './definitions/ship.js'
import { bookCatalog } from './definitions/books.js'
import { scriptoriumCatalog } from './definitions/scriptorium.js'
import { workshopCatalog } from './definitions/workshop.js'
import { glossaryCatalog } from './definitions/glossary.js'
import { drawHound } from './assets/hound.js'
import { drawPainter } from './assets/painter.js'
import { drawWoman } from './assets/woman.js'
import { drawBoy } from './assets/boy.js'
import { drawSheep } from './assets/sheep.js'
import { drawHouse, drawTower, drawArchedDoor, drawStoneSteps } from './assets/house.js'
import { drawMeadow } from './assets/meadow.js'
import { drawBushes, drawGrass } from './assets/bushes.js'
import { drawTree } from './assets/tree.js'

export const houseParts = ['plaster','footings','frame','gallery','door','steps','wash']
const masonry = {ink:'#080707', timber:'#544436', grain:'#251914', glint:'#b69a7c'}
// Bounds include the entire motion cycle and the contact shadows, relative to the anchor.
export const catalog = {
  ...shipCatalog,...bookCatalog,...scriptoriumCatalog,...workshopCatalog,...glossaryCatalog,
  meadow:asset('田野',drawMeadow,'meadow',[0,0,1920,1080],{ridge:'#889771',wheat:'#bfaa48',hill:'#798c3a',grass:'#817f42'}),
  house:asset('木构房屋',drawHouse,'house',[0,0,1280,826],{...masonry,plaster:'#baac94',glass:'#556265',door:'#554232',stone:'#625c51',steps:'#a1937c'}),
  tower:asset('石塔',drawTower,'house',[0,0,240,820],{ink:'#080707',tower:'#5f594d'}),
  door:asset('拱门',drawArchedDoor,'house',[0,0,260,460],{...masonry,door:'#554232'}),
  steps:asset('台阶',drawStoneSteps,'house',[0,0,422,134],{ink:'#080707',steps:'#a1937c'}),
  tree:asset('果树',drawTree,'tree',[-191,-422,176,10],{ink:'#24271a',bark:'#795338',leaf:'#576537',light:'#939a51',fruit:'#ae492f'}),
  bushes:asset('灌木',drawBushes,'bushes',[-115,-235,99,8],{ink:'#12281d',leaf:'#3f5031'}),
  grass:asset('草丛',drawGrass,'bushes',[-48,-49,48,0],{blade:'#22432ba6'}),
  sheep:asset('小羊',drawSheep,'sheep',[-23,-19,30,21],{wool:'#cec38081'},['graze']),
  woman:asset('缝衣妇人',drawWoman,'woman',[-124,-390,104,10],{ink:'#1b1513',cuff:'#b4a377',apron:'#af513d'},['idle','still']),
  boy:asset('男孩',drawBoy,'boy',[-56,-238,48,8],{ink:'#1b1513',sleeve:'#ad4c39',button:'#903626'},['idle','still']),
  painter:asset('画师',drawPainter,'painter',[-142,-410,155,18],{ink:'#110e0c',coat:'#947967',cap:'#b75c45',hair:'#b98548',tunic:'#b25b46'},['stand','kneel','shake']),
  hound:asset('猎犬',drawHound,'hound',[-112,-272,180,16],{ink:'#180f10',fur:'#5d493f',tongue:'#c7826d'},['sit','shake'])
}
