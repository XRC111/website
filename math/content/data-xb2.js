/* ==========================================================================
   data-xb2.js —— 选择性必修 第二册：数列 / 一元函数的导数及其应用
   ========================================================================== */
window.MATH_DATA_PARTS = window.MATH_DATA_PARTS || [];
window.MATH_DATA_PARTS.push({
  books: [{
    id: 'xb2',
    title: '选择性必修 第二册',
    subtitle: '数列 · 一元函数的导数及其应用',
    chapters: [

    /* ==================================================================== */
    {
      id: 'x2-4', no: '第四章', title: '数列',
      blocks: [
      {
        id: 'arith-def', kind: '定义', title: '等差数列的定义与通项公式 $a_n=a_1+(n-1)d$',
        tags: ['数列', '等差数列', '公差', '通项公式', '一次函数'],
        sections: [
          { label: '定义', text: '一般地，如果一个数列从第 $2$ 项起，每一项与它的前一项的差都等于同一个常数，那么这个数列叫做**等差数列**，这个常数叫做等差数列的**公差**，通常用字母 $d$ 表示。',
            display: 'a_{n+1}-a_n=d\\quad(n\\in\\mathbf{N}^{*})',
            note: '公差 $d$ 可以为正、为负，也可以为 $0$：$d>0$ 时数列递增，$d<0$ 时数列递减，$d=0$ 时是常数列。' },
          { label: '定理 · 通项公式', text: '若等差数列 $\\{a_n\\}$ 的首项为 $a_1$，公差为 $d$，则对任意 $n\\in\\mathbf{N}^{*}$ 都有',
            display: 'a_n=a_1+(n-1)d' },
          { label: '证明 · 累加法', ordered: true, list: [
              '由定义，对任意 $n\\in\\mathbf{N}^{*}$ 都有 $a_{n+1}-a_n=d$。',
              '把 $n-1$ 个差式依次写出：$a_2-a_1=d$，$a_3-a_2=d$，$\\cdots$，$a_n-a_{n-1}=d$。',
              '将上面 $n-1$ 个等式的左右两边分别相加。左边相邻两项一正一负相互抵消，只剩 $a_n-a_1$；右边是 $n-1$ 个 $d$ 的和，即 $(n-1)d$。',
              '所以 $a_n-a_1=(n-1)d$，即 $a_n=a_1+(n-1)d$。'
            ],
            qa: '要点：$a_n=a_1+(n-1)d$ 可整理成 $a_n=dn+(a_1-d)$。当 $d\\ne 0$ 时，$a_n$ 是 $n$ 的一次函数，点 $(n,a_n)$ 都落在直线 $y=dx+(a_1-d)$ 上。' },
          { label: '动画 · 通项公式的点列',
            text: '拖动参数 $a_1$ 与 $d$，观察每一项都比前一项多出同一个 $d$，而点 $(n,a_n)$ 始终在同一条直线上。',
            anim: {
              bounds: [-0.7, 5.9, -1.1, 8.6], equal: false, aspect: 0.68, duration: 9, pad: 30,
              params: [
                { key: 'a1', label: 'a₁', value: 0.8, min: 0.4, max: 1.6, step: 0.05 },
                { key: 'd', label: 'd', value: 1.2, min: 0.4, max: 1.4, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '从首项 $a_1$ 出发，每一项都比前一项多一个 $d$' },
                { at: 0.22, text: '第 $n$ 项 $=$ 首项加上 $(n-1)$ 个公差：$a_n=a_1+(n-1)d$' },
                { at: 0.50, text: '把点 $(n,a_n)$ 描出来，它们落在同一条直线上' },
                { at: 0.78, text: '所以 $a_n=dn+(a_1-d)$ 是 $n$ 的一次函数（$d\\ne 0$）' }
              ],
              items: [
                { type: 'axes', ticks: true, step: 1, xlabel: 'n', ylab: 'a', color: 'dim' },
                { type: 'polygon', pts: [[1, 'a1'], [2, 'a1']], color: 'dim', width: 1.3, dash: '5 4', from: 0.22, to: 0.46 },
                { type: 'polygon', pts: [[2, 'a1'], [2, 'a1+d']], color: 'warn', width: 2.6, from: 0.22, to: 0.46 },
                { type: 'text', p: [2.12, 'a1+d/2'], text: '$d$', color: 'warn', size: 14, align: 'left', from: 0.24, to: 0.46 },
                { type: 'point', p: [1, 'a1'], color: 'acc', r: 4.5, label: '$a_1$', labelOffset: [11, 12], from: 0.06 },
                { type: 'point', p: [2, 'a1+d'], color: 'acc', r: 4.5, label: '$a_2$', labelOffset: [11, 12], from: 0.12 },
                { type: 'point', p: [3, 'a1+2*d'], color: 'acc', r: 4.5, label: '$a_3$', labelOffset: [11, 12], from: 0.18 },
                { type: 'point', p: [4, 'a1+3*d'], color: 'acc', r: 4.5, label: '$a_4$', labelOffset: [11, 12], from: 0.24 },
                { type: 'point', p: [5, 'a1+4*d'], color: 'acc', r: 4.5, label: '$a_5$', labelOffset: [11, 12], from: 0.30 },
                { type: 'polygon', pts: [[0.78, 'a1-0.22*d'], [5.55, 'a1+4.55*d']], color: 'warn', width: 1.8, dash: '7 5', draw: [0.50, 0.80] },
                { type: 'text', p: [3.0, 7.9], text: '$a_n=a_1+(n-1)d$', color: 'warn', size: 17, from: 0.50 },
                { type: 'text', p: [-0.55, -0.8], dyn: 'a1', prefix: '$a_1=$', color: 'acc', size: 13, align: 'left', from: 0 },
                { type: 'text', p: [1.6, -0.8], dyn: 'd', prefix: '$d=$', color: 'warn', size: 13, align: 'left', from: 0 }
              ],
              caption: '等差数列的通项是 $n$ 的一次函数，图像是一条直线上的一串离散点。'
            } },
          { label: '常用变形', ordered: false, list: [
              '$a_n=a_m+(n-m)d$（$m,n\\in\\mathbf{N}^{*}$）；',
              '$d=\\dfrac{a_n-a_m}{n-m}\\ (n\\ne m)$；',
              '若 $m+n=p+q$，则 $a_m+a_n=a_p+a_q$。'
            ] },
          { label: '例题', text: '已知等差数列 $\\{a_n\\}$ 中 $a_3=7$，$a_7=19$，求 $a_1$、$d$ 与 $a_{20}$。',
            list: [
              '由 $a_7=a_3+(7-3)d$ 得 $19=7+4d$，所以 $d=3$。',
              '再由 $a_3=a_1+2d$ 得 $a_1=7-2\\times 3=1$。',
              '所以 $a_{20}=a_1+19d=1+19\\times 3=58$。'
            ],
            note: '「知三求二」：$a_1$、$d$、$n$、$a_n$、$S_n$ 中已知任意三个可求另外两个。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'arith-sum', kind: '公式', title: '等差数列前 $n$ 项和公式 $S_n=\\dfrac{n(a_1+a_n)}{2}$',
        tags: ['数列', '等差数列', '前n项和', '倒序相加法'],
        sections: [
          { label: '公式', text: '设等差数列 $\\{a_n\\}$ 的首项为 $a_1$，公差为 $d$，前 $n$ 项和为 $S_n$，则',
            display: 'S_n=\\dfrac{n(a_1+a_n)}{2}=na_1+\\dfrac{n(n-1)}{2}d' },
          { label: '证明 · 倒序相加法', ordered: true, list: [
              '把 $S_n$ 按顺序写一遍：$S_n=a_1+a_2+a_3+\\cdots+a_n$。 ①',
              '再把 $S_n$ 倒过来写一遍：$S_n=a_n+a_{n-1}+a_{n-2}+\\cdots+a_1$。 ②',
              '① $+$ ②，左边得 $2S_n$；右边按「列」相加，得到 $n$ 组：$(a_1+a_n)+(a_2+a_{n-1})+\\cdots+(a_n+a_1)$。',
              '由等差数列的性质，下标和相等则对应项的和相等：$a_1+a_n=a_2+a_{n-1}=a_3+a_{n-2}=\\cdots=a_n+a_1$。',
              '所以 $2S_n=n(a_1+a_n)$，两边同除以 $2$ 得 $S_n=\\dfrac{n(a_1+a_n)}{2}$。',
              '把 $a_n=a_1+(n-1)d$ 代入，得 $S_n=\\dfrac{n\\left[a_1+a_1+(n-1)d\\right]}{2}=na_1+\\dfrac{n(n-1)}{2}d$。'
            ],
            qa: '倒序相加法的关键：正着写一遍、倒着写一遍，让每一列的和都相同，从而把「求和」变成「乘法」。' },
          { label: '动画 · 倒序相加（拼成矩形）',
            text: '蓝色阶梯是 $S_n$，绿色阶梯是把 $a_n,a_{n-1},\\cdots,a_1$ 倒着叠上去。每一列的高都等于 $a_1+a_n$，于是两个阶梯正好拼成一个矩形。',
            anim: {
              bounds: [-0.6, 6.8, -1.0, 9.0], equal: false, aspect: 0.80, duration: 11, pad: 26,
              params: [
                { key: 'a1', label: 'a₁', value: 1, min: 0.6, max: 1.4, step: 0.05 },
                { key: 'd', label: 'd', value: 1, min: 0.6, max: 1.0, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '蓝色阶梯：$S_n=a_1+a_2+\\cdots+a_n$，第 $k$ 级的高是 $a_k$（以 $n=6$ 为例）' },
                { at: 0.32, text: '绿色阶梯把 $a_n,a_{n-1},\\cdots,a_1$ 倒着叠上去' },
                { at: 0.62, text: '每一列的高都是 $a_k+a_{7-k}=a_1+a_6$，$6$ 列完全相同' },
                { at: 0.85, text: '拼成矩形：$2S_n=n(a_1+a_n)$，即 $S_n=\\dfrac{n(a_1+a_n)}{2}$' }
              ],
              items: [
                { type: 'axes', ticks: false, xlabel: 'n', ylab: 'a', color: 'dim' },
                { type: 'polygon', pts: [[0, 0], [1, 0], [1, 'a1'], [0, 'a1']], close: true, fill: 'acc', fillAlpha: 0.32, color: 'acc', width: 1.4, from: 0.04 },
                { type: 'polygon', pts: [[1, 0], [2, 0], [2, 'a1+d'], [1, 'a1+d']], close: true, fill: 'acc', fillAlpha: 0.32, color: 'acc', width: 1.4, from: 0.068 },
                { type: 'polygon', pts: [[2, 0], [3, 0], [3, 'a1+2*d'], [2, 'a1+2*d']], close: true, fill: 'acc', fillAlpha: 0.32, color: 'acc', width: 1.4, from: 0.096 },
                { type: 'polygon', pts: [[3, 0], [4, 0], [4, 'a1+3*d'], [3, 'a1+3*d']], close: true, fill: 'acc', fillAlpha: 0.32, color: 'acc', width: 1.4, from: 0.124 },
                { type: 'polygon', pts: [[4, 0], [5, 0], [5, 'a1+4*d'], [4, 'a1+4*d']], close: true, fill: 'acc', fillAlpha: 0.32, color: 'acc', width: 1.4, from: 0.152 },
                { type: 'polygon', pts: [[5, 0], [6, 0], [6, 'a1+5*d'], [5, 'a1+5*d']], close: true, fill: 'acc', fillAlpha: 0.32, color: 'acc', width: 1.4, from: 0.18 },
                { type: 'polygon', pts: [[0, 'a1'], [1, 'a1'], [1, 'a1+5*d'], [0, 'a1+5*d']], close: true, fill: 'acc2', fillAlpha: 0.32, color: 'acc2', width: 1.4, from: 0.34 },
                { type: 'polygon', pts: [[1, 'a1+d'], [2, 'a1+d'], [2, 'a1+5*d'], [1, 'a1+5*d']], close: true, fill: 'acc2', fillAlpha: 0.32, color: 'acc2', width: 1.4, from: 0.368 },
                { type: 'polygon', pts: [[2, 'a1+2*d'], [3, 'a1+2*d'], [3, 'a1+5*d'], [2, 'a1+5*d']], close: true, fill: 'acc2', fillAlpha: 0.32, color: 'acc2', width: 1.4, from: 0.396 },
                { type: 'polygon', pts: [[3, 'a1+3*d'], [4, 'a1+3*d'], [4, 'a1+5*d'], [3, 'a1+5*d']], close: true, fill: 'acc2', fillAlpha: 0.32, color: 'acc2', width: 1.4, from: 0.424 },
                { type: 'polygon', pts: [[4, 'a1+4*d'], [5, 'a1+4*d'], [5, 'a1+5*d'], [4, 'a1+5*d']], close: true, fill: 'acc2', fillAlpha: 0.32, color: 'acc2', width: 1.4, from: 0.452 },
                { type: 'polygon', pts: [[5, 'a1+5*d'], [6, 'a1+5*d'], [6, 'a1+5*d'], [5, 'a1+5*d']], close: true, fill: 'acc2', fillAlpha: 0.32, color: 'acc2', width: 1.4, from: 0.48 },
                { type: 'polygon', pts: [[0, 0], [6, 0], [6, 'a1+5*d'], [0, 'a1+5*d']], close: true, color: 'warn', width: 2, draw: [0.62, 0.86] },
                { type: 'dimension', p1: [6, 0], p2: [6, 'a1+5*d'], offset: -0.45, color: 'warn', text: '$a_1+a_6$', textOffset: -14, from: 0.62 },
                { type: 'text', p: [0.5, -0.55], text: '$a_1$', color: 'acc', size: 12, from: 0.04 },
                { type: 'text', p: [1.5, -0.55], text: '$a_2$', color: 'acc', size: 12, from: 0.068 },
                { type: 'text', p: [2.5, -0.55], text: '$a_3$', color: 'acc', size: 12, from: 0.096 },
                { type: 'text', p: [3.5, -0.55], text: '$a_4$', color: 'acc', size: 12, from: 0.124 },
                { type: 'text', p: [4.5, -0.55], text: '$a_5$', color: 'acc', size: 12, from: 0.152 },
                { type: 'text', p: [5.5, -0.55], text: '$a_6$', color: 'acc', size: 12, from: 0.18 },
                { type: 'text', p: [3, 8.45], text: '$S_n=a_1+a_2+\\cdots+a_n$（蓝色阶梯）', color: 'acc', size: 15, from: 0.04, to: 0.32 },
                { type: 'text', p: [3, 8.45], text: '倒序 $a_n+a_{n-1}+\\cdots+a_1$（绿色阶梯）', color: 'acc2', size: 15, from: 0.32, to: 0.62 },
                { type: 'text', p: [3, 8.45], text: '$2S_n=n(a_1+a_n)$', color: 'warn', size: 18, from: 0.62 },
                { type: 'text', p: [-0.55, -0.55], dyn: 'd', prefix: '$d=$', color: 'warn', size: 12, align: 'left', from: 0 }
              ],
              caption: '倒序相加法的本质：把两个「阶梯」拼成一个宽 $n$、高 $a_1+a_n$ 的矩形。'
            } },
          { label: '例题', text: '已知等差数列 $\\{a_n\\}$ 中 $a_1=3$，$d=2$，求 $S_{10}$。',
            list: [
              '先求第 $10$ 项：$a_{10}=a_1+9d=3+9\\times 2=21$。',
              '由求和公式 $S_{10}=\\dfrac{10(a_1+a_{10})}{2}=\\dfrac{10\\times(3+21)}{2}=120$。',
              '也可用另一形式：$S_{10}=10a_1+\\dfrac{10\\times 9}{2}d=30+90=120$，两式结果一致。'
            ] },
          { label: '两个公式的联系', ordered: false, list: [
              '$S_n=\\dfrac{n(a_1+a_n)}{2}$：已知首末两项时使用；',
              '$S_n=na_1+\\dfrac{n(n-1)}{2}d$：已知首项与公差时使用；',
              '当 $d\\ne 0$ 时 $S_n=\\dfrac{d}{2}n^{2}+\\left(a_1-\\dfrac{d}{2}\\right)n$ 是 $n$ 的二次函数（无常数项）。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'geom-def', kind: '定义', title: '等比数列的定义与通项公式 $a_n=a_1q^{n-1}$',
        tags: ['数列', '等比数列', '公比', '通项公式', '指数型'],
        sections: [
          { label: '定义', text: '一般地，如果一个数列从第 $2$ 项起，每一项与它的前一项的比都等于同一个常数，那么这个数列叫做**等比数列**，这个常数叫做等比数列的**公比**，通常用字母 $q$ 表示（$q\\ne 0$）。',
            display: '\\dfrac{a_{n+1}}{a_n}=q\\quad(q\\ne 0,\\ n\\in\\mathbf{N}^{*})',
            note: '由定义知等比数列的每一项都不为 $0$。当 $q>0$ 时各项同号；当 $q<0$ 时各项符号正负交替。' },
          { label: '定理 · 通项公式', text: '若等比数列 $\\{a_n\\}$ 的首项为 $a_1$，公比为 $q$，则',
            display: 'a_n=a_1q^{n-1}\\quad(n\\in\\mathbf{N}^{*})' },
          { label: '证明 · 累乘法', ordered: true, list: [
              '由定义，对任意 $n\\in\\mathbf{N}^{*}$ 都有 $\\dfrac{a_{n+1}}{a_n}=q$，即 $a_{n+1}=a_nq$。',
              '把 $n-1$ 个等式依次写出：$\\dfrac{a_2}{a_1}=q$，$\\dfrac{a_3}{a_2}=q$，$\\cdots$，$\\dfrac{a_n}{a_{n-1}}=q$。',
              '把这 $n-1$ 个等式的左右两边分别相乘。左边分子分母依次约去 $a_2,a_3,\\cdots,a_{n-1}$，只剩 $\\dfrac{a_n}{a_1}$；右边是 $n-1$ 个 $q$ 的积，即 $q^{n-1}$。',
              '所以 $\\dfrac{a_n}{a_1}=q^{n-1}$。因为 $a_1\\ne 0$，两边同乘 $a_1$ 得 $a_n=a_1q^{n-1}$。'
            ],
            qa: '要点：等比数列的通项 $a_n=a_1q^{n-1}$ 中 $q^{n-1}$ 是指数式，所以等比数列的增长（或衰减）速度远快于等差数列。' },
          { label: '动画 · 点列与指数曲线',
            text: '拖动参数 $q$，观察「每项乘同一个 $q$」的效果：点 $(n,a_n)$ 落在指数型曲线 $y=a_1q^{x-1}$ 上。',
            anim: {
              bounds: [-0.5, 5.9, -0.9, 10.0], equal: false, aspect: 0.70, duration: 9, pad: 28,
              params: [
                { key: 'a1', label: 'a₁', value: 1, min: 0.5, max: 1.6, step: 0.05 },
                { key: 'q', label: 'q', value: 1.5, min: 0.6, max: 1.5, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '从首项 $a_1$ 出发，每往后一项就乘一次公比 $q$' },
                { at: 0.26, text: '递推关系：$a_{n+1}=a_nq$，即 $a_{n+1}$ 是 $a_n$ 的 $q$ 倍' },
                { at: 0.52, text: '累乘得通项公式：$a_n=a_1q^{n-1}$' },
                { at: 0.78, text: '点 $(n,a_n)$ 落在「指数型」曲线 $y=a_1q^{x-1}$ 上' }
              ],
              items: [
                { type: 'axes', ticks: true, step: 1, xlabel: 'n', ylab: 'a', color: 'dim' },
                { type: 'polygon', pts: [[1, 'a1'], [2, 'a1']], color: 'dim', width: 1.3, dash: '5 4', from: 0.26, to: 0.50 },
                { type: 'polygon', pts: [[2, 'a1'], [2, 'a1*q']], color: 'warn', width: 2.6, from: 0.26, to: 0.50 },
                { type: 'text', p: [2.12, 'a1*(1+q)/2'], text: '$\\times q$', color: 'warn', size: 14, align: 'left', from: 0.28, to: 0.50 },
                { type: 'polygon', pts: [[1, 0], [1, 'a1']], color: 'dim', width: 1.2, dash: '4 4', from: 0.10 },
                { type: 'polygon', pts: [[2, 0], [2, 'a1*q']], color: 'dim', width: 1.2, dash: '4 4', from: 0.14 },
                { type: 'polygon', pts: [[3, 0], [3, 'a1*q*q']], color: 'dim', width: 1.2, dash: '4 4', from: 0.18 },
                { type: 'polygon', pts: [[4, 0], [4, 'a1*q*q*q']], color: 'dim', width: 1.2, dash: '4 4', from: 0.22 },
                { type: 'polygon', pts: [[5, 0], [5, 'a1*q*q*q*q']], color: 'dim', width: 1.2, dash: '4 4', from: 0.26 },
                { type: 'plot', fn: 'a1*pow(q,x-1)', color: 'warn', width: 2, dash: '7 5', draw: [0.52, 0.82] },
                { type: 'point', p: [1, 'a1'], color: 'acc', r: 4.5, label: '$a_1$', labelOffset: [11, 12], from: 0.08 },
                { type: 'point', p: [2, 'a1*q'], color: 'acc', r: 4.5, label: '$a_2$', labelOffset: [11, 12], from: 0.12 },
                { type: 'point', p: [3, 'a1*q*q'], color: 'acc', r: 4.5, label: '$a_3$', labelOffset: [11, 12], from: 0.16 },
                { type: 'point', p: [4, 'a1*q*q*q'], color: 'acc', r: 4.5, label: '$a_4$', labelOffset: [11, 12], from: 0.20 },
                { type: 'point', p: [5, 'a1*q*q*q*q'], color: 'acc', r: 4.5, label: '$a_5$', labelOffset: [11, 12], from: 0.24 },
                { type: 'text', p: [3.0, 9.4], text: '$a_n=a_1q^{n-1}$', color: 'warn', size: 17, from: 0.52 },
                { type: 'text', p: [3.0, 8.6], text: '点列落在 $y=a_1q^{x-1}$ 上', color: 'dim', size: 13, from: 0.78 },
                { type: 'text', p: [-0.45, -0.55], dyn: 'a1', prefix: '$a_1=$', color: 'acc', size: 13, align: 'left', from: 0 },
                { type: 'text', p: [1.7, -0.55], dyn: 'q', prefix: '$q=$', color: 'warn', size: 13, align: 'left', from: 0 }
              ],
              caption: '等比数列的通项是指数型：$q>1$ 时快速增长，$0<q<1$ 时快速衰减。'
            } },
          { label: '常用变形', ordered: false, list: [
              '$a_n=a_mq^{n-m}$（$m,n\\in\\mathbf{N}^{*}$）；',
              '$q^{n-m}=\\dfrac{a_n}{a_m}$，由两项即可求出公比；',
              '若 $m+n=p+q$，则 $a_ma_n=a_pa_q$。'
            ] },
          { label: '例题', text: '已知等比数列 $\\{a_n\\}$ 中 $a_2=6$，$a_5=48$，求 $a_1$ 与 $q$。',
            list: [
              '由 $a_5=a_2q^{5-2}=a_2q^{3}$ 得 $48=6q^{3}$，所以 $q^{3}=8$，$q=2$。',
              '再由 $a_2=a_1q$ 得 $a_1=\\dfrac{a_2}{q}=\\dfrac{6}{2}=3$。',
              '所以 $a_1=3$，$q=2$，通项为 $a_n=3\\times 2^{n-1}$。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'geom-sum', kind: '公式', title: '等比数列前 $n$ 项和公式（错位相减法）',
        tags: ['数列', '等比数列', '前n项和', '错位相减法', '分类讨论'],
        sections: [
          { label: '公式', text: '设等比数列 $\\{a_n\\}$ 的首项为 $a_1$，公比为 $q$，前 $n$ 项和为 $S_n$，则',
            display: 'S_n=\\begin{cases}na_1, & q=1 \\\\ \\dfrac{a_1(1-q^{n})}{1-q}=\\dfrac{a_1(q^{n}-1)}{q-1}, & q\\ne 1\\end{cases}' },
          { label: '证明 · 错位相减法', ordered: true, list: [
              '当 $q=1$ 时，数列是常数列 $a_1,a_1,a_1,\\cdots$，所以 $S_n=na_1$。',
              '当 $q\\ne 1$ 时，先写出 $S_n=a_1+a_1q+a_1q^{2}+\\cdots+a_1q^{n-1}$。 ①',
              '① 式两边同乘 $q$，得 $qS_n=a_1q+a_1q^{2}+a_1q^{3}+\\cdots+a_1q^{n}$。 ②',
              '把 ① 与 ② 错开一位相减（① $-$ ②）：右边同次幂的项 $a_1q,a_1q^{2},\\cdots,a_1q^{n-1}$ 两两抵消。',
              '只剩两头的项：$S_n-qS_n=a_1-a_1q^{n}$，即 $(1-q)S_n=a_1(1-q^{n})$。',
              '因为 $q\\ne 1$，所以 $1-q\\ne 0$，两边同除以 $1-q$ 得 $S_n=\\dfrac{a_1(1-q^{n})}{1-q}$。'
            ],
            qa: '错位相减法的关键：两边乘 $q$ 后「错开一位」再相减，让中间项整体抵消，只剩首尾两项。' },
          { label: '动画 · 错位相减',
            text: '上排是 $S_n$ 的各项，下排是 $qS_n$ 的各项，整体右移一格。同列相减，中间项全部抵消，只剩左上角的 $a_1$ 与右下角的 $a_1q^{n}$。',
            anim: {
              bounds: [-1.7, 6.7, -0.7, 5.2], equal: false, aspect: 0.68, duration: 12, pad: 24,
              params: [
                { key: 'a1', label: 'a₁', value: 1, min: 0.5, max: 2, step: 0.1 },
                { key: 'q', label: 'q', value: 1.5, min: 0.3, max: 1.8, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '上排写出 $S_n=a_1+a_1q+a_1q^{2}+\\cdots+a_1q^{n-1}$（以 $n=5$ 为例）' },
                { at: 0.28, text: '两边同乘 $q$：$qS_n=a_1q+a_1q^{2}+\\cdots+a_1q^{n}$，整体右移一格（错位）' },
                { at: 0.56, text: '同列相减：中间项 $a_1q,a_1q^{2},\\cdots,a_1q^{n-1}$ 两两抵消' },
                { at: 0.82, text: '只剩两头：$(1-q)S_n=a_1-a_1q^{n}$，即 $S_n=\\dfrac{a_1(1-q^{n})}{1-q}\\ (q\\ne 1)$' }
              ],
              items: [
                { type: 'polygon', pts: [[0, 3.0], [1, 3.0], [1, 3.7], [0, 3.7]], close: true, fill: 'acc', fillAlpha: 0.28, color: 'acc', width: 1.4, from: 0.05 },
                { type: 'polygon', pts: [[1, 3.0], [2, 3.0], [2, 3.7], [1, 3.7]], close: true, fill: 'acc', fillAlpha: 0.28, color: 'acc', width: 1.4, from: 0.08 },
                { type: 'polygon', pts: [[2, 3.0], [3, 3.0], [3, 3.7], [2, 3.7]], close: true, fill: 'acc', fillAlpha: 0.28, color: 'acc', width: 1.4, from: 0.11 },
                { type: 'polygon', pts: [[3, 3.0], [4, 3.0], [4, 3.7], [3, 3.7]], close: true, fill: 'acc', fillAlpha: 0.28, color: 'acc', width: 1.4, from: 0.14 },
                { type: 'polygon', pts: [[4, 3.0], [5, 3.0], [5, 3.7], [4, 3.7]], close: true, fill: 'acc', fillAlpha: 0.28, color: 'acc', width: 1.4, from: 0.17 },
                { type: 'polygon', pts: [[1, 1.7], [2, 1.7], [2, 2.4], [1, 2.4]], close: true, fill: 'acc2', fillAlpha: 0.28, color: 'acc2', width: 1.4, from: 0.28 },
                { type: 'polygon', pts: [[2, 1.7], [3, 1.7], [3, 2.4], [2, 2.4]], close: true, fill: 'acc2', fillAlpha: 0.28, color: 'acc2', width: 1.4, from: 0.31 },
                { type: 'polygon', pts: [[3, 1.7], [4, 1.7], [4, 2.4], [3, 2.4]], close: true, fill: 'acc2', fillAlpha: 0.28, color: 'acc2', width: 1.4, from: 0.34 },
                { type: 'polygon', pts: [[4, 1.7], [5, 1.7], [5, 2.4], [4, 2.4]], close: true, fill: 'acc2', fillAlpha: 0.28, color: 'acc2', width: 1.4, from: 0.37 },
                { type: 'polygon', pts: [[5, 1.7], [6, 1.7], [6, 2.4], [5, 2.4]], close: true, fill: 'acc2', fillAlpha: 0.28, color: 'acc2', width: 1.4, from: 0.40 },
                { type: 'text', p: [0.5, 3.35], text: '$a_1$', color: 'acc', size: 14, from: 0.05 },
                { type: 'text', p: [1.5, 3.35], text: '$a_1q$', color: 'acc', size: 14, from: 0.08 },
                { type: 'text', p: [2.5, 3.35], text: '$a_1q^{2}$', color: 'acc', size: 14, from: 0.11 },
                { type: 'text', p: [3.5, 3.35], text: '$a_1q^{3}$', color: 'acc', size: 14, from: 0.14 },
                { type: 'text', p: [4.5, 3.35], text: '$a_1q^{4}$', color: 'acc', size: 14, from: 0.17 },
                { type: 'text', p: [1.5, 2.05], text: '$a_1q$', color: 'acc2', size: 14, from: 0.28 },
                { type: 'text', p: [2.5, 2.05], text: '$a_1q^{2}$', color: 'acc2', size: 14, from: 0.31 },
                { type: 'text', p: [3.5, 2.05], text: '$a_1q^{3}$', color: 'acc2', size: 14, from: 0.34 },
                { type: 'text', p: [4.5, 2.05], text: '$a_1q^{4}$', color: 'acc2', size: 14, from: 0.37 },
                { type: 'text', p: [5.5, 2.05], text: '$a_1q^{5}$', color: 'acc2', size: 14, from: 0.40 },
                { type: 'text', p: [-1.6, 3.35], text: '$S_n=$', color: 'txt', size: 14, align: 'left', from: 0.05 },
                { type: 'text', p: [-1.6, 2.05], text: '$qS_n=$', color: 'txt', size: 14, align: 'left', from: 0.28 },
                { type: 'vector', p1: [-0.5, 2.05], p2: [1.0, 2.05], color: 'warn', width: 2, dash: '5 4',
                  label: '乘 $q$ 后整体右移一格', labelOffset: [0, -12],
                  alpha: 'min(step(t-0.28), step(0.55-t))' },
                { type: 'polygon', pts: [[1.5, 2.4], [1.5, 3.0]], color: 'warn', width: 1.8, dash: '5 4', from: 0.56, to: 0.82 },
                { type: 'polygon', pts: [[2.5, 2.4], [2.5, 3.0]], color: 'warn', width: 1.8, dash: '5 4', from: 0.56, to: 0.82 },
                { type: 'polygon', pts: [[3.5, 2.4], [3.5, 3.0]], color: 'warn', width: 1.8, dash: '5 4', from: 0.56, to: 0.82 },
                { type: 'polygon', pts: [[4.5, 2.4], [4.5, 3.0]], color: 'warn', width: 1.8, dash: '5 4', from: 0.56, to: 0.82 },
                { type: 'text', p: [3, 4.5], text: '同列相减，中间项整体抵消', color: 'warn', size: 13, from: 0.56, to: 0.82 },
                { type: 'polygon', pts: [[0, 3.0], [1, 3.0], [1, 3.7], [0, 3.7]], close: true, color: 'warn', width: 2.6, from: 0.82 },
                { type: 'polygon', pts: [[5, 1.7], [6, 1.7], [6, 2.4], [5, 2.4]], close: true, color: 'warn', width: 2.6, from: 0.82 },
                { type: 'text', p: [2.5, 0.75], text: '$(1-q)S_n=a_1-a_1q^{n}$', color: 'warn', size: 17, from: 0.82 },
                { type: 'text', p: [2.5, -0.25], dyn: 'a1*(1-pow(q,5))', prefix: '数值验证 $(1-q)S_5=a_1(1-q^{5})=$', color: 'dim', size: 13, from: 0.82 }
              ],
              caption: '错位相减是「乘公比、错一位、相减消项」三步：中间项全消，只剩首尾。'
            } },
          { label: '例题', text: '已知等比数列 $\\{a_n\\}$ 中 $a_1=2$，$q=3$，求 $S_5$。',
            list: [
              '因为 $q=3\\ne 1$，用公式 $S_n=\\dfrac{a_1(1-q^{n})}{1-q}$。',
              '代入得 $S_5=\\dfrac{2\\times(1-3^{5})}{1-3}=\\dfrac{2\\times(1-243)}{-2}=242$。',
              '直接相加验证：$2+6+18+54+162=242$，结果一致。'
            ],
            note: '使用公式前必须先判断 $q$ 是否为 $1$；含参数 $q$ 的题目一定要分类讨论。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'recurrence', kind: '定理', title: '由递推公式求通项公式（累加法 · 累乘法 · 构造法）',
        tags: ['数列', '递推公式', '累加法', '累乘法', '构造等比数列'],
        sections: [
          { label: '定义', text: '如果已知数列的第 $1$ 项（或前几项），且数列的任意一项 $a_n$ 与它的前一项 $a_{n-1}$（或前几项）之间的关系可以用一个公式来表示，那么这个公式叫做数列的**递推公式**。',
            note: '递推公式给出的是「相邻两项的传递关系」，通项公式给出的是「项与序号 $n$ 的直接关系」。' },
          { label: '三种常用模型', ordered: false, list: [
              '$a_{n+1}-a_n=f(n)$：用**累加法**，$a_n=a_1+\\sum_{k=1}^{n-1}f(k)$；',
              '$\\dfrac{a_{n+1}}{a_n}=f(n)$（且 $a_n\\ne 0$）：用**累乘法**，$a_n=a_1\\prod_{k=1}^{n-1}f(k)$；',
              '$a_{n+1}=pa_n+q$（$p\\ne 1$，$q\\ne 0$）：用**构造法**，转化为等比数列。'
            ] },
          { label: '证明 · 累加法', ordered: true, list: [
              '已知 $a_{n+1}-a_n=f(n)$，把 $k=1,2,\\cdots,n-1$ 代入，得 $n-1$ 个等式：$a_2-a_1=f(1)$，$a_3-a_2=f(2)$，$\\cdots$，$a_n-a_{n-1}=f(n-1)$。',
              '把这 $n-1$ 个等式左右分别相加，左边中间项两两抵消，只剩 $a_n-a_1$。',
              '右边是 $f(1)+f(2)+\\cdots+f(n-1)$，所以 $a_n=a_1+\\sum_{k=1}^{n-1}f(k)$。',
              '当 $f(n)$ 是等差数列或可求和的形式时，$\\sum_{k=1}^{n-1}f(k)$ 可以直接算出，从而得到通项公式。'
            ] },
          { label: '证明 · 构造法（$a_{n+1}=pa_n+q$）', ordered: true, list: [
              '设存在常数 $\\lambda$，使递推式能写成等比形式 $a_{n+1}+\\lambda=p(a_n+\\lambda)$。',
              '把右边展开：$a_{n+1}+\\lambda=pa_n+p\\lambda$，即 $a_{n+1}=pa_n+(p-1)\\lambda$。',
              '与已知的 $a_{n+1}=pa_n+q$ 比较系数，得 $(p-1)\\lambda=q$。因为 $p\\ne 1$，所以 $\\lambda=\\dfrac{q}{p-1}$。',
              '于是数列 $\\left\\{a_n+\\dfrac{q}{p-1}\\right\\}$ 是首项为 $a_1+\\dfrac{q}{p-1}$、公比为 $p$ 的等比数列。',
              '由等比数列通项公式得 $a_n+\\dfrac{q}{p-1}=\\left(a_1+\\dfrac{q}{p-1}\\right)p^{n-1}$，所以 $a_n=\\left(a_1+\\dfrac{q}{p-1}\\right)p^{n-1}-\\dfrac{q}{p-1}$。'
            ],
            qa: '口诀：$a_{n+1}=pa_n+q$ 型「加常数、凑等比」。常数取 $\\dfrac{q}{p-1}$，两边同时加它就得到公比为 $p$ 的等比数列。' },
          { label: '例题 1 · 累加法', text: '已知数列 $\\{a_n\\}$ 满足 $a_1=1$，$a_{n+1}=a_n+2n$，求 $a_n$。',
            list: [
              '由 $a_{n+1}-a_n=2n$，把 $k=1,2,\\cdots,n-1$ 代入并相加：$a_n-a_1=2\\times 1+2\\times 2+\\cdots+2(n-1)$。',
              '右边 $=2\\left[1+2+\\cdots+(n-1)\\right]=2\\times\\dfrac{(n-1)n}{2}=n(n-1)$。',
              '所以 $a_n=a_1+n(n-1)=1+n^{2}-n=n^{2}-n+1$。',
              '检验：$n=1$ 时 $a_1=1-1+1=1$，与已知相符。'
            ] },
          { label: '例题 2 · 构造法', text: '已知数列 $\\{a_n\\}$ 满足 $a_1=1$，$a_{n+1}=2a_n+3$，求 $a_n$。',
            list: [
              '这里 $p=2$，$q=3$，取 $\\lambda=\\dfrac{q}{p-1}=\\dfrac{3}{1}=3$。',
              '两边同时加 $3$：$a_{n+1}+3=2a_n+6=2(a_n+3)$。',
              '所以 $\\{a_n+3\\}$ 是首项 $a_1+3=4$、公比 $2$ 的等比数列，$a_n+3=4\\times 2^{n-1}=2^{n+1}$。',
              '所以 $a_n=2^{n+1}-3$。检验：$n=1$ 时 $a_1=2^{2}-3=1$，与已知相符。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'induction', kind: '定理', title: '数学归纳法',
        tags: ['数列', '数学归纳法', '归纳奠基', '归纳递推', '多米诺骨牌'],
        sections: [
          { label: '原理', text: '证明一个与正整数 $n$ 有关的命题，可按下列步骤进行：',
            list: [
              '**归纳奠基**：证明当 $n=n_0$（$n_0$ 是起始正整数，通常取 $1$）时命题成立；',
              '**归纳递推**：假设当 $n=k$（$k\\ge n_0$，$k\\in\\mathbf{N}^{*}$）时命题成立（称为**归纳假设**），证明当 $n=k+1$ 时命题也成立。',
              '完成了这两步，就可以断定命题对从 $n_0$ 开始的所有正整数 $n$ 都成立。'
            ],
            note: '直观理解：第 1 张骨牌会倒（奠基），且任意一张倒下都会带倒下一张（递推），于是所有骨牌都会倒。' },
          { label: '证明 · 用数学归纳法证明 $1+3+5+\\cdots+(2n-1)=n^{2}$', ordered: true, list: [
              '**归纳奠基**：当 $n=1$ 时，左边 $=1$，右边 $=1^{2}=1$，等式成立。',
              '**归纳递推**：假设当 $n=k$（$k\\in\\mathbf{N}^{*}$）时等式成立，即 $1+3+5+\\cdots+(2k-1)=k^{2}$。',
              '当 $n=k+1$ 时，左边 $=1+3+5+\\cdots+(2k-1)+\\left[2(k+1)-1\\right]$。',
              '由归纳假设，前 $k$ 项之和为 $k^{2}$，所以左边 $=k^{2}+(2k+1)$。',
              '因为 $k^{2}+2k+1=(k+1)^{2}$，所以左边 $=(k+1)^{2}=$ 右边，即 $n=k+1$ 时等式也成立。',
              '由归纳奠基与归纳递推可知，对一切 $n\\in\\mathbf{N}^{*}$，等式 $1+3+5+\\cdots+(2n-1)=n^{2}$ 都成立。'
            ],
            qa: '两步缺一不可：只奠基不递推，只能说明有限个情形成立；只递推不奠基，则可能「前提是假的」，整个推理没有起点。' },
          { label: '使用要点', ordered: false, list: [
              '在第二步中**必须使用归纳假设**，否则不是数学归纳法；',
              '从 $n=k$ 到 $n=k+1$ 的变形要有目标：先把 $n=k+1$ 的式子凑出 $n=k$ 的结构，再代入归纳假设；',
              '起始值不一定是 $1$：若命题只对 $n\\ge 5$ 成立，则归纳奠基要验证 $n=5$。'
            ] },
          { label: '例题', text: '用数学归纳法证明：对一切 $n\\ge 5$ 的正整数 $n$，都有 $2^{n}>n^{2}$。',
            list: [
              '**归纳奠基**：当 $n=5$ 时，$2^{5}=32$，$5^{2}=25$，$32>25$，不等式成立。',
              '**归纳递推**：假设当 $n=k$（$k\\ge 5$）时不等式成立，即 $2^{k}>k^{2}$。',
              '当 $n=k+1$ 时，$2^{k+1}=2\\times 2^{k}>2k^{2}$（用了归纳假设）。',
              '因为 $k\\ge 5$，所以 $k^{2}-2k-1=(k-1)^{2}-2\\ge 16-2>0$，即 $2k^{2}>(k+1)^{2}$。',
              '于是 $2^{k+1}>2k^{2}>(k+1)^{2}$，即 $n=k+1$ 时不等式也成立。',
              '由归纳奠基与归纳递推可知，对一切 $n\\ge 5$ 的正整数 $n$，都有 $2^{n}>n^{2}$。'
            ] }
        ]
      }
      ]
    },

    /* ==================================================================== */
    {
      id: 'x2-5', no: '第五章', title: '一元函数的导数及其应用',
      blocks: [
      {
        id: 'deriv-def', kind: '定义', title: '导数的定义与几何意义 $f\\prime(x_0)=\\lim_{\\Delta x\\to 0}\\dfrac{\\Delta y}{\\Delta x}$',
        tags: ['导数', '平均变化率', '瞬时变化率', '割线', '切线', '以直代曲'],
        sections: [
          { label: '定义 · 平均变化率', text: '设函数 $y=f(x)$ 在 $x_0$ 及其附近有定义。当自变量从 $x_0$ 变到 $x_0+\\Delta x$ 时，函数值的改变量为 $\\Delta y=f(x_0+\\Delta x)-f(x_0)$，比值 $\\dfrac{\\Delta y}{\\Delta x}$ 叫做函数 $f(x)$ 从 $x_0$ 到 $x_0+\\Delta x$ 的**平均变化率**。',
            display: '\\dfrac{\\Delta y}{\\Delta x}=\\dfrac{f(x_0+\\Delta x)-f(x_0)}{\\Delta x}' },
          { label: '定义 · 导数', text: '如果当 $\\Delta x\\to 0$ 时，$\\dfrac{\\Delta y}{\\Delta x}$ 无限趋近于一个确定的常数，那么这个常数就叫做函数 $y=f(x)$ 在 $x=x_0$ 处的**导数**，记作 $f\\prime(x_0)$ 或 $y\\prime|_{x=x_0}$，即',
            display: 'f\\prime(x_0)=\\lim_{\\Delta x\\to 0}\\dfrac{f(x_0+\\Delta x)-f(x_0)}{\\Delta x}',
            note: '另一种等价写法：$f\\prime(x_0)=\\lim_{x\\to x_0}\\dfrac{f(x)-f(x_0)}{x-x_0}$，只是把 $\\Delta x$ 换成了 $x-x_0$。' },
          { label: '几何意义', text: '函数 $y=f(x)$ 在点 $P(x_0,f(x_0))$ 处的导数的几何意义，就是曲线 $y=f(x)$ 在点 $P$ 处**切线的斜率**。',
            list: [
              '当 $\\Delta x\\ne 0$ 时，点 $Q(x_0+\\Delta x,f(x_0+\\Delta x))$ 在曲线上，直线 $PQ$ 是曲线的一条**割线**，它的斜率恰好是平均变化率 $\\dfrac{\\Delta y}{\\Delta x}$；',
              '当 $\\Delta x\\to 0$ 时，点 $Q$ 沿着曲线无限趋近于点 $P$，割线 $PQ$ 就无限趋近于过点 $P$ 的**切线** $PT$；',
              '所以割线斜率的极限就是切线的斜率：$k=f\\prime(x_0)$。'
            ] },
          { label: '切线方程', text: '曲线 $y=f(x)$ 在点 $(x_0,f(x_0))$ 处的切线方程为',
            display: 'y-f(x_0)=f\\prime(x_0)(x-x_0)',
            note: '区分两种说法：「在点 $P$ 处的切线」中 $P$ 一定是切点；「过点 $P$ 的切线」中 $P$ 可能不在曲线上，需要先设切点坐标 $(t,f(t))$，再解方程 $f\\prime(t)=\\dfrac{f(t)-y_P}{t-x_P}$。' },
          { label: '动画 · 割线趋近切线',
            text: '拖动参数 $\\Delta x$（即 $h$）从大到小，观察割线 $PQ$ 如何一点点「转」到切线 $PT$ 的位置，同时比较 $k_{PQ}$ 与 $f\\prime(x_0)$ 的数值。',
            anim: {
              bounds: [-0.9, 3.9, -0.9, 5.4], equal: false, aspect: 0.72, duration: 10, pad: 30,
              params: [
                { key: 'h', label: 'Δx =', value: 1.6, min: 0.05, max: 2.0, step: 0.05 },
                { key: 'x0', label: 'x₀ =', value: 1, min: 0.3, max: 2.2, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '在曲线 $y=f(x)$ 上取定点 $P(x_0,f(x_0))$ 与动点 $Q(x_0+\\Delta x,f(x_0+\\Delta x))$' },
                { at: 0.24, text: '割线 $PQ$ 的斜率就是平均变化率 $k_{PQ}=\\dfrac{\\Delta y}{\\Delta x}$' },
                { at: 0.55, text: '拖动参数 $\\Delta x$ 让它不断变小：点 $Q$ 沿曲线滑向点 $P$，割线跟着转动' },
                { at: 0.80, text: '当 $\\Delta x\\to 0$ 时割线趋于切线，$k_{PQ}\\to f\\prime(x_0)$，这就是导数的几何意义' }
              ],
              items: [
                { type: 'axes', ticks: true, step: 1, xlabel: 'x', ylab: 'y', color: 'dim' },
                { type: 'plot', fn: 'x*x/1.6', color: 'acc', width: 2.6, draw: [0.02, 0.24] },
                { type: 'text', p: [3.8, 3.55], text: '$y=f(x)$', color: 'acc', size: 15, align: 'right', from: 0.02 },
                { type: 'point', p: ['x0', 'x0*x0/1.6'], color: 'txt', r: 4.5, label: '$P$', labelOffset: [-6, -17], labelAlign: 'center', from: 0.06 },
                { type: 'point', p: ['x0+h', '(x0+h)*(x0+h)/1.6'], color: 'pink', r: 4.5, label: '$Q$', labelOffset: [11, -9], from: 0.10 },
                { type: 'polygon', pts: [['x0', 'x0*x0/1.6'], ['x0+h', '(x0+h)*(x0+h)/1.6']], color: 'pink', width: 2.4, from: 0.10, to: 0.74 },
                { type: 'polygon', pts: [['x0+h', 'x0*x0/1.6'], ['x0+h', '(x0+h)*(x0+h)/1.6']], color: 'dim', width: 1.4, dash: '5 4', from: 0.12, to: 0.74 },
                { type: 'polygon', pts: [['x0', 'x0*x0/1.6'], ['x0+h', 'x0*x0/1.6']], color: 'dim', width: 1.4, dash: '5 4', from: 0.12, to: 0.74 },
                { type: 'text', p: ['x0+h/2', 'x0*x0/1.6-0.42'], text: '$\\Delta x$', color: 'dim', size: 13, from: 0.14, to: 0.74 },
                { type: 'text', p: ['x0+h+0.10', 'x0*x0/1.6+((x0+h)*(x0+h)-x0*x0)/3.2'], text: '$\\Delta y$', color: 'dim', size: 13, align: 'left', from: 0.14, to: 0.74 },
                { type: 'polygon', pts: [['x0', 'x0*x0/1.6'], ['x0+0.4', '(x0+0.4)*(x0+0.4)/1.6']], color: 'acc2', width: 1.8, dash: '5 5', from: 0.55, to: 0.78 },
                { type: 'text', p: [1.85, 0.50], text: 'Δx 更小时的割线', color: 'acc2', size: 12, align: 'left', from: 0.55, to: 0.78 },
                { type: 'line', p1: ['x0', 'x0*x0/1.6'], p2: ['x0+1.5', 'x0*x0/1.6+1.5*2*x0/1.6'], color: 'warn', width: 2.2, from: 0.78 },
                { type: 'text', p: [3.8, 4.75], text: '切线 $PT$ 的斜率 $k=f\\prime(x_0)$', color: 'warn', size: 14, align: 'right', from: 0.80 },
                { type: 'text', p: [0.30, -0.42], dyn: '(2*x0+h)/1.6', prefix: '$k_{PQ}=$', color: 'pink', size: 14, align: 'left', from: 0.10 },
                { type: 'text', p: [2.30, -0.42], dyn: '2*x0/1.6', prefix: '$f\\prime(x_0)=$', color: 'warn', size: 14, align: 'left', from: 0.10 },
                { type: 'text', p: [1.5, 5.15], text: '$f\\prime(x_0)=\\lim_{\\Delta x\\to 0}\\dfrac{\\Delta y}{\\Delta x}$', color: 'txt', size: 15, from: 0.24 }
              ],
              caption: '把 $\\Delta x$ 调小到 $0.05$，可以看到 $k_{PQ}$ 与 $f\\prime(x_0)$ 几乎相等——割线「变成了」切线。'
            } },
          { label: '例题', text: '已知函数 $f(x)=x^{2}$，求 $f\\prime(1)$，并求曲线 $y=x^{2}$ 在点 $(1,1)$ 处的切线方程。',
            list: [
              '先求平均变化率：$\\dfrac{f(1+\\Delta x)-f(1)}{\\Delta x}=\\dfrac{(1+\\Delta x)^{2}-1}{\\Delta x}=\\dfrac{2\\Delta x+(\\Delta x)^{2}}{\\Delta x}=2+\\Delta x$。',
              '令 $\\Delta x\\to 0$，得 $f\\prime(1)=\\lim_{\\Delta x\\to 0}(2+\\Delta x)=2$。',
              '所以曲线在点 $(1,1)$ 处切线的斜率为 $k=2$，由点斜式得切线方程 $y-1=2(x-1)$，即 $y=2x-1$。'
            ] },
          { label: '常用结论', ordered: false, list: [
              '导数的物理意义：位移 $s(t)$ 对时间 $t$ 的导数 $s\\prime(t_0)$ 就是 $t_0$ 时刻的瞬时速度。',
              '「以直代曲」：在点 $P$ 附近，曲线可以用它的切线近似代替，这是导数用于近似计算的基础。',
              '函数在某点可导，则它在该点一定连续；但连续不一定可导（如 $y=|x|$ 在 $x=0$ 处不可导）。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'deriv-rules', kind: '公式', title: '导数的运算法则与基本初等函数的导数',
        tags: ['导数', '求导法则', '导数公式表', '积的导数', '商的导数'],
        sections: [
          { label: '基本初等函数的导数公式', ordered: false, list: [
              '$C\\prime=0$（$C$ 为常数）；',
              '$(x^{n})\\prime=nx^{n-1}$（$n\\in\\mathbf{Q}$，$x$ 取使式子有意义的值）；',
              '$(\\sin x)\\prime=\\cos x$，$(\\cos x)\\prime=-\\sin x$；',
              '$(a^{x})\\prime=a^{x}\\ln a$（$a>0$ 且 $a\\ne 1$），特别地 $(e^{x})\\prime=e^{x}$；',
              '$(\\log_a x)\\prime=\\dfrac{1}{x\\ln a}$（$a>0$ 且 $a\\ne 1$），特别地 $(\\ln x)\\prime=\\dfrac{1}{x}$。'
            ] },
          { label: '运算法则', text: '设 $f(x)$、$g(x)$ 都可导，则',
            display: '\\begin{aligned} &(f\\pm g)\\prime=f\\prime\\pm g\\prime \\\\ &(fg)\\prime=f\\prime g+fg\\prime \\\\ &\\left(\\dfrac{f}{g}\\right)\\prime=\\dfrac{f\\prime g-fg\\prime}{g^{2}}\\quad(g\\ne 0) \\end{aligned}' },
          { label: '证明 · 积的求导法则', ordered: true, list: [
              '设 $y=f(x)g(x)$。给 $x$ 一个改变量 $\\Delta x$，则 $\\Delta y=f(x+\\Delta x)g(x+\\Delta x)-f(x)g(x)$。',
              '在右边添上一项再减去同一项（配凑技巧）：$\\Delta y=f(x+\\Delta x)g(x+\\Delta x)-f(x)g(x+\\Delta x)+f(x)g(x+\\Delta x)-f(x)g(x)$。',
              '分组提取公因式：$\\Delta y=g(x+\\Delta x)\\left[f(x+\\Delta x)-f(x)\\right]+f(x)\\left[g(x+\\Delta x)-g(x)\\right]$。',
              '两边同除以 $\\Delta x$：$\\dfrac{\\Delta y}{\\Delta x}=g(x+\\Delta x)\\cdot\\dfrac{\\Delta f}{\\Delta x}+f(x)\\cdot\\dfrac{\\Delta g}{\\Delta x}$。',
              '令 $\\Delta x\\to 0$。因为 $g$ 可导必连续，所以 $g(x+\\Delta x)\\to g(x)$；又 $\\dfrac{\\Delta f}{\\Delta x}\\to f\\prime(x)$，$\\dfrac{\\Delta g}{\\Delta x}\\to g\\prime(x)$。',
              '所以 $y\\prime=f\\prime(x)g(x)+f(x)g\\prime(x)$，即 $(fg)\\prime=f\\prime g+fg\\prime$。'
            ],
            qa: '记忆口诀：「前导后不导，加上前不导后导」。三项相乘时同理：$(fgh)\\prime=f\\prime gh+fg\\prime h+fgh\\prime$。' },
          { label: '证明 · 商的求导法则', text: '设 $y=\\dfrac{f(x)}{g(x)}$（$g(x)\\ne 0$）。把 $f=yg$ 看成乘积并两边求导。',
            list: [
              '由积的求导法则，$f\\prime=y\\prime g+yg\\prime$。',
              '解出 $y\\prime$：$y\\prime g=f\\prime-yg\\prime$，即 $y\\prime=\\dfrac{f\\prime-yg\\prime}{g}$。',
              '把 $y=\\dfrac{f}{g}$ 代入：$y\\prime=\\dfrac{f\\prime-\\dfrac{f}{g}g\\prime}{g}=\\dfrac{f\\prime g-fg\\prime}{g^{2}}$。',
              '所以 $\\left(\\dfrac{f}{g}\\right)\\prime=\\dfrac{f\\prime g-fg\\prime}{g^{2}}\\ (g\\ne 0)$。'
            ],
            qa: '记忆口诀：「分母平方作分母，分子是上导下不导减去上不导下导」。' },
          { label: '例题 1', text: '求下列函数的导数：(1) $y=x^{3}+2x$；(2) $y=x^{2}\\sin x$；(3) $y=\\dfrac{\\ln x}{x}$。',
            list: [
              '(1) 逐项求导：$y\\prime=(x^{3})\\prime+(2x)\\prime=3x^{2}+2$。',
              '(2) 用积的法则：$y\\prime=(x^{2})\\prime\\sin x+x^{2}(\\sin x)\\prime=2x\\sin x+x^{2}\\cos x$。',
              '(3) 用商的法则：$y\\prime=\\dfrac{(\\ln x)\\prime\\cdot x-\\ln x\\cdot(x)\\prime}{x^{2}}=\\dfrac{\\dfrac{1}{x}\\cdot x-\\ln x}{x^{2}}=\\dfrac{1-\\ln x}{x^{2}}$。'
            ] },
          { label: '例题 2', text: '求曲线 $y=x^{3}-2x$ 在点 $(1,-1)$ 处的切线方程。',
            list: [
              '先求导：$y\\prime=3x^{2}-2$。',
              '所以切线的斜率 $k=y\\prime|_{x=1}=3\\times 1^{2}-2=1$。',
              '切线过点 $(1,-1)$，由点斜式得 $y+1=1\\cdot(x-1)$，即 $y=x-2$。'
            ],
            note: '求切线「在点 $P$ 处」的斜率，只要把切点的横坐标代入导函数即可。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'chain-rule', kind: '定理', title: '复合函数的导数（链式法则）$y\\prime_{x}=y\\prime_{u}\\cdot u\\prime_{x}$',
        tags: ['导数', '复合函数', '链式法则', '分层求导', '中间变量'],
        sections: [
          { label: '定理', text: '如果函数 $y=f(u)$ 与 $u=g(x)$ 都可导，那么复合函数 $y=f(g(x))$ 也可导，且它的导数等于 $y$ 对中间变量 $u$ 的导数与 $u$ 对自变量 $x$ 的导数的乘积。',
            display: 'y\\prime_{x}=y\\prime_{u}\\cdot u\\prime_{x}',
            note: '用莱布尼茨记号写成 $\\dfrac{dy}{dx}=\\dfrac{dy}{du}\\cdot\\dfrac{du}{dx}$，形式上像「约去」了 $du$，这正是这套记号方便的地方。' },
          { label: '证明 · 把变化率拆开', ordered: true, list: [
              '设 $u=g(x)$，$y=f(u)$。给 $x$ 一个改变量 $\\Delta x$，相应地 $u$ 有改变量 $\\Delta u=g(x+\\Delta x)-g(x)$，$y$ 有改变量 $\\Delta y=f(u+\\Delta u)-f(u)$。',
              '当 $\\Delta x\\ne 0$ 且 $\\Delta u\\ne 0$ 时，变化率可以拆开相乘：$\\dfrac{\\Delta y}{\\Delta x}=\\dfrac{\\Delta y}{\\Delta u}\\cdot\\dfrac{\\Delta u}{\\Delta x}$。',
              '令 $\\Delta x\\to 0$。因为 $u=g(x)$ 可导必连续，所以 $\\Delta u\\to 0$。',
              '于是 $\\dfrac{\\Delta u}{\\Delta x}\\to g\\prime(x)$，且 $\\dfrac{\\Delta y}{\\Delta u}\\to f\\prime(u)$。',
              '所以 $y\\prime_{x}=\\lim_{\\Delta x\\to 0}\\dfrac{\\Delta y}{\\Delta x}=f\\prime(u)\\cdot g\\prime(x)=y\\prime_{u}\\cdot u\\prime_{x}$。'
            ],
            note: '当 $\\Delta u=0$ 时不能直接作除法，但此时必有 $\\Delta y=0$，把 $\\dfrac{\\Delta y}{\\Delta u}$ 补充规定为 $0$ 后上面的等式仍然成立，结论不受影响。' },
          { label: '求导步骤', ordered: false, list: [
              '**分层**：把复合函数拆成外层 $y=f(u)$ 与内层 $u=g(x)$；',
              '**分别求导**：求出 $f\\prime(u)$ 与 $g\\prime(x)$；',
              '**相乘**：$y\\prime_{x}=f\\prime(u)\\cdot g\\prime(x)$；',
              '**回代**：把 $u=g(x)$ 代回，使结果中只出现自变量 $x$。'
            ],
            qa: '口诀：「由外到内，层层求导，逐层相乘」。三层复合 $y=f(g(h(x)))$ 时，$y\\prime=f\\prime\\cdot g\\prime\\cdot h\\prime$。' },
          { label: '例题 1', text: '求下列函数的导数：(1) $y=(2x+1)^{5}$；(2) $y=\\ln(3x+2)$；(3) $y=e^{-x^{2}}$。',
            list: [
              '(1) 令 $u=2x+1$，则 $y=u^{5}$，$y\\prime_{u}=5u^{4}$，$u\\prime_{x}=2$，所以 $y\\prime=5u^{4}\\times 2=10(2x+1)^{4}$。',
              '(2) 令 $u=3x+2$，则 $y=\\ln u$，$y\\prime_{u}=\\dfrac{1}{u}$，$u\\prime_{x}=3$，所以 $y\\prime=\\dfrac{1}{u}\\times 3=\\dfrac{3}{3x+2}$。',
              '(3) 令 $u=-x^{2}$，则 $y=e^{u}$，$y\\prime_{u}=e^{u}$，$u\\prime_{x}=-2x$，所以 $y\\prime=e^{-x^{2}}\\times(-2x)=-2xe^{-x^{2}}$。'
            ] },
          { label: '例题 2', text: '求 $y=\\sin\\left(2x+\\dfrac{\\pi}{3}\\right)$ 的导数，并求它在 $x=0$ 处的导数值。',
            list: [
              '令 $u=2x+\\dfrac{\\pi}{3}$，则 $y=\\sin u$，$y\\prime_{u}=\\cos u$，$u\\prime_{x}=2$。',
              '所以 $y\\prime=2\\cos\\left(2x+\\dfrac{\\pi}{3}\\right)$。',
              '把 $x=0$ 代入：$y\\prime|_{x=0}=2\\cos\\dfrac{\\pi}{3}=2\\times\\dfrac{1}{2}=1$。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'deriv-monotonic', kind: '定理', title: '导数与函数的单调性',
        tags: ['导数', '单调性', '单调区间', '符号表', '含参讨论'],
        sections: [
          { label: '定理', text: '设函数 $f(x)$ 在区间 $(a,b)$ 内可导。',
            list: [
              '若对任意 $x\\in(a,b)$ 都有 $f\\prime(x)>0$，则 $f(x)$ 在 $(a,b)$ 上单调递增；',
              '若对任意 $x\\in(a,b)$ 都有 $f\\prime(x)<0$，则 $f(x)$ 在 $(a,b)$ 上单调递减。'
            ],
            display: 'f\\prime(x)>0\\ \\Rightarrow\\ f(x)\\ \\text{在}\\ (a,b)\\ \\text{上单调递增}' },
          { label: '证明 · 由局部增量说明整体单调', ordered: true, list: [
              '设 $x_0$ 是 $(a,b)$ 内的任意一点。因为 $f\\prime(x_0)>0$，由导数的定义，当 $\\Delta x$ 充分小且 $\\Delta x\\ne 0$ 时，平均变化率 $\\dfrac{f(x_0+\\Delta x)-f(x_0)}{\\Delta x}$ 与 $f\\prime(x_0)$ 同号，也是正数。',
              '当 $\\Delta x>0$ 时，由上式得 $f(x_0+\\Delta x)-f(x_0)>0$，即自变量增大时函数值也增大；',
              '当 $\\Delta x<0$ 时，同样由上式得 $f(x_0+\\Delta x)-f(x_0)<0$，即自变量减小时函数值也减小。',
              '这说明在 $x_0$ 附近，函数值随自变量的增大而增大。由于 $x_0$ 是 $(a,b)$ 内的任意一点，处处如此，所以 $f(x)$ 在 $(a,b)$ 上单调递增。',
              '同理可证：若 $f\\prime(x)<0$ 恒成立，则 $f(x)$ 在 $(a,b)$ 上单调递减。'
            ],
            note: '严格证明要用拉格朗日中值定理（大学内容）：对 $x_1<x_2$，存在 $\\xi\\in(x_1,x_2)$ 使 $f(x_2)-f(x_1)=f\\prime(\\xi)(x_2-x_1)$，由 $f\\prime(\\xi)>0$、$x_2-x_1>0$ 立得 $f(x_2)>f(x_1)$。高中阶段用上面的「局部增量」直观理解即可。' },
          { label: '方法 · 求单调区间的四个步骤', ordered: true, list: [
              '确定函数的**定义域**（单调区间一定是定义域的子集）；',
              '求导数 $f\\prime(x)$；',
              '解不等式 $f\\prime(x)>0$ 得单调递增区间，解 $f\\prime(x)<0$ 得单调递减区间；',
              '把结果写成区间形式。注意：多个单调区间之间用「，」或「和」连接，**不能用并集符号** $\\cup$。'
            ] },
          { label: '动画 · $f$ 与 $f\\prime$ 同步观察',
            text: '上面是 $f(x)=x^{3}-3x$ 的图像，下面是它的导数 $f\\prime(x)=3x^{2}-3$ 的图像，虚线把同一个 $x$ 上下对齐。拖动参数 $x$ 观察两幅图的联动。',
            anim: {
              bounds: [-2.7, 3.3, -3.6, 4.2], equal: false, aspect: 0.88, duration: 11, pad: 28,
              params: [{ key: 'x0', label: 'x =', value: 1.6, min: -2.2, max: 2.6, step: 0.05 }],
              steps: [
                { at: 0, text: '上排是 $f(x)=x^{3}-3x$，下排是它的导数 $f\\prime(x)=3x^{2}-3$' },
                { at: 0.26, text: '当 $f\\prime(x_0)<0$ 时（$x_0<-1$ 或 $x_0>1$），$f(x)$ 在该处下降' },
                { at: 0.54, text: '当 $f\\prime(x_0)>0$ 时（$-1<x_0<1$），$f(x)$ 在该处上升' },
                { at: 0.80, text: '当 $f\\prime(x_0)=0$ 时（$x_0=\\pm 1$），切线水平，函数在这一点的左、右两侧一升一降' }
              ],
              items: [
                { type: 'axes', ticks: true, step: 1, xlabel: 'x', color: 'dim' },
                { type: 'polygon', pts: [[-2.6, 0], [-1, 0]], color: 'pink', width: 6, from: 0.26, to: 0.54 },
                { type: 'polygon', pts: [[1, 0], [3.2, 0]], color: 'pink', width: 6, from: 0.26, to: 0.54 },
                { type: 'polygon', pts: [[-1, 0], [1, 0]], color: 'acc2', width: 6, from: 0.54 },
                { type: 'text', p: [-2.35, -0.32], text: '$f\prime<0$', color: 'pink', size: 11, from: 0.26, to: 0.54 },
                { type: 'text', p: [2.40, -0.32], text: '$f\prime<0$', color: 'pink', size: 11, from: 0.26, to: 0.54 },
                { type: 'text', p: [0, 0.50], text: '$f\prime>0$', color: 'acc2', size: 12, from: 0.54 },
                { type: 'plot', fn: 'x*x*x-3*x', color: 'acc', width: 2.6, draw: [0.02, 0.24] },
                { type: 'plot', fn: '3*x*x-3', color: 'warn', width: 2.2, dash: '8 5', draw: [0.06, 0.30] },
                { type: 'text', p: [3.2, 3.75], text: '$f(x)=x^{3}-3x$', color: 'acc', size: 14, align: 'right', from: 0.04 },
                { type: 'text', p: [3.2, 2.95], text: '$f\\prime(x)=3x^{2}-3$', color: 'warn', size: 14, align: 'right', from: 0.08 },
                { type: 'polygon', pts: [['x0', -3.55], ['x0', 4.15]], color: 'dim', width: 1.2, dash: '5 5', from: 0.16 },
                { type: 'point', p: ['x0', 'x0*x0*x0-3*x0'], color: 'pink', r: 4.5, from: 0.16 },
                { type: 'point', p: ['x0', '3*x0*x0-3'], color: 'pink', r: 4.5, from: 0.16 },
                { type: 'text', p: ['x0', 'x0*x0*x0-3*x0+0.52'], dyn: 'x0*x0*x0-3*x0', prefix: '$f(x_0)=$', color: 'pink', size: 12, from: 0.18 },
                { type: 'text', p: ['x0', '3*x0*x0-3+0.52'], dyn: '3*x0*x0-3', prefix: '$f\\prime(x_0)=$', color: 'pink', size: 12, from: 0.18 },
                { type: 'point', p: [-1, 2], color: 'acc2', r: 4.5, label: '极大值点', labelOffset: [11, -13], from: 0.80 },
                { type: 'point', p: [1, -2], color: 'acc2', r: 4.5, label: '极小值点', labelOffset: [11, 13], from: 0.80 },
                { type: 'point', p: [-1, 0], color: 'acc2', r: 4, from: 0.80 },
                { type: 'point', p: [1, 0], color: 'acc2', r: 4, from: 0.80 }
              ],
              caption: '导数就是函数升降的「信号灯」：$f\\prime(x)>0$ 亮绿灯（上升），$f\\prime(x)<0$ 亮红灯（下降）。'
            } },
          { label: '例题 1', text: '求函数 $f(x)=x^{3}-3x$ 的单调区间。',
            list: [
              '定义域为 $\\mathbf{R}$。',
              '求导：$f\\prime(x)=3x^{2}-3=3(x-1)(x+1)$。',
              '令 $f\\prime(x)>0$，即 $(x-1)(x+1)>0$，解得 $x<-1$ 或 $x>1$；',
              '令 $f\\prime(x)<0$，即 $(x-1)(x+1)<0$，解得 $-1<x<1$。',
              '所以 $f(x)$ 的单调递增区间为 $(-\\infty,-1)$ 和 $(1,+\\infty)$，单调递减区间为 $(-1,1)$。'
            ],
            note: '不能把递增区间写成 $(-\\infty,-1)\\cup(1,+\\infty)$：并集不表示「在每一段上都递增」这个整体性质。' },
          { label: '例题 2', text: '已知函数 $f(x)=x^{3}+ax$ 在 $\\mathbf{R}$ 上单调递增，求实数 $a$ 的取值范围。',
            list: [
              '求导得 $f\\prime(x)=3x^{2}+a$。要使 $f(x)$ 在 $\\mathbf{R}$ 上单调递增，需要 $f\\prime(x)\\ge 0$ 对一切 $x\\in\\mathbf{R}$ 恒成立。',
              '因为 $3x^{2}\\ge 0$，所以 $3x^{2}+a$ 的最小值为 $a$，于是恒成立等价于 $a\\ge 0$。',
              '所以 $a$ 的取值范围是 $a\\ge 0$，即 $a\\in[0,+\\infty)$。'
            ],
            note: '单调递增只需要 $f\\prime(x)\\ge 0$ 恒成立（允许 $f\\prime(x)$ 在孤立的点处等于 $0$），这一点与「$f\\prime(x)>0$」的充分条件不同，是含参问题中最容易出错的地方。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'deriv-extrema', kind: '定理', title: '函数的极值与最值',
        tags: ['导数', '极值', '极大值', '极小值', '最值', '闭区间'],
        sections: [
          { label: '定义 · 极值', text: '设函数 $f(x)$ 在点 $x_0$ 附近有定义。',
            list: [
              '若对 $x_0$ 附近的任意 $x$ 都有 $f(x)<f(x_0)$，则称 $f(x_0)$ 为 $f(x)$ 的一个**极大值**，$x_0$ 为**极大值点**；',
              '若对 $x_0$ 附近的任意 $x$ 都有 $f(x)>f(x_0)$，则称 $f(x_0)$ 为 $f(x)$ 的一个**极小值**，$x_0$ 为**极小值点**。'
            ],
            note: '极大值与极小值统称为极值。极值是**局部**概念，只与 $x_0$ 附近的值比较，所以极小值完全可能大于另一个极大值。' },
          { label: '定理 · 极值点的判定', text: '若函数 $f(x)$ 在 $x_0$ 处可导，且在 $x_0$ 处取得极值，则 $f\\prime(x_0)=0$。反过来，若 $f\\prime(x_0)=0$，则当 $x$ 从左到右经过 $x_0$ 时：',
            list: [
              '$f\\prime(x)$ 的符号**由正变负**，则 $f(x_0)$ 是极大值；',
              '$f\\prime(x)$ 的符号**由负变正**，则 $f(x_0)$ 是极小值；',
              '$f\\prime(x)$ 的符号**不变**（例如 $f(x)=x^{3}$ 在 $x=0$ 处），则 $f(x_0)$ 不是极值。'
            ],
            display: 'f\\prime(x_0)=0\\ \\text{是}\\ x_0\\ \\text{为极值点的必要条件，不是充分条件}' },
          { label: '证明 · 极大值的判定', ordered: true, list: [
              '设 $f\\prime(x_0)=0$，且当 $x$ 从左到右经过 $x_0$ 时 $f\\prime(x)$ 由正变负。',
              '在 $x_0$ 的左侧 $f\\prime(x)>0$，由导数与单调性的关系，$f(x)$ 在 $x_0$ 左侧单调递增，所以 $x<x_0$ 时 $f(x)<f(x_0)$。',
              '在 $x_0$ 的右侧 $f\\prime(x)<0$，$f(x)$ 在 $x_0$ 右侧单调递减，所以 $x>x_0$ 时 $f(x)<f(x_0)$。',
              '因此在 $x_0$ 附近，对一切 $x\\ne x_0$ 都有 $f(x)<f(x_0)$，即 $f(x_0)$ 是极大值。',
              '同理可证：若 $f\\prime(x)$ 在 $x_0$ 两侧由负变正，则 $f(x_0)$ 是极小值。'
            ],
            qa: '注意 $f\\prime(x_0)=0$ 只说明点 $(x_0,f(x_0))$ 处切线水平，例如 $y=x^{3}$ 在 $x=0$ 处切线水平但函数单调递增，$x=0$ 不是极值点。' },
          { label: '方法 · 求极值的步骤', ordered: true, list: [
              '确定定义域，求导数 $f\\prime(x)$；',
              '令 $f\\prime(x)=0$，求出它在定义域内的全部实根（这些点叫做**驻点**）；',
              '用这些根把定义域分成若干区间，列表判断 $f\\prime(x)$ 在每个区间上的符号；',
              '由符号的变化情况确定极大值点与极小值点，并算出相应的极值。'
            ] },
          { label: '动画 · 极值点与切线',
            text: '拖动参数 $x_0$ 沿曲线移动，观察动点处切线的倾斜方向。当 $x_0=\\pm 1$ 时切线水平，切线两侧曲线的升降方向刚好相反。',
            anim: {
              bounds: [-2.8, 3.2, -3.6, 4.2], equal: false, aspect: 0.76, duration: 10, pad: 28,
              params: [{ key: 'x0', label: 'x₀ =', value: -1, min: -2.2, max: 2.4, step: 0.05 }],
              steps: [
                { at: 0, text: '曲线 $y=f(x)=x^{3}-3x$，在它上面取一个动点 $P(x_0,f(x_0))$' },
                { at: 0.26, text: '画出点 $P$ 处的切线，它的斜率就是 $f\\prime(x_0)$' },
                { at: 0.52, text: '当 $x_0=-1$ 时切线水平：左侧 $f\\prime>0$（升）、右侧 $f\\prime<0$（降），$f(-1)=2$ 是极大值' },
                { at: 0.78, text: '当 $x_0=1$ 时切线也水平：左侧降、右侧升，$f(1)=-2$ 是极小值' }
              ],
              items: [
                { type: 'axes', ticks: true, step: 1, xlabel: 'x', ylab: 'y', color: 'dim' },
                { type: 'plot', fn: 'x*x*x-3*x', color: 'acc', width: 2.6, draw: [0.02, 0.26] },
                { type: 'text', p: [3.1, 3.75], text: '$y=x^{3}-3x$', color: 'acc', size: 14, align: 'right', from: 0.04 },
                { type: 'polygon', pts: [[-1, 0], [-1, 2]], color: 'dim', width: 1.2, dash: '4 4', from: 0.30 },
                { type: 'polygon', pts: [[1, -2], [1, 0]], color: 'dim', width: 1.2, dash: '4 4', from: 0.30 },
                { type: 'point', p: [-1, 2], color: 'warn', r: 4.5, label: '极大值点 $(-1,2)$', labelOffset: [12, -14], from: 0.30 },
                { type: 'point', p: [1, -2], color: 'warn', r: 4.5, label: '极小值点 $(1,-2)$', labelOffset: [12, 15], from: 0.30 },
                { type: 'polygon', pts: [[-2.5, 2], [0.55, 2]], color: 'pink', width: 2.2, from: 0.52, to: 0.78 },
                { type: 'text', p: [0.60, 2], text: '切线水平', color: 'pink', size: 12, align: 'left', from: 0.52, to: 0.78 },
                { type: 'polygon', pts: [[0.6, -2], [2.3, -2]], color: 'pink', width: 2.2, from: 0.78 },
                { type: 'text', p: [2.35, -2], text: '切线水平', color: 'pink', size: 12, align: 'left', from: 0.78 },
                { type: 'line', p1: ['x0', 'x0*x0*x0-3*x0'], p2: ['x0+1', 'x0*x0*x0-3*x0+3*x0*x0-3'], color: 'pink', width: 2.2, from: 0.26 },
                { type: 'point', p: ['x0', 'x0*x0*x0-3*x0'], color: 'pink', r: 5, from: 0.26 },
                { type: 'text', p: [-2.7, -3.15], dyn: '3*x0*x0-3', prefix: '$f\\prime(x_0)=$', color: 'pink', size: 14, align: 'left', from: 0.26 },
                { type: 'text', p: [3.1, 2.95], dyn: 'x0*x0*x0-3*x0', prefix: '$f(x_0)=$', color: 'pink', size: 14, align: 'right', from: 0.26 }
              ],
              caption: '极值点处切线水平；但切线水平的点不一定是极值点（如 $y=x^{3}$ 在 $x=0$ 处）。'
            } },
          { label: '定理 · 闭区间上的最值', text: '如果函数 $f(x)$ 在闭区间 $[a,b]$ 上连续，在开区间 $(a,b)$ 内可导，那么求最值的办法是：',
            list: [
              '先求出 $f(x)$ 在开区间 $(a,b)$ 内的所有极值；',
              '再把这些极值与端点值 $f(a)$、$f(b)$ 放在一起比较；',
              '其中最大的一个就是最大值，最小的一个就是最小值。'
            ],
            qa: '极值是「局部」的，最值是「整体」的。闭区间上的连续函数一定有最大值和最小值，它们只可能在极值点或区间端点处取得。' },
          { label: '例题 1', text: '求函数 $f(x)=x^{3}-3x$ 在区间 $[-2,3]$ 上的最大值与最小值。',
            list: [
              '由 $f\\prime(x)=3x^{2}-3=0$ 得 $x=-1$ 或 $x=1$，它们都在 $[-2,3]$ 内。',
              '计算极值：$f(-1)=(-1)^{3}-3\\times(-1)=2$，$f(1)=1-3=-2$。',
              '计算端点值：$f(-2)=(-8)+6=-2$，$f(3)=27-9=18$。',
              '比较这四个值 $2,-2,-2,18$：最大的是 $18$，最小的是 $-2$。',
              '所以最大值为 $18$（在 $x=3$ 处取得），最小值为 $-2$（在 $x=1$ 与 $x=-2$ 处取得）。'
            ] },
          { label: '例题 2', text: '求函数 $f(x)=x+\\dfrac{4}{x}$ 在区间 $[1,4]$ 上的最小值。',
            list: [
              '定义域为 $x\\ne 0$，在 $[1,4]$ 上 $f\\prime(x)=1-\\dfrac{4}{x^{2}}=\\dfrac{x^{2}-4}{x^{2}}$。',
              '令 $f\\prime(x)=0$ 得 $x=2$（$x=-2$ 不在区间内，舍去）。',
              '当 $1<x<2$ 时 $f\\prime(x)<0$，$f$ 递减；当 $2<x<4$ 时 $f\\prime(x)>0$，$f$ 递增，所以 $x=2$ 是极小值点，也是最小值点。',
              '最小值为 $f(2)=2+\\dfrac{4}{2}=4$。'
            ],
            note: '若函数在给定区间内只有一个极值点，则该极值点就是最值点，不必再与端点比较（但端点值仍可作为验算）。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'deriv-optimize', kind: '模型', title: '导数的实际应用：最优化问题',
        tags: ['导数', '最优化', '实际应用', '建模', '面积最大', '容积最大', '利润最大'],
        sections: [
          { label: '方法 · 解决优化问题的五个步骤', ordered: true, list: [
              '**读题建模**：分析问题中的变量关系，设出自变量 $x$（通常取长度、产量等），把目标量表示为 $x$ 的函数 $y=f(x)$；',
              '**确定定义域**：根据实际意义写出 $x$ 的取值范围（这一步最容易漏，必须写清楚）；',
              '**求导**：求 $f\\prime(x)$，令 $f\\prime(x)=0$ 求出定义域内的驻点；',
              '**判断**：用符号表或二次函数的性质说明该驻点是极大（小）值点；若函数在定义域内只有一个极值点，则它就是最值点；',
              '**作答**：算出最值，回到实际问题中写出结论并注明单位。'
            ] },
          { label: '例题 1 · 面积最大', text: '用长为 $20$ 米的篱笆围成一个矩形菜园，问矩形的长、宽各为多少米时菜园面积最大？最大面积是多少？',
            list: [
              '设矩形的一边长为 $x$ 米，则另一边长为 $(10-x)$ 米。由实际意义得定义域 $0<x<10$。',
              '面积 $S(x)=x(10-x)=-x^{2}+10x$，$0<x<10$。',
              '求导：$S\\prime(x)=-2x+10$，令 $S\\prime(x)=0$ 得 $x=5$。',
              '当 $0<x<5$ 时 $S\\prime(x)>0$，$S$ 递增；当 $5<x<10$ 时 $S\\prime(x)<0$，$S$ 递减。所以 $x=5$ 是极大值点，也是最大值点。',
              '所以长、宽都是 $5$ 米（即为正方形）时面积最大，最大面积为 $S(5)=25$ 平方米。'
            ] },
          { label: '例题 2 · 容积最大', text: '用一张边长为 $12$ 分米的正方形铁皮，在四个角各剪去一个边长为 $x$ 分米的小正方形，再把四边折起做成一个无盖方盒。求 $x$ 为何值时盒子的容积最大，最大容积是多少？',
            list: [
              '剪去后盒子的底面是边长为 $(12-2x)$ 分米的正方形，高为 $x$ 分米。由 $12-2x>0$ 且 $x>0$ 得定义域 $0<x<6$。',
              '容积 $V(x)=x(12-2x)^{2}=4x^{3}-48x^{2}+144x$，$0<x<6$。',
              '求导：$V\\prime(x)=12x^{2}-96x+144=12(x^{2}-8x+12)=12(x-2)(x-6)$。',
              '令 $V\\prime(x)=0$，结合定义域 $0<x<6$ 得 $x=2$。',
              '当 $0<x<2$ 时 $V\\prime(x)>0$，$V$ 递增；当 $2<x<6$ 时 $V\\prime(x)<0$，$V$ 递减。所以 $x=2$ 时容积最大。',
              '最大容积为 $V(2)=2\\times(12-4)^{2}=2\\times 64=128$ 立方分米。'
            ] },
          { label: '例题 3 · 利润最大', text: '某工厂生产某种产品，已知生产 $x$ 件的总成本为 $C(x)=x^{2}+20x+100$（元），每件售价为 $60$ 元且全部售出。问产量为多少件时利润最大？最大利润是多少元？',
            list: [
              '销售收入为 $60x$ 元，所以利润 $L(x)=60x-(x^{2}+20x+100)=-x^{2}+40x-100$。',
              '求导：$L\\prime(x)=-2x+40$，令 $L\\prime(x)=0$ 得 $x=20$。',
              '当 $0<x<20$ 时 $L\\prime(x)>0$，$L$ 递增；当 $x>20$ 时 $L\\prime(x)<0$，$L$ 递减。所以 $x=20$ 时利润最大。',
              '最大利润为 $L(20)=-400+800-100=300$ 元。'
            ],
            note: '如果定义域是闭区间（例如 $x\\in[1,30]$），求出极值后还要与端点值比较，取其中最大的作为最大值。' },
          { label: '常见易错点', ordered: false, list: [
              '忘记写定义域，或把定义域写成了全体实数；',
              '求出驻点后直接下结论，没有说明它为什么是极值点；',
              '把「只有一个极值点」误当成「一定是最大值点」，忽略了定义域是闭区间的情形；',
              '答案只写数值，没有回到实际情境中作答（缺单位、缺「当……时」的条件）。'
            ],
            qa: '要点：优化问题 = 建模 + 定义域 + 求导 + 判号 + 作答。其中「定义域」与「判号」是阅卷时的两个主要得分点。' }
        ]
      }
      ]
    }
    ]
  }]
});
