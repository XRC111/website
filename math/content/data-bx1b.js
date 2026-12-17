/* ==========================================================================
   data-bx1b.js —— 必修 第一册（下）
   第四章 指数函数与对数函数：对数的运算性质与换底公式 · 指数函数 · 对数函数
                            指数式与对数式的互化 · 函数零点与零点存在定理 · 二分法
   第五章 三角函数（续）：诱导公式 · 正弦函数的图象与性质 · y=Asin(ωx+φ) 的图象变换
                        正切函数的图象与性质 · 二倍角公式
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
      id: 'c1-4', no: '第四章', title: '指数函数与对数函数',
      blocks: [

      /* ---------------------------------------------------------------- */
      {
        id: 'log-ops', kind: '性质', title: '对数的运算性质与换底公式',
        tags: ['对数', '运算性质', '换底公式', '对数恒等式'],
        sections: [
          { label: '定义', text: '如果 $a^{b}=N$（$a>0$ 且 $a\\ne 1$，$N>0$），那么 $b$ 叫做以 $a$ 为底 $N$ 的对数，记作 $b=\\log_{a}N$。',
            list: [
              '底数 $a>0$ 且 $a\\ne 1$，真数 $N>0$——零和负数没有对数。',
              '$\\log_{a}1=0$，$\\log_{a}a=1$（因为 $a^{0}=1$，$a^{1}=a$）。',
              '常用对数 $\\lg N=\\log_{10}N$，自然对数 $\\ln N=\\log_{\\mathrm{e}}N$。'
            ] },
          { label: '运算性质', list: [
              '$\\log_{a}(MN)=\\log_{a}M+\\log_{a}N$（积的对数 $=$ 对数的和）；',
              '$\\log_{a}\\dfrac{M}{N}=\\log_{a}M-\\log_{a}N$（商的对数 $=$ 对数的差）；',
              '$\\log_{a}M^{n}=n\\log_{a}M$（$n\\in\\mathbf{R}$）；',
              '换底公式：$\\log_{a}b=\\dfrac{\\log_{c}b}{\\log_{c}a}$（$c>0$，$c\\ne 1$）。'
            ],
            note: '真数必须为正：$M>0$，$N>0$。特别注意 $\\log_{a}(M+N)\\ne\\log_{a}M+\\log_{a}N$——「和的对数」没有公式。' },
          { label: '证明 · 积、商、幂',
            text: '设 $\\log_{a}M=m$，$\\log_{a}N=n$，由对数定义得 $a^{m}=M$，$a^{n}=N$（其中 $M>0$，$N>0$，$a>0$，$a\\ne 1$）。',
            ordered: true, list: [
              '因为 $MN=a^{m}\\cdot a^{n}=a^{m+n}$（同底数幂相乘，底数不变、指数相加），再由对数定义得 $\\log_{a}(MN)=m+n=\\log_{a}M+\\log_{a}N$。',
              '因为 $\\dfrac{M}{N}=\\dfrac{a^{m}}{a^{n}}=a^{m-n}$（同底数幂相除，指数相减），所以 $\\log_{a}\\dfrac{M}{N}=m-n=\\log_{a}M-\\log_{a}N$。',
              '因为 $M^{n}=(a^{m})^{n}=a^{mn}$（幂的乘方，指数相乘），所以 $\\log_{a}M^{n}=mn=n\\log_{a}M$。'
            ],
            qa: '三条性质的本质：对数把「乘、除、乘方」降级为「加、减、乘」，这正是它在计算中威力巨大的原因。' },
          { label: '证明 · 换底公式', ordered: true, list: [
              '设 $\\log_{a}b=x$，由对数定义得 $a^{x}=b$。',
              '两边同时取以 $c$ 为底的对数：$\\log_{c}a^{x}=\\log_{c}b$。',
              '由幂的对数性质得 $x\\log_{c}a=\\log_{c}b$。',
              '因为 $a\\ne 1$，所以 $\\log_{c}a\\ne 0$，两边同除以 $\\log_{c}a$ 得 $x=\\dfrac{\\log_{c}b}{\\log_{c}a}$，即 $\\log_{a}b=\\dfrac{\\log_{c}b}{\\log_{c}a}$。'
            ],
            note: '取 $c=b$ 得 $\\log_{a}b\\cdot\\log_{b}a=1$；取 $c=10$ 得 $\\log_{a}b=\\dfrac{\\lg b}{\\lg a}$——这就是用计算器求任意底数对数的依据。' },
          { label: '常用推论', ordered: false, list: [
              '$\\log_{a}b\\cdot\\log_{b}a=1$，即 $\\log_{a}b=\\dfrac{1}{\\log_{b}a}$；',
              '$\\log_{a^{n}}b^{m}=\\dfrac{m}{n}\\log_{a}b$（$n\\ne 0$）；',
              '连锁约分：$\\log_{2}3\\cdot\\log_{3}4\\cdot\\log_{4}5=\\log_{2}5$；',
              '对数恒等式：$a^{\\log_{a}N}=N$（$N>0$）。'
            ] },
          { label: '例题', text: '计算下列各式。',
            list: [
              '（1）$\\log_{2}48-\\log_{2}3=\\log_{2}\\dfrac{48}{3}=\\log_{2}16=\\log_{2}2^{4}=4$。',
              '（2）$\\log_{4}9\\cdot\\log_{3}8=\\dfrac{\\lg 9}{\\lg 4}\\cdot\\dfrac{\\lg 8}{\\lg 3}=\\dfrac{2\\lg 3}{2\\lg 2}\\cdot\\dfrac{3\\lg 2}{\\lg 3}=3$。',
              '（3）已知 $\\lg 2=a$，用 $a$ 表示 $\\lg 5$：$\\lg 5=\\lg\\dfrac{10}{2}=\\lg 10-\\lg 2=1-a$。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'exp-func', kind: '性质', title: '指数函数 $y=a^{x}$ 的图象与性质',
        tags: ['指数函数', '单调性', '定点', '渐近线', '对称'],
        sections: [
          { label: '定义', text: '形如 $y=a^{x}$（$a>0$ 且 $a\\ne 1$）的函数叫做指数函数，它的定义域是 $\\mathbf{R}$。',
            note: '为什么规定 $a>0$ 且 $a\\ne 1$？若 $a<0$，则 $a^{x}$ 在 $x=\\dfrac{1}{2}$ 处无意义；若 $a=0$，则 $0^{0}$、$0^{-1}$ 无意义；若 $a=1$，则 $y=1$ 是常函数，没有研究价值。' },
          { label: '图象与性质', ordered: false, list: [
              '定义域 $\\mathbf{R}$，值域 $(0,+\\infty)$，图象永远在 $x$ 轴上方；',
              '图象恒过定点 $(0,1)$，即 $x=0$ 时 $y=1$；',
              '当 $a>1$ 时，$y=a^{x}$ 在 $\\mathbf{R}$ 上单调递增；当 $0<a<1$ 时单调递减；',
              '$x$ 轴（$y=0$）是图象的渐近线，图象无限接近但永不相交；',
              '$y=a^{x}$ 与 $y=\\left(\\dfrac{1}{a}\\right)^{x}$ 的图象关于 $y$ 轴对称。'
            ] },
          { label: '动画 · 底数对图象的影响',
            text: '拖动参数 $a$ 与 $x_{0}$：$a>1$ 时曲线上升，$0<\\dfrac{1}{a}<1$ 时曲线下降，两条曲线关于 $y$ 轴对称。',
            anim: {
              bounds: [-2.6, 2.6, -0.9, 5.4], equal: false, aspect: 0.78, duration: 10, pad: 28,
              params: [
                { key: 'a', label: 'a =', value: 2, min: 1.2, max: 2.6, step: 0.05 },
                { key: 'x0', label: 'x₀ =', value: 1.2, min: -2.4, max: 2.4, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '底数 $a>1$：$y=a^{x}$ 在 $\\mathbf{R}$ 上单调递增，图象过定点 $(0,1)$' },
                { at: 0.30, text: '把底数换成 $\\dfrac{1}{a}$（此时 $0<\\dfrac{1}{a}<1$）：图象单调递减，仍然过定点 $(0,1)$' },
                { at: 0.55, text: '两条曲线关于 $y$ 轴对称：$\\left(x_{0},a^{x_{0}}\\right)$ 与 $\\left(-x_{0},a^{x_{0}}\\right)$ 互为对称点' },
                { at: 0.80, text: '共同性质：定义域 $\\mathbf{R}$，值域 $(0,+\\infty)$，$x$ 轴是渐近线' }
              ],
              items: [
                { type: 'grid', step: 1, color: 'line', alpha: 0.28 },
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y' },
                { type: 'plot', fn: 'pow(a,x)', color: 'acc', width: 2.6, draw: [0.02, 0.28] },
                { type: 'plot', fn: 'pow(1/a,x)', color: 'acc2', width: 2.6, from: 0.30, draw: [0.32, 0.52] },
                { type: 'point', p: [0, 1], color: 'warn', r: 4.5, label: '$(0,1)$', labelOffset: [10, 12], from: 0.04 },
                { type: 'text', p: [-2.45, 4.95], text: '$y=a^{x}\\ (a>1)$', color: 'acc', size: 14, align: 'left', from: 0.04 },
                { type: 'text', p: [-2.45, 4.40], text: '$y=\\left(\\dfrac{1}{a}\\right)^{x}\\ (0<\\dfrac{1}{a}<1)$', color: 'acc2', size: 14, align: 'left', from: 0.30 },
                { type: 'polygon', pts: [['x0', 'pow(a,x0)'], ['-x0', 'pow(a,x0)']], close: false,
                  color: 'warn', width: 1.4, dash: '6 4', from: 0.55 },
                { type: 'polygon', pts: [['x0', 0], ['x0', 'pow(a,x0)']], close: false, color: 'dim', width: 1.1, dash: '3 3', from: 0.55 },
                { type: 'polygon', pts: [['-x0', 0], ['-x0', 'pow(a,x0)']], close: false, color: 'dim', width: 1.1, dash: '3 3', from: 0.55 },
                { type: 'point', p: ['x0', 'pow(a,x0)'], color: 'acc', r: 4.5, label: 'P', labelOffset: [9, -11], from: 0.55 },
                { type: 'point', p: ['-x0', 'pow(a,x0)'], color: 'acc2', r: 4.5, label: "P'", labelOffset: [-9, -11], labelAlign: 'right', from: 0.55 },
                { type: 'text', p: [0, -0.62], dyn: 'pow(a,x0)', prefix: 'P 的纵坐标 $a^{x_{0}}=$', digits: 3, color: 'warn', size: 13, from: 0.55 },
                { type: 'text', p: [0, -0.85], text: '值域 $(0,+\\infty)$：图象永远在 $x$ 轴上方', color: 'dim', size: 13, from: 0.80 }
              ],
              caption: '底数 $a$ 越大，$x>0$ 时曲线上升越快；$0<a<1$ 的图象与 $a>1$ 的图象关于 $y$ 轴对称。'
            } },
          { label: '证明 · 单调性', text: '设 $x_{1}<x_{2}$，则 $x_{2}-x_{1}>0$。作差比较：',
            ordered: true, list: [
              '$a^{x_{1}}-a^{x_{2}}=a^{x_{1}}\\left(1-a^{x_{2}-x_{1}}\\right)$。',
              '因为 $a>0$，所以 $a^{x_{1}}>0$。',
              '当 $a>1$ 时，由指数 $x_{2}-x_{1}>0$ 得 $a^{x_{2}-x_{1}}>a^{0}=1$，于是 $1-a^{x_{2}-x_{1}}<0$，从而 $a^{x_{1}}-a^{x_{2}}<0$，即 $a^{x_{1}}<a^{x_{2}}$，函数在 $\\mathbf{R}$ 上单调递增。',
              '当 $0<a<1$ 时，$a^{x_{2}-x_{1}}<a^{0}=1$，于是 $1-a^{x_{2}-x_{1}}>0$，从而 $a^{x_{1}}>a^{x_{2}}$，函数在 $\\mathbf{R}$ 上单调递减。'
            ],
            qa: '比较两个幂的大小：同底不同指用单调性；同指不同底用幂函数的单调性；底、指都不同则借助中间量 $1$（如 $1.7^{0.3}>1>0.9^{3.1}$）。' },
          { label: '例题', text: '比较大小并求值域。',
            list: [
              '（1）比较 $1.7^{2.5}$ 与 $1.7^{3}$：$y=1.7^{x}$ 在 $\\mathbf{R}$ 上单调递增，且 $2.5<3$，所以 $1.7^{2.5}<1.7^{3}$。',
              '（2）比较 $0.8^{-0.1}$ 与 $0.8^{-0.2}$：$y=0.8^{x}$ 单调递减，且 $-0.1>-0.2$，所以 $0.8^{-0.1}<0.8^{-0.2}$。',
              '（3）求 $y=2^{x}$（$x\\in[-1,3]$）的值域：函数递增，$2^{-1}=\\dfrac{1}{2}$，$2^{3}=8$，所以值域为 $\\left[\\dfrac{1}{2},8\\right]$。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'log-func', kind: '性质', title: '对数函数 $y=\\log_{a}x$ 的图象与性质',
        tags: ['对数函数', '反函数', '对称', '单调性', '定点'],
        sections: [
          { label: '定义', text: '形如 $y=\\log_{a}x$（$a>0$ 且 $a\\ne 1$）的函数叫做对数函数，定义域是 $(0,+\\infty)$。',
            display: 'y=\\log_{a}x\\quad(a>0,\\ a\\ne 1)' },
          { label: '图象与性质', ordered: false, list: [
              '定义域 $(0,+\\infty)$，值域 $\\mathbf{R}$——图象只出现在 $y$ 轴右侧；',
              '图象恒过定点 $(1,0)$，即 $x=1$ 时 $y=0$；',
              '当 $a>1$ 时在 $(0,+\\infty)$ 上单调递增；当 $0<a<1$ 时单调递减；',
              '$y$ 轴（$x=0$）是图象的渐近线；',
              '$y=\\log_{a}x$ 与 $y=a^{x}$ 的图象关于直线 $y=x$ 对称，它们互为反函数。'
            ] },
          { label: '证明 · 图象关于直线 y = x 对称',
            text: '设点 $P(m,n)$ 在 $y=a^{x}$ 的图象上。',
            ordered: true, list: [
              '由 $P(m,n)$ 在 $y=a^{x}$ 上得 $n=a^{m}$。',
              '把 $n=a^{m}$ 改写成对数式得 $m=\\log_{a}n$，这说明点 $P\'(n,m)$ 在 $y=\\log_{a}x$ 的图象上。',
              '点 $P(m,n)$ 与 $P\'(n,m)$ 的中点是 $\\left(\\dfrac{m+n}{2},\\dfrac{m+n}{2}\\right)$，它满足 $y=x$；直线 $PP\'$ 的斜率为 $\\dfrac{m-n}{n-m}=-1$，与 $y=x$ 垂直。',
              '所以 $P$ 与 $P\'$ 关于直线 $y=x$ 对称。由 $P$ 的任意性，两个函数的图象关于直线 $y=x$ 对称。'
            ],
            note: '反函数的本质：把 $x$、$y$ 的地位互换。$y=a^{x}$ 的定义域 $\\mathbf{R}$ 正是 $y=\\log_{a}x$ 的值域，$y=a^{x}$ 的值域 $(0,+\\infty)$ 正是 $y=\\log_{a}x$ 的定义域。' },
          { label: '动画 · 沿直线 y = x 翻折',
            text: '拖动 $a$ 与 $x_{0}$：点 $P$ 在指数函数图象上，它的对称点 $P\'$ 一定落在对数函数图象上。',
            anim: {
              bounds: [-3.6, 6.0, -3.6, 6.0], equal: true, aspect: 0.8, duration: 10, pad: 18,
              params: [
                { key: 'a', label: 'a =', value: 2, min: 1.5, max: 3, step: 0.05 },
                { key: 'p', label: 'x₀ =', value: 1.2, min: -2.2, max: 2.2, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '先看指数函数 $y=a^{x}$（$a>1$）与直线 $y=x$' },
                { at: 0.28, text: '再画对数函数 $y=\\log_{a}x$：定义域 $(0,+\\infty)$，过定点 $(1,0)$，在 $(0,+\\infty)$ 上单调递增' },
                { at: 0.58, text: '取 $P(x_{0},y_{0})$ 在 $y=a^{x}$ 上，则 $y_{0}=a^{x_{0}}$，即 $x_{0}=\\log_{a}y_{0}$，所以 $P\'(y_{0},x_{0})$ 在 $y=\\log_{a}x$ 上' },
                { at: 0.82, text: '$P$ 与 $P\'$ 的中点在 $y=x$ 上、连线与 $y=x$ 垂直 $\\Rightarrow$ 两图象关于 $y=x$ 对称' }
              ],
              items: [
                { type: 'grid', step: 1, color: 'line', alpha: 0.22 },
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y' },
                { type: 'polygon', pts: [[-3.6, -3.6], [6.0, 6.0]], close: false, color: 'dim', width: 1.4, dash: '7 5', draw: [0.04, 0.24] },
                { type: 'text', p: [5.85, 5.6], text: '$y=x$', color: 'dim', size: 14, align: 'right', from: 0.04 },
                { type: 'plot', fn: 'pow(a,x)', color: 'acc', width: 2.6, draw: [0.04, 0.26] },
                { type: 'text', p: [-2.45, 3.75], text: '$y=a^{x}$', color: 'acc', size: 14, align: 'left', from: 0.04 },
                { type: 'point', p: [0, 1], color: 'acc', r: 4, from: 0.04 },
                { type: 'plot', fn: 'log(x)/log(a)', color: 'acc2', width: 2.6, from: 0.28, draw: [0.30, 0.54] },
                { type: 'text', p: [5.5, 3.1], text: '$y=\\log_{a}x$', color: 'acc2', size: 14, align: 'right', from: 0.28 },
                { type: 'point', p: [1, 0], color: 'acc2', r: 4, label: '$(1,0)$', labelOffset: [8, -12], from: 0.28 },
                { type: 'polygon', pts: [['p', 'pow(a,p)'], ['pow(a,p)', 'p']], close: false, color: 'warn', width: 1.8, dash: '6 4', from: 0.58 },
                { type: 'polygon', pts: [['p', 0], ['p', 'pow(a,p)']], close: false, color: 'dim', width: 1.1, dash: '3 3', from: 0.58 },
                { type: 'polygon', pts: [[0, 'p'], ['pow(a,p)', 'p']], close: false, color: 'dim', width: 1.1, dash: '3 3', from: 0.58 },
                { type: 'point', p: ['p', 'pow(a,p)'], color: 'acc', r: 5, label: 'P', labelOffset: [-9, 8], labelAlign: 'right', from: 0.58 },
                { type: 'point', p: ['pow(a,p)', 'p'], color: 'acc2', r: 5, label: "P'", labelOffset: [9, -8], from: 0.58 },
                { type: 'point', p: ['(p+pow(a,p))/2', '(p+pow(a,p))/2'], color: 'warn', r: 4, from: 0.82 },
                { type: 'text', p: [5.85, -2.85], align: 'right', text: '$PP\'$ 的中点在 $y=x$ 上，且 $PP\'\\perp y=x$', color: 'dim', size: 13, from: 0.82 },
                { type: 'text', p: [5.85, -3.35], dyn: 'pow(a,p)', prefix: '$y_{0}=$', digits: 3, color: 'acc', size: 13, align: 'right', from: 0.58 }
              ],
              caption: '把 $y=a^{x}$ 的图象沿直线 $y=x$ 翻折，就得到 $y=\\log_{a}x$ 的图象。'
            } },
          { label: '例题', text: '求定义域、比较大小、解不等式。',
            list: [
              '（1）求 $y=\\log_{2}(x-1)$ 的定义域：由真数为正得 $x-1>0$，即定义域为 $(1,+\\infty)$。',
              '（2）比较 $\\log_{2}3$ 与 $\\log_{2}5$：$y=\\log_{2}x$ 递增，$3<5$，所以 $\\log_{2}3<\\log_{2}5$；比较 $\\log_{0.3}2$ 与 $\\log_{0.3}3$：$y=\\log_{0.3}x$ 递减，所以 $\\log_{0.3}2>\\log_{0.3}3$。',
              '（3）解不等式 $\\log_{2}(2x-1)<\\log_{2}(x+3)$：由单调递增得 $2x-1<x+3$，即 $x<4$；再由真数为正得 $2x-1>0$ 且 $x+3>0$，即 $x>\\dfrac{1}{2}$。所以解集为 $\\left\\{x\\mid \\dfrac{1}{2}<x<4\\right\\}$。'
            ],
            note: '解对数不等式一定要先写「真数大于零」，再按底数分类讨论单调性。' }
        ]
      },


      /* ---------------------------------------------------------------- */
      {
        id: 'exp-log-convert', kind: '公式', title: '指数式与对数式的互化 $a^{x}=y\\iff x=\\log_{a}y$',
        tags: ['指数式', '对数式', '互化', '对数恒等式', '换元'],
        sections: [
          { label: '互化', text: '当 $a>0$ 且 $a\\ne 1$ 时，$a^{x}=y$ 与 $x=\\log_{a}y$ 是同一个关系的两种写法。',
            display: 'a^{x}=y\\;\\iff\\;x=\\log_{a}y\\quad(a>0,\\ a\\ne 1,\\ y>0)' },
          { label: '结构对照', ordered: false, list: [
              '在 $a^{x}=y$ 中：$a$ 是底数，$x$ 是指数，$y$ 是幂；',
              '在 $x=\\log_{a}y$ 中：$a$ 仍是底数，$x$ 成了对数值，$y$ 成了真数；',
              '口诀「底数不动，指数与幂互换位置」；',
              '求对数值的常用手法：设 $\\log_{a}N=x$，化成 $a^{x}=N$ 再解指数方程。'
            ] },
          { label: '两个恒等式', list: [
              '对数恒等式：$a^{\\log_{a}N}=N$（$N>0$）——先把 $\\log_{a}N$ 设成 $x$，则 $a^{x}=N$，代回即得；',
              '$\\log_{a}a^{x}=x$（$x\\in\\mathbf{R}$）——把 $a^{x}$ 看成一个正数，它的对数就是指数 $x$。'
            ],
            note: '两个恒等式是「指数运算」与「对数运算」互为逆运算的直接体现：先取对数再取指数、先取指数再取对数，都回到原数。' },
          { label: '证明 · 两个恒等式', ordered: true, list: [
              '设 $\log_{a}N=x$（$N>0$）。',
              '由对数定义，$a^{x}=N$。',
              '把 $x=\log_{a}N$ 代回，得 $a^{\log_{a}N}=N$，这就是对数恒等式。',
              '反过来，设 $a^{x}=N$（$a>0$，$a\ne 1$），两边取以 $a$ 为底的对数得 $\log_{a}a^{x}=\log_{a}N$。',
              '再由对数定义得 $\log_{a}N=x$，即 $\log_{a}a^{x}=x$。'
            ],
            qa: '两条恒等式说明：先取对数再取指数、或先取指数再取对数，都会回到原来的数——这正是「指数与对数互为逆运算」的代数表述。' },
          { label: '动画 · 位置互换',
            text: '以 $a=2$ 为例：$2^{1}=2$ 对应 $\\log_{2}2=1$，点 $(1,2)$ 与点 $(2,1)$ 分别是两种写法中的「指数」与「幂」。',
            anim: {
              bounds: [-0.6, 3.3, -0.6, 3.3], equal: true, aspect: 0.8, duration: 9, pad: 24,
              steps: [
                { at: 0, text: '底数 $a=2$ 不变，画出 $y=2^{x}$ 的图象' },
                { at: 0.36, text: '指数式：$2^{1}=2$，图中读出 $x=1$、$y=2$' },
                { at: 0.56, text: '换成对数式：$\\log_{2}2=1$，此时 $2$ 是真数、$1$ 是对数值' },
                { at: 0.78, text: '「底数不动，指数与幂互换位置」——同一个关系的两种写法' }
              ],
              items: [
                { type: 'grid', step: 1, color: 'line', alpha: 0.22 },
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y' },
                { type: 'plot', fn: 'pow(2,x)', color: 'acc', width: 2.6, draw: [0.06, 0.30] },
                { type: 'text', p: [2.05, 3.05], text: '$y=2^{x}$', color: 'acc', size: 14, align: 'left', from: 0.06 },
                { type: 'polygon', pts: [[1, 0], [1, 2]], close: false, color: 'dim', width: 1.2, dash: '4 3', from: 0.36 },
                { type: 'polygon', pts: [[0, 2], [1, 2]], close: false, color: 'dim', width: 1.2, dash: '4 3', from: 0.36 },
                { type: 'point', p: [1, 2], color: 'acc', r: 5, label: '$(1,2)$', labelOffset: [11, 11], from: 0.36 },
                { type: 'text', p: [0.72, 1.42], text: '$2^{1}=2$', color: 'acc', size: 15, from: 0.36, to: 0.55 },
                { type: 'polygon', pts: [[2, 0], [2, 1]], close: false, color: 'acc2', width: 1.2, dash: '4 3', from: 0.56 },
                { type: 'polygon', pts: [[0, 1], [2, 1]], close: false, color: 'acc2', width: 1.2, dash: '4 3', from: 0.56 },
                { type: 'point', p: [2, 1], color: 'acc2', r: 5, label: '$(2,1)$', labelOffset: [11, -11], from: 0.56 },
                { type: 'text', p: [1.35, 2.72], text: '$2^{1}=2\\iff\\log_{2}2=1$', color: 'warn', size: 15, from: 0.78 },
                { type: 'text', p: [1.35, 0.34], text: '底数 $2$ 不动，指数 $1$ 与幂 $2$ 互换位置', color: 'dim', size: 13, from: 0.78 }
              ],
              caption: '把 $a^{x}=y$ 看成「底数、指数、幂」三者的关系，互化就是问：已知底数和幂，指数是多少？'
            } },
          { label: '例题', text: '（1）把 $3^{4}=81$ 化成对数式；（2）把 $\\log_{\\frac{1}{2}}8=-3$ 化成指数式；（3）求 $\\log_{3}27$、$\\log_{2}\\dfrac{1}{8}$。',
            list: [
              '（1）$3^{4}=81\\iff\\log_{3}81=4$。',
              '（2）$\\log_{\\frac{1}{2}}8=-3\\iff\\left(\\dfrac{1}{2}\\right)^{-3}=8$（验证：$2^{3}=8$，成立）。',
              '（3）设 $\\log_{3}27=x$，则 $3^{x}=27=3^{3}$，所以 $x=3$；设 $\\log_{2}\\dfrac{1}{8}=y$，则 $2^{y}=\\dfrac{1}{8}=2^{-3}$，所以 $y=-3$。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'zero-existence', kind: '定理', title: '函数零点存在定理',
        tags: ['函数零点', '零点存在定理', '介值性', '数形结合'],
        sections: [
          { label: '定义', text: '对于函数 $y=f(x)$，使 $f(x)=0$ 的实数 $x$ 叫做函数 $y=f(x)$ 的零点。',
            note: '三者等价：$x_{0}$ 是 $f(x)$ 的零点 $\\iff$ $f(x_{0})=0$ $\\iff$ 点 $(x_{0},0)$ 是 $y=f(x)$ 图象与 $x$ 轴的交点。' },
          { label: '定理', text: '如果函数 $y=f(x)$ 在闭区间 $[a,b]$ 上的图象是一条连续不断的曲线，并且',
            display: 'f(a)\\cdot f(b)<0',
            list: [
              '那么函数 $y=f(x)$ 在区间 $(a,b)$ 内至少有一个零点，即存在 $c\\in(a,b)$，使 $f(c)=0$。'
            ] },
          { label: '证明 · 几何解释（连续性）', text: '设 $f(a)<0$，$f(b)>0$，则点 $A(a,f(a))$ 在 $x$ 轴下方、点 $B(b,f(b))$ 在 $x$ 轴上方。',
            ordered: true, list: [
              '曲线从 $x$ 轴下方的 $A$ 出发，连续不断地画到 $x$ 轴上方的 $B$。',
              '「连续不断」意味着笔尖不能跳过 $x$ 轴，所以中途必然与 $x$ 轴相交。',
              '交点 $(c,0)$ 满足 $f(c)=0$，即 $c$ 是函数的一个零点。'
            ],
            qa: '定理只保证「至少有一个」零点，不保证唯一。例如 $f(x)=x^{3}-2x-1$ 在 $[1,2]$ 上满足 $f(1)=-2<0$，$f(2)=3>0$，而它在 $\\mathbf{R}$ 上其实有 $3$ 个零点。' },
          { label: '动画 · 连续曲线必穿过 x 轴',
            text: '取 $f(x)=x^{3}-2x-1$：$f(1)=-2<0$，$f(2)=3>0$，曲线在 $(1,2)$ 内穿过 $x$ 轴。',
            anim: {
              bounds: [-1.4, 2.6, -3.0, 3.4], equal: false, aspect: 0.74, duration: 10, pad: 28,
              params: [{ key: 'x0', label: 'x₀ =', value: 1.618, min: 1.05, max: 1.95, step: 0.002 }],
              steps: [
                { at: 0, text: '在 $[1,2]$ 上取两点 $A(1,-2)$、$B(2,3)$，它们分别位于 $x$ 轴的下方与上方' },
                { at: 0.36, text: '$f(1)\\cdot f(2)=(-2)\\times 3<0$，即两个端点处的函数值异号' },
                { at: 0.62, text: '曲线连续不断，从 $x$ 轴下方画到上方，必与 $x$ 轴相交 $\\Rightarrow$ 存在 $x_{0}\\in(1,2)$ 使 $f(x_{0})=0$' },
                { at: 0.85, text: '拖动 $x_{0}$ 可以找出零点的近似值：$x_{0}\\approx 1.618$ 时 $f(x_{0})\\approx 0$' }
              ],
              items: [
                { type: 'grid', step: 1, color: 'line', alpha: 0.24 },
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y' },
                { type: 'plot', fn: 'x*x*x-2*x-1', color: 'acc', width: 2.6, draw: [0.06, 0.34] },
                { type: 'polygon', pts: [[1, 0], [1, -2]], close: false, color: 'dim', width: 1.2, dash: '4 3', from: 0.36 },
                { type: 'polygon', pts: [[2, 0], [2, 3]], close: false, color: 'dim', width: 1.2, dash: '4 3', from: 0.36 },
                { type: 'point', p: [1, -2], color: 'warn', r: 5, label: '$A(1,-2)$', labelOffset: [-10, -12], labelAlign: 'right', from: 0.36 },
                { type: 'point', p: [2, 3], color: 'warn', r: 5, label: '$B(2,3)$', labelOffset: [-10, 10], labelAlign: 'right', from: 0.36 },
                { type: 'text', p: [0.72, -2.55], text: '$f(1)\\cdot f(2)<0$', color: 'warn', size: 15, from: 0.36, to: 0.60 },
                { type: 'polygon', pts: [[1, 0], [2, 0]], close: false, color: 'warn', width: 5, from: 0.62 },
                { type: 'point', p: ['x0', 0], color: 'pink', r: 5.5, label: '$x_{0}$', labelOffset: [0, -18], labelAlign: 'center', from: 0.62 },
                { type: 'text', p: [1.62, 1.35], text: '曲线与 $x$ 轴相交处就是零点', color: 'pink', size: 13.5, from: 0.62 },
                { type: 'text', p: [2.55, -1.7], dyn: 'x0*x0*x0-2*x0-1', prefix: '$f(x_{0})=$', digits: 3, color: 'pink', size: 13.5, align: 'right', from: 0.85 },
                { type: 'text', p: [2.55, -2.3], text: '$f(x)=x^{3}-2x-1=(x+1)(x^{2}-x-1)$', color: 'dim', size: 13, align: 'right', from: 0.85 }
              ],
              caption: '连续函数在异号端点之间必有零点——这就是「用二分法求近似解」的理论依据。'
            } },
          { label: '例题', text: '判断 $f(x)=\\ln x+2x-6$ 在区间 $(2,3)$ 内是否存在零点。',
            list: [
              '函数 $f(x)=\\ln x+2x-6$ 在 $(0,+\\infty)$ 上连续，且 $[2,3]\\subset(0,+\\infty)$。',
              '计算端点值：$f(2)=\\ln 2+4-6=\\ln 2-2<0$（因为 $\\ln 2<1<2$）；$f(3)=\\ln 3+6-6=\\ln 3>0$。',
              '因为 $f(2)\\cdot f(3)<0$，且图象在 $[2,3]$ 上连续不断，',
              '所以由零点存在定理，$f(x)$ 在 $(2,3)$ 内至少有一个零点，即方程 $\\ln x+2x-6=0$ 在 $(2,3)$ 内有实数解。'
            ],
            note: '常用结论：$f(x)=\\ln x+2x-6$ 在 $(0,+\\infty)$ 上单调递增，所以它在 $(2,3)$ 内的零点是唯一的。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'bisection', kind: '方法', title: '二分法求方程的近似解',
        tags: ['二分法', '近似解', '零点', '算法'],
        sections: [
          { label: '方法', text: '对于在 $[a,b]$ 上连续不断、且 $f(a)\\cdot f(b)<0$ 的函数 $y=f(x)$，通过不断把零点所在区间一分为二，使区间两端点逐步逼近零点，进而得到零点近似值的方法叫做二分法。' },
          { label: '步骤', ordered: true, list: [
              '确定初始区间 $[a,b]$，验证 $f(a)\\cdot f(b)<0$，给定精确度 $\\varepsilon$；',
              '求区间中点 $x_{1}=\\dfrac{a+b}{2}$；',
              '计算 $f(x_{1})$：若 $f(x_{1})=0$，则 $x_{1}$ 就是零点；',
              '若 $f(a)\\cdot f(x_{1})<0$，则零点在 $(a,x_{1})$ 内，令 $b=x_{1}$；否则零点在 $(x_{1},b)$ 内，令 $a=x_{1}$；',
              '判断是否达到精确度：若 $|a-b|<\\varepsilon$，则区间 $(a,b)$ 内任意一点都可作为零点的近似值；否则回到第 2 步。'
            ],
            qa: '每进行一次，区间长度变为原来的一半。初始长度为 $1$ 时，$6$ 次之后长度小于 $0.016$——这就是二分法「收敛快」的原因。' },
          { label: '证明 · 为什么二分法有效',
            text: '记第 $n$ 次迭代后零点所在的区间为 $[a_{n},b_{n}]$，初始区间为 $[a_{0},b_{0}]=[a,b]$。',
            ordered: true, list: [
              '由操作规则，每次都把区间一分为二，并保留两个端点函数值异号的那一半，所以 $f(a_{n})\cdot f(b_{n})<0$ 始终成立，零点始终留在区间内。',
              '区间长度满足 $b_{n}-a_{n}=\dfrac{b_{0}-a_{0}}{2^{n}}$，随着 $n$ 增大而趋于 $0$。',
              '由零点存在定理，每个 $[a_{n},b_{n}]$ 内都至少有一个零点；区间越来越短，说明这些零点被「挤」在越来越小的范围内。',
              '当 $b_{n}-a_{n}<\varepsilon$ 时，区间内任意一点（通常取中点）与零点的距离都不超过 $\varepsilon$，可以作为满足精确度 $\varepsilon$ 的近似解。'
            ],
            qa: '严格地说，二分法得到的是「足够小的区间」，需要由零点存在定理保证区间内确实有零点；若函数还单调，则零点唯一，近似值就更可靠。' },
          { label: '动画 · 区间不断减半',
            text: '以 $f(x)=x^{3}-2x-1$ 在 $[1,2]$ 上求零点为例。拖动 $k$ 观察第 $k$ 次迭代后零点所在的小区间。',
            anim: {
              bounds: [-0.25, 2.45, -1.15, 1.15], equal: false, aspect: 0.5, duration: 10, pad: 30,
              params: [{ key: 'k', label: '迭代次数 k =', value: 0, min: 0, max: 6, step: 1 }],
              steps: [
                { at: 0, text: '取初始区间 $[1,2]$：$f(1)=-2<0$，$f(2)=3>0$，零点在区间内' },
                { at: 0.35, text: '取中点 $x_{1}=\\dfrac{1+2}{2}=1.5$，算得 $f(1.5)=-0.625<0$' },
                { at: 0.65, text: '因为 $f(1.5)\\cdot f(2)<0$，零点在 $[1.5,2]$ 内，令 $a=1.5$，区间长度减半' },
                { at: 0.85, text: '重复「取中点 $\\to$ 算函数值 $\\to$ 留下变号的一半」，区间长度依次为 $1,\\dfrac{1}{2},\\dfrac{1}{4},\\cdots$' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x' },
                { type: 'polygon', pts: [[1, 0], [2, 0]], close: false, color: 'warn', width: 6, from: 0 },
                { type: 'point', p: [1, 0], color: 'warn', r: 4.5, label: '$a=1$', labelOffset: [-2, 17], labelAlign: 'center', from: 0 },
                { type: 'point', p: [2, 0], color: 'warn', r: 4.5, label: '$b=2$', labelOffset: [4, 17], labelAlign: 'center', from: 0 },
                { type: 'text', p: [1.5, 1.0], text: '初始区间 $[1,2]$：$f(1)=-2<0$，$f(2)=3>0$', color: 'dim', size: 13, from: 0, to: 0.62 },
                { type: 'point', p: ['(1+floor(0.6180339887*pow(2,k))/pow(2,k)+0.5/pow(2,k))', 0], color: 'acc', r: 5, from: 0.35 },
                { type: 'text', p: [1.5, -0.66], text: '$f(1.5)=1.5^{3}-2\\times 1.5-1=-0.625<0$', color: 'acc', size: 13, from: 0.35, to: 0.63 },
                { type: 'polygon', pts: [['(1+floor(0.6180339887*pow(2,k))/pow(2,k))', 0.30], ['(1+floor(0.6180339887*pow(2,k))/pow(2,k)+1/pow(2,k))', 0.30]], close: false, color: 'acc2', width: 8, from: 0.65 },
                { type: 'polygon', pts: [['(1+floor(0.6180339887*pow(2,k))/pow(2,k))', 0], ['(1+floor(0.6180339887*pow(2,k))/pow(2,k))', 0.30]], close: false, color: 'acc2', width: 1.2, dash: '4 3', from: 0.65 },
                { type: 'polygon', pts: [['(1+floor(0.6180339887*pow(2,k))/pow(2,k)+1/pow(2,k))', 0], ['(1+floor(0.6180339887*pow(2,k))/pow(2,k)+1/pow(2,k))', 0.30]], close: false, color: 'acc2', width: 1.2, dash: '4 3', from: 0.65 },
                { type: 'text', p: [1.55, 0.62], text: '第 $k$ 次迭代后的区间 $[a_{k},b_{k}]$，中点是下一次要检验的点', color: 'acc2', size: 13, from: 0.65 },
                { type: 'text', p: [-0.15, 0.92], dyn: '(1+floor(0.6180339887*pow(2,k))/pow(2,k))', prefix: '$a_{k}=$', digits: 6, color: 'acc2', size: 13, align: 'left', from: 0.85 },
                { type: 'text', p: [-0.15, 0.62], dyn: '(1+floor(0.6180339887*pow(2,k))/pow(2,k)+1/pow(2,k))', prefix: '$b_{k}=$', digits: 6, color: 'acc2', size: 13, align: 'left', from: 0.85 },
                { type: 'text', p: [-0.15, 0.32], dyn: '(1/pow(2,k))', prefix: '$b_{k}-a_{k}=$', digits: 6, color: 'pink', size: 13, align: 'left', from: 0.85 },
                { type: 'text', p: [1.55, -0.30], text: '$|a_{k}-b_{k}|<\\varepsilon$ 时停止，取中点作为近似解', color: 'dim', size: 13, from: 0.85 }
              ],
              caption: '二分法只用到「函数值符号」和「区间中点」，不需要解方程，特别适合 $\\ln x+2x-6=0$ 这类无法用公式求解的方程。'
            } },
          { label: '例题', text: '用二分法求方程 $x^{3}-2x-1=0$ 在区间 $(1,2)$ 内的近似解（精确度 $0.1$）。',
            list: [
              '令 $f(x)=x^{3}-2x-1$。$f(1)=-2<0$，$f(2)=3>0$，零点在 $(1,2)$ 内，区间长度 $1$。',
              '取中点 $x_{1}=1.5$：$f(1.5)=-0.625<0$，因 $f(1.5)\\cdot f(2)<0$，零点在 $(1.5,2)$ 内，长度 $0.5$。',
              '取中点 $x_{2}=1.75$：$f(1.75)\\approx 0.859>0$，因 $f(1.5)\\cdot f(1.75)<0$，零点在 $(1.5,1.75)$ 内，长度 $0.25$。',
              '取中点 $x_{3}=1.625$：$f(1.625)\\approx 0.041>0$，零点在 $(1.5,1.625)$ 内，长度 $0.125$。',
              '取中点 $x_{4}=1.5625$：$f(1.5625)\\approx-0.310<0$，零点在 $(1.5625,1.625)$ 内，长度 $0.0625<0.1$。',
              '达到精确度，取区间中点 $\\dfrac{1.5625+1.625}{2}=1.59375$，所以近似解为 $1.6$（精确到 $0.1$）。'
            ],
            note: '精确度 $0.1$ 指区间长度小于 $0.1$；若要求精确到 $0.1$，则取近似值 $1.6$ 即可。' }
        ]
      }

      ]
    },


    /* ==================================================================== */
    {
      id: 'c1-5b', no: '第五章', title: '三角函数（续）',
      blocks: [

      /* ---------------------------------------------------------------- */
      {
        id: 'induction-formulas', kind: '公式', title: '诱导公式：单位圆上的对称',
        tags: ['诱导公式', '单位圆', '对称性', '奇变偶不变'],
        sections: [
          { label: '公式', text: '设 $\\alpha$ 为任意角，$k\\in\\mathbf{Z}$。',
            list: [
              '公式一：$\\sin(\\alpha+2k\\pi)=\\sin\\alpha$，$\\cos(\\alpha+2k\\pi)=\\cos\\alpha$，$\\tan(\\alpha+2k\\pi)=\\tan\\alpha$；',
              '公式二：$\\sin(\\pi+\\alpha)=-\\sin\\alpha$，$\\cos(\\pi+\\alpha)=-\\cos\\alpha$，$\\tan(\\pi+\\alpha)=\\tan\\alpha$；',
              '公式三：$\\sin(-\\alpha)=-\\sin\\alpha$，$\\cos(-\\alpha)=\\cos\\alpha$，$\\tan(-\\alpha)=-\\tan\\alpha$；',
              '公式四：$\\sin(\\pi-\\alpha)=\\sin\\alpha$，$\\cos(\\pi-\\alpha)=-\\cos\\alpha$，$\\tan(\\pi-\\alpha)=-\\tan\\alpha$；',
              '公式五：$\\sin\\left(\\dfrac{\\pi}{2}-\\alpha\\right)=\\cos\\alpha$，$\\cos\\left(\\dfrac{\\pi}{2}-\\alpha\\right)=\\sin\\alpha$；',
              '公式六：$\\sin\\left(\\dfrac{\\pi}{2}+\\alpha\\right)=\\cos\\alpha$，$\\cos\\left(\\dfrac{\\pi}{2}+\\alpha\\right)=-\\sin\\alpha$。'
            ] },
          { label: '动画 · 单位圆上的对称',
            text: '拖动 $\\alpha$：$\\pi-\\alpha$、$\\pi+\\alpha$、$-\\alpha$、$\\dfrac{\\pi}{2}\\pm\\alpha$ 的终边与 $\\alpha$ 的终边有固定的对称关系，坐标之间的关系就是诱导公式。',
            anim: {
              bounds: [-1.5, 1.5, -1.4, 1.4], equal: true, aspect: 0.8, duration: 11, pad: 20,
              params: [{ key: 'al', label: 'α =', value: 52, min: 18, max: 75, step: 1 }],
              steps: [
                { at: 0, text: '单位圆上取角 $\\alpha$，终边交圆于 $P(\\cos\\alpha,\\sin\\alpha)$，记 $\\angle xOP=\\alpha$' },
                { at: 0.22, text: '关于 $x$ 轴对称：角 $-\\alpha$ 的终边交圆于 $(\\cos\\alpha,-\\sin\\alpha)$，得 $\\sin(-\\alpha)=-\\sin\\alpha$，$\\cos(-\\alpha)=\\cos\\alpha$' },
                { at: 0.42, text: '关于 $y$ 轴对称：角 $\\pi-\\alpha$ 的终边交圆于 $(-\\cos\\alpha,\\sin\\alpha)$，得 $\\sin(\\pi-\\alpha)=\\sin\\alpha$，$\\cos(\\pi-\\alpha)=-\\cos\\alpha$' },
                { at: 0.60, text: '关于原点对称：角 $\\pi+\\alpha$ 的终边交圆于 $(-\\cos\\alpha,-\\sin\\alpha)$，得 $\\sin(\\pi+\\alpha)=-\\sin\\alpha$，$\\cos(\\pi+\\alpha)=-\\cos\\alpha$' },
                { at: 0.78, text: '关于直线 $y=x$ 对称：角 $\\dfrac{\\pi}{2}-\\alpha$ 的终边交圆于 $(\\sin\\alpha,\\cos\\alpha)$，得 $\\sin\\left(\\dfrac{\\pi}{2}-\\alpha\\right)=\\cos\\alpha$' },
                { at: 0.90, text: '关于直线 $y=-x$ 对称：角 $\\dfrac{\\pi}{2}+\\alpha$ 的终边交圆于 $(-\\sin\\alpha,\\cos\\alpha)$，得 $\\cos\\left(\\dfrac{\\pi}{2}+\\alpha\\right)=-\\sin\\alpha$' }
              ],
              items: [
                { type: 'axes', color: 'dim', axisX: 0, axisY: 0, alpha: 0.9 },
                { type: 'circle', c: [0, 0], r: 1, color: 'dim', width: 1.8, draw: [0, 0.08] },
                { type: 'polygon', pts: [[-1.4, -1.4], [1.4, 1.4]], close: false, color: 'line', width: 1.2, dash: '6 4' },
                { type: 'polygon', pts: [[-1.4, 1.4], [1.4, -1.4]], close: false, color: 'line', width: 1.2, dash: '6 4' },
                { type: 'polygon', pts: [[0, 0], ['cos(rad(al))', 'sin(rad(al))']], close: false, color: 'acc', width: 2.4, draw: [0.02, 0.12] },
                { type: 'arc', c: [0, 0], r: 0.26, a0: 0, a1: 'al', color: 'acc', width: 1.8, from: 0.02 },
                { type: 'text', p: [0.40, 0.14], text: '$\\alpha$', color: 'acc', size: 14, from: 0.02 },
                { type: 'point', p: ['cos(rad(al))', 'sin(rad(al))'], color: 'acc', r: 5, label: 'P', labelOffset: [11, -8], from: 0.02 },
                { type: 'polygon', pts: [['cos(rad(al))', 'sin(rad(al))'], ['cos(rad(al))', '-sin(rad(al))']], close: false, color: 'warn', width: 1.4, dash: '5 4', from: 0.22 },
                { type: 'point', p: ['cos(rad(al))', '-sin(rad(al))'], color: 'warn', r: 4.6, label: '$-\\alpha$', labelOffset: [10, 10], from: 0.22 },
                { type: 'polygon', pts: [['cos(rad(al))', 'sin(rad(al))'], ['-cos(rad(al))', 'sin(rad(al))']], close: false, color: 'acc2', width: 1.4, dash: '5 4', from: 0.42 },
                { type: 'point', p: ['-cos(rad(al))', 'sin(rad(al))'], color: 'acc2', r: 4.6, label: '$\\pi-\\alpha$', labelOffset: [-10, -8], labelAlign: 'right', from: 0.42 },
                { type: 'polygon', pts: [['cos(rad(al))', 'sin(rad(al))'], ['-cos(rad(al))', '-sin(rad(al))']], close: false, color: 'pink', width: 1.4, dash: '5 4', from: 0.60 },
                { type: 'point', p: ['-cos(rad(al))', '-sin(rad(al))'], color: 'pink', r: 4.6, label: '$\\pi+\\alpha$', labelOffset: [-10, 10], labelAlign: 'right', from: 0.60 },
                { type: 'polygon', pts: [['cos(rad(al))', 'sin(rad(al))'], ['sin(rad(al))', 'cos(rad(al))']], close: false, color: 'warn', width: 1.4, dash: '5 4', from: 0.78 },
                { type: 'point', p: ['sin(rad(al))', 'cos(rad(al))'], color: 'warn', r: 4.6, label: '$\\dfrac{\\pi}{2}-\\alpha$', labelOffset: [10, -10], from: 0.78 },
                { type: 'polygon', pts: [['cos(rad(al))', 'sin(rad(al))'], ['-sin(rad(al))', 'cos(rad(al))']], close: false, color: 'acc2', width: 1.4, dash: '5 4', from: 0.90 },
                { type: 'point', p: ['-sin(rad(al))', 'cos(rad(al))'], color: 'acc2', r: 4.6, label: '$\\dfrac{\\pi}{2}+\\alpha$', labelOffset: [-10, -10], labelAlign: 'right', from: 0.90 },
                { type: 'text', p: [0, -1.30], text: '关于 $x$ 轴、$y$ 轴、原点、$y=x$、$y=-x$ 的五种对称', color: 'dim', size: 13, from: 0.90 }
              ],
              caption: '诱导公式不是需要背诵的六组式子，而是单位圆上五种对称的坐标关系。'
            } },
          { label: '证明 · 公式二', text: '设角 $\\alpha$ 的终边与单位圆交于点 $P(x,y)$，则 $x=\\cos\\alpha$，$y=\\sin\\alpha$。',
            ordered: true, list: [
              '角 $\\pi+\\alpha$ 的终边与角 $\\alpha$ 的终边关于原点对称（把终边绕 $O$ 旋转 $\\pi$ 得到）。',
              '点 $P(x,y)$ 关于原点的对称点是 $P\'(-x,-y)$，它就在角 $\\pi+\\alpha$ 的终边上，且到原点的距离仍为 $1$。',
              '所以 $P\'$ 的坐标既等于 $(-\\cos\\alpha,-\\sin\\alpha)$，又等于 $(\\cos(\\pi+\\alpha),\\sin(\\pi+\\alpha))$。',
              '对应坐标相等，得 $\\cos(\\pi+\\alpha)=-\\cos\\alpha$，$\\sin(\\pi+\\alpha)=-\\sin\\alpha$；两式相除又得 $\\tan(\\pi+\\alpha)=\\tan\\alpha$。'
            ],
            note: '同样的道理：关于 $x$ 轴对称得公式三，关于 $y$ 轴对称得公式四，关于直线 $y=x$ 对称得公式五，关于直线 $y=-x$ 对称得公式六。' },
          { label: '证明 · 公式五', text: '设 $P(x,y)$ 在角 $\\alpha$ 的终边上，$x^{2}+y^{2}=1$。',
            ordered: true, list: [
              '角 $\\dfrac{\\pi}{2}-\\alpha$ 的终边与角 $\\alpha$ 的终边关于直线 $y=x$ 对称（两条终边的方向角之和为 $\\dfrac{\\pi}{2}$，关于 $y=x$ 对称的直线斜率互为倒数）。',
              '点 $P(x,y)$ 关于直线 $y=x$ 的对称点是 $P\'(y,x)$，它仍在单位圆上，所以是角 $\\dfrac{\\pi}{2}-\\alpha$ 的终边与单位圆的交点。',
              '于是 $\\cos\\left(\\dfrac{\\pi}{2}-\\alpha\\right)=y=\\sin\\alpha$，$\\sin\\left(\\dfrac{\\pi}{2}-\\alpha\\right)=x=\\cos\\alpha$。'
            ],
            qa: '口诀「奇变偶不变，符号看象限」：$\\dfrac{\\pi}{2}$ 的奇数倍要改变函数名（$\\sin\\leftrightarrow\\cos$、$\\tan\\leftrightarrow\\dfrac{1}{\\tan}$），偶数倍不变；符号则由原角所在的象限决定。' },
          { label: '例题', text: '（1）求 $\\sin\\dfrac{7\\pi}{6}$、$\\cos\\dfrac{5\\pi}{4}$；（2）化简 $\\dfrac{\\sin(\\pi+\\alpha)\\cos(\\pi-\\alpha)}{\\sin\\left(\\dfrac{\\pi}{2}+\\alpha\\right)}$。',
            list: [
              '（1）$\\sin\\dfrac{7\\pi}{6}=\\sin\\left(\\pi+\\dfrac{\\pi}{6}\\right)=-\\sin\\dfrac{\\pi}{6}=-\\dfrac{1}{2}$；$\\cos\\dfrac{5\\pi}{4}=\\cos\\left(\\pi+\\dfrac{\\pi}{4}\\right)=-\\cos\\dfrac{\\pi}{4}=-\\dfrac{\\sqrt{2}}{2}$。',
              '（2）$\\sin(\\pi+\\alpha)=-\\sin\\alpha$，$\\cos(\\pi-\\alpha)=-\\cos\\alpha$，$\\sin\\left(\\dfrac{\\pi}{2}+\\alpha\\right)=\\cos\\alpha$，',
              '所以原式 $=\\dfrac{(-\\sin\\alpha)(-\\cos\\alpha)}{\\cos\\alpha}=\\sin\\alpha$。'
            ] }
        ]
      },


      /* ---------------------------------------------------------------- */
      {
        id: 'sine-graph', kind: '性质', title: '正弦函数的图象：单位圆「展开」成正弦曲线',
        tags: ['正弦函数', '正弦曲线', '五点作图法', '周期', '单位圆'],
        sections: [
          { label: '图象', text: '把单位圆上点的纵坐标随角的变化描成曲线，就得到正弦曲线。',
            display: 'y=\\sin x,\\quad x\\in[0,2\\pi]' },
          { label: '五点作图法', text: '在一个周期 $[0,2\\pi]$ 内，取五个关键点即可定出图象的大致形状：',
            list: [
              '$(0,0)$（起点）、$\\left(\\dfrac{\\pi}{2},1\\right)$（最高点）、$(\\pi,0)$（零点）、$\\left(\\dfrac{3\\pi}{2},-1\\right)$（最低点）、$(2\\pi,0)$（终点）。',
              '用光滑曲线把这五点依次连接，再向左右按周期 $2\\pi$ 平移，就得到 $y=\\sin x$（$x\\in\\mathbf{R}$）的完整图象。'
            ] },
          { label: '动画 · 单位圆展开成正弦曲线',
            text: '拖动 $\\alpha$：点 $Q$ 的横坐标是角 $\\alpha$ 的弧度数，纵坐标是 $\\sin\\alpha$；$\\alpha$ 从 $0$ 增大到 $2\\pi$，$Q$ 描出的轨迹就是正弦曲线。',
            anim: {
              bounds: [-0.75, 7.4, -1.55, 1.55], equal: false, aspect: 0.7, duration: 11, pad: 24,
              params: [{ key: 'al', label: 'α =', value: 1.2, min: 0, max: 6.283, step: 0.01 }],
              steps: [
                { at: 0, text: '单位圆上取角 $\\alpha$，终边交圆于 $P(\\cos\\alpha,\\sin\\alpha)$，$P$ 的纵坐标就是 $\\sin\\alpha$' },
                { at: 0.30, text: '把角 $\\alpha$ 的弧度数当作横坐标 $u$，纵坐标取 $\\sin u$ 描点，得到曲线上的点 $Q(u,\\sin u)$' },
                { at: 0.55, text: '让 $\\alpha$ 从 $0$ 增大到 $2\\pi$，点 $Q$ 随之描出一条完整的曲线——这就是 $y=\\sin x$ 的图象' },
                { at: 0.78, text: '图象呈「波浪形」，周期为 $2\\pi$，在 $[0,2\\pi]$ 内与 $x$ 轴交于 $0$、$\\pi$、$2\\pi$' },
                { at: 0.90, text: '五点作图法：$(0,0)$、$\\left(\\dfrac{\\pi}{2},1\\right)$、$(\\pi,0)$、$\\left(\\dfrac{3\\pi}{2},-1\\right)$、$(2\\pi,0)$' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y' },
                { type: 'circle', c: [0, 0], r: 1, color: 'dim', width: 1.8, draw: [0, 0.08] },
                { type: 'polygon', pts: [[0, 0], ['cos(rad(al))', 'sin(rad(al))']], close: false, color: 'acc', width: 2.2, draw: [0.02, 0.10] },
                { type: 'polygon', pts: [['cos(rad(al))', 0], ['cos(rad(al))', 'sin(rad(al))']], close: false, color: 'acc', width: 2.2, draw: [0.02, 0.10] },
                { type: 'arc', c: [0, 0], r: 0.30, a0: 0, a1: 'al', color: 'acc2', width: 1.8, from: 0.02 },
                { type: 'text', p: [0.45, 0.16], text: '$\\alpha$', color: 'acc2', size: 13, from: 0.02 },
                { type: 'point', p: ['cos(rad(al))', 'sin(rad(al))'], color: 'acc', r: 4.5, label: 'P', labelOffset: [10, -9], from: 0.02 },
                { type: 'text', p: ['cos(rad(al))', 'sin(rad(al))/2'], text: '$\\sin\\alpha$', color: 'acc', size: 13, dx: 17, from: 0.02, to: 0.28 },
                { type: 'curve', x: 'u', y: 'sin(u)', u0: 0, u1: '2*PI', samples: 300,
                  color: 'pink', width: 2.6, from: 0.30, draw: [0.30, 0.88] },
                { type: 'polygon', pts: [['al', 0], ['al', 'sin(al)']], close: false, color: 'pink', width: 2.2, from: 0.30, to: 0.88 },
                { type: 'point', p: ['al', 'sin(al)'], color: 'pink', r: 4.5, label: 'Q', labelOffset: [9, -10], from: 0.30, to: 0.90 },
                { type: 'text', p: [3.7, -1.36], text: '单位圆上点的纵坐标 $=$ 正弦值', color: 'dim', size: 13, from: 0.30, to: 0.54 },
                { type: 'text', p: [3.7, -1.36], text: '把圆周「拉直」到 $[0,2\\pi]$，纵坐标描成曲线', color: 'dim', size: 13, from: 0.55, to: 0.77 },
                { type: 'text', p: [6.05, 1.20], text: '$y=\\sin x$', color: 'pink', size: 15, align: 'right', from: 0.78 },
                { type: 'text', p: [3.7, -1.36], text: '五个关键点定出一个周期的形状', color: 'dim', size: 13, from: 0.90 },
                { type: 'point', p: [0, 0], color: 'warn', r: 4, from: 0.90 },
                { type: 'point', p: ['PI/2', 1], color: 'warn', r: 4, from: 0.90 },
                { type: 'point', p: ['PI', 0], color: 'warn', r: 4, from: 0.90 },
                { type: 'point', p: ['3*PI/2', -1], color: 'warn', r: 4, from: 0.90 },
                { type: 'point', p: ['2*PI', 0], color: 'warn', r: 4, from: 0.90 },
                { type: 'text', p: ['PI/2', 1], text: '$\\left(\\dfrac{\\pi}{2},1\\right)$', color: 'warn', size: 12.5, dy: -20, from: 0.90 },
                { type: 'text', p: ['3*PI/2', -1], text: '$\\left(\\dfrac{3\\pi}{2},-1\\right)$', color: 'warn', size: 12.5, dy: 20, from: 0.90 },
                { type: 'text', p: ['PI', 0], text: '$(\\pi,0)$', color: 'warn', size: 12.5, dy: 20, from: 0.90 }
              ],
              caption: '正弦曲线是「圆周运动的纵坐标」随时间展开的轨迹——这是三角函数图象最本质的来源。'
            } },
          { label: '性质', ordered: false, list: [
              '定义域 $\\mathbf{R}$，值域 $[-1,1]$：当且仅当 $x=2k\\pi+\\dfrac{\\pi}{2}$ 时取最大值 $1$，当且仅当 $x=2k\\pi-\\dfrac{\\pi}{2}$ 时取最小值 $-1$；',
              '周期性：$\\sin(x+2k\\pi)=\\sin x$（$k\\in\\mathbf{Z}$，$k\\ne 0$），最小正周期 $T=2\\pi$；',
              '奇偶性：$\\sin(-x)=-\\sin x$，是奇函数，图象关于原点对称；',
              '单调性：在 $\\left[2k\\pi-\\dfrac{\\pi}{2},2k\\pi+\\dfrac{\\pi}{2}\\right]$（$k\\in\\mathbf{Z}$）上单调递增，在 $\\left[2k\\pi+\\dfrac{\\pi}{2},2k\\pi+\\dfrac{3\\pi}{2}\\right]$ 上单调递减；',
              '对称性：图象关于直线 $x=k\\pi+\\dfrac{\\pi}{2}$ 对称，关于点 $(k\\pi,0)$ 中心对称。'
            ] },
          { label: '证明 · 周期性与奇偶性',
            text: '设角 $x$ 的终边与单位圆交于点 $P(\\cos x,\\sin x)$。',
            ordered: true, list: [
              '因为角 $x+2k\\pi$（$k\\in\\mathbf{Z}$）与角 $x$ 的终边完全相同，它们与单位圆的交点也相同，所以 $\\sin(x+2k\\pi)=\\sin x$。',
              '取 $k=1$ 知 $2\\pi$ 是 $\\sin x$ 的周期；又因为转过不到一整圈时终边位置必然改变，所以小于 $2\\pi$ 的正数都不是周期，即最小正周期 $T=2\\pi$。',
              '角 $-x$ 与角 $x$ 的终边关于 $x$ 轴对称，点 $(\\cos x,\\sin x)$ 的对称点是 $(\\cos x,-\\sin x)$，所以 $\\sin(-x)=-\\sin x$，$y=\\sin x$ 是奇函数。',
              '由奇函数的定义知图象关于原点对称；结合周期性，图象还关于点 $(k\\pi,0)$ 中心对称、关于直线 $x=k\\pi+\\dfrac{\\pi}{2}$ 轴对称。'
            ],
            note: '值域也是由单位圆直接得到的：点的纵坐标满足 $-1\\le y\\le 1$，且在最高点与最低点处分别取到 $1$ 与 $-1$。' },
          { label: '例题', text: '求 $y=2\\sin\\left(2x-\\dfrac{\\pi}{6}\\right)$ 的最大值、最小正周期与单调递增区间。',
            list: [
              '因为 $\\sin\\left(2x-\\dfrac{\\pi}{6}\\right)\\in[-1,1]$，所以 $y$ 的最大值为 $2$，此时 $2x-\\dfrac{\\pi}{6}=2k\\pi+\\dfrac{\\pi}{2}$，即 $x=k\\pi+\\dfrac{\\pi}{3}$（$k\\in\\mathbf{Z}$）。',
              '最小正周期 $T=\\dfrac{2\\pi}{2}=\\pi$。',
              '令 $2k\\pi-\\dfrac{\\pi}{2}\\le 2x-\\dfrac{\\pi}{6}\\le 2k\\pi+\\dfrac{\\pi}{2}$，解得 $k\\pi-\\dfrac{\\pi}{6}\\le x\\le k\\pi+\\dfrac{\\pi}{3}$，',
              '所以单调递增区间为 $\\left[k\\pi-\\dfrac{\\pi}{6},k\\pi+\\dfrac{\\pi}{3}\\right]$（$k\\in\\mathbf{Z}$）。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'sine-transform', kind: '性质', title: '正弦型函数 $y=A\\sin(\\omega x+\\varphi)$ 的图象变换',
        tags: ['正弦型函数', '振幅', '周期', '相位', '图象变换', '五点法'],
        sections: [
          { label: '三个参数的意义', list: [
              '振幅 $A=|A|$：决定图象的最高点与最低点，值域为 $[-|A|,|A|]$，$A>0$ 时 $y_{\\max}=A$；',
              '角频率 $\\omega$：最小正周期 $T=\\dfrac{2\\pi}{|\\omega|}$，$\\omega$ 越大图象在横向上越「挤」；',
              '初相 $\\varphi$：$\\omega x+\\varphi$ 叫相位，$\\varphi$ 决定图象的左右平移，平移量是 $\\left|\\dfrac{\\varphi}{\\omega}\\right|$。'
            ],
            note: '特别注意：左右平移的是 $\\dfrac{\\varphi}{\\omega}$，不是 $\\varphi$——因为要把 $\\omega$ 提出来写成 $y=A\\sin\\left[\\omega\\left(x+\\dfrac{\\varphi}{\\omega}\\right)\\right]$ 再看括号里的平移量。' },
          { label: '动画 · 拖动 A、ω、φ 看变换',
            text: '从 $y=\\sin x$ 出发，依次体会 $A$ 的纵向伸缩、$\\omega$ 的横向伸缩与 $\\varphi$ 的左右平移。',
            anim: {
              bounds: [-2.2, 7.6, -3.3, 3.3], equal: false, aspect: 0.72, duration: 12, pad: 26,
              params: [
                { key: 'A', label: 'A =', value: 2, min: 0.4, max: 3, step: 0.1 },
                { key: 'w', label: 'ω =', value: 2, min: 0.5, max: 3, step: 0.1 },
                { key: 'ph', label: 'φ =', value: 0.5, min: -2, max: 2, step: 0.1 }
              ],
              steps: [
                { at: 0, text: '基准曲线 $y=\\sin x$（灰色虚线），周期 $2\\pi$，振幅 $1$' },
                { at: 0.28, text: '纵向伸缩：$y=A\\sin x$，振幅由 $1$ 变为 $A$，值域为 $[-A,A]$（横坐标不变）' },
                { at: 0.52, text: '横向伸缩：$y=\\sin\\omega x$，周期由 $2\\pi$ 变为 $\\dfrac{2\\pi}{\\omega}$（纵坐标不变）' },
                { at: 0.74, text: '左右平移：$y=\\sin\\left[\\omega\\left(x+\\dfrac{\\varphi}{\\omega}\\right)\\right]$，图象向左平移 $\\dfrac{\\varphi}{\\omega}$ 个单位' },
                { at: 0.88, text: '最终得到 $y=A\\sin(\\omega x+\\varphi)$：值域 $[-A,A]$，周期 $\\dfrac{2\\pi}{\\omega}$' }
              ],
              items: [
                { type: 'grid', step: 1, color: 'line', alpha: 0.22 },
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y' },
                { type: 'plot', fn: 'sin(x)', color: 'dim', width: 1.6, dash: '7 5' },
                { type: 'text', p: [7.3, 1.33], text: '$y=\\sin x$', color: 'dim', size: 13, align: 'right' },
                { type: 'plot', fn: 'A*sin(x)', color: 'acc', width: 2.4, from: 0.28, draw: [0.28, 0.48] },
                { type: 'plot', fn: 'sin(w*x)', color: 'acc2', width: 2.4, from: 0.52, draw: [0.52, 0.70] },
                { type: 'plot', fn: 'A*sin(w*x+ph)', color: 'pink', width: 3, from: 0.74, draw: [0.74, 0.86] },
                { type: 'text', p: [7.5, 2.65], text: '$y=A\\sin(\\omega x+\\varphi)$', color: 'pink', size: 15, align: 'right', from: 0.86 },
                { type: 'text', p: [-2.1, 2.65], text: '$A$：纵向伸缩', color: 'acc', size: 13, align: 'left', from: 0.28, to: 0.86 },
                { type: 'text', p: [-2.1, 2.20], text: '$\\omega$：横向伸缩', color: 'acc2', size: 13, align: 'left', from: 0.52, to: 0.86 },
                { type: 'text', p: [-2.1, 1.75], text: '$\\varphi$：左右平移', color: 'pink', size: 13, align: 'left', from: 0.74, to: 0.86 },
                { type: 'text', p: [-1.0, -2.85], dyn: '2*PI/w', prefix: '$T=\\dfrac{2\\pi}{\\omega}=$', digits: 3, color: 'pink', size: 14, from: 0.86 },
                { type: 'text', p: [3.4, -2.85], dyn: 'ph/w', prefix: '向左平移 $\\dfrac{\\varphi}{\\omega}=$', digits: 3, color: 'pink', size: 14, from: 0.86 },
                { type: 'text', p: [7.5, -2.30], dyn: 'A', prefix: '值域 $[-A,A]$，$A=$', digits: 2, color: 'acc', size: 13, align: 'right', from: 0.86 },
                { type: 'text', p: [3.4, -2.30], text: '（$\\dfrac{\\varphi}{\\omega}<0$ 时向右平移）', color: 'dim', size: 12.5, from: 0.86 }
              ],
              caption: '变换顺序可以「先伸缩后平移」，也可以「先平移后伸缩」，但平移量不同：前者平移 $\\dfrac{\\varphi}{\\omega}$，后者平移 $|\\varphi|$。'
            } },
          { label: '证明 · 周期公式',
            text: '设 $f(x)=A\\sin(\\omega x+\\varphi)$，其中 $A>0$，$\\omega>0$。',
            ordered: true, list: [
              '设 $T$ 是 $f(x)$ 的周期，则对任意 $x$ 都有 $A\\sin[\\omega(x+T)+\\varphi]=A\\sin(\\omega x+\\varphi)$。',
              '因为 $A>0$，两边约去 $A$，得 $\\sin[\\omega x+\\varphi+\\omega T]=\\sin(\\omega x+\\varphi)$。',
              '正弦函数 $y=\\sin u$ 的周期是 $2\\pi$，所以 $\\omega T=2k\\pi$（$k\\in\\mathbf{Z}$，$k\\ne 0$），即 $T=\\dfrac{2k\\pi}{\\omega}$。',
              '取 $k=1$ 得最小的正周期 $T=\\dfrac{2\\pi}{\\omega}$。'
            ] },
          { label: '例题', text: '用五点法作出 $y=2\\sin\\left(2x+\\dfrac{\\pi}{6}\\right)$ 一个周期内的图象。',
            list: [
              '令 $X=2x+\\dfrac{\\pi}{6}$，先取 $X$ 的五个关键值 $0$、$\\dfrac{\\pi}{2}$、$\\pi$、$\\dfrac{3\\pi}{2}$、$2\\pi$。',
              '由 $x=\\dfrac{X-\\frac{\\pi}{6}}{2}$ 算出对应横坐标：$-\\dfrac{\\pi}{12}$、$\\dfrac{\\pi}{6}$、$\\dfrac{5\\pi}{12}$、$\\dfrac{2\\pi}{3}$、$\\dfrac{11\\pi}{12}$。',
              '对应的纵坐标为 $0$、$2$、$0$、$-2$、$0$。',
              '描出这五个点 $\\left(-\\dfrac{\\pi}{12},0\\right)$、$\\left(\\dfrac{\\pi}{6},2\\right)$、$\\left(\\dfrac{5\\pi}{12},0\\right)$、$\\left(\\dfrac{2\\pi}{3},-2\\right)$、$\\left(\\dfrac{11\\pi}{12},0\\right)$，用光滑曲线连接，即得一个周期的图象。'
            ],
            note: '五个点的横坐标依次相差 $\\dfrac{T}{4}=\\dfrac{\\pi}{4}$，这是检查计算是否出错的好办法。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'tangent-graph', kind: '性质', title: '正切函数 $y=\\tan x$ 的图象与性质',
        tags: ['正切函数', '正切曲线', '渐近线', '周期', '奇函数'],
        sections: [
          { label: '定义', text: '对于 $x\\ne k\\pi+\\dfrac{\\pi}{2}$（$k\\in\\mathbf{Z}$），$y=\\tan x=\\dfrac{\\sin x}{\\cos x}$，所以正切函数的定义域为',
            display: '\\left\\{x\\mid x\\ne k\\pi+\\frac{\\pi}{2},\\ k\\in\\mathbf{Z}\\right\\}' },
          { label: '性质', ordered: false, list: [
              '定义域 $\\left\\{x\\mid x\\ne k\\pi+\\dfrac{\\pi}{2},k\\in\\mathbf{Z}\\right\\}$，值域 $\\mathbf{R}$——图象向上向下都无限延伸；',
              '最小正周期 $T=\\pi$（比正弦、余弦的周期小一半）；',
              '是奇函数，图象关于原点对称；',
              '在每一个区间 $\\left(k\\pi-\\dfrac{\\pi}{2},k\\pi+\\dfrac{\\pi}{2}\\right)$（$k\\in\\mathbf{Z}$）内单调递增；',
              '直线 $x=k\\pi+\\dfrac{\\pi}{2}$ 是图象的渐近线，图象无限接近但永不相交。'
            ] },
          { label: '动画 · 正切曲线与渐近线',
            text: '拖动 $x_{0}$：$\\tan x$ 在每个区间内单调递增，且关于原点对称，虚线是它的渐近线。',
            anim: {
              bounds: [-4.8, 4.8, -6.5, 6.5], equal: false, aspect: 0.78, duration: 10, pad: 24,
              params: [{ key: 'x0', label: 'x₀ =', value: 0.9, min: -4.4, max: 4.4, step: 0.02 }],
              steps: [
                { at: 0, text: '在 $\\left(-\\dfrac{\\pi}{2},\\dfrac{\\pi}{2}\\right)$ 内画出正切曲线：过原点，单调递增，向上向下无限延伸' },
                { at: 0.32, text: '把这一段向左右平移 $\\pi$ 的整数倍，得到整个定义域上的图象——最小正周期 $T=\\pi$' },
                { at: 0.60, text: '直线 $x=k\\pi+\\dfrac{\\pi}{2}$ 是渐近线：曲线无限接近它，却永远不相交' },
                { at: 0.84, text: '$\\tan(-x)=\\dfrac{\\sin(-x)}{\\cos(-x)}=\\dfrac{-\\sin x}{\\cos x}=-\\tan x$，所以图象关于原点对称' }
              ],
              items: [
                { type: 'grid', step: 1, color: 'line', alpha: 0.2 },
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y' },
                { type: 'plot', fn: 'abs(x)<1.5 ? tan(x) : NaN', color: 'acc', width: 2.6, draw: [0.04, 0.30] },
                { type: 'plot', fn: 'abs(mod(x+PI/2,PI)-PI/2)<1.45 ? tan(x) : NaN', color: 'acc', width: 2.6, from: 0.32, draw: [0.32, 0.56] },
                { type: 'polygon', pts: [['PI/2', -6.5], ['PI/2', 6.5]], close: false, color: 'warn', width: 1.4, dash: '7 5', from: 0.60 },
                { type: 'polygon', pts: [['-PI/2', -6.5], ['-PI/2', 6.5]], close: false, color: 'warn', width: 1.4, dash: '7 5', from: 0.60 },
                { type: 'polygon', pts: [['3*PI/2', -6.5], ['3*PI/2', 6.5]], close: false, color: 'warn', width: 1.4, dash: '7 5', from: 0.60 },
                { type: 'polygon', pts: [['-3*PI/2', -6.5], ['-3*PI/2', 6.5]], close: false, color: 'warn', width: 1.4, dash: '7 5', from: 0.60 },
                { type: 'text', p: ['PI/2', 5.6], text: '$x=\\dfrac{\\pi}{2}$', color: 'warn', size: 13, dx: 8, align: 'left', from: 0.60 },
                { type: 'point', p: ['x0', 'tan(x0)'], color: 'pink', r: 5, from: 0.84 },
                { type: 'point', p: ['-x0', '-tan(x0)'], color: 'pink', r: 5, from: 0.84 },
                { type: 'polygon', pts: [['x0', 'tan(x0)'], ['-x0', '-tan(x0)']], close: false, color: 'pink', width: 1.4, dash: '6 4', from: 0.84 },
                { type: 'text', p: [4.7, 5.9], text: '$y=\\tan x$', color: 'acc', size: 15, align: 'right', from: 0.04 },
                { type: 'text', p: [-4.55, -6.05], dyn: 'tan(x0)', prefix: '$\\tan(x_{0})=$', digits: 3, color: 'pink', size: 13.5, align: 'left', from: 0.84 }
              ],
              caption: '正切曲线由无穷多段形状相同的「分支」组成，每一支都在区间 $\\left(k\\pi-\\dfrac{\\pi}{2},k\\pi+\\dfrac{\\pi}{2}\\right)$ 内单调递增。'
            } },
          { label: '证明 · 奇偶性与单调性', ordered: true, list: [
              '定义域关于原点对称。设 $x\\ne k\\pi+\\dfrac{\\pi}{2}$，则 $-x\\ne k\\pi+\\dfrac{\\pi}{2}$，且 $\\tan(-x)=\\dfrac{\\sin(-x)}{\\cos(-x)}=\\dfrac{-\\sin x}{\\cos x}=-\\tan x$，所以 $y=\\tan x$ 是奇函数。',
              '设 $-\\dfrac{\\pi}{2}<x_{1}<x_{2}<\\dfrac{\\pi}{2}$，则 $0<x_{2}-x_{1}<\\pi$，且 $\\cos x_{1}>0$，$\\cos x_{2}>0$。',
              '$\\tan x_{2}-\\tan x_{1}=\\dfrac{\\sin x_{2}}{\\cos x_{2}}-\\dfrac{\\sin x_{1}}{\\cos x_{1}}=\\dfrac{\\sin x_{2}\\cos x_{1}-\\cos x_{2}\\sin x_{1}}{\\cos x_{1}\\cos x_{2}}=\\dfrac{\\sin(x_{2}-x_{1})}{\\cos x_{1}\\cos x_{2}}$。',
              '因为 $0<x_{2}-x_{1}<\\pi$，所以 $\\sin(x_{2}-x_{1})>0$；又分母 $\\cos x_{1}\\cos x_{2}>0$，所以 $\\tan x_{2}-\\tan x_{1}>0$，即 $\\tan x$ 在 $\\left(-\\dfrac{\\pi}{2},\\dfrac{\\pi}{2}\\right)$ 内单调递增。',
              '由周期性，$\\tan x$ 在每一个区间 $\\left(k\\pi-\\dfrac{\\pi}{2},k\\pi+\\dfrac{\\pi}{2}\\right)$（$k\\in\\mathbf{Z}$）内都单调递增。'
            ],
            qa: '注意：$y=\\tan x$ 在整个定义域上不是增函数。例如 $-\\dfrac{\\pi}{4}<\\dfrac{\\pi}{4}$，但两个区间并不连续，不能直接比较。' },
          { label: '例题', text: '求 $y=\\tan\\left(2x-\\dfrac{\\pi}{3}\\right)$ 的定义域、最小正周期与单调递增区间。',
            list: [
              '由 $2x-\\dfrac{\\pi}{3}\\ne k\\pi+\\dfrac{\\pi}{2}$ 得 $x\\ne\\dfrac{k\\pi}{2}+\\dfrac{5\\pi}{12}$，所以定义域为 $\\left\\{x\\mid x\\ne\\dfrac{k\\pi}{2}+\\dfrac{5\\pi}{12},k\\in\\mathbf{Z}\\right\\}$。',
              '最小正周期 $T=\\dfrac{\\pi}{2}$。',
              '令 $k\\pi-\\dfrac{\\pi}{2}<2x-\\dfrac{\\pi}{3}<k\\pi+\\dfrac{\\pi}{2}$，解得 $\\dfrac{k\\pi}{2}-\\dfrac{\\pi}{12}<x<\\dfrac{k\\pi}{2}+\\dfrac{5\\pi}{12}$，',
              '所以单调递增区间为 $\\left(\\dfrac{k\\pi}{2}-\\dfrac{\\pi}{12},\\dfrac{k\\pi}{2}+\\dfrac{5\\pi}{12}\\right)$（$k\\in\\mathbf{Z}$）。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'double-angle', kind: '公式', title: '二倍角公式',
        tags: ['二倍角', '三角恒等变换', '降幂公式', '半角公式'],
        sections: [
          { label: '公式', display: '\\begin{aligned}\\sin 2\\alpha&=2\\sin\\alpha\\cos\\alpha\\\\ \\cos 2\\alpha&=\\cos^{2}\\alpha-\\sin^{2}\\alpha=1-2\\sin^{2}\\alpha=2\\cos^{2}\\alpha-1\\\\ \\tan 2\\alpha&=\\frac{2\\tan\\alpha}{1-\\tan^{2}\\alpha}\\end{aligned}' },
          { label: '证明 · 在和角公式中令 β = α',
            text: '在和角公式 $\\sin(\\alpha+\\beta)=\\sin\\alpha\\cos\\beta+\\cos\\alpha\\sin\\beta$ 中令 $\\beta=\\alpha$：',
            ordered: true, list: [
              '$\\sin 2\\alpha=\\sin\\alpha\\cos\\alpha+\\cos\\alpha\\sin\\alpha=2\\sin\\alpha\\cos\\alpha$。',
              '在 $\\cos(\\alpha+\\beta)=\\cos\\alpha\\cos\\beta-\\sin\\alpha\\sin\\beta$ 中令 $\\beta=\\alpha$，得 $\\cos 2\\alpha=\\cos^{2}\\alpha-\\sin^{2}\\alpha$。',
              '由平方关系 $\\sin^{2}\\alpha=1-\\cos^{2}\\alpha$ 代入，得 $\\cos 2\\alpha=2\\cos^{2}\\alpha-1$；由 $\\cos^{2}\\alpha=1-\\sin^{2}\\alpha$ 代入，得 $\\cos 2\\alpha=1-2\\sin^{2}\\alpha$。',
              '在 $\\tan(\\alpha+\\beta)=\\dfrac{\\tan\\alpha+\\tan\\beta}{1-\\tan\\alpha\\tan\\beta}$ 中令 $\\beta=\\alpha$，得 $\\tan 2\\alpha=\\dfrac{2\\tan\\alpha}{1-\\tan^{2}\\alpha}$。'
            ],
            note: '正切二倍角公式要求 $\\alpha\\ne\\dfrac{\\pi}{2}+k\\pi$ 且 $2\\alpha\\ne\\dfrac{\\pi}{2}+k\\pi$，即 $\\alpha\\ne\\dfrac{\\pi}{4}+\\dfrac{k\\pi}{2}$（$k\\in\\mathbf{Z}$）。' },
          { label: '推论 · 降幂与半角', ordered: false, list: [
              '降幂公式：$\\sin^{2}\\alpha=\\dfrac{1-\\cos 2\\alpha}{2}$，$\\cos^{2}\\alpha=\\dfrac{1+\\cos 2\\alpha}{2}$；',
              '半角公式：$\\sin\\dfrac{\\alpha}{2}=\\pm\\sqrt{\\dfrac{1-\\cos\\alpha}{2}}$，$\\cos\\dfrac{\\alpha}{2}=\\pm\\sqrt{\\dfrac{1+\\cos\\alpha}{2}}$（符号由 $\\dfrac{\\alpha}{2}$ 所在象限决定）；',
              '万能公式：$\\sin 2\\alpha=\\dfrac{2\\tan\\alpha}{1+\\tan^{2}\\alpha}$，$\\cos 2\\alpha=\\dfrac{1-\\tan^{2}\\alpha}{1+\\tan^{2}\\alpha}$。'
            ] },
          { label: '例题', text: '（1）已知 $\\sin\\alpha=\\dfrac{3}{5}$，$\\alpha\\in\\left(\\dfrac{\\pi}{2},\\pi\\right)$，求 $\\sin 2\\alpha$、$\\cos 2\\alpha$；（2）求 $\\dfrac{1}{\\sin 10^\\circ}-\\dfrac{\\sqrt{3}}{\\cos 10^\\circ}$。',
            list: [
              '（1）因为 $\\alpha$ 是第二象限角，$\\cos\\alpha=-\\sqrt{1-\\sin^{2}\\alpha}=-\\dfrac{4}{5}$，',
              '所以 $\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha=2\\times\\dfrac{3}{5}\\times\\left(-\\dfrac{4}{5}\\right)=-\\dfrac{24}{25}$；',
              '$\\cos 2\\alpha=1-2\\sin^{2}\\alpha=1-2\\times\\dfrac{9}{25}=\\dfrac{7}{25}$。',
              '（2）原式 $=\\dfrac{\\cos 10^\\circ-\\sqrt{3}\\sin 10^\\circ}{\\sin 10^\\circ\\cos 10^\\circ}=\\dfrac{2\\cos 70^\\circ}{\\dfrac{1}{2}\\sin 20^\\circ}=\\dfrac{2\\sin 20^\\circ}{\\dfrac{1}{2}\\sin 20^\\circ}=4$。'
            ],
            note: '第（2）题的关键是「通分后凑二倍角」：$\\cos 10^\\circ-\\sqrt{3}\\sin 10^\\circ=2\\left(\\dfrac{1}{2}\\cos 10^\\circ-\\dfrac{\\sqrt{3}}{2}\\sin 10^\\circ\\right)=2\\sin(30^\\circ-10^\\circ)$。' }
        ]
      }

      ]
    }

    ]
  }]
});

