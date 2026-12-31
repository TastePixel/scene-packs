# Pentiment · 隐迹渐现 · 手绘场景包 2.0.0

打开 [PLAY.html](PLAY.html) 即可离线播放。点画面或按空格暂停，左右键或底部目录切换。点击分辨率查看当前画布、缓存和重绘面积。默认按窗口适配，标准档上限 960 × 540，近看放大 2.2 倍。各幕都是独立 HTML，切换时保留语言、画质、播放状态。请把六个文件放在同一目录。

| 播放 | 场景 JSON | 独立游戏模块 | 物件 | 动态轨道 |
| --- | --- | --- | ---: | ---: |
| [红帆愚人船](PLAY.html) | [ship](scenes/ship.json) | [ship.mjs](game/ship.mjs) | 47 | 27 |
| [蓝金手抄本](MANUSCRIPT.html) | [manuscript](scenes/manuscript.json) | [manuscript.mjs](game/manuscript.mjs) | 24 | 7 |
| [村口握爪](VILLAGE.html) | [village](scenes/village.json) | [village.mjs](game/village.mjs) | 13 | 8 |
| [烛光抄写室](SCRIPTORIUM.html) | [scriptorium](scenes/scriptorium.json) | [scriptorium.mjs](game/scriptorium.mjs) | 86 | 13 |
| [纺线工坊](WORKSHOP.html) | [workshop](scenes/workshop.json) | [workshop.mjs](game/workshop.mjs) | 48 | 26 |
| [彩绘词条](GLOSSARY.html) | [glossary](scenes/glossary.json) | [glossary.mjs](game/glossary.mjs) | 23 | 16 |

## 按用途选入口

- **改布局或生成新场景**　打开 [COMPOSE.html](COMPOSE.html#ship)。左上角选幕，点选或拖动物件，右上角「场景」可增删、复制、换色和调层。草稿在切幕时保留，离开前导出场景 JSON。配置使用 [128 种登记素材](catalog.json)，包含可另用的果树、门、台阶。见[画风和生成指南](STYLE.md)。
- **改动作**　打开 [EDITOR.html](EDITOR.html?lang=zh#ship)。选图层，进入「单独查看」或「动作对比」，可编辑姿势、位置、时长、透明度、幅度、旋转和联动。每条动态轨道提供 24 个可编辑姿势，默认连续插值由绘制函数计算。改写轨道后依照各帧时长停留。共 97 条动态轨道、2,328 个姿势槽位，静止轨道另计，默认无额外复制的停留帧。角色的停顿也可由动作曲线产生。
- **保存与接入**　搭建器的场景 JSON 控制素材和布局。动作编辑器的项目 JSON 保存相对该幕的时间轴和属性改动，按作品、版本、场景隔离，不能互相导入。动作编辑器导出的单幕 HTML 可继续编辑，导出的 JS 已应用修改，加载后用 `TastePixelScene.draw(ctx, elapsedMs)` 绘制。时间单位是毫秒。下方轻量模块的时间单位是秒。
- **检查物件**　见[图层清单](TastePixelScenes-layers.csv)与[动作清单](TastePixelScenes-actions.csv)。层级按 JSON 先后排列，遮挡列按包围框相交估算。参考坐标按画幅比例换算。

播放器与动作编辑器提供八种界面语言，搭建器为中文，画内题字与对白沿用参考图语言。各幕需要的绘制函数、动作和配置随代码加载，无外部图片、精灵图、字体文件或网络依赖。取用单幕时可直接复制对应的 `game/*.mjs`。整套编辑工具和验证文件只供开发使用。

## 参考与差异

根据用户提供的六张 Pentiment 静帧绘制。原作美术来自 Obsidian Entertainment，图片身份、原始尺寸和来源见 [batch.json](batch.json)。源码以独立形状、路径和笔触重绘。手势、烛光、纺线等动画以及遮挡下的形体均据静帧补作。建筑和衣料的细部、人物五官、手抄体字距、书页透视和光照与参考有差异。部分场景道具由同一个绘制函数组合完成。红帆为静态，风丝、旗帜、浪尖和船上人物会动。

这是本地可编辑的场景研究，未包含原作引擎、剧情逻辑或游戏操作。未发布或设定对外开源许可。参考图的上传不代表已取得原作美术、角色和文字的公开分发授权。

## 从游戏里单独使用一件素材

以下代码在游戏的 ES 模块中运行。传入宿主游戏已有的二维绘图上下文和以秒计的游戏时间。模块不会创建画布、启动计时器或擅自清空场景。

```js
import { drawHound } from './assets/hound.js'
import { drawTree } from './assets/tree.js'

export function paintVillageEdge(ctx, seconds) {
  drawTree(ctx, {x: 210, y: 310, seed: 22, scale: .7})
  drawHound(ctx, {x: 160, y: 352, time: seconds, scale: .5, action: 'sit'})
  drawHound(ctx, {
    x: 395, y: 352, time: seconds + 1.5, scale: .46, flipX: true,
    colors: {fur: '#996444'}
  })
}
```

只使用猎犬时，保留 `assets/hound.js`、`core/drawing.js` 和 `core/motion.js` 的相对位置即可。各素材的文件名、函数、局部边界、动作和颜色见 [catalog.json](catalog.json)。`assets/tree.js` 提供新增一件同画风物品的实例。

## 直接在游戏里使用

### 单个固定场景

[game/village.mjs](game/village.mjs) 含村口所用的绘制源码、场景配置和局部重绘功能。把这一个文件放入游戏即可。由游戏传入已有的画布和时间。以下例子使用 960 × 540 的主画布。

```js
import { Stage, paint } from './game/village.mjs'

export function enterVillage(canvas) {
  canvas.width = 960
  canvas.height = 540
  const view = new Stage(canvas)
  view.setScene(paint)
  view.draw(0)
  return {
    frame(seconds) { view.draw(seconds) },
    close() { view.destroy() }
  }
}
```

固定镜头的 `Stage` 会保留前一帧的画面，需独占传入的画布。改变画布大小或切换镜头后重调 `view.setScene(paint, { zoom: 2.2 })`。通过 `view.stats` 读取像素预算。传入 `new Stage(canvas, { maxCachePixels: 400000 })` 可限制局部背景的像素数。动态物件太密集时会回退到全量重绘。需要自己控制画布或镜头时，直接调用 `paint(ctx, seconds)`，绘制顺序与 JSON 一致。直接调用不会清屏、不会建缓存或渲染纸纹，适合首次绘制和由宿主游戏分层的场景。

用 Node.js 22 按自己的 JSON 生成同类文件。只取可见物件所需的源码模块及其依赖，同一文件只引入一次。房屋、门、台阶和塔共用木石建筑模块，草丛与灌木共用一个模块。输出路径请选专用文件，重复执行会覆盖该文件。

```sh
node pack.js scenes/dog.json game/dog.mjs
node pack.js scenes/village.json game/village.mjs --stage
```

默认导出 `scene` 和 `paint`。加上 `--stage` 才会导出固定镜头渲染器。配置在打包时校验并嵌入，修改源 JSON 后需要重打。单只猎犬的独立文件是 [game/dog.mjs](game/dog.mjs)。

### 多个场景共享一套素材

通过浏览器原生 ES 模块或支持动态导入的打包器加载 [core/load.js](core/load.js)。它先校验配置，再按可见类型请求已登记的绘制模块。同一页面、同一模块地址会复用已加载的代码。换景只需要向同一个 `Stage` 传入下一份绘制函数。

```js
import { loadScene } from './core/load.js'
import { Stage } from './core/stage.js'

const view = new Stage(document.querySelector('canvas'))
async function show(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('场景文件加载失败')
  const paint = await loadScene(await response.json())
  view.setScene(paint)
  view.draw(0)
}

await show('./scenes/village.json')
// 之后可以调用 await show('./scenes/orchard.json')
export function frame(seconds) { view.draw(seconds) }
export function leave() { view.destroy() }
```

- [scenes/village.json](scenes/village.json) 是村口的 13 个物件。配置里只记录类型、顺序、位置、配色和动作参数。
- [scenes/dog.json](scenes/dog.json) 用来测试仅载入猎犬的情况。
- [scenes/orchard.json](scenes/orchard.json) 复用画师和狗，加入树木和另一只狗。调用 `orchard(1518)` 复现。换种子可改变树木分布、人物位置和配色。
- [STYLE.md](STYLE.md) 说明如何按现有画风编写新素材或生成场景配置。编辑器只读 JSON 数据，不执行其中的代码。

旧的同步 `compileScene(scene)` 和 `VillageRenderer` 保留给编辑器，支持整套目录、拾取和拖动。如果游戏引入这两个入口，也会一并载入全部素材。多场景共用时优先采用上方的 `loadScene`，单独给每个场景打包会重复包含共用素材。

### 数据约定

`version` 为 1，`size` 为正整数逻辑尺寸，`name` 为 1 至 40 个字符，`objects` 最多 256 项。样例使用 1920 × 1080，预览页为 16∶9，适合同比例构图。样例播放器按 11 秒循环，预览动画最多每秒更新 30 次。各素材也可单独使用游戏时间。

| 字段 | 约定 |
| --- | --- |
| id、type | 唯一 ID 可用英文字母、数字、下划线和短横线。类型须已注册 |
| x、y | 逻辑坐标。原点位于左上角，向右和向下递增 |
| scale、flipX、visible | 默认 1、false、true。翻转以锚点为轴 |
| colors | 同名键优先级由高到低为实例、style.colors 中该类型、模块默认色。接受 #RRGGBB 或 #RRGGBBAA |
| seed | 建筑、树和地形的可复现笔触种子 |
| action、speed、offset | 支持的动作见目录。局部时间为游戏秒数乘以 speed 再加 offset。停止可设 speed 为 0 |
| shadow | 画师、男孩、妇人、狗的脚下阴影，默认关闭 |
| parts | 仅房屋。省略表示展示完整七个部件 |
| speaker、lines | 对白人名最多 24 字，正文每行最多 72 字。nunScroll 只支持一行，pieroScroll 和 claraScroll 支持一至三行 |
| style.paper | 纸纹强度，草地场景还会加暗角，范围 0 到 1 |

## 构建与复核

完整包 `TastePixelScenes.zip` 解压后直接双击离线页。精简源码包 `CanvasSource.zip` 省去构建产物，解压后在包根目录运行 `node build.js`，再使用上面的链接。构建使用 Node.js 22 或 24 的内置模块。浏览器直接导入 ES 模块时使用应用自己的 HTTP 服务。

- `node build.js` 从六份场景配置和目录重建播放器、搭建器、动作编辑器、独立游戏模块、两张 CSV、标签和按需注册表。果园配置由 `scenes/remix.js` 重新生成。
- `node --test tests/*.test.js` 校验配置、种子、模块和打包，`node tests/size.js` 比较传输体积。构建器处理本项目规定的单行具名导入、常量、函数和类导出。
- 另备 Chrome 及可解析的 `@playwright/test` 后，可运行 `node tests/browser.cjs`、`node tests/editor.cjs`、`node tests/six.cjs`。它们覆盖离线界面、导入导出、模块加载、循环、近景、像素和画布预算。性能结果和测量边界见 [PERFORMANCE.md](PERFORMANCE.md)。
