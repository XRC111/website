/* ==========================================================================
   data-core.js —— 必修 第一册：集合 / 不等式 / 函数 / 三角函数
   ========================================================================== */
window.MATH_DATA_PARTS = window.MATH_DATA_PARTS || [];
window.MATH_DATA_PARTS.push({
  books: [{
    id: 'bx1',
    title: '必修 第一册',
    subtitle: '集合与逻辑 · 一元二次不等式 · 函数 · 指数对数 · 三角函数',
    chapters: [

    /* ==================================================================== */
    {
      id: 'c1-1', no: '第一章', title: '集合与常用逻辑用语',
      blocks: [{
        id: 'set-ops', kind: '性质', title: '集合的基本运算：并集、交集、补集',
        tags: ['集合', '并集', '交集', '补集', '韦恩图', '德摩根'],
        sections: [
          { label: '定义', text: '设 $A,B$ 是集合，$U$ 是全集。',
            list: [
              '并集：$A\\cup B=\\{x\\mid x\\in A \\text{ 或 } x\\in B\\}$。',
              '交集：$A\\cap B=\\{x\\mid x\\in A \\text{ 且 } x\\in B\\}$。',
              '补集：$\\complement_U A=\\{x\\mid x\\in U \\text{ 且 } x\\notin A\\}$。'
            ] },
          { label: '动画 · 韦恩图', text: '拖动或暂停进度条，依次观察并集、交集、补集所覆盖的区域。',
            anim: {
              bounds: [-1.25, 1.25, -0.8, 0.8], equal: true, aspect: 0.6, duration: 9, pad: 10,
              steps: [
                { at: 0, text: '全集 $U$ 中的两个集合 $A$、$B$' },
                { at: 0.30, text: '并集 $A\\cup B$：属于 $A$ 或属于 $B$' },
                { at: 0.56, text: '交集 $A\\cap B$：同时属于 $A$ 和 $B$' },
                { at: 0.80, text: '补集 $\\complement_U A$：属于 $U$ 但不属于 $A$' }
              ],
              items: [
                { type: 'polygon', pts: [[-1.05, -0.62], [1.05, -0.62], [1.05, 0.62], [-1.05, 0.62]],
                  close: true, color: 'dim', width: 1.4 },
                { type: 'polygon', pts: [[-1.05, -0.62], [1.05, -0.62], [1.05, 0.62], [-1.05, 0.62]],
                  close: true, fill: 'acc2', fillAlpha: 0.34, color: 'acc2', width: 0,
                  from: 0.80, fade: 0.03 },
                { type: 'circle', c: [-0.34, 0], r: 0.44, fill: '#000', color: '#000', width: 0, erase: true,
                  from: 0.80, fade: 0.03 },
                { type: 'circle', c: [0.34, 0], r: 0.44, fill: '#000', color: '#000', width: 0, erase: true,
                  from: 0.80, fade: 0.03 },
                { type: 'circle', c: [-0.34, 0], r: 0.44, fill: 'warn', fillAlpha: 0.30, color: 'warn', width: 0,
                  from: 0.30, to: 0.55, fade: 0.03 },
                { type: 'circle', c: [0.34, 0], r: 0.44, fill: 'warn', fillAlpha: 0.30, color: 'warn', width: 0,
                  from: 0.30, to: 0.55, fade: 0.03 },
                { type: 'lens', c1: [-0.34, 0], r1: 0.44, c2: [0.34, 0], r2: 0.44,
                  fill: 'pink', fillAlpha: 0.55, color: 'pink', width: 1.6, stroke: true,
                  from: 0.56, to: 0.79, fade: 0.03 },
                { type: 'circle', c: [-0.34, 0], r: 0.44, color: 'acc', width: 2.2, draw: [0.02, 0.16] },
                { type: 'circle', c: [0.34, 0], r: 0.44, color: 'acc2', width: 2.2, draw: [0.02, 0.16] },
                { type: 'text', p: [-0.80, 0.40], text: 'A', color: 'acc', size: 18, math: true },
                { type: 'text', p: [0.80, 0.40], text: 'B', color: 'acc2', size: 18, math: true },
                { type: 'text', p: [1.06, 0.52], text: 'U', color: 'dim', size: 16, math: true, dx: 10, align: 'left' },
                { type: 'text', p: [0, -0.74], text: '$A\\cup B$ 与 $A\\cap B$ 由「或」「且」决定',
                  color: 'dim', size: 13, from: 0.30, to: 0.79 },
                { type: 'text', p: [0, -0.74], text: '$\\complement_U A=\\{x\\mid x\\in U \\text{ 且 } x\\notin A\\}$',
                  color: 'dim', size: 13, from: 0.80 }
              ],
              caption: '并集「或」、交集「且」、补集「非」——三种运算对应三种逻辑联结词。'
            } },
          { label: '运算律', ordered: false, list: [
              '交换律：$A\\cup B=B\\cup A$，$A\\cap B=B\\cap A$。',
              '结合律：$(A\\cup B)\\cup C=A\\cup(B\\cup C)$。',
              '分配律：$A\\cap(B\\cup C)=(A\\cap B)\\cup(A\\cap C)$。',
              '德摩根律：$\\complement_U(A\\cup B)=(\\complement_U A)\\cap(\\complement_U B)$，$\\complement_U(A\\cap B)=(\\complement_U A)\\cup(\\complement_U B)$。'
            ] },
          { label: '证明 · 德摩根律（第一式）',
            text: '要证两个集合相等，只需证明它们互相包含。',
            list: [
              '任取 $x\\in \\complement_U(A\\cup B)$，则 $x\\in U$ 且 $x\\notin A\\cup B$。',
              '$x\\notin A\\cup B$ 表示「$x\\in A$ 或 $x\\in B$」为假，由逻辑知「$x\\notin A$ 且 $x\\notin B$」为真。',
              '于是 $x\\in \\complement_U A$ 且 $x\\in \\complement_U B$，即 $x\\in(\\complement_U A)\\cap(\\complement_U B)$，得 $\\complement_U(A\\cup B)\\subseteq(\\complement_U A)\\cap(\\complement_U B)$。',
              '反之，任取 $x\\in(\\complement_U A)\\cap(\\complement_U B)$，则 $x\\notin A$ 且 $x\\notin B$，故 $x\\notin A\\cup B$，从而 $x\\in\\complement_U(A\\cup B)$，得反向包含。',
              '两个方向都成立，所以 $\\complement_U(A\\cup B)=(\\complement_U A)\\cap(\\complement_U B)$。'
            ],
            qa: '这种「互相包含」的证法是证明集合相等的通用套路：$X=Y\\iff X\\subseteq Y \\text{ 且 } Y\\subseteq X$。' },
          { label: '例题',
            text: '设 $U=\\{1,2,3,4,5\\}$，$A=\\{1,3,5\\}$，$B=\\{2,3,5\\}$，求 $A\\cup B$、$A\\cap B$、$\\complement_U(A\\cap B)$。',
            list: [
              '$A\\cup B=\\{1,2,3,5\\}$；',
              '$A\\cap B=\\{3,5\\}$；',
              '$\\complement_U(A\\cap B)=\\{1,2,4\\}$。'
            ] }
        ]
      }]
    },

    /* ==================================================================== */
    {
      id: 'c1-2', no: '第二章', title: '一元二次函数、方程和不等式',
      blocks: [{
        id: 'basic-ineq', kind: '定理', title: '基本不等式 $\\sqrt{ab}\\le\\dfrac{a+b}{2}$',
        tags: ['基本不等式', '均值不等式', '最值', '几何证明'],
        sections: [
          { label: '定理', text: '若 $a>0$，$b>0$，则 $\\sqrt{ab}\\le\\dfrac{a+b}{2}$，当且仅当 $a=b$ 时取等号。',
            display: '\\sqrt{ab}\\;\\le\\;\\frac{a+b}{2}\\;\\le\\;\\sqrt{\\frac{a^{2}+b^{2}}{2}}' },
          { label: '代数证明', ordered: true, list: [
              '因为 $a>0$，$b>0$，所以 $\\sqrt{a}$、$\\sqrt{b}$ 都有意义。',
              '由完全平方非负：$(\\sqrt{a}-\\sqrt{b})^{2}\\ge 0$。',
              '展开得 $a-2\\sqrt{ab}+b\\ge 0$，即 $a+b\\ge 2\\sqrt{ab}$。',
              '两边同除以 $2$ 得 $\\dfrac{a+b}{2}\\ge\\sqrt{ab}$，当且仅当 $\\sqrt{a}=\\sqrt{b}$ 即 $a=b$ 时取等号。'
            ],
            qa: '要点：$\\dfrac{a+b}{2}$ 叫算术平均数，$\\sqrt{ab}$ 叫几何平均数，口诀「一正、二定、三相等」。' },
          { label: '动画 · 几何证明（半圆）',
            text: '以 $a+b$ 为直径作半圆，$CD\\perp AB$ 于 $C$。拖动参数 $a$ 观察：半弦 $CD=\\sqrt{ab}$，半径 $OD=\\dfrac{a+b}{2}$，恒有 $CD\\le OD$。',
            anim: {
              bounds: [-0.35, 3.1, -0.45, 1.85], equal: true, aspect: 0.62, duration: 8,
              params: [{ key: 'a', label: 'a', value: 1.6, min: 0.35, max: 2.25, step: 0.05 }],
              steps: [
                { at: 0, text: '作直径 $AB$，使 $AC=a$，$CB=b$（$b=2.6-a$）' },
                { at: 0.30, text: '以 $AB$ 为直径作半圆，圆心 $O$ 是 $AB$ 的中点' },
                { at: 0.55, text: '过 $C$ 作 $CD\\perp AB$，交半圆于 $D$' },
                { at: 0.78, text: '由射影定理 $CD^{2}=AC\\cdot CB=ab$，即 $CD=\\sqrt{ab}$；而 $OD=\\dfrac{a+b}{2}$' }
              ],
              items: [
                { type: 'axes', color: 'line', axisY: 0, axisX: 0, alpha: 0.5, from: 0 },
                { type: 'polygon', pts: [[0, 0], ['a', 0]], color: 'acc', width: 2.6, draw: [0.02, 0.18] },
                { type: 'polygon', pts: [['a', 0], [2.6, 0]], color: 'acc2', width: 2.6, draw: [0.18, 0.30] },
                { type: 'arc', c: [1.3, 0], r: 1.3, a0: 0, a1: 180, color: 'dim', width: 2, draw: [0.30, 0.55] },
                { type: 'point', p: [1.3, 0], color: 'txt', label: 'O', labelOffset: [-6, -14], labelAlign: 'center', from: 0.32 },
                { type: 'point', p: [0, 0], color: 'txt', label: 'A', labelOffset: [-4, -14], labelAlign: 'center' },
                { type: 'point', p: [2.6, 0], color: 'txt', label: 'B', labelOffset: [6, -14], labelAlign: 'center' },
                { type: 'point', p: ['a', 0], color: 'warn', label: 'C', labelOffset: [2, 16], labelAlign: 'center', from: 0.50 },
                { type: 'polygon', pts: [['a', 0], ['a', 'sqrt(a*(2.6-a))']], color: 'pink', width: 2.4, draw: [0.55, 0.70] },
                { type: 'point', p: ['a', 'sqrt(a*(2.6-a))'], color: 'pink', label: 'D', labelOffset: [10, -6], from: 0.55 },
                { type: 'rightangle', v: ['a', 0], a: [0, 0], b: ['a', 1], size: 0.16, from: 0.58 },
                { type: 'polygon', pts: [[1.3, 0], ['a', 'sqrt(a*(2.6-a))']], color: 'warn', width: 2.2, dash: '6 4', draw: [0.70, 0.85] },
                { type: 'dimension', p1: [0, 0], p2: ['a', 0], offset: -0.30, color: 'acc', text: 'a', textOffset: -12, from: 0.18 },
                { type: 'dimension', p1: ['a', 0], p2: [2.6, 0], offset: -0.30, color: 'acc2', text: 'b', textOffset: -12, from: 0.18 },
                { type: 'text', p: ['a', 'sqrt(a*(2.6-a))/2'], text: '$\\sqrt{ab}$', color: 'pink', size: 16, dx: 26, from: 0.62 },
                { type: 'text', p: [1.75, 0.52], text: '$\\dfrac{a+b}{2}$', color: 'warn', size: 16, from: 0.85 },
                { type: 'text', p: [1.3, -0.36], dyn: 'sqrt(a*(2.6-a))', prefix: 'CD = √(ab) = ', color: 'pink', size: 14, from: 0.62 },
                { type: 'text', p: [1.3, 1.72], text: '直角三角形中斜边大于直角边：$CD\\le OD$',
                  color: 'dim', size: 13, from: 0.88 }
              ],
              caption: '当 $a=b=1.3$ 时 $C$ 与 $O$ 重合，$CD=OD$，等号成立。'
            } },
          { label: '例题', text: '已知 $x>0$，求 $y=x+\\dfrac{1}{x}$ 的最小值。',
            list: [
              '因为 $x>0$，$\\dfrac{1}{x}>0$，由基本不等式 $x+\\dfrac{1}{x}\\ge 2\\sqrt{x\\cdot\\dfrac{1}{x}}=2$。',
              '当且仅当 $x=\\dfrac{1}{x}$ 即 $x=1$ 时取等号，所以最小值为 $2$。'
            ],
            note: '常见变形：$a+b\\ge 2\\sqrt{ab}$、$ab\\le\\left(\\dfrac{a+b}{2}\\right)^{2}$、$\\dfrac{b}{a}+\\dfrac{a}{b}\\ge 2\\ (a,b \\text{ 同号})$。' }
        ]
      }]
    },

    /* ==================================================================== */
    {
      id: 'c1-3', no: '第三章', title: '函数的概念与性质',
      blocks: [{
        id: 'odd-even', kind: '性质', title: '函数的奇偶性：图像关于原点 / $y$ 轴对称',
        tags: ['奇函数', '偶函数', '对称性', '定义域'],
        sections: [
          { label: '定义', list: [
              '若对定义域内任意 $x$，都有 $f(-x)=-f(x)$，则 $f(x)$ 为奇函数，图像关于原点中心对称。',
              '若对定义域内任意 $x$，都有 $f(-x)=f(x)$，则 $f(x)$ 为偶函数，图像关于 $y$ 轴对称。'
            ],
            note: '前提：定义域必须关于原点对称，否则既不是奇函数也不是偶函数。' },
          { label: '动画 · 奇偶性的图像特征',
            text: '拖动 $x$ 观察点 $P$ 与其对称点 $P\'$：奇函数关于原点对称，偶函数关于 $y$ 轴对称。',
            anim: {
              bounds: [-3, 3, -2.4, 2.4], equal: false, aspect: 0.66, duration: 9, pad: 30,
              params: [{ key: 'x0', label: 'x', value: 1.6, min: -2.8, max: 2.8, step: 0.05 }],
              steps: [
                { at: 0, text: '奇函数 $f(x)=x^{3}$：$f(-x)=-f(x)$' },
                { at: 0.5, text: '偶函数 $g(x)=x^{2}$：$g(-x)=g(x)$' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y' },
                { type: 'plot', fn: 'x*x*x', color: 'acc', width: 2.4, draw: [0.02, 0.30] },
                { type: 'plot', fn: 'x*x', color: 'acc2', width: 2.4, from: 0.45, draw: [0.50, 0.72] },
                { type: 'point', p: ['x0', 'x0*x0*x0'], color: 'acc', r: 4.5, label: 'P', labelOffset: [9, -9], from: 0, to: 0.5 },
                { type: 'point', p: ['-x0', '-x0*x0*x0'], color: 'acc', r: 4.5, label: "P'", labelOffset: [9, 9], from: 0, to: 0.5 },
                { type: 'polygon', pts: [['x0', 'x0*x0*x0'], ['-x0', '-x0*x0*x0']], color: 'dim', width: 1.3, dash: '5 4', from: 0, to: 0.5 },
                { type: 'polygon', pts: [['x0', 0], ['x0', 'x0*x0*x0']], color: 'dim', width: 1, dash: '3 3', from: 0, to: 0.5 },
                { type: 'polygon', pts: [['-x0', 0], ['-x0', '-x0*x0*x0']], color: 'dim', width: 1, dash: '3 3', from: 0, to: 0.5 },
                { type: 'point', p: ['x0', 'x0*x0'], color: 'acc2', r: 4.5, label: 'P', labelOffset: [9, -9], from: 0.5 },
                { type: 'point', p: ['-x0', 'x0*x0'], color: 'acc2', r: 4.5, label: "P'", labelOffset: [-9, -9], from: 0.5 },
                { type: 'polygon', pts: [['x0', 'x0*x0'], ['-x0', 'x0*x0']], color: 'dim', width: 1.3, dash: '5 4', from: 0.5 },
                { type: 'text', p: [-2.85, 2.10], text: '$f(x)=x^{3}$（奇）', color: 'acc', size: 14, align: 'left', from: 0, to: 0.5 },
                { type: 'text', p: [-2.85, 2.10], text: '$g(x)=x^{2}$（偶）', color: 'acc2', size: 14, align: 'left', from: 0.5 },
                { type: 'text', p: [-2.85, 1.70], text: '$f(x)=x^{3}$（奇）', color: 'acc', size: 13, align: 'left', from: 0.5 },
                { type: 'text', p: [2.9, -2.1], dyn: 'x0*x0*x0', prefix: 'f(x) = ', color: 'acc', size: 13, align: 'right', from: 0, to: 0.5 },
                { type: 'text', p: [2.9, -2.1], dyn: 'x0*x0', prefix: 'g(x) = ', color: 'acc2', size: 13, align: 'right', from: 0.5 }
              ],
              caption: '奇函数的对称点是中心对称（旋转 $180^\\circ$ 重合），偶函数是轴对称（沿 $y$ 轴翻折重合）。'
            } },
          { label: '证明 · 奇偶性的运算',
            text: '设 $f(x)$、$g(x)$ 的定义域都关于原点对称。',
            list: [
              '若 $f$、$g$ 都是奇函数，令 $F(x)=f(x)+g(x)$，则 $F(-x)=f(-x)+g(-x)=-f(x)-g(x)=-F(x)$，故 $F$ 为奇函数。',
              '若 $f$、$g$ 都是偶函数，令 $G(x)=f(x)g(x)$，则 $G(-x)=f(-x)g(-x)=f(x)g(x)=G(x)$，故 $G$ 为偶函数。',
              '若 $f$ 是奇函数且 $0$ 在定义域内，则 $f(0)=-f(0)$，所以 $f(0)=0$。'
            ],
            qa: '口诀：奇 $\\pm$ 奇 $=$ 奇，偶 $\\pm$ 偶 $=$ 偶，奇 $\\times$ 奇 $=$ 偶，奇 $\\times$ 偶 $=$ 奇。' },
          { label: '例题', text: '判断 $f(x)=x^{3}+x$ 与 $g(x)=x^{2}+1$ 的奇偶性。',
            list: [
              '$f(-x)=(-x)^{3}+(-x)=-x^{3}-x=-f(x)$，且定义域 $\\mathbf{R}$ 关于原点对称，所以 $f$ 是奇函数。',
              '$g(-x)=(-x)^{2}+1=x^{2}+1=g(x)$，所以 $g$ 是偶函数。'
            ] }
        ]
      }]
    },

    /* ==================================================================== */
    {
      id: 'c1-5', no: '第五章', title: '三角函数',
      blocks: [
      {
        id: 'cos-diff', kind: '公式', title: '两角差的余弦公式 $\\cos(\\alpha-\\beta)=\\cos\\alpha\\cos\\beta+\\sin\\alpha\\sin\\beta$',
        tags: ['三角恒等变换', '单位圆', '两点间距离', '余弦公式'],
        sections: [
          { label: '公式', display: '\\cos(\\alpha-\\beta)=\\cos\\alpha\\cos\\beta+\\sin\\alpha\\sin\\beta' },
          { label: '证明 · 单位圆 + 两点间距离',
            text: '在单位圆上取 $A(1,0)$，$P_1(\\cos\\alpha,\\sin\\alpha)$，$P_2(\\cos\\beta,\\sin\\beta)$。',
            ordered: true, list: [
              '设 $\\angle AOP_1=\\alpha$，$\\angle AOP_2=\\beta$，则 $\\angle P_2OP_1=\\alpha-\\beta$。',
              '把扇形 $OP_2P_1$ 绕 $O$ 旋转 $-\\beta$，$P_2$ 落到 $A(1,0)$，$P_1$ 落到 $P(\\cos(\\alpha-\\beta),\\sin(\\alpha-\\beta))$。',
              '旋转保持距离不变，所以 $|P_1P_2|=|AP|$。',
              '用两点间距离公式：$|P_1P_2|^{2}=(\\cos\\alpha-\\cos\\beta)^{2}+(\\sin\\alpha-\\sin\\beta)^{2}=2-2(\\cos\\alpha\\cos\\beta+\\sin\\alpha\\sin\\beta)$。',
              '$|AP|^{2}=(\\cos(\\alpha-\\beta)-1)^{2}+\\sin^{2}(\\alpha-\\beta)=2-2\\cos(\\alpha-\\beta)$。',
              '两式相等并约去 $2$，得 $\\cos(\\alpha-\\beta)=\\cos\\alpha\\cos\\beta+\\sin\\alpha\\sin\\beta$。'
            ] },
          { label: '动画 · 弦长相等',
            text: '拖动 $\\alpha$、$\\beta$ 观察：无论怎样旋转，弦 $P_1P_2$ 与弦 $AP$ 始终等长。',
            anim: {
              bounds: [-1.45, 1.45, -1.35, 1.35], equal: true, aspect: 0.78, duration: 9, pad: 22,
              params: [
                { key: 'al', label: 'α =', value: 105, min: 5, max: 175, step: 1 },
                { key: 'be', label: 'β =', value: 40, min: 5, max: 170, step: 1 }
              ],
              steps: [
                { at: 0, text: '单位圆上取 $A(1,0)$、$P_1(\\cos\\alpha,\\sin\\alpha)$、$P_2(\\cos\\beta,\\sin\\beta)$' },
                { at: 0.35, text: '连 $P_1P_2$，它的长只与 $\\alpha-\\beta$ 有关' },
                { at: 0.65, text: '把扇形绕 $O$ 旋转 $-\\beta$：$P_2\\to A$，$P_1\\to P$' },
                { at: 0.85, text: '旋转保长：$|P_1P_2|=|AP|$，展开即得公式' }
              ],
              items: [
                { type: 'axes', color: 'line', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.75 },
                { type: 'circle', c: [0, 0], r: 1, color: 'dim', width: 1.8, draw: [0, 0.15] },
                { type: 'arc', c: [0, 0], r: 0.30, a0: 0, a1: 'al', color: 'acc', width: 1.8, from: 0.05 },
                { type: 'arc', c: [0, 0], r: 0.42, a0: 0, a1: 'be', color: 'acc2', width: 1.8, from: 0.05 },
                { type: 'point', p: [1, 0], color: 'txt', label: 'A', labelOffset: [10, 4], from: 0.05 },
                { type: 'point', p: ['cos(rad(al))', 'sin(rad(al))'], color: 'acc', label: '$P_1$', labelOffset: [11, -6], from: 0.05 },
                { type: 'point', p: ['cos(rad(be))', 'sin(rad(be))'], color: 'acc2', label: '$P_2$', labelOffset: [11, -6], from: 0.05 },
                { type: 'text', p: [0.42, 0.20], text: '$\\alpha$', color: 'acc', size: 14, from: 0.05 },
                { type: 'text', p: [0.20, 0.50], text: '$\\beta$', color: 'acc2', size: 14, from: 0.05 },
                { type: 'polygon', pts: [['cos(rad(al))', 'sin(rad(al))'], ['cos(rad(be))', 'sin(rad(be))']],
                  color: 'pink', width: 2.6, draw: [0.35, 0.55] },
                { type: 'text', p: ['(cos(rad(al))+cos(rad(be)))/2', '(sin(rad(al))+sin(rad(be)))/2'],
                  text: '$|P_1P_2|$', color: 'pink', size: 14, from: 0.38, to: 0.64, dx: 34, dy: -6 },
                { type: 'arc', c: [0, 0], r: 0.62, a0: 'be', a1: 'al', color: 'pink', width: 1.6, dash: '5 4', from: 0.42, to: 0.64 },
                { type: 'point', p: ['cos(rad(al-be))', 'sin(rad(al-be))'], color: 'warn', label: 'P', labelOffset: [11, -6], from: 0.65 },
                { type: 'polygon', pts: [[1, 0], ['cos(rad(al-be))', 'sin(rad(al-be))']], color: 'warn', width: 2.6, draw: [0.65, 0.85] },
                { type: 'arc', c: [0, 0], r: 0.72, a0: 0, a1: 'al-be', color: 'warn', width: 1.6, dash: '5 4', from: 0.65 },
                { type: 'text', p: [0.74, 'sin(rad(al-be))/2'], text: '$\\alpha-\\beta$', color: 'warn', size: 14, from: 0.65 },
                { type: 'text', p: [0, -1.22], dyn: 'cos(rad(al-be))', prefix: '实验 cos(α−β) = ', color: 'warn', size: 15, from: 0.85 }
              ],
              caption: '公式对所有角都成立——旋转保长是全部推导的核心。'
            } },
          { label: '推论', ordered: false, list: [
              '把 $\\beta$ 换成 $-\\beta$：$\\cos(\\alpha+\\beta)=\\cos\\alpha\\cos\\beta-\\sin\\alpha\\sin\\beta$。',
              '由诱导公式 $\\sin\\theta=\\cos\\left(\\dfrac{\\pi}{2}-\\theta\\right)$ 可得 $\\sin(\\alpha\\pm\\beta)=\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta$。',
              '令 $\\beta=\\alpha$ 得二倍角公式 $\\cos 2\\alpha=\\cos^{2}\\alpha-\\sin^{2}\\alpha$。'
            ] },
          { label: '例题', text: '求 $\\cos 15^\\circ$。',
            list: [
              '$\\cos 15^\\circ=\\cos(45^\\circ-30^\\circ)$',
              '$=\\cos 45^\\circ\\cos 30^\\circ+\\sin 45^\\circ\\sin 30^\\circ=\\dfrac{\\sqrt{2}}{2}\\cdot\\dfrac{\\sqrt{3}}{2}+\\dfrac{\\sqrt{2}}{2}\\cdot\\dfrac{1}{2}=\\dfrac{\\sqrt{6}+\\sqrt{2}}{4}$。'
            ] }
        ]
      },
      {
        id: 'sine-rule', kind: '定理', title: '正弦定理 $\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R$',
        tags: ['解三角形', '外接圆', '圆周角', '正弦定理'],
        sections: [
          { label: '定理', text: '在 $\\triangle ABC$ 中，$a,b,c$ 分别是角 $A,B,C$ 的对边，$R$ 是外接圆半径，则',
            display: '\\frac{a}{\\sin A}=\\frac{b}{\\sin B}=\\frac{c}{\\sin C}=2R' },
          { label: '证明 · 外接圆法（证明 $\\dfrac{a}{\\sin A}=2R$）',
            ordered: true, list: [
              '作 $\\triangle ABC$ 的外接圆 $\\odot O$，过 $B$ 作直径 $BB\'$，则 $\\angle BCB\'=90^\\circ$，$BB\'=2R$。',
              '弦 $BC$ 所对的圆周角相等，故 $\\angle B\'=\\angle A$（点 $A$、$B\'$ 在弦 $BC$ 同侧时）。',
              '在 $\\text{Rt}\\triangle BCB\'$ 中，$\\sin B\'=\\dfrac{BC}{BB\'}=\\dfrac{a}{2R}$。',
              '由 $\\angle B\'=\\angle A$ 得 $\\sin A=\\dfrac{a}{2R}$，即 $\\dfrac{a}{\\sin A}=2R$。',
              '同理可证 $\\dfrac{b}{\\sin B}=2R$，$\\dfrac{c}{\\sin C}=2R$，三式合并即得正弦定理。'
            ],
            note: '当 $\\angle A\\ge 90^\\circ$ 时，$A$ 与 $B\'$ 在弦 $BC$ 异侧，此时 $\\angle B\'=180^\\circ-\\angle A$，仍有 $\\sin B\'=\\sin A$，结论不变。' },
          { label: '动画 · 直径构造', anim: {
              bounds: [-1.45, 1.45, -1.35, 1.35], equal: true, aspect: 0.78, duration: 10, pad: 22,
              steps: [
                { at: 0, text: '作 $\\triangle ABC$ 及其外接圆 $\\odot O$' },
                { at: 0.30, text: '过 $B$ 作直径 $BB\'$，则 $\\angle BCB\'=90^\\circ$，$BB\'=2R$' },
                { at: 0.55, text: '弦 $BC$ 所对圆周角相等：$\\angle B\'=\\angle A$' },
                { at: 0.78, text: '在 $\\text{Rt}\\triangle BCB\'$ 中 $\\sin A=\\dfrac{a}{2R}$' }
              ],
              items: [
                { type: 'circle', c: [0, 0], r: 1, color: 'dim', width: 1.8, draw: [0, 0.12] },
                { type: 'point', p: [0, 0], color: 'dim', label: 'O', labelOffset: [-14, -10], from: 0.12 },
                { type: 'polygon', pts: [['cos(rad(100))', 'sin(rad(100))'], ['cos(rad(200))', 'sin(rad(200))'], ['cos(rad(340))', 'sin(rad(340))']],
                  close: true, color: 'acc', width: 2.4, draw: [0.12, 0.30] },
                { type: 'point', p: ['cos(rad(100))', 'sin(rad(100))'], color: 'acc', label: 'A', labelOffset: [-6, -14], labelAlign: 'center', from: 0.12 },
                { type: 'point', p: ['cos(rad(200))', 'sin(rad(200))'], color: 'acc', label: 'B', labelOffset: [-14, 8], from: 0.12 },
                { type: 'point', p: ['cos(rad(340))', 'sin(rad(340))'], color: 'acc', label: 'C', labelOffset: [12, 6], from: 0.12 },
                { type: 'polygon', pts: [['cos(rad(200))', 'sin(rad(200))'], ['cos(rad(20))', 'sin(rad(20))']],
                  color: 'warn', width: 2, dash: '6 4', draw: [0.30, 0.48] },
                { type: 'point', p: ['cos(rad(20))', 'sin(rad(20))'], color: 'warn', label: "B'", labelOffset: [12, 4], from: 0.30 },
                { type: 'polygon', pts: [['cos(rad(340))', 'sin(rad(340))'], ['cos(rad(20))', 'sin(rad(20))']],
                  color: 'pink', width: 2.2, draw: [0.48, 0.62] },
                { type: 'polygon', pts: [['cos(rad(200))', 'sin(rad(200))'], ['cos(rad(340))', 'sin(rad(340))']],
                  color: 'pink', width: 2.6, draw: [0.30, 0.48] },
                { type: 'rightangle', v: ['cos(rad(340))', 'sin(rad(340))'], a: ['cos(rad(200))', 'sin(rad(200))'],
                  b: ['cos(rad(20))', 'sin(rad(20))'], size: 0.14, from: 0.50 },
                { type: 'angle', v: ['cos(rad(100))', 'sin(rad(100))'], a: ['cos(rad(200))', 'sin(rad(200))'],
                  b: ['cos(rad(340))', 'sin(rad(340))'], r: 0.34, color: 'acc', label: 'A', size: 13, from: 0.55 },
                { type: 'angle', v: ['cos(rad(20))', 'sin(rad(20))'], a: ['cos(rad(200))', 'sin(rad(200))'],
                  b: ['cos(rad(340))', 'sin(rad(340))'], r: 0.34, color: 'warn', label: "B'", size: 13, from: 0.55 },
                { type: 'text', p: [0, -1.22], text: '$BB\'=2R$，$BC=a$，$\\angle B\'=\\angle A$',
                  color: 'dim', size: 14, from: 0.55 },
                { type: 'text', p: [0, 1.22], text: '$\\dfrac{a}{\\sin A}=2R$', color: 'pink', size: 17, from: 0.80 }
              ],
              caption: '圆心角 $\\angle BOB\'=2\\angle BCB\'=180^\\circ$，所以 $BB\'$ 是直径。'
            } },
          { label: '常见变形', ordered: false, list: [
              '$a=2R\\sin A$，$b=2R\\sin B$，$c=2R\\sin C$；',
              '$a:b:c=\\sin A:\\sin B:\\sin C$；',
              '$S_{\\triangle ABC}=\\dfrac{1}{2}ab\\sin C=\\dfrac{abc}{4R}$。'
            ] },
          { label: '例题', text: '在 $\\triangle ABC$ 中，已知 $A=30^\\circ$，$B=45^\\circ$，$a=2$，求 $b$。',
            list: [
              '由正弦定理 $\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}$，',
              '得 $b=\\dfrac{a\\sin B}{\\sin A}=\\dfrac{2\\times\\frac{\\sqrt{2}}{2}}{\\frac{1}{2}}=2\\sqrt{2}$。'
            ] }
        ]
      }]
    }
    ]
  }]
});
