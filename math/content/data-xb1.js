/* ==========================================================================
   data-xb1.js —— 选择性必修 第一册
   空间向量与立体几何 / 直线与圆 / 圆锥曲线的方程
   ========================================================================== */
window.MATH_DATA_PARTS = window.MATH_DATA_PARTS || [];
window.MATH_DATA_PARTS.push({
  books: [{
    id: 'xb1',
    title: '选择性必修 第一册',
    subtitle: '空间向量与立体几何 · 直线与圆 · 圆锥曲线',
    chapters: [

    /* ==================================================================== */
    {
      id: 'x1-1', no: '第一章', title: '空间向量与立体几何',
      blocks: [

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-space-basis', kind: '定理', title: '空间向量基本定理（基底与唯一分解）',
        tags: ['空间向量', '基底', '不共面', '唯一分解', '坐标'],
        sections: [
          { label: '定理', text: '如果三个向量 $\\vec{a},\\vec{b},\\vec{c}$ 不共面，那么对空间中任意一个向量 $\\vec{p}$，存在唯一的有序实数组 $(x,y,z)$，使',
            display: '\\vec{p}=x\\vec{a}+y\\vec{b}+z\\vec{c}',
            note: '$\\{\\vec{a},\\vec{b},\\vec{c}\\}$ 叫做空间的一个基底，$\\vec{a},\\vec{b},\\vec{c}$ 都叫做基向量。空间中任意三个不共面的向量都可以作为基底。' },
          { label: '证明 · 存在性',
            text: '取一点 $O$，作 $\\overrightarrow{OA}=\\vec{a}$，$\\overrightarrow{OB}=\\vec{b}$，$\\overrightarrow{OC}=\\vec{c}$，$\\overrightarrow{OP}=\\vec{p}$。',
            ordered: true, list: [
              '过点 $P$ 作与 $\\vec{c}$ 平行的直线。因为 $\\vec{c}$ 与平面 $OAB$ 不平行，所以这条直线与平面 $OAB$ 有且只有一个公共点，记作 $Q$。',
              '点 $Q$ 在平面 $OAB$ 内，而 $\\vec{a},\\vec{b}$ 是平面 $OAB$ 内两个不共线的向量，由平面向量基本定理，存在唯一实数 $x,y$，使 $\\overrightarrow{OQ}=x\\vec{a}+y\\vec{b}$。',
              '又 $\\overrightarrow{QP}$ 与 $\\vec{c}$ 平行，所以存在实数 $z$，使 $\\overrightarrow{QP}=z\\vec{c}$。',
              '由向量加法的三角形法则，$\\overrightarrow{OP}=\\overrightarrow{OQ}+\\overrightarrow{QP}=x\\vec{a}+y\\vec{b}+z\\vec{c}$，存在性得证。'
            ] },
          { label: '证明 · 唯一性',
            text: '假设还有另一组实数 $x_1,y_1,z_1$ 也满足 $\\vec{p}=x_1\\vec{a}+y_1\\vec{b}+z_1\\vec{c}$。',
            ordered: true, list: [
              '两式相减得 $(x-x_1)\\vec{a}+(y-y_1)\\vec{b}+(z-z_1)\\vec{c}=\\vec{0}$。',
              '若 $x\\ne x_1$，则 $\\vec{a}=-\\dfrac{y-y_1}{x-x_1}\\vec{b}-\\dfrac{z-z_1}{x-x_1}\\vec{c}$，说明 $\\vec{a}$ 与 $\\vec{b},\\vec{c}$ 共面，与三个向量不共面矛盾，所以 $x=x_1$。',
              '同理 $y=y_1$，$z=z_1$。因此有序实数组 $(x,y,z)$ 是唯一的。'
            ],
            qa: '对照记忆：平面向量基本定理用两个不共线的基向量表示平面内任意向量；空间向量基本定理用三个不共面的基向量表示空间中任意向量。' },
          { label: '动画 · 基底分解',
            text: '拖动 $x,y,z$ 改变点 $P$ 的位置，观察 $\\overrightarrow{OP}$ 怎样被唯一地分解为三个基向量的和。',
            anim: {
              bounds: [-0.3, 2.95, -0.5, 2.2], equal: true, aspect: 0.78, duration: 10, pad: 24,
              params: [
                { key: 'x', label: 'x =', value: 1.0, min: 0.2, max: 1.2, step: 0.05 },
                { key: 'y', label: 'y =', value: 0.8, min: 0.2, max: 1.2, step: 0.05 },
                { key: 'z', label: 'z =', value: 0.9, min: 0.2, max: 1.2, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '空间中三个不共面的向量 $\\vec{a},\\vec{b},\\vec{c}$ 作为基底，$P$ 为空间任意一点' },
                { at: 0.30, text: '过 $P$ 作平行于 $\\vec{c}$ 的直线，与平面 $OAB$ 交于点 $Q$' },
                { at: 0.50, text: '$\\overrightarrow{OQ}$ 在平面 $OAB$ 内，由平面向量基本定理 $\\overrightarrow{OQ}=x\\vec{a}+y\\vec{b}$' },
                { at: 0.72, text: '$\\overrightarrow{QP}\\parallel\\vec{c}$，所以 $\\overrightarrow{QP}=z\\vec{c}$' },
                { at: 0.86, text: '相加得 $\\overrightarrow{OP}=x\\vec{a}+y\\vec{b}+z\\vec{c}$，且分解唯一' }
              ],
              items: [
                { type: 'polygon', pts: [[0, 0], ['1.6*x', 0], ['1.6*x+0.7*y', '0.52*y'], ['0.7*y', '0.52*y']],
                  close: true, fill: 'acc2', fillAlpha: 0.16, color: 'acc2', width: 1.2, dash: '4 4',
                  from: 0.50, fade: 0.06 },
                { type: 'polygon', pts: [['1.6*x', 0], ['1.6*x+0.7*y', '0.52*y'], ['1.6*x+0.7*y', '0.52*y+1.1*z'], ['1.6*x', '1.1*z']],
                  close: true, fill: 'warn', fillAlpha: 0.14, color: 'warn', width: 1.2, dash: '4 4',
                  from: 0.72, fade: 0.06 },
                { type: 'vector', from: [0, 0], to: ['1.6*x', 0], color: 'acc', width: 2.6,
                  label: '$x\\vec{a}$', draw: [0.02, 0.12] },
                { type: 'vector', from: [0, 0], to: ['0.7*y', '0.52*y'], color: 'acc2', width: 2.6,
                  label: '$y\\vec{b}$', draw: [0.12, 0.22] },
                { type: 'vector', from: [0, 0], to: [0, 1.1], color: 'pink', width: 2.2, dash: '6 4',
                  label: '$\\vec{c}$', draw: [0.22, 0.32] },
                { type: 'polygon', pts: [['1.6*x+0.7*y', '0.52*y'], ['1.6*x+0.7*y', '0.52*y+1.45']],
                  color: 'dim', width: 1.4, dash: '5 4', draw: [0.30, 0.44] },
                { type: 'polygon', pts: [[0, 0], ['1.6*x+0.7*y', '0.52*y']],
                  color: 'dim', width: 1.6, dash: '5 4', draw: [0.52, 0.62] },
                { type: 'vector', from: ['1.6*x+0.7*y', '0.52*y'], to: ['1.6*x+0.7*y', '0.52*y+1.1*z'],
                  color: 'warn', width: 2.6, label: '$z\\vec{c}$', draw: [0.72, 0.82] },
                { type: 'polygon', pts: [[0, 0], ['1.6*x+0.7*y', '0.52*y+1.1*z']],
                  color: 'pink', width: 2.4, draw: [0.84, 0.92] },
                { type: 'point', p: [0, 0], color: 'txt', label: 'O', labelOffset: [-6, 14] },
                { type: 'point', p: ['1.6*x', 0], color: 'acc', label: 'A', labelOffset: [4, 12], labelAlign: 'center' },
                { type: 'point', p: ['0.7*y', '0.52*y'], color: 'acc2', label: 'B', labelOffset: [10, -4] },
                { type: 'point', p: ['1.6*x+0.7*y', '0.52*y'], color: 'dim', label: 'Q', labelOffset: [8, 12], from: 0.42 },
                { type: 'point', p: ['1.6*x+0.7*y', '0.52*y+1.1*z'], color: 'pink', r: 4.5,
                  label: 'P', labelOffset: [10, -4] },
                { type: 'text', p: [1.35, -0.34], text: '$\\overrightarrow{OP}=x\\vec{a}+y\\vec{b}+z\\vec{c}$',
                  color: 'pink', size: 16, from: 0.86 }
              ],
              caption: '三个基向量若不共面，则空间中每个向量的表示法都唯一；若共面，表示法就不唯一了。'
            } },
          { label: '推论 · 空间向量的坐标', ordered: false, list: [
              '取两两垂直的单位向量 $\\vec{i},\\vec{j},\\vec{k}$ 作基底（单位正交基底），则 $\\vec{p}=x\\vec{i}+y\\vec{j}+z\\vec{k}$，简记 $\\vec{p}=(x,y,z)$。',
              '若 $\\vec{a}=(a_1,a_2,a_3)$，$\\vec{b}=(b_1,b_2,b_3)$，则 $\\vec{a}+\\vec{b}=(a_1+b_1,a_2+b_2,a_3+b_3)$，$\\lambda\\vec{a}=(\\lambda a_1,\\lambda a_2,\\lambda a_3)$。',
              '共面判定：$\\vec{a},\\vec{b},\\vec{c}$ 共面 $\\iff$ 存在不全为零的实数 $\\lambda,\\mu$ 使 $\\vec{c}=\\lambda\\vec{a}+\\mu\\vec{b}$。'
            ] },
          { label: '例题',
            text: '在平行六面体 $ABCD\\text{-}A_1B_1C_1D_1$ 中，设 $\\overrightarrow{AB}=\\vec{a}$，$\\overrightarrow{AD}=\\vec{b}$，$\\overrightarrow{AA_1}=\\vec{c}$，用 $\\vec{a},\\vec{b},\\vec{c}$ 表示 $\\overrightarrow{AC_1}$ 与 $\\overrightarrow{BD_1}$。',
            list: [
              '$\\overrightarrow{AC_1}=\\overrightarrow{AB}+\\overrightarrow{BC}+\\overrightarrow{CC_1}=\\overrightarrow{AB}+\\overrightarrow{AD}+\\overrightarrow{AA_1}=\\vec{a}+\\vec{b}+\\vec{c}$。',
              '$\\overrightarrow{BD_1}=\\overrightarrow{BA}+\\overrightarrow{AD}+\\overrightarrow{DD_1}=-\\overrightarrow{AB}+\\overrightarrow{AD}+\\overrightarrow{AA_1}=-\\vec{a}+\\vec{b}+\\vec{c}$。'
            ],
            note: '思路：把空间中的向量都「拆」成从同一个顶点出发的三个基向量的线性组合，这是空间向量运算的基本功。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-dot-product', kind: '定义', title: '空间向量的数量积及其运算律',
        tags: ['数量积', '夹角', '投影', '运算律', '垂直'],
        sections: [
          { label: '定义', text: '已知两个非零向量 $\\vec{a},\\vec{b}$，它们的夹角为 $\\theta=\\langle\\vec{a},\\vec{b}\\rangle$，则',
            display: '\\vec{a}\\cdot\\vec{b}=|\\vec{a}||\\vec{b}|\\cos\\theta',
            list: [
              '规定 $\\vec{a}\\cdot\\vec{a}=|\\vec{a}|^{2}$，常写成 $|\\vec{a}|=\\sqrt{\\vec{a}\\cdot\\vec{a}}$。',
              '$\\vec{a}\\perp\\vec{b}\\iff\\vec{a}\\cdot\\vec{b}=0$（$\\vec{a},\\vec{b}$ 为非零向量）。',
              '坐标形式：$\\vec{a}=(a_1,a_2,a_3)$，$\\vec{b}=(b_1,b_2,b_3)$ 时 $\\vec{a}\\cdot\\vec{b}=a_1b_1+a_2b_2+a_3b_3$。'
            ] },
          { label: '证明 · 数量积的分配律',
            text: '要证 $\\vec{a}\\cdot(\\vec{b}+\\vec{c})=\\vec{a}\\cdot\\vec{b}+\\vec{a}\\cdot\\vec{c}$。设 $\\vec{e}$ 是与 $\\vec{a}$ 同方向的单位向量，则 $\\vec{a}\\cdot\\vec{e}=|\\vec{a}|\\cos\\theta$ 就是 $\\vec{a}$ 在 $\\vec{b}$ 方向上的投影数量。',
            ordered: true, list: [
              '把 $\\vec{a},\\vec{b},\\vec{b}+\\vec{c}$ 都投影到 $\\vec{a}$ 的方向上。由向量加法的三角形法则，投影是可加的：$\\text{proj}(\\vec{b}+\\vec{c})=\\text{proj}\\vec{b}+\\text{proj}\\vec{c}$。',
              '写成数量积就是 $(\\vec{b}+\\vec{c})\\cdot\\vec{e}=\\vec{b}\\cdot\\vec{e}+\\vec{c}\\cdot\\vec{e}$。',
              '两边同乘 $|\\vec{a}|$，并注意 $\\vec{a}=|\\vec{a}|\\vec{e}$，得 $(\\vec{b}+\\vec{c})\\cdot\\vec{a}=\\vec{b}\\cdot\\vec{a}+\\vec{c}\\cdot\\vec{a}$。',
              '再由数量积满足交换律 $\\vec{a}\\cdot\\vec{b}=\\vec{b}\\cdot\\vec{a}$，即得 $\\vec{a}\\cdot(\\vec{b}+\\vec{c})=\\vec{a}\\cdot\\vec{b}+\\vec{a}\\cdot\\vec{c}$。'
            ] },
          { label: '证明 · 坐标公式', ordered: true,
            list: [
              '取单位正交基底 $\\vec{i},\\vec{j},\\vec{k}$，设 $\\vec{a}=a_1\\vec{i}+a_2\\vec{j}+a_3\\vec{k}$，$\\vec{b}=b_1\\vec{i}+b_2\\vec{j}+b_3\\vec{k}$。',
              '由分配律展开 $\\vec{a}\\cdot\\vec{b}=(a_1\\vec{i}+a_2\\vec{j}+a_3\\vec{k})\\cdot(b_1\\vec{i}+b_2\\vec{j}+b_3\\vec{k})$，共得 $9$ 项。',
              '因为 $\\vec{i}\\cdot\\vec{i}=\\vec{j}\\cdot\\vec{j}=\\vec{k}\\cdot\\vec{k}=1$，$\\vec{i}\\cdot\\vec{j}=\\vec{j}\\cdot\\vec{k}=\\vec{k}\\cdot\\vec{i}=0$，所以只剩三项：$\\vec{a}\\cdot\\vec{b}=a_1b_1+a_2b_2+a_3b_3$。',
              '特别地 $|\\vec{a}|^{2}=\\vec{a}\\cdot\\vec{a}=a_1^{2}+a_2^{2}+a_3^{2}$，即 $|\\vec{a}|=\\sqrt{a_1^{2}+a_2^{2}+a_3^{2}}$。'
            ],
            qa: '运算律：交换律 $\\vec{a}\\cdot\\vec{b}=\\vec{b}\\cdot\\vec{a}$；分配律 $\\vec{a}\\cdot(\\vec{b}+\\vec{c})=\\vec{a}\\cdot\\vec{b}+\\vec{a}\\cdot\\vec{c}$；结合律 $(\\lambda\\vec{a})\\cdot\\vec{b}=\\lambda(\\vec{a}\\cdot\\vec{b})$。注意 $\\vec{a}\\cdot\\vec{b}$ 是一个数，没有「$\\vec{a}\\cdot\\vec{b}\\cdot\\vec{c}$」这种写法。' },
          { label: '动画 · 数量积与投影',
            text: '拖动 $\\theta$ 改变 $\\vec{b}$ 的方向，观察 $\\vec{b}$ 在 $\\vec{a}$ 方向上的投影数量 $OH=|\\vec{b}|\\cos\\theta$ 怎样决定数量积的大小。',
            anim: {
              bounds: [-1.7, 2.6, -1.0, 2.0], equal: true, aspect: 0.74, duration: 9, pad: 22,
              params: [{ key: 'th', label: 'θ =', value: 55, min: 12, max: 128, step: 1 }],
              steps: [
                { at: 0, text: '$\\vec{a}=\\overrightarrow{OA}$，$\\vec{b}=\\overrightarrow{OB}$，夹角 $\\theta=\\langle\\vec{a},\\vec{b}\\rangle$' },
                { at: 0.30, text: '数量积的定义：$\\vec{a}\\cdot\\vec{b}=|\\vec{a}||\\vec{b}|\\cos\\theta$' },
                { at: 0.55, text: '作 $BH\\perp OA$ 于 $H$，$OH=|\\vec{b}|\\cos\\theta$ 叫做 $\\vec{b}$ 在 $\\vec{a}$ 方向上的投影数量' },
                { at: 0.80, text: '于是 $\\vec{a}\\cdot\\vec{b}=|\\vec{a}|\\cdot OH$：数量积 $=$ 一个向量的模 $\\times$ 另一个向量的投影' },
                { at: 0.92, text: '$\\theta$ 为钝角时投影为负，$\\theta=90^\\circ$ 时投影为 $0$，此时 $\\vec{a}\\perp\\vec{b}$' }
              ],
              items: [
                { type: 'polygon', pts: [[0, 0], ['2.4*cos(rad(15))', '2.4*sin(rad(15))']],
                  color: 'acc', width: 3, draw: [0.02, 0.22] },
                { type: 'polygon', pts: [[0, 0], ['1.9*cos(rad(th))', '1.9*sin(rad(th))']],
                  color: 'acc2', width: 3, draw: [0.22, 0.42] },
                { type: 'arc', c: [0, 0], r: 0.66, a0: 15, a1: 'th', color: 'warn', width: 1.8, from: 0.30 },
                { type: 'text', p: ['0.86*cos(rad((th+15)/2))', '0.86*sin(rad((th+15)/2))'],
                  text: '$\\theta$', color: 'warn', size: 15, from: 0.30 },
                { type: 'polygon', pts: [['1.9*cos(rad(th))', '1.9*sin(rad(th))'],
                  ['1.9*cos(rad(th-15))*cos(rad(15))', '1.9*cos(rad(th-15))*sin(rad(15))']],
                  color: 'pink', width: 1.8, dash: '6 4', draw: [0.55, 0.68] },
                { type: 'point', p: ['1.9*cos(rad(th-15))*cos(rad(15))', '1.9*cos(rad(th-15))*sin(rad(15))'],
                  color: 'warn', label: 'H', labelOffset: [8, 10], from: 0.55 },
                { type: 'rightangle', v: ['1.9*cos(rad(th-15))*cos(rad(15))', '1.9*cos(rad(th-15))*sin(rad(15))'],
                  a: [0, 0], b: ['1.9*cos(rad(th))', '1.9*sin(rad(th))'], size: 0.16, from: 0.58 },
                { type: 'polygon', pts: [[0, 0], ['1.9*cos(rad(th-15))*cos(rad(15))', '1.9*cos(rad(th-15))*sin(rad(15))']],
                  color: 'warn', width: 4.2, draw: [0.68, 0.80] },
                { type: 'point', p: [0, 0], color: 'txt', label: 'O', labelOffset: [-12, 8] },
                { type: 'point', p: ['2.4*cos(rad(15))', '2.4*sin(rad(15))'], color: 'acc',
                  label: '$\\vec{a}$', labelOffset: [10, -2] },
                { type: 'point', p: ['1.9*cos(rad(th))', '1.9*sin(rad(th))'], color: 'acc2',
                  label: '$\\vec{b}$', labelOffset: [10, -6] },
                { type: 'text', p: [-1.55, 1.82], text: '$\\vec{a}\\cdot\\vec{b}=|\\vec{a}||\\vec{b}|\\cos\\theta$',
                  color: 'txt', size: 15, align: 'left', from: 0.30 },
                { type: 'text', p: [1.35, -0.55], dyn: '1.9*cos(rad(th-15))', prefix: '投影 OH = ',
                  color: 'warn', size: 14, from: 0.80 },
                { type: 'text', p: [1.35, -0.85], dyn: '2.4*1.9*cos(rad(th-15))', prefix: 'a·b = ',
                  color: 'pink', size: 14, from: 0.80 }
              ],
              caption: '投影可加是分配律的几何来源：先把两个向量投影到同一方向，再分别作数量积。'
            } },
          { label: '例题',
            text: '已知 $|\\vec{a}|=2$，$|\\vec{b}|=3$，$\\langle\\vec{a},\\vec{b}\\rangle=60^\\circ$，求 $|\\vec{a}+\\vec{b}|$ 与 $|\\vec{a}-\\vec{b}|$。',
            list: [
              '$|\\vec{a}+\\vec{b}|^{2}=(\\vec{a}+\\vec{b})^{2}=\\vec{a}^{2}+2\\vec{a}\\cdot\\vec{b}+\\vec{b}^{2}=4+2\\times 2\\times 3\\times\\dfrac{1}{2}+9=19$，故 $|\\vec{a}+\\vec{b}|=\\sqrt{19}$。',
              '$|\\vec{a}-\\vec{b}|^{2}=\\vec{a}^{2}-2\\vec{a}\\cdot\\vec{b}+\\vec{b}^{2}=4-6+9=7$，故 $|\\vec{a}-\\vec{b}|=\\sqrt{7}$。'
            ],
            note: '求模的通用办法：先平方，再用 $\\vec{a}\\cdot\\vec{a}=|\\vec{a}|^{2}$ 把模转化为数量积。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-vector-perp-plane', kind: '判定', title: '用空间向量证明线面垂直',
        tags: ['线面垂直', '方向向量', '法向量', '相交', '正方体'],
        sections: [
          { label: '判定定理',
            text: '设直线 $l$ 的方向向量为 $\\vec{u}$，平面 $\\alpha$ 内有两条相交直线，其方向向量分别为 $\\vec{v},\\vec{w}$。若 $\\vec{u}\\cdot\\vec{v}=0$ 且 $\\vec{u}\\cdot\\vec{w}=0$，则 $l\\perp\\alpha$。',
            note: '此时 $\\vec{u}$ 叫做平面 $\\alpha$ 的法向量，$\\vec{u}\\ne\\vec{0}$ 且 $\\vec{v},\\vec{w}$ 不共线（即两直线相交）。' },
          { label: '证明', ordered: true,
            text: '设 $\\vec{n}$ 是平面 $\\alpha$ 内的任一方向向量。',
            list: [
              '因为 $\\vec{v},\\vec{w}$ 是平面 $\\alpha$ 内两条相交直线的方向向量，所以 $\\vec{v},\\vec{w}$ 不共线，由平面向量基本定理，存在实数 $\\lambda,\\mu$ 使 $\\vec{n}=\\lambda\\vec{v}+\\mu\\vec{w}$。',
              '由数量积的分配律，$\\vec{u}\\cdot\\vec{n}=\\lambda(\\vec{u}\\cdot\\vec{v})+\\mu(\\vec{u}\\cdot\\vec{w})$。',
              '代入 $\\vec{u}\\cdot\\vec{v}=0$，$\\vec{u}\\cdot\\vec{w}=0$，得 $\\vec{u}\\cdot\\vec{n}=0$。',
              '由 $\\vec{n}$ 的任意性，$\\vec{u}$ 垂直于平面 $\\alpha$ 内的所有向量，即垂直于平面 $\\alpha$ 内的所有直线，所以 $l\\perp\\alpha$。'
            ],
            qa: '要点：判定线面垂直，只需在平面内找两条「相交」直线的方向向量，验证它们都与 $\\vec{u}$ 垂直。若两条直线平行，条件不足。' },
          { label: '动画 · 正方体中的线面垂直',
            text: '在棱长为 $1$ 的正方体 $ABCD\\text{-}A_1B_1C_1D_1$ 中，用坐标计算验证 $\\overrightarrow{AC_1}$ 与平面 $A_1BD$ 内两条相交直线都垂直。',
            anim: {
              bounds: [-0.35, 1.9, -0.42, 1.88], equal: true, aspect: 0.8, duration: 10, pad: 22,
              steps: [
                { at: 0, text: '正方体 $ABCD\\text{-}A_1B_1C_1D_1$，取 $\\vec{u}=\\overrightarrow{AC_1}$' },
                { at: 0.14, text: '在平面 $A_1BD$ 内取两条相交直线的方向向量 $\\vec{v}=\\overrightarrow{A_1B}$，$\\vec{w}=\\overrightarrow{A_1D}$' },
                { at: 0.40, text: '以 $A$ 为原点建系：$\\vec{u}=(1,1,1)$，$\\vec{v}=(1,0,-1)$，$\\vec{w}=(0,1,-1)$' },
                { at: 0.56, text: '$\\vec{u}\\cdot\\vec{v}=1-1=0$，$\\vec{u}\\cdot\\vec{w}=1-1=0$，两条都垂直' },
                { at: 0.72, text: '平面内任一向量 $\\vec{n}=\\lambda\\vec{v}+\\mu\\vec{w}$，则 $\\vec{u}\\cdot\\vec{n}=0$，即 $\\vec{u}\\perp\\vec{n}$' },
                { at: 0.88, text: '所以 $AC_1\\perp$ 平面 $A_1BD$（$F$ 为垂足，也是 $\\triangle A_1BD$ 的重心）' }
              ],
              items: [
                { type: 'polygon', pts: [[0, 0], [1, 0], [1.45, 0.45], [0.45, 0.45]], close: true,
                  color: 'dim', width: 1.5, draw: [0, 0.10] },
                { type: 'polygon', pts: [[0, 1], [1, 1], [1.45, 1.45], [0.45, 1.45]], close: true,
                  color: 'dim', width: 1.5, draw: [0.04, 0.14] },
                { type: 'polygon', pts: [[0, 0], [0, 1]], color: 'dim', width: 1.5, draw: [0, 0.06] },
                { type: 'polygon', pts: [[1, 0], [1, 1]], color: 'dim', width: 1.5, draw: [0, 0.06] },
                { type: 'polygon', pts: [[0.45, 0.45], [0.45, 1.45]], color: 'dim', width: 1.2,
                  dash: '4 4', draw: [0, 0.06] },
                { type: 'polygon', pts: [[1.45, 0.45], [1.45, 1.45]], color: 'dim', width: 1.5, draw: [0, 0.06] },
                { type: 'polygon', pts: [[0, 1], [1, 0], [0.45, 0.45]], close: true,
                  fill: 'warn', fillAlpha: 0.24, color: 'warn', width: 1.8, draw: [0.40, 0.54] },
                { type: 'polygon', pts: [[0, 1], [1, 0]], color: 'pink', width: 2.6, draw: [0.14, 0.26] },
                { type: 'polygon', pts: [[0, 1], [0.45, 0.45]], color: 'pink', width: 2.6, draw: [0.26, 0.38] },
                { type: 'polygon', pts: [[0, 0], [1.45, 1.45]], color: 'acc', width: 2.8, draw: [0.02, 0.14] },
                { type: 'point', p: [0, 0], color: 'txt', r: 2.6, size: 13, label: 'A', labelOffset: [-13, 8] },
                { type: 'point', p: [1, 0], color: 'txt', r: 2.6, size: 13, label: 'B', labelOffset: [6, 10] },
                { type: 'point', p: [1.45, 0.45], color: 'txt', r: 2.6, size: 13, label: 'C', labelOffset: [8, 2] },
                { type: 'point', p: [0.45, 0.45], color: 'txt', r: 2.6, size: 13, label: 'D', labelOffset: [-12, 4] },
                { type: 'point', p: [0, 1], color: 'txt', r: 2.6, size: 13, label: '$A_1$', labelOffset: [-16, -8] },
                { type: 'point', p: [1, 1], color: 'txt', r: 2.6, size: 13, label: '$B_1$', labelOffset: [2, -14] },
                { type: 'point', p: [1.45, 1.45], color: 'txt', r: 2.6, size: 13, label: '$C_1$', labelOffset: [8, -6] },
                { type: 'point', p: [0.45, 1.45], color: 'txt', r: 2.6, size: 13, label: '$D_1$', labelOffset: [-14, -8] },
                { type: 'point', p: [0.4833, 0.4833], color: 'pink', r: 4, label: 'F', labelOffset: [8, 12], from: 0.66 },
                { type: 'rightangle', v: [0.4833, 0.4833], a: [0, 0], b: [1, 0], size: 0.13, from: 0.70 },
                { type: 'text', p: [0.9, 0.80], text: '$\\vec{u}=\\overrightarrow{AC_1}$', color: 'acc', size: 14, from: 0.40 },
                { type: 'text', p: [0.30, 0.62], text: '$\\vec{v}=\\overrightarrow{A_1B}$', color: 'pink', size: 13, from: 0.40 },
                { type: 'text', p: [-0.30, 0.62], text: '$\\vec{w}=\\overrightarrow{A_1D}$', color: 'pink', size: 13,
                  align: 'left', from: 0.40 },
                { type: 'text', p: [0.78, -0.28], text: '$\\vec{u}\\cdot\\vec{v}=0$，$\\vec{u}\\cdot\\vec{w}=0\\Rightarrow\\vec{u}\\perp\\alpha$',
                  color: 'warn', size: 13.5, from: 0.56 }
              ],
              caption: '两条相交直线的方向向量都与 $\\vec{u}$ 垂直，就足以断定 $\\vec{u}$ 垂直于整个平面。'
            } },
          { label: '例题',
            text: '在棱长为 $1$ 的正方体 $ABCD\\text{-}A_1B_1C_1D_1$ 中，以 $A$ 为原点、$AB,AD,AA_1$ 为坐标轴建系。求证：$AC_1\\perp$ 平面 $A_1BD$。',
            list: [
              '各点坐标：$A(0,0,0)$，$B(1,0,0)$，$D(0,1,0)$，$A_1(0,0,1)$，$C_1(1,1,1)$。',
              '$\\overrightarrow{AC_1}=(1,1,1)$，$\\overrightarrow{A_1B}=(1,0,-1)$，$\\overrightarrow{A_1D}=(0,1,-1)$。',
              '$\\overrightarrow{AC_1}\\cdot\\overrightarrow{A_1B}=1\\times 1+1\\times 0+1\\times(-1)=0$，所以 $AC_1\\perp A_1B$。',
              '$\\overrightarrow{AC_1}\\cdot\\overrightarrow{A_1D}=1\\times 0+1\\times 1+1\\times(-1)=0$，所以 $AC_1\\perp A_1D$。',
              '因为 $A_1B$ 与 $A_1D$ 是平面 $A_1BD$ 内两条相交直线，所以 $AC_1\\perp$ 平面 $A_1BD$。'
            ],
            note: '垂足 $F$ 是 $\\triangle A_1BD$ 的重心：$\\overrightarrow{AF}=\\dfrac{1}{3}(\\overrightarrow{AA_1}+\\overrightarrow{AB}+\\overrightarrow{AD})=\\left(\\dfrac{1}{3},\\dfrac{1}{3},\\dfrac{1}{3}\\right)$，且 $|AF|=\\dfrac{\\sqrt{3}}{3}$。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-point-plane-distance', kind: '公式', title: '用向量求点到平面的距离',
        tags: ['点到平面距离', '法向量', '投影', '坐标形式'],
        sections: [
          { label: '公式', text: '设平面 $\\alpha$ 的法向量为 $\\vec{n}$，$P$ 是平面外一点，$A$ 是平面 $\\alpha$ 内任意一点，则点 $P$ 到平面 $\\alpha$ 的距离',
            display: 'd=\\dfrac{|\\overrightarrow{AP}\\cdot\\vec{n}|}{|\\vec{n}|}' },
          { label: '证明', ordered: true,
            list: [
              '过 $P$ 作 $PP_0\\perp\\alpha$，垂足为 $P_0$，则点 $P$ 到平面 $\\alpha$ 的距离就是 $|PP_0|$。',
              '由向量加法的三角形法则，$\\overrightarrow{AP}=\\overrightarrow{AP_0}+\\overrightarrow{P_0P}$。',
              '因为 $\\overrightarrow{AP_0}$ 在平面 $\\alpha$ 内，而 $\\vec{n}\\perp\\alpha$，所以 $\\vec{n}\\cdot\\overrightarrow{AP_0}=0$。',
              '又 $\\overrightarrow{P_0P}\\parallel\\vec{n}$，设 $\\overrightarrow{P_0P}=k\\vec{n}$，则 $\\vec{n}\\cdot\\overrightarrow{AP}=\\vec{n}\\cdot\\overrightarrow{P_0P}=k|\\vec{n}|^{2}$。',
              '于是 $|\\vec{n}\\cdot\\overrightarrow{AP}|=|k||\\vec{n}|^{2}=|\\vec{n}|\\cdot|k\\vec{n}|=|\\vec{n}|\\cdot|PP_0|$，两边除以 $|\\vec{n}|$ 得 $d=\\dfrac{|\\overrightarrow{AP}\\cdot\\vec{n}|}{|\\vec{n}|}$。'
            ],
            qa: '公式的意义：把「点到平面的距离」转化为「斜线段 $AP$ 在法向量方向上的投影长度」，因此与平面内点 $A$ 的选取无关。' },
          { label: '动画 · 斜线在法向量上的投影',
            text: '拖动进度条观察：$\\overrightarrow{AP}=\\overrightarrow{AP_0}+\\overrightarrow{P_0P}$，其中 $\\overrightarrow{AP_0}$ 在平面内、$\\overrightarrow{P_0P}$ 平行于法向量 $\\vec{n}$。',
            anim: {
              bounds: [-0.4, 3.3, -0.35, 2.62], equal: true, aspect: 0.78, duration: 9, pad: 22,
              steps: [
                { at: 0, text: '平面 $\\alpha$ 的法向量为 $\\vec{n}$，$P$ 是平面外一点，$A$ 是平面内一点' },
                { at: 0.30, text: '作 $PP_0\\perp\\alpha$ 于 $P_0$，$|PP_0|$ 就是点 $P$ 到平面 $\\alpha$ 的距离' },
                { at: 0.50, text: '$\\overrightarrow{AP}=\\overrightarrow{AP_0}+\\overrightarrow{P_0P}$，其中 $\\overrightarrow{AP_0}$ 在平面内，$\\overrightarrow{P_0P}\\parallel\\vec{n}$' },
                { at: 0.75, text: '$\\vec{n}\\cdot\\overrightarrow{AP}=0+|\\vec{n}|\\cdot|PP_0|$，所以 $d=\\dfrac{|\\vec{n}\\cdot\\overrightarrow{AP}|}{|\\vec{n}|}$' },
                { at: 0.90, text: '坐标形式：$d=\\dfrac{|Ax_0+By_0+Cz_0+D|}{\\sqrt{A^2+B^2+C^2}}$' }
              ],
              items: [
                { type: 'polygon', pts: [[0, 0.2], [2.2, 0.2], [2.9, 1.05], [0.7, 1.05]], close: true,
                  fill: 'acc', fillAlpha: 0.14, color: 'acc', width: 1.8, draw: [0, 0.14] },
                { type: 'polygon', pts: [[0.8, 0.65], [1.5, 2.1]], color: 'pink', width: 2.4, draw: [0.10, 0.28] },
                { type: 'polygon', pts: [[1.5, 0.7], [1.5, 2.1]], color: 'warn', width: 2.8, draw: [0.30, 0.46] },
                { type: 'polygon', pts: [[0.8, 0.65], [1.5, 0.7]], color: 'acc2', width: 2.4, draw: [0.50, 0.64] },
                { type: 'polygon', pts: [[2.5, 0.45], [2.5, 1.65]], color: 'acc2', width: 2.2,
                  dash: '6 4', draw: [0.46, 0.60] },
                { type: 'rightangle', v: [1.5, 0.7], a: [1.5, 2.1], b: [2.5, 0.7], size: 0.16, from: 0.32 },
                { type: 'point', p: [0.8, 0.65], color: 'txt', label: 'A', labelOffset: [-6, 14] },
                { type: 'point', p: [1.5, 2.1], color: 'pink', r: 4.5, label: 'P', labelOffset: [10, -4] },
                { type: 'point', p: [1.5, 0.7], color: 'warn', label: '$P_0$', labelOffset: [12, 8], from: 0.30 },
                { type: 'text', p: [1.14, 1.44], text: '$\\overrightarrow{AP}$', color: 'pink', size: 14, from: 0.28 },
                { type: 'text', p: [1.68, 1.42], text: '$\\overrightarrow{P_0P}$', color: 'warn', size: 14, from: 0.46 },
                { type: 'text', p: [1.14, 0.60], text: '$\\overrightarrow{AP_0}$', color: 'acc2', size: 14, from: 0.64 },
                { type: 'text', p: [2.62, 1.10], text: '$\\vec{n}$', color: 'acc2', size: 15, from: 0.60 },
                { type: 'text', p: [1.5, -0.14], text: '$d=|\\overrightarrow{P_0P}|=\\dfrac{|\\overrightarrow{AP}\\cdot\\vec{n}|}{|\\vec{n}|}$',
                  color: 'warn', size: 15, from: 0.75 },
                { type: 'text', p: [1.5, 2.46], text: '$d=\\dfrac{|Ax_0+By_0+Cz_0+D|}{\\sqrt{A^2+B^2+C^2}}$',
                  color: 'dim', size: 14, from: 0.90 }
              ],
              caption: '无论用平面内哪个点 $A$ 作斜线，$\\overrightarrow{AP}$ 在 $\\vec{n}$ 上的投影长度都相同。'
            } },
          { label: '例题',
            text: '在棱长为 $1$ 的正方体 $ABCD\\text{-}A_1B_1C_1D_1$ 中，求点 $C$ 到平面 $A_1BD$ 的距离。',
            list: [
              '建系同前：$A(0,0,0)$，$B(1,0,0)$，$D(0,1,0)$，$A_1(0,0,1)$，$C(1,1,0)$。',
              '设平面 $A_1BD$ 的法向量为 $\\vec{n}=(x,y,z)$。由 $\\vec{n}\\cdot\\overrightarrow{A_1B}=x-z=0$，$\\vec{n}\\cdot\\overrightarrow{A_1D}=y-z=0$，取 $z=1$ 得 $\\vec{n}=(1,1,1)$。',
              '取平面内一点 $A_1(0,0,1)$，则 $\\overrightarrow{A_1C}=(1,1,-1)$。',
              '$d=\\dfrac{|\\overrightarrow{A_1C}\\cdot\\vec{n}|}{|\\vec{n}|}=\\dfrac{|1+1-1|}{\\sqrt{3}}=\\dfrac{\\sqrt{3}}{3}$。'
            ],
            note: '求法向量的口诀：设 $\\vec{n}=(x,y,z)$，与平面内两个不共线向量数量积为 $0$，令某个分量为 $1$ 解出其余分量。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-skew-angle', kind: '公式', title: '异面直线所成角与方向向量',
        tags: ['异面直线', '所成角', '方向向量', '平移法', '正方体'],
        sections: [
          { label: '定义与公式',
            text: '设异面直线 $l_1,l_2$ 的方向向量分别为 $\\vec{a},\\vec{b}$，它们所成的角为 $\\theta$，则 $\\theta\\in\\left(0,\\dfrac{\\pi}{2}\\right]$，且',
            display: '\\cos\\theta=\\dfrac{|\\vec{a}\\cdot\\vec{b}|}{|\\vec{a}||\\vec{b}|}',
            note: '异面直线所成角的定义：在空间中任取一点 $O$，分别作 $l_1,l_2$ 的平行线，这两条相交直线所成的锐角（或直角）就叫做异面直线所成的角。' },
          { label: '推导（为什么取绝对值）', ordered: true,
            list: [
              '在空间任取一点 $O$，作 $\\overrightarrow{OA}\\parallel l_1$，$\\overrightarrow{OB}\\parallel l_2$，则 $\\angle AOB$ 是向量 $\\vec{a},\\vec{b}$ 的夹角，取值范围是 $[0,\\pi]$。',
              '由数量积的定义 $\\cos\\angle AOB=\\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|}$。',
              '由定义，异面直线所成的角 $\\theta$ 取 $\\angle AOB$ 与它的补角中的锐角（或直角），即 $\\cos\\theta=|\\cos\\angle AOB|$。',
              '所以 $\\cos\\theta=\\dfrac{|\\vec{a}\\cdot\\vec{b}|}{|\\vec{a}||\\vec{b}|}$，其中 $\\theta\\in\\left(0,\\dfrac{\\pi}{2}\\right]$，故 $\\cos\\theta\\ge 0$。'
            ],
            qa: '易错点：不加绝对值会把钝角当成异面直线所成的角。用向量算角时，凡是「两直线所成角」都要取绝对值。' },
          { label: '动画 · 平移构造所成角',
            text: '在正方体中，把 $B_1C$ 平移到过点 $A_1$ 的位置，得到 $\\overrightarrow{A_1D}=\\overrightarrow{B_1C}$，于是 $\\angle DA_1B$ 就是 $A_1B$ 与 $B_1C$ 所成的角。',
            anim: {
              bounds: [-0.35, 1.9, -0.5, 1.9], equal: true, aspect: 0.8, duration: 10, pad: 22,
              steps: [
                { at: 0, text: '正方体 $ABCD\\text{-}A_1B_1C_1D_1$ 中，$A_1B$ 与 $B_1C$ 是异面直线' },
                { at: 0.24, text: '求所成角的方法：把其中一条直线平移到与另一条相交' },
                { at: 0.45, text: '$\\overrightarrow{A_1D}=\\overrightarrow{B_1C}$，所以 $\\angle DA_1B$ 就是所成的角（或其补角）' },
                { at: 0.60, text: '设 $\\vec{a}=\\overrightarrow{A_1B}$，$\\vec{b}=\\overrightarrow{B_1C}$，则 $\\cos\\theta=\\dfrac{|\\vec{a}\\cdot\\vec{b}|}{|\\vec{a}||\\vec{b}|}$' },
                { at: 0.80, text: '棱长为 $1$：$\\vec{a}\\cdot\\vec{b}=1$，$|\\vec{a}|=|\\vec{b}|=\\sqrt{2}$，$\\cos\\theta=\\dfrac{1}{2}$，$\\theta=60^\\circ$' }
              ],
              items: [
                { type: 'polygon', pts: [[0, 0], [1, 0], [1.45, 0.45], [0.45, 0.45]], close: true,
                  color: 'dim', width: 1.5, draw: [0, 0.10] },
                { type: 'polygon', pts: [[0, 1], [1, 1], [1.45, 1.45], [0.45, 1.45]], close: true,
                  color: 'dim', width: 1.5, draw: [0.04, 0.14] },
                { type: 'polygon', pts: [[0, 0], [0, 1]], color: 'dim', width: 1.5, draw: [0, 0.06] },
                { type: 'polygon', pts: [[1, 0], [1, 1]], color: 'dim', width: 1.5, draw: [0, 0.06] },
                { type: 'polygon', pts: [[0.45, 0.45], [0.45, 1.45]], color: 'dim', width: 1.2,
                  dash: '4 4', draw: [0, 0.06] },
                { type: 'polygon', pts: [[1.45, 0.45], [1.45, 1.45]], color: 'dim', width: 1.5, draw: [0, 0.06] },
                { type: 'polygon', pts: [[0, 1], [1, 0]], color: 'acc', width: 2.8, draw: [0.10, 0.24] },
                { type: 'polygon', pts: [[1, 1], [1.45, 0.45]], color: 'pink', width: 2.8, draw: [0.24, 0.38] },
                { type: 'polygon', pts: [[0, 1], [0.45, 0.45]], color: 'pink', width: 2.6,
                  dash: '6 4', draw: [0.45, 0.60] },
                { type: 'angle', v: [0, 1], a: [1, 0], b: [0.45, 0.45], r: 0.30, color: 'warn',
                  label: '$\\theta$', size: 14, from: 0.60 },
                { type: 'point', p: [0, 0], color: 'txt', r: 2.6, size: 13, label: 'A', labelOffset: [-13, 8] },
                { type: 'point', p: [1, 0], color: 'txt', r: 2.6, size: 13, label: 'B', labelOffset: [6, 10] },
                { type: 'point', p: [1.45, 0.45], color: 'txt', r: 2.6, size: 13, label: 'C', labelOffset: [8, 2] },
                { type: 'point', p: [0.45, 0.45], color: 'txt', r: 2.6, size: 13, label: 'D', labelOffset: [-12, 4] },
                { type: 'point', p: [0, 1], color: 'txt', r: 2.6, size: 13, label: '$A_1$', labelOffset: [-16, -8] },
                { type: 'point', p: [1, 1], color: 'txt', r: 2.6, size: 13, label: '$B_1$', labelOffset: [2, -14] },
                { type: 'point', p: [1.45, 1.45], color: 'txt', r: 2.6, size: 13, label: '$C_1$', labelOffset: [8, -6] },
                { type: 'point', p: [0.45, 1.45], color: 'txt', r: 2.6, size: 13, label: '$D_1$', labelOffset: [-14, -8] },
                { type: 'text', p: [1.02, 0.62], text: '$\\overrightarrow{A_1B}$', color: 'acc', size: 13.5, from: 0.24 },
                { type: 'text', p: [1.42, 0.72], text: '$\\overrightarrow{B_1C}$', color: 'pink', size: 13.5,
                  align: 'left', from: 0.38 },
                { type: 'text', p: [-0.32, 1.78], text: '$\\cos\\theta=\\dfrac{|\\vec{a}\\cdot\\vec{b}|}{|\\vec{a}||\\vec{b}|}$',
                  color: 'warn', size: 15, align: 'left', from: 0.60 },
                { type: 'text', p: [-0.32, -0.36], text: '$\\theta=60^\\circ$（取绝对值后是锐角）',
                  color: 'pink', size: 14, align: 'left', from: 0.80 }
              ],
              caption: '平移不改变直线的方向，所以异面直线所成角可以「搬」到一个公共顶点处来计算。'
            } },
          { label: '例题',
            text: '在棱长为 $1$ 的正方体 $ABCD\\text{-}A_1B_1C_1D_1$ 中，求异面直线 $A_1B$ 与 $B_1C$ 所成的角。',
            list: [
              '建系：$A(0,0,0)$，$B(1,0,0)$，$C(1,1,0)$，$A_1(0,0,1)$，$B_1(1,0,1)$。',
              '$\\overrightarrow{A_1B}=(1,0,-1)$，$\\overrightarrow{B_1C}=(0,1,-1)$。',
              '$\\overrightarrow{A_1B}\\cdot\\overrightarrow{B_1C}=1\\times 0+0\\times 1+(-1)\\times(-1)=1$，$|\\overrightarrow{A_1B}|=|\\overrightarrow{B_1C}|=\\sqrt{2}$。',
              '设所成角为 $\\theta$，则 $\\cos\\theta=\\dfrac{|1|}{\\sqrt{2}\\times\\sqrt{2}}=\\dfrac{1}{2}$，所以 $\\theta=60^\\circ$。'
            ],
            note: '也可用平移法：$\\overrightarrow{A_1D}=\\overrightarrow{B_1C}$，于是 $\\angle DA_1B$ 即为所求，在正三角形 $A_1BD$ 中直接看出 $60^\\circ$。' }
        ]
      }

      ]
    },

    /* ==================================================================== */
    {
      id: 'x1-2', no: '第二章', title: '直线和圆的方程',
      blocks: [

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-line-slope', kind: '定义', title: '直线的倾斜角与斜率 $k=\tan\alpha$',
        tags: ['倾斜角', '斜率', '正切', '两点式', '不存在'],
        sections: [
          { label: '定义',
            text: '当直线 $l$ 与 $x$ 轴相交时，取 $x$ 轴为基准，$x$ 轴正向与直线 $l$ 向上的方向之间所成的角 $\\alpha$ 叫做直线 $l$ 的倾斜角。当 $l$ 与 $x$ 轴平行或重合时，规定 $\\alpha=0^\\circ$。',
            list: [
              '倾斜角的范围：$\\alpha\\in[0^\\circ,180^\\circ)$。',
              '斜率 $k=\\tan\\alpha$（$\\alpha\\ne 90^\\circ$）；当 $\\alpha=90^\\circ$ 时斜率不存在。',
              '过两点 $P_1(x_1,y_1)$，$P_2(x_2,y_2)$（$x_1\\ne x_2$）的斜率 $k=\\dfrac{y_2-y_1}{x_2-x_1}$。'
            ] },
          { label: '证明 · 斜率的两点式公式', ordered: true,
            text: '设 $P_1(x_1,y_1)$，$P_2(x_2,y_2)$ 是直线 $l$ 上两点，$x_1\\ne x_2$，$\\alpha$ 为 $l$ 的倾斜角。',
            list: [
              '过 $P_1$ 作平行于 $x$ 轴的直线，过 $P_2$ 作平行于 $y$ 轴的直线，两线交于点 $Q(x_2,y_1)$，则 $P_1Q\\perp P_2Q$。',
              '当 $\\alpha$ 为锐角时，$\\angle QP_1P_2=\\alpha$，在 $\\text{Rt}\\triangle P_1QP_2$ 中 $\\tan\\alpha=\\dfrac{|QP_2|}{|P_1Q|}=\\dfrac{y_2-y_1}{x_2-x_1}$。',
              '当 $\\alpha$ 为钝角时，$\\angle QP_1P_2=180^\\circ-\\alpha$，$\\tan(180^\\circ-\\alpha)=\\dfrac{y_2-y_1}{x_2-x_1}$，而 $\\tan(180^\\circ-\\alpha)=-\\tan\\alpha$，此时 $y_2-y_1$ 与 $x_2-x_1$ 异号，故仍有 $k=\\tan\\alpha=\\dfrac{y_2-y_1}{x_2-x_1}$。',
              '当 $\\alpha=0^\\circ$ 时 $y_2=y_1$，公式给出 $k=0$，也成立。综上 $k=\\dfrac{y_2-y_1}{x_2-x_1}$。'
            ],
            note: '公式与两点的顺序无关：$\\dfrac{y_2-y_1}{x_2-x_1}=\\dfrac{y_1-y_2}{x_1-x_2}$。若 $x_1=x_2$，则直线垂直于 $x$ 轴，斜率不存在（倾斜角为 $90^\\circ$）。' },
          { label: '动画 · 倾斜角与斜率',
            text: '拖动倾斜角 $\\alpha$，观察单位圆上的点 $P(\\cos\\alpha,\\sin\\alpha)$：直角三角形 $OAP$ 中 $k=\\tan\\alpha=\\dfrac{AP}{OA}$。',
            anim: {
              bounds: [-1.1, 2.0, -0.5, 1.7], equal: true, aspect: 0.72, duration: 9, pad: 22,
              params: [{ key: 'al', label: 'α =', value: 40, min: 20, max: 70, step: 1 }],
              steps: [
                { at: 0, text: '直线 $l$ 过原点，倾斜角 $\\alpha$ 是 $x$ 轴正向与 $l$ 向上方向所成的角' },
                { at: 0.28, text: '在 $l$ 上取单位圆上的点 $P(\\cos\\alpha,\\sin\\alpha)$，作 $PA\\perp x$ 轴于 $A(\\cos\\alpha,0)$' },
                { at: 0.52, text: '在 $\\text{Rt}\\triangle OAP$ 中 $k=\\tan\\alpha=\\dfrac{AP}{OA}=\\dfrac{\\sin\\alpha}{\\cos\\alpha}$' },
                { at: 0.74, text: '$\\alpha$ 增大时 $k$ 增大：$\\alpha\\to 90^\\circ$ 时 $k\\to+\\infty$，斜率不存在' },
                { at: 0.88, text: '由两点求斜率：$k=\\dfrac{y_2-y_1}{x_2-x_1}$，与两点的先后顺序无关' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 0.5, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'line', p1: [0, 0], p2: ['cos(rad(al))', 'sin(rad(al))'], color: 'acc', width: 2.6, draw: [0.02, 0.20] },
                { type: 'arc', c: [0, 0], r: 0.34, a0: 0, a1: 'al', color: 'warn', width: 1.8, from: 0.06 },
                { type: 'text', p: ['0.47*cos(rad(al/2))', '0.47*sin(rad(al/2))'], text: '$\\alpha$',
                  color: 'warn', size: 15, from: 0.06 },
                { type: 'arc', c: [0, 0], r: 1, a0: 0, a1: 'al', color: 'dim', width: 1.3,
                  dash: '5 4', from: 0.28 },
                { type: 'polygon', pts: [[0, 0], ['cos(rad(al))', 0], ['cos(rad(al))', 'sin(rad(al))']],
                  close: true, fill: 'acc2', fillAlpha: 0.20, color: 'acc2', width: 2, draw: [0.28, 0.44] },
                { type: 'rightangle', v: ['cos(rad(al))', 0], a: [0, 0], b: ['cos(rad(al))', 'sin(rad(al))'],
                  size: 0.11, from: 0.32 },
                { type: 'point', p: [0, 0], color: 'txt', label: 'O', labelOffset: [-12, 8] },
                { type: 'point', p: ['cos(rad(al))', 0], color: 'acc2', r: 3, label: 'A',
                  labelOffset: [-4, 14], labelAlign: 'center', from: 0.32 },
                { type: 'point', p: ['cos(rad(al))', 'sin(rad(al))'], color: 'acc', r: 4,
                  label: '$P$', labelOffset: [10, -6], from: 0.28 },
                { type: 'dimension', p1: [0, 0], p2: ['cos(rad(al))', 0], offset: -0.22, color: 'acc2',
                  text: '$OA$', textOffset: 13, from: 0.44 },
                { type: 'dimension', p1: ['cos(rad(al))', 0], p2: ['cos(rad(al))', 'sin(rad(al))'], offset: 0.16,
                  color: 'acc2', text: '$AP$', textOffset: -12, from: 0.44 },
                { type: 'text', p: [1.05, -0.30], dyn: 'tan(rad(al))', prefix: 'k = tan α = ',
                  color: 'pink', size: 15, from: 0.52 },
                { type: 'text', p: [-1.0, 1.52], text: '$k=\\dfrac{y_2-y_1}{x_2-x_1}$', color: 'dim',
                  size: 14, align: 'left', from: 0.88 }
              ],
              caption: '倾斜角 $\\alpha\\in[0^\\circ,180^\\circ)$ 与斜率 $k$ 不是一一对应：$k$ 取遍全体实数时，$\\alpha$ 有两个分支，$90^\\circ$ 处没有 $k$。'
            } },
          { label: '例题',
            text: '已知 $A(1,2)$，$B(3,6)$，$C(-1,m)$ 三点共线，求 $m$。',
            list: [
              '$k_{AB}=\\dfrac{6-2}{3-1}=2$。',
              '三点共线说明 $k_{AC}=k_{AB}$，即 $\\dfrac{m-2}{-1-1}=2$。',
              '解得 $m-2=-4$，所以 $m=-2$。'
            ],
            note: '注意：若两点横坐标相同，不能用两点式，此时直线斜率不存在，要单独讨论。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-line-parallel-perp', kind: '判定', title: '两直线平行与垂直的判定',
        tags: ['平行', '垂直', '斜率', '方向向量', '数量积'],
        sections: [
          { label: '判定',
            text: '设两条不重合的直线 $l_1,l_2$ 的斜率都存在，分别为 $k_1,k_2$，纵截距分别为 $b_1,b_2$。',
            list: [
              '$l_1\\parallel l_2\\iff k_1=k_2$ 且 $b_1\\ne b_2$；若 $k_1=k_2$ 且 $b_1=b_2$，则两直线重合。',
              '$l_1\\perp l_2\\iff k_1k_2=-1$。',
              '一般式 $A_1x+B_1y+C_1=0$ 与 $A_2x+B_2y+C_2=0$：平行 $\\iff A_1B_2-A_2B_1=0$；垂直 $\\iff A_1A_2+B_1B_2=0$。'
            ] },
          { label: '证明 · 垂直判定', ordered: true,
            text: '证明：$l_1\\perp l_2\\iff k_1k_2=-1$。',
            list: [
              '平移不改变两条直线的夹角，所以把 $l_1,l_2$ 都平移成过原点 $O$ 的直线。',
              '因为 $k_1,k_2$ 都存在，可在 $l_1$ 上取点 $A(1,k_1)$，在 $l_2$ 上取点 $B(1,k_2)$，则 $\\overrightarrow{OA}=(1,k_1)$，$\\overrightarrow{OB}=(1,k_2)$ 分别是两条直线的方向向量。',
              '$l_1\\perp l_2\\iff \\overrightarrow{OA}\\perp\\overrightarrow{OB}\\iff \\overrightarrow{OA}\\cdot\\overrightarrow{OB}=0$。',
              '由数量积的坐标公式，$\\overrightarrow{OA}\\cdot\\overrightarrow{OB}=1\\times 1+k_1\\times k_2=1+k_1k_2$。',
              '所以 $l_1\\perp l_2\\iff 1+k_1k_2=0\\iff k_1k_2=-1$。'
            ] },
          { label: '证明 · 平行判定', ordered: true,
            text: '证明：$l_1\\parallel l_2\\iff k_1=k_2$（且两直线不重合）。',
            list: [
              '设 $l_1,l_2$ 的倾斜角分别为 $\\alpha_1,\\alpha_2$，它们的范围都是 $[0^\\circ,180^\\circ)$。',
              '若 $k_1=k_2$，即 $\\tan\\alpha_1=\\tan\\alpha_2$。因为 $\\alpha_1,\\alpha_2\\in[0^\\circ,180^\\circ)$，正切函数在此区间上「分段单调」，故 $\\alpha_1=\\alpha_2$。',
              '倾斜角相等的两条直线方向相同，所以 $l_1\\parallel l_2$ 或 $l_1$ 与 $l_2$ 重合；再由 $b_1\\ne b_2$ 排除重合。',
              '反之，若 $l_1\\parallel l_2$，则 $\\alpha_1=\\alpha_2$，于是 $k_1=k_2$。'
            ],
            qa: '口诀：平行看斜率是否相等（还要看截距），垂直看斜率之积是否为 $-1$。两条直线斜率都不存在时，它们都垂直于 $x$ 轴，此时两直线平行或重合。' },
          { label: '动画 · 垂直的向量证明',
            text: '拖动 $k_1$，$k_2=-\\dfrac{1}{k_1}$ 随之改变。观察 $\\overrightarrow{OA}\\cdot\\overrightarrow{OB}=1+k_1k_2$ 恒为 $0$。',
            anim: {
              bounds: [-3.0, 3.0, -2.4, 2.4], equal: true, aspect: 0.8, duration: 9, pad: 22,
              params: [{ key: 'k1', label: 'k₁ =', value: 1.2, min: 0.4, max: 2.0, step: 0.05 }],
              steps: [
                { at: 0, text: '把 $l_1,l_2$ 平移成过原点的两条直线，斜率仍为 $k_1,k_2$' },
                { at: 0.26, text: '在 $l_1$ 上取 $A(1,k_1)$，在 $l_2$ 上取 $B(1,k_2)$，得方向向量 $\\overrightarrow{OA}=(1,k_1)$，$\\overrightarrow{OB}=(1,k_2)$' },
                { at: 0.50, text: '$l_1\\perp l_2\\iff\\overrightarrow{OA}\\cdot\\overrightarrow{OB}=0\\iff 1+k_1k_2=0$' },
                { at: 0.72, text: '所以 $l_1\\perp l_2\\iff k_1k_2=-1$（斜率都存在时）' },
                { at: 0.88, text: '平行情形：$k_1=k_2$ 且 $b_1\\ne b_2$，两条直线方向相同' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.22 },
                { type: 'line', p1: [0, 0], p2: [1, 'k1'], color: 'acc', width: 2.6, draw: [0.02, 0.18] },
                { type: 'line', p1: [0, 0], p2: [1, '-1/k1'], color: 'acc2', width: 2.6, draw: [0.10, 0.26] },
                { type: 'line', p1: [0, -1.7], p2: [1, 'k1-1.7'], color: 'pink', width: 2, dash: '7 5', from: 0.88 },
                { type: 'polygon', pts: [[0, 0], [1, 'k1'], [1, '-1/k1']], close: true,
                  fill: 'warn', fillAlpha: 0.16, color: 'warn', width: 1.6, draw: [0.30, 0.46] },
                { type: 'rightangle', v: [0, 0], a: [1, 'k1'], b: [1, '-1/k1'], size: 0.30, from: 0.50 },
                { type: 'vector', from: [0, 0], to: [1, 'k1'], color: 'acc', width: 3, label: '$\\overrightarrow{OA}$' },
                { type: 'vector', from: [0, 0], to: [1, '-1/k1'], color: 'acc2', width: 3, label: '$\\overrightarrow{OB}$' },
                { type: 'point', p: [1, 'k1'], color: 'acc', r: 4, label: 'A', labelOffset: [10, -4], from: 0.26 },
                { type: 'point', p: [1, '-1/k1'], color: 'acc2', r: 4, label: 'B', labelOffset: [10, 6], from: 0.26 },
                { type: 'point', p: [0, 0], color: 'txt', label: 'O', labelOffset: [-12, 10] },
                { type: 'text', p: [1.55, 'k1/2'], text: '$l_1$', color: 'acc', size: 15, from: 0.18 },
                { type: 'text', p: [1.55, '-0.5/k1'], text: '$l_2$', color: 'acc2', size: 15, from: 0.26 },
                { type: 'text', p: [-2.85, 2.10], dyn: '1+k1*(-1/k1)', prefix: 'OA·OB = 1 + k₁k₂ = ',
                  color: 'warn', size: 14, align: 'left', from: 0.50 },
                { type: 'text', p: [-2.85, 1.72], text: '$k_1k_2=-1\\iff l_1\\perp l_2$', color: 'pink',
                  size: 14, align: 'left', from: 0.72 },
                { type: 'text', p: [2.85, -2.10], text: '虚线与 $l_1$ 平行：$k$ 相等', color: 'pink',
                  size: 13, align: 'right', from: 0.88 }
              ],
              caption: '把「两直线垂直」翻译成「两方向向量数量积为零」，这是解析几何中「几何问题代数化」的典型操作。'
            } },
          { label: '例题',
            text: '已知 $A(2,3)$，$B(-1,0)$，$C(2,-1)$。判断 $AB$ 与 $AC$ 的位置关系，并求 $\\triangle ABC$ 中 $BC$ 边上的高所在直线的斜率。',
            list: [
              '$k_{AB}=\\dfrac{0-3}{-1-2}=1$；$k_{AC}=\\dfrac{-1-3}{2-2}$ 不存在，所以 $AC\\perp x$ 轴。',
              '$k_{BC}=\\dfrac{-1-0}{2-(-1)}=-\\dfrac{1}{3}$。',
              '高与 $BC$ 垂直，设其斜率为 $k$，则 $k\\times\\left(-\\dfrac{1}{3}\\right)=-1$，解得 $k=3$。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-point-line-distance', kind: '公式', title: '点到直线的距离公式 $d=\\dfrac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}$',
        tags: ['点到直线距离', '法向量', '投影', '坐标法'],
        sections: [
          { label: '公式', text: '点 $P_0(x_0,y_0)$ 到直线 $l: Ax+By+C=0$（$A,B$ 不同时为 $0$）的距离',
            display: 'd=\\dfrac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}' },
          { label: '证明 · 向量投影法', ordered: true,
            text: '直线 $l: Ax+By+C=0$ 的一个法向量是 $\\vec{n}=(A,B)$。取直线 $l$ 上任意一点 $P_1(x_1,y_1)$。',
            list: [
              '因为 $P_1$ 在直线 $l$ 上，所以 $Ax_1+By_1+C=0$，即 $C=-Ax_1-By_1$。',
              '点 $P_0$ 到直线 $l$ 的距离，就是向量 $\\overrightarrow{P_1P_0}$ 在法向量 $\\vec{n}$ 方向上的投影的绝对值，即 $d=\\dfrac{|\\vec{n}\\cdot\\overrightarrow{P_1P_0}|}{|\\vec{n}|}$（见第一章「点到平面的距离」的同一推理）。',
              '$\\overrightarrow{P_1P_0}=(x_0-x_1,\\;y_0-y_1)$，所以 $\\vec{n}\\cdot\\overrightarrow{P_1P_0}=A(x_0-x_1)+B(y_0-y_1)=Ax_0+By_0-(Ax_1+By_1)$。',
              '代入 $Ax_1+By_1=-C$，得 $\\vec{n}\\cdot\\overrightarrow{P_1P_0}=Ax_0+By_0+C$。',
              '又 $|\\vec{n}|=\\sqrt{A^2+B^2}$，所以 $d=\\dfrac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}$。'
            ],
            note: '取 $P_1$ 的位置不影响结果——这说明公式中的距离与直线上的点无关，与 $\\vec{n}$ 是否为法向量、是否为单位向量也无关。' },
          { label: '特例验证',
            text: '若直线写成斜截式 $y=kx+b$，即 $kx-y+b=0$，此时 $A=k$，$B=-1$，$C=b$，公式给出',
            display: 'd=\\dfrac{|kx_0-y_0+b|}{\\sqrt{k^2+1}}',
            list: [
              '当直线为 $y=b$ 时，$d=|y_0-b|$，与直观一致。',
              '当直线为 $x=a$ 时，$A=1,B=0,C=-a$，$d=|x_0-a|$，也一致。',
              '当点 $P_0$ 在直线上时 $Ax_0+By_0+C=0$，$d=0$。'
            ] },
          { label: '动画 · 斜线在法向量上的投影',
            text: '拖动点 $P_0$，观察 $d$ 始终等于 $\\overrightarrow{P_1P_0}$ 在法向量 $\\vec{n}=(2,1)$ 方向上的投影长度。',
            anim: {
              bounds: [-0.8, 4.2, -0.9, 3.1], equal: true, aspect: 0.8, duration: 10, pad: 22,
              params: [
                { key: 'px', label: 'x₀ =', value: 2.8, min: 0, max: 4.0, step: 0.05 },
                { key: 'py', label: 'y₀ =', value: 2.2, min: -0.7, max: 3.0, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '直线 $l: 2x+y-3=0$，法向量 $\\vec{n}=(2,1)$，$P_0(x_0,y_0)$ 是直线外一点' },
                { at: 0.26, text: '取直线上的点 $P_1(0,3)$，则 $\\vec{n}\\cdot\\overrightarrow{P_1P_0}=2x_0+y_0-3$' },
                { at: 0.48, text: '作 $P_0F\\perp l$ 于 $F$，$\\overrightarrow{P_1F}$ 在直线 $l$ 上，所以 $\\vec{n}\\cdot\\overrightarrow{P_1F}=0$' },
                { at: 0.70, text: '于是 $\\vec{n}\\cdot\\overrightarrow{P_1P_0}=\\vec{n}\\cdot\\overrightarrow{FP_0}=|\\vec{n}|\\cdot|FP_0|$，得 $d=|FP_0|=\\dfrac{|2x_0+y_0-3|}{\\sqrt{5}}$' },
                { at: 0.88, text: '一般地 $d=\\dfrac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}$，与点 $P_1$ 的取法无关' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.2 },
                { type: 'line', p1: [0, 3], p2: [2, -1], color: 'acc', width: 2.6, draw: [0.02, 0.18] },
                { type: 'polygon', pts: [[0, 3], ['px', 'py']], color: 'acc2', width: 2.2,
                  dash: '6 4', draw: [0.26, 0.42] },
                { type: 'polygon', pts: [['px', 'py'],
                  ['px-2*(2*px+py-3)/5', 'py-(2*px+py-3)/5']], color: 'warn', width: 3.2, draw: [0.48, 0.64] },
                { type: 'rightangle', v: ['px-2*(2*px+py-3)/5', 'py-(2*px+py-3)/5'],
                  a: [0, 3], b: ['px', 'py'], size: 0.20, from: 0.52 },
                { type: 'point', p: [0, 3], color: 'dim', label: '$P_1$', labelOffset: [-16, -6] },
                { type: 'point', p: ['px', 'py'], color: 'pink', r: 5, label: '$P_0$', labelOffset: [12, -4] },
                { type: 'point', p: ['px-2*(2*px+py-3)/5', 'py-(2*px+py-3)/5'], color: 'warn', r: 4,
                  label: 'F', labelOffset: [10, 12], from: 0.48 },
                { type: 'text', p: [3.05, 1.35], text: '$\\vec{n}=(2,1)$', color: 'acc2', size: 14, from: 0.18 },
                { type: 'text', p: [1.55, 2.75], text: '$l:2x+y-3=0$', color: 'acc', size: 14, from: 0.18 },
                { type: 'text', p: [2.0, -0.62], dyn: 'abs(2*px+py-3)/sqrt(5)', prefix: 'd = |P₀F| = ',
                  color: 'warn', size: 15, from: 0.70 },
                { type: 'text', p: [2.0, -0.88], text: '$d=\\dfrac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}$',
                  color: 'dim', size: 13.5, from: 0.88 }
              ],
              caption: '斜线段 $P_1P_0$ 的长度随 $P_1$ 变化，但它在法向量方向上的投影长度不变——这正是「距离」的含义。'
            } },
          { label: '例题',
            text: '求点 $P(-1,2)$ 到直线 $3x-4y+5=0$ 的距离，并求两平行线 $l_1: 3x-4y+5=0$ 与 $l_2: 6x-8y-7=0$ 之间的距离。',
            list: [
              '$d=\\dfrac{|3\\times(-1)-4\\times 2+5|}{\\sqrt{3^2+(-4)^2}}=\\dfrac{|-3-8+5|}{5}=\\dfrac{6}{5}$。',
              '两直线平行，先把 $l_2$ 化成与 $l_1$ 同系数的形式：$3x-4y-\\dfrac{7}{2}=0$。',
              '在 $l_1$ 上取一点 $P(-1,\\dfrac{1}{2})$（代入 $3x-4y+5=0$ 检验成立），它到 $l_2$ 的距离即两平行线间的距离：$d=\\dfrac{\\left|3\\times(-1)-4\\times\\frac{1}{2}-\\frac{7}{2}\\right|}{5}=\\dfrac{|-3-2-3.5|}{5}=\\dfrac{17}{10}$。'
            ],
            note: '两平行线 $Ax+By+C_1=0$ 与 $Ax+By+C_2=0$ 之间的距离公式：$d=\\dfrac{|C_1-C_2|}{\\sqrt{A^2+B^2}}$（必须先把 $x,y$ 的系数化为相同）。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-circle-equation', kind: '公式', title: '圆的标准方程与一般方程',
        tags: ['圆的标准方程', '一般方程', '配方法', '圆心', '半径'],
        sections: [
          { label: '标准方程',
            text: '以 $M(a,b)$ 为圆心、$r$ 为半径的圆的标准方程是',
            display: '(x-a)^{2}+(y-b)^{2}=r^{2}\\quad(r>0)',
            note: '当 $a=b=0$ 时得 $x^{2}+y^{2}=r^{2}$，圆心在原点。' },
          { label: '推导 · 由定义到方程', ordered: true,
            list: [
              '设 $P(x,y)$ 是圆上任意一点，由圆的定义，$|PM|=r$。',
              '由两点间距离公式 $|PM|=\\sqrt{(x-a)^{2}+(y-b)^{2}}$。',
              '代入得 $\\sqrt{(x-a)^{2}+(y-b)^{2}}=r$，两边平方得 $(x-a)^{2}+(y-b)^{2}=r^{2}$。',
              '反过来，若点 $P(x,y)$ 满足该方程，则 $|PM|=r$，即 $P$ 在以 $M$ 为圆心、$r$ 为半径的圆上。所以方程与圆一一对应。'
            ] },
          { label: '推导 · 一般方程', ordered: true,
            text: '把标准方程展开并整理，得 $x^{2}+y^{2}-2ax-2by+a^{2}+b^{2}-r^{2}=0$，它形如 $x^{2}+y^{2}+Dx+Ey+F=0$。',
            list: [
              '反过来，对方程 $x^{2}+y^{2}+Dx+Ey+F=0$ 配方：$\\left(x+\\dfrac{D}{2}\\right)^{2}+\\left(y+\\dfrac{E}{2}\\right)^{2}=\\dfrac{D^{2}+E^{2}-4F}{4}$。',
              '当 $D^{2}+E^{2}-4F>0$ 时，它是圆心为 $\\left(-\\dfrac{D}{2},-\\dfrac{E}{2}\\right)$、半径为 $r=\\dfrac{1}{2}\\sqrt{D^{2}+E^{2}-4F}$ 的圆。',
              '当 $D^{2}+E^{2}-4F=0$ 时，方程只有唯一解 $\\left(-\\dfrac{D}{2},-\\dfrac{E}{2}\\right)$，表示一个点（点圆）。',
              '当 $D^{2}+E^{2}-4F<0$ 时，方程无实数解，不表示任何图形。'
            ],
            qa: '判断 $x^{2}+y^{2}+Dx+Ey+F=0$ 是否表示圆，就看 $D^{2}+E^{2}-4F$ 的符号；另外要保证 $x^{2}$ 与 $y^{2}$ 的系数相等且不为 $0$，且不含 $xy$ 项。' },
          { label: '动画 · 到定点的距离等于定长',
            text: '拖动 $a,b,r$ 移动圆并改变大小，点 $P$ 沿圆运动，$|MP|$ 始终等于 $r$。',
            anim: {
              bounds: [-3.4, 3.4, -2.5, 2.5], equal: true, aspect: 0.735, duration: 9, pad: 22,
              params: [
                { key: 'a', label: 'a =', value: 0.4, min: -1.2, max: 1.2, step: 0.05 },
                { key: 'b', label: 'b =', value: -0.3, min: -0.8, max: 0.8, step: 0.05 },
                { key: 'r', label: 'r =', value: 1.8, min: 0.6, max: 1.8, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '定点 $M(a,b)$ 为圆心，动点 $P(x,y)$ 到 $M$ 的距离恒为 $r$' },
                { at: 0.28, text: '由两点间距离公式：$\\sqrt{(x-a)^{2}+(y-b)^{2}}=r$' },
                { at: 0.52, text: '两边平方得标准方程 $(x-a)^{2}+(y-b)^{2}=r^{2}$' },
                { at: 0.74, text: '展开配方得一般方程 $x^{2}+y^{2}+Dx+Ey+F=0$，$D=-2a$，$E=-2b$，$F=a^{2}+b^{2}-r^{2}$' },
                { at: 0.90, text: '圆心 $\\left(-\\dfrac{D}{2},-\\dfrac{E}{2}\\right)$，半径 $r=\\dfrac{1}{2}\\sqrt{D^{2}+E^{2}-4F}$（要求 $D^{2}+E^{2}-4F>0$）' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.2 },
                { type: 'circle', c: ['a', 'b'], r: 'r', color: 'acc', width: 2.6, draw: [0.02, 0.20] },
                { type: 'polygon', pts: [['a', 'b'], ['a+r*cos(TAU*t)', 'b+r*sin(TAU*t)']],
                  color: 'warn', width: 2.4, from: 0.28 },
                { type: 'point', p: ['a', 'b'], color: 'pink', r: 4, label: 'M', labelOffset: [-6, -14],
                  labelAlign: 'center', from: 0.10 },
                { type: 'point', p: ['a+r*cos(TAU*t)', 'b+r*sin(TAU*t)'], color: 'acc2', r: 4.5,
                  labelDyn: true, prefix: 'P', labelOffset: [10, -10], from: 0.28 },
                { type: 'text', p: [-3.2, 2.25], text: '$(x-a)^{2}+(y-b)^{2}=r^{2}$', color: 'acc',
                  size: 15, align: 'left', from: 0.52 },
                { type: 'text', p: [-3.2, -2.25], dyn: 'r', prefix: '|MP| = r = ', color: 'warn',
                  size: 15, align: 'left', from: 0.28 },
                { type: 'text', p: [3.2, 2.25], dyn: 'a*a+b*b-r*r', prefix: 'F = a²+b²−r² = ',
                  color: 'dim', size: 13, align: 'right', from: 0.74 },
                { type: 'text', p: [3.2, -2.25], text: '$D^{2}+E^{2}-4F=4r^{2}>0$', color: 'dim',
                  size: 13, align: 'right', from: 0.90 }
              ],
              caption: '圆是「到定点的距离等于定长」的点的集合，这个定义直接翻译成方程就是标准方程。'
            } },
          { label: '例题',
            text: '求过点 $A(1,-1)$、$B(-1,1)$，且圆心在直线 $x+y-2=0$ 上的圆的标准方程。',
            list: [
              '设圆心 $M(a,b)$。因为 $|MA|=|MB|$，所以 $M$ 在 $AB$ 的垂直平分线上。$AB$ 的中点为 $(0,0)$，$k_{AB}=\\dfrac{1-(-1)}{-1-1}=-1$，故垂直平分线斜率为 $1$，方程为 $y=x$。',
              '由 $\\begin{cases} y=x \\\\ x+y-2=0 \\end{cases}$ 解得 $a=b=1$，即 $M(1,1)$。',
              '$r=|MA|=\\sqrt{(1-1)^{2}+(1-(-1))^{2}}=2$。',
              '所求圆的标准方程为 $(x-1)^{2}+(y-1)^{2}=4$。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-line-circle', kind: '判定', title: '直线与圆的位置关系：比较 $d$ 与 $r$',
        tags: ['直线与圆', '相离', '相切', '相交', '判别式', '垂径'],
        sections: [
          { label: '判定',
            text: '设圆 $C:(x-a)^{2}+(y-b)^{2}=r^{2}$，直线 $l: Ax+By+C_0=0$，圆心 $M(a,b)$ 到 $l$ 的距离为 $d=\\dfrac{|Aa+Bb+C_0|}{\\sqrt{A^2+B^2}}$。',
            list: [
              '$d>r\\iff$ 直线与圆相离（没有公共点）；',
              '$d=r\\iff$ 直线与圆相切（只有一个公共点，$l$ 是切线）；',
              '$d<r\\iff$ 直线与圆相交（有两个公共点，$l$ 是割线，截得的线段叫弦）。'
            ] },
          { label: '证明 · 几何法', ordered: true,
            list: [
              '过圆心 $M$ 作 $MH\\perp l$，垂足为 $H$，则 $|MH|=d$。在直线 $l$ 上任取一点 $P$（$P\\ne H$），则 $\\triangle MHP$ 是直角三角形，$|MP|^{2}=d^{2}+|HP|^{2}>d^{2}$，即 $|MP|>d$。',
              '所以直线 $l$ 上的点到 $M$ 的距离的最小值是 $d$，且当且仅当 $P=H$ 时取到。',
              '若 $d>r$：对 $l$ 上任意点 $P$ 都有 $|MP|\\ge d>r$，即没有点满足 $|MP|=r$，直线与圆相离。',
              '若 $d=r$：只有 $P=H$ 满足 $|MP|=d=r$，恰有一个公共点，直线与圆相切。',
              '若 $d<r$：在直线 $l$ 上取点 $P$ 使 $|HP|=\\sqrt{r^{2}-d^{2}}$，此时 $|MP|^{2}=d^{2}+(r^{2}-d^{2})=r^{2}$，即 $|MP|=r$；这样的点 $P$ 在 $H$ 的两侧各有一个，恰有两个公共点，直线与圆相交。'
            ] },
          { label: '证明 · 代数法（判别式）', ordered: true,
            text: '联立直线与圆的方程，消去一个未知数，得到关于 $x$ 的一元二次方程。',
            list: [
              '把直线方程代入圆的方程，整理得形如 $ax^{2}+bx+c=0$ 的方程（$a\\ne 0$）。',
              '方程组的实数解与方程的实数根一一对应，所以公共点的个数等于实数根的个数。',
              '当 $\\Delta=b^{2}-4ac>0$ 时有两个不等实根，两交点，直线与圆相交；当 $\\Delta=0$ 时有两个相等实根，相切；当 $\\Delta<0$ 时无实根，相离。',
              '几何法与代数法结论一致：$d<r$ 对应 $\\Delta>0$，$d=r$ 对应 $\\Delta=0$，$d>r$ 对应 $\\Delta<0$。'
            ],
            qa: '解题选择：判断位置关系或求切线问题时用几何法（$d$ 与 $r$）更简便；求交点坐标或处理复杂曲线时用代数法（判别式）。' },
          { label: '动画 · 拖动直线比较 d 与 r',
            text: '拖动直线的纵截距 $m$ 与半径 $r$，观察 $d$ 与 $r$ 的大小如何决定公共点的个数。',
            anim: {
              bounds: [-2.9, 2.9, -2.7, 2.7], equal: true, aspect: 0.8, duration: 10, pad: 22,
              params: [
                { key: 'm', label: 'm（直线 y = m）=', value: 1.4, min: -2.4, max: 2.4, step: 0.05 },
                { key: 'r', label: 'r =', value: 1.8, min: 0.8, max: 2.0, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '圆 $C:x^{2}+y^{2}=r^{2}$，直线 $l:y=m$，圆心 $M(0,0)$ 到 $l$ 的距离 $d=|m|$' },
                { at: 0.22, text: '若 $d>r$：$l$ 上的点到 $M$ 的距离都大于 $r$，没有公共点，相离' },
                { at: 0.46, text: '若 $d=r$：只有垂足 $H$ 到 $M$ 的距离等于 $r$，恰有一个公共点，相切' },
                { at: 0.68, text: '若 $d<r$：在 $l$ 上取 $|HP|=\\sqrt{r^{2}-d^{2}}$，$H$ 两侧各得一个公共点，相交' },
                { at: 0.88, text: '代数等价：联立消元后的判别式 $\\Delta>0$、$=0$、$<0$ 分别对应相交、相切、相离' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.2 },
                { type: 'circle', c: [0, 0], r: 'r', color: 'acc', width: 2.6, draw: [0.02, 0.18] },
                { type: 'line', p1: [-1, 'm'], p2: [1, 'm'], color: 'acc2', width: 2.6, draw: [0.06, 0.20] },
                { type: 'polygon', pts: [[0, 0], [0, 'm']], color: 'warn', width: 2.4,
                  dash: '6 4', draw: [0.20, 0.34] },
                { type: 'point', p: [0, 'm'], color: 'warn', r: 4, label: 'H', labelOffset: [12, 6], from: 0.20 },
                { type: 'rightangle', v: [0, 'm'], a: [0, 0], b: [1, 'm'], size: 0.22, from: 0.24 },
                { type: 'point', p: ['sqrt(max(r*r-m*m,0))', 'm'], color: 'pink', r: 4.5, label: '$P_1$',
                  labelOffset: [10, -10], from: 0.66, alpha: 'step(r*r-m*m)' },
                { type: 'point', p: ['-sqrt(max(r*r-m*m,0))', 'm'], color: 'pink', r: 4.5, label: '$P_2$',
                  labelOffset: [-10, -10], from: 0.66, alpha: 'step(r*r-m*m)' },
                { type: 'point', p: [0, 0], color: 'txt', label: 'M', labelOffset: [-12, 10] },
                { type: 'text', p: [-2.75, 2.35], dyn: 'abs(m)', prefix: 'd = |m| = ', color: 'warn',
                  size: 14, align: 'left' },
                { type: 'text', p: [-2.75, 1.95], dyn: 'r', prefix: 'r = ', color: 'acc',
                  size: 14, align: 'left' },
                { type: 'text', p: [-2.75, 1.35], text: '$d>r$：相离（0 个公共点）', color: 'acc2',
                  size: 14, align: 'left', from: 0.22, alpha: 'step(abs(m)-r-0.05)' },
                { type: 'text', p: [-2.75, 1.35], text: '$d=r$：相切（1 个公共点）', color: 'pink',
                  size: 14, align: 'left', from: 0.46, alpha: '1-step(abs(abs(m)-r)-0.05)' },
                { type: 'text', p: [-2.75, 1.35], text: '$d<r$：相交（2 个公共点）', color: 'pink',
                  size: 14, align: 'left', from: 0.68, alpha: 'step(r-abs(m)-0.05)' },
                { type: 'text', p: [0, -2.45], text: '弦长 $|P_1P_2|=2\\sqrt{r^{2}-d^{2}}$', color: 'dim',
                  size: 14, from: 0.68, alpha: 'step(r*r-m*m)' },
                { type: 'text', p: [2.75, -2.35], text: '$\\Delta>0\\iff d<r$', color: 'dim',
                  size: 13, align: 'right', from: 0.88 }
              ],
              caption: '把直线上下拖动：$|m|<r$ 时有两个交点，$|m|=r$ 时相切，$|m|>r$ 时相离。'
            } },
          { label: '例题',
            text: '当实数 $m$ 取何值时，直线 $l: 3x+4y+m=0$ 与圆 $C: x^{2}+y^{2}=4$ 相交、相切、相离？',
            list: [
              '圆心 $M(0,0)$，半径 $r=2$，圆心到直线的距离 $d=\\dfrac{|m|}{\\sqrt{3^{2}+4^{2}}}=\\dfrac{|m|}{5}$。',
              '相交：$d<r$，即 $\\dfrac{|m|}{5}<2$，解得 $-10<m<10$。',
              '相切：$d=r$，即 $\\dfrac{|m|}{5}=2$，解得 $m=\\pm 10$。',
              '相离：$d>r$，即 $\\dfrac{|m|}{5}>2$，解得 $m<-10$ 或 $m>10$。'
            ],
            note: '也可以用判别式：把 $y=\\dfrac{-3x-m}{4}$ 代入 $x^{2}+y^{2}=4$，得 $25x^{2}+6mx+m^{2}-64=0$，$\\Delta=-64(m^{2}-100)$，由 $\\Delta$ 的符号同样得到以上结论。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-two-circles', kind: '判定', title: '圆与圆的位置关系',
        tags: ['两圆位置关系', '圆心距', '公切线', '根轴', '三角不等式'],
        sections: [
          { label: '判定',
            text: '设两圆 $C_1:(x-a_1)^{2}+(y-b_1)^{2}=r_1^{2}$，$C_2:(x-a_2)^{2}+(y-b_2)^{2}=r_2^{2}$，圆心距 $d=|C_1C_2|$，则',
            list: [
              '$d>r_1+r_2\\iff$ 外离（4 条公切线）；',
              '$d=r_1+r_2\\iff$ 外切（3 条公切线）；',
              '$|r_1-r_2|<d<r_1+r_2\\iff$ 相交（2 条公切线）；',
              '$d=|r_1-r_2|\\iff$ 内切（1 条公切线）；',
              '$d<|r_1-r_2|\\iff$ 内含（0 条公切线）。'
            ] },
          { label: '证明 · 必要条件', ordered: true,
            list: [
              '设 $P$ 是两圆的任意一个公共点，则 $|PC_1|=r_1$，$|PC_2|=r_2$。',
              '在 $\\triangle PC_1C_2$ 中（三点共线时也成立），由三角不等式 $|PC_1|-|PC_2|\\le |C_1C_2|\\le |PC_1|+|PC_2|$。',
              '代入得 $|r_1-r_2|\\le d\\le r_1+r_2$，即 $r_1-r_2\\le d\\le r_1+r_2$ 是两圆有公共点的必要条件。'
            ] },
          { label: '证明 · 五种情形', ordered: true,
            list: [
              '若 $d>r_1+r_2$ 或 $d<|r_1-r_2|$：由必要条件的逆否命题，两圆没有公共点，分别对应外离与内含。',
              '若 $d=r_1+r_2$：在线段 $C_1C_2$ 上取点 $P$ 使 $|C_1P|=r_1$，则 $|C_2P|=d-r_1=r_2$，$P$ 是公共点；又由必要条件，公共点 $P$ 必满足 $|PC_1|+|PC_2|=d=|C_1C_2|$，即 $P$ 在线段 $C_1C_2$ 上且位置唯一。所以只有一个公共点，两圆外切。',
              '若 $d=|r_1-r_2|$（不妨设 $r_1>r_2$）：在射线 $C_2C_1$ 的延长线上取点 $P$，使 $|C_1P|=r_1$，则 $|C_2P|=|C_1P|-d=r_1-(r_1-r_2)=r_2$，$P$ 是公共点，同理唯一，两圆内切。',
              '若 $|r_1-r_2|<d<r_1+r_2$：在 $\\triangle C_1PC_2$ 中用余弦定理，取 $\\angle PC_1C_2=\\theta$ 满足 $\\cos\\theta=\\dfrac{d^{2}+r_1^{2}-r_2^{2}}{2dr_1}$。可以验证该值严格介于 $-1$ 与 $1$ 之间，故 $\\theta\\in(0^\\circ,180^\\circ)$ 且有两个取值 $\\pm\\theta$（关于直线 $C_1C_2$ 对称）。',
              '每个 $\\theta$ 对应一个公共点 $P$（由 $|C_1P|=r_1$ 且夹角为 $\\theta$ 唯一确定），且这两个点关于 $C_1C_2$ 对称、互不相同，所以恰有两个公共点，两圆相交。'
            ],
            qa: '记忆口诀：外离、外切、相交、内切、内含，看圆心距 $d$ 落在 $\\{r_1+r_2,\\;|r_1-r_2|\\}$ 这两个「分界值」的哪一段。' },
          { label: '动画 · 圆心距决定位置关系',
            text: '拖动圆心距 $d$ 与半径 $r_2$，观察五种位置关系的切换。两圆相交时，公共弦所在的直线（根轴）同时画出。',
            anim: {
              bounds: [-2.6, 4.4, -2.2, 2.2], equal: true, aspect: 0.63, duration: 11, pad: 22,
              params: [
                { key: 'dd', label: 'd =', value: 2.0, min: 0.2, max: 3.2, step: 0.05 },
                { key: 'r2', label: 'r₂ =', value: 1.0, min: 0.5, max: 1.4, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '两圆半径 $r_1=1.4$，$r_2$，圆心距 $d=|C_1C_2|$（图中 $C_1$ 在原点）' },
                { at: 0.20, text: '若有公共点 $P$，由三角不等式 $|r_1-r_2|\\le d\\le r_1+r_2$' },
                { at: 0.42, text: '$d>r_1+r_2$ 外离（4 条公切线）；$d=r_1+r_2$ 外切（3 条）' },
                { at: 0.62, text: '$|r_1-r_2|<d<r_1+r_2$ 相交（2 条）；$d=|r_1-r_2|$ 内切（1 条）；$d<|r_1-r_2|$ 内含（0 条）' },
                { at: 0.82, text: '代数视角：两圆方程相减消去 $x^{2}+y^{2}$ 得根轴方程，公共点就是根轴与圆的公共点' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.8 },
                { type: 'grid', step: 1, alpha: 0.18 },
                { type: 'circle', c: [0, 0], r: 1.4, color: 'acc', width: 2.6, draw: [0.02, 0.16] },
                { type: 'circle', c: ['dd', 0], r: 'r2', color: 'acc2', width: 2.6, draw: [0.08, 0.22] },
                { type: 'line', p1: ['(dd*dd+1.96-r2*r2)/(2*dd)', -2.2],
                  p2: ['(dd*dd+1.96-r2*r2)/(2*dd)', 2.2], color: 'warn', width: 1.8, dash: '6 4',
                  from: 0.82, alpha: 'step(1.4+r2-dd)' },
                { type: 'polygon', pts: [[0, 0], ['dd', 0]], color: 'pink', width: 2.6, draw: [0.24, 0.40] },
                { type: 'point', p: [0, 0], color: 'acc', r: 3.6, label: '$C_1$', labelOffset: [-6, -15],
                  labelAlign: 'center' },
                { type: 'point', p: ['dd', 0], color: 'acc2', r: 3.6, label: '$C_2$', labelOffset: [8, -15],
                  labelAlign: 'center', from: 0.06 },
                { type: 'dimension', p1: [0, 0], p2: ['dd', 0], offset: -0.42, color: 'pink',
                  text: '$d$', textOffset: 13, from: 0.24 },
                { type: 'text', p: [-2.45, 1.95], dyn: 'dd', prefix: 'd = ', color: 'pink', size: 13.5,
                  align: 'left' },
                { type: 'text', p: [-2.45, 1.62], dyn: '1.4+r2', prefix: 'r₁+r₂ = ', color: 'acc2',
                  size: 13.5, align: 'left' },
                { type: 'text', p: [-2.45, 1.29], dyn: 'abs(1.4-r2)', prefix: '|r₁−r₂| = ', color: 'acc2',
                  size: 13.5, align: 'left' },
                { type: 'text', p: [2.2, -1.85], text: '外离：没有公共点', color: 'dim', size: 14,
                  from: 0.42, alpha: 'step(dd-(1.4+r2)-0.05)' },
                { type: 'text', p: [2.2, -1.85], text: '外切：恰有 1 个公共点', color: 'pink', size: 14,
                  from: 0.42, alpha: '1-step(abs(dd-(1.4+r2))-0.05)' },
                { type: 'text', p: [2.2, -1.85], text: '相交：恰有 2 个公共点', color: 'pink', size: 14,
                  from: 0.62, alpha: 'step((1.4+r2)-dd-0.05)*step(dd-abs(1.4-r2)-0.05)' },
                { type: 'text', p: [2.2, -1.85], text: '内切：恰有 1 个公共点', color: 'pink', size: 14,
                  from: 0.62, alpha: '1-step(abs(dd-abs(1.4-r2))-0.05)' },
                { type: 'text', p: [2.2, -1.85], text: '内含：没有公共点', color: 'dim', size: 14,
                  from: 0.62, alpha: 'step(abs(1.4-r2)-dd-0.05)' },
                { type: 'text', p: [2.2, 1.95], text: '公共弦（根轴）', color: 'warn', size: 13,
                  align: 'right', from: 0.82, alpha: 'step(1.4+r2-dd)' }
              ],
              caption: '关键是把「有没有公共点」转化为圆心距与半径和、半径差的大小比较。'
            } },
          { label: '例题',
            text: '已知圆 $C_1: x^{2}+y^{2}=4$ 与圆 $C_2: (x-3)^{2}+y^{2}=r^{2}\\ (r>0)$，讨论两圆的位置关系。',
            list: [
              '圆心距 $d=|C_1C_2|=3$，$r_1=2$，$r_2=r$。',
              '外切：$3=2+r$，即 $r=1$。',
              '内切：$3=|2-r|$，即 $r=5$（$r=2-3$ 无正解）。',
              '相交：$|2-r|<3<2+r$，解得 $1<r<5$ 且 $r\\ne 2$（$r=2$ 时 $d=3$，仍在相交范围，故只需 $1<r<5$）。',
              '外离：$3>2+r$，即 $0<r<1$；内含：$3<|2-r|$，即 $r>5$。'
            ],
            note: '注意：$r=2$ 时两圆半径相等，$d=3$ 满足 $0<3<4$，属于相交（此时公共弦所在直线为 $x=\\dfrac{3}{2}$）。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-chord-length', kind: '公式', title: '弦长公式与垂径定理',
        tags: ['弦长公式', '垂径定理', '韦达定理', '判别式', '圆'],
        sections: [
          { label: '公式',
            text: '（1）圆的弦长公式：圆半径为 $r$，圆心到弦所在直线的距离为 $d$，则弦长',
            display: '|AB|=2\\sqrt{r^{2}-d^{2}}',
            list: [
              '（2）一般弦长公式：斜率为 $k$ 的直线与曲线交于 $A(x_1,y_1)$，$B(x_2,y_2)$，则',
              '（3）$|AB|=\\sqrt{1+k^{2}}\\,|x_1-x_2|=\\sqrt{1+k^{2}}\\cdot\\dfrac{\\sqrt{\\Delta}}{|a|}$，其中 $a,\\Delta$ 是消元后一元二次方程的二次项系数与判别式。'
            ],
            note: '若直线斜率不存在，则用 $|AB|=\\sqrt{1+\\dfrac{1}{k^{2}}}\\,|y_1-y_2|$ 或直接求两点纵坐标之差。' },
          { label: '证明 · 圆的弦长公式（垂径定理）', ordered: true,
            list: [
              '设弦 $AB$ 所在直线为 $l$，过圆心 $M$ 作 $MH\\perp l$ 于 $H$，则 $H$ 是弦 $AB$ 的中点（垂径定理），且 $|MH|=d$。',
              '因为 $MH\\perp AB$，所以 $\\triangle MHA$ 是直角三角形，由勾股定理 $|MA|^{2}=|MH|^{2}+|AH|^{2}$。',
              '又 $|MA|=r$，$|AH|=\\dfrac{1}{2}|AB|$，代入得 $r^{2}=d^{2}+\\dfrac{1}{4}|AB|^{2}$。',
              '整理得 $|AB|=2\\sqrt{r^{2}-d^{2}}$，且要求 $d\\le r$（否则直线与圆无公共点）。'
            ],
            qa: '垂径定理：垂直于弦的直径平分这条弦。它把弦长、半径、弦心距三者用勾股定理联系起来，是圆中最常用的「直角三角形模型」。' },
          { label: '证明 · 一般弦长公式', ordered: true,
            text: '设直线 $y=kx+m$ 与曲线交于 $A(x_1,y_1)$，$B(x_2,y_2)$，把直线方程代入曲线方程后得到一元二次方程 $ax^{2}+bx+c=0$。',
            list: [
              '由两点间距离公式 $|AB|=\\sqrt{(x_1-x_2)^{2}+(y_1-y_2)^{2}}$。',
              '因为 $A,B$ 都在直线 $y=kx+m$ 上，所以 $y_1-y_2=k(x_1-x_2)$。',
              '代入得 $|AB|=\\sqrt{(x_1-x_2)^{2}+k^{2}(x_1-x_2)^{2}}=\\sqrt{1+k^{2}}\\,|x_1-x_2|$。',
              '由韦达定理 $x_1+x_2=-\\dfrac{b}{a}$，$x_1x_2=\\dfrac{c}{a}$，所以 $(x_1-x_2)^{2}=(x_1+x_2)^{2}-4x_1x_2=\\dfrac{b^{2}-4ac}{a^{2}}=\\dfrac{\\Delta}{a^{2}}$。',
              '开方得 $|AB|=\\sqrt{1+k^{2}}\\cdot\\dfrac{\\sqrt{\\Delta}}{|a|}$，其中 $\\Delta>0$ 保证有两个交点。'
            ] },
          { label: '动画 · 弦心距与弦长',
            text: '拖动圆心到弦的距离 $d$，观察弦长 $|AB|=2\\sqrt{r^{2}-d^{2}}$ 的变化。',
            anim: {
              bounds: [-3.0, 3.0, -2.4, 2.4], equal: true, aspect: 0.8, duration: 9, pad: 22,
              params: [{ key: 'dd', label: 'd =', value: 1.1, min: 0, max: 1.9, step: 0.05 }],
              steps: [
                { at: 0, text: '圆 $O$ 的半径为 $r=2$，弦 $AB$，圆心到弦的距离 $OH=d$' },
                { at: 0.26, text: '垂径定理：$OH\\perp AB$，$H$ 是 $AB$ 的中点，$|AH|=\\dfrac{1}{2}|AB|$' },
                { at: 0.50, text: '在 $\\text{Rt}\\triangle OHA$ 中 $|OA|^{2}=|OH|^{2}+|AH|^{2}$，即 $4=d^{2}+\\dfrac{|AB|^{2}}{4}$' },
                { at: 0.72, text: '所以 $|AB|=2\\sqrt{4-d^{2}}$：$d$ 越大弦越短，$d=r=2$ 时弦退化成一个点' },
                { at: 0.90, text: '一般弦长公式：$|AB|=\\sqrt{1+k^{2}}\\,|x_1-x_2|=\\sqrt{1+k^{2}}\\cdot\\dfrac{\\sqrt{\\Delta}}{|a|}$' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.2 },
                { type: 'circle', c: [0, 0], r: 2, color: 'acc', width: 2.6, draw: [0.02, 0.18] },
                { type: 'line', p1: [-1, 'dd'], p2: [1, 'dd'], color: 'acc2', width: 2.2,
                  dash: '7 4', draw: [0.16, 0.30] },
                { type: 'polygon', pts: [['-sqrt(4-dd*dd)', 'dd'], ['sqrt(4-dd*dd)', 'dd']], color: 'pink',
                  width: 4, draw: [0.30, 0.46] },
                { type: 'polygon', pts: [[0, 0], [0, 'dd']], color: 'warn', width: 2.4,
                  dash: '6 4', draw: [0.34, 0.48] },
                { type: 'rightangle', v: [0, 'dd'], a: [0, 0], b: [1, 'dd'], size: 0.20, from: 0.40 },
                { type: 'point', p: [0, 0], color: 'txt', label: 'O', labelOffset: [-13, 9] },
                { type: 'point', p: [0, 'dd'], color: 'warn', r: 4, label: 'H', labelOffset: [10, 10],
                  from: 0.34 },
                { type: 'point', p: ['-sqrt(4-dd*dd)', 'dd'], color: 'pink', r: 4.5, label: 'A',
                  labelOffset: [-8, -13], labelAlign: 'center', from: 0.44 },
                { type: 'point', p: ['sqrt(4-dd*dd)', 'dd'], color: 'pink', r: 4.5, label: 'B',
                  labelOffset: [8, -13], labelAlign: 'center', from: 0.44 },
                { type: 'dimension', p1: [0, 0], p2: [0, 'dd'], offset: 0.26, color: 'warn',
                  text: '$d$', textOffset: 12, from: 0.48 },
                { type: 'text', p: [-2.85, 2.10], text: '$r=2$，$|OA|=|OB|=r$', color: 'acc', size: 13.5,
                  align: 'left', from: 0.18 },
                { type: 'text', p: [-2.85, -2.10], dyn: '2*sqrt(4-dd*dd)', prefix: '弦长 |AB| = ',
                  color: 'pink', size: 15, align: 'left', from: 0.72 },
                { type: 'text', p: [2.85, -2.10], dyn: '4-dd*dd', prefix: '|AH|² = r²−d² = ',
                  color: 'warn', size: 13, align: 'right', from: 0.50 },
                { type: 'text', p: [2.85, 2.10], text: '$|AB|=\\sqrt{1+k^{2}}\\cdot\\dfrac{\\sqrt{\\Delta}}{|a|}$',
                  color: 'dim', size: 13, align: 'right', from: 0.90 }
              ],
              caption: '圆中的弦长问题几乎都可以归到「半径、弦心距、半弦长」构成的直角三角形里。'
            } },
          { label: '例题',
            text: '直线 $l$ 经过点 $P(2,1)$，被圆 $C: x^{2}+y^{2}=9$ 截得的弦长为 $4\\sqrt{2}$，求直线 $l$ 的方程。',
            list: [
              '设弦心距为 $d$。由弦长公式 $4\\sqrt{2}=2\\sqrt{9-d^{2}}$，得 $8=9-d^{2}$，所以 $d=1$。',
              '当直线 $l$ 的斜率不存在时，$l: x=2$，圆心到它的距离为 $2\\ne 1$，不符合。',
              '设 $l: y-1=k(x-2)$，即 $kx-y-2k+1=0$。由 $d=\\dfrac{|k\\times 0-0-2k+1|}{\\sqrt{k^{2}+1}}=1$，得 $|1-2k|=\\sqrt{k^{2}+1}$。',
              '两边平方：$1-4k+4k^{2}=k^{2}+1$，即 $3k^{2}-4k=0$，解得 $k=0$ 或 $k=\\dfrac{4}{3}$。',
              '所以 $l: y=1$ 或 $l: 4x-3y-5=0$。'
            ],
            note: '已知弦长求直线方程，用「弦心距 $d$」作桥梁最简便：先由弦长求出 $d$，再由点到直线的距离公式列方程解斜率。' }
        ]
      }

      ]
    },

    /* ==================================================================== */
    {
      id: 'x1-3', no: '第三章', title: '圆锥曲线的方程',
      blocks: [

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-ellipse-def', kind: '定义', title: '椭圆的定义与标准方程 $\\dfrac{x^{2}}{a^{2}}+\\dfrac{y^{2}}{b^{2}}=1$',
        tags: ['椭圆', '定义', '标准方程', '焦点', '距离之和'],
        sections: [
          { label: '定义',
            text: '平面内与两个定点 $F_1,F_2$ 的距离之和等于常数（大于 $|F_1F_2|$）的点的轨迹叫做椭圆。这两个定点叫做椭圆的焦点，两焦点间的距离叫做焦距。',
            display: '|PF_1|+|PF_2|=2a\\quad(2a>2c>0)',
            note: '若常数等于 $|F_1F_2|$，轨迹是线段 $F_1F_2$；若常数小于 $|F_1F_2|$，轨迹不存在。' },
          { label: '标准方程的推导', ordered: true,
            text: '以 $F_1F_2$ 所在直线为 $x$ 轴，线段 $F_1F_2$ 的垂直平分线为 $y$ 轴建系，则 $F_1(-c,0)$，$F_2(c,0)$。设 $P(x,y)$。',
            list: [
              '由定义与两点间距离公式得 $\\sqrt{(x+c)^{2}+y^{2}}+\\sqrt{(x-c)^{2}+y^{2}}=2a$。',
              '移项：$\\sqrt{(x+c)^{2}+y^{2}}=2a-\\sqrt{(x-c)^{2}+y^{2}}$，两边平方得 $(x+c)^{2}+y^{2}=4a^{2}-4a\\sqrt{(x-c)^{2}+y^{2}}+(x-c)^{2}+y^{2}$。',
              '化简得 $cx=a^{2}-a\\sqrt{(x-c)^{2}+y^{2}}$，即 $a^{2}-cx=a\\sqrt{(x-c)^{2}+y^{2}}$。',
              '再两边平方：$a^{4}-2a^{2}cx+c^{2}x^{2}=a^{2}(x^{2}-2cx+c^{2}+y^{2})$，整理得 $(a^{2}-c^{2})x^{2}+a^{2}y^{2}=a^{2}(a^{2}-c^{2})$。',
              '因为 $2a>2c>0$，所以 $a^{2}-c^{2}>0$，令 $b^{2}=a^{2}-c^{2}\\ (b>0)$，得 $b^{2}x^{2}+a^{2}y^{2}=a^{2}b^{2}$。',
              '两边同除以 $a^{2}b^{2}$，得 $\\dfrac{x^{2}}{a^{2}}+\\dfrac{y^{2}}{b^{2}}=1\\ (a>b>0)$，这就是焦点在 $x$ 轴上的椭圆的标准方程。'
            ],
            qa: '焦点在 $y$ 轴上的椭圆标准方程为 $\\dfrac{y^{2}}{a^{2}}+\\dfrac{x^{2}}{b^{2}}=1$（仍满足 $a>b>0$）。判断焦点位置看分母大小：分母大的那一项对应的坐标轴就是焦点所在的轴。' },
          { label: '动画 · 到两定点距离之和为定值',
            text: '动点 $P$ 在椭圆上运动，观察 $|PF_1|+|PF_2|$ 恒等于 $2a$；拖动 $c$ 改变焦点的位置。',
            anim: {
              bounds: [-3.9, 3.9, -2.9, 2.9], equal: true, aspect: 0.74, duration: 11, pad: 22,
              params: [
                { key: 'a', label: 'a =', value: 2.6, min: 1.8, max: 2.8, step: 0.05 },
                { key: 'c', label: 'c =', value: 1.2, min: 0, max: 2.4, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '两定点 $F_1(-c,0)$、$F_2(c,0)$，动点 $P$ 满足 $|PF_1|+|PF_2|=2a$（$2a>2c$）' },
                { at: 0.30, text: '由两点间距离公式列方程：$\\sqrt{(x+c)^{2}+y^{2}}+\\sqrt{(x-c)^{2}+y^{2}}=2a$' },
                { at: 0.54, text: '移项后两次平方化简，得 $(a^{2}-c^{2})x^{2}+a^{2}y^{2}=a^{2}(a^{2}-c^{2})$' },
                { at: 0.76, text: '令 $b^{2}=a^{2}-c^{2}$，两边同除以 $a^{2}b^{2}$ 得标准方程 $\\dfrac{x^{2}}{a^{2}}+\\dfrac{y^{2}}{b^{2}}=1$' },
                { at: 0.92, text: '拖动 $c$：$c$ 越大椭圆越扁；$c=0$ 时两焦点重合，轨迹变成圆 $x^{2}+y^{2}=a^{2}$' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.2 },
                { type: 'circle', c: [0, 0], r: 'a', color: 'dim', width: 1.4, dash: '5 4', from: 0.92 },
                { type: 'curve', x: 'a*cos(u)', y: 'sqrt(max(a*a-c*c,0.04))*sin(u)', u0: 0, u1: 'TAU',
                  color: 'acc', width: 2.6, draw: [0.02, 0.30] },
                { type: 'polygon', pts: [['a*cos(TAU*t)', 'sqrt(max(a*a-c*c,0.04))*sin(TAU*t)'], ['-c', 0]],
                  color: 'pink', width: 2.2, from: 0.28 },
                { type: 'polygon', pts: [['a*cos(TAU*t)', 'sqrt(max(a*a-c*c,0.04))*sin(TAU*t)'], ['c', 0]],
                  color: 'warn', width: 2.2, from: 0.28 },
                { type: 'point', p: [-2.6, 0], color: 'dim', r: 3, label: '$A_1$', labelOffset: [-6, -14],
                  labelAlign: 'center', from: 0.76 },
                { type: 'point', p: [2.6, 0], color: 'dim', r: 3, label: '$A_2$', labelOffset: [6, -14],
                  labelAlign: 'center', from: 0.76 },
                { type: 'point', p: ['-c', 0], color: 'pink', r: 4.5, label: '$F_1$', labelOffset: [-8, -14],
                  labelAlign: 'center', from: 0.08 },
                { type: 'point', p: ['c', 0], color: 'warn', r: 4.5, label: '$F_2$', labelOffset: [8, -14],
                  labelAlign: 'center', from: 0.08 },
                { type: 'point', p: ['a*cos(TAU*t)', 'sqrt(max(a*a-c*c,0.04))*sin(TAU*t)'], color: 'acc2',
                  r: 4.5, label: '$P$', labelOffset: [11, -8], from: 0.28 },
                { type: 'text', p: [-3.75, 2.60], text: '$|PF_1|+|PF_2|=2a$', color: 'txt', size: 15,
                  align: 'left', from: 0.30 },
                { type: 'text', p: [3.75, 2.60], dyn: 'sqrt(pow(a*cos(TAU*t)+c,2)+pow(sqrt(max(a*a-c*c,0.04))*sin(TAU*t),2))+sqrt(pow(a*cos(TAU*t)-c,2)+pow(sqrt(max(a*a-c*c,0.04))*sin(TAU*t),2))',
                  prefix: '实验 |PF₁|+|PF₂| = ', color: 'pink', size: 14, align: 'right', from: 0.30 },
                { type: 'text', p: [-3.75, 2.20], text: '$b^{2}=a^{2}-c^{2}$', color: 'dim', size: 14,
                  align: 'left', from: 0.76 },
                { type: 'text', p: [3.75, -2.60], text: '$c=0$ 时退化为圆', color: 'dim', size: 13,
                  align: 'right', from: 0.92 }
              ],
              caption: '椭圆是「到两定点距离之和为常数」的点的轨迹；当两焦点重合（c=0）时它变为圆，所以圆可以看作椭圆的特例。'
            } },
          { label: '例题',
            text: '已知椭圆的两个焦点为 $F_1(-3,0)$，$F_2(3,0)$，椭圆上一点 $P$ 到两焦点的距离之和为 $10$，求椭圆的标准方程。',
            list: [
              '由定义 $2a=10$，所以 $a=5$。',
              '焦距 $2c=|F_1F_2|=6$，所以 $c=3$。',
              '由 $b^{2}=a^{2}-c^{2}=25-9=16$，得 $b=4$。',
              '焦点在 $x$ 轴上，所以标准方程为 $\\dfrac{x^{2}}{25}+\\dfrac{y^{2}}{16}=1$。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-ellipse-props', kind: '性质', title: '椭圆的几何性质与离心率 $e=\\dfrac{c}{a}$',
        tags: ['椭圆性质', '离心率', '顶点', '对称性', '焦半径'],
        sections: [
          { label: '性质',
            text: '对椭圆 $\\dfrac{x^{2}}{a^{2}}+\\dfrac{y^{2}}{b^{2}}=1\\ (a>b>0)$，$c^{2}=a^{2}-b^{2}$：',
            list: [
              '范围：$-a\\le x\\le a$，$-b\\le y\\le b$，椭圆位于直线 $x=\\pm a$、$y=\\pm b$ 围成的矩形内。',
              '对称性：关于 $x$ 轴、$y$ 轴、原点都对称，原点是椭圆的对称中心（中心）。',
              '顶点：$A_1(-a,0)$，$A_2(a,0)$，$B_1(0,-b)$，$B_2(0,b)$；长轴长 $2a$，短轴长 $2b$，$a$ 叫长半轴长，$b$ 叫短半轴长。',
              '离心率 $e=\\dfrac{c}{a}=\\sqrt{1-\\dfrac{b^{2}}{a^{2}}}\\in(0,1)$。',
              '焦半径：$|PF_1|=a+ex_0$，$|PF_2|=a-ex_0$（$P(x_0,y_0)$ 在椭圆上）。'
            ] },
          { label: '证明 · 范围与对称性', ordered: true,
            list: [
              '范围：由 $\\dfrac{x^{2}}{a^{2}}=1-\\dfrac{y^{2}}{b^{2}}\\le 1$ 得 $x^{2}\\le a^{2}$，即 $-a\\le x\\le a$；同理 $-b\\le y\\le b$。',
              '对称性：把方程中的 $y$ 换成 $-y$，方程不变，说明椭圆关于 $x$ 轴对称；把 $x$ 换成 $-x$，方程不变，说明关于 $y$ 轴对称；把 $(x,y)$ 换成 $(-x,-y)$，方程也不变，说明关于原点对称。'
            ] },
          { label: '证明 · 焦半径公式', ordered: true,
            text: '证明：对椭圆上的点 $P(x_0,y_0)$，有 $|PF_1|=a+ex_0$，$|PF_2|=a-ex_0$。',
            list: [
              '设 $P(x_0,y_0)$ 在椭圆上，则 $y_0^{2}=b^{2}\\left(1-\\dfrac{x_0^{2}}{a^{2}}\\right)=\\dfrac{b^{2}}{a^{2}}(a^{2}-x_0^{2})$。',
              '$|PF_1|^{2}=(x_0+c)^{2}+y_0^{2}=x_0^{2}+2cx_0+c^{2}+\\dfrac{b^{2}}{a^{2}}(a^{2}-x_0^{2})$。',
              '把 $b^{2}=a^{2}-c^{2}$ 代入并整理：$|PF_1|^{2}=\\left(1-\\dfrac{b^{2}}{a^{2}}\\right)x_0^{2}+2cx_0+c^{2}+b^{2}=\\dfrac{c^{2}}{a^{2}}x_0^{2}+2cx_0+a^{2}$。',
              '右边恰为 $\\left(\\dfrac{c}{a}x_0+a\\right)^{2}$，又 $\\dfrac{c}{a}x_0+a=a+ex_0>0$，开方得 $|PF_1|=a+ex_0$。',
              '同理 $|PF_2|=a-ex_0$，两式相加得 $|PF_1|+|PF_2|=2a$，与定义一致。'
            ] },
          { label: '动画 · 离心率对椭圆形状的影响',
            text: '固定长半轴 $a=2.6$，拖动离心率 $e$：$e$ 越大 $b$ 越小，椭圆越扁；$e\\to 0$ 时椭圆趋近于圆。',
            anim: {
              bounds: [-3.6, 3.6, -2.6, 2.6], equal: true, aspect: 0.72, duration: 10, pad: 22,
              params: [{ key: 'ec', label: 'e =', value: 0.6, min: 0.05, max: 0.95, step: 0.01 }],
              steps: [
                { at: 0, text: '椭圆 $\\dfrac{x^{2}}{a^{2}}+\\dfrac{y^{2}}{b^{2}}=1$（$a>b>0$），顶点 $A_1(-a,0)$、$A_2(a,0)$、$B_1(0,-b)$、$B_2(0,b)$' },
                { at: 0.26, text: '范围 $-a\\le x\\le a$，$-b\\le y\\le b$；关于两坐标轴和原点都对称' },
                { at: 0.50, text: '$c=\\sqrt{a^{2}-b^{2}}$，离心率 $e=\\dfrac{c}{a}=\\sqrt{1-\\dfrac{b^{2}}{a^{2}}}\\in(0,1)$' },
                { at: 0.74, text: '$e$ 越大 $\\Rightarrow$ $\\dfrac{b}{a}$ 越小 $\\Rightarrow$ 椭圆越扁；$e\\to 0$ 时 $b\\to a$，椭圆趋近于圆' },
                { at: 0.90, text: '焦半径 $|PF_1|=a+ex_0$，$|PF_2|=a-ex_0$，两式相加恒等于 $2a$' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.2 },
                { type: 'circle', c: [0, 0], r: 2.6, color: 'dim', width: 1.4, dash: '5 4', from: 0.74 },
                { type: 'ellipse', c: [0, 0], rx: 2.6, ry: '2.6*sqrt(1-ec*ec)', color: 'acc', width: 2.6 },
                { type: 'polygon', pts: [[-2.6, 0], [2.6, 0]], color: 'acc2', width: 2, draw: [0.06, 0.20] },
                { type: 'polygon', pts: [[0, '-2.6*sqrt(1-ec*ec)'], [0, '2.6*sqrt(1-ec*ec)']], color: 'acc2',
                  width: 2, draw: [0.14, 0.28] },
                { type: 'point', p: [-2.6, 0], color: 'acc2', r: 3.4, label: '$A_1$', labelOffset: [-8, 14],
                  labelAlign: 'center', from: 0.06 },
                { type: 'point', p: [2.6, 0], color: 'acc2', r: 3.4, label: '$A_2$', labelOffset: [8, 14],
                  labelAlign: 'center', from: 0.06 },
                { type: 'point', p: [0, '2.6*sqrt(1-ec*ec)'], color: 'acc2', r: 3.4, label: '$B_2$',
                  labelOffset: [14, -6], from: 0.14 },
                { type: 'point', p: [0, '-2.6*sqrt(1-ec*ec)'], color: 'acc2', r: 3.4, label: '$B_1$',
                  labelOffset: [14, 6], from: 0.14 },
                { type: 'point', p: ['-2.6*ec', 0], color: 'pink', r: 4.5, label: '$F_1$',
                  labelOffset: [-6, -14], labelAlign: 'center', from: 0.50 },
                { type: 'point', p: ['2.6*ec', 0], color: 'pink', r: 4.5, label: '$F_2$',
                  labelOffset: [6, -14], labelAlign: 'center', from: 0.50 },
                { type: 'point', p: [0, 0], color: 'txt', r: 3, label: 'O', labelOffset: [-13, 10] },
                { type: 'text', p: [-3.45, 2.30], dyn: 'ec', prefix: 'e = ', color: 'pink', size: 15,
                  align: 'left', from: 0.50 },
                { type: 'text', p: [-3.45, 1.92], dyn: 'sqrt(1-ec*ec)', prefix: 'b/a = ', color: 'acc',
                  size: 14, align: 'left', from: 0.50 },
                { type: 'text', p: [-3.45, 1.54], dyn: '2.6*ec', prefix: 'c = ', color: 'pink', size: 14,
                  align: 'left', from: 0.50 },
                { type: 'text', p: [3.45, 2.30], text: '长轴 $2a=5.2$，短轴 $2b$', color: 'acc2', size: 13.5,
                  align: 'right', from: 0.26 },
                { type: 'text', p: [3.45, -2.30], text: '$e$ 越大，椭圆越扁', color: 'warn', size: 14,
                  align: 'right', from: 0.74 },
                { type: 'text', p: [3.45, -2.30], text: '$e\\to 0$：椭圆 $\\to$ 圆', color: 'dim', size: 14,
                  align: 'right', from: 0.90 }
              ],
              caption: '离心率 $e$ 刻画椭圆的「扁圆程度」：$e$ 越接近 $1$ 越扁，越接近 $0$ 越接近圆。'
            } },
          { label: '例题',
            text: '已知椭圆 $\\dfrac{x^{2}}{25}+\\dfrac{y^{2}}{9}=1$ 上一点 $P$ 到左焦点 $F_1$ 的距离为 $3$，求 $P$ 到右焦点 $F_2$ 的距离与 $P$ 的横坐标。',
            list: [
              '由方程得 $a^{2}=25$，$b^{2}=9$，所以 $a=5$，$c=\\sqrt{25-9}=4$，离心率 $e=\\dfrac{4}{5}$。',
              '由定义 $|PF_1|+|PF_2|=2a=10$，所以 $|PF_2|=10-3=7$。',
              '由焦半径公式 $|PF_1|=a+ex_0$，得 $3=5+\\dfrac{4}{5}x_0$，解得 $x_0=-\\dfrac{5}{2}$。',
              '检验：$|PF_2|=a-ex_0=5-\\dfrac{4}{5}\\times\\left(-\\dfrac{5}{2}\\right)=5+2=7$，与前面一致。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-hyperbola', kind: '定义', title: '双曲线的定义、标准方程与渐近线',
        tags: ['双曲线', '定义', '渐近线', '等轴双曲线', '距离之差'],
        sections: [
          { label: '定义',
            text: '平面内与两个定点 $F_1,F_2$ 的距离之差的绝对值等于常数（小于 $|F_1F_2|$ 且大于 $0$）的点的轨迹叫做双曲线。',
            display: '\\left||PF_1|-|PF_2|\\right|=2a\\quad(0<2a<2c)',
            note: '若只取 $|PF_1|-|PF_2|=2a$（不加绝对值），轨迹是双曲线靠近 $F_2$ 的那一支（右支）；取相反数则得左支。' },
          { label: '标准方程的推导', ordered: true,
            text: '以 $F_1F_2$ 所在直线为 $x$ 轴，线段 $F_1F_2$ 的垂直平分线为 $y$ 轴建系，$F_1(-c,0)$，$F_2(c,0)$，设 $P(x,y)$。',
            list: [
              '取右支 $|PF_1|-|PF_2|=2a$，由两点间距离公式得 $\\sqrt{(x+c)^{2}+y^{2}}-\\sqrt{(x-c)^{2}+y^{2}}=2a$。',
              '移项并平方：$(x+c)^{2}+y^{2}=4a^{2}+4a\\sqrt{(x-c)^{2}+y^{2}}+(x-c)^{2}+y^{2}$，化简得 $cx-a^{2}=a\\sqrt{(x-c)^{2}+y^{2}}$。',
              '再平方：$c^{2}x^{2}-2a^{2}cx+a^{4}=a^{2}(x^{2}-2cx+c^{2}+y^{2})$，整理得 $(c^{2}-a^{2})x^{2}-a^{2}y^{2}=a^{2}(c^{2}-a^{2})$。',
              '因为 $0<a<c$，所以 $c^{2}-a^{2}>0$，令 $b^{2}=c^{2}-a^{2}\\ (b>0)$，得 $b^{2}x^{2}-a^{2}y^{2}=a^{2}b^{2}$。',
              '两边同除以 $a^{2}b^{2}$，得 $\\dfrac{x^{2}}{a^{2}}-\\dfrac{y^{2}}{b^{2}}=1$；左支同理，故双曲线的标准方程为 $\\dfrac{x^{2}}{a^{2}}-\\dfrac{y^{2}}{b^{2}}=1\\ (a>0,b>0)$，其中 $c^{2}=a^{2}+b^{2}$。'
            ] },
          { label: '证明 · 渐近线的求法', ordered: true,
            text: '证明：双曲线 $\\dfrac{x^{2}}{a^{2}}-\\dfrac{y^{2}}{b^{2}}=1$ 的两条渐近线为 $y=\\pm\\dfrac{b}{a}x$。',
            list: [
              '把标准方程解出 $y$：$\\dfrac{y^{2}}{b^{2}}=\\dfrac{x^{2}}{a^{2}}-1$，即 $y=\\pm\\dfrac{b}{a}\\sqrt{x^{2}-a^{2}}$（要求 $|x|\\ge a$）。',
              '当 $x>0$ 且 $x$ 无限增大时，$\\dfrac{\\sqrt{x^{2}-a^{2}}}{x}=\\sqrt{1-\\dfrac{a^{2}}{x^{2}}}\\to 1$，所以 $\\dfrac{y}{x}=\\pm\\dfrac{b}{a}\\cdot\\dfrac{\\sqrt{x^{2}-a^{2}}}{x}\\to\\pm\\dfrac{b}{a}$。',
              '这说明双曲线在第一象限、第四象限的部分分别无限接近直线 $y=\\dfrac{b}{a}x$ 与 $y=-\\dfrac{b}{a}x$；由对称性，第二、三象限的部分也如此。',
              '所以双曲线有两条渐近线 $y=\\pm\\dfrac{b}{a}x$。'
            ],
            qa: '更精细的刻画：双曲线上点 $P(x,y)$ 到渐近线 $bx-ay=0$ 的距离 $d=\\dfrac{|bx-ay|}{c}$。由 $b^{2}x^{2}-a^{2}y^{2}=a^{2}b^{2}$ 得 $(bx-ay)(bx+ay)=a^{2}b^{2}$，故 $d=\\dfrac{a^{2}b^{2}}{c\\,|bx+ay|}\\to 0$，说明是真正的「无限接近」。' },
          { label: '性质', ordered: false,
            list: [
              '范围：$x\\ge a$ 或 $x\\le -a$；关于 $x$ 轴、$y$ 轴、原点都对称；顶点 $A_1(-a,0)$，$A_2(a,0)$，实轴长 $2a$，虚轴长 $2b$。',
              '离心率 $e=\\dfrac{c}{a}=\\sqrt{1+\\dfrac{b^{2}}{a^{2}}}>1$，$e$ 越大双曲线的开口越开阔。',
              '当 $a=b$ 时叫等轴双曲线，渐近线为 $y=\\pm x$（两条渐近线互相垂直），此时 $e=\\sqrt{2}$。',
              '焦点在 $y$ 轴上的双曲线标准方程为 $\\dfrac{y^{2}}{a^{2}}-\\dfrac{x^{2}}{b^{2}}=1$，渐近线为 $y=\\pm\\dfrac{a}{b}x$。'
            ] },
          { label: '动画 · 两支与渐近线',
            text: '拖动 $b$ 改变渐近线的斜率，观察双曲线的两支怎样被渐近线「夹住」；动点 $P$ 到两焦点距离之差的绝对值恒为 $2a$。',
            anim: {
              bounds: [-3.4, 3.4, -2.7, 2.7], equal: true, aspect: 0.78, duration: 11, pad: 22,
              params: [{ key: 'b', label: 'b =', value: 1.0, min: 0.5, max: 1.6, step: 0.05 }],
              steps: [
                { at: 0, text: '两定点 $F_1(-c,0)$、$F_2(c,0)$，动点 $P$ 满足 $\\left||PF_1|-|PF_2|\\right|=2a$' },
                { at: 0.28, text: '取右支 $|PF_1|-|PF_2|=2a$，两次平方化简得 $(c^{2}-a^{2})x^{2}-a^{2}y^{2}=a^{2}(c^{2}-a^{2})$' },
                { at: 0.52, text: '令 $b^{2}=c^{2}-a^{2}$，得标准方程 $\\dfrac{x^{2}}{a^{2}}-\\dfrac{y^{2}}{b^{2}}=1$（$c^{2}=a^{2}+b^{2}$）' },
                { at: 0.74, text: '由 $y=\\pm\\dfrac{b}{a}\\sqrt{x^{2}-a^{2}}$，$|x|$ 无限增大时 $\\dfrac{y}{x}\\to\\pm\\dfrac{b}{a}$，得渐近线 $y=\\pm\\dfrac{b}{a}x$' },
                { at: 0.90, text: '$a=b$ 时是等轴双曲线，渐近线 $y=\\pm x$，离心率 $e=\\sqrt{2}$' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.2 },
                { type: 'line', p1: [0, 0], p2: [1.2, 'b'], color: 'acc2', width: 1.8, dash: '7 5',
                  draw: [0.62, 0.76] },
                { type: 'line', p1: [0, 0], p2: [1.2, '-b'], color: 'acc2', width: 1.8, dash: '7 5',
                  draw: [0.62, 0.76] },
                { type: 'curve', x: '1.2*cosh(u)', y: 'b*sinh(u)', u0: -1.5, u1: 1.5, color: 'acc',
                  width: 2.6, draw: [0.02, 0.20] },
                { type: 'curve', x: '-1.2*cosh(u)', y: 'b*sinh(u)', u0: -1.5, u1: 1.5, color: 'acc',
                  width: 2.6, draw: [0.10, 0.28] },
                { type: 'polygon', pts: [['1.2*cosh(1.5*sin(TAU*t))', 'b*sinh(1.5*sin(TAU*t))'], ['-sqrt(1.44+b*b)', 0]],
                  color: 'pink', width: 2, from: 0.28 },
                { type: 'polygon', pts: [['1.2*cosh(1.5*sin(TAU*t))', 'b*sinh(1.5*sin(TAU*t))'], ['sqrt(1.44+b*b)', 0]],
                  color: 'warn', width: 2, from: 0.28 },
                { type: 'point', p: ['-sqrt(1.44+b*b)', 0], color: 'pink', r: 4, label: '$F_1$',
                  labelOffset: [-6, -14], labelAlign: 'center', from: 0.08 },
                { type: 'point', p: ['sqrt(1.44+b*b)', 0], color: 'warn', r: 4, label: '$F_2$',
                  labelOffset: [6, -14], labelAlign: 'center', from: 0.08 },
                { type: 'point', p: [-1.2, 0], color: 'acc', r: 3.4, label: '$A_1$', labelOffset: [-8, 14],
                  labelAlign: 'center', from: 0.20 },
                { type: 'point', p: [1.2, 0], color: 'acc', r: 3.4, label: '$A_2$', labelOffset: [8, 14],
                  labelAlign: 'center', from: 0.20 },
                { type: 'point', p: ['1.2*cosh(1.5*sin(TAU*t))', 'b*sinh(1.5*sin(TAU*t))'], color: 'acc2',
                  r: 4.5, label: '$P$', labelOffset: [11, -8], from: 0.28 },
                { type: 'text', p: [-3.25, 2.45], text: '$\\dfrac{x^{2}}{a^{2}}-\\dfrac{y^{2}}{b^{2}}=1$',
                  color: 'acc', size: 15, align: 'left', from: 0.52 },
                { type: 'text', p: [-3.25, 1.95], text: '$a=1.2$，$c^{2}=a^{2}+b^{2}$', color: 'dim',
                  size: 13.5, align: 'left', from: 0.28 },
                { type: 'text', p: [3.25, 2.45], text: '渐近线 $y=\\pm\\dfrac{b}{a}x$', color: 'acc2',
                  size: 14, align: 'right', from: 0.74 },
                { type: 'text', p: [3.25, -2.45], dyn: 'sqrt(pow(1.2*cosh(1.5*sin(TAU*t))+sqrt(1.44+b*b),2)+pow(b*sinh(1.5*sin(TAU*t)),2))-sqrt(pow(1.2*cosh(1.5*sin(TAU*t))-sqrt(1.44+b*b),2)+pow(b*sinh(1.5*sin(TAU*t)),2))',
                  prefix: '|PF₁|−|PF₂| = ', color: 'pink', size: 13, align: 'right', from: 0.28 },
                { type: 'text', p: [3.25, -2.85], text: '恒等于 $2a=2.4$', color: 'dim', size: 13,
                  align: 'right', from: 0.28 }
              ],
              caption: '渐近线是双曲线的「骨架」：知道了 $a,b$ 就画得出矩形（$2a\\times 2b$），它的对角线就是渐近线。'
            } },
          { label: '例题',
            text: '求双曲线 $\\dfrac{x^{2}}{9}-\\dfrac{y^{2}}{16}=1$ 的实轴长、虚轴长、焦点坐标、离心率与渐近线方程。',
            list: [
              '由方程得 $a^{2}=9$，$b^{2}=16$，所以 $a=3$，$b=4$。',
              '实轴长 $2a=6$，虚轴长 $2b=8$。',
              '$c=\\sqrt{a^{2}+b^{2}}=\\sqrt{9+16}=5$，焦点为 $F_1(-5,0)$，$F_2(5,0)$。',
              '离心率 $e=\\dfrac{c}{a}=\\dfrac{5}{3}$。',
              '渐近线方程 $y=\\pm\\dfrac{b}{a}x=\\pm\\dfrac{4}{3}x$。'
            ],
            note: '与椭圆对照记忆：椭圆中 $c^{2}=a^{2}-b^{2}$（$a$ 最大），双曲线中 $c^{2}=a^{2}+b^{2}$（$c$ 最大）。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-parabola', kind: '定义', title: '抛物线的定义与准线 $y^{2}=2px$',
        tags: ['抛物线', '定义', '焦点', '准线', '距离相等'],
        sections: [
          { label: '定义',
            text: '平面内与一个定点 $F$ 和一条定直线 $l$（$F$ 不在 $l$ 上）的距离相等的点的轨迹叫做抛物线。定点 $F$ 叫做抛物线的焦点，定直线 $l$ 叫做抛物线的准线。',
            display: '|PF|=d(P,l)' },
          { label: '标准方程的推导', ordered: true,
            text: '过 $F$ 作 $l$ 的垂线，垂足为 $K$，以直线 $KF$ 为 $x$ 轴、线段 $KF$ 的垂直平分线为 $y$ 轴建系，设 $|KF|=p\\ (p>0)$。',
            list: [
              '此时 $F\\left(\\dfrac{p}{2},0\\right)$，准线 $l: x=-\\dfrac{p}{2}$。设 $P(x,y)$。',
              '由定义 $|PF|=d(P,l)$，即 $\\sqrt{\\left(x-\\dfrac{p}{2}\\right)^{2}+y^{2}}=\\left|x+\\dfrac{p}{2}\\right|$。',
              '两边平方：$x^{2}-px+\\dfrac{p^{2}}{4}+y^{2}=x^{2}+px+\\dfrac{p^{2}}{4}$。',
              '消去相同项得 $y^{2}=2px\\ (p>0)$，这就是焦点在 $x$ 轴正半轴上的抛物线的标准方程。'
            ],
            note: '四种标准方程对照：$y^{2}=2px$（焦点 $\\left(\\frac{p}{2},0\\right)$，准线 $x=-\\frac{p}{2}$）；$y^{2}=-2px$；$x^{2}=2py$（焦点 $\\left(0,\\frac{p}{2}\\right)$，准线 $y=-\\frac{p}{2}$）；$x^{2}=-2py$。$p$ 的几何意义是焦点到准线的距离。' },
          { label: '动画 · 到焦点与准线的距离相等',
            text: '动点 $P$ 在抛物线 $x^{2}=2py$ 上运动，作 $PH\\perp l$ 于 $H$，观察 $|PF|=|PH|$ 恒成立。',
            anim: {
              bounds: [-2.7, 2.7, -1.3, 2.15], equal: true, aspect: 0.655, duration: 10, pad: 22,
              params: [{ key: 'p', label: 'p =', value: 1.6, min: 0.8, max: 2.4, step: 0.05 }],
              steps: [
                { at: 0, text: '定点 $F$ 与定直线 $l$（$F\\notin l$），$|KF|=p$ 是焦点到准线的距离' },
                { at: 0.26, text: '以 $KF$ 所在直线为 $x$ 轴、$KF$ 的垂直平分线为 $y$ 轴建系，则 $F\\left(0,\\dfrac{p}{2}\\right)$，$l:y=-\\dfrac{p}{2}$' },
                { at: 0.50, text: '由定义 $|PF|=d(P,l)$：$\\sqrt{x^{2}+\\left(y-\\dfrac{p}{2}\\right)^{2}}=\\left|y+\\dfrac{p}{2}\\right|$' },
                { at: 0.74, text: '两边平方化简得 $x^{2}=2py$，这就是焦点在 $y$ 轴正半轴上的抛物线的标准方程' },
                { at: 0.90, text: '抛物线上任意一点到焦点的距离都等于它到准线的距离——这就是抛物线的本质' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.2 },
                { type: 'line', p1: [-2.7, '-p/2'], p2: [2.7, '-p/2'], color: 'warn', width: 2.2,
                  dash: '8 5', draw: [0.06, 0.20] },
                { type: 'curve', x: 'u', y: 'u*u/(2*p)', u0: -2.45, u1: 2.45, color: 'acc', width: 2.6,
                  draw: [0.02, 0.24] },
                { type: 'polygon', pts: [['2.05*sin(TAU*t)', '2.05*sin(TAU*t)*2.05*sin(TAU*t)/(2*p)'], [0, 'p/2']],
                  color: 'pink', width: 2.4, from: 0.26 },
                { type: 'polygon', pts: [['2.05*sin(TAU*t)', '2.05*sin(TAU*t)*2.05*sin(TAU*t)/(2*p)'], ['2.05*sin(TAU*t)', '-p/2']],
                  color: 'warn', width: 2.4, from: 0.26 },
                { type: 'rightangle', v: ['2.05*sin(TAU*t)', '-p/2'], a: ['2.05*sin(TAU*t)', 'p/2'],
                  b: [0, '-p/2'], size: 0.18, from: 0.30 },
                { type: 'point', p: [0, 'p/2'], color: 'pink', r: 4.5, label: '$F$', labelOffset: [12, 2],
                  from: 0.12 },
                { type: 'point', p: [0, '-p/2'], color: 'warn', r: 3.4, label: '$K$', labelOffset: [-12, 8],
                  from: 0.12 },
                { type: 'point', p: ['2.05*sin(TAU*t)', '2.05*sin(TAU*t)*2.05*sin(TAU*t)/(2*p)'], color: 'acc2',
                  r: 4.5, label: '$P$', labelOffset: [11, -8], from: 0.26 },
                { type: 'point', p: ['2.05*sin(TAU*t)', '-p/2'], color: 'warn', r: 3.6, label: '$H$',
                  labelOffset: [11, -6], from: 0.26 },
                { type: 'text', p: [-2.6, 1.90], text: '$x^{2}=2py$', color: 'acc', size: 15,
                  align: 'left', from: 0.74 },
                { type: 'text', p: [-2.6, -1.14], text: '准线 $l:y=-\\dfrac{p}{2}$', color: 'warn', size: 14,
                  align: 'left', from: 0.26 },
                { type: 'text', p: [2.6, 1.90], dyn: 'sqrt(2.05*sin(TAU*t)*2.05*sin(TAU*t)+pow(2.05*sin(TAU*t)*2.05*sin(TAU*t)/(2*p)-p/2,2))',
                  prefix: '|PF| = ', color: 'pink', size: 13.5, align: 'right', from: 0.50 },
                { type: 'text', p: [2.6, 1.50], dyn: '2.05*sin(TAU*t)*2.05*sin(TAU*t)/(2*p)+p/2',
                  prefix: '|PH| = ', color: 'warn', size: 13.5, align: 'right', from: 0.50 },
                { type: 'text', p: [2.6, -1.14], text: '两式恒相等', color: 'dim', size: 13,
                  align: 'right', from: 0.90 }
              ],
              caption: '抛物线只有一个焦点、一条准线，它把「到定点与到定直线等距」这一条件完美地几何化了。'
            } },
          { label: '例题',
            text: '（1）已知抛物线的焦点为 $F(2,0)$，求它的标准方程与准线方程。（2）抛物线 $y^{2}=8x$ 上一点 $P$ 到焦点的距离为 $5$，求 $P$ 的横坐标。',
            list: [
              '（1）焦点在 $x$ 轴正半轴，设方程为 $y^{2}=2px$。由 $\\dfrac{p}{2}=2$ 得 $p=4$，所以标准方程为 $y^{2}=8x$，准线方程为 $x=-2$。',
              '（2）由 $y^{2}=8x$ 得 $2p=8$，$p=4$，焦点 $F(2,0)$，准线 $x=-2$。',
              '由定义，$P$ 到焦点的距离等于它到准线的距离，即 $|PF|=x_0+2$（$x_0$ 为 $P$ 的横坐标，且 $x_0\\ge 0$）。',
              '所以 $x_0+2=5$，解得 $x_0=3$。'
            ],
            note: '焦半径公式：对 $y^{2}=2px\\ (p>0)$ 上的点 $P(x_0,y_0)$，$|PF|=x_0+\\dfrac{p}{2}$；对 $x^{2}=2py$ 上的点，$|PF|=y_0+\\dfrac{p}{2}$。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-conic-line', kind: '方法', title: '直线与圆锥曲线的位置关系：联立与判别式',
        tags: ['位置关系', '联立', '判别式', '相交', '相切', '相离'],
        sections: [
          { label: '方法',
            text: '判断直线 $l$ 与圆锥曲线 $C$ 的公共点个数，通法是「联立方程组，消元，看判别式」：把直线方程代入曲线方程，消去 $y$（或 $x$），得到关于 $x$ 的方程。',
            list: [
              '若得到一元二次方程 $ax^{2}+bx+c=0\\ (a\\ne 0)$：$\\Delta>0\\iff$ 两个交点（相交）；$\\Delta=0\\iff$ 一个公共点（相切）；$\\Delta<0\\iff$ 无公共点（相离）。',
              '若二次项系数 $a=0$，方程退化为一元一次方程，此时直线与曲线只有一个公共点，但**不是相切**。',
              '对双曲线：直线与渐近线平行时出现 $a=0$；对抛物线：直线与对称轴平行（或重合）时出现 $a=0$。',
              '对圆：也可以用圆心到直线的距离 $d$ 与半径 $r$ 比较（见第二章）。'
            ] },
          { label: '原理说明', ordered: true,
            list: [
              '直线与圆锥曲线的公共点，就是由直线方程与曲线方程组成的方程组的实数解。',
              '把直线方程代入曲线方程消去 $y$ 后，方程组的解与所得方程的实根一一对应，所以公共点的个数等于实根的个数。',
              '当所得方程是一元二次方程时，由一元二次方程实根个数与判别式的关系即得结论。',
              '当所得方程退化为一元一次方程时，它恰有一个实根，所以直线与曲线只有一个公共点；但此时直线与曲线并不「相切」（例如直线与双曲线的渐近线平行），要单独说明。'
            ],
            qa: '「一个公共点」不等于「相切」：相切要求判别式为 $0$（二次方程有二重根），而 $a=0$ 时是「相交但只有一个交点」。答题时要分类讨论。' },
          { label: '动画 · 直线与椭圆：判别式的三种情形',
            text: '直线 $l:y=kx+2$ 过定点 $(0,2)$，拖动 $k$ 观察它与椭圆 $\\dfrac{x^{2}}{4}+y^{2}=1$ 的公共点个数怎样随 $\\Delta=4k^{2}-3$ 的符号改变。',
            anim: {
              bounds: [-3.2, 3.2, -1.6, 3.6], equal: true, aspect: 0.8, duration: 11, pad: 22,
              params: [{ key: 'k', label: 'k =', value: 1.0, min: -1.3, max: 1.3, step: 0.02 }],
              steps: [
                { at: 0, text: '直线 $l:y=kx+2$ 恒过定点 $(0,2)$，椭圆 $C:\\dfrac{x^{2}}{4}+y^{2}=1$' },
                { at: 0.24, text: '联立消元：把 $y=kx+2$ 代入 $\\dfrac{x^{2}}{4}+y^{2}=1$，得 $\\left(\\dfrac{1}{4}+k^{2}\\right)x^{2}+4kx+3=0$' },
                { at: 0.50, text: '判别式 $\\Delta=(4k)^{2}-4\\left(\\dfrac{1}{4}+k^{2}\\right)\\times 3=4k^{2}-3$' },
                { at: 0.74, text: '$\\Delta>0\\iff|k|>\\dfrac{\\sqrt{3}}{2}$ 相交（两个交点）；$|k|=\\dfrac{\\sqrt{3}}{2}$ 相切；$|k|<\\dfrac{\\sqrt{3}}{2}$ 相离' },
                { at: 0.90, text: '提醒：双曲线、抛物线中二次项系数可能为 $0$，此时只有一个公共点却不相切' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.2 },
                { type: 'ellipse', c: [0, 0], rx: 2, ry: 1, color: 'acc', width: 2.6 },
                { type: 'line', p1: [0, 2], p2: [1, '2+k'], color: 'acc2', width: 2.4, draw: [0.06, 0.20] },
                { type: 'point', p: [0, 2], color: 'dim', r: 3.4, label: '$(0,2)$', labelOffset: [14, 8],
                  from: 0.08 },
                { type: 'point', p: ['(-4*k+sqrt(max(4*k*k-3,0)))/(2*(0.25+k*k))',
                  'k*(-4*k+sqrt(max(4*k*k-3,0)))/(2*(0.25+k*k))+2'], color: 'pink', r: 4.5, label: '$A$',
                  labelOffset: [10, -10], from: 0.60, alpha: 'step(4*k*k-3)' },
                { type: 'point', p: ['(-4*k-sqrt(max(4*k*k-3,0)))/(2*(0.25+k*k))',
                  'k*(-4*k-sqrt(max(4*k*k-3,0)))/(2*(0.25+k*k))+2'], color: 'pink', r: 4.5, label: '$B$',
                  labelOffset: [-10, -10], from: 0.60, alpha: 'step(4*k*k-3)' },
                { type: 'text', p: [-3.05, 3.35], dyn: '4*k*k-3', prefix: 'Δ = 4k²−3 = ', color: 'warn',
                  size: 14, align: 'left', from: 0.50 },
                { type: 'text', p: [-3.05, 2.95], text: '$\\Delta>0$：相交，两个交点', color: 'pink',
                  size: 14, align: 'left', from: 0.74, alpha: 'step(4*k*k-3-0.02)' },
                { type: 'text', p: [-3.05, 2.95], text: '$\\Delta=0$：相切，一个公共点', color: 'pink',
                  size: 14, align: 'left', from: 0.74, alpha: '1-step(abs(4*k*k-3)-0.02)' },
                { type: 'text', p: [-3.05, 2.95], text: '$\\Delta<0$：相离，没有公共点', color: 'dim',
                  size: 14, align: 'left', from: 0.74, alpha: 'step(3-4*k*k-0.02)' },
                { type: 'text', p: [3.05, -1.35], text: '$\\left(\\dfrac{1}{4}+k^{2}\\right)x^{2}+4kx+3=0$',
                  color: 'dim', size: 13.5, align: 'right', from: 0.24 },
                { type: 'text', p: [3.05, -1.6], text: '$|k|=\\dfrac{\\sqrt{3}}{2}$ 时相切', color: 'warn',
                  size: 13, align: 'right', from: 0.74 }
              ],
              caption: '「几何位置关系」$\\to$「方程组解的个数」$\\to$「判别式的符号」，这是解析几何处理位置关系的标准三步。'
            } },
          { label: '例题',
            text: '已知直线 $l: y=kx+2$ 与椭圆 $C: \\dfrac{x^{2}}{4}+y^{2}=1$。当 $k$ 为何值时，$l$ 与 $C$ 相切？相交？相离？',
            list: [
              '把 $y=kx+2$ 代入 $\\dfrac{x^{2}}{4}+y^{2}=1$，得 $\\dfrac{x^{2}}{4}+(kx+2)^{2}=1$。',
              '整理得 $\\left(\\dfrac{1}{4}+k^{2}\\right)x^{2}+4kx+3=0$，二次项系数 $\\dfrac{1}{4}+k^{2}>0$ 恒成立。',
              '判别式 $\\Delta=(4k)^{2}-4\\left(\\dfrac{1}{4}+k^{2}\\right)\\times 3=16k^{2}-3-12k^{2}=4k^{2}-3$。',
              '相切：$\\Delta=0$，即 $k^{2}=\\dfrac{3}{4}$，解得 $k=\\pm\\dfrac{\\sqrt{3}}{2}$。',
              '相交：$\\Delta>0$，即 $|k|>\\dfrac{\\sqrt{3}}{2}$；相离：$\\Delta<0$，即 $|k|<\\dfrac{\\sqrt{3}}{2}$。'
            ],
            note: '变式：直线 $y=kx+2$ 与双曲线 $x^{2}-y^{2}=1$ 的位置关系。代入得 $(1-k^{2})x^{2}-4kx-5=0$，当 $k=\\pm 1$ 时二次项系数为 $0$，方程变为一次方程，直线与渐近线平行，此时只有一个公共点，但不是相切。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'xb1-focal-chord', kind: '性质', title: '抛物线的焦半径与焦点弦',
        tags: ['焦半径', '焦点弦', '通径', '准线', '韦达定理'],
        sections: [
          { label: '焦半径与焦点弦',
            text: '设抛物线 $y^{2}=2px\\ (p>0)$ 的焦点为 $F\\left(\\dfrac{p}{2},0\\right)$，准线为 $x=-\\dfrac{p}{2}$，$A(x_1,y_1)$、$B(x_2,y_2)$ 是抛物线上两点。',
            list: [
              '焦半径：$|AF|=x_1+\\dfrac{p}{2}$。',
              '过焦点 $F$ 的弦 $AB$（焦点弦）满足 $|AB|=x_1+x_2+p$。',
              '若焦点弦 $AB$ 所在直线的斜率为 $k$（或写成 $x=my+\\dfrac{p}{2}$），则 $y_1y_2=-p^{2}$，$x_1x_2=\\dfrac{p^{2}}{4}$。',
              '通径：垂直于对称轴的焦点弦长 $2p$，是所有焦点弦中最短的一条。',
              '以焦点弦 $AB$ 为直径的圆与抛物线的准线相切。'
            ] },
          { label: '证明 · 焦半径与弦长', ordered: true,
            list: [
              '由定义，抛物线上任意一点到焦点的距离等于它到准线的距离，即 $|AF|=d(A,l)$。',
              '因为准线为 $x=-\\dfrac{p}{2}$，点 $A(x_1,y_1)$ 到准线的距离为 $x_1+\\dfrac{p}{2}$（注意抛物线上 $x_1\\ge 0$，故不必加绝对值），所以 $|AF|=x_1+\\dfrac{p}{2}$。',
              '同理 $|BF|=x_2+\\dfrac{p}{2}$。因为 $F$ 在线段 $AB$ 上，所以 $|AB|=|AF|+|BF|=x_1+x_2+p$。'
            ] },
          { label: '证明 · 焦点弦的两个结论', ordered: true,
            text: '证明：$y_1y_2=-p^{2}$，且以焦点弦 $AB$ 为直径的圆与准线相切。',
            list: [
              '设焦点弦 $AB$ 所在直线为 $x=my+\\dfrac{p}{2}$（这个形式包含了过焦点且斜率不存在的情形 $m=0$）。',
              '代入 $y^{2}=2px$ 得 $y^{2}=2p\\left(my+\\dfrac{p}{2}\\right)$，即 $y^{2}-2pmy-p^{2}=0$。',
              '由韦达定理 $y_1y_2=-p^{2}$，$y_1+y_2=2pm$；又 $x_1x_2=\\dfrac{y_1^{2}}{2p}\\cdot\\dfrac{y_2^{2}}{2p}=\\dfrac{(y_1y_2)^{2}}{4p^{2}}=\\dfrac{p^{2}}{4}$。',
              '设 $A,B$ 到准线的距离分别为 $|AA\'|=|AF|$，$|BB\'|=|BF|$（$A\',B\'$ 是 $A,B$ 在准线上的射影）。',
              '设 $M$ 为 $AB$ 的中点，$M\'$ 为 $M$ 在准线上的射影。由梯形中位线定理 $|MM\'|=\\dfrac{|AA\'|+|BB\'|}{2}=\\dfrac{|AF|+|BF|}{2}=\\dfrac{|AB|}{2}$。',
              '因为 $MM\'\\perp$ 准线，且 $|MM\'|$ 恰等于以 $AB$ 为直径的圆的半径，所以该圆与准线相切。'
            ],
            qa: '由 $|AB|=x_1+x_2+p$ 与 $x_1+x_2=m(y_1+y_2)+p=2pm^{2}+p$，还可得 $|AB|=2p(m^{2}+1)\\ge 2p$，当且仅当 $m=0$ 时取最小值 $2p$——这正是通径的长。' },
          { label: '动画 · 焦点弦与相切的圆',
            text: '拖动 $m$ 改变焦点弦的位置，观察 $|AB|=y_1+y_2+p$ 与「以 $AB$ 为直径的圆与准线相切」。',
            anim: {
              bounds: [-3.0, 3.0, -1.4, 3.3], equal: true, aspect: 0.783, duration: 11, pad: 22,
              params: [{ key: 'm', label: 'm =', value: 0.4, min: -0.5, max: 0.5, step: 0.01 }],
              steps: [
                { at: 0, text: '抛物线 $x^{2}=2py$（$p=1.6$）：焦点 $F(0,0.8)$，准线 $y=-0.8$' },
                { at: 0.22, text: '过焦点作弦 $AB$：$y=mx+\\dfrac{p}{2}$，代入得 $x^{2}-2pmx-p^{2}=0$' },
                { at: 0.44, text: '由韦达定理 $x_1x_2=-p^{2}$，$x_1+x_2=2pm$；焦半径 $|AF|=y_1+\\dfrac{p}{2}$' },
                { at: 0.62, text: '焦点弦长 $|AB|=|AF|+|BF|=y_1+y_2+p=2p(m^{2}+1)\\ge 2p$，$m=0$ 时取到通径 $2p$' },
                { at: 0.82, text: '设 $M$ 为 $AB$ 中点，由梯形中位线 $|MM\'|=\\dfrac{|AF|+|BF|}{2}=\\dfrac{|AB|}{2}$，所以以 $AB$ 为直径的圆与准线相切' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.2 },
                { type: 'line', p1: [-3.0, -0.8], p2: [3.0, -0.8], color: 'warn', width: 2, dash: '8 5',
                  draw: [0.04, 0.16] },
                { type: 'circle', c: ['1.6*m', '0.8*(2*m*m+1)'], r: '1.6*(m*m+1)', color: 'acc2',
                  width: 1.8, dash: '5 4', from: 0.78 },
                { type: 'curve', x: 'u', y: 'u*u/3.2', u0: -2.75, u1: 2.75, color: 'acc', width: 2.6,
                  draw: [0.02, 0.22] },
                { type: 'line', p1: [0, 0.8], p2: [1, '0.8+m'], color: 'dim', width: 2, draw: [0.18, 0.30] },
                { type: 'polygon', pts: [['1.6*m+1.6*sqrt(m*m+1)', 'pow(1.6*m+1.6*sqrt(m*m+1),2)/3.2'],
                  ['1.6*m-1.6*sqrt(m*m+1)', 'pow(1.6*m-1.6*sqrt(m*m+1),2)/3.2']], color: 'pink',
                  width: 3.2, draw: [0.30, 0.46] },
                { type: 'polygon', pts: [['1.6*m', '0.8*(2*m*m+1)'], ['1.6*m', -0.8]], color: 'warn',
                  width: 2, dash: '6 4', draw: [0.80, 0.90] },
                { type: 'point', p: [0, 0.8], color: 'pink', r: 4.5, label: '$F$', labelOffset: [11, 2],
                  from: 0.08 },
                { type: 'point', p: ['1.6*m+1.6*sqrt(m*m+1)', 'pow(1.6*m+1.6*sqrt(m*m+1),2)/3.2'],
                  color: 'acc', r: 4.5, label: '$A$', labelOffset: [11, -8], from: 0.30 },
                { type: 'point', p: ['1.6*m-1.6*sqrt(m*m+1)', 'pow(1.6*m-1.6*sqrt(m*m+1),2)/3.2'],
                  color: 'acc', r: 4.5, label: '$B$', labelOffset: [-12, -6], from: 0.30 },
                { type: 'point', p: ['1.6*m', '0.8*(2*m*m+1)'], color: 'acc2', r: 4, label: '$M$',
                  labelOffset: [11, 8], from: 0.78 },
                { type: 'point', p: ['1.6*m', -0.8], color: 'warn', r: 3.4, label: "$M'$",
                  labelOffset: [11, -6], from: 0.78 },
                { type: 'text', p: [-2.9, 3.10], text: '$x^{2}=2py$，$p=1.6$', color: 'acc', size: 14,
                  align: 'left', from: 0.22 },
                { type: 'text', p: [-2.9, -1.22], text: '准线 $y=-0.8$', color: 'warn', size: 13,
                  align: 'left', from: 0.16 },
                { type: 'text', p: [2.9, 3.10], dyn: '3.2*(m*m+1)', prefix: '|AB| = ', color: 'pink',
                  size: 14, align: 'right', from: 0.62 },
                { type: 'text', p: [2.9, 2.72], dyn: 'pow(1.6*m+1.6*sqrt(m*m+1),2)/3.2+0.8',
                  prefix: '|AF| = ', color: 'dim', size: 13, align: 'right', from: 0.44 },
                { type: 'text', p: [2.9, 2.34], text: '通径 $2p=3.2$（$m=0$ 时）', color: 'dim', size: 13,
                  align: 'right', from: 0.62 },
                { type: 'text', p: [2.9, -1.22], text: '圆与准线相切', color: 'acc2', size: 13,
                  align: 'right', from: 0.82 }
              ],
              caption: '焦点弦的所有性质都来自两件事：抛物线的定义（到焦点距离 $=$ 到准线距离）与韦达定理。'
            } },
          { label: '例题',
            text: '过抛物线 $y^{2}=4x$ 的焦点 $F$ 作倾斜角为 $45^\\circ$ 的直线，交抛物线于 $A,B$ 两点，求 $|AB|$ 与 $\\dfrac{1}{|AF|}+\\dfrac{1}{|BF|}$。',
            list: [
              '由 $y^{2}=4x$ 得 $2p=4$，$p=2$，焦点 $F(1,0)$，准线 $x=-1$。',
              '倾斜角 $45^\\circ$ 即斜率 $k=1$，直线方程为 $y=x-1$，代入 $y^{2}=4x$ 得 $(x-1)^{2}=4x$。',
              '整理得 $x^{2}-6x+1=0$，所以 $x_1+x_2=6$，$x_1x_2=1$，$\\Delta=36-4=32>0$。',
              '$|AB|=x_1+x_2+p=6+2=8$。',
              '由焦半径 $|AF|=x_1+1$，$|BF|=x_2+1$，所以 $\\dfrac{1}{|AF|}+\\dfrac{1}{|BF|}=\\dfrac{(x_1+1)+(x_2+1)}{(x_1+1)(x_2+1)}=\\dfrac{x_1+x_2+2}{x_1x_2+x_1+x_2+1}=\\dfrac{8}{1+6+1}=1$。'
            ],
            note: '一般地，对抛物线 $y^{2}=2px$ 的焦点弦 $AB$，恒有 $\\dfrac{1}{|AF|}+\\dfrac{1}{|BF|}=\\dfrac{2}{p}$，本题中 $\\dfrac{2}{p}=\\dfrac{2}{2}=1$，与计算一致。' }
        ]
      }

      ]
    }
    ]
  }]
});
