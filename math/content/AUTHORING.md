# 内容编写规范（给作者 / AI 使用）

站点结构：`index.html` + `assets/{tex,anim,app}.js` + `content/data-*.js`。
每个 `content/data-*.js` 只负责一部分内容，脚本自动合并。

## 1. 文件模板

```js
window.MATH_DATA_PARTS = window.MATH_DATA_PARTS || [];
window.MATH_DATA_PARTS.push({
  books: [{
    id: 'bx2',                       // 唯一；同一册的多个文件必须用同一个 id
    title: '必修 第二册',
    subtitle: '平面向量 · 复数 · 立体几何 · 统计 · 概率',
    chapters: [{
      id: 'c2-6',                    // 全局唯一
      no: '第六章',
      title: '平面向量及其应用',
      blocks: [ /* 定理块 */ ]
    }]
  }]
});
```

## 2. 定理块

```js
{
  id: 'law-of-cosines',              // 全局唯一，英文小写加连字符
  kind: '定理',                      // 定理 | 推论 | 性质 | 判定 | 公式 | 公理 | 定义 | 例题 | 方法 | 模型
  title: '余弦定理 $c^{2}=a^{2}+b^{2}-2ab\\cos C$',   // 可用 $...$ 公式
  tags: ['解三角形', '余弦定理'],
  sections: [ /* 段落，顺序即页面顺序 */ ]
}
```

### 段落字段（每个段落必须有 label）
| 字段 | 说明 |
|---|---|
| `label` | 小标题，如 `'定理'`、`'证明'`、`'动画 · 单位圆'`、`'例题'` |
| `text` | 一段正文，支持行内公式 `$...$` |
| `display` | 居中大公式（**不要写 $ 符号**），如 `'\\dfrac{a}{\\sin A}=2R'` |
| `list` | 字符串数组，支持公式 |
| `ordered` | `false` 表示无序列表（默认有序） |
| `note` | 黄色提示框 |
| `qa` | 绿色「要点」框 |
| `anim` | 动画对象（见下） |

## 3. 公式（TeX 子集，渲染器 assets/tex.js）

支持：`\\frac \\dfrac \\tfrac \\sqrt[n]{} ^ _ \\alpha...\\Omega \\le \\ge \\ne \\approx \\equiv
\\pm \\times \\div \\cdot \\to \\Rightarrow \\Leftrightarrow \\in \\notin \\subset \\subseteq
\\cup \\cap \\varnothing \\complement_U \\forall \\exists \\sum_{}^{} \\prod \\int \\lim_{x \\to 0}
\\sin \\cos \\tan \\log \\ln \\vec{a} \\overrightarrow{AB} \\overline{z} \\angle \\triangle
\\perp \\parallel \\mid \\left| \\right| \\text{中文} \\mathbf{R} \\binom{n}{k} \\begin{cases} \\begin{aligned}
\\begin{pmatrix} \\begin{cases}...\\end{cases}` 等。

注意：
- 反斜杠在 JS 字符串里要写成 `\\\\`（例如 `'$\\dfrac{a}{b}$'` 写成源码时是 `'$\\\\dfrac{a}{b}$'`）。
  用模板/普通字符串时：源码中写 `\\dfrac` 表示传给渲染器的 `\dfrac`。
- `{` `}` 必须转义为 `\\{` `\\}`（集合写法 `\\{x\\mid x>0\\}`）。
- 公式里不要用 `\\text{Rt}`，写成 `\\text{Rt}` 可以（text 会原样显示）。
- 渲染器不支持的命令会以红色显示，必须避免。**写完后运行 `node tools/check.js` 必须 0 错误。**

## 4. 动画（assets/anim.js）

```js
anim: {
  bounds: [x0, x1, y0, y1],   // 世界坐标范围，必填
  aspect: 0.62,               // 画布高/宽，0.5~0.8 合适
  duration: 8,                // 一轮秒数
  equal: true,                // 保持等比（圆仍是圆）；函数图用 false 更好
  pad: 26,
  params: [{ key: 'a', label: 'a =', value: 1.6, min: 0.4, max: 2.2, step: 0.05 }],
  steps: [{ at: 0.3, text: '步骤说明，支持公式' }],   // at 必须递增且在 [0,1]
  items: [ /* 图元 */ ],
  caption: '图注'
}
```

任何数值字段都可以写**字符串表达式**，可用变量：`t`(0~1)、`params` 的 key、
`sin cos tan sqrt abs pow min max floor ceil round sign hypot PI E deg rad clamp lerp mod`。
坐标既可以写 `[1.2, -0.5]`，也可以写 `['cos(rad(al))', 'sin(rad(al))']`，或字符串 `'1.2, -0.5'`。

图元（`type`）：

| type | 关键字段 |
|---|---|
| `axes` | `ticks:true, step:1, xlabel:'x', ylab:'y', axisX, axisY` |
| `grid` | `step` |
| `polygon` | `pts:[[x,y],...]`，`close:true` 闭合，`fill:'warn'` 半透明填充 |
| `line` | `p1,p2`（两端无限延伸）；`ray` 从 p1 出发 |
| `circle` | `c:[x,y], r`，`fill` 填充 |
| `ellipse` | `c, rx, ry` |
| `arc` | `c, r, a0, a1`（角度，逆时针） |
| `sector` | `c, r, a0, a1` 扇形 |
| `angle` | `v, a, b`（顶点与两边上的点），`r`，`label:'A'` |
| `rightangle` | `v, a, b, size` |
| `point` | `p, label, labelOffset:[dx,dy], r`，`labelDyn:true` 显示坐标 |
| `vector` | `from, to, label` |
| `text` | `p, text:'$\\alpha$'`（支持公式）；`dyn:'表达式'` + `prefix/suffix/digits` 显示动态数值 |
| `plot` | `fn:'x*x', from, to, samples` |
| `area` | `fn, from, to, base` 曲边梯形填充 |
| `curve` | `x:'表达式(u)', y:'表达式(u)', u0, u1` 参数曲线 |
| `dimension` | `p1,p2,offset,text` 尺寸线 |
| `ticks` | `p1,p2,n,size` 等长标记 |
| `brace` | `p1,p2,side,depth,text` 大括号 |
| `lens` | `c1,r1,c2,r2` 两圆交叠区域（韦恩图） |

通用字段：`from`/`to`（出现区间 0~1）、`fade`（渐显长度，默认 0.08）、`draw:[t0,t1]`（逐步画出）、
`color`、`width`、`dash:'6 4'`、`fillAlpha`、`alpha`、`erase:true`（挖空）。

颜色名：`acc`(蓝) `acc2`(绿) `warn`(橙) `pink`(粉) `txt` `dim` `line`，也可写 `'#ff8800'`。
**不要使用其它颜色名**（如 `red`/`blue` 会被当作无效值）。

绘制顺序＝数组顺序；后面的覆盖前面的。填充类图元要放在描边图元之前。

## 5. 质量要求
1. 每个定理块必须有：**陈述**（定理/公式）＋**证明**（步骤完整、有依据）＋**例题**（含解答）。
   重要的定理再配一个**动画**（几何直观或代数直观）。
2. 证明要用高中课内方法，步骤编号清晰，不要跳步。
3. 每章至少 3 个定理块，其中至少 2 个带动画。
4. 写完后必须运行 `node tools/check.js`，保证 0 错误。
5. 动画的 `steps` 文案要和画面同步，`items` 的 `from/to` 要与步骤的 `at` 对齐。
