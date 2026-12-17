/* ==========================================================================
   data-bx1a.js —— 必修 第一册（上）
   第一章 集合与常用逻辑用语：集合的概念 · 集合间的基本关系 · 充分必要条件
                             量词及其否定 · 一元二次不等式 · 绝对值不等式
   第二章 一元二次函数、方程和不等式：不等式的性质 · 三个二次 · 分式不等式
                             含参二次不等式 · 均值不等式推广 · 绝对值三角不等式
   第三章 函数的概念与性质：函数的概念与三要素 · 单调性 · 最值 · 幂函数
                             函数的零点 · 分段函数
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
      blocks: [

      /* ---------------------------------------------------------------- */
      {
        id: 'set-concept', kind: '定义', title: '集合的概念与元素的三个特性',
        tags: ['集合', '元素', '确定性', '互异性', '无序性', '常用数集'],
        sections: [
          { label: '定义',
            text: '一般地，我们把研究对象统称为**元素**，把一些元素组成的总体叫做**集合**（简称集）。通常用大写字母 $A,B,C,\\cdots$ 表示集合，用小写字母 $a,b,c,\\cdots$ 表示元素。',
            list: [
              '如果 $a$ 是集合 $A$ 的元素，就说 $a$ 属于 $A$，记作 $a\\in A$；',
              '如果 $a$ 不是集合 $A$ 的元素，就说 $a$ 不属于 $A$，记作 $a\\notin A$。'
            ] },
          { label: '元素的三个特性', ordered: false, list: [
              '确定性：给定一个集合，任何一个对象是不是它的元素必须是确定的。例如「很大的数」不能构成集合。',
              '互异性：同一个集合中的元素互不相同，相同的对象归入集合时只能算作一个元素。',
              '无序性：集合中的元素没有先后顺序，所以 $\\{1,2\\}=\\{2,1\\}$。'
            ] },
          { label: '常用数集', ordered: false, list: [
              '非负整数集（自然数集）$\\mathbf{N}$，正整数集 $\\mathbf{N}^{*}$（或 $\\mathbf{N}_{+}$）；',
              '整数集 $\\mathbf{Z}$，有理数集 $\\mathbf{Q}$，实数集 $\\mathbf{R}$。'
            ] },
          { label: '推导 · 用互异性确定参数',
            text: '互异性是解题时最容易漏检的一条。若 $\\{1,\\;a,\\;a^{2}\\}$ 是一个集合，则 $a$ 的取值必须使这三个数两两不同。',
            ordered: true, list: [
              '由 $a\\ne 1$，得 $a\\ne 1$；',
              '由 $a^{2}\\ne 1$，得 $a\\ne 1$ 且 $a\\ne -1$；',
              '由 $a^{2}\\ne a$，即 $a(a-1)\\ne 0$，得 $a\\ne 0$ 且 $a\\ne 1$；',
              '取三者的交集，得 $a\\ne 1$，$a\\ne -1$，$a\\ne 0$。'
            ],
            qa: '三个特性各有分工：确定性决定一个集合能否成立，互异性决定字母参数能不能取，无序性决定两个集合是否相等。' },
          { label: '例题 1',
            text: '判断下列对象能否构成集合：(1) 方程 $x^{2}=4$ 的所有实数根；(2) 我国著名的数学家；(3) 不等式 $x-1>0$ 的所有解。',
            list: [
              '(1) 能。它的元素只有 $2$ 与 $-2$，是确定的，即集合 $\\{2,-2\\}$。',
              '(2) 不能。「著名」没有客观标准，无法判断一个人是不是它的元素，不满足确定性。',
              '(3) 能。解集为 $\\{x\\mid x>1\\}$，任何一个实数是否满足不等式都是确定的。'
            ] },
          { label: '例题 2',
            text: '已知集合 $A=\\{a+2,\\;2a^{2}+a\\}$，若 $3\\in A$，求实数 $a$ 的值。',
            list: [
              '情形一：$a+2=3$，得 $a=1$。此时 $2a^{2}+a=3$，与 $a+2=3$ 重复，违反互异性，舍去。',
              '情形二：$2a^{2}+a=3$，即 $2a^{2}+a-3=0$，解得 $a=1$ 或 $a=-\\dfrac{3}{2}$。',
              '当 $a=1$ 时同上舍去；当 $a=-\\dfrac{3}{2}$ 时 $a+2=\\dfrac{1}{2}$，与 $3$ 不相等，符合互异性。',
              '所以 $a=-\\dfrac{3}{2}$。'
            ],
            note: '求出的参数值一定要代回原集合检验互异性，这是集合题最常见的失分点。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'set-relations', kind: '性质', title: '集合间的基本关系：子集、真子集与相等',
        tags: ['子集', '真子集', '集合相等', '空集', '韦恩图'],
        sections: [
          { label: '定义', list: [
              '子集：若集合 $A$ 中任意一个元素都是集合 $B$ 中的元素，则称 $A$ 是 $B$ 的子集，记作 $A\\subseteq B$（读作「$A$ 含于 $B$」）。',
              '真子集：若 $A\\subseteq B$ 且 $A\\ne B$，则称 $A$ 是 $B$ 的真子集，记作 $A\\subsetneq B$。',
              '集合相等：若 $A\\subseteq B$ 且 $B\\subseteq A$，则 $A=B$。',
              '空集：不含任何元素的集合叫做空集，记作 $\\varnothing$；规定空集是任何集合的子集，即 $\\varnothing\\subseteq A$。'
            ] },
          { label: '证明 · 集合相等的判定',
            text: '证明「$A\\subseteq B$ 且 $B\\subseteq A$ $\\iff$ $A=B$」。',
            ordered: true, list: [
              '先证充分性（$\\Rightarrow$）。设 $A\\subseteq B$ 且 $B\\subseteq A$。任取 $x\\in A$，由 $A\\subseteq B$ 得 $x\\in B$。',
              '再任取 $x\\in B$，由 $B\\subseteq A$ 得 $x\\in A$。',
              '于是 $A$ 与 $B$ 含有完全相同的元素，由集合相等的定义得 $A=B$。',
              '再证必要性（$\\Leftarrow$）。设 $A=B$，则两个集合的元素完全相同。任取 $x\\in A$，它就是 $B$ 的元素，故 $x\\in B$，得 $A\\subseteq B$。',
              '同理任取 $x\\in B$ 都有 $x\\in A$，得 $B\\subseteq A$。两个方向都成立，所以两者等价。'
            ],
            qa: '要证两个集合相等，标准写法是「互相包含」：先证 $A\\subseteq B$，再证 $B\\subseteq A$，缺一不可。' },
          { label: '子集个数的结论',
            text: '若有限集合 $A$ 含有 $n$ 个元素，则 $A$ 的子集共有 $2^{n}$ 个，其中真子集有 $2^{n}-1$ 个，非空真子集有 $2^{n}-2$ 个。',
            list: [
              '理由：$A$ 的每一个元素在子集中都有「选」与「不选」两种状态，$n$ 个元素共有 $2^{n}$ 种选择，每一种选择恰好对应一个子集。',
              '去掉 $A$ 本身，得 $2^{n}-1$ 个真子集；再去掉 $\\varnothing$，得 $2^{n}-2$ 个非空真子集。'
            ] },
          { label: '动画 · 韦恩图中的子集关系',
            text: '拖动进度条依次观察：子集、真子集、集合相等与空集。',
            anim: {
              bounds: [-1.30, 1.30, -1.00, 1.00], equal: true, aspect: 0.62, duration: 10, pad: 12,
              steps: [
                { at: 0, text: '两个集合 $A$ 与 $B$，用韦恩图表示' },
                { at: 0.28, text: '$A\\subseteq B$：$A$ 的每一个元素都在 $B$ 中，圆 $A$ 完全落在圆 $B$ 内' },
                { at: 0.52, text: '真子集 $A\\subsetneq B$：$B$ 中还有不属于 $A$ 的元素，例如点 $x$' },
                { at: 0.72, text: '$A=B$：圆 $A$ 与圆 $B$ 完全重合，两个集合含有相同的元素' },
                { at: 0.88, text: '规定 $\\varnothing\\subseteq A$：空集是任何集合的子集' }
              ],
              items: [
                { type: 'circle', c: [0.18, 0], r: 0.80, color: 'acc2', width: 2.2, draw: [0.02, 0.16] },
                { type: 'circle', c: ['lerp(-0.14,0.18,clamp((t-0.72)/0.12,0,1))', 0],
                  r: 'lerp(0.42,0.80,clamp((t-0.72)/0.12,0,1))', color: 'acc', width: 2.4, draw: [0.06, 0.22] },
                { type: 'text', p: [0.18, 0.52], text: 'B', color: 'acc2', size: 18 },
                { type: 'text', p: ['lerp(-0.14,0.18,clamp((t-0.72)/0.12,0,1))', 0.56], text: 'A',
                  color: 'acc', size: 18 },
                { type: 'point', p: [0.62, 0.34], color: 'warn', r: 4, label: '$x$',
                  labelOffset: [9, -4], from: 0.52, to: 0.71 },
                { type: 'text', p: [0, -0.86], text: '$A\\subseteq B$：$A$ 中每个元素都在 $B$ 中',
                  color: 'dim', size: 13, from: 0.28, to: 0.51 },
                { type: 'text', p: [0, -0.86], text: '$A\\subsetneq B$：$B$ 中有不属于 $A$ 的元素 $x$',
                  color: 'warn', size: 13, from: 0.52, to: 0.71 },
                { type: 'text', p: [0, -0.86], text: '$A=B$：两个集合的元素完全相同',
                  color: 'pink', size: 13, from: 0.72, to: 0.87 },
                { type: 'text', p: [0, -0.86], text: '$\\varnothing\\subseteq A$：空集是任何集合的子集',
                  color: 'dim', size: 13, from: 0.88 },
                { type: 'ellipse', c: ['lerp(-0.14,0.18,clamp((t-0.72)/0.12,0,1))', -0.42],
                  rx: 0.13, ry: 0.13, color: 'warn', width: 1.6, dash: '4 3', from: 0.88 },
                { type: 'text', p: ['lerp(-0.14,0.18,clamp((t-0.72)/0.12,0,1))', -0.42], text: '$\\varnothing$',
                  color: 'warn', size: 13, from: 0.88 }
              ],
              caption: '子集是「全部包含」，真子集是「包含但不相等」，集合相等要「互相包含」。'
            } },
          { label: '例题',
            text: '已知 $A=\\{x\\mid -1\\le x\\le 3\\}$，$B=\\{x\\mid x<a\\}$，若 $A\\subseteq B$，求 $a$ 的取值范围。',
            list: [
              '$A\\subseteq B$ 表示 $A$ 中每一个元素都要落在 $B$ 中，即数轴上闭区间 $[-1,3]$ 完全落在 $(-\\infty,a)$ 内。',
              '只需 $a$ 大于 $A$ 中最大的数 $3$，即 $a>3$。',
              '所以 $a$ 的取值范围是 $\\{a\\mid a>3\\}$。'
            ],
            note: '注意端点：$3$ 本身要属于 $B$，所以必须 $3<a$，不能取 $a=3$。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'logic-condition', kind: '判定', title: '充分条件、必要条件与充要条件',
        tags: ['充分条件', '必要条件', '充要条件', '集合观点', '命题'],
        sections: [
          { label: '定义',
            text: '一般地，「若 $p$，则 $q$」为真命题，记作 $p\\Rightarrow q$。',
            list: [
              '若 $p\\Rightarrow q$，则称 $p$ 是 $q$ 的**充分条件**，$q$ 是 $p$ 的**必要条件**；',
              '若 $p\\Rightarrow q$ 且 $q\\Rightarrow p$，记作 $p\\Leftrightarrow q$，则称 $p$ 是 $q$ 的**充要条件**；',
              '若 $p\\Rightarrow q$ 但由 $q$ 推不出 $p$，则称 $p$ 是 $q$ 的充分不必要条件。'
            ] },
          { label: '判定 · 集合观点',
            text: '设 $p$ 对应集合 $A=\\{x\\mid p(x)\\}$，$q$ 对应集合 $B=\\{x\\mid q(x)\\}$，则',
            list: [
              '$p\\Rightarrow q\\iff A\\subseteq B$：满足 $p$ 的对象都满足 $q$，所以 $p$ 对应的集合更「小」；',
              '$p\\Leftrightarrow q\\iff A=B$；',
              '$p$ 是 $q$ 的充分不必要条件 $\\iff A\\subsetneq B$；',
              '口诀：**小范围推出大范围**，即「小充分、大必要」。'
            ],
            note: '判断时先把两个条件分别解成集合，再比较包含关系。集合越大，条件越弱。' },
          { label: '证明 · 集合观点与命题的等价性',
            text: '证明：$p\\Rightarrow q\\iff A\\subseteq B$。',
            ordered: true, list: [
              '先证「$\\Rightarrow$」。设 $p\\Rightarrow q$ 成立。任取 $x_0\\in A$，由 $A$ 的定义知 $p(x_0)$ 为真。',
              '由 $p\\Rightarrow q$，得 $q(x_0)$ 为真，即 $x_0\\in B$。',
              '由 $x_0$ 的任意性，$A$ 中每个元素都属于 $B$，所以 $A\\subseteq B$。',
              '再证「$\\Leftarrow$」。设 $A\\subseteq B$。若 $p(x_0)$ 为真，则 $x_0\\in A$。',
              '由 $A\\subseteq B$ 得 $x_0\\in B$，即 $q(x_0)$ 为真。所以只要 $p$ 成立就有 $q$ 成立，即 $p\\Rightarrow q$。'
            ] },
          { label: '动画 · 用集合的包含关系看条件',
            text: '小范围推出大范围：圆 $A$ 完全落在圆 $B$ 内，就说明「满足 $p$ 的一定满足 $q$」。',
            anim: {
              bounds: [-1.35, 1.35, -1.00, 1.00], equal: true, aspect: 0.62, duration: 9, pad: 12,
              steps: [
                { at: 0, text: '命题 $p$ 的解集是 $A$，命题 $q$ 的解集是 $B$' },
                { at: 0.28, text: '$A\\subseteq B$：满足 $p$ 的对象一定满足 $q$，所以 $p\\Rightarrow q$，$p$ 是 $q$ 的充分条件' },
                { at: 0.52, text: '点 $x_0\\in B$ 但 $x_0\\notin A$：由 $q$ 推不出 $p$，所以 $p$ 不是 $q$ 的必要条件' },
                { at: 0.76, text: '于是 $p$ 是 $q$ 的充分不必要条件，$q$ 是 $p$ 的必要不充分条件' },
                { at: 0.90, text: '口诀：小范围推出大范围——「小充分、大必要」' }
              ],
              items: [
                { type: 'circle', c: [0.20, 0], r: 0.82, color: 'acc2', width: 2.2, draw: [0.02, 0.16] },
                { type: 'circle', c: [-0.18, 0], r: 0.40, color: 'acc', width: 2.4, draw: [0.06, 0.22] },
                { type: 'text', p: [0.20, 0.56], text: 'B（命题 q）', color: 'acc2', size: 15 },
                { type: 'text', p: [-0.18, 0.18], text: 'A', color: 'acc', size: 17 },
                { type: 'point', p: [0.66, 0.34], color: 'warn', r: 4, label: '$x_0$',
                  labelOffset: [9, -4], from: 0.52 },
                { type: 'text', p: [0, -0.88], text: '$A\\subseteq B$ 即 $p\\Rightarrow q$：$p$ 是 $q$ 的充分条件',
                  color: 'acc', size: 13, from: 0.28, to: 0.51 },
                { type: 'text', p: [0, -0.88], text: '$x_0\\in B$ 而 $x_0\\notin A$，所以由 $q$ 推不出 $p$',
                  color: 'warn', size: 13, from: 0.52, to: 0.75 },
                { type: 'text', p: [0, -0.88], text: '$p$ 是 $q$ 的充分不必要条件',
                  color: 'pink', size: 13, from: 0.76, to: 0.89 },
                { type: 'text', p: [0, -0.88], text: '口诀：小范围推出大范围（小充分、大必要）',
                  color: 'dim', size: 13, from: 0.90 },
                { type: 'circle', c: [-0.18, 0], r: 0.40, color: 'pink', width: 3.4, from: 0.90 },
                { type: 'circle', c: [0.20, 0], r: 0.82, color: 'warn', width: 3.4, from: 0.90 }
              ],
              caption: '判断充分必要条件的通用步骤：先分别求出两个集合，再比较包含关系。'
            } },
          { label: '例题',
            text: '判断：$p:x>3$ 是 $q:x>1$ 的什么条件？',
            list: [
              '设 $A=\\{x\\mid x>3\\}$，$B=\\{x\\mid x>1\\}$。',
              '因为 $x>3$ 一定有 $x>1$，所以 $A\\subseteq B$，即 $p\\Rightarrow q$。',
              '但 $x=2$ 满足 $x>1$ 而不满足 $x>3$，所以 $B\\not\\subseteq A$，由 $q$ 推不出 $p$。',
              '因此 $p$ 是 $q$ 的充分不必要条件，$q$ 是 $p$ 的必要不充分条件。'
            ] }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'quantifier-negation', kind: '定理', title: '全称量词与存在量词及其否定',
        tags: ['全称量词', '存在量词', '命题的否定', '反例', '符号语言'],
        sections: [
          { label: '定义', list: [
              '短语「所有的」「任意一个」在逻辑中叫做**全称量词**，用符号 $\\forall$ 表示；含有全称量词的命题叫做全称量词命题，形如 $\\forall x\\in M,\\;p(x)$。',
              '短语「存在一个」「至少有一个」叫做**存在量词**，用符号 $\\exists$ 表示；含有存在量词的命题叫做存在量词命题，形如 $\\exists x\\in M,\\;p(x)$。'
            ] },
          { label: '否定规则', list: [
              '$\\lnot(\\forall x\\in M,\\;p(x))\\iff \\exists x\\in M,\\;\\lnot p(x)$：全称量词命题的否定是存在量词命题。',
              '$\\lnot(\\exists x\\in M,\\;p(x))\\iff \\forall x\\in M,\\;\\lnot p(x)$：存在量词命题的否定是全称量词命题。'
            ],
            note: '口诀：改量词，否结论。只否定结论而不改量词，是最常见的错误。' },
          { label: '证明 · 否定规则的合理性',
            text: '以 $\\forall x\\in M,\\;p(x)$ 为例说明。',
            ordered: true, list: [
              '命题「$\\forall x\\in M,\\;p(x)$」为真，意思是 $M$ 中每一个元素都使 $p(x)$ 成立。',
              '它的否定为真，意思是「并非 $M$ 中每个元素都使 $p(x)$ 成立」。',
              '也就是「$M$ 中至少有一个元素使 $p(x)$ 不成立」，这正是 $\\exists x\\in M,\\;\\lnot p(x)$。',
              '反过来，若 $\\exists x\\in M,\\;\\lnot p(x)$ 为真，则存在 $x_0\\in M$ 使 $p(x_0)$ 为假，于是 $\\forall x\\in M,\\;p(x)$ 为假。',
              '两个方向都成立，所以 $\\lnot(\\forall x\\in M,\\;p(x))\\iff \\exists x\\in M,\\;\\lnot p(x)$。'
            ],
            qa: '要说明一个全称量词命题为假，只需举出一个反例；要说明一个存在量词命题为真，只需找出一个实例。' },
          { label: '动画 · 一个反例就推翻全称命题',
            text: '橙色区域表示 $y<0$。拖动点 $P$ 观察：抛物线 $y=x^{2}$ 始终不进入橙色区域。',
            anim: {
              bounds: [-2.8, 2.8, -1.3, 3.6], equal: false, aspect: 0.62, duration: 10, pad: 26,
              params: [{ key: 'x0', label: 'x =', value: 1.2, min: -2.5, max: 2.5, step: 0.05 }],
              steps: [
                { at: 0, text: '命题「$\\forall x\\in\\mathbf{R},\\;x^{2}\\ge 0$」；橙色区域表示 $y<0$' },
                { at: 0.30, text: '画出 $y=x^{2}$ 的图象：整条抛物线都在 $x$ 轴上方或轴上' },
                { at: 0.56, text: '拖动点 $P$：无论 $x$ 取何值，$P$ 都不进入橙色区域，所以 $\\exists x\\in\\mathbf{R},\\;x^{2}<0$ 是假命题' },
                { at: 0.78, text: '再看 $\\exists x\\in\\mathbf{R},\\;x^{2}=2$：取 $x=\\sqrt{2}$ 即成立，它是真命题' },
                { at: 0.90, text: '它的否定是 $\\forall x\\in\\mathbf{R},\\;x^{2}\\ne 2$——否定要「改量词、否结论」' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'polygon', pts: [[-2.8, -1.3], [2.8, -1.3], [2.8, 0], [-2.8, 0]], close: true,
                  fill: 'warn', fillAlpha: 0.13, color: 'warn', width: 1.2, dash: '5 4' },
                { type: 'plot', fn: 'x*x', color: 'acc', width: 2.6, draw: [0.30, 0.52] },
                { type: 'polygon', pts: [['x0', 0], ['x0', 'x0*x0']], color: 'pink', width: 1.4,
                  dash: '5 4', from: 0.05 },
                { type: 'point', p: ['x0', 'x0*x0'], color: 'pink', r: 4.5, label: 'P',
                  labelOffset: [10, -6], from: 0.05 },
                { type: 'text', p: [-2.65, 3.28], text: '$\\forall x\\in\\mathbf{R},\\;x^{2}\\ge 0$',
                  color: 'acc', size: 15, align: 'left', from: 0.05 },
                { type: 'text', p: [-2.65, 2.82], dyn: 'x0*x0', prefix: 'x² = ', color: 'pink', size: 13,
                  align: 'left', from: 0.56 },
                { type: 'point', p: ['sqrt(2)', 2], color: 'warn', r: 4.5, label: '$x=\\sqrt{2}$',
                  labelOffset: [12, -4], from: 0.78 },
                { type: 'polygon', pts: [['sqrt(2)', 0], ['sqrt(2)', 2]], color: 'warn', width: 1.4,
                  dash: '5 4', from: 0.78 },
                { type: 'text', p: [2.65, -0.95], text: '$x^{2}<0$ 无解', color: 'warn', size: 13,
                  align: 'right', from: 0.56, to: 0.77 },
                { type: 'text', p: [2.65, -0.95], text: '$\\exists x,\\;x^{2}=2$ 为真', color: 'warn',
                  size: 13, align: 'right', from: 0.78, to: 0.89 },
                { type: 'text', p: [2.65, -0.95], text: '否定：改量词、否结论', color: 'pink',
                  size: 13, align: 'right', from: 0.90 }
              ],
              caption: '全称量词命题的否定是存在量词命题，存在量词命题的否定是全称量词命题。'
            } },
          { label: '例题',
            text: '写出下列命题的否定，并判断其真假：(1) $\\forall x\\in\\mathbf{R},\\;x^{2}+1>0$；(2) $\\exists x\\in\\mathbf{R},\\;x^{2}=x$。',
            list: [
              '(1) 否定：$\\exists x\\in\\mathbf{R},\\;x^{2}+1\\le 0$。因为 $x^{2}\\ge 0$，所以 $x^{2}+1\\ge 1>0$ 恒成立，找不到使 $x^{2}+1\\le 0$ 的实数，故否定为假命题，原命题为真。',
              '(2) 否定：$\\forall x\\in\\mathbf{R},\\;x^{2}\\ne x$。取 $x=0$ 得 $0^{2}=0$，说明原命题为真，故其否定为假命题。'
            ],
            note: '写否定时先改量词，再否定结论：$>$ 的否定是 $\\le$，$=$ 的否定是 $\\ne$。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'quadratic-ineq', kind: '方法', title: '一元二次不等式的解法（图象法）',
        tags: ['一元二次不等式', '抛物线', '判别式', '解集', '大于取两边'],
        sections: [
          { label: '定义',
            text: '只含一个未知数、并且未知数的最高次数是 $2$ 的不等式，叫做**一元二次不等式**。它的一般形式是 $ax^{2}+bx+c>0$ 或 $ax^{2}+bx+c<0$（$a\\ne 0$）。' },
          { label: '解法 · 五个步骤', ordered: true, list: [
              '把不等式化为标准形式：二次项系数 $a>0$，右边为 $0$（若 $a<0$，两边同乘 $-1$ 并改变不等号方向）。',
              '计算判别式 $\\Delta=b^{2}-4ac$，判断方程 $ax^{2}+bx+c=0$ 的根的情况。',
              '当 $\\Delta>0$ 时求出两根 $x_1<x_2$；当 $\\Delta=0$ 时求出一根 $x_0=-\\dfrac{b}{2a}$；当 $\\Delta<0$ 时无实根。',
              '画出抛物线 $y=ax^{2}+bx+c$ 的草图（$a>0$ 开口向上），看它在 $x$ 轴上方（$y>0$）或下方（$y<0$）的部分。',
              '把图象对应的横坐标范围写成解集：$\\Delta>0$ 时「大于取两边、小于取中间」；$\\Delta=0$ 时大于取「除 $x_0$ 外的一切实数」、小于无解；$\\Delta<0$ 时大于取 $\\mathbf{R}$、小于无解。'
            ] },
          { label: '推导 · 为什么可以「看图象」',
            text: '设 $y=ax^{2}+bx+c$（$a>0$）。对任意实数 $x_0$，式子 $ax_0^{2}+bx_0+c$ 的值就是图象上点 $(x_0,\\,ax_0^{2}+bx_0+c)$ 的纵坐标。',
            ordered: true, list: [
              '$ax_0^{2}+bx_0+c>0$ 等价于点 $(x_0,ax_0^{2}+bx_0+c)$ 在 $x$ 轴上方，即 $x_0$ 取自图象位于 $x$ 轴上方的那些点的横坐标；',
              '$ax_0^{2}+bx_0+c<0$ 等价于该点在 $x$ 轴下方；',
              '$ax_0^{2}+bx_0+c=0$ 等价于该点在 $x$ 轴上。',
              '所以「解不等式」与「看图象在 $x$ 轴上方、下方的部分」是同一件事，这就是图象法的依据。'
            ],
            qa: '三个二次的关系：方程的根 $\\iff$ 图象与 $x$ 轴交点的横坐标 $\\iff$ 不等式解集的端点。' },
          { label: '动画 · 抛物线在 x 轴上方与下方',
            text: '拖动点 $P$ 或进度条：图象在 $x$ 轴上方的部分对应 $y>0$，在下方的部分对应 $y<0$。',
            anim: {
              bounds: [-0.7, 4.7, -2.0, 4.6], equal: false, aspect: 0.62, duration: 10, pad: 26,
              params: [{ key: 'x0', label: 'x =', value: 0.4, min: -0.5, max: 4.4, step: 0.05 }],
              steps: [
                { at: 0, text: '作二次函数 $y=x^{2}-4x+3$ 的图象' },
                { at: 0.24, text: '令 $y=0$ 得方程 $x^{2}-4x+3=0$，解得 $x_1=1$，$x_2=3$：这正是图象与 $x$ 轴交点的横坐标' },
                { at: 0.48, text: '图象在 $x$ 轴上方的部分（橙色）：$x<1$ 或 $x>3$，即 $x^{2}-4x+3>0$ 的解集' },
                { at: 0.70, text: '图象在 $x$ 轴下方的部分（粉色）：$1<x<3$，即 $x^{2}-4x+3<0$ 的解集' },
                { at: 0.86, text: '口诀：$a>0$ 时「大于取两边，小于取中间」' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'plot', fn: 'x*x-4*x+3', color: 'acc', width: 2.6, draw: [0.02, 0.22] },
                { type: 'polygon', pts: [[-0.7, -0.34], [1, -0.34]], color: 'warn', width: 6, from: 0.48 },
                { type: 'polygon', pts: [[3, -0.34], [4.7, -0.34]], color: 'warn', width: 6, from: 0.48 },
                { type: 'polygon', pts: [[1, -0.34], [3, -0.34]], color: 'pink', width: 6, from: 0.70 },
                { type: 'point', p: [1, 0], color: 'warn', r: 4.5, label: '$x_1=1$',
                  labelOffset: [-2, 16], labelAlign: 'center', from: 0.24 },
                { type: 'point', p: [3, 0], color: 'warn', r: 4.5, label: '$x_2=3$',
                  labelOffset: [4, 16], labelAlign: 'center', from: 0.24 },
                { type: 'polygon', pts: [['x0', 0], ['x0', 'x0*x0-4*x0+3']], color: 'pink', width: 1.4,
                  dash: '5 4', from: 0.05 },
                { type: 'point', p: ['x0', 'x0*x0-4*x0+3'], color: 'pink', r: 4.5, from: 0.05 },
                { type: 'text', p: [2.0, 4.28], text: '$y=x^{2}-4x+3$', color: 'acc', size: 14, from: 0.05 },
                { type: 'text', p: [4.62, -1.55], dyn: 'x0*x0-4*x0+3', prefix: 'f(x) = ',
                  color: 'pink', size: 13, align: 'right', from: 0.05 },
                { type: 'text', p: [1.0, -1.55], text: '$y>0$', color: 'warn', size: 13,
                  from: 0.48, to: 0.69 },
                { type: 'text', p: [2.0, -1.55], text: '$y<0$', color: 'pink', size: 13,
                  from: 0.70, to: 0.85 },
                { type: 'text', p: [2.0, -1.55], text: '大于取两边，小于取中间', color: 'dim', size: 13,
                  from: 0.86 }
              ],
              caption: '解一元二次不等式，就是看抛物线在 $x$ 轴上方（$y>0$）或下方（$y<0$）的部分对应的横坐标范围。'
            } },
          { label: '例题',
            text: '解不等式：(1) $x^{2}-4x+3>0$；(2) $-x^{2}+2x+3\\ge 0$。',
            list: [
              '(1) 令 $y=x^{2}-4x+3$，$\\Delta=16-12=4>0$，方程 $x^{2}-4x+3=0$ 的两根为 $x_1=1$，$x_2=3$。',
              '(1) 因为 $a=1>0$，抛物线开口向上，大于 $0$ 取两边，所以解集为 $\\{x\\mid x<1 \\text{ 或 } x>3\\}$。',
              '(2) 两边同乘 $-1$，不等号变向，得 $x^{2}-2x-3\\le 0$。',
              '(2) 方程 $x^{2}-2x-3=0$ 的两根为 $-1$ 与 $3$，小于等于 $0$ 取中间（含端点），所以解集为 $\\{x\\mid -1\\le x\\le 3\\}$。'
            ],
            note: '易错点：二次项系数为负时必须先化为正数，此时不等号方向要改变。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'abs-ineq', kind: '公式', title: '绝对值不等式 $|x|<a$ 与 $|x|>a$ 的几何意义',
        tags: ['绝对值', '数轴', '距离', '解集', '几何意义'],
        sections: [
          { label: '几何意义',
            text: '数轴上表示数 $x$ 的点到原点 $O$ 的距离，就是 $|x|$。因此 $|x|<a$、$|x|>a$（$a>0$）分别表示「到原点的距离小于 $a$」「到原点的距离大于 $a$」的点的集合。',
            display: '|x|<a\\iff -a<x<a\\qquad |x|>a\\iff x<-a \\text{ 或 } x>a' },
          { label: '推导 · 分类讨论',
            text: '以 $|x|<a$（$a>0$）为例，由绝对值的定义 $|x|=\\begin{cases}x,&x\\ge 0\\\\ -x,&x<0\\end{cases}$ 分两种情形。',
            ordered: true, list: [
              '当 $x\\ge 0$ 时，$|x|=x$，原不等式化为 $x<a$，与 $x\\ge 0$ 取交集得 $0\\le x<a$。',
              '当 $x<0$ 时，$|x|=-x$，原不等式化为 $-x<a$，即 $x>-a$，与 $x<0$ 取交集得 $-a<x<0$。',
              '两种情形的解集取并集：$0\\le x<a$ 与 $-a<x<0$ 合起来就是 $-a<x<a$。',
              '所以 $|x|<a$ 的解集是开区间 $(-a,a)$，它的两个端点到原点的距离都恰好等于 $a$。',
              '同理，$|x|>a$ 表示距离大于 $a$，解得 $x<-a$ 或 $x>a$，解集是两条射线 $(-\\infty,-a)\\cup(a,+\\infty)$。'
            ],
            qa: '口诀：**小于取中间，大于取两边**。一般地，把 $x$ 换成 $x-m$，$|x-m|<a$ 就表示「到点 $m$ 的距离小于 $a$」，解集为 $(m-a,m+a)$。' },
          { label: '动画 · 数轴上的距离',
            text: '拖动参数 $a$，观察解集区间 $(-a,a)$ 与两条射线怎样随 $a$ 变化。',
            anim: {
              bounds: [-6.4, 6.4, -1.5, 1.5], equal: false, aspect: 0.40, duration: 9, pad: 26,
              params: [{ key: 'a', label: 'a =', value: 3, min: 1, max: 5, step: 0.2 }],
              steps: [
                { at: 0, text: '$|x|$ 的几何意义：数轴上表示 $x$ 的点到原点 $O$ 的距离' },
                { at: 0.26, text: '$|x|<a$（$a>0$）：到原点距离小于 $a$ 的点，即 $-a<x<a$，解集是开区间 $(-a,a)$' },
                { at: 0.50, text: '拖动 $a$：区间 $(-a,a)$ 以原点为中心向两侧对称伸展，长度恰为 $2a$' },
                { at: 0.72, text: '$|x|>a$：到原点距离大于 $a$ 的点，即 $x<-a$ 或 $x>a$，解集是两条射线' },
                { at: 0.88, text: '$|x|=a$ 只有两个点 $x=a$ 与 $x=-a$' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', axisY: 0, axisX: 100,
                  alpha: 0.9 },
                { type: 'point', p: [0, 0], color: 'txt', r: 3.5, label: 'O',
                  labelOffset: [-4, 16], labelAlign: 'center' },
                { type: 'polygon', pts: [['-a', 0], ['a', 0]], color: 'acc2', width: 8,
                  from: 0.26, to: 0.71 },
                { type: 'ray', p1: ['a', 0], p2: ['a+1', 0], color: 'warn', width: 4, from: 0.72 },
                { type: 'ray', p1: ['-a', 0], p2: ['-a-1', 0], color: 'warn', width: 4, from: 0.72 },
                { type: 'point', p: ['a', 0], color: 'acc', r: 4, label: '$a$',
                  labelOffset: [2, 16], labelAlign: 'center', from: 0.20 },
                { type: 'point', p: ['-a', 0], color: 'acc', r: 4, label: '$-a$',
                  labelOffset: [-2, 16], labelAlign: 'center', from: 0.20 },
                { type: 'brace', p1: ['-a', -0.42], p2: ['a', -0.42], side: -1, depth: 0.14,
                  color: 'acc2', text: '$2a$', from: 0.50, to: 0.71 },
                { type: 'text', p: [0, 1.05], dyn: 'a', prefix: 'a = ', color: 'acc', size: 15,
                  from: 0.05 },
                { type: 'text', p: [0, -1.10], text: '$|x|<a\\iff -a<x<a$', color: 'acc2', size: 15,
                  from: 0.26, to: 0.71 },
                { type: 'text', p: [0, -1.10], text: '$|x|>a\\iff x<-a \\text{ 或 } x>a$', color: 'warn',
                  size: 15, from: 0.72, to: 0.87 },
                { type: 'text', p: [0, -1.10], text: '$|x|=a\\iff x=\\pm a$', color: 'pink', size: 15,
                  from: 0.88 }
              ],
              caption: '绝对值就是距离：$|x|<a$ 取中间，$|x|>a$ 取两边。'
            } },
          { label: '例题',
            text: '解不等式：(1) $|2x-1|<3$；(2) $|x-2|\\ge 5$。',
            list: [
              '(1) 由「小于取中间」得 $-3<2x-1<3$。',
              '(1) 三边同时加 $1$：$-2<2x<4$；再同时除以 $2$：$-1<x<2$，解集为 $\\{x\\mid -1<x<2\\}$。',
              '(2) 由「大于取两边」得 $x-2\\le -5$ 或 $x-2\\ge 5$。',
              '(2) 解得 $x\\le -3$ 或 $x\\ge 7$，解集为 $\\{x\\mid x\\le -3 \\text{ 或 } x\\ge 7\\}$。'
            ],
            note: '若不等式形如 $|2x-1|<-3$，右边为负数，则无解；若形如 $|2x-1|>-3$，则解集为 $\\mathbf{R}$。' }
        ]
      }

      ]
    },

    /* ==================================================================== */
    {
      id: 'c1-2', no: '第二章', title: '一元二次函数、方程和不等式',
      blocks: [

      /* ---------------------------------------------------------------- */
      {
        id: 'ineq-properties', kind: '性质', title: '等式与不等式的性质',
        tags: ['不等式性质', '可加性', '可乘性', '同向可加', '作差法', '倒数'],
        sections: [
          { label: '比较大小的基本事实',
            text: '对于任意两个实数 $a$、$b$：',
            display: 'a-b>0\\iff a>b\\qquad a-b=0\\iff a=b\\qquad a-b<0\\iff a<b',
            note: '这三个等价关系是比较大小的**作差法**依据：判断 $a$ 与 $b$ 的大小，只要看差 $a-b$ 的符号。' },
          { label: '不等式的性质', ordered: false, list: [
              '对称性：$a>b\\iff b<a$。',
              '传递性：$a>b$ 且 $b>c\\Rightarrow a>c$。',
              '可加性：$a>b\\iff a+c>b+c$（两边同加同一个数，不等号方向不变）。',
              '可乘性：$a>b$，$c>0\\Rightarrow ac>bc$；$a>b$，$c<0\\Rightarrow ac<bc$（乘负数要变号）。',
              '同向可加性：$a>b$，$c>d\\Rightarrow a+c>b+d$。',
              '同向同正可乘性：$a>b>0$，$c>d>0\\Rightarrow ac>bd$。',
              '乘方与开方：$a>b>0\\Rightarrow a^{n}>b^{n}$（$n\\in\\mathbf{N}^{*}$，$n\\ge 2$）；$a>b>0\\Rightarrow\\sqrt{a}>\\sqrt{b}$。',
              '倒数性质：$a>b$，$ab>0\\Rightarrow\\dfrac{1}{a}<\\dfrac{1}{b}$。'
            ] },
          { label: '证明 · 可加性与可乘性',
            text: '设 $a>b$，即 $a-b>0$。',
            ordered: true, list: [
              '可加性：因为 $(a+c)-(b+c)=a-b>0$，所以 $a+c>b+c$。',
              '可乘性（$c>0$）：因为 $ac-bc=(a-b)c$，而 $a-b>0$、$c>0$，两个正数之积为正，所以 $ac-bc>0$，即 $ac>bc$。',
              '可乘性（$c<0$）：同样 $ac-bc=(a-b)c$，而 $a-b>0$、$c<0$，一正一负之积为负，所以 $ac-bc<0$，即 $ac<bc$。',
              '两个方向都成立，所以可加性与可乘性得证。'
            ] },
          { label: '证明 · 传递性、同向可加、同向同正可乘',
            ordered: true, list: [
              '传递性：由 $a>b$、$b>c$ 得 $a-b>0$、$b-c>0$，两式相加得 $(a-b)+(b-c)=a-c>0$，所以 $a>c$。',
              '同向可加：由 $a-b>0$、$c-d>0$ 得 $(a+c)-(b+d)=(a-b)+(c-d)>0$，所以 $a+c>b+d$。',
              '同向同正可乘：$ac-bd=ac-bc+bc-bd=(a-b)c+b(c-d)$。因为 $a-b>0$、$c>0$，所以 $(a-b)c>0$；又 $b>0$、$c-d>0$，所以 $b(c-d)>0$。两个正数之和为正，故 $ac-bd>0$，即 $ac>bd$。',
              '倒数性质：$\\dfrac{1}{a}-\\dfrac{1}{b}=\\dfrac{b-a}{ab}$。由 $a>b$ 得 $b-a<0$，由 $ab>0$ 得分母为正，所以差为负，即 $\\dfrac{1}{a}<\\dfrac{1}{b}$。'
            ],
            qa: '记忆要点：加减不变号，乘除正数不变号、负数变号；「同向同正」中的「正」字不能丢，例如 $a=-1>b=-2$，$c=-1>d=-2$，但 $ac=1<bd=4$。' },
          { label: '例题 1',
            text: '已知 $a>b>0$，$c<0$。判断下列结论是否正确：(1) $ac<bc$；(2) $a+c>b+c$；(3) $\\dfrac{1}{a}>\\dfrac{1}{b}$。',
            list: [
              '(1) 因为 $c<0$，由可乘性（负数）得 $ac<bc$，正确。',
              '(2) 由可加性直接得 $a+c>b+c$，正确。',
              '(3) 因为 $a>b>0$，所以 $ab>0$，由倒数性质得 $\\dfrac{1}{a}<\\dfrac{1}{b}$，所以该结论错误。'
            ] },
          { label: '例题 2',
            text: '比较 $x^{2}+1$ 与 $2x$ 的大小。',
            list: [
              '作差：$(x^{2}+1)-2x=x^{2}-2x+1=(x-1)^{2}$。',
              '因为 $(x-1)^{2}\\ge 0$ 对一切实数 $x$ 成立，所以 $x^{2}+1\\ge 2x$。',
              '当且仅当 $x=1$ 时取等号。'
            ],
            note: '作差法的三步：作差 $\\to$ 变形（因式分解或配方）$\\to$ 判断符号。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'quad-ineq-graph', kind: '方法', title: '一元二次不等式与二次函数图象的关系（三个二次）',
        tags: ['三个二次', '判别式', '解集表', '图象法', '配方法'],
        sections: [
          { label: '三个二次的关系',
            text: '设 $a>0$，$\\Delta=b^{2}-4ac$。方程 $ax^{2}+bx+c=0$ 的根，就是抛物线 $y=ax^{2}+bx+c$ 与 $x$ 轴交点的横坐标，也是不等式 $ax^{2}+bx+c>0$（或 $<0$）解集的端点。',
            list: [
              '$\\Delta>0$：方程有两个不等实根 $x_1<x_2$；$ax^{2}+bx+c>0$ 的解集为 $\\{x\\mid x<x_1 \\text{ 或 } x>x_2\\}$，$<0$ 的解集为 $\\{x\\mid x_1<x<x_2\\}$。',
              '$\\Delta=0$：方程有两个相等实根 $x_0=-\\dfrac{b}{2a}$；$>0$ 的解集为 $\\left\\{x\\mid x\\ne -\\dfrac{b}{2a}\\right\\}$，$<0$ 的解集为 $\\varnothing$。',
              '$\\Delta<0$：方程无实根；$>0$ 的解集为 $\\mathbf{R}$，$<0$ 的解集为 $\\varnothing$。'
            ],
            note: '若 $a<0$，先把不等式两边同乘 $-1$ 化为 $a>0$，同时改变不等号方向，再套用上表。' },
          { label: '推导 · 用配方法说明三种情形',
            text: '对 $y=ax^{2}+bx+c$（$a>0$）配方。',
            ordered: true, list: [
              '提出 $a$：$ax^{2}+bx+c=a\\left(x^{2}+\\dfrac{b}{a}x\\right)+c$。',
              '配成完全平方：$a\\left[\\left(x+\\dfrac{b}{2a}\\right)^{2}-\\dfrac{b^{2}}{4a^{2}}\\right]+c=a\\left(x+\\dfrac{b}{2a}\\right)^{2}-\\dfrac{b^{2}-4ac}{4a}$，即 $y=a\\left(x+\\dfrac{b}{2a}\\right)^{2}-\\dfrac{\\Delta}{4a}$。',
              '因为 $a>0$，所以 $a\\left(x+\\dfrac{b}{2a}\\right)^{2}\\ge 0$，它的最小值是 $0$（在 $x=-\\dfrac{b}{2a}$ 处取到）。',
              '当 $\\Delta<0$ 时，$-\\dfrac{\\Delta}{4a}>0$，于是 $y\\ge -\\dfrac{\\Delta}{4a}>0$ 恒成立，所以 $y>0$ 的解集是 $\\mathbf{R}$，$y<0$ 无解。',
              '当 $\\Delta=0$ 时，$y=a\\left(x+\\dfrac{b}{2a}\\right)^{2}\\ge 0$，且仅在 $x=-\\dfrac{b}{2a}$ 处等于 $0$，所以 $y>0$ 的解集是「除 $x_0$ 外的一切实数」，$y<0$ 无解。',
              '当 $\\Delta>0$ 时，$y=a(x-x_1)(x-x_2)$，两个因式的符号由 $x$ 与两根的大小决定：$x<x_1$ 或 $x>x_2$ 时同号（$y>0$），$x_1<x<x_2$ 时异号（$y<0$），这就是「大于取两边、小于取中间」。'
            ] },
          { label: '动画 · 抛物线与 x 轴的位置关系',
            text: '抛物线 $y=x^{2}-2x+c$ 随 $c$ 由小变大向上平移：先与 $x$ 轴交于两点，再相切于一点，最后完全离开 $x$ 轴。橙色区域是 $y>0$ 的部分，粉色区域是 $y<0$ 的部分。',
            anim: {
              bounds: [-1.0, 3.0, -2.2, 4.6], equal: false, aspect: 0.62, duration: 11, pad: 26,
              steps: [
                { at: 0, text: '$y=x^{2}-2x+c$，判别式 $\\Delta=4-4c$，$c$ 由 $-0.6$ 变到 $2.6$' },
                { at: 0.24, text: '$\\Delta>0$：图象与 $x$ 轴有两个交点 $x_1,x_2$，$y>0$ 的解集是「两边」（橙色）' },
                { at: 0.48, text: '$y<0$ 的解集是「中间」$x_1<x<x_2$（粉色）' },
                { at: 0.72, text: '$\\Delta=0$：图象与 $x$ 轴相切，$y\\ge 0$ 恒成立，$y<0$ 无解' },
                { at: 0.88, text: '$\\Delta<0$：图象全在 $x$ 轴上方，$y>0$ 的解集是 $\\mathbf{R}$' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'area', fn: 'max(x*x-2*x+lerp(-0.6,2.6,t),0)', base: 0, fill: 'warn',
                  alpha: '0.16*clamp((t-0.10)/0.06,0,1)' },
                { type: 'area', fn: 'min(x*x-2*x+lerp(-0.6,2.6,t),0)', base: 0, fill: 'pink',
                  alpha: '0.20*clamp((t-0.10)/0.06,0,1)' },
                { type: 'plot', fn: 'x*x-2*x+lerp(-0.6,2.6,t)', color: 'acc', width: 2.8,
                  draw: [0.02, 0.20] },
                { type: 'point', p: [1, 'lerp(-1.6,1.6,t)'], color: 'pink', r: 4.5, label: '顶点',
                  labelOffset: [12, 0], from: 0.08 },
                { type: 'point', p: ['1-sqrt(max(1.6-3.2*t,0))', 0], color: 'acc2', r: 4,
                  label: '$x_1$', labelOffset: [-4, -15], labelAlign: 'center', from: 0.14, to: 0.56 },
                { type: 'point', p: ['1+sqrt(max(1.6-3.2*t,0))', 0], color: 'acc2', r: 4,
                  label: '$x_2$', labelOffset: [4, -15], labelAlign: 'center', from: 0.14, to: 0.56 },
                { type: 'text', p: [-0.92, 4.28], dyn: '4-4*lerp(-0.6,2.6,t)', prefix: 'Δ = ',
                  color: 'dim', size: 14, align: 'left', from: 0.05 },
                { type: 'text', p: [-0.92, 3.80], text: '$y=x^{2}-2x+c$', color: 'acc', size: 14,
                  align: 'left', from: 0.05 },
                { type: 'text', p: [1.0, -1.80], text: '$y>0$：大于取两边', color: 'warn', size: 13,
                  from: 0.24, to: 0.47 },
                { type: 'text', p: [1.0, -1.80], text: '$y<0$：小于取中间', color: 'pink', size: 13,
                  from: 0.48, to: 0.71 },
                { type: 'text', p: [1.0, -1.80], text: '$\\Delta=0$：相切，$y\\ge 0$ 恒成立', color: 'acc2',
                  size: 13, from: 0.72, to: 0.87 },
                { type: 'text', p: [1.0, -1.80], text: '$\\Delta<0$：无交点，$y>0$ 的解集为 $\\mathbf{R}$',
                  color: 'dim', size: 13, from: 0.88 }
              ],
              caption: '判别式 $\\Delta$ 决定图象与 $x$ 轴的交点个数，也就决定了不等式解集的形式。'
            } },
          { label: '例题',
            text: '已知不等式 $x^{2}+bx+c>0$ 的解集为 $\\{x\\mid x<-1 \\text{ 或 } x>3\\}$，求 $b$、$c$ 的值。',
            list: [
              '解集的两个端点是 $-1$ 与 $3$，说明方程 $x^{2}+bx+c=0$ 的两根为 $x_1=-1$，$x_2=3$。',
              '由一元二次方程根与系数的关系，$x_1+x_2=-b$，即 $-1+3=2=-b$，所以 $b=-2$。',
              '$x_1x_2=c$，即 $(-1)\\times 3=-3=c$，所以 $c=-3$。',
              '检验：$x^{2}-2x-3=(x-3)(x+1)>0$ 的解集恰为 $\\{x\\mid x<-1 \\text{ 或 } x>3\\}$，符合题意。'
            ],
            note: '「解集的端点就是方程的根」是处理这类问题的关键，但要注意解集含不含端点与不等式是否带等号有关。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'frac-ineq', kind: '方法', title: '分式不等式的解法',
        tags: ['分式不等式', '同号得正', '通分', '数轴标根', '空心点'],
        sections: [
          { label: '定理',
            text: '设 $g(x)\\ne 0$，则',
            display: '\\frac{f(x)}{g(x)}>0\\iff f(x)g(x)>0\\qquad \\frac{f(x)}{g(x)}\\ge 0\\iff f(x)g(x)\\ge 0 \\text{ 且 } g(x)\\ne 0' },
          { label: '推导 · 符号法则',
            text: '依据是实数的乘除符号法则：两个实数相乘（除）同号得正、异号得负。',
            ordered: true, list: [
              '设 $g(x)\\ne 0$。若 $\\dfrac{f(x)}{g(x)}>0$，则分子与分母同号，于是有两种情形：$f(x)>0$ 且 $g(x)>0$，或 $f(x)<0$ 且 $g(x)<0$。',
              '两种情形合起来恰好就是 $f(x)g(x)>0$，所以 $\\dfrac{f(x)}{g(x)}>0\\Rightarrow f(x)g(x)>0$。',
              '反之，若 $f(x)g(x)>0$，则 $f(x)$ 与 $g(x)$ 同号且都不为 $0$，它们的商为正，所以 $f(x)g(x)>0\\Rightarrow\\dfrac{f(x)}{g(x)}>0$。',
              '两个方向都成立，故 $\\dfrac{f(x)}{g(x)}>0\\iff f(x)g(x)>0$。',
              '对于 $\\ge 0$：若 $\\dfrac{f(x)}{g(x)}\\ge 0$，则同号或分子为 $0$，即 $f(x)g(x)\\ge 0$，且分母 $g(x)\\ne 0$；反过来也成立。'
            ],
            note: '两个易错点：一是**不能直接去分母**（分母的符号未知，两边同乘会改变不等号方向）；二是带等号时**必须去掉使分母为 $0$ 的点**。' },
          { label: '解题步骤', ordered: true, list: [
              '移项：把不等号一边化为 $0$（不要两边同乘分母）。',
              '通分：把左边化为一个分式 $\\dfrac{f(x)}{g(x)}$，并因式分解分子与分母。',
              '转化：化为整式不等式 $f(x)g(x)>0$（或 $\\ge 0$ 且 $g(x)\\ne 0$）。',
              '在数轴上标出各因式的根，用「穿针引线」判断各区间上 $f(x)g(x)$ 的符号。',
              '写出解集，并注意分母的根要画成空心点、不取。'
            ] },
          { label: '动画 · 数轴标根法',
            text: '解不等式 $\\dfrac{x-1}{x+2}>0$。拖动进度条，观察三个区间的符号怎样确定。',
            anim: {
              bounds: [-6.2, 4.2, -1.6, 1.6], equal: false, aspect: 0.44, duration: 10, pad: 26,
              steps: [
                { at: 0, text: '原不等式 $\\dfrac{x-1}{x+2}>0$ 等价于 $(x-1)(x+2)>0$' },
                { at: 0.22, text: '在数轴上标出两个根 $-2$ 与 $1$，它们把数轴分成三段' },
                { at: 0.44, text: '各段上两个因式的符号：$x<-2$ 时「负 $\\times$ 负」得正' },
                { at: 0.62, text: '$-2<x<1$ 时「负 $\\times$ 正」得负；$x>1$ 时「正 $\\times$ 正」得正' },
                { at: 0.80, text: '取符号为正的两段：$x<-2$ 或 $x>1$' },
                { at: 0.90, text: '注意分母 $x+2\\ne 0$，所以 $-2$ 取不到，画成空心点' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', axisY: 0, axisX: 100,
                  alpha: 0.9 },
                { type: 'polygon', pts: [[-6.2, 0], [-2, 0]], color: 'acc2', width: 7, from: 0.44, to: 0.79 },
                { type: 'polygon', pts: [[-2, 0], [1, 0]], color: 'pink', width: 7, from: 0.44, to: 0.79 },
                { type: 'polygon', pts: [[1, 0], [4.2, 0]], color: 'acc2', width: 7, from: 0.44, to: 0.79 },
                { type: 'polygon', pts: [[-6.2, 0], [-2, 0]], color: 'acc2', width: 9, from: 0.80, to: 0.89 },
                { type: 'polygon', pts: [[1, 0], [4.2, 0]], color: 'acc2', width: 9, from: 0.80, to: 0.89 },
                { type: 'circle', c: [-2, 0], r: 0.14, color: 'warn', width: 2.2, from: 0.22 },
                { type: 'circle', c: [1, 0], r: 0.14, color: 'warn', width: 2.2, from: 0.22 },
                { type: 'text', p: [-2, 0.72], text: '$-2$', color: 'warn', size: 14, from: 0.22 },
                { type: 'text', p: [1, 0.72], text: '$1$', color: 'warn', size: 14, from: 0.22 },
                { type: 'text', p: [-4.1, -0.80], text: '$+$', color: 'acc2', size: 20, from: 0.44, to: 0.79 },
                { type: 'text', p: [-0.5, -0.80], text: '$-$', color: 'pink', size: 20, from: 0.62, to: 0.79 },
                { type: 'text', p: [2.6, -0.80], text: '$+$', color: 'acc2', size: 20, from: 0.62, to: 0.79 },
                { type: 'text', p: [0, 1.26], text: '取正号区间：$x<-2$ 或 $x>1$', color: 'acc2', size: 15,
                  from: 0.80, to: 0.89 },
                { type: 'text', p: [0, 1.26], text: '分母 $x+2\\ne 0$，$-2$ 处画空心点', color: 'warn',
                  size: 15, from: 0.90 },
                { type: 'text', p: [0, -1.28], text: '$(x-1)(x+2)>0\\iff \\dfrac{x-1}{x+2}>0$',
                  color: 'dim', size: 14, from: 0.05 }
              ],
              caption: '「大于取两边」对分式不等式同样适用，但分母的根一律取不到。'
            } },
          { label: '例题',
            text: '解不等式 $\\dfrac{2x-3}{x+1}\\le 1$。',
            list: [
              '移项通分：$\\dfrac{2x-3}{x+1}-1\\le 0$，即 $\\dfrac{2x-3-(x+1)}{x+1}\\le 0$，整理得 $\\dfrac{x-4}{x+1}\\le 0$。',
              '化为整式不等式：$(x-4)(x+1)\\le 0$ 且 $x+1\\ne 0$。',
              '方程 $(x-4)(x+1)=0$ 的两根为 $-1$ 与 $4$，小于等于 $0$ 取中间（含端点），得 $-1\\le x\\le 4$。',
              '去掉分母的根 $x=-1$，所以解集为 $\\{x\\mid -1<x\\le 4\\}$。'
            ],
            note: '带等号时，分子的根 $x=4$ 可以取，分母的根 $x=-1$ 不能取。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'param-quad-ineq', kind: '方法', title: '含参一元二次不等式的讨论',
        tags: ['含参不等式', '分类讨论', '二次项系数', '判别式', '两根大小'],
        sections: [
          { label: '问题形式',
            text: '含参一元二次不等式的一般形式是 $ax^{2}+bx+c>0$（或 $<0$、$\\ge 0$、$\\le 0$），其中 $a$、$b$、$c$ 中至少有一个含有参数。它的解集随参数取值不同而改变，因此必须**分类讨论**。',
            display: 'ax^{2}+bx+c>0\\quad(a\\in\\mathbf{R})',
            list: [
              '若 $a=0$，它退化为一次不等式（或恒成立、无解），要单独讨论；',
              '若 $a\\ne 0$，解集由 $a$ 的符号与判别式 $\\Delta=b^{2}-4ac$ 共同决定；',
              '当 $\\Delta>0$ 且两根含参数时，还要比较两根的大小。'
            ] },
          { label: '讨论的三个层次', ordered: true, list: [
              '第一层看二次项系数：系数为 $0$ 时不是二次不等式，要单独按一次不等式解；系数不为 $0$ 时还要看正负，为负就先两边同乘 $-1$ 变号。',
              '第二层看判别式 $\\Delta$：$\\Delta>0$、$\\Delta=0$、$\\Delta<0$ 三种情形的解集形式不同。',
              '第三层比较两根的大小：$\\Delta>0$ 时两根 $x_1$、$x_2$ 中含有参数，必须比较 $x_1$ 与 $x_2$ 的大小，才能写出「两边」或「中间」。'
            ],
            note: '分类讨论的原则是**不重不漏**：每一类都要说清楚成立的条件，最后把所有类别的结果合并写出。' },
          { label: '例题 · 完整讨论',
            text: '解关于 $x$ 的不等式 $ax^{2}-(a+1)x+1<0$（$a\\in\\mathbf{R}$）。',
            list: [
              '因式分解：$ax^{2}-(a+1)x+1=(ax-1)(x-1)$，所以原不等式即 $(ax-1)(x-1)<0$。',
              '情形一：$a=0$。原不等式化为 $-x+1<0$，即 $x>1$，解集为 $\\{x\\mid x>1\\}$。',
              '情形二：$a>0$。两边同除以 $a$（正数，不变号）得 $\\left(x-\\dfrac{1}{a}\\right)(x-1)<0$，两根为 $\\dfrac{1}{a}$ 与 $1$。',
              '情形二（续）：当 $a>1$ 时 $\\dfrac{1}{a}<1$，取中间得 $\\left\\{x\\mid \\dfrac{1}{a}<x<1\\right\\}$；当 $a=1$ 时两根相等，$(x-1)^{2}<0$ 无解；当 $0<a<1$ 时 $\\dfrac{1}{a}>1$，解集为 $\\left\\{x\\mid 1<x<\\dfrac{1}{a}\\right\\}$。',
              '情形三：$a<0$。两边同除以 $a$（负数，改变方向）得 $\\left(x-\\dfrac{1}{a}\\right)(x-1)>0$。因为 $a<0$ 时 $\\dfrac{1}{a}<0<1$，所以取两边，解集为 $\\left\\{x\\mid x<\\dfrac{1}{a} \\text{ 或 } x>1\\right\\}$。',
              '综上即得全部结果。'
            ],
            qa: '讨论的顺序很重要：先判二次项系数是否为 $0$，再判正负，最后比较两根的大小。写成解答时每一类都要给出成立的条件。' },
          { label: '例题 · 恒成立问题',
            text: '若不等式 $x^{2}+2x+a>0$ 对一切实数 $x$ 都成立，求 $a$ 的取值范围。',
            list: [
              '二次项系数 $1>0$，抛物线开口向上，要对一切 $x$ 都有 $y>0$，只需图象与 $x$ 轴没有交点（可以相离，也可以相切于 $x$ 轴上方之外——相切时函数值可以为 $0$，不满足严格大于 $0$）。',
              '所以判别式 $\\Delta=2^{2}-4a=4-4a<0$。',
              '解得 $a>1$，即 $a$ 的取值范围是 $\\{a\\mid a>1\\}$。',
              '验证：取 $a=1$ 时 $x^{2}+2x+1=(x+1)^{2}$，当 $x=-1$ 时值为 $0$，不满足 $>0$，故 $a=1$ 不能取。'
            ],
            note: '「恒成立」问题的两条常用路径：二次函数看判别式与开口方向；分离参数后转化为求最值。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'mean-ineq-ext', kind: '定理', title: '均值不等式链与三元均值不等式',
        tags: ['均值不等式', '调和平均', '平方平均', '三元均值', '取等条件'],
        sections: [
          { label: '定理 · 二元均值不等式链',
            text: '若 $a>0$，$b>0$，则',
            display: '\\frac{2}{\\dfrac{1}{a}+\\dfrac{1}{b}}\\le\\sqrt{ab}\\le\\frac{a+b}{2}\\le\\sqrt{\\frac{a^{2}+b^{2}}{2}}',
            list: [
              '四个量依次叫做调和平均数 $H$、几何平均数 $G$、算术平均数 $A$、平方平均数 $Q$；',
              '等号成立的条件都是 $a=b$。'
            ] },
          { label: '证明 · 后两个不等式',
            text: '已知 $a>0$，$b>0$。',
            ordered: true, list: [
              '先证 $G\\le A$：由 $(\\sqrt{a}-\\sqrt{b})^{2}\\ge 0$ 展开得 $a+b\\ge 2\\sqrt{ab}$，两边同除以 $2$ 得 $\\dfrac{a+b}{2}\\ge\\sqrt{ab}$，当且仅当 $a=b$ 取等。',
              '再证 $A\\le Q$：两边都是正数，平方后等价，即证 $\\left(\\dfrac{a+b}{2}\\right)^{2}\\le\\dfrac{a^{2}+b^{2}}{2}$。',
              '去分母得 $(a+b)^{2}\\le 2(a^{2}+b^{2})$，展开得 $a^{2}+2ab+b^{2}\\le 2a^{2}+2b^{2}$。',
              '移项得 $0\\le a^{2}-2ab+b^{2}=(a-b)^{2}$，显然成立，且当且仅当 $a=b$ 取等号。',
              '所以 $\\dfrac{a+b}{2}\\le\\sqrt{\\dfrac{a^{2}+b^{2}}{2}}$，当且仅当 $a=b$ 取等。'
            ] },
          { label: '证明 · 第一个不等式与三元均值',
            ordered: true, list: [
              '证 $H\\le G$：在基本不等式 $\\dfrac{x+y}{2}\\ge\\sqrt{xy}$ 中取 $x=\\dfrac{1}{a}$，$y=\\dfrac{1}{b}$（都为正），得 $\\dfrac{1}{2}\\left(\\dfrac{1}{a}+\\dfrac{1}{b}\\right)\\ge\\sqrt{\\dfrac{1}{ab}}=\\dfrac{1}{\\sqrt{ab}}$。',
              '两边取倒数（都是正数，不等号反向），得 $\\dfrac{2}{\\dfrac{1}{a}+\\dfrac{1}{b}}\\le\\sqrt{ab}$，当且仅当 $\\dfrac{1}{a}=\\dfrac{1}{b}$ 即 $a=b$ 时取等。',
              '三元均值不等式：若 $a>0$，$b>0$，$c>0$，则 $a+b+c\\ge 3\\sqrt[3]{abc}$，当且仅当 $a=b=c$ 时取等。',
              '证明：先证恒等式 $x^{3}+y^{3}+z^{3}-3xyz=(x+y+z)(x^{2}+y^{2}+z^{2}-xy-yz-zx)$。',
              '又 $x^{2}+y^{2}+z^{2}-xy-yz-zx=\\dfrac{1}{2}\\left[(x-y)^{2}+(y-z)^{2}+(z-x)^{2}\\right]\\ge 0$，且 $x+y+z>0$（取 $x,y,z>0$），所以 $x^{3}+y^{3}+z^{3}\\ge 3xyz$。',
              '令 $x=\\sqrt[3]{a}$，$y=\\sqrt[3]{b}$，$z=\\sqrt[3]{c}$，则 $x^{3}=a$，$y^{3}=b$，$z^{3}=c$，$xyz=\\sqrt[3]{abc}$，代入即得 $a+b+c\\ge 3\\sqrt[3]{abc}$。'
            ],
            qa: '取等条件永远是重点：二元均值当 $a=b$ 取等，三元均值当 $a=b=c$ 取等。使用「一正二定三相等」时，三相等必须验证。' },
          { label: '动画 · 四个平均数的比较',
            text: '拖动 $a$、$b$，四条彩色线段分别表示四个平均数的大小。无论怎样变化，总有 $H\\le G\\le A\\le Q$。',
            anim: {
              bounds: [-0.25, 3.7, -1.05, 1.75], equal: false, aspect: 0.52, duration: 9, pad: 26,
              params: [
                { key: 'a', label: 'a =', value: 2.6, min: 1, max: 3, step: 0.05 },
                { key: 'b', label: 'b =', value: 1, min: 1, max: 3, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '四个平均数都由同一组正数 $a$、$b$ 算出，线段越长表示这个平均数越大' },
                { at: 0.22, text: '调和平均数 $H=\\dfrac{2ab}{a+b}$（粉色，最短）' },
                { at: 0.42, text: '几何平均数 $G=\\sqrt{ab}$（绿色）' },
                { at: 0.62, text: '算术平均数 $A=\\dfrac{a+b}{2}$（蓝色）' },
                { at: 0.78, text: '平方平均数 $Q=\\sqrt{\\dfrac{a^{2}+b^{2}}{2}}$（橙色，最长）' },
                { at: 0.90, text: '拖动滑块使 $a=b$：四条线段完全重合，这就是取等条件' }
              ],
              items: [
                { type: 'axes', color: 'dim', axisY: 100, axisX: 0, alpha: 0.7 },
                { type: 'polygon', pts: [[0, 1.20], ['2*a*b/(a+b)', 1.20]], color: 'pink', width: 9,
                  from: 0.22 },
                { type: 'polygon', pts: [[0, 0.70], ['sqrt(a*b)', 0.70]], color: 'acc2', width: 9,
                  from: 0.42 },
                { type: 'polygon', pts: [[0, 0.20], ['(a+b)/2', 0.20]], color: 'acc', width: 9,
                  from: 0.62 },
                { type: 'polygon', pts: [[0, -0.30], ['sqrt((a*a+b*b)/2)', -0.30]], color: 'warn',
                  width: 9, from: 0.78 },
                { type: 'text', p: ['2*a*b/(a+b)', 1.20], dyn: '2*a*b/(a+b)', prefix: 'H = ',
                  color: 'pink', size: 13, align: 'left', dx: 10, from: 0.22 },
                { type: 'text', p: ['sqrt(a*b)', 0.70], dyn: 'sqrt(a*b)', prefix: 'G = ',
                  color: 'acc2', size: 13, align: 'left', dx: 10, from: 0.42 },
                { type: 'text', p: ['(a+b)/2', 0.20], dyn: '(a+b)/2', prefix: 'A = ',
                  color: 'acc', size: 13, align: 'left', dx: 10, from: 0.62 },
                { type: 'text', p: ['sqrt((a*a+b*b)/2)', -0.30], dyn: 'sqrt((a*a+b*b)/2)',
                  prefix: 'Q = ', color: 'warn', size: 13, align: 'left', dx: 10, from: 0.78 },
                { type: 'text', p: [-0.18, 1.60], text: '$H\\le G\\le A\\le Q$', color: 'txt', size: 16,
                  align: 'left', from: 0.05 },
                { type: 'text', p: [0, -0.78], dyn: 'a-b', prefix: 'a - b = ', color: 'dim', size: 13,
                  from: 0.90 }
              ],
              caption: '当 $a=b$ 时四条线段重合，此时 $H=G=A=Q$，即均值不等式链的等号成立。'
            } },
          { label: '例题',
            text: '已知 $x>0$，$y>0$，$x+y=1$，求 $\\dfrac{1}{x}+\\dfrac{1}{y}$ 的最小值。',
            list: [
              '由均值不等式链中的 $H\\le A$：$\\dfrac{2}{\\dfrac{1}{x}+\\dfrac{1}{y}}\\le\\dfrac{x+y}{2}$。',
              '两边取倒数并注意各项为正：$\\dfrac{1}{x}+\\dfrac{1}{y}\\ge\\dfrac{4}{x+y}=4$。',
              '当且仅当 $x=y$ 时取等号，再由 $x+y=1$ 得 $x=y=\\dfrac{1}{2}$。',
              '所以 $\\dfrac{1}{x}+\\dfrac{1}{y}$ 的最小值为 $4$。'
            ],
            note: '也可用「乘 $1$ 法」：$\\dfrac{1}{x}+\\dfrac{1}{y}=\\left(\\dfrac{1}{x}+\\dfrac{1}{y}\\right)(x+y)=2+\\dfrac{y}{x}+\\dfrac{x}{y}\\ge 2+2=4$。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'abs-triangle-ineq', kind: '定理', title: '绝对值三角不等式 $|a+b|\\le|a|+|b|$',
        tags: ['绝对值', '三角不等式', '取等条件', '平方证明', '数轴'],
        sections: [
          { label: '定理', text: '对任意实数 $a$、$b$，都有',
            display: '|a+b|\\le|a|+|b|',
            list: [
              '当且仅当 $ab\\ge 0$（即 $a$、$b$ 同号或至少有一个为 $0$）时取等号；',
              '推广形式：$\\big||a|-|b|\\big|\\le|a-b|\\le|a|+|b|$。'
            ] },
          { label: '证明 · 平方法',
            text: '要证 $|a+b|\\le|a|+|b|$，注意到两边都非负，可以平方后比较。',
            ordered: true, list: [
              '左边平方：$|a+b|^{2}=(a+b)^{2}=a^{2}+2ab+b^{2}$。',
              '右边平方：$(|a|+|b|)^{2}=|a|^{2}+2|a||b|+|b|^{2}=a^{2}+2|ab|+b^{2}$。',
              '因为对任意实数都有 $ab\\le|ab|$，所以 $a^{2}+2ab+b^{2}\\le a^{2}+2|ab|+b^{2}$，即 $|a+b|^{2}\\le(|a|+|b|)^{2}$。',
              '因为 $|a+b|\\ge 0$、$|a|+|b|\\ge 0$，两个非负数中平方较小的也较小，所以 $|a+b|\\le|a|+|b|$。',
              '取等条件：上面的推导中只有第 $3$ 步可能取等，即 $ab=|ab|$，而 $ab=|ab|$ 当且仅当 $ab\\ge 0$。'
            ],
            note: '推广形式可由 $|a|=|(a-b)+b|\\le|a-b|+|b|$ 得 $|a|-|b|\\le|a-b|$，同理交换 $a$、$b$ 得 $|b|-|a|\\le|a-b|$，两式合并即 $\\big||a|-|b|\\big|\\le|a-b|$。' },
          { label: '动画 · 数轴上的两段路程',
            text: '从原点 $O$ 出发先走 $a$ 再走 $b$，终点坐标是 $a+b$。下方的橙色线段表示 $|a+b|$，上方的粉色线段表示 $|a|+|b|$。',
            anim: {
              bounds: [-1.8, 6.2, -1.5, 1.7], equal: false, aspect: 0.44, duration: 10, pad: 26,
              params: [{ key: 'b', label: 'b =', value: -1.8, min: -3.4, max: 3.4, step: 0.1 }],
              steps: [
                { at: 0, text: '在数轴上从 $O$ 出发先走 $a=2.4$，到达点 $A$；再从 $A$ 走 $b$，到达终点' },
                { at: 0.24, text: '终点坐标是 $a+b$，$|a+b|$ 就是终点到原点的距离（下方橙色线段）' },
                { at: 0.50, text: '$|a|+|b|$ 是两段路程之和（上方粉色线段）' },
                { at: 0.72, text: '两点之间线段最短：$|a+b|\\le|a|+|b|$，两者一般并不相等' },
                { at: 0.88, text: '拖动 $b$ 使 $a$、$b$ 同号（同向）：两条线段一样长，此时取等号' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', axisY: 0, axisX: 100,
                  alpha: 0.9 },
                { type: 'polygon', pts: [[0, 0], [2.4, 0]], color: 'acc', width: 6, draw: [0.04, 0.16] },
                { type: 'polygon', pts: [[2.4, 0], ['2.4+b', 0]], color: 'acc2', width: 6,
                  draw: [0.16, 0.30] },
                { type: 'point', p: [0, 0], color: 'txt', r: 3.5, label: 'O',
                  labelOffset: [-4, -15], labelAlign: 'center' },
                { type: 'point', p: [2.4, 0], color: 'acc', r: 4, label: 'A', labelOffset: [4, -15],
                  labelAlign: 'center', from: 0.10 },
                { type: 'point', p: ['2.4+b', 0], color: 'acc2', r: 4, from: 0.24 },
                { type: 'polygon', pts: [[0, 0.95], ['abs(2.4)+abs(b)', 0.95]], color: 'pink',
                  width: 7, from: 0.50 },
                { type: 'polygon', pts: [[0, -0.95], ['abs(2.4+b)', -0.95]], color: 'warn', width: 7,
                  from: 0.24 },
                { type: 'text', p: ['(abs(2.4)+abs(b))/2', 1.22], dyn: 'abs(2.4)+abs(b)',
                  prefix: '|a|+|b| = ', color: 'pink', size: 13, from: 0.50 },
                { type: 'text', p: ['abs(2.4+b)/2', -1.22], dyn: 'abs(2.4+b)', prefix: '|a+b| = ',
                  color: 'warn', size: 13, from: 0.24 },
                { type: 'text', p: [5.9, 1.48], text: '$|a+b|\\le|a|+|b|$', color: 'txt', size: 16,
                  align: 'right', from: 0.05 },
                { type: 'text', p: [5.9, -0.55], dyn: 'abs(2.4)+abs(b)-abs(2.4+b)',
                  prefix: '两者之差 = ', color: 'dim', size: 13, align: 'right', from: 0.72 },
                { type: 'text', p: [5.9, -1.05], text: '差为 $0$ 时取等号（$a$、$b$ 同号）', color: 'dim',
                  size: 13, align: 'right', from: 0.88 }
              ],
              caption: '绝对值就是距离：$|a+b|$ 是「合位移」的长度，$|a|+|b|$ 是「总路程」，同向时两者相等。'
            } },
          { label: '例题',
            text: '求函数 $y=|x-1|+|x+2|$ 的最小值。',
            list: [
              '把 $x-1$ 与 $x+2$ 看成两个实数，由绝对值三角不等式 $|(x-1)-(x+2)|\\le|x-1|+|x+2|$。',
              '化简得 $|{-3}|\\le y$，即 $y\\ge 3$。',
              '取等条件：$(x-1)$ 与 $(x+2)$ 异号或至少一个为 $0$，即 $-2\\le x\\le 1$。',
              '所以当 $-2\\le x\\le 1$ 时 $y$ 取到最小值 $3$。'
            ],
            note: '几何意义：$y$ 是数轴上点 $x$ 到 $1$ 与到 $-2$ 的距离之和，当 $x$ 落在 $-2$ 与 $1$ 之间时距离之和最小，恰好等于这两点间的距离 $3$。' }
        ]
      }

      ]
    },

    /* ==================================================================== */
    {
      id: 'c1-3', no: '第三章', title: '函数的概念与性质',
      blocks: [

      /* ---------------------------------------------------------------- */
      {
        id: 'func-concept', kind: '定义', title: '函数的概念与三要素',
        tags: ['函数', '定义域', '值域', '对应关系', '区间'],
        sections: [
          { label: '定义',
            text: '设 $A$、$B$ 是非空的实数集，如果按照某种确定的对应关系 $f$，使对于集合 $A$ 中的**任意**一个数 $x$，在集合 $B$ 中都有**唯一确定**的数 $y$ 和它对应，那么就称 $f:A\\to B$ 为从集合 $A$ 到集合 $B$ 的一个函数，记作',
            display: 'y=f(x),\\quad x\\in A',
            list: [
              '其中 $x$ 叫做自变量，$x$ 的取值范围 $A$ 叫做函数的**定义域**；',
              '与 $x$ 的值相对应的 $y$ 值叫做函数值，函数值的集合 $\\{f(x)\\mid x\\in A\\}$ 叫做函数的**值域**；',
              '定义域、值域和对应关系称为函数的**三要素**。'
            ],
            note: '两个关键词：定义域中「任意」一个 $x$ 都要有像，且像「唯一」。多对一是允许的，一对多不是函数。' },
          { label: '推导 · 两个函数相同的条件',
            text: '函数由定义域、对应关系、值域三个要素确定，而值域是由定义域与对应关系算出来的。',
            ordered: true, list: [
              '若两个函数的定义域相同、对应关系也相同，那么对定义域中每个 $x$，两个函数算出的函数值完全相同。',
              '于是它们的值域也必然相同，即三要素全部相同，两个函数是同一个函数。',
              '反之，若两个函数是同一个函数，它们的定义域与对应关系自然相同。',
              '所以：**定义域相同且对应关系相同** $\\iff$ 两个函数相同，判断时只需检查这两条。'
            ] },
          { label: '求定义域的四条依据', ordered: false, list: [
              '分式的分母不为零，即 $\\dfrac{1}{g(x)}$ 要求 $g(x)\\ne 0$；',
              '偶次根式的被开方数非负，即 $\\sqrt{g(x)}$ 要求 $g(x)\\ge 0$；',
              '零指数幂与负指数幂的底数不为零，即 $[g(x)]^{0}$、$[g(x)]^{-1}$ 都要求 $g(x)\\ne 0$；',
              '若函数来自实际问题，还要使实际问题有意义（如长度为正、人数为整数）。'
            ] },
          { label: '动画 · 「任意」与「唯一」',
            text: '集合 $A=\\{-2,-1,0,1,2\\}$，$B=\\{0,1,4\\}$，对应关系是「平方」。观察：每个 $x$ 都恰有一条线连出去。',
            anim: {
              bounds: [-1.3, 3.9, -0.5, 3.6], equal: false, aspect: 0.80, duration: 10, pad: 18,
              steps: [
                { at: 0, text: '左边是集合 $A$，右边是集合 $B$，对应关系是「求平方」' },
                { at: 0.10, text: '从 $A$ 中每一个元素出发都引出一条线，说明「$A$ 中任意一个 $x$ 都有像」' },
                { at: 0.50, text: '$-2$ 与 $2$ 都对应 $4$：多个 $x$ 对应同一个 $y$ 是允许的（多对一）' },
                { at: 0.72, text: '但每个 $x$ 出发的线只有一条，说明「像唯一」——不允许一对多' },
                { at: 0.90, text: '所以这是一个从 $A$ 到 $B$ 的函数 $f:A\\to B$，$f(x)=x^{2}$' }
              ],
              items: [
                { type: 'text', p: [0, 3.34], text: 'A', color: 'acc', size: 19 },
                { type: 'text', p: [2.6, 3.34], text: 'B', color: 'acc2', size: 19 },
                { type: 'text', p: [1.3, 3.34], text: '$f$', color: 'dim', size: 17, from: 0.10 },
                { type: 'point', p: [0, 0.2], color: 'acc', r: 4, label: '$-2$', labelOffset: [-8, 0],
                  labelAlign: 'right' },
                { type: 'point', p: [0, 0.9], color: 'acc', r: 4, label: '$-1$', labelOffset: [-8, 0],
                  labelAlign: 'right' },
                { type: 'point', p: [0, 1.6], color: 'acc', r: 4, label: '$0$', labelOffset: [-8, 0],
                  labelAlign: 'right' },
                { type: 'point', p: [0, 2.3], color: 'acc', r: 4, label: '$1$', labelOffset: [-8, 0],
                  labelAlign: 'right' },
                { type: 'point', p: [0, 3.0], color: 'acc', r: 4, label: '$2$', labelOffset: [-8, 0],
                  labelAlign: 'right' },
                { type: 'point', p: [2.6, 0.6], color: 'acc2', r: 4, label: '$0$', labelOffset: [8, 0] },
                { type: 'point', p: [2.6, 1.6], color: 'acc2', r: 4, label: '$1$', labelOffset: [8, 0] },
                { type: 'point', p: [2.6, 2.6], color: 'acc2', r: 4, label: '$4$', labelOffset: [8, 0] },
                { type: 'polygon', pts: [[0, 0.2], [2.6, 2.6]], color: 'warn', width: 1.8,
                  draw: [0.10, 0.18] },
                { type: 'polygon', pts: [[0, 0.9], [2.6, 1.6]], color: 'warn', width: 1.8,
                  draw: [0.18, 0.26] },
                { type: 'polygon', pts: [[0, 1.6], [2.6, 0.6]], color: 'warn', width: 1.8,
                  draw: [0.26, 0.34] },
                { type: 'polygon', pts: [[0, 2.3], [2.6, 1.6]], color: 'warn', width: 1.8,
                  draw: [0.34, 0.42] },
                { type: 'polygon', pts: [[0, 3.0], [2.6, 2.6]], color: 'warn', width: 1.8,
                  draw: [0.42, 0.50] },
                { type: 'text', p: [1.3, -0.20], text: '每个 $x$ 都有且只有一个像，这就是函数',
                  color: 'dim', size: 13, from: 0.50, to: 0.71 },
                { type: 'text', p: [1.3, -0.20], text: '不允许一对多：一个 $x$ 不能对应两个 $y$',
                  color: 'warn', size: 13, from: 0.72, to: 0.89 },
                { type: 'text', p: [1.3, -0.20], text: '$f:A\\to B$ 是函数，$f(x)=x^{2}$', color: 'pink',
                  size: 13, from: 0.90 }
              ],
              caption: '「任意」保证定义域中每个元素都有像，「唯一」保证像只有一个，两者缺一不可。'
            } },
          { label: '例题 1',
            text: '求函数 $f(x)=\\dfrac{\\sqrt{x+1}}{x-2}$ 的定义域。',
            list: [
              '由偶次根式的被开方数非负：$x+1\\ge 0$，得 $x\\ge -1$。',
              '由分式的分母不为零：$x-2\\ne 0$，得 $x\\ne 2$。',
              '两个条件同时满足，取交集得定义域为 $\\{x\\mid x\\ge -1 \\text{ 且 } x\\ne 2\\}$，用区间表示为 $[-1,2)\\cup(2,+\\infty)$。'
            ] },
          { label: '例题 2',
            text: '判断 $f(x)=x$ 与 $g(x)=\\dfrac{x^{2}}{x}$ 是否为同一个函数。',
            list: [
              '$f(x)=x$ 的定义域是 $\\mathbf{R}$。',
              '$g(x)=\\dfrac{x^{2}}{x}$ 要求分母 $x\\ne 0$，定义域是 $\\{x\\mid x\\ne 0\\}$。',
              '两个函数的定义域不同，所以它们不是同一个函数（尽管在 $x\\ne 0$ 时函数值相同）。'
            ],
            note: '常见陷阱：$y=x$ 与 $y=\\sqrt{x^{2}}=|x|$ 定义域相同但对应关系不同；$y=x$ 与 $y=\\dfrac{x^{2}}{x}$ 对应关系在公共部分相同但定义域不同。两者都不是同一函数。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'func-monotonicity', kind: '性质', title: '函数的单调性与证明',
        tags: ['单调性', '增函数', '减函数', '作差法', '单调区间'],
        sections: [
          { label: '定义',
            text: '设函数 $f(x)$ 的定义域为 $D$，区间 $I\\subseteq D$。',
            list: [
              '如果 $\\forall x_1,x_2\\in I$，当 $x_1<x_2$ 时，都有 $f(x_1)<f(x_2)$，那么称函数 $f(x)$ 在区间 $I$ 上**单调递增**，$I$ 叫做 $f(x)$ 的单调递增区间；',
              '如果 $\\forall x_1,x_2\\in I$，当 $x_1<x_2$ 时，都有 $f(x_1)>f(x_2)$，那么称函数 $f(x)$ 在区间 $I$ 上**单调递减**。',
              '若函数在 $D$ 上单调递增（减），则称 $f(x)$ 为增（减）函数。'
            ],
            note: '单调性是**区间上的整体性质**，说「某点是增函数」没有意义，必须指明区间。' },
          { label: '证明 · 二次函数在 [0,+∞) 上单调递增',
            ordered: true, list: [
              '设 $x_1,x_2$ 是区间 $[0,+\\infty)$ 上任意两个实数，且 $x_1<x_2$。',
              '作差：$f(x_1)-f(x_2)=x_1^{2}-x_2^{2}=(x_1-x_2)(x_1+x_2)$。',
              '由 $x_1<x_2$ 得 $x_1-x_2<0$。',
              '由 $x_1\\ge 0$、$x_2\\ge 0$ 且 $x_1<x_2$，知 $x_1+x_2>0$（至少 $x_2>0$）。',
              '一个负数与一个正数的积为负，所以 $f(x_1)-f(x_2)<0$，即 $f(x_1)<f(x_2)$。',
              '由 $x_1,x_2$ 的任意性，$f(x)=x^{2}$ 在 $[0,+\\infty)$ 上单调递增。'
            ],
            qa: '用定义证明单调性的四步：**取值**（任取 $x_1<x_2$）$\\to$ **作差**（$f(x_1)-f(x_2)$）$\\to$ **变形定号**（因式分解或配方）$\\to$ **下结论**。' },
          { label: '证明 · 等价的作商形式',
            text: '设 $f(x)>0$ 在区间 $I$ 上恒成立，则 $f(x)$ 在 $I$ 上单调递增 $\\iff$ 对任意 $x_1\\ne x_2\\in I$，都有 $\\dfrac{f(x_1)-f(x_2)}{x_1-x_2}>0$。',
            ordered: true, list: [
              '若 $f$ 单调递增，任取 $x_1\\ne x_2$。若 $x_1<x_2$，由定义 $f(x_1)<f(x_2)$，分子分母同为负，商为正；若 $x_1>x_2$，同理分子分母同为正，商也为正。',
              '反之，若对任意 $x_1\\ne x_2$ 都有 $\\dfrac{f(x_1)-f(x_2)}{x_1-x_2}>0$，取 $x_1<x_2$，则分母为负，要使商为正，分子必为负。',
              '于是 $f(x_1)-f(x_2)<0$，即 $f(x_1)<f(x_2)$，由定义 $f$ 单调递增。'
            ] },
          { label: '动画 · 在图象上取两点比较大小',
            text: '拖动 $x_1$ 与间距 $h$，观察 $P_1$、$P_2$ 两点的纵坐标：只要 $x_1<x_2$，就一定有 $f(x_1)<f(x_2)$。',
            anim: {
              bounds: [-0.5, 3.4, -0.9, 9.8], equal: false, aspect: 0.62, duration: 10, pad: 26,
              params: [
                { key: 'x1', label: 'x₁ =', value: 1.0, min: 0.2, max: 2.2, step: 0.05 },
                { key: 'h', label: 'h =', value: 0.8, min: 0.3, max: 0.8, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '函数 $f(x)=x^{2}$ 在 $[0,+\\infty)$ 上的图象' },
                { at: 0.25, text: '在图象上取两点 $P_1(x_1,f(x_1))$、$P_2(x_2,f(x_2))$，其中 $x_2=x_1+h>x_1$' },
                { at: 0.50, text: '连成弦 $P_1P_2$：图象「向右上升」，直观看出 $f(x_1)<f(x_2)$' },
                { at: 0.72, text: '代数验证：$f(x_1)-f(x_2)=(x_1-x_2)(x_1+x_2)<0$，所以 $f(x_1)<f(x_2)$' },
                { at: 0.88, text: '这正是「单调递增」的定义，拖动 $x_1$、$h$ 结论始终成立' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'plot', fn: 'x*x', color: 'acc', width: 2.6, draw: [0.02, 0.20] },
                { type: 'polygon', pts: [['x1', 0], ['x1', 'x1*x1']], color: 'dim', width: 1.2,
                  dash: '5 4', from: 0.25 },
                { type: 'polygon', pts: [['x1+h', 0], ['x1+h', '(x1+h)*(x1+h)']], color: 'dim',
                  width: 1.2, dash: '5 4', from: 0.25 },
                { type: 'polygon', pts: [[0, 'x1*x1'], ['x1', 'x1*x1']], color: 'dim', width: 1.2,
                  dash: '3 3', from: 0.35 },
                { type: 'polygon', pts: [[0, '(x1+h)*(x1+h)'], ['x1+h', '(x1+h)*(x1+h)']], color: 'dim',
                  width: 1.2, dash: '3 3', from: 0.35 },
                { type: 'polygon', pts: [['x1', 'x1*x1'], ['x1+h', '(x1+h)*(x1+h)']], color: 'pink',
                  width: 2.6, draw: [0.50, 0.64] },
                { type: 'point', p: ['x1', 'x1*x1'], color: 'acc', r: 4.5, label: '$P_1$',
                  labelOffset: [-10, -6], from: 0.25 },
                { type: 'point', p: ['x1+h', '(x1+h)*(x1+h)'], color: 'pink', r: 4.5, label: '$P_2$',
                  labelOffset: [10, -6], from: 0.25 },
                { type: 'text', p: [2.62, 9.35], dyn: 'x1*x1', prefix: 'f(x₁) = ', color: 'acc',
                  size: 13.5, align: 'left', dx: 6, from: 0.35 },
                { type: 'text', p: [2.62, 8.65], dyn: '(x1+h)*(x1+h)', prefix: 'f(x₂) = ',
                  color: 'pink', size: 13.5, align: 'left', dx: 6, from: 0.35 },
                { type: 'text', p: [1.15, 8.55], text: '$x_2>x_1$ 时 $f(x_2)>f(x_1)$：单调递增',
                  color: 'dim', size: 13, from: 0.50, to: 0.71 },
                { type: 'text', p: [1.15, 8.55], text: '$f(x_1)-f(x_2)=(x_1-x_2)(x_1+x_2)<0$',
                  color: 'warn', size: 13, from: 0.72, to: 0.87 },
                { type: 'text', p: [1.15, 8.55], text: '拖动参数：$x_1$、$h$ 改变而结论不变', color: 'dim',
                  size: 13, from: 0.88 }
              ],
              caption: '单调递增的图象特征：图象自左向右上升，任意两点的连线斜率都为正。'
            } },
          { label: '例题',
            text: '证明函数 $f(x)=\\dfrac{1}{x}$ 在 $(0,+\\infty)$ 上单调递减，并写出 $f(x)=x^{2}-2x$ 的单调区间。',
            list: [
              '任取 $x_1,x_2\\in(0,+\\infty)$ 且 $x_1<x_2$。',
              '作差：$f(x_1)-f(x_2)=\\dfrac{1}{x_1}-\\dfrac{1}{x_2}=\\dfrac{x_2-x_1}{x_1x_2}$。',
              '由 $x_1<x_2$ 得 $x_2-x_1>0$；由 $x_1,x_2>0$ 得 $x_1x_2>0$，所以差为正，即 $f(x_1)>f(x_2)$。',
              '由定义，$f(x)=\\dfrac{1}{x}$ 在 $(0,+\\infty)$ 上单调递减。',
              '配方得 $f(x)=x^{2}-2x=(x-1)^{2}-1$，图象开口向上、对称轴为 $x=1$。',
              '所以单调递减区间为 $(-\\infty,1]$，单调递增区间为 $[1,+\\infty)$。'
            ],
            note: '多个单调区间之间用「和」或逗号隔开，**不能写成并集**。例如 $f(x)=\\dfrac{1}{x}$ 在 $(-\\infty,0)$ 和 $(0,+\\infty)$ 上分别单调递减，但不能说它在 $(-\\infty,0)\\cup(0,+\\infty)$ 上单调递减。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'func-max-min', kind: '定理', title: '函数的最大值与最小值',
        tags: ['最大值', '最小值', '最值', '单调性', '对称轴'],
        sections: [
          { label: '定义',
            text: '设函数 $y=f(x)$ 的定义域为 $D$，$x_0\\in D$。',
            list: [
              '若 $\\forall x\\in D$ 都有 $f(x)\\le f(x_0)$，则称 $f(x_0)$ 为 $f(x)$ 的**最大值**，记作 $y_{\\max}=f(x_0)$；',
              '若 $\\forall x\\in D$ 都有 $f(x)\\ge f(x_0)$，则称 $f(x_0)$ 为 $f(x)$ 的**最小值**，记作 $y_{\\min}=f(x_0)$。'
            ],
            note: '最值是「先有整体比较，再有具体数值」：必须存在一个 $x_0$ 使不等号取到等号，否则只能叫上界（下界）。' },
          { label: '定理 · 单调性与最值',
            text: '若函数 $f(x)$ 在闭区间 $[a,b]$ 上单调递增，则 $f(x)$ 在 $[a,b]$ 上的最小值为 $f(a)$，最大值为 $f(b)$；若单调递减，则最小值为 $f(b)$，最大值为 $f(a)$。',
            ordered: true, list: [
              '只证单调递增的情形。任取 $x\\in[a,b]$，则 $a\\le x\\le b$。',
              '当 $x=a$ 时等号成立；当 $x>a$ 时由单调递增得 $f(a)<f(x)$。所以对一切 $x\\in[a,b]$ 都有 $f(x)\\ge f(a)$。',
              '又 $f(a)$ 本身就是一个函数值（因为 $a\\in[a,b]$），所以 $f(a)$ 是 $f(x)$ 在 $[a,b]$ 上的最小值。',
              '同理，当 $x<b$ 时由单调递增得 $f(x)<f(b)$；当 $x=b$ 时取等号。所以对一切 $x\\in[a,b]$ 都有 $f(x)\\le f(b)$。',
              '而 $f(b)$ 也是函数值，所以 $f(b)$ 是最大值。单调递减的情形同理可证。'
            ],
            qa: '求二次函数在闭区间上最值的步骤：先配方求对称轴，再判断对称轴与区间的位置关系——轴在区间内则最值在顶点处，轴在区间外则用单调性在端点处取。' },
          { label: '动画 · 最值在顶点或端点处取得',
            text: '拖动区间左端点 $m$，观察 $f(x)=x^{2}-2x$ 在 $[m,3]$ 上的最小值怎样从顶点移到端点。',
            anim: {
              bounds: [-0.6, 3.4, -1.9, 3.7], equal: false, aspect: 0.62, duration: 10, pad: 26,
              params: [{ key: 'm', label: 'm =', value: 0.2, min: 0, max: 1.6, step: 0.05 }],
              steps: [
                { at: 0, text: '二次函数 $f(x)=x^{2}-2x$ 在区间 $[m,3]$ 上的图象（蓝色阴影为区间范围）' },
                { at: 0.25, text: '配方得 $f(x)=(x-1)^{2}-1$：对称轴 $x=1$，顶点 $(1,-1)$' },
                { at: 0.50, text: '当 $m\\le 1$ 时顶点落在区间内，最小值在顶点处取得：$f(1)=-1$' },
                { at: 0.72, text: '当 $m>1$ 时区间在对称轴右侧，$f$ 单调递增，最小值在左端点取得：$f(m)$' },
                { at: 0.88, text: '最大值总在离对称轴较远的端点取得，本例中 $f(3)=3$ 最大' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'polygon', pts: [['m', -1.9], ['m', 3.7], [3, 3.7], [3, -1.9]], close: true,
                  fill: 'acc', fillAlpha: 0.08, color: 'acc', width: 0, from: 0.05 },
                { type: 'plot', fn: 'x*x-2*x', color: 'acc', width: 2.8, draw: [0.02, 0.20] },
                { type: 'polygon', pts: [['m', 0], ['m', 'm*m-2*m']], color: 'warn', width: 1.6,
                  dash: '5 4', from: 0.10 },
                { type: 'polygon', pts: [[3, 0], [3, 3]], color: 'dim', width: 1.4, dash: '5 4',
                  from: 0.10 },
                { type: 'point', p: ['m', 'm*m-2*m'], color: 'warn', r: 4.5, label: '$m$',
                  labelOffset: [-6, -15], labelAlign: 'center', from: 0.10 },
                { type: 'point', p: [3, 3], color: 'acc2', r: 4.5, label: '$3$', labelOffset: [2, -15],
                  labelAlign: 'center', from: 0.10 },
                { type: 'point', p: [1, -1], color: 'pink', r: 4.5, label: '顶点', labelOffset: [10, 8],
                  from: 0.30 },
                { type: 'point', p: ['max(m,1)', 'max(m,1)*max(m,1)-2*max(m,1)'], color: 'pink', r: 5.5,
                  from: 0.55 },
                { type: 'text', p: [2.1, 3.35], dyn: 'm*m-2*m', prefix: 'f(m) = ', color: 'warn',
                  size: 13.5, from: 0.20 },
                { type: 'text', p: [-0.5, 3.35], text: '$m\\le 1$：最小值 $f(1)=-1$', color: 'pink',
                  size: 13, align: 'left', from: 0.50, to: 0.71 },
                { type: 'text', p: [-0.5, 3.35], text: '$m>1$：最小值 $f(m)$（左端点）', color: 'warn',
                  size: 13, align: 'left', from: 0.72, to: 0.87 },
                { type: 'text', p: [-0.5, 3.35], text: '最大值 $f(3)=3$（右端点）', color: 'acc2',
                  size: 13, align: 'left', from: 0.88 }
              ],
              caption: '二次函数在闭区间上的最值只可能在顶点或端点处取得，关键在于对称轴与区间的相对位置。'
            } },
          { label: '例题',
            text: '求函数 $f(x)=x^{2}-2x$ 在下列区间上的最大值与最小值：(1) $[0,3]$；(2) $[2,3]$。',
            list: [
              '配方得 $f(x)=(x-1)^{2}-1$，图象开口向上，对称轴为 $x=1$，顶点为 $(1,-1)$。',
              '(1) 区间 $[0,3]$ 包含对称轴 $x=1$，所以最小值在顶点处取得：$y_{\\min}=f(1)=-1$。',
              '(1) 最大值在端点处取得，比较两端点：$f(0)=0$，$f(3)=3$。因为 $3>0$，所以 $y_{\\max}=f(3)=3$。',
              '(2) 区间 $[2,3]$ 完全在对称轴右侧，$f$ 在 $[2,3]$ 上单调递增。',
              '(2) 所以 $y_{\\min}=f(2)=0$，$y_{\\max}=f(3)=3$。'
            ],
            note: '若把区间改成开区间或含参数的区间，最值可能取不到，此时只能说「无最大值」或需要分类讨论。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'power-func', kind: '性质', title: '幂函数与五个常见幂函数的图象',
        tags: ['幂函数', '五个幂函数', '单调性', '奇偶性', '过定点'],
        sections: [
          { label: '定义',
            text: '一般地，函数 $y=x^{\\alpha}$ 叫做**幂函数**，其中 $x$ 是自变量，$\\alpha$ 是常数。',
            note: '幂函数与指数函数不同：幂函数的**底数是自变量**、指数是常数；指数函数的底数是常数、指数是自变量。' },
          { label: '五个常见幂函数的性质', ordered: false, list: [
              '$y=x$：定义域 $\\mathbf{R}$，值域 $\\mathbf{R}$，奇函数，在 $\\mathbf{R}$ 上单调递增；',
              '$y=x^{2}$：定义域 $\\mathbf{R}$，值域 $[0,+\\infty)$，偶函数，在 $[0,+\\infty)$ 上单调递增；',
              '$y=x^{3}$：定义域 $\\mathbf{R}$，值域 $\\mathbf{R}$，奇函数，在 $\\mathbf{R}$ 上单调递增；',
              '$y=x^{\\frac{1}{2}}=\\sqrt{x}$：定义域 $[0,+\\infty)$，值域 $[0,+\\infty)$，非奇非偶，在 $[0,+\\infty)$ 上单调递增；',
              '$y=x^{-1}=\\dfrac{1}{x}$：定义域 $\\{x\\mid x\\ne 0\\}$，值域 $\\{y\\mid y\\ne 0\\}$，奇函数，在 $(0,+\\infty)$ 上单调递减；',
              '五个图象都经过点 $(1,1)$，且除 $y=x^{-1}$ 外都经过原点。'
            ] },
          { label: '证明 · 三次幂函数在 R 上单调递增',
            ordered: true, list: [
              '任取 $x_1,x_2\\in\\mathbf{R}$ 且 $x_1<x_2$。',
              '作差：$f(x_1)-f(x_2)=x_1^{3}-x_2^{3}=(x_1-x_2)(x_1^{2}+x_1x_2+x_2^{2})$。',
              '由 $x_1<x_2$ 得 $x_1-x_2<0$。',
              '把第二个因式配方：$x_1^{2}+x_1x_2+x_2^{2}=\\dfrac{1}{2}\\left[(x_1+x_2)^{2}+x_1^{2}+x_2^{2}\\right]$。',
              '因为 $x_1<x_2$，所以 $x_1$、$x_2$ 不可能同时为 $0$，于是 $x_1^{2}+x_2^{2}>0$，从而第二个因式 $>0$。',
              '一负一正之积为负，所以 $f(x_1)-f(x_2)<0$，即 $f(x_1)<f(x_2)$，$y=x^{3}$ 在 $\\mathbf{R}$ 上单调递增。'
            ],
            qa: '幂函数 $y=x^{\\alpha}$ 在 $(0,+\\infty)$ 上一定过点 $(1,1)$，且当 $\\alpha>0$ 时单调递增、$\\alpha<0$ 时单调递减。' },
          { label: '动画 · 五个幂函数的图象',
            text: '依次画出 $y=x$、$y=x^{2}$、$y=x^{3}$、$y=\\sqrt{x}$、$y=\\dfrac{1}{x}$ 的图象，观察它们的公共点与单调性。',
            anim: {
              bounds: [-2.8, 2.8, -2.2, 3.4], equal: false, aspect: 0.60, duration: 11, pad: 26,
              steps: [
                { at: 0, text: '幂函数 $y=x^{\\alpha}$，其中 $\\alpha$ 是常数。先看五个最常见的幂函数' },
                { at: 0.14, text: '$y=x$（$\\alpha=1$，蓝色）与 $y=x^{2}$（$\\alpha=2$，绿色）' },
                { at: 0.38, text: '$y=x^{3}$（$\\alpha=3$，橙色）：奇函数，在 $\\mathbf{R}$ 上单调递增' },
                { at: 0.58, text: '$y=x^{\\frac{1}{2}}=\\sqrt{x}$（$\\alpha=\\frac{1}{2}$，粉色）：定义域 $[0,+\\infty)$，图象只在第一象限' },
                { at: 0.78, text: '$y=x^{-1}=\\dfrac{1}{x}$（$\\alpha=-1$，灰色）：在 $(0,+\\infty)$ 上单调递减，图象不过原点' },
                { at: 0.90, text: '五个图象都经过点 $(1,1)$：因为 $1^{\\alpha}=1$ 对任何 $\\alpha$ 都成立' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'grid', step: 1, alpha: 0.15 },
                { type: 'plot', fn: 'x', color: 'acc', width: 2.4, draw: [0.02, 0.12] },
                { type: 'plot', fn: 'x*x', color: 'acc2', width: 2.4, draw: [0.14, 0.24] },
                { type: 'plot', fn: 'x*x*x', color: 'warn', width: 2.4, draw: [0.38, 0.48] },
                { type: 'plot', fn: 'sqrt(x)', color: 'pink', width: 2.4, draw: [0.58, 0.68] },
                { type: 'plot', fn: '1/x', color: 'txt', width: 2.2, draw: [0.78, 0.88] },
                { type: 'point', p: [1, 1], color: 'warn', r: 5, label: '$(1,1)$', labelOffset: [10, 12],
                  from: 0.90 },
                { type: 'text', p: [2.1, 2.9], text: '$y=x^{2}$', color: 'acc2', size: 13.5, from: 0.14 },
                { type: 'text', p: [1.62, 1.30], text: '$y=x$', color: 'acc', size: 13.5, from: 0.14 },
                { type: 'text', p: [1.45, 2.30], text: '$y=x^{3}$', color: 'warn', size: 13.5, from: 0.38 },
                { type: 'text', p: [2.28, 1.50], text: '$y=\\sqrt{x}$', color: 'pink', size: 13.5,
                  from: 0.58 },
                { type: 'text', p: [-2.72, 2.9], text: '$y=\\dfrac{1}{x}$', color: 'txt', size: 13.5,
                  align: 'left', from: 0.78 },
                { type: 'text', p: [0, -1.95], text: '五个图象都过 $(1,1)$，且在 $(0,+\\infty)$ 上 $\\alpha>0$ 递增、$\\alpha<0$ 递减',
                  color: 'dim', size: 12.5, from: 0.90 }
              ],
              caption: '幂函数的图象都过点 $(1,1)$；第一象限内的图象由 $\\alpha$ 的正负决定增减，其余象限由定义域与奇偶性决定。'
            } },
          { label: '例题',
            text: '比较下列各组数的大小：(1) $1.5^{\\frac{1}{2}}$ 与 $1.7^{\\frac{1}{2}}$；(2) $2.1^{-1}$ 与 $2.3^{-1}$。',
            list: [
              '(1) 两个数都是幂函数 $y=x^{\\frac{1}{2}}$ 的函数值，该函数在 $[0,+\\infty)$ 上单调递增。',
              '(1) 因为 $1.5<1.7$，所以 $1.5^{\\frac{1}{2}}<1.7^{\\frac{1}{2}}$。',
              '(2) 两个数都是幂函数 $y=x^{-1}$ 的函数值，该函数在 $(0,+\\infty)$ 上单调递减。',
              '(2) 因为 $2.1<2.3$，所以 $2.1^{-1}>2.3^{-1}$。'
            ],
            note: '比较大小的通用思路：把两个数看成同一个幂函数（或指数函数）在不同自变量处的函数值，再用单调性判断。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'func-zero', kind: '定理', title: '函数的零点与方程的根',
        tags: ['零点', '方程的根', '零点存在定理', '连续性', '唯一性'],
        sections: [
          { label: '定义与等价关系',
            text: '对于函数 $y=f(x)$，使 $f(x)=0$ 的实数 $x$ 叫做函数 $y=f(x)$ 的**零点**。',
            display: 'f(x) \\text{ 有零点 } \\iff f(x)=0 \\text{ 有实数根 } \\iff y=f(x) \\text{ 的图象与 } x \\text{ 轴有公共点}',
            note: '零点是**一个实数**（不是点，也不是坐标）；函数图象与 $x$ 轴交点的横坐标才是零点。' },
          { label: '定理 · 零点存在定理',
            text: '如果函数 $y=f(x)$ 在闭区间 $[a,b]$ 上的图象是一条**连续不断**的曲线，且 $f(a)\\cdot f(b)<0$，那么函数 $y=f(x)$ 在区间 $(a,b)$ 内至少有一个零点，即存在 $c\\in(a,b)$，使得 $f(c)=0$。',
            ordered: true, list: [
              '条件 $f(a)\\cdot f(b)<0$ 说明 $f(a)$ 与 $f(b)$ 异号，即点 $(a,f(a))$ 与 $(b,f(b))$ 分别位于 $x$ 轴的两侧。',
              '条件「图象连续不断」说明曲线从 $(a,f(a))$ 到 $(b,f(b))$ 中间没有断开。',
              '一条从 $x$ 轴一侧连到另一侧的连续曲线，必然要穿过 $x$ 轴。',
              '设交点横坐标为 $c$，则 $f(c)=0$，$c$ 就是 $f(x)$ 的零点。'
            ],
            note: '定理只说明「至少有一个」零点，不能确定个数；反过来，$f(a)f(b)>0$ 时区间内也可能有零点（例如 $f(x)=x^{2}-1$ 在 $[-2,2]$ 上）。' },
          { label: '定理 · 零点的唯一性',
            text: '若函数 $f(x)$ 在 $[a,b]$ 上图象连续不断、单调，且 $f(a)\\cdot f(b)<0$，则 $f(x)$ 在 $(a,b)$ 内**有且只有一个**零点。',
            ordered: true, list: [
              '由零点存在定理，$f(x)$ 在 $(a,b)$ 内至少有一个零点，记作 $c$。',
              '假设还存在另一个零点 $d\\in(a,b)$，$d\\ne c$。不妨设 $c<d$。',
              '因为 $f$ 在 $[a,b]$ 上单调，且 $c<d$，所以 $f(c)<f(d)$（或 $f(c)>f(d)$），即 $f(c)\\ne f(d)$。',
              '但 $f(c)=0$、$f(d)=0$，与 $f(c)\\ne f(d)$ 矛盾，所以假设不成立。',
              '因此 $f(x)$ 在 $(a,b)$ 内有且只有一个零点。'
            ],
            qa: '判断零点个数的常用组合：**零点存在定理**说明「有」，**单调性**说明「只有一个」，两者合起来就是「有且只有一个」。' },
          { label: '动画 · 连续曲线穿过 x 轴',
            text: '拖动区间右端点 $b$，观察 $f(0)$ 与 $f(b)$ 何时异号，以及曲线何时穿过 $x$ 轴。',
            anim: {
              bounds: [-0.25, 1.80, -1.4, 4.8], equal: false, aspect: 0.62, duration: 10, pad: 26,
              params: [{ key: 'b', label: 'b =', value: 1.20, min: 0.30, max: 1.60, step: 0.05 }],
              steps: [
                { at: 0, text: '函数 $f(x)=x^{3}+x-1$ 在 $[0,b]$ 上的图象，$f(0)=-1<0$' },
                { at: 0.22, text: '拖动 $b$：$f(b)=b^{3}+b-1$ 的值随 $b$ 增大而增大，符号会发生变化' },
                { at: 0.45, text: '当 $f(b)>0$ 时，$f(0)$ 与 $f(b)$ 异号，即 $f(0)\\cdot f(b)<0$' },
                { at: 0.62, text: '图象连续不断，从 $x$ 轴下方穿到上方，所以在 $(0,b)$ 内至少有一个零点' },
                { at: 0.78, text: '零点就是图象与 $x$ 轴交点的横坐标，图中 $x_0\\approx 0.682$' },
                { at: 0.90, text: '又 $f(x)=x^{3}+x-1$ 在 $\\mathbf{R}$ 上单调递增，所以这个零点是唯一的' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'plot', fn: 'x*x*x+x-1', color: 'acc', width: 2.6, draw: [0.02, 0.20] },
                { type: 'polygon', pts: [[0, 0], [0, -1]], color: 'dim', width: 1.4, dash: '5 4',
                  from: 0.10 },
                { type: 'point', p: [0, -1], color: 'acc', r: 4.5, label: '$A$', labelOffset: [10, 6],
                  from: 0.10 },
                { type: 'polygon', pts: [['b', 0], ['b', 'b*b*b+b-1']], color: 'warn', width: 1.6,
                  dash: '5 4', from: 0.10 },
                { type: 'point', p: ['b', 'b*b*b+b-1'], color: 'warn', r: 4.5, label: '$B$',
                  labelOffset: [10, 6], from: 0.10 },
                { type: 'point', p: [0.682, 0], color: 'pink', r: 5, label: '$x_0$', labelOffset: [-2, 16],
                  labelAlign: 'center', from: 0.78 },
                { type: 'text', p: [1.32, 4.30], dyn: 'b*b*b+b-1', prefix: 'f(b) = ', color: 'warn',
                  size: 13.5, from: 0.22 },
                { type: 'text', p: [0.80, -1.16], text: '$f(b)<0$：两端同号，不能断定有零点',
                  color: 'dim', size: 12.5, from: 0.22, to: 0.44 },
                { type: 'text', p: [0.80, -1.16], text: '$f(0)\\cdot f(b)<0$：两端异号', color: 'warn',
                  size: 12.5, from: 0.45, to: 0.61 },
                { type: 'text', p: [0.80, -1.16], text: '图象连续，必穿过 $x$ 轴 $\\Rightarrow$ 至少一个零点',
                  color: 'acc', size: 12.5, from: 0.62, to: 0.77 },
                { type: 'text', p: [0.80, -1.16], text: '零点 $x_0$ 就是交点横坐标 $\\approx 0.682$',
                  color: 'pink', size: 12.5, from: 0.78, to: 0.89 },
                { type: 'text', p: [0.80, -1.16], text: '又 $f$ 单调递增 $\\Rightarrow$ 零点唯一', color: 'acc2',
                  size: 12.5, from: 0.90 }
              ],
              caption: '零点存在定理需要「连续」与「异号」两个条件同时满足；再加上单调性就能确定零点的个数。'
            } },
          { label: '例题',
            text: '证明函数 $f(x)=x^{3}+x-1$ 在区间 $(0,1)$ 内有且只有一个零点。',
            list: [
              '先看存在性：$f(0)=0+0-1=-1<0$，$f(1)=1+1-1=1>0$。',
              '$f(x)=x^{3}+x-1$ 是多项式函数，图象在 $[0,1]$ 上连续不断，且 $f(0)\\cdot f(1)<0$。',
              '由零点存在定理，$f(x)$ 在 $(0,1)$ 内至少有一个零点。',
              '再看唯一性：任取 $x_1<x_2$，$f(x_1)-f(x_2)=(x_1^{3}-x_2^{3})+(x_1-x_2)$。',
              '由 $x_1<x_2$ 得 $x_1^{3}<x_2^{3}$、$x_1<x_2$，所以两项都小于 $0$，差为负，即 $f(x_1)<f(x_2)$。',
              '所以 $f(x)$ 在 $\\mathbf{R}$ 上单调递增，零点至多一个。结合存在性，$f(x)$ 在 $(0,1)$ 内有且只有一个零点。'
            ],
            note: '「有且只有一个」的证明结构：用零点存在定理证明「有」，用单调性证明「只有一个」。' }
        ]
      },

      /* ---------------------------------------------------------------- */
      {
        id: 'piecewise-func', kind: '定义', title: '分段函数及其图象',
        tags: ['分段函数', '定义域', '值域', '分段点', '空心点'],
        sections: [
          { label: '定义',
            text: '在定义域的不同子集上，对应关系用不同的式子来表示的函数，叫做**分段函数**。例如',
            display: 'f(x)=\\begin{cases}x+1, & x<0\\\\ x^{2}, & x\\ge 0\\end{cases}',
            list: [
              '分段函数是一个函数，不是几个函数，它只是「对应关系分了几段」；',
              '它的定义域是各段定义域的**并集**，本例中为 $\\mathbf{R}$；',
              '它的值域是各段值域的**并集**，本例中为 $(-\\infty,1)\\cup[0,+\\infty)=\\mathbf{R}$。'
            ] },
          { label: '推导 · 值域是各段值域的并集',
            text: '设 $f(x)$ 的定义域 $D=D_1\\cup D_2$，在 $D_1$ 上 $f(x)=f_1(x)$，值域为 $A_1$；在 $D_2$ 上 $f(x)=f_2(x)$，值域为 $A_2$。记 $f$ 的值域为 $A$。',
            ordered: true, list: [
              '任取 $y\\in A_1$，由 $A_1$ 的定义存在 $x\\in D_1$ 使 $f_1(x)=y$。因为 $D_1\\subseteq D$，所以 $f(x)=f_1(x)=y$，即 $y\\in A$。于是 $A_1\\subseteq A$。',
              '同理 $A_2\\subseteq A$，所以 $A_1\\cup A_2\\subseteq A$。',
              '反之任取 $y\\in A$，存在 $x\\in D$ 使 $f(x)=y$。因为 $D=D_1\\cup D_2$，所以 $x\\in D_1$ 或 $x\\in D_2$。',
              '若 $x\\in D_1$，则 $y=f_1(x)\\in A_1$；若 $x\\in D_2$，则 $y=f_2(x)\\in A_2$。两种情形都有 $y\\in A_1\\cup A_2$，所以 $A\\subseteq A_1\\cup A_2$。',
              '两个方向合起来得 $A=A_1\\cup A_2$，即分段函数的值域是各段值域的并集。'
            ] },
          { label: '求值的步骤', ordered: true, list: [
              '先看自变量落在哪一段，确定要用哪一个式子；',
              '注意分段点归属哪一段（本例中 $x=0$ 归第二段，因为条件是 $x\\ge 0$）；',
              '把自变量代入该段的式子计算；',
              '画图象时，不含端点的部分在端点处画**空心点**，含端点的部分画**实心点**。'
            ] },
          { label: '动画 · 分段图象与取值',
            text: '拖动 $x_0$，观察它落在哪一段、对应的图象是哪一支、函数值是多少。',
            anim: {
              bounds: [-2.6, 2.6, -1.4, 3.4], equal: true, aspect: 0.68, duration: 10, pad: 24,
              params: [{ key: 'x0', label: 'x₀ =', value: 1.2, min: -2.4, max: 1.7, step: 0.05 }],
              steps: [
                { at: 0, text: '分段函数 $f(x)=\\begin{cases}x+1, & x<0\\\\ x^{2}, & x\\ge 0\\end{cases}$' },
                { at: 0.22, text: '$x<0$ 时用第一段：图象是直线 $y=x+1$ 在 $y$ 轴左侧的部分，不含端点 $(0,1)$（空心点）' },
                { at: 0.48, text: '$x\\ge 0$ 时用第二段：图象是抛物线 $y=x^{2}$ 在 $y$ 轴右侧的部分，含端点 $(0,0)$（实心点）' },
                { at: 0.68, text: '拖动 $x_0$：先判断 $x_0$ 属于哪一段，再代入对应的式子' },
                { at: 0.86, text: '例如 $x_0=-1.5$ 时用第一段得 $f(-1.5)=-0.5$；$x_0=1.5$ 时用第二段得 $f(1.5)=2.25$' }
              ],
              items: [
                { type: 'axes', color: 'dim', ticks: true, step: 1, xlabel: 'x', ylab: 'y', alpha: 0.85 },
                { type: 'plot', fn: 'x<0 ? x+1 : NaN', color: 'acc', width: 2.6, draw: [0.04, 0.20] },
                { type: 'plot', fn: 'x>=0 ? x*x : NaN', color: 'acc2', width: 2.6, draw: [0.30, 0.46] },
                { type: 'circle', c: [0, 1], r: 0.075, color: 'acc', width: 2.2, from: 0.30 },
                { type: 'point', p: [0, 0], color: 'acc2', r: 4.5, from: 0.30 },
                { type: 'polygon', pts: [['x0', 0], ['x0', 'x0<0 ? x0+1 : x0*x0']], color: 'pink',
                  width: 1.5, dash: '5 4', from: 0.05 },
                { type: 'point', p: ['x0', 'x0<0 ? x0+1 : x0*x0'], color: 'pink', r: 4.5,
                  label: '$P$', labelOffset: [10, -4], from: 0.05 },
                { type: 'text', p: [0.75, 3.10], text: '$y=x^{2}$（$x\\ge 0$）', color: 'acc2', size: 13.5,
                  from: 0.48 },
                { type: 'text', p: [-2.5, 2.30], text: '$y=x+1$（$x<0$）', color: 'acc', size: 13.5,
                  align: 'left', from: 0.22 },
                { type: 'text', p: [1.85, 1.02], text: '空心点：$(0,1)$ 取不到', color: 'acc', size: 12.5,
                  align: 'left', from: 0.30, to: 0.67 },
                { type: 'text', p: [1.85, 1.02], text: '实心点：$(0,0)$ 取得到', color: 'acc2', size: 12.5,
                  align: 'left', from: 0.68, to: 0.85 },
                { type: 'text', p: [2.55, -1.16], dyn: 'x0<0 ? x0+1 : x0*x0', prefix: 'f(x₀) = ',
                  color: 'pink', size: 14, align: 'right', from: 0.05 },
                { type: 'text', p: [0, -1.16], text: '分段点 $x=0$ 归第二段，所以 $f(0)=0$', color: 'dim',
                  size: 12.5, align: 'left', from: 0.86 }
              ],
              caption: '分段函数在分段点处的取值由该点的归属决定，画图时用空心点与实心点区分。'
            } },
          { label: '例题 1',
            text: '已知 $f(x)=\\begin{cases}x+1, & x<0\\\\ x^{2}, & x\\ge 0\\end{cases}$，求 $f(-2)$、$f(0)$、$f(3)$ 的值。',
            list: [
              '因为 $-2<0$，属于第一段，所以 $f(-2)=-2+1=-1$。',
              '因为 $0\\ge 0$，属于第二段，所以 $f(0)=0^{2}=0$。',
              '因为 $3\\ge 0$，属于第二段，所以 $f(3)=3^{2}=9$。'
            ] },
          { label: '例题 2',
            text: '对上面的 $f(x)$，解不等式 $f(x)>2$。',
            list: [
              '当 $x<0$ 时，$f(x)=x+1>2$，解得 $x>1$，与 $x<0$ 矛盾，此时无解。',
              '当 $x\\ge 0$ 时，$f(x)=x^{2}>2$，解得 $x>\\sqrt{2}$ 或 $x<-\\sqrt{2}$，与 $x\\ge 0$ 取交集得 $x>\\sqrt{2}$。',
              '两种情形取并集，所以不等式的解集为 $\\{x\\mid x>\\sqrt{2}\\}$。'
            ],
            note: '解分段函数的不等式，要在每一段内分别求解，再与这一段的自变量范围取交集，最后把所有段的结果取并集。' }
        ]
      }

      ]
    }

    ]
  }]
});

