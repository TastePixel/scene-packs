# TastePixel · 六场景像素动作编辑器

基于用户上传的六张《星露谷物语》截图分物体重绘。原作 © ConcernedApe。画面使用 Canvas、程序生成的纹理和独立的像素调色板绘制。截图没有提供的动作和被遮挡区域是补绘。此包不含原作程序或商业使用授权。

## 打开与编辑

- 双击 `stardew-motion.html` 即可离线编辑。上方切换六个场景。左边可搜索名称、动作或 ID，手机上点“展开图层”。也可点画面中的物体，拖动改位置。遮挡时先用眼睛按钮隐藏前景。
- 右边选择动作。点“动作对比”看当前物体的动作，点一格进入单独查看。时间轴可以逐帧改姿势、位置、角度、时长、透明度和幅度，支持复制、排序、删除。每组动作可保留 1 至 32 帧。行走距离在全景生效。
- 河岸的垂钓者、鱼竿、钓线、浮漂和水花可联动切换等鱼、咬钩、抛竿。两段木桥也能联动搭建。开关控制动作切换、速度和循环，单帧内容与图层位置仍独立。若给联动图层设置不同的帧时长，后续播放可能错位。
- 空格播放或暂停。左右键逐帧。数字 1 到 5 切换动作。⌘ 或 Ctrl 加 Z 撤销，加 Shift 重做。
- 每个场景分别保存到当前浏览器的本机存储。切换电脑或移动文件前请先导出。另存的可编辑 HTML 内含当前单个场景，修改副本后需再次导出。原农场版的项目 JSON 也可以在农场标签导入。其他场景只能导入对应场景的文件。
- `TastePixelScenes-layers.csv` 列出每个对象的标识、分类、原始坐标、尺寸、默认动作及可选动作。共 565 个图层，按物体累计 1,472 组动态动作和 11,814 个时间轴帧。同类物体会共用动作程序，帧数包含画面停留时间。静止选项另计。

## 先试这些动作

| 场景 | 推荐操作 | 图层 |
|---|---|---:|
| 河岸垂钓 | 垂钓者 → 抛竿，断桥西端 → 搭桥 | 77 |
| 社区中心 | 鱼缸 → 游鱼，炉膛木柴 → 燃起炉火 | 69 |
| 秋日农场 | 农夫 → 挥锄，南瓜 → 采收 | 136 |
| 鸡舍与菜园 | 绿头鸭 → 拍翅膀，农夫 → 行走 | 130 |
| 雷雨之夜 | 主闪电与分支 → 雷击与火花，金色星星 → 星星旋转 | 97 |
| 铁匠铺街区 | 矿车 → 矿车过弯，动力设备 → 机器运转 | 56 |

## 独立运行与导出

`stardew-motion-play.html` 与 `TastePixelScenes.js` 放在同一文件夹即可播放。左右键切换场景，空格暂停。可在播放器地址末尾加 `#river/angler/cast`、`#hall/glass/fish` 或 `#town/wagon/ride` 指定演示。编辑器链接的第三段为视图，例 `#town/wagon/compare`。

- 导出 HTML 可得到单场景离线编辑器。JavaScript 导出为当前场景的独立运行代码，加载后使用 `TastePixelScene.draw(ctx, elapsedMs)`。
- 项目 JSON 保存与初始设置不同的图层和已编辑轨道。PNG 精灵图透明背景，每格 256 × 256 像素，每行最多 8 格，从左到右、从上到下读取，文件名标记帧数。
- 使用全场景脚本时，可以在 HTML 中引入 `TastePixelScenes.js`，再调用以下代码。

```js
const scene = TastePixelScenes.create('town')
const canvas = document.querySelector('canvas')
canvas.width = scene.width
canvas.height = scene.height
const ctx = canvas.getContext('2d')
scene.ids.get('wagon').cfg.active = 'ride'
const start = performance.now()
function draw(now) {
  scene.draw(ctx, now - start)
  requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
```

`scene.save()` 和 `scene.load(data)` 用于项目读写。`scene.hit(x, y)` 在绘制后按画布坐标查找物体。`scene.frames(object)` 提供当前动作帧，`scene.renderFrame(ctx, object, frame)` 单独画一帧。

当前范围是场景动画和逐帧编辑。采收、金币、体力、修桥等展示视觉变化，不包含碰撞、物品增减、存档进度或完整玩法。
