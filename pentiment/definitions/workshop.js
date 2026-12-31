import { drawWorkshopPlaster, drawWorkshopFloor, drawWorkshopClerestory, drawWorkshopRafters, drawWorkshopRack, drawWorkshopShutter, drawWorkshopBasket, drawWorkshopStairs, drawWorkshopBarrel, drawWorkshopPans, drawWorkshopPotRack, drawWorkshopKettle, drawWorkshopStove, drawWorkshopFire, drawWorkshopChair, drawWorkshopSpare } from '../assets/workshop-room.js'
import { drawWorkshopWindowPainter, drawWorkshopWorker, drawWorkshopChild } from '../assets/workshop-visitors.js'
import { drawWorkshopDistaff, drawWorkshopSpindle, drawWorkshopThread, drawWorkshopBlonde, drawWorkshopClara, drawWorkshopBlue, drawWorkshopRed, drawWorkshopOchre } from '../assets/workshop.js'
import { asset } from './asset.js'

export const workshopCatalog = {
  wsPlaster:asset('粉墙',drawWorkshopPlaster,'workshop-room',[-12,-7,1945,1014],{ink:'#100d0c',wall:'#c9c5c3'}),
  wsFloor:asset('工坊地坪',drawWorkshopFloor,'workshop-room',[-8,-23,1929,187],{ink:'#100d0c',floor:'#918177'}),
  wsClerestory:asset('高窗',drawWorkshopClerestory,'workshop-room',[-20,-47,339,71],{ink:'#100d0c',light:'#e1d5bc'}),
  wsRafters:asset('木顶梁架',drawWorkshopRafters,'workshop-room',[-58,-18,2004,390],{ink:'#100d0c',wood:'#65483c'}),
  wsRack:asset('悬挂木架',drawWorkshopRack,'workshop-room',[-16,-3,227,203],{ink:'#100d0c',wood:'#946a51'}),
  wsShutter:asset('木板窗',drawWorkshopShutter,'workshop-room',[-3,-3,349,253],{ink:'#100d0c',wood:'#714937'}),
  wsBasket:asset('编织背篓',drawWorkshopBasket,'workshop-room',[-39,-1,60,192],{ink:'#100d0c',reed:'#c7ac63'}),
  wsStairs:asset('阁楼木梯',drawWorkshopStairs,'workshop-room',[0,-833,804,8],{ink:'#100d0c',wood:'#613e2e'}),
  wsBarrel:asset('箍木桶',drawWorkshopBarrel,'workshop-room',[-83,-209,82,5],{ink:'#100d0c',wood:'#694434'}),
  wsPans:asset('壁架铁锅',drawWorkshopPans,'workshop-room',[-35,-3,190,115],{ink:'#100d0c',iron:'#513d31'}),
  wsPotRack:asset('锅具吊杆',drawWorkshopPotRack,'workshop-room',[-2,-4,400,218],{ink:'#100d0c',wood:'#79543e'}),
  wsKettle:asset('吊锅与挂钩',drawWorkshopKettle,'workshop-room',[-59,-7,56,241],{ink:'#100d0c',iron:'#534036'},['sway','still']),
  wsStove:asset('砖砌壁炉',drawWorkshopStove,'workshop-room',[-9,-254,330,6],{ink:'#100d0c',stone:'#b8a89c'}),
  wsFire:asset('炉火',drawWorkshopFire,'workshop-room',[-69,-87,69,51],{ink:'#100d0c',fire:'#f58212'},['burn','still']),
  wsChair:asset('纺工坐凳',drawWorkshopChair,'workshop-room',[-84,-134,76,3],{ink:'#100d0c',wood:'#644131'}),
  wsSpare:asset('搁置的纺具',drawWorkshopSpare,'workshop-room',[-2,-23,264,17],{ink:'#100d0c',wool:'#aaa18e'}),
  wsWindowPainter:asset('窗边的画师',drawWorkshopWindowPainter,'workshop-visitors',[-35,-189,77,4],{ink:'#100d0c',skin:'#efbe98',cap:'#9e4436'},['listen','still']),
  wsWorker:asset('炉边的工人',drawWorkshopWorker,'workshop-visitors',[-120,-458,121,4],{ink:'#100d0c',skin:'#edaf88',cloth:'#ded5b8'},['watch','still']),
  wsChild:asset('玩毛线的孩子',drawWorkshopChild,'workshop-visitors',[-88,-146,99,4],{ink:'#100d0c',skin:'#f3c399',skirt:'#648274'},['reach','still']),
  wsDistaff:asset('束绒纺杆',drawWorkshopDistaff,'workshop',[13,-179,128,10],{ink:'#100d0c',wool:'#a39980'},['spin','still']),
  wsSpindle:asset('垂纺锤',drawWorkshopSpindle,'workshop',[-25,-37,26,121],{ink:'#100d0c',wool:'#a39980'},['spin','still']),
  wsThread:asset('牵引的纱线',drawWorkshopThread,'workshop',[0,-90,132,16],{ink:'#100d0c',wool:'#a39980'},['spin','still']),
  wsBlonde:asset('金发纺妇',drawWorkshopBlonde,'workshop',[-113,-385,123,5],{ink:'#100d0c',skin:'#efb08b',cloth:'#b65749'},['spin','still']),
  wsClara:asset('克拉拉',drawWorkshopClara,'workshop',[-123,-395,146,4],{ink:'#100d0c',skin:'#efb08b',cloth:'#705748'},['spin','still']),
  wsBlue:asset('蓝衣纺妇',drawWorkshopBlue,'workshop',[-119,-392,150,5],{ink:'#100d0c',skin:'#efb08b',cloth:'#586b78'},['spin','still']),
  wsRed:asset('红衣纺妇',drawWorkshopRed,'workshop',[-98,-400,145,4],{ink:'#100d0c',skin:'#efb08b',cloth:'#ac6651'},['spin','still']),
  wsOchre:asset('黄袖纺妇',drawWorkshopOchre,'workshop',[-114,-400,126,5],{ink:'#100d0c',skin:'#efb08b',cloth:'#887663'},['spin','still'])
}
