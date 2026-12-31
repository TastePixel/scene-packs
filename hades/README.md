# 哈迪斯

TastePixel · T30 · 1.0.0 · 中文离线编辑器

将 ZIP 完整解压，在浏览器打开 [PLAY.html](PLAY.html)。播放器与 [TastePixelScenes.js](TastePixelScenes.js) 需放在同一文件夹。点击画面或按空格暂停和继续，左右方向键切换场景。回转箭头回到首帧。战斗场景的「界面」按钮控制生命值、祝福等图层。系统启用减少动态效果时，初次打开会停在首帧。

[打开编辑器](hades-motion.html) 可直接用浏览器离线编辑。播放器始终展示初始版本，编辑器另存修改。

| 场景 | 图层 | 有动画的图层 | 动态轨道 | 动态帧 | 编辑示例 |
| --- | ---: | ---: | ---: | ---: | --- |
| 墨纪拉之战 | 51 | 17 | 24 | 576 | [横扫与突刺](hades-motion.html#megaera/hero/compare) |
| 冥王圣殿 | 53 | 26 | 27 | 648 | [冥犬喘气与警戒](hades-motion.html#house-dialogue/cerberus/compare) |
| 水仙花平原 | 59 | 24 | 30 | 720 | [爆燃与余烬](hades-motion.html#asphodel/blast/compare) |
| 双雄竞技场 | 72 | 32 | 37 | 888 | [金弓松弦与蓄力](hades-motion.html#champions/bow/compare) |
| 至福乐土 | 78 | 40 | 45 | 1,080 | [持杯石像倾杯与举杯](hades-motion.html#elysium/shade/compare) |
| 雅典娜的祝福 | 44 | 14 | 16 | 384 | [猫头鹰歪头与眨眼](hades-motion.html#athena/owl/compare) |
| 合计 | 357 | 153 | 179 | 4,296 | 6 幕 |

帧数按每个图层的动态轨道累加。初始动态轨道各有 24 帧，浏览器检查未发现相邻内容完全相同的停留帧。每层另有静止状态，未计入动态轨道和帧数。场景切换后停止上一幕播放。

## 做一次动作修改

1. 进入墨纪拉之战。搜索物件 ID `hero` 或在画面点选扎格列欧斯。打开动作对比，选中「突刺」再回到全景，逐帧检查剑尖的位置。
2. 开启联动可切换组内共有动作，一起调整速度、相位、循环和拖动位置。单独隐藏 `slash` 层可查看剑锋。调整帧时长、姿势和偏移时请同步检查关联部件的接触点。
3. 选一帧，试着修改时长、位移、角度、透明度和幅度。可以复制、左右排序、删除、撤销及重做。一条轨道可有 1 至 32 帧。
4. 修改会按作品、版本、场景在浏览器本机保存。换电脑、清除缓存或使用隐私模式前，请导出项目 JSON。导入时先切到同一版本的对应场景。
5. 导出 HTML 可独立编辑单幕副本。修改副本后需再次导出。导出 JavaScript 会创建包含修改的 `TastePixelScene` 实例。透明 PNG 精灵图只包含选中图层的当前动作，每格 256 × 256，每行最多八格，从左到右、从上到下排列。

[图层清单](TastePixelScenes-layers.csv) 记录分类、层级、联动、初始动作和画布位置。[动作清单](TastePixelScenes-actions.csv) 列出每条轨道的毫秒数与逐帧时长。画布左上角为原点，向右和向下为正。坐标表示局部画框的左上角，缩放与旋转以框中心为锚点。画框预留动作所需的透明边缘。

## 使用绘制代码

在本目录用 Node.js 24 运行 `node build.cjs` 可根据 `src/` 重新生成运行脚本和离线编辑器。播放和编辑无需安装 Node.js。以下 HTML 与运行脚本放在同一个目录即可运行。

```html
<canvas id="screen" width="1920" height="1080" style="width:100%;height:auto"></canvas>
<script src="TastePixelScenes.js"></script>
<script>
  const pen = document.getElementById('screen').getContext('2d')
  const scene = TastePixelScenes.create('athena')
  const start = performance.now()
  function paint(now) {
    scene.draw(pen, now - start)
    requestAnimationFrame(paint)
  }
  requestAnimationFrame(paint)
</script>
```

`TastePixelScenes.keys` 列出六幕 ID。通过 `scene.ids.get('owl')` 取得雅典娜的猫头鹰图层，设置其 `cfg.active` 为 `'blink'` 可切换至眨眼。切换场景时应先取消上一个动画循环。

## 参考范围

《Hades》原作归 Supergiant Games 所有。本包依据用户选定的六张 3840 × 2160 静帧，在 1920 × 1080 画布按原比例以代码重绘。轮廓、材质、界面图标和字体有简化。遮挡处、帧间动作与节奏由绘制者推演。对话、战斗数值与界面用作动画展示，没有战斗判定或剧情选择。

本包为非官方作品，不含原始截图、游戏程序、原作音乐、音效或存档。未附原作商业使用或再分发许可。
