# 高中数学定理证明与动画 · 分块网页

把高中阶段的定理、公式、判定与性质整理成**分块网页**：每一块都是「陈述 → 证明 → 动画 → 例题」，
可离线打开，不需要联网、不需要安装任何依赖。

**当前收录：4 册 · 16 章 · 87 个定理块 · 75 个交互动画 · 约 2900 处公式。**
（人教A版 必修第一册、必修第二册、选择性必修第一册、选择性必修第二册）

| 册 | 章 | 定理块 | 动画 |
|---|---|---|---|
| 必修 第一册 | 集合与逻辑 / 一元二次不等式 / 函数 / 指数对数 / 三角函数 | 34 | 29 |
| 必修 第二册 | 平面向量 / 复数 / 立体几何 / 统计 / 概率 | 23 | 21 |
| 选择性必修 第一册 | 空间向量与立体几何 / 直线与圆 / 圆锥曲线 | 18 | 18 |
| 选择性必修 第二册 | 数列 / 导数 | 12 | 7 |

## 打开方式

直接双击 `index.html`（推荐 Edge / Chrome）。无需服务器。

## 目录结构

```
高中数学定理证明与动画/
├─ index.html            入口页面（单页应用外壳）
├─ assets/
│  ├─ style.css          主题与排版（深/浅色）
│  ├─ tex.js             轻量 LaTeX 公式渲染器（零依赖，可离线）
│  ├─ anim.js            分块动画引擎（数据驱动 DSL + Canvas）
│  └─ app.js             路由、侧栏、分块渲染
├─ content/
│  ├─ AUTHORING.md       内容编写规范（新增内容前必读）
│  ├─ data-core.js       必修第一册：集合 / 不等式 / 函数 / 三角函数（基础块）
│  ├─ data-bx1a.js       必修第一册：集合与逻辑 / 不等式 / 函数（扩充）
│  ├─ data-bx1b.js       必修第一册：指数对数 / 三角函数续
│  ├─ data-bx2.js        必修第二册：平面向量 / 复数 / 立体几何 / 统计 / 概率
│  ├─ data-xb1.js        选择性必修第一册：空间向量 / 直线与圆 / 圆锥曲线
│  └─ data-xb2.js        选择性必修第二册：数列 / 导数
├─ tools/
│  ├─ check.js           内容自检脚本（公式 + 动画表达式 + 结构 + 步骤同步审计）
│  ├─ verify-dom.js      无头浏览器验证（逐页渲染 + 画布像素非空）
│  ├─ shots.ps1          批量无头截图
│  └─ tex-test.html      公式渲染自检页
└─ shots/                无头浏览器截图（开发验证用，可删）
```

## 功能

- **分块呈现**：每个定理一块，块内含「定理 / 证明 / 例题 / 动画」多个小节，侧栏按「册 → 章 → 定理」导航。
- **交互动画**：每个动画都能播放 / 暂停 / 重置，可拖动进度条、调节参数（如基本不等式中的 $a$、两角差余弦中的 $\alpha,\beta$），
  并有关键步骤按钮直接跳到某一推导环节。滚动到视口时自动播放。
- **公式渲染**：`tex.js` 支持分数、根式、上下标、希腊字母、求和积分、分段函数、方程组、矩阵、多行推导等，
  完全离线，不依赖 MathJax/KaTeX。
- **搜索**：左上角搜索框支持按标题、标签、正文关键词过滤，`#/search/关键词` 可直接分享。
- **全部定理索引**：`#/all` 按类别（定理 / 公式 / 判定 / 性质 / 定义 / 例题）浏览所有条目。
- **键盘导航**：在定理详情页用 `←` `→` 切换同章相邻定理。
- **深/浅主题**、**打印友好**（打印时自动隐藏侧栏与控件，定理块不跨页断开）。
- **URL 直达**：`#/b/<定理id>` 直达单条定理；`?t0=0.9` 可把页面上所有动画定格在指定进度；
  `?theme=light` 直接以浅色主题打开（方便投影与截图）。
- **章节目录**：每章顶部自动生成本章定理清单，点击平滑滚动到对应块。

## 新增内容

1. 阅读 [content/AUTHORING.md](content/AUTHORING.md)（公式子集、动画 DSL、图元清单、质量要求）。
2. 新建 `content/data-xxx.js`，按模板写 `window.MATH_DATA_PARTS.push({ books: [...] })`。
3. 在 `index.html` 里加一行 `<script src="content/data-xxx.js"></script>`。
4. 自检：

```bash
node tools/check.js              # 检查全部内容
node tools/check.js data-xxx.js  # 只检查某个文件
```

自检会验证：公式里有没有渲染器不认识、会显示成红色的命令；动画表达式能否求值；
参数、步骤时间轴、`from/to`、`draw` 区间是否合法；坐标是否成对；结构字段是否齐全；
**每个关键步骤前后画面是否真的有变化**（防止文案讲了一个画面上不存在的东西）；
**每个图元是否至少出现过一次**。**必须 0 错误。**

浏览器级验证（需要 Edge）：

```bash
node tools/verify-dom.js --pixel     # 逐页转储真实 DOM：查公式错误、动画异常、画布是否空白
pwsh -File tools/shots.ps1           # 给每一章批量截图到 shots/
```

## 动画 DSL 速览

```js
anim: {
  bounds: [-1.25, 1.25, -0.8, 0.8],   // 世界坐标范围
  aspect: 0.6, duration: 9, equal: true,
  params: [{ key: 'a', label: 'a =', value: 1.6, min: 0.35, max: 2.25, step: 0.05 }],
  steps: [{ at: 0.3, text: '步骤说明，可含 $公式$' }],
  items: [
    { type: 'circle', c: [-0.34, 0], r: 0.44, color: 'acc', draw: [0.02, 0.16] },
    { type: 'text', p: [0, -1.2], dyn: 'cos(rad(al-be))', prefix: 'cos(α−β) = ' }
  ]
}
```

任何数值字段都能写表达式，可用 `t`（0~1 进度）、参数名，以及
`sin cos tan sqrt abs pow min max floor ceil round sign hypot PI E deg rad clamp lerp mod` 等函数。

## 开发用命令

```bash
# 无头截图自查（不打开窗口）
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu `
  --hide-scrollbars --virtual-time-budget=6000 --window-size=1440,2000 `
  --screenshot="shots\page.png" "file:///D:/desktop/数学/高中数学定理证明与动画/index.html?t0=0.9#/c/c1-1"
```