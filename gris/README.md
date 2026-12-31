# 格里斯 · GRIS

TastePixel · T31 · 1.0.0 · 离线场景包

解压整个 ZIP，用浏览器打开 [PLAY.html](PLAY.html)。左右方向键切换场景，空格暂停或继续，回转箭头回到首帧。播放器从同目录的 `TastePixelScenes.js` 读取初始动画，保留 1920 × 1080、1440 × 900、2688 × 1242 三种画幅。

[打开动作编辑器](gris-motion.html?lang=zh) 可独立离线使用。语言菜单支持简体中文、英语、日语、韩语、法语、德语、西班牙语和葡萄牙语。切换语言会保留图层选择、当前帧和撤销记录。链接可带 `?lang=zh`，其他可选值为 `en`、`ja`、`ko`、`fr`、`de`、`es`、`pt`。井号后可指定场景和物件。

## 选一幕试试

| 场景 | 图层 | 动态图层 | 动态轨道 | 时间轴帧 | 其中相邻画面相同 | 动作对比 |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| 碎裂的巨手 | 33 | 2 | 4 | 96 | 0 | [格里斯 · 迈步与迎风站立](gris-motion.html?lang=zh#broken-hand/hero/compare) |
| 水中阶梯 | 14 | 6 | 8 | 190 | 0 | [格里斯 · 悬停与游动](gris-motion.html?lang=zh#water-steps/hero/compare) |
| 深海潜游 | 54 | 33 | 56 | 1199 | 0 | [潜水身影 · 下潜与翻转潜游](gris-motion.html?lang=zh#open-water/diver/compare) |
| 云中高塔 | 36 | 12 | 23 | 432 | 36 | [枝灯 3 · 随风轻摆与阵风](gris-motion.html?lang=zh#rose-tower/sprig-3/compare) |
| 灯顶驻足 | 53 | 41 | 52 | 1010 | 40 | [格里斯 · 迎风站立与迈步](gris-motion.html?lang=zh#lantern-perch/hero/compare) |
| 红日与斜塔 | 17 | 10 | 12 | 246 | 0 | [格里斯 · 迈步与迎风站立](gris-motion.html?lang=zh#tilted-tower/hero/compare) |
| 风中高台 | 29 | 16 | 19 | 396 | 0 | [燕尾旗 · 迎风飘扬与阵风](gris-motion.html?lang=zh#wind-platforms/flag/compare) |
| 墨影追逐 | 42 | 13 | 20 | 410 | 20 | [墨鸟 · 疾飞与俯冲](gris-motion.html?lang=zh#ink-chase/pursuit/compare) |
| 林间小伙伴 | 27 | 13 | 17 | 379 | 0 | [方块伙伴 · 小步走与蹦跳](gris-motion.html?lang=zh#forest-friend/wanderer/compare) |
| 藤蔓与双手 | 40 | 27 | 29 | 720 | 0 | [格里斯 · 跃起与迎风站立](gris-motion.html?lang=zh#hands-and-vines/hero/compare) |
| 红鸟与花园 | 36 | 14 | 17 | 328 | 0 | [朱鸟 · 鸣叫与展尾](gris-motion.html?lang=zh#red-bird/bird/compare) |
| 蓝色掌心 | 24 | 10 | 12 | 279 | 0 | [格里斯 · 跃起与迎风站立](gris-motion.html?lang=zh#open-palm/hero/compare) |
| 水下光树 | 24 | 17 | 21 | 438 | 8 | [格里斯 · 迈步与迎风站立](gris-motion.html?lang=zh#light-tree/hero/compare) |
| 幽蓝萤叶 | 33 | 28 | 41 | 835 | 2 | [叶片 11 · 轻摇与迎流舒展](gris-motion.html?lang=zh#glowing-leaves/frond-11/compare) |
| 洞窟方灯 | 24 | 16 | 29 | 632 | 2 | [方灯 1 · 灯光明灭与升起发光](gris-motion.html?lang=zh#cave-lantern/light-1/compare) |
| 红沙孤树 | 52 | 31 | 52 | 1208 | 2 | [树梢 4 · 轻摆与迎风弯曲](gris-motion.html?lang=zh#desert-tree/twig-3/compare) |
| 行走的红岩 | 28 | 16 | 28 | 632 | 0 | [石足 1 · 迈步与屈伸](gris-motion.html?lang=zh#walking-stone/leg-1/compare) |
| 合计 | 566 | 305 | 440 | 9430 | 110 | |

另有 261 个静态图层。每层的静止状态单独列在[动作清单](TastePixelScenes-actions.csv)中，未计入动态轨道和时间轴帧。摆到极值时部分相邻帧画面相同，上表已计入这些停留帧。[图层清单](TastePixelScenes-layers.csv)记录位置、初始动作、分类和联动关系。

## 修改和保存

1. 打开[林间小伙伴](gris-motion.html?lang=zh#forest-friend/wanderer/compare)，比较「小步走」与「蹦跳」。回到全景，开启联动，观察伙伴头顶的花。关闭联动后可以单独调节花的动作。
2. 选中一帧，修改时长、姿势、位置、旋转、透明度或幅度。复制帧后可调整顺序，再用撤销与重做对照修改前后。一条动作轨道可有 1 至 32 帧。
3. 换设备或清除浏览器存储前，导出当前场景的项目 JSON。导入时打开同一版本的对应场景。单幕 HTML 保留八语界面和修改，可断网重开，继续修改后需再次导出。
4. 导出 JavaScript 得到可在网页中调用的 `TastePixelScene` 实例。透明 PNG 精灵图仅包含选中图层当前动作，每格 256 × 256，按从左到右、从上到下的顺序排布。

## 修改源文件

绘制代码和各幕定义位于 `src/`，其中的词表以中文为键，后接英、日、韩、法、德、西、葡七列。编辑器代码与界面译文在 `src/editor/`。在本目录使用 Node.js 24 运行 `node build.cjs`，重新生成 `TastePixelScenes.js` 和 `gris-motion.html`。播放和编辑无需安装 Node.js。修改帧数和图层后应另行更新两份 CSV。

## 来源与范围

原作 GRIS © Nomada Studio。依据用户回传的 20 张静帧按首次出现顺序去重，重复组为第 1 / 2、3 / 16、5 / 13 张。17 幕使用 Canvas 重绘，遮挡处、角色动作、物件联动和时间安排由静帧推演。水彩晕染、衣摆轮廓与局部细节会有差异。本包供本机学习和动作编辑，不含参考截图、原作源码、音频、完整游戏或原作的商业分发许可。
