/* ==========================================================================
   data-bx2.js —— 必修 第二册：平面向量 / 复数 / 立体几何 / 统计 / 概率
   格式：window.MATH_DATA_PARTS.push({ books: [...] })，由 assets/app.js 自动合并
   ========================================================================== */
window.MATH_DATA_PARTS = window.MATH_DATA_PARTS || [];
window.MATH_DATA_PARTS.push({
  books: [{
    id: 'bx2',
    title: '必修 第二册',
    subtitle: '平面向量 · 复数 · 立体几何 · 统计 · 概率',
    chapters: [

    /* ==================================================================== */
    {
      id: 'c2-6', no: '第六章', title: '平面向量及其应用',
      blocks: [
      {
        id: 'vec-collinear', kind: '定理', title: '向量共线定理 $\\vec{b}=\\lambda\\vec{a}$',
        tags: ['平面向量', '共线定理', '数乘', '三点共线', '基底'],
        sections: [
          { label: '定理', text: '设 $\\vec{a}$ 是非零向量，则向量 $\\vec{b}$ 与 $\\vec{a}$ 共线的充要条件是：存在唯一一个实数 $\\lambda$，使 $\\vec{b}=\\lambda\\vec{a}$。',
            display: '\\vec{b}\\parallel\\vec{a}\\iff \\vec{b}=\\lambda\\vec{a}\\quad(\\lambda\\in\\mathbf{R},\\ \\vec{a}\\ne\\vec{0})',
            note: '为什么要求 $\\vec{a}\\ne\\vec{0}$？因为规定 $\\lambda\\vec{0}=\\vec{0}$，若 $\\vec{a}=\\vec{0}$，则任何 $\\vec{b}$ 都与 $\\vec{a}$ 共线，但当 $\\vec{b}\\ne\\vec{0}$ 时找不到满足 $\\vec{b}=\\lambda\\vec{0}$ 的 $\\lambda$；而 $\\vec{b}=\\vec{0}$ 时 $\\lambda$ 又可以取任意实数。唯一性一旦破坏，$\\lambda$ 就不能用来「刻画」向量了。' },
          { label: '证明', text: '把「共线」翻译成「成比例」，需要分别证明充分性与必要性。',
            ordered: true, list: [
              '充分性：设 $\\vec{b}=\\lambda\\vec{a}$。当 $\\lambda>0$ 时 $\\vec{b}$ 与 $\\vec{a}$ 同向且 $|\\vec{b}|=\\lambda|\\vec{a}|$；当 $\\lambda<0$ 时 $\\vec{b}$ 与 $\\vec{a}$ 反向；当 $\\lambda=0$ 时 $\\vec{b}=\\vec{0}$。三种情形下 $\\vec{b}$ 都与 $\\vec{a}$ 共线。',
              '必要性之存在性：设 $\\vec{b}\\parallel\\vec{a}$ 且 $\\vec{a}\\ne\\vec{0}$。取与 $\\vec{a}$ 同向的单位向量 $\\vec{e}=\\dfrac{\\vec{a}}{|\\vec{a}|}$。',
              '因为 $\\vec{b}\\parallel\\vec{a}$，所以 $\\vec{b}$ 与 $\\vec{e}$ 也共线。令 $\\lambda=|\\vec{b}|$（$\\vec{b}$ 与 $\\vec{e}$ 同向时）或 $\\lambda=-|\\vec{b}|$（$\\vec{b}$ 与 $\\vec{e}$ 反向时），则 $\\vec{b}=\\lambda\\vec{e}$。',
              '于是 $\\vec{b}=\\lambda\\vec{e}=\\lambda\\cdot\\dfrac{\\vec{a}}{|\\vec{a}|}=\\dfrac{\\lambda}{|\\vec{a}|}\\vec{a}$，取 $\\mu=\\dfrac{\\lambda}{|\\vec{a}|}$，即得 $\\vec{b}=\\mu\\vec{a}$，存在性得证。',
              '必要性之唯一性：若 $\\vec{b}=\\lambda_1\\vec{a}$ 且 $\\vec{b}=\\lambda_2\\vec{a}$，两式相减得 $(\\lambda_1-\\lambda_2)\\vec{a}=\\vec{0}$。因为 $\\vec{a}\\ne\\vec{0}$，所以 $\\lambda_1-\\lambda_2=0$，即 $\\lambda_1=\\lambda_2$。',
              '综上，$\\vec{b}\\parallel\\vec{a}\\iff\\vec{b}=\\lambda\\vec{a}$（$\\vec{a}\\ne\\vec{0}$），且这样的 $\\lambda$ 唯一。'
            ],
            qa: '常用推论：$A$、$B$、$C$ 三点共线 $\\iff \\overrightarrow{AB}=\\lambda\\overrightarrow{AC}$；若 $\\overrightarrow{OP}=x\\overrightarrow{OA}+y\\overrightarrow{OB}$ 且 $x+y=1$，则 $P$、$A$、$B$ 三点共线（反之亦然）。' },
          { label: '动画 · 数乘的伸缩', text: '拖动滑块改变 $\\lambda$：$|\\lambda|$ 决定 $\\vec{b}$ 的长度是 $\\vec{a}$ 的几倍，$\\lambda$ 的正负决定 $\\vec{b}$ 与 $\\vec{a}$ 同向还是反向，但 $\\vec{b}$ 始终与 $\\vec{a}$ 共线。',
            anim: {
              bounds: [-3.2, 3.4, -2.0, 2.0], equal: true, aspect: 0.62, duration: 9, pad: 26,
              params: [{ key: 'lam', label: 'λ =', value: 1.5, min: -2, max: 2, step: 0.1 }],
              steps: [
                { at: 0, text: '取定非零向量 $\\vec{a}$（蓝色），它的方向就是基准方向' },
                { at: 0.34, text: '作 $\\vec{b}=\\lambda\\vec{a}$：$\\lambda=1.5$ 时 $\\vec{b}$ 与 $\\vec{a}$ 同向，长度是 $|\\vec{a}|$ 的 $1.5$ 倍' },
                { at: 0.68, text: '把 $\\lambda$ 拖到负数：$\\vec{b}$ 与 $\\vec{a}$ 反向，但两个向量的终点始终落在同一条直线上' }
              ],
              items: [
                { type: 'axes', color: 'line', alpha: 0.5 },
                { type: 'grid', step: 1, color: 'line', alpha: 0.28 },
                { type: 'line', p1: [0, 0], p2: [1.4, 0.7], color: 'dim', width: 1.4, dash: '7 5', alpha: 0.85 },
                { type: 'vector', from: [0, 0], to: [1.4, 0.7], color: 'acc', width: 3.2, label: '$\\vec{a}$', labelOffset: [0, -10] },
                { type: 'vector', from: [0, 0], to: ['1.4*lam', '0.7*lam'], color: 'warn', width: 3.2,
                  label: '$\\vec{b}=\\lambda\\vec{a}$', labelOffset: [0, -12], alpha: 'clamp((t-0.34)/0.06,0,1)' },
                { type: 'point', p: ['1.4*lam', '0.7*lam'], color: 'warn', r: 4.5, from: 0.34, fade: 0.05 },
                { type: 'text', p: [-3.05, 1.72], text: '$\\vec{b}$ 与 $\\vec{a}$ 始终共线', color: 'dim', size: 14, align: 'left' },
                { type: 'text', p: [3.25, -1.72], dyn: 'lam', digits: 2, prefix: 'λ = ', color: 'warn', size: 15, align: 'right', from: 0.34 },
                { type: 'text', p: [0, -1.78], text: '$\\lambda$ 的绝对值决定长度倍数，符号决定方向', color: 'dim', size: 13.5, from: 0.68 }
              ],
              caption: '$\\lambda>0$ 同向，$\\lambda<0$ 反向，$\\lambda=0$ 时 $\\vec{b}=\\vec{0}$——三种情形合起来就是「共线」。'
            } },
          { label: '例题', text: '已知 $\\vec{a}$、$\\vec{b}$ 不共线，$\\overrightarrow{OA}=\\vec{a}+2\\vec{b}$，$\\overrightarrow{OB}=3\\vec{a}-\\vec{b}$，$\\overrightarrow{OC}=5\\vec{a}+3\\vec{b}$，判断 $A$、$B$、$C$ 三点是否共线。',
            list: [
              '$\\overrightarrow{AB}=\\overrightarrow{OB}-\\overrightarrow{OA}=(3\\vec{a}-\\vec{b})-(\\vec{a}+2\\vec{b})=2\\vec{a}-3\\vec{b}$。',
              '$\\overrightarrow{AC}=\\overrightarrow{OC}-\\overrightarrow{OA}=(5\\vec{a}+3\\vec{b})-(\\vec{a}+2\\vec{b})=4\\vec{a}+\\vec{b}$。',
              '若三点共线，则存在实数 $\\lambda$ 使 $2\\vec{a}-3\\vec{b}=\\lambda(4\\vec{a}+\\vec{b})=\\lambda\\cdot 4\\vec{a}+\\lambda\\cdot\\vec{b}$。因为 $\\vec{a}$、$\\vec{b}$ 不共线，比较系数得 $2=4\\lambda$ 且 $-3=\\lambda$，两式矛盾。',
              '所以不存在这样的 $\\lambda$，$A$、$B$、$C$ 三点不共线。'
            ],
            note: '「$\\vec{a}$、$\\vec{b}$ 不共线」保证了表示法唯一：$\\lambda_1\\vec{a}+\\mu_1\\vec{b}=\\lambda_2\\vec{a}+\\mu_2\\vec{b}\\iff\\lambda_1=\\lambda_2 \\text{ 且 } \\mu_1=\\mu_2$。比较系数正是靠它。' }
        ]
      },
      {
        id: 'vec-basis', kind: '定理', title: '平面向量基本定理（基底分解）',
        tags: ['平面向量', '基底', '分解', '平行四边形法则', '坐标'],
        sections: [
          { label: '定理', text: '如果 $\\vec{e}_1$、$\\vec{e}_2$ 是同一平面内两个不共线的向量，那么对于这一平面内任意一个向量 $\\vec{a}$，存在唯一一对实数 $\\lambda_1$、$\\lambda_2$，使 $\\vec{a}=\\lambda_1\\vec{e}_1+\\lambda_2\\vec{e}_2$。',
            display: '\\vec{a}=\\lambda_1\\vec{e}_1+\\lambda_2\\vec{e}_2',
            list: [
              '不共线的向量 $\\vec{e}_1$、$\\vec{e}_2$ 叫做这一平面内所有向量的一组基底。',
              '$\\lambda_1\\vec{e}_1$、$\\lambda_2\\vec{e}_2$ 叫做 $\\vec{a}$ 在基底 $\\{\\vec{e}_1,\\vec{e}_2\\}$ 下的分解式。',
              '取 $\\vec{e}_1=(1,0)$、$\\vec{e}_2=(0,1)$，定理就退化为「平面直角坐标系中向量的坐标表示」——坐标的本质就是一组基底的系数。'
            ] },
          { label: '动画 · 平行四边形的分解', text: '拖动 $\\lambda_1$、$\\lambda_2$ 观察：不管 $\\vec{a}$ 怎么变，总能在两个基底方向上「量出」唯一的两个系数。',
            anim: {
              bounds: [-4.8, 4.8, -3.0, 3.0], equal: true, aspect: 0.62, duration: 10, pad: 26,
              params: [
                { key: 'l1', label: 'λ₁ =', value: 1.3, min: -1.6, max: 1.6, step: 0.1 },
                { key: 'l2', label: 'λ₂ =', value: 1.1, min: -1.6, max: 1.6, step: 0.1 }
              ],
              steps: [
                { at: 0, text: '取不共线的 $\\vec{e}_1$、$\\vec{e}_2$ 作为基底（绿、粉）' },
                { at: 0.30, text: '任取一个向量 $\\vec{a}=\\overrightarrow{OP}$' },
                { at: 0.44, text: '过 $P$ 作平行于 $\\vec{e}_2$ 的直线，交 $\\vec{e}_1$ 所在直线于 $M$，得 $\\overrightarrow{OM}=\\lambda_1\\vec{e}_1$' },
                { at: 0.62, text: '同理 $\\overrightarrow{ON}=\\lambda_2\\vec{e}_2$，由平行四边形法则 $\\vec{a}=\\lambda_1\\vec{e}_1+\\lambda_2\\vec{e}_2$' },
                { at: 0.85, text: '$\\lambda_1$、$\\lambda_2$ 由 $\\vec{a}$ 唯一确定：若还有 $\\vec{a}=\\mu_1\\vec{e}_1+\\mu_2\\vec{e}_2$，两式相减并利用 $\\vec{e}_1$、$\\vec{e}_2$ 不共线可得 $\\mu_1=\\lambda_1$、$\\mu_2=\\lambda_2$' }
              ],
              items: [
                { type: 'axes', color: 'line', alpha: 0.5 },
                { type: 'grid', step: 1, color: 'line', alpha: 0.25 },
                { type: 'vector', from: [0, 0], to: [2, 0], color: 'acc2', width: 2.8, label: '$\\vec{e}_1$', labelOffset: [0, -10] },
                { type: 'vector', from: [0, 0], to: [0.7, 1.5], color: 'pink', width: 2.8, label: '$\\vec{e}_2$', labelOffset: [26, 4] },
                { type: 'vector', from: [0, 0], to: ['2*l1+0.7*l2', '1.5*l2'], color: 'acc', width: 3.4,
                  label: '$\\vec{a}$', labelOffset: [0, -10], alpha: 'clamp((t-0.30)/0.06,0,1)' },
                { type: 'polygon', pts: [[0, 0], ['2*l1', 0], ['2*l1+0.7*l2', '1.5*l2'], ['0.7*l2', '1.5*l2']],
                  close: true, color: 'warn', width: 1.5, dash: '7 5', from: 0.44, fade: 0.05 },
                { type: 'polygon', pts: [[0, 0], ['2*l1', 0]], color: 'acc2', width: 3.4, dash: '7 5', from: 0.44, fade: 0.05 },
                { type: 'polygon', pts: [['2*l1', 0], ['2*l1+0.7*l2', '1.5*l2']], color: 'pink', width: 3.4, dash: '7 5', from: 0.44, fade: 0.05 },
                { type: 'point', p: ['2*l1+0.7*l2', '1.5*l2'], color: 'warn', r: 4.5, label: 'P', labelOffset: [10, -8], from: 0.30, fade: 0.05 },
                { type: 'text', p: ['l1', -0.42], dyn: 'l1', digits: 2, prefix: '$\\lambda_1=$ ', color: 'acc2', size: 14, from: 0.50 },
                { type: 'text', p: ['2*l1+0.35*l2+0.25', '0.75*l2'], dyn: 'l2', digits: 2, prefix: '$\\lambda_2=$ ', color: 'pink', size: 14, from: 0.62 },
                { type: 'text', p: [-4.6, 2.7], text: '$\\vec{a}=\\lambda_1\\vec{e}_1+\\lambda_2\\vec{e}_2$', color: 'warn', size: 16, align: 'left', from: 0.85 }
              ],
              caption: '基底的作用：把「任意方向的向量」变成「两个固定方向上的分量」，这正是向量坐标化的起点。'
            } },
          { label: '证明', text: '记 $\\vec{e}_1=\\overrightarrow{OE_1}$，$\\vec{e}_2=\\overrightarrow{OE_2}$，$\\vec{a}=\\overrightarrow{OP}$。',
            ordered: true, list: [
              '存在性：过点 $P$ 分别作直线 $OE_2$、$OE_1$ 的平行线，与直线 $OE_1$、$OE_2$ 分别交于点 $M$、$N$（因为 $\\vec{e}_1$、$\\vec{e}_2$ 不共线，这两条平行线必与对应直线相交）。',
              '由作法知四边形 $OMPN$ 是平行四边形，所以 $\\overrightarrow{OP}=\\overrightarrow{OM}+\\overrightarrow{ON}$。',
              '又 $\\overrightarrow{OM}$ 与 $\\vec{e}_1$ 共线，由向量共线定理存在唯一实数 $\\lambda_1$ 使 $\\overrightarrow{OM}=\\lambda_1\\vec{e}_1$；同理存在唯一实数 $\\lambda_2$ 使 $\\overrightarrow{ON}=\\lambda_2\\vec{e}_2$。',
              '于是 $\\vec{a}=\\lambda_1\\vec{e}_1+\\lambda_2\\vec{e}_2$，存在性得证。',
              '唯一性：设 $\\vec{a}=\\lambda_1\\vec{e}_1+\\lambda_2\\vec{e}_2=\\mu_1\\vec{e}_1+\\mu_2\\vec{e}_2$，移项得 $(\\lambda_1-\\mu_1)\\vec{e}_1+(\\lambda_2-\\mu_2)\\vec{e}_2=\\vec{0}$，即 $(\\lambda_1-\\mu_1)\\vec{e}_1=-(\\lambda_2-\\mu_2)\\vec{e}_2$。',
              '若 $\\lambda_2\\ne\\mu_2$，则 $\\vec{e}_1=-\\dfrac{\\lambda_2-\\mu_2}{\\lambda_1-\\mu_1}\\vec{e}_2$，说明 $\\vec{e}_1\\parallel\\vec{e}_2$，与基底不共线矛盾。',
              '所以 $\\lambda_2=\\mu_2$，代回得 $(\\lambda_1-\\mu_1)\\vec{e}_1=\\vec{0}$；又 $\\vec{e}_1\\ne\\vec{0}$，故 $\\lambda_1=\\mu_1$。唯一性得证。'
            ],
            qa: '要点：基底「不共线」是全部结论的前提。若 $\\vec{e}_1\\parallel\\vec{e}_2$，就只能表示出与它们共线的向量，表示法也不再唯一。' },
          { label: '例题', text: '在平行四边形 $ABCD$ 中，$M$ 是 $BD$ 的中点。取 $\\overrightarrow{AB}=\\vec{e}_1$，$\\overrightarrow{AD}=\\vec{e}_2$，用 $\\vec{e}_1$、$\\vec{e}_2$ 表示 $\\overrightarrow{AM}$。',
            list: [
              '$\\overrightarrow{BD}=\\overrightarrow{AD}-\\overrightarrow{AB}=\\vec{e}_2-\\vec{e}_1$。',
              '因为 $M$ 是 $BD$ 的中点，所以 $\\overrightarrow{BM}=\\dfrac{1}{2}\\overrightarrow{BD}=\\dfrac{1}{2}\\vec{e}_2-\\dfrac{1}{2}\\vec{e}_1$。',
              '$\\overrightarrow{AM}=\\overrightarrow{AB}+\\overrightarrow{BM}=\\vec{e}_1+\\dfrac{1}{2}\\vec{e}_2-\\dfrac{1}{2}\\vec{e}_1=\\dfrac{1}{2}\\vec{e}_1+\\dfrac{1}{2}\\vec{e}_2$。',
              '因为 $\\overrightarrow{AC}=\\overrightarrow{AB}+\\overrightarrow{AD}=\\vec{e}_1+\\vec{e}_2$，所以 $\\overrightarrow{AM}=\\dfrac{1}{2}\\overrightarrow{AC}$，即 $M$ 也是 $AC$ 的中点，两条对角线互相平分。'
            ] }
        ]
      },
      {
        id: 'vec-dot', kind: '定义', title: '向量的数量积 $\\vec{a}\\cdot\\vec{b}=|\\vec{a}||\\vec{b}|\\cos\\theta$',
        tags: ['数量积', '内积', '投影', '夹角', '运算律'],
        sections: [
          { label: '定义', text: '已知两个非零向量 $\\vec{a}$ 与 $\\vec{b}$，它们的夹角为 $\\theta$，把数量 $|\\vec{a}||\\vec{b}|\\cos\\theta$ 叫做 $\\vec{a}$ 与 $\\vec{b}$ 的数量积（或内积），记作 $\\vec{a}\\cdot\\vec{b}$，即',
            display: '\\vec{a}\\cdot\\vec{b}=|\\vec{a}||\\vec{b}|\\cos\\theta',
            list: [
              '规定 $\\vec{0}\\cdot\\vec{a}=0$；零向量与任何向量的数量积都是 $0$。',
              '数量积的结果是一个实数，不是向量；书写时必须写成 $\\vec{a}\\cdot\\vec{b}$，不能写成 $\\vec{a}\\times\\vec{b}$。',
              '夹角 $\\theta$ 的取值范围是 $0^\\circ\\le\\theta\\le 180^\\circ$；当且仅当 $\\theta=90^\\circ$ 时 $\\vec{a}\\cdot\\vec{b}=0$，即 $\\vec{a}\\perp\\vec{b}\\iff\\vec{a}\\cdot\\vec{b}=0$。',
              '特别地 $\\vec{a}\\cdot\\vec{a}=|\\vec{a}|^{2}$，所以 $|\\vec{a}|=\\sqrt{\\vec{a}\\cdot\\vec{a}}$——这是「用数量积求模」的基本工具。',
              '$\\vec{b}$ 在 $\\vec{a}$ 方向上的投影向量为 $\\left(|\\vec{b}|\\cos\\theta\\right)\\vec{e}$（$\\vec{e}$ 是与 $\\vec{a}$ 同向的单位向量），$|\\vec{b}|\\cos\\theta$ 叫做投影的数量，它可正可负。'
            ] },
          { label: '动画 · 数量积的投影意义', text: '固定 $\\vec{a}=(3,0)$，拖动 $\\theta$ 与 $|\\vec{b}|$：橙色线段就是 $\\vec{b}$ 在 $\\vec{a}$ 方向上的投影，它的有向长度等于 $|\\vec{b}|\\cos\\theta$。',
            anim: {
              bounds: [-2.8, 4.6, -1.9, 2.5], equal: true, aspect: 0.62, duration: 10, pad: 26,
              params: [
                { key: 'th', label: 'θ =', value: 55, min: 0, max: 165, step: 1 },
                { key: 'r', label: '|b| =', value: 2.0, min: 0.8, max: 2.6, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '取 $\\vec{a}=(3,0)$，$\\vec{b}$ 与 $\\vec{a}$ 的夹角为 $\\theta$' },
                { at: 0.28, text: '把两个向量的起点都放在原点 $O$，过 $\\vec{b}$ 的终点向 $\\vec{a}$ 所在直线作垂线' },
                { at: 0.55, text: '垂足与 $O$ 之间的有向线段就是投影，它的数量是 $|\\vec{b}|\\cos\\theta$' },
                { at: 0.80, text: '所以 $\\vec{a}\\cdot\\vec{b}=|\\vec{a}|\\left(|\\vec{b}|\\cos\\theta\\right)$：$\\theta$ 为锐角时为正，为钝角时为负，等于 $90^\\circ$ 时为 $0$' }
              ],
              items: [
                { type: 'axes', color: 'line', alpha: 0.5 },
                { type: 'vector', from: [0, 0], to: [3, 0], color: 'acc', width: 3.2, label: '$\\vec{a}$', labelOffset: [0, -12] },
                { type: 'vector', from: [0, 0], to: ['r*cos(rad(th))', 'r*sin(rad(th))'], color: 'acc2', width: 3.2,
                  label: '$\\vec{b}$', labelOffset: [0, -12] },
                { type: 'arc', c: [0, 0], r: 0.62, a0: 0, a1: 'th', color: 'warn', width: 1.8, from: 0.05 },
                { type: 'text', p: [0.86, 0.40], text: '$\\theta$', color: 'warn', size: 15, from: 0.05 },
                { type: 'polygon', pts: [['r*cos(rad(th))', 'r*sin(rad(th))'], ['r*cos(rad(th))', 0]],
                  color: 'dim', width: 1.6, dash: '5 4', from: 0.28, fade: 0.05 },
                { type: 'polygon', pts: [[0, 0], ['r*cos(rad(th))', 0]], color: 'warn', width: 6, alpha: 0.85, from: 0.28, fade: 0.05 },
                { type: 'rightangle', v: ['r*cos(rad(th))', 0], a: [0, 0], b: ['r*cos(rad(th))', 'r*sin(rad(th))'],
                  size: 0.22, color: 'dim', from: 0.30, fade: 0.05 },
                { type: 'text', p: ['r*cos(rad(th))/2', -0.38], text: '$|\\vec{b}|\\cos\\theta$', color: 'warn', size: 14, from: 0.55 },
                { type: 'text', p: [-2.7, 2.22], text: '投影可正、可负、可为 $0$', color: 'dim', size: 13.5, align: 'left', from: 0.55 },
                { type: 'text', p: [-2.7, -1.72], dyn: '(r)*cos(rad(th))', digits: 3, prefix: '投影数量 $|\\vec{b}|\\cos\\theta=$ ', color: 'warn', size: 14, align: 'left', from: 0.80 },
                { type: 'text', p: [-2.7, -1.32], dyn: '(3)*(r)*cos(rad(th))', digits: 3, prefix: '$\\vec{a}\\cdot\\vec{b}=$ ', color: 'acc', size: 14, align: 'left', from: 0.80 },
                { type: 'text', p: [4.5, 1.9], text: '$\\vec{a}\\cdot\\vec{b}=|\\vec{a}||\\vec{b}|\\cos\\theta$', color: 'acc', size: 15, align: 'right', from: 0.80 }
              ],
              caption: '数量积把「两个向量的夹角信息」压缩成一个实数：夹角越接近 $0^\\circ$，数量积越大；越接近 $180^\\circ$，数量积越小。'
            } },
          { label: '运算律', ordered: false, list: [
              '交换律：$\\vec{a}\\cdot\\vec{b}=\\vec{b}\\cdot\\vec{a}$（因为 $\\cos\\theta$ 与顺序无关）。',
              '数乘结合律：$(\\lambda\\vec{a})\\cdot\\vec{b}=\\lambda(\\vec{a}\\cdot\\vec{b})=\\vec{a}\\cdot(\\lambda\\vec{b})$。',
              '分配律：$(\\vec{a}+\\vec{b})\\cdot\\vec{c}=\\vec{a}\\cdot\\vec{c}+\\vec{b}\\cdot\\vec{c}$。',
              '注意：$\\vec{a}\\cdot\\vec{b}=\\vec{a}\\cdot\\vec{c}$ 且 $\\vec{a}\\ne\\vec{0}$ 时，不能约去 $\\vec{a}$ 得到 $\\vec{b}=\\vec{c}$，只能得到 $\\vec{a}\\cdot(\\vec{b}-\\vec{c})=0$。',
              '平方展开式：$(\\vec{a}\\pm\\vec{b})^{2}=\\vec{a}^{2}\\pm 2\\vec{a}\\cdot\\vec{b}+\\vec{b}^{2}$，即 $|\\vec{a}\\pm\\vec{b}|^{2}=|\\vec{a}|^{2}\\pm 2\\vec{a}\\cdot\\vec{b}+|\\vec{b}|^{2}$。'
            ],
            qa: '由分配律可得 $\\vec{a}\\cdot\\vec{b}=|\\vec{a}||\\vec{b}|\\cos\\theta$ 的坐标形式：设 $\\vec{a}=(x_1,y_1)$，$\\vec{b}=(x_2,y_2)$，则 $\\vec{a}\\cdot\\vec{b}=x_1x_2+y_1y_2$，于是 $\\cos\\theta=\\dfrac{x_1x_2+y_1y_2}{\\sqrt{x_1^{2}+y_1^{2}}\\sqrt{x_2^{2}+y_2^{2}}}$。' },
          { label: '例题', text: '已知 $|\\vec{a}|=3$，$|\\vec{b}|=4$，$\\vec{a}$ 与 $\\vec{b}$ 的夹角为 $120^\\circ$，求 $\\vec{a}\\cdot\\vec{b}$ 与 $|\\vec{a}+\\vec{b}|$。',
            list: [
              '$\\vec{a}\\cdot\\vec{b}=|\\vec{a}||\\vec{b}|\\cos 120^\\circ=3\\times 4\\times\\left(-\\dfrac{1}{2}\\right)=-6$。',
              '$|\\vec{a}+\\vec{b}|^{2}=(\\vec{a}+\\vec{b})\\cdot(\\vec{a}+\\vec{b})=\\vec{a}\\cdot\\vec{a}+2\\vec{a}\\cdot\\vec{b}+\\vec{b}\\cdot\\vec{b}=9+2\\times(-6)+16=13$。',
              '所以 $|\\vec{a}+\\vec{b}|=\\sqrt{13}$。'
            ],
            note: '求向量的模，先求模的平方——把 $|\\vec{a}+\\vec{b}|$ 转化为数量积，这是向量运算中最常用的变形。' }
        ]
      },
      {
        id: 'law-of-cosines-bx2', kind: '定理', title: '余弦定理 $a^{2}=b^{2}+c^{2}-2bc\\cos A$',
        tags: ['解三角形', '余弦定理', '坐标法', '勾股定理'],
        sections: [
          { label: '定理', text: '在 $\\triangle ABC$ 中，角 $A$、$B$、$C$ 所对的边分别为 $a$、$b$、$c$，则',
            display: 'a^{2}=b^{2}+c^{2}-2bc\\cos A',
            list: [
              '同理 $b^{2}=a^{2}+c^{2}-2ac\\cos B$，$c^{2}=a^{2}+b^{2}-2ab\\cos C$。',
              '三个式子结构相同：某边的平方等于另外两边的平方和减去这两边与它们夹角余弦的积的 $2$ 倍。'
            ],
            note: '当 $A=90^\\circ$ 时 $\\cos A=0$，余弦定理变为 $a^{2}=b^{2}+c^{2}$，即勾股定理。所以余弦定理是勾股定理的推广，而勾股定理是它的特例。' },
          { label: '动画 · 坐标法证明', text: '把三角形放在坐标系中，用 $C$ 点的坐标把 $a^{2}$ 写成两点间距离的平方，展开后就是余弦定理。',
            anim: {
              bounds: [-0.45, 4.5, -1.5, 3.4], equal: true, aspect: 0.62, duration: 11, pad: 26,
              steps: [
                { at: 0, text: '把 $\\triangle ABC$ 放在坐标系中：$A(0,0)$，$B(c,0)$，这里取 $c=4$' },
                { at: 0.22, text: '设 $AC=b=3.2$，$\\angle A=48^\\circ$，则 $C(b\\cos A,\\ b\\sin A)$' },
                { at: 0.45, text: '过 $C$ 作 $CD\\perp AB$ 于 $D$，则 $D(b\\cos A,0)$，$BD=c-b\\cos A$，$CD=b\\sin A$' },
                { at: 0.65, text: '在 $\\text{Rt}\\triangle BDC$ 中用勾股定理：$a^{2}=|BC|^{2}=CD^{2}+BD^{2}=(b\\sin A)^{2}+(c-b\\cos A)^{2}$' },
                { at: 0.85, text: '展开并用 $\\sin^{2}A+\\cos^{2}A=1$ 整理：$a^{2}=b^{2}+c^{2}-2bc\\cos A$' }
              ],
              items: [
                { type: 'polygon', pts: [[-0.3, 0], [4.3, 0]], color: 'dim', width: 1.2, dash: '6 5', alpha: 0.8 },
                { type: 'polygon', pts: [[0, -1.2], [0, 3.0]], color: 'dim', width: 1.2, dash: '6 5', alpha: 0.8 },
                { type: 'polygon', pts: [[0, 0], [4, 0], ['3.2*cos(rad(48))', '3.2*sin(rad(48))']], close: true,
                  color: 'acc', width: 2.6, draw: [0.02, 0.16] },
                { type: 'point', p: [0, 0], color: 'txt', label: 'A', labelOffset: [-12, -10] },
                { type: 'point', p: [4, 0], color: 'txt', label: 'B', labelOffset: [10, -12], from: 0.05 },
                { type: 'point', p: ['3.2*cos(rad(48))', '3.2*sin(rad(48))'], color: 'txt', label: 'C', labelOffset: [8, 12], from: 0.22 },
                { type: 'rightangle', v: [4, 0], a: [0, 0], b: ['3.2*cos(rad(48))', '3.2*sin(rad(48))'],
                  size: 0.32, color: 'dim', from: 0.22, fade: 0.05 },
                { type: 'angle', v: [0, 0], a: [4, 0], b: ['3.2*cos(rad(48))', '3.2*sin(rad(48))'],
                  r: 0.66, color: 'warn', label: 'A', size: 14, from: 0.22, fade: 0.05 },
                { type: 'polygon', pts: [['3.2*cos(rad(48))', '3.2*sin(rad(48))'], ['3.2*cos(rad(48))', 0]],
                  color: 'pink', width: 1.8, dash: '6 4', draw: [0.45, 0.56] },
                { type: 'point', p: ['3.2*cos(rad(48))', 0], color: 'pink', label: 'D', labelOffset: [0, 16], from: 0.45 },
                { type: 'rightangle', v: ['3.2*cos(rad(48))', 0], a: [0, 0], b: ['3.2*cos(rad(48))', '3.2*sin(rad(48))'],
                  size: 0.26, color: 'pink', from: 0.56, fade: 0.05 },
                { type: 'text', p: [1.6, -0.38], text: '$c$', color: 'acc', size: 15, from: 0.05 },
                { type: 'text', p: [1.05, 1.72], text: '$b$', color: 'acc', size: 15, from: 0.22 },
                { type: 'text', p: [3.35, 1.42], text: '$a$', color: 'pink', size: 15, from: 0.45 },
                { type: 'text', p: [2.25, 2.95], text: '$a^{2}=(b\\sin A)^{2}+(c-b\\cos A)^{2}$', color: 'pink', size: 15, from: 0.65 },
                { type: 'text', p: [2.25, 2.45], text: '$=b^{2}\\sin^{2}A+c^{2}-2bc\\cos A+b^{2}\\cos^{2}A$', color: 'dim', size: 14, from: 0.78 },
                { type: 'text', p: [2.25, 1.95], text: '$=b^{2}+c^{2}-2bc\\cos A$', color: 'warn', size: 16, from: 0.88 }
              ],
              caption: '坐标法的要点：把「边长」翻译成「两点间距离」，把「角」翻译成「三角函数值」，几何问题就变成了代数运算。'
            } },
          { label: '证明 · 坐标法', text: '取 $A$ 为原点，射线 $AB$ 为 $x$ 轴正半轴建立直角坐标系。',
            ordered: true, list: [
              '因为 $AB=c$，所以 $B(c,0)$；因为 $AC=b$ 且 $\\angle BAC=A$，所以 $C(b\\cos A,\\ b\\sin A)$。',
              '由两点间距离公式得 $a^{2}=|BC|^{2}=(b\\cos A-c)^{2}+(b\\sin A-0)^{2}$。',
              '展开：$a^{2}=b^{2}\\cos^{2}A-2bc\\cos A+c^{2}+b^{2}\\sin^{2}A$。',
              '把 $b^{2}\\cos^{2}A$ 与 $b^{2}\\sin^{2}A$ 合并，由 $\\cos^{2}A+\\sin^{2}A=1$ 得 $a^{2}=b^{2}(\\cos^{2}A+\\sin^{2}A)+c^{2}-2bc\\cos A=b^{2}+c^{2}-2bc\\cos A$。',
              '同理（分别以 $B$、$C$ 为原点建系）可得 $b^{2}=a^{2}+c^{2}-2ac\\cos B$，$c^{2}=a^{2}+b^{2}-2ab\\cos C$。'
            ],
            qa: '向量证法：$\\overrightarrow{BC}=\\overrightarrow{AC}-\\overrightarrow{AB}$，两边平方得 $a^{2}=|\\overrightarrow{AC}|^{2}+|\\overrightarrow{AB}|^{2}-2\\overrightarrow{AC}\\cdot\\overrightarrow{AB}=b^{2}+c^{2}-2bc\\cos A$，一步到位。' },
          { label: '推论 · 用三边判断角', display: '\\cos A=\\dfrac{b^{2}+c^{2}-a^{2}}{2bc}',
            text: '在 $\\triangle ABC$ 中：若 $a^{2}<b^{2}+c^{2}$，则 $A$ 为锐角；若 $a^{2}=b^{2}+c^{2}$，则 $A$ 为直角；若 $a^{2}>b^{2}+c^{2}$，则 $A$ 为钝角。' },
          { label: '例题', text: '在 $\\triangle ABC$ 中，已知 $a=3$，$b=4$，$C=60^\\circ$，求 $c$ 与 $\\cos B$。',
            list: [
              '由余弦定理 $c^{2}=a^{2}+b^{2}-2ab\\cos C=9+16-2\\times 3\\times 4\\times\\dfrac{1}{2}=25-12=13$，所以 $c=\\sqrt{13}$。',
              '再由余弦定理的推论 $\\cos B=\\dfrac{a^{2}+c^{2}-b^{2}}{2ac}=\\dfrac{9+13-16}{2\\times 3\\times\\sqrt{13}}=\\dfrac{6}{6\\sqrt{13}}=\\dfrac{\\sqrt{13}}{13}$。'
            ],
            note: '已知两边及其夹角求第三边、已知三边求角，都用余弦定理；解三角形时要注意「大边对大角」，用它检验所求的角是否合理。' }
        ]
      },
      {
        id: 'law-of-sines-bx2', kind: '定理', title: '正弦定理 $\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R$',
        tags: ['解三角形', '正弦定理', '面积法', '外接圆'],
        sections: [
          { label: '定理', text: '在 $\\triangle ABC$ 中，角 $A$、$B$、$C$ 所对的边分别为 $a$、$b$、$c$，$R$ 是 $\\triangle ABC$ 外接圆的半径，则',
            display: '\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R' },
          { label: '动画 · 面积法证明', text: '同一个三角形用三种「底 $\\times$ 高」的算法算面积，得到三个都等于 $S$ 的式子，约去公因式就是正弦定理。',
            anim: {
              bounds: [0.2, 6.4, 0.4, 5.2], equal: true, aspect: 0.62, duration: 13, pad: 26,
              steps: [
                { at: 0, text: '在 $\\triangle ABC$ 中，记 $a=BC$，$b=CA$，$c=AB$，面积为 $S$' },
                { at: 0.22, text: '作 $BC$ 边上的高 $AD$。在 $\\text{Rt}\\triangle ABD$ 中 $AD=c\\sin B$，故 $S=\\dfrac{1}{2}a\\cdot AD=\\dfrac{1}{2}ac\\sin B$' },
                { at: 0.46, text: '再作 $AC$ 边上的高 $BE$。在 $\\text{Rt}\\triangle ABE$ 中 $BE=c\\sin A$，故 $S=\\dfrac{1}{2}b\\cdot BE=\\dfrac{1}{2}bc\\sin A$' },
                { at: 0.70, text: '再作 $AB$ 边上的高 $CF$。在 $\\text{Rt}\\triangle BCF$ 中 $CF=a\\sin B$，故 $S=\\dfrac{1}{2}c\\cdot CF=\\dfrac{1}{2}ac\\sin B$' },
                { at: 0.90, text: '三个式子都等于 $S$，同除以 $\\dfrac{1}{2}abc$ 得 $\\dfrac{\\sin A}{a}=\\dfrac{\\sin B}{b}=\\dfrac{\\sin C}{c}$，取倒数即得正弦定理' }
              ],
              items: [
                { type: 'polygon', pts: [[1.0, 4.2], [0.8, 1.0], [5.6, 1.4]], close: true, color: 'acc', width: 2.6, draw: [0.02, 0.14] },
                { type: 'point', p: [1.0, 4.2], color: 'txt', label: 'A', labelOffset: [-6, -14], labelAlign: 'center' },
                { type: 'point', p: [0.8, 1.0], color: 'txt', label: 'B', labelOffset: [-14, -4] },
                { type: 'point', p: [5.6, 1.4], color: 'txt', label: 'C', labelOffset: [12, 2] },
                { type: 'polygon', pts: [[1.0, 4.2], [1.2634, 1.0386]], color: 'warn', width: 2, dash: '7 5', draw: [0.22, 0.32] },
                { type: 'rightangle', v: [1.2634, 1.0386], a: [1.0, 4.2], b: [5.6, 1.4], size: 0.24, color: 'warn', from: 0.32, fade: 0.05 },
                { type: 'point', p: [1.2634, 1.0386], color: 'warn', r: 3.2, label: 'D', labelOffset: [-4, -14], labelAlign: 'center', from: 0.32 },
                { type: 'text', p: [3.0, 2.55], text: '$S=\\dfrac{1}{2}ac\\sin B$', color: 'warn', size: 14, from: 0.32 },
                { type: 'polygon', pts: [[0.8, 1.0], [2.2753, 3.4237]], color: 'pink', width: 2, dash: '7 5', draw: [0.46, 0.56] },
                { type: 'rightangle', v: [2.2753, 3.4237], a: [0.8, 1.0], b: [5.6, 1.4], size: 0.24, color: 'pink', from: 0.56, fade: 0.05 },
                { type: 'point', p: [2.2753, 3.4237], color: 'pink', r: 3.2, label: 'E', labelOffset: [8, 10], from: 0.56 },
                { type: 'text', p: [3.0, 2.20], text: '$S=\\dfrac{1}{2}bc\\sin A$', color: 'pink', size: 14, from: 0.56 },
                { type: 'polygon', pts: [[5.6, 1.4], [0.8436, 1.6973]], color: 'acc2', width: 2, dash: '7 5', draw: [0.70, 0.80] },
                { type: 'rightangle', v: [0.8436, 1.6973], a: [5.6, 1.4], b: [0.8, 1.0], size: 0.24, color: 'acc2', from: 0.80, fade: 0.05 },
                { type: 'point', p: [0.8436, 1.6973], color: 'acc2', r: 3.2, label: 'F', labelOffset: [-16, 2], from: 0.80 },
                { type: 'text', p: [3.0, 1.85], text: '$S=\\dfrac{1}{2}ab\\sin C$', color: 'acc2', size: 14, from: 0.80 },
                { type: 'text', p: [3.3, 4.85], text: '$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R$', color: 'acc', size: 17, from: 0.90 }
              ],
              caption: '面积法是「一题多解」的典范：同一次面积，换个底和高就换出一个新等式。'
            } },
          { label: '证明 · 面积法', text: '记 $\\triangle ABC$ 的面积为 $S$。',
            ordered: true, list: [
              '作 $BC$ 边上的高 $AD$。在 $\\text{Rt}\\triangle ABD$ 中，$AD=AB\\sin B=c\\sin B$，所以 $S=\\dfrac{1}{2}BC\\cdot AD=\\dfrac{1}{2}ac\\sin B$。',
              '作 $AC$ 边上的高 $BE$。在 $\\text{Rt}\\triangle ABE$ 中，$BE=AB\\sin A=c\\sin A$，所以 $S=\\dfrac{1}{2}AC\\cdot BE=\\dfrac{1}{2}bc\\sin A$。',
              '作 $AB$ 边上的高 $CF$。在 $\\text{Rt}\\triangle BCF$ 中，$CF=BC\\sin B=a\\sin B$，所以 $S=\\dfrac{1}{2}AB\\cdot CF=\\dfrac{1}{2}ac\\sin B$。同理 $S=\\dfrac{1}{2}ab\\sin C$。',
              '三个式子都等于同一个 $S$：$\\dfrac{1}{2}bc\\sin A=\\dfrac{1}{2}ac\\sin B=\\dfrac{1}{2}ab\\sin C$。',
              '三式同除以 $\\dfrac{1}{2}abc$（$a,b,c>0$），得 $\\dfrac{\\sin A}{a}=\\dfrac{\\sin B}{b}=\\dfrac{\\sin C}{c}$，取倒数即 $\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}$。',
              '再作外接圆：由圆周角定理可证 $\\dfrac{a}{\\sin A}=2R$（$R$ 为外接圆半径），所以正弦定理中的比值还等于 $2R$。'
            ],
            note: '若角 $A$ 为钝角，上述高的作法与 $\\sin$ 的正负需稍作讨论，但结论不变：因为 $\\sin(180^\\circ-A)=\\sin A$，三角形面积公式 $S=\\dfrac{1}{2}ab\\sin C$ 对任意三角形都成立。' },
          { label: '常见变形', ordered: false, list: [
              '$a=2R\\sin A$，$b=2R\\sin B$，$c=2R\\sin C$；',
              '$a:b:c=\\sin A:\\sin B:\\sin C$（大边对大角，大角对大边）；',
              '$S=\\dfrac{1}{2}ab\\sin C=\\dfrac{1}{2}bc\\sin A=\\dfrac{1}{2}ac\\sin B=\\dfrac{abc}{4R}$。'
            ],
            qa: '已知两角与一边（AAS/ASA）或两边与其中一边的对角（SSA）时用正弦定理；其中 SSA 可能出现两解、一解或无解，需要讨论。' },
          { label: '例题', text: '在 $\\triangle ABC$ 中，已知 $A=30^\\circ$，$B=45^\\circ$，$a=2$，求 $b$ 与 $\\triangle ABC$ 的面积 $S$。',
            list: [
              '由正弦定理 $\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}$ 得 $b=\\dfrac{a\\sin B}{\\sin A}=\\dfrac{2\\times\\dfrac{\\sqrt{2}}{2}}{\\dfrac{1}{2}}=2\\sqrt{2}$。',
              '由 $A+B+C=180^\\circ$ 得 $C=105^\\circ$。',
              '$S=\\dfrac{1}{2}ab\\sin C=\\dfrac{1}{2}\\times 2\\times 2\\sqrt{2}\\times\\sin 105^\\circ=2\\sqrt{2}\\times\\dfrac{\\sqrt{6}+\\sqrt{2}}{4}=\\sqrt{3}+1$。'
            ] }
        ]
      }
      ]
    },

    /* ==================================================================== */
    {
      id: 'c2-7', no: '第七章', title: '复数',
      blocks: [
      {
        id: 'cx-geometry', kind: '定义', title: '复数的几何意义：复平面上的点与向量',
        tags: ['复数', '复平面', '模', '共轭复数', '向量'],
        sections: [
          { label: '定义', text: '把复数 $z=a+bi$（$a,b\\in\\mathbf{R}$）与复平面内的点 $Z(a,b)$ 一一对应，也与向量 $\\overrightarrow{OZ}$ 一一对应。其中 $a$ 叫 $z$ 的实部，$b$ 叫 $z$ 的虚部。',
            list: [
              '实轴上的点都表示实数；虚轴上除原点外的点都表示纯虚数。',
              '复数 $z=a+bi$ 的模 $|z|=\\sqrt{a^{2}+b^{2}}$，就是向量 $\\overrightarrow{OZ}$ 的长度，也是点 $Z$ 到原点的距离。',
              '共轭复数 $\\overline{z}=a-bi$ 对应的点，与点 $Z(a,b)$ 关于实轴对称。',
              '两个复数差的模 $|z_1-z_2|$ 就是两点 $Z_1$、$Z_2$ 之间的距离，因此 $|z|=r$ 表示以原点为圆心、$r$ 为半径的圆。'
            ],
            note: '虚轴上的点除了原点，都表示纯虚数；原点既在实轴上又在虚轴上，它表示实数 $0$。' },
          { label: '动画 · 复平面内的点与共轭', text: '拖动滑块改变实部 $a$ 与虚部 $b$：蓝点表示 $z$，绿点表示 $\\overline{z}$，它们关于实轴对称；橙色线段的长就是 $|z|$。',
            anim: {
              bounds: [-2.6, 2.6, -2.3, 2.3], equal: true, aspect: 0.72, duration: 10, pad: 26,
              params: [
                { key: 'a', label: 'a =', value: 1.6, min: -2, max: 2, step: 0.1 },
                { key: 'b', label: 'b =', value: 1.2, min: -2, max: 2, step: 0.1 }
              ],
              steps: [
                { at: 0, text: '在复平面内取点 $Z(a,b)$，它表示复数 $z=a+bi$' },
                { at: 0.28, text: '连 $OZ$：线段 $OZ$ 的长就是 $|z|=\\sqrt{a^{2}+b^{2}}$' },
                { at: 0.55, text: '作点 $Z$ 关于实轴的对称点 $Z\'$，它表示共轭复数 $\\overline{z}=a-bi$' },
                { at: 0.80, text: '在实轴、虚轴上读出实部与虚部：$z$ 与 $\\overline{z}$ 实部相同，虚部互为相反数' }
              ],
              items: [
                { type: 'axes', color: 'line', ticks: true, step: 1, xlabel: 'Re', ylab: 'Im' },
                { type: 'polygon', pts: [['a', 0], ['a', 'b']], color: 'dim', width: 1.3, dash: '5 4', from: 0.28, fade: 0.05 },
                { type: 'polygon', pts: [[0, 'b'], ['a', 'b']], color: 'dim', width: 1.3, dash: '5 4', from: 0.28, fade: 0.05 },
                { type: 'vector', from: [0, 0], to: ['a', 'b'], color: 'acc', width: 3.2, label: '$z$', labelOffset: [0, -12] },
                { type: 'point', p: ['a', 'b'], color: 'acc', r: 4.6, label: '$Z$', labelOffset: [10, -10] },
                { type: 'rightangle', v: ['a', 0], a: ['a', 'b'], b: [0, 0], size: 0.2, color: 'dim', from: 0.28, fade: 0.05 },
                { type: 'polygon', pts: [['a', 'b'], ['a', '-b']], color: 'dim', width: 1.3, dash: '5 4', from: 0.55, fade: 0.05 },
                { type: 'vector', p1: [0, 0], p2: ['a', '-b'], color: 'acc2', width: 3.2, label: '$\\overline{z}$', labelOffset: [0, 14], draw: [0.55, 0.68] },
                { type: 'point', p: ['a', '-b'], color: 'acc2', r: 4.6, label: '$Z\'$', labelOffset: [10, 10], from: 0.55, fade: 0.05 },
                { type: 'text', p: ['a/2', 'b/2'], text: '$|z|$', color: 'warn', size: 14, dx: 16, dy: -8, from: 0.28, to: 0.54 },
                { type: 'text', p: ['a/2', 0], text: '$a$', color: 'acc', size: 14, dy: 16, from: 0.80, fade: 0.04 },
                { type: 'text', p: [0, 'b/2'], text: '$b$', color: 'acc', size: 14, dx: -16, from: 0.80, fade: 0.04 },
                { type: 'text', p: [-2.45, 2.0], text: '$z=a+bi$，$\\overline{z}=a-bi$', color: 'dim', size: 14, align: 'left' },
                { type: 'text', p: [-2.45, -2.0], dyn: 'hypot(a,b)', digits: 3, prefix: '$|z|=$ ', color: 'warn', size: 14.5, align: 'left', from: 0.28, fade: 0.05 }
              ],
              caption: '复数集与复平面内的点集一一对应，「复数问题」因此常常可以翻译成「几何问题」。'
            } },
          { label: '说明 · 为什么 $|z_1-z_2|$ 是两点间的距离', text: '设 $z_1=a+bi$，$z_2=c+di$，它们在复平面内对应点 $Z_1(a,b)$、$Z_2(c,d)$。',
            ordered: true, list: [
              '$z_1-z_2=(a-c)+(b-d)i$，所以 $|z_1-z_2|=\\sqrt{(a-c)^{2}+(b-d)^{2}}$。',
              '由两点间距离公式，$|Z_1Z_2|=\\sqrt{(a-c)^{2}+(b-d)^{2}}$。',
              '两式完全相同，所以 $|z_1-z_2|=|Z_1Z_2|$，即 $|z_1-z_2|$ 就是复平面内两点 $Z_1$、$Z_2$ 之间的距离。',
              '特别地，取 $z_2=0$ 得 $|z_1|=|OZ_1|$，即复数的模就是对应点到原点的距离。'
            ],
            qa: '这条结论是复数与几何之间的桥梁：$|z-z_0|=r$ 表示以 $z_0$ 为圆心的圆，$|z-z_1|=|z-z_2|$ 表示线段 $Z_1Z_2$ 的垂直平分线。' },
          { label: '例题', text: '已知复数 $z=(m-1)+(m+2)i$ 在复平面内对应的点位于第二象限，求实数 $m$ 的取值范围。',
            list: [
              '点 $Z$ 的坐标为 $(m-1,\\ m+2)$。',
              '第二象限要求横坐标小于 $0$ 且纵坐标大于 $0$，即 $m-1<0$ 且 $m+2>0$。',
              '解得 $-2<m<1$，所以 $m$ 的取值范围是 $(-2,1)$。'
            ],
            note: '另一常用结论：$|z-(1+2i)|=3$ 表示以点 $(1,2)$ 为圆心、$3$ 为半径的圆，因为 $|z_1-z_2|$ 就是两点间的距离。' }
        ]
      },
      {
        id: 'cx-ops', kind: '公式', title: '复数代数形式的四则运算',
        tags: ['复数', '加减法', '乘法', '除法', '共轭'],
        sections: [
          { label: '公式', text: '设 $z_1=a+bi$，$z_2=c+di$（$a,b,c,d\\in\\mathbf{R}$），则',
            list: [
              '加法：$z_1+z_2=(a+c)+(b+d)i$；',
              '减法：$z_1-z_2=(a-c)+(b-d)i$；',
              '乘法：$z_1z_2=(a+bi)(c+di)=ac+adi+bci+bdi^{2}=(ac-bd)+(ad+bc)i$；',
              '除法：$\\dfrac{z_1}{z_2}=\\dfrac{(a+bi)(c-di)}{(c+di)(c-di)}=\\dfrac{ac+bd}{c^{2}+d^{2}}+\\dfrac{bc-ad}{c^{2}+d^{2}}i$（$z_2\\ne 0$）。'
            ],
            note: '除法不能「实部除实部、虚部除虚部」，关键是分子分母同乘分母的共轭复数 $c-di$，把分母化为实数 $c^{2}+d^{2}$，这一步叫做「分母实数化」。' },
          { label: '动画 · 加减法的平行四边形法则', text: '把 $z_1$、$z_2$ 看成向量 $\\overrightarrow{OZ_1}$、$\\overrightarrow{OZ_2}$：它们的和对应平行四边形的一条对角线，差对应另一条对角线。',
            anim: {
              bounds: [-3.9, 3.5, -2.5, 2.5], equal: true, aspect: 0.66, duration: 11, pad: 26,
              params: [
                { key: 'a1', label: 'z1 实部 =', value: 1.8, min: -2, max: 2, step: 0.1 },
                { key: 'b1', label: 'z1 虚部 =', value: 1.1, min: -2, max: 2, step: 0.1 },
                { key: 'a2', label: 'z2 实部 =', value: -1.0, min: -2, max: 2, step: 0.1 },
                { key: 'b2', label: 'z2 虚部 =', value: 1.3, min: -2, max: 2, step: 0.1 }
              ],
              steps: [
                { at: 0, text: '在复平面内作出 $z_1$、$z_2$ 对应的向量 $\\overrightarrow{OZ_1}$、$\\overrightarrow{OZ_2}$' },
                { at: 0.26, text: '以 $OZ_1$、$OZ_2$ 为邻边作平行四边形，对角线 $OS$ 就表示 $z_1+z_2$：实部相加、虚部相加' },
                { at: 0.52, text: '另一条对角线 $Z_2Z_1$ 表示的向量就是 $z_1-z_2$：从 $z_2$ 的终点指向 $z_1$ 的终点' },
                { at: 0.76, text: '乘法按多项式展开，注意 $i^{2}=-1$：$(a+bi)(c+di)=(ac-bd)+(ad+bc)i$' },
                { at: 0.92, text: '除法：分子分母同乘分母的共轭复数，把分母实数化' }
              ],
              items: [
                { type: 'axes', color: 'line', ticks: true, step: 1, xlabel: 'Re', ylab: 'Im' },
                { type: 'polygon', pts: [['a1', 'b1'], ['a1+a2', 'b1+b2']], color: 'dim', width: 1.4, dash: '6 4', from: 0.26, fade: 0.05 },
                { type: 'polygon', pts: [['a2', 'b2'], ['a1+a2', 'b1+b2']], color: 'dim', width: 1.4, dash: '6 4', from: 0.26, fade: 0.05 },
                { type: 'vector', from: [0, 0], to: ['a1', 'b1'], color: 'acc', width: 3, label: '$z_1$', labelOffset: [0, -12] },
                { type: 'vector', from: [0, 0], to: ['a2', 'b2'], color: 'acc2', width: 3, label: '$z_2$', labelOffset: [0, -12] },
                { type: 'vector', p1: [0, 0], p2: ['a1+a2', 'b1+b2'], color: 'warn', width: 3.4,
                  label: '$z_1+z_2$', labelOffset: [0, -14], draw: [0.26, 0.40] },
                { type: 'point', p: ['a1+a2', 'b1+b2'], color: 'warn', r: 4.4, from: 0.26, fade: 0.05 },
                { type: 'vector', p1: ['a2', 'b2'], p2: ['a1', 'b1'], color: 'pink', width: 3.4,
                  label: '$z_1-z_2$', labelOffset: [0, 16], draw: [0.52, 0.66] },
                { type: 'text', p: [-3.05, 2.2], text: '复数的加减法 = 向量的加减法', color: 'dim', size: 14, align: 'left' },
                { type: 'text', p: [-3.05, -2.2], dyn: 'a1+a2', digits: 2, prefix: '和 的实部 = ', color: 'warn', size: 13.5, align: 'left', from: 0.26, fade: 0.05 },
                { type: 'text', p: [-3.05, -1.85], dyn: 'b1+b2', digits: 2, prefix: '和 的虚部 = ', color: 'warn', size: 13.5, align: 'left', from: 0.26, fade: 0.05 },
                { type: 'text', p: [3.25, 1.9], dyn: 'hypot(a1-a2,b1-b2)', digits: 3, prefix: '$|z_1-z_2|=$ ', color: 'pink', size: 13.5, align: 'right', from: 0.52, fade: 0.05 },
                { type: 'text', p: [-3.05, -1.5], text: '乘法：$(a+bi)(c+di)=(ac-bd)+(ad+bc)i$', color: 'acc', size: 13.5, align: 'left', from: 0.76, fade: 0.05 },
                { type: 'text', p: [-3.05, -1.15], text: '除法：分子分母同乘分母的共轭复数', color: 'acc2', size: 13.5, align: 'left', from: 0.92, fade: 0.04 },
                { type: 'polygon', pts: [['a1*a2-b1*b2', 0], ['a1*a2-b1*b2', 'a1*b2+b1*a2']], color: 'dim', width: 1.2, dash: '5 4', from: 0.78, fade: 0.03 },
                { type: 'polygon', pts: [[0, 'a1*b2+b1*a2'], ['a1*a2-b1*b2', 'a1*b2+b1*a2']], color: 'dim', width: 1.2, dash: '5 4', from: 0.78, fade: 0.03 },
                { type: 'vector', p1: [0, 0], p2: ['a1*a2-b1*b2', 'a1*b2+b1*a2'], color: 'acc', width: 2.6,
                  draw: [0.76, 0.86], label: '$z_1z_2$', labelOffset: [0, -14] },
                { type: 'point', p: ['a1*a2-b1*b2', 'a1*b2+b1*a2'], color: 'acc', r: 4.4, from: 0.80, fade: 0.04 },
                { type: 'text', p: ['a1*a2-b1*b2', 'a1*b2+b1*a2'], text: '$(ac-bd)+(ad+bc)i$', color: 'acc', size: 13,
                  dx: 10, dy: 16, align: 'left', from: 0.82, fade: 0.04 },
                { type: 'vector', p1: [0, 0], p2: ['a2', '-b2'], color: 'acc2', width: 2.4, dash: '6 4',
                  draw: [0.92, 0.97], label: '$\\overline{z_2}$', labelOffset: [0, 14] },
                { type: 'point', p: ['a2', '-b2'], color: 'acc2', r: 3.8, from: 0.92, fade: 0.04 },
                { type: 'polygon', pts: [['a2', '-b2'], [0, 0], ['a1', 'b1']], close: false, color: 'acc2', width: 1.3, dash: '4 4', from: 0.93, fade: 0.03 },
                { type: 'vector', p1: [0, 0], p2: ['(a1*a2+b1*b2)/(a2*a2+b2*b2)', '(b1*a2-a1*b2)/(a2*a2+b2*b2)'],
                  color: 'pink', width: 3.2, draw: [0.92, 0.97], label: '$\\dfrac{z_1}{z_2}$', labelOffset: [0, -14] },
                { type: 'point', p: ['(a1*a2+b1*b2)/(a2*a2+b2*b2)', '(b1*a2-a1*b2)/(a2*a2+b2*b2)'], color: 'pink', r: 4.2, from: 0.95, fade: 0.03 }
              ],
              caption: '$|z_1-z_2|$ 就是两点 $Z_1$、$Z_2$ 之间的距离——这是复数与几何之间最重要的一座桥。'
            } },
          { label: '说明 · 运算法则的来源', text: '复数的四则运算都建立在两条规定之上：$i^{2}=-1$，以及「实部与实部、虚部与虚部分别运算」。',
            ordered: true, list: [
              '加法与减法：把 $i$ 看成字母，合并同类项即得 $z_1\\pm z_2=(a\\pm c)+(b\\pm d)i$。',
              '乘法：按多项式展开 $(a+bi)(c+di)=ac+adi+bci+bdi^{2}$，再用 $i^{2}=-1$ 把 $bdi^{2}$ 换成 $-bd$，得 $(ac-bd)+(ad+bc)i$。',
              '除法：把 $\\dfrac{a+bi}{c+di}$ 的分子分母同乘 $c-di$，得 $\\dfrac{(a+bi)(c-di)}{(c+di)(c-di)}$。',
              '分母 $(c+di)(c-di)=c^{2}-(di)^{2}=c^{2}+d^{2}$ 是正实数，于是除法化为乘法，得 $\\dfrac{ac+bd}{c^{2}+d^{2}}+\\dfrac{bc-ad}{c^{2}+d^{2}}i$。'
            ],
            qa: '要点：只要记住 $i^{2}=-1$，复数的四则运算就与实数的多项式运算完全一致，不必另背公式。' },
          { label: '例题', text: '计算 $(1+2i)(3-4i)$ 与 $\\dfrac{2+i}{1-2i}$。',
            list: [
              '$(1+2i)(3-4i)=1\\times 3+1\\times(-4i)+2i\\times 3+2i\\times(-4i)=3-4i+6i-8i^{2}$，由 $i^{2}=-1$ 得 $=3+2i+8=11+2i$。',
              '$\\dfrac{2+i}{1-2i}=\\dfrac{(2+i)(1+2i)}{(1-2i)(1+2i)}=\\dfrac{2+4i+i+2i^{2}}{1^{2}+2^{2}}=\\dfrac{0+5i}{5}=i$。'
            ],
            note: '常用结论：$i^{4n}=1$，$i^{4n+1}=i$，$i^{4n+2}=-1$，$i^{4n+3}=-i$；$(1\\pm i)^{2}=\\pm 2i$；$\\dfrac{1}{i}=-i$。' }
        ]
      },
      {
        id: 'cx-conjugate', kind: '性质', title: '共轭复数的性质',
        tags: ['复数', '共轭复数', '模', '实部虚部'],
        sections: [
          { label: '性质', text: '设 $z=a+bi$，$z_1$、$z_2$ 为复数，则',
            list: [
              '$\\overline{\\overline{z}}=z$（共轭的共轭是它本身）；',
              '$\\overline{z_1\\pm z_2}=\\overline{z_1}\\pm\\overline{z_2}$；',
              '$\\overline{z_1z_2}=\\overline{z_1}\\cdot\\overline{z_2}$，$\\overline{\\left(\\dfrac{z_1}{z_2}\\right)}=\\dfrac{\\overline{z_1}}{\\overline{z_2}}$（$z_2\\ne 0$）；',
              '$z\\overline{z}=|z|^{2}=|\\overline{z}|^{2}=a^{2}+b^{2}$；',
              '$z+\\overline{z}=2a$（实数），$z-\\overline{z}=2bi$（纯虚数或 $0$）；',
              '$z$ 为实数的充要条件是 $z=\\overline{z}$，$z$ 为纯虚数的充要条件是 $z+\\overline{z}=0$ 且 $z\\ne 0$。'
            ] },
          { label: '证明', text: '设 $z_1=a+bi$，$z_2=c+di$（$a,b,c,d\\in\\mathbf{R}$），逐个验证。',
            ordered: true, list: [
              '$\\overline{z_1+z_2}=\\overline{(a+c)+(b+d)i}=(a+c)-(b+d)i=(a-bi)+(c-di)=\\overline{z_1}+\\overline{z_2}$；减法同理。',
              '$z_1z_2=(ac-bd)+(ad+bc)i$，所以 $\\overline{z_1z_2}=(ac-bd)-(ad+bc)i$；而 $\\overline{z_1}\\cdot\\overline{z_2}=(a-bi)(c-di)=ac-adi-bci+bdi^{2}=(ac-bd)-(ad+bc)i$，两式相等。',
              '$z\\overline{z}=(a+bi)(a-bi)=a^{2}-(bi)^{2}=a^{2}+b^{2}$，而 $|z|^{2}=(\\sqrt{a^{2}+b^{2}})^{2}=a^{2}+b^{2}$，故 $z\\overline{z}=|z|^{2}$。',
              '$z+\\overline{z}=(a+bi)+(a-bi)=2a$ 是实数；$z-\\overline{z}=(a+bi)-(a-bi)=2bi$，当 $b\\ne 0$ 时是纯虚数，当 $b=0$ 时等于 $0$。',
              '由 $z=\\overline{z}$ 得 $a+bi=a-bi$，即 $2bi=0$，故 $b=0$，$z=a$ 为实数；反之实数显然满足 $z=\\overline{z}$。'
            ],
            qa: '要点：$z\\overline{z}=|z|^{2}$ 是「分母实数化」与「求模」的共同依据——它把一个复数的乘法变成了一个非负实数。' },
          { label: '例题', text: '已知 $z+\\overline{z}=6$，$z\\overline{z}=25$，求复数 $z$。',
            list: [
              '设 $z=a+bi$，则 $z+\\overline{z}=2a=6$，得 $a=3$。',
              '由 $z\\overline{z}=|z|^{2}=a^{2}+b^{2}=25$ 得 $9+b^{2}=25$，$b^{2}=16$，$b=\\pm 4$。',
              '所以 $z=3+4i$ 或 $z=3-4i$。'
            ],
            note: '这两个条件正好对应「$z$ 的实部」与「$z$ 的模」：$z+\\overline{z}=2\\,\\mathrm{Re}(z)$，$z\\overline{z}=|z|^{2}$。' }
        ]
      },
      {
        id: 'cx-modulus', kind: '性质', title: '复数模的性质 $|z_1z_2|=|z_1||z_2|$',
        tags: ['复数', '模', '三角不等式', '乘法'],
        sections: [
          { label: '性质', text: '设 $z_1$、$z_2$ 为复数，则',
            list: [
              '$|z_1z_2|=|z_1|\\cdot|z_2|$，特别地 $|z^{n}|=|z|^{n}$；',
              '$\\left|\\dfrac{z_1}{z_2}\\right|=\\dfrac{|z_1|}{|z_2|}$（$z_2\\ne 0$）；',
              '$|z|^{2}=z\\overline{z}$，即 $|z|=\\sqrt{z\\overline{z}}$；',
              '$||z_1|-|z_2||\\le|z_1+z_2|\\le|z_1|+|z_2|$（三角不等式）。'
            ],
            note: '几何解释：$|z_1z_2|=|z_1||z_2|$ 说明「模的乘法可以拆开」，这与「辐角相加」一起构成复数乘法的几何意义（在选择性必修中会进一步学习）。' },
          { label: '证明', text: '设 $z_1=a+bi$，$z_2=c+di$。',
            ordered: true, list: [
              '$|z_1z_2|^{2}=(z_1z_2)\\overline{(z_1z_2)}=z_1z_2\\cdot\\overline{z_1}\\cdot\\overline{z_2}=(z_1\\overline{z_1})(z_2\\overline{z_2})=|z_1|^{2}|z_2|^{2}$。',
              '因为模是非负实数，对 $|z_1z_2|^{2}=|z_1|^{2}|z_2|^{2}$ 两边开平方得 $|z_1z_2|=|z_1||z_2|$。',
              '把 $z_1=\\dfrac{z_1}{z_2}\\cdot z_2$ 代入上式得 $|z_1|=\\left|\\dfrac{z_1}{z_2}\\right|\\cdot|z_2|$，两边同除以 $|z_2|\\ne 0$ 即得 $\\left|\\dfrac{z_1}{z_2}\\right|=\\dfrac{|z_1|}{|z_2|}$。',
              '三角不等式：在复平面内，$z_1$、$z_2$、$z_1+z_2$ 对应的三个点构成三角形的三个顶点（当 $z_1$、$z_2$ 共线时退化为线段），由「三角形两边之和大于第三边、两边之差小于第三边」即得。'
            ],
            qa: '要点：把 $|z|$ 看成复平面内点到原点的距离，很多模的不等式都能用几何方法一眼看出。' },
          { label: '例题', text: '已知 $|z|=2$，求 $|z+3-4i|$ 的最大值与最小值。',
            list: [
              '设 $w=3-4i$，则 $|w|=5$，点 $Z$ 在以原点为圆心、$2$ 为半径的圆上。',
              '由三角不等式 $||z|-|w||\\le|z+w|\\le|z|+|w|$ 得 $|2-5|\\le|z+3-4i|\\le 2+5$。',
              '所以最小值为 $3$，最大值为 $7$；前者在 $z$ 与 $w$ 方向相反时取到，后者在方向相同时取到。'
            ] }
        ]
      }
      ]
    },


    /* ==================================================================== */
    {
      id: 'c2-8', no: '第八章', title: '立体几何初步',
      blocks: [
      {
        id: 'line-plane-parallel', kind: '判定', title: '直线与平面平行的判定定理',
        tags: ['立体几何', '线面平行', '判定定理', '反证法'],
        sections: [
          { label: '定理', text: '如果平面外一条直线与此平面内的一条直线平行，那么该直线与此平面平行。',
            display: 'a\\not\\subset\\alpha,\\ b\\subset\\alpha,\\ a\\parallel b\\ \\Rightarrow\\ a\\parallel\\alpha',
            note: '三个条件缺一不可：线在面外、线在面内、两线平行。用符号语言书写时，$a\\not\\subset\\alpha$ 不能漏写，否则 $a\\subset\\alpha$ 时结论不成立。' },
          { label: '动画 · 斜二测画法中的线面平行', text: '图中用斜二测（$x$ 轴水平、$z$ 轴竖直、$y$ 轴取 $45^\\circ$ 且长度减半）画出空间图形：直线 $b$ 在平面 $\\alpha$ 内，直线 $a$ 与 $b$ 平行且在 $\\alpha$ 外。',
            anim: {
              bounds: [-1.4, 7.4, -0.3, 4.9], equal: true, aspect: 0.6, duration: 12, pad: 26,
              steps: [
                { at: 0, text: '平面 $\\alpha$ 内有一条直线 $b$（绿），平面外用斜二测画出直线 $a$（蓝），且 $a\\parallel b$' },
                { at: 0.28, text: '平行线 $a$、$b$ 确定一个平面 $\\beta$（虚框），它与 $\\alpha$ 的交线就是 $b$' },
                { at: 0.55, text: '因为 $a\\parallel b$，所以 $a$ 与 $b$ 没有公共点，也就没有点同时在 $\\alpha$ 与 $\\beta$ 上' },
                { at: 0.78, text: '反证：若 $a$ 与 $\\alpha$ 有公共点 $P$，则 $P\\in\\alpha\\cap\\beta=b$，即 $P\\in b$，与 $a\\parallel b$ 矛盾' },
                { at: 0.94, text: '所以 $a$ 与 $\\alpha$ 没有公共点，即 $a\\parallel\\alpha$' }
              ],
              items: [
                { type: 'polygon', pts: [[-0.73, 0.425], [4.47, 0.425], [6.764, 1.925], [1.564, 1.925]], close: true,
                  fill: 'acc', fillAlpha: 0.10, color: 'dim', width: 1.6 },
                { type: 'polygon', pts: [[0.2, 1.1], [5.4, 1.1], [5.4, 4.2], [0.2, 4.2]], close: true,
                  fill: 'acc2', fillAlpha: 0.07, color: 'dim', width: 1.3, dash: '7 5', from: 0.28, fade: 0.05 },
                { type: 'polygon', pts: [[0.2, 1.1], [5.4, 1.1]], color: 'acc2', width: 2.8, from: 0, fade: 0.04 },
                { type: 'polygon', pts: [[0.2, 3.4], [5.4, 3.4]], color: 'acc', width: 2.8, draw: [0.04, 0.24] },
                { type: 'polygon', pts: [[3.2, 3.4], [3.2, 1.1]], color: 'warn', width: 1.6, dash: '5 4', from: 0.78, fade: 0.05 },
                { type: 'point', p: [3.2, 3.4], color: 'warn', r: 4.4, label: '$P$', labelOffset: [10, -10], from: 0.78, fade: 0.05 },
                { type: 'text', p: [4.85, 3.62], text: '$a$', color: 'acc', size: 16, from: 0.06 },
                { type: 'text', p: [4.85, 0.86], text: '$b$', color: 'acc2', size: 16 },
                { type: 'text', p: [6.9, 1.35], text: '$\\alpha$', color: 'dim', size: 17, align: 'left' },
                { type: 'text', p: [5.55, 4.15], text: '$\\beta$', color: 'dim', size: 16, align: 'left', from: 0.28, fade: 0.05 },
                { type: 'text', p: [3.0, 4.65], text: '$a\\not\\subset\\alpha,\\ b\\subset\\alpha,\\ a\\parallel b\\ \\Rightarrow\\ a\\parallel\\alpha$',
                  color: 'warn', size: 15.5, from: 0.94, fade: 0.04 }
              ],
              caption: '把空间图形画在平面上，靠的就是斜二测画法：$x$ 轴水平、$z$ 轴竖直，$y$ 轴与 $x$ 轴成 $45^\\circ$ 且长度取一半。'
            } },
          { label: '证明', text: '因为 $a\\parallel b$，所以直线 $a$ 与 $b$ 确定一个平面，记为 $\\beta$。',
            ordered: true, list: [
              '由 $b\\subset\\alpha$ 且 $b\\subset\\beta$ 知，$b$ 是平面 $\\alpha$ 与 $\\beta$ 的公共直线，因此 $\\alpha\\cap\\beta=b$。',
              '反证：假设直线 $a$ 与平面 $\\alpha$ 不平行。因为 $a\\not\\subset\\alpha$，所以 $a$ 与 $\\alpha$ 恰有一个公共点，记作 $P$。',
              '因为 $P\\in a\\subset\\beta$ 且 $P\\in\\alpha$，所以 $P\\in\\alpha\\cap\\beta$，即 $P\\in b$。',
              '于是 $P$ 是直线 $a$ 与 $b$ 的公共点，这与 $a\\parallel b$ 矛盾。',
              '矛盾说明假设不成立，直线 $a$ 与平面 $\\alpha$ 没有公共点，即 $a\\parallel\\alpha$。'
            ],
            qa: '要点：判定线面平行，只需在平面内「找」一条与已知直线平行的直线——证明时通常先构造中位线、平行四边形或利用比例关系。' },
          { label: '例题', text: '在四棱锥 $P-ABCD$ 中，$ABCD$ 为平行四边形，$O$ 是 $AC$ 与 $BD$ 的交点，$M$ 是 $PC$ 的中点。求证：$OM\\parallel$ 平面 $PAD$。',
            list: [
              '在 $\\triangle PAC$ 中，因为 $O$ 是 $AC$ 的中点（平行四边形的对角线互相平分），$M$ 是 $PC$ 的中点，所以 $OM$ 是 $\\triangle PAC$ 的中位线，$OM\\parallel PA$。',
              '又 $PA\\subset$ 平面 $PAD$，$OM\\not\\subset$ 平面 $PAD$。',
              '由直线与平面平行的判定定理，$OM\\parallel$ 平面 $PAD$。'
            ],
            note: '写证明时必须交代「线在面内」与「线在面外」两个条件，只写「$OM\\parallel PA$，所以线面平行」会丢分。' }
        ]
      },
      {
        id: 'plane-plane-parallel', kind: '判定', title: '平面与平面平行的判定定理',
        tags: ['立体几何', '面面平行', '判定定理', '相交直线'],
        sections: [
          { label: '定理', text: '如果一个平面内的两条相交直线都平行于另一个平面，那么这两个平面平行。',
            display: 'a\\subset\\beta,\\ b\\subset\\beta,\\ a\\cap b=P,\\ a\\parallel\\alpha,\\ b\\parallel\\alpha\\ \\Rightarrow\\ \\beta\\parallel\\alpha',
            note: '「两条相交直线」不能换成「两条平行直线」。例如教室中两面相对的墙上各取一条平行于地面的直线，这两条直线互相平行且都平行于地面，但这两面墙并不平行。' },
          { label: '动画 · 两个平面的位置关系', text: '平面 $\\gamma$ 内的两条相交直线 $a$、$b$ 都平行于平面 $\\beta$，于是 $\\gamma\\parallel\\beta$。',
            anim: {
              bounds: [-1.9, 7.1, -0.9, 4.7], equal: true, aspect: 0.62, duration: 11, pad: 26,
              steps: [
                { at: 0, text: '平面 $\\beta$（下）与平面 $\\gamma$（上）中，直线 $a$、$b$ 都在 $\\gamma$ 内且相交于点 $P$' },
                { at: 0.26, text: '已知 $a\\parallel\\beta$，$b\\parallel\\beta$。假设 $\\gamma$ 与 $\\beta$ 不平行，则它们相交于一条直线 $c$' },
                { at: 0.50, text: '因为 $a\\subset\\gamma$ 且 $a\\parallel\\beta$，由线面平行的性质得 $a\\parallel c$；同理 $b\\parallel c$' },
                { at: 0.74, text: '但 $a$、$b$ 都经过点 $P$，过直线外一点只能作一条直线与已知直线平行，矛盾' },
                { at: 0.92, text: '所以 $\\gamma$ 与 $\\beta$ 没有公共点，即 $\\beta\\parallel\\gamma$' }
              ],
              items: [
                { type: 'polygon', pts: [[-1.154, -0.215], [4.246, -0.215], [6.354, 1.315], [0.954, 1.315]], close: true,
                  fill: 'acc', fillAlpha: 0.10, color: 'dim', width: 1.6 },
                { type: 'polygon', pts: [[-1.154, 2.285], [4.246, 2.285], [6.354, 3.815], [0.954, 3.815]], close: true,
                  fill: 'acc2', fillAlpha: 0.10, color: 'dim', width: 1.6 },
                { type: 'polygon', pts: [[0.786, 3.185], [5.186, 3.185]], color: 'warn', width: 2.8, draw: [0.04, 0.22] },
                { type: 'polygon', pts: [[2.18, 2.6], [3.792, 3.77]], color: 'pink', width: 2.8, draw: [0.04, 0.22] },
                { type: 'point', p: [2.986, 3.185], color: 'warn', r: 4.4, label: '$P$', labelOffset: [-4, -16], labelAlign: 'center' },
                { type: 'polygon', pts: [[-0.496, 0.19], [4.704, 0.19]], color: 'dim', width: 1.8, dash: '7 5', from: 0.26, fade: 0.05 },
                { type: 'text', p: [4.95, 3.12], text: '$a$', color: 'warn', size: 16, from: 0.06 },
                { type: 'text', p: [3.85, 3.9], text: '$b$', color: 'pink', size: 16, from: 0.06 },
                { type: 'text', p: [4.95, 0.16], text: '$c$', color: 'dim', size: 15, from: 0.26, fade: 0.05 },
                { type: 'text', p: [6.5, 0.75], text: '$\\beta$', color: 'dim', size: 17, align: 'left' },
                { type: 'text', p: [6.5, 3.25], text: '$\\gamma$', color: 'dim', size: 17, align: 'left' },
                { type: 'text', p: [2.6, 4.45], text: '$a,b\\subset\\gamma,\\ a\\cap b=P,\\ a\\parallel\\beta,\\ b\\parallel\\beta\\ \\Rightarrow\\ \\gamma\\parallel\\beta$',
                  color: 'acc', size: 14.5, from: 0.92, fade: 0.04 }
              ],
              caption: '面面平行的判定，最终都归结为「线面平行」；而线面平行又归结为「线线平行」——立体几何的证明是一层一层「降维」的。'
            } },
          { label: '证明', ordered: true, list: [
              '反证：假设平面 $\\beta$ 与平面 $\\gamma$ 不平行，则它们相交于一条直线，记作 $c$。',
              '因为 $a\\subset\\gamma$，$a\\parallel\\beta$，且 $\\gamma\\cap\\beta=c$，由直线与平面平行的性质定理得 $a\\parallel c$。',
              '同理，由 $b\\subset\\gamma$，$b\\parallel\\beta$ 得 $b\\parallel c$。',
              '于是 $a\\parallel c$ 且 $b\\parallel c$，从而 $a\\parallel b$，这与 $a$、$b$ 是两条相交直线矛盾。',
              '所以平面 $\\beta$ 与平面 $\\gamma$ 没有公共点，即 $\\beta\\parallel\\gamma$。'
            ],
            qa: '常用推论：如果一个平面内的两条相交直线分别平行于另一个平面内的两条直线，那么这两个平面平行（把「线面平行」再化为「线线平行」）。' },
          { label: '例题', text: '在正方体 $ABCD-A_1B_1C_1D_1$ 中，求证：平面 $AB_1D_1\\parallel$ 平面 $C_1BD$。',
            list: [
              '因为 $A_1B_1\\parallel AB$ 且 $A_1B_1=AB$，又 $AB\\parallel DC$ 且 $AB=DC$，所以 $A_1B_1\\parallel DC$ 且 $A_1B_1=DC$，四边形 $A_1B_1CD$ 是平行四边形，故 $A_1D\\parallel B_1C$。同理 $B_1D_1\\parallel BD$。',
              '因为 $B_1D_1\\subset$ 平面 $AB_1D_1$，$BD\\subset$ 平面 $C_1BD$，且 $B_1D_1\\parallel BD$，所以 $B_1D_1\\parallel$ 平面 $C_1BD$；同理 $AB_1\\parallel$ 平面 $C_1BD$。',
              '因为 $B_1D_1$ 与 $AB_1$ 是平面 $AB_1D_1$ 内的两条相交直线（它们都过点 $B_1$）。',
              '由平面与平面平行的判定定理，平面 $AB_1D_1\\parallel$ 平面 $C_1BD$。'
            ] }
        ]
      },
      {
        id: 'line-plane-perp', kind: '判定', title: '直线与平面垂直的判定定理',
        tags: ['立体几何', '线面垂直', '判定定理', '基底分解'],
        sections: [
          { label: '定理', text: '如果一条直线与一个平面内的两条相交直线都垂直，那么该直线与此平面垂直。',
            display: 'm\\subset\\alpha,\\ n\\subset\\alpha,\\ m\\cap n=P,\\ l\\perp m,\\ l\\perp n\\ \\Rightarrow\\ l\\perp\\alpha',
            note: '「两条相交直线」同样不能改成「两条平行直线」：一条直线可以同时垂直于平面内两条平行直线，却与这个平面斜交。' },
          { label: '动画 · 斜二测画法中的线面垂直', text: '平面 $\\alpha$ 内的两条相交直线 $m$、$n$ 交于点 $P$，直线 $l$ 过 $P$ 且与 $m$、$n$ 都垂直，于是 $l\\perp\\alpha$。',
            anim: {
              bounds: [-1.4, 7.4, -0.5, 4.7], equal: true, aspect: 0.62, duration: 11, pad: 26,
              steps: [
                { at: 0, text: '平面 $\\alpha$ 内两条相交直线 $m$、$n$ 交于点 $P$' },
                { at: 0.24, text: '直线 $l$ 经过点 $P$，且 $l\\perp m$、$l\\perp n$（图中直角标记）' },
                { at: 0.48, text: '在 $\\alpha$ 内任取一条不过 $P$ 的直线 $g$：它不可能同时平行于 $m$、$n$，故与其中一条相交，设为点 $Q$' },
                { at: 0.70, text: '把 $l$ 平移，使平移后的直线 $l\'$ 经过 $Q$。由平移保持垂直关系得 $l\'\\perp m$ 且 $l\'\\perp n$' },
                { at: 0.90, text: '于是 $l$ 与 $\\alpha$ 内任意一条直线都垂直，即 $l\\perp\\alpha$' }
              ],
              items: [
                { type: 'polygon', pts: [[-0.88, 0.19], [4.72, 0.19], [6.88, 1.81], [1.28, 1.81]], close: true,
                  fill: 'acc', fillAlpha: 0.10, color: 'dim', width: 1.6 },
                { type: 'polygon', pts: [[0.86, 1.045], [5.66, 1.045]], color: 'warn', width: 2.6, draw: [0.04, 0.22] },
                { type: 'polygon', pts: [[2.3, 0.325], [4.22, 1.765]], color: 'pink', width: 2.6, draw: [0.04, 0.22] },
                { type: 'polygon', pts: [[3.26, 0.145], [3.26, 3.9]], color: 'acc2', width: 3, draw: [0.24, 0.44] },
                { type: 'rightangle', v: [3.26, 1.045], a: [3.26, 1.945], b: [4.26, 1.045], size: 0.28, color: 'acc2', from: 0.34, fade: 0.05 },
                { type: 'rightangle', v: [3.26, 1.045], a: [3.26, 1.945], b: [4.22, 1.765], size: 0.28, color: 'acc2', from: 0.40, fade: 0.05 },
                { type: 'point', p: [3.26, 1.045], color: 'txt', r: 4.4, label: '$P$', labelOffset: [10, 12], labelAlign: 'left' },
                { type: 'polygon', pts: [[2.42, 0.48], [4.10, 1.60]], color: 'dim', width: 1.6, dash: '6 4', from: 0.48, fade: 0.05 },
                { type: 'point', p: [2.42, 0.48], color: 'dim', r: 3.6, label: '$Q$', labelOffset: [-16, -2], from: 0.48, fade: 0.05 },
                { type: 'polygon', pts: [[2.42, 0.48], [2.42, 3.34]], color: 'dim', width: 2, dash: '7 5', from: 0.70, fade: 0.05 },
                { type: 'text', p: [5.9, 1.28], text: '$m$', color: 'warn', size: 16, from: 0.06 },
                { type: 'text', p: [4.42, 1.9], text: '$n$', color: 'pink', size: 16, from: 0.06 },
                { type: 'text', p: [3.44, 3.85], text: '$l$', color: 'acc2', size: 16, from: 0.26 },
                { type: 'text', p: [2.62, 3.42], text: '$l\'$', color: 'dim', size: 15, from: 0.70, fade: 0.05 },
                { type: 'text', p: [6.8, 1.62], text: '$\\alpha$', color: 'dim', size: 17, align: 'left' },
                { type: 'text', p: [3.0, 4.45], text: '$l\\perp m,\\ l\\perp n,\\ m\\cap n=P\\ \\Rightarrow\\ l\\perp\\alpha$',
                  color: 'acc2', size: 15.5, from: 0.90, fade: 0.04 }
              ],
              caption: '判定定理把「线面垂直」转化为「线线垂直」：只要在平面内找到两条相交直线与它垂直就够了。'
            } },
          { label: '证明', text: '要证 $l\\perp\\alpha$，只需证明 $l$ 垂直于平面 $\\alpha$ 内的任意一条直线 $g$。',
            ordered: true, list: [
              '在 $\\alpha$ 内，沿直线 $m$、$n$ 分别取非零向量 $\\vec{m}$、$\\vec{n}$。因为 $m$、$n$ 相交，所以 $\\vec{m}$、$\\vec{n}$ 不共线，可以作平面 $\\alpha$ 内所有向量的一组基底。',
              '沿直线 $l$ 取方向向量 $\\vec{l}$。由 $l\\perp m$、$l\\perp n$ 得 $\\vec{l}\\cdot\\vec{m}=0$，$\\vec{l}\\cdot\\vec{n}=0$。',
              '设 $g$ 是 $\\alpha$ 内的任意一条直线，沿 $g$ 取方向向量 $\\vec{g}$。由平面向量基本定理，存在实数 $x$、$y$ 使 $\\vec{g}=x\\vec{m}+y\\vec{n}$。',
              '于是 $\\vec{l}\\cdot\\vec{g}=\\vec{l}\\cdot(x\\vec{m}+y\\vec{n})=x(\\vec{l}\\cdot\\vec{m})+y(\\vec{l}\\cdot\\vec{n})=x\\cdot 0+y\\cdot 0=0$，所以 $l\\perp g$。',
              '由直线 $g$ 的任意性，$l$ 垂直于平面 $\\alpha$ 内的每一条直线，即 $l\\perp\\alpha$。'
            ],
            qa: '要点：证明中用到的「平面向量基本定理」正是第六章的内容——空间问题常常可以放到某个平面内，用平面向量来解决。' },
          { label: '例题', text: '在正方体 $ABCD-A_1B_1C_1D_1$ 中，求证：$AC\\perp$ 平面 $BDD_1B_1$。',
            list: [
              '因为 $ABCD$ 是正方形，所以 $AC\\perp BD$。',
              '因为 $DD_1\\perp$ 平面 $ABCD$，而 $AC\\subset$ 平面 $ABCD$，所以 $DD_1\\perp AC$。',
              '在平面 $BDD_1B_1$ 内，$BD$ 与 $DD_1$ 是两条相交直线，且 $AC\\perp BD$，$AC\\perp DD_1$。',
              '由直线与平面垂直的判定定理，$AC\\perp$ 平面 $BDD_1B_1$。'
            ],
            note: '常用结论：若两条平行直线中的一条垂直于一个平面，则另一条也垂直于这个平面；垂直于同一个平面的两条直线互相平行。' }
        ]
      },
      {
        id: 'three-perpendiculars', kind: '定理', title: '三垂线定理及其逆定理',
        tags: ['立体几何', '三垂线', '射影', '线线垂直'],
        sections: [
          { label: '定理', text: '在平面 $\\alpha$ 内的一条直线 $l$，如果与平面的一条斜线 $PA$ 在这个平面内的射影 $OA$ 垂直，那么它也与这条斜线 $PA$ 垂直。',
            display: 'l\\perp OA,\\ l\\subset\\alpha\\ \\Rightarrow\\ l\\perp PA',
            list: [
              '其中 $PO\\perp\\alpha$ 于 $O$，$PA$ 是斜线，$OA$ 是斜线 $PA$ 在 $\\alpha$ 内的射影。',
              '逆定理：在平面内的一条直线，如果与这个平面的一条斜线垂直，那么它也与这条斜线在这个平面内的射影垂直。'
            ],
            note: '口诀「垂直于射影，就垂直于斜线」。使用前一定要先找出（并说明）斜线在平面内的射影。' },
          { label: '动画 · 射影与斜线', text: '拖动滑块让直线 $l$ 在平面 $\\alpha$ 内绕点 $A$ 转动：只要 $l\\perp OA$，就一定有 $l\\perp PA$。',
            anim: {
              bounds: [-3.0, 4.6, -0.6, 4.4], equal: true, aspect: 0.66, duration: 11, pad: 26,
              params: [{ key: 'ph', label: 'l 的偏角 =', value: 0, min: -60, max: 60, step: 2 }],
              steps: [
                { at: 0, text: '点 $P$ 在平面 $\\alpha$ 外，$PO\\perp\\alpha$ 于 $O$；$PA$ 是斜线，$OA$ 是它在 $\\alpha$ 内的射影' },
                { at: 0.26, text: '在 $\\alpha$ 内作直线 $l$ 经过点 $A$' },
                { at: 0.52, text: '因为 $PO\\perp\\alpha$，所以 $PO\\perp l$；又 $l\\perp OA$，于是 $l\\perp$ 平面 $POA$' },
                { at: 0.78, text: '而 $PA\\subset$ 平面 $POA$，所以 $l\\perp PA$——垂直于射影，就垂直于斜线' },
                { at: 0.94, text: '逆定理：若 $l\\perp PA$，则 $l\\perp OA$（同样由 $l\\perp$ 平面 $POA$ 得到）' }
              ],
              items: [
                { type: 'polygon', pts: [[-2.11, 0.075], [2.69, 0.075], [3.992, 1.02], [-0.808, 1.02]], close: true,
                  fill: 'acc', fillAlpha: 0.10, color: 'dim', width: 1.6 },
                { type: 'polygon', pts: [[0.724, 0.39], [2.524, 0.39]], color: 'warn', width: 2.6, draw: [0.04, 0.18] },
                { type: 'polygon', pts: [['2.524-0.5*(cos(rad(ph))+0.6*sin(rad(ph)))', '0.39-0.5*0.45*sin(rad(ph))'],
                  ['2.524+0.5*(cos(rad(ph))+0.6*sin(rad(ph)))', '0.39+0.5*0.45*sin(rad(ph))']],
                  color: 'pink', width: 2.6, draw: [0.26, 0.44] },
                { type: 'polygon', pts: [[0.724, 0.39], [0.724, 2.79]], color: 'acc2', width: 2.8, draw: [0.04, 0.18] },
                { type: 'polygon', pts: [[0.724, 2.79], [2.524, 0.39]], color: 'acc2', width: 2.8, draw: [0.18, 0.30] },
                { type: 'rightangle', v: [0.724, 0.39], a: [0.724, 1.19], b: [1.524, 0.39], size: 0.24, color: 'dim', from: 0.14, fade: 0.05 },
                { type: 'point', p: [0.724, 2.79], color: 'txt', r: 4.4, label: '$P$', labelOffset: [10, -8] },
                { type: 'point', p: [0.724, 0.39], color: 'txt', r: 4.4, label: '$O$', labelOffset: [-16, 4], from: 0.06 },
                { type: 'point', p: [2.524, 0.39], color: 'txt', r: 4.4, label: '$A$', labelOffset: [10, 12], from: 0.06 },
                { type: 'text', p: [1.62, 0.16], text: '$OA$', color: 'warn', size: 14, dy: 14, from: 0.10, fade: 0.05 },
                { type: 'text', p: [1.62, 1.62], text: '$PA$', color: 'acc2', size: 14, dx: 14, from: 0.24, fade: 0.05 },
                { type: 'text', p: [0.55, 1.6], text: '$PO$', color: 'acc2', size: 14, dx: -16, from: 0.10, fade: 0.05 },
                { type: 'text', p: ['2.524+0.72*(cos(rad(ph))+0.6*sin(rad(ph)))', '0.39+0.72*0.45*sin(rad(ph))'],
                  text: '$l$', color: 'pink', size: 16, from: 0.30, fade: 0.05 },
                { type: 'text', p: [3.9, 1.42], text: '$\\alpha$', color: 'dim', size: 17, align: 'left' },
                { type: 'text', p: [0.8, 4.15], text: '$l\\perp OA\\ \\Rightarrow\\ l\\perp PA$', color: 'pink', size: 17, from: 0.80, fade: 0.04 },
                { type: 'text', p: [0.8, 3.75], text: '（逆定理：$l\\perp PA\\ \\Rightarrow\\ l\\perp OA$）', color: 'dim', size: 13.5, from: 0.94, fade: 0.04 }
              ],
              caption: '三垂线定理把「空间中的线线垂直」转化为「平面内的线线垂直」，是判断异面直线垂直的有力工具。'
            } },
          { label: '证明', ordered: true, list: [
              '由 $PO\\perp\\alpha$ 且 $l\\subset\\alpha$，得 $PO\\perp l$。',
              '又已知 $l\\perp OA$，而 $PO$ 与 $OA$ 是平面 $POA$ 内两条相交直线（它们相交于点 $O$）。',
              '由直线与平面垂直的判定定理，$l\\perp$ 平面 $POA$。',
              '因为 $PA\\subset$ 平面 $POA$，由线面垂直的定义得 $l\\perp PA$。',
              '逆定理同理：由 $l\\perp PA$ 与 $l\\perp PO$ 得 $l\\perp$ 平面 $POA$，从而 $l\\perp OA$。'
            ],
            qa: '要点：三垂线定理的本质是「线面垂直 $\\Rightarrow$ 线线垂直」。图中一共出现三条互相垂直关系的直线：$PO$、$OA$、$l$，因此得名「三垂线」。' },
          { label: '例题', text: '在正方体 $ABCD-A_1B_1C_1D_1$ 中，求证：$BD_1\\perp AC$。',
            list: [
              '因为 $DD_1\\perp$ 平面 $ABCD$，所以 $D$ 是 $D_1$ 在平面 $ABCD$ 内的射影，$BD$ 是斜线 $BD_1$ 在平面 $ABCD$ 内的射影。',
              '在正方形 $ABCD$ 中，$AC\\perp BD$，即平面内的直线 $AC$ 垂直于射影 $BD$。',
              '由三垂线定理，$AC\\perp BD_1$。'
            ],
            note: '用三垂线定理证异面直线垂直，关键是找准「线面垂直」从而找到射影，再在平面内证明垂直关系。' }
        ]
      },
      {
        id: 'volume-prism', kind: '公式', title: '柱、锥、台的体积公式',
        tags: ['立体几何', '体积', '棱柱', '棱锥', '棱台', '圆柱', '圆锥', '圆台'],
        sections: [
          { label: '公式', text: '设柱体、锥体、台体的底面积分别为 $S$、$S\'$，高为 $h$，则',
            list: [
              '柱体（棱柱、圆柱）：$V=Sh$。',
              '锥体（棱锥、圆锥）：$V=\\dfrac{1}{3}Sh$。',
              '台体（棱台、圆台）：$V=\\dfrac{1}{3}h\\left(S+\\sqrt{SS\'}+S\'\\right)$。'
            ],
            note: '三个公式可以统一理解：当 $S\'=S$ 时台体公式变成 $V=Sh$（柱体）；当 $S\'=0$ 时台体公式变成 $V=\\dfrac{1}{3}Sh$（锥体）。所以台体公式是柱体、锥体公式的「统一式」。' },
          { label: '动画 · 三种几何体的体积对比', text: '拖动滑块改变底面积 $S$、$S\'$ 与高 $h$：三个几何体等高，体积的差别只由底面积决定。',
            anim: {
              bounds: [-0.6, 10.2, -1.5, 5.4], equal: false, aspect: 0.6, duration: 11, pad: 26,
              params: [
                { key: 'S', label: '底面积 S =', value: 4, min: 1, max: 6, step: 0.2 },
                { key: 'Sp', label: '上底面积 S2 =', value: 1.5, min: 0.2, max: 6, step: 0.1 },
                { key: 'h', label: '高 h =', value: 3, min: 1, max: 4, step: 0.1 }
              ],
              steps: [
                { at: 0, text: '三个几何体高都是 $h$，底面积都是 $S$' },
                { at: 0.28, text: '柱体：$V=Sh$（蓝色矩形表示柱体的体积）' },
                { at: 0.52, text: '锥体：$V=\\dfrac{1}{3}Sh$——等底等高的锥体体积是柱体的三分之一' },
                { at: 0.74, text: '台体：$V=\\dfrac{1}{3}h\\left(S+\\sqrt{SS\'}+S\'\\right)$，它是「大锥体挖去小锥体」的结果' },
                { at: 0.92, text: '当 $S\'=S$ 时台体变为柱体，当 $S\'=0$ 时台体变为锥体' }
              ],
              items: [
                { type: 'polygon', pts: [[-0.6, 0.6], [10.2, 0.6]], color: 'dim', width: 1.6 },
                { type: 'polygon', pts: [[-0.6, 3.6], [10.2, 3.6]], color: 'dim', width: 1.2, dash: '7 5' },
                { type: 'text', p: [9.9, 3.78], text: '高都等于 $h$', color: 'dim', size: 12.5, align: 'right' },
                { type: 'polygon', pts: [[1.0, 0.6], [2.8, 0.6], [2.8, 3.6], [1.0, 3.6]], close: true,
                  fill: 'acc', fillAlpha: 0.14, color: 'acc', width: 2.2, draw: [0.04, 0.20] },
                { type: 'polygon', pts: [[4.2, 0.6], [6.0, 0.6], [5.1, 3.6]], close: true,
                  fill: 'warn', fillAlpha: 0.14, color: 'warn', width: 2.2, draw: [0.30, 0.46] },
                { type: 'polygon', pts: [[7.4, 0.6], [9.2, 0.6], [8.75, 3.6], [7.85, 3.6]], close: true,
                  fill: 'acc2', fillAlpha: 0.14, color: 'acc2', width: 2.2, draw: [0.54, 0.70] },
                { type: 'text', p: [1.9, 4.55], text: '$V=Sh$', color: 'acc', size: 15, from: 0.28, fade: 0.04 },
                { type: 'text', p: [5.1, 4.55], text: '$V=\\dfrac{1}{3}Sh$', color: 'warn', size: 15, from: 0.52, fade: 0.04 },
                { type: 'text', p: [8.3, 4.55], text: '$V=\\dfrac{1}{3}h\\left(S+\\sqrt{SS\'}+S\'\\right)$', color: 'acc2', size: 14, from: 0.74, fade: 0.04 },
                { type: 'text', p: [1.9, -0.45], dyn: 'S*h', digits: 2, prefix: 'V = ', color: 'acc', size: 14, from: 0.28, fade: 0.04 },
                { type: 'text', p: [5.1, -0.45], dyn: 'S*h/3', digits: 2, prefix: 'V = ', color: 'warn', size: 14, from: 0.52, fade: 0.04 },
                { type: 'text', p: [8.3, -0.45], dyn: 'h*(S+sqrt(S*Sp)+Sp)/3', digits: 2, prefix: 'V = ', color: 'acc2', size: 14, from: 0.74, fade: 0.04 },
                { type: 'text', p: [1.9, 2.1], text: '柱', color: 'acc', size: 16, from: 0.10, fade: 0.05 },
                { type: 'text', p: [5.1, 1.5], text: '锥', color: 'warn', size: 16, from: 0.34, fade: 0.05 },
                { type: 'text', p: [8.3, 2.1], text: '台', color: 'acc2', size: 16, from: 0.58, fade: 0.05 },
                { type: 'text', p: [5.1, -1.15], text: '$S\'=S$ 时台体即柱体，$S\'=0$ 时台体即锥体', color: 'dim', size: 13.5, from: 0.92, fade: 0.04 }
              ],
              caption: '记住台体公式，柱体与锥体的公式就都能「退化」出来，不必死记三个公式。'
            } },
          { label: '说明 · 为什么锥体要乘 $\\dfrac{1}{3}$', text: '可以把一个三棱柱分割成三个体积相等的三棱锥来理解：',
            ordered: true, list: [
              '设三棱柱 $ABC-A_1B_1C_1$，连接 $A_1B$、$A_1C$、$BC_1$，把它分成三个三棱锥：$A_1-ABC$、$A_1-BB_1C$、$C_1-A_1BC$。',
              '三棱锥 $A_1-BB_1C$ 与三棱锥 $C_1-A_1BC$ 的底面 $\\triangle BB_1C$ 与 $\\triangle A_1BC$ 是平行四边形 $BCC_1B_1$ 的两半，面积相等，且它们的高都是点 $A_1$ 到平面 $BCC_1B_1$ 的距离，所以体积相等。',
              '同理三棱锥 $A_1-ABC$ 与 $C_1-A_1BC$（把 $C_1$ 看成顶点）体积也相等：它们的底面 $\\triangle ABC$ 与 $A_1BC$ 面积相等，高都是点 $A_1$ 到平面 $ABC$ 的距离。',
              '所以三个三棱锥体积相等，各占三棱柱体积的三分之一，即 $V_{\\text{锥}}=\\dfrac{1}{3}Sh$。'
            ],
            qa: '台体公式的来源：把台体补成一个大锥体，则 $V_{\\text{台}}=V_{\\text{大锥}}-V_{\\text{小锥}}$。设小锥的高为 $h_0$，由相似比 $\\dfrac{h_0}{h_0+h}=\\dfrac{\\sqrt{S\'}}{\\sqrt{S}}$ 解出 $h_0=\\dfrac{h\\sqrt{S\'}}{\\sqrt{S}-\\sqrt{S\'}}$，代入即得 $V=\\dfrac{1}{3}h\\left(S+\\sqrt{SS\'}+S\'\\right)$。' },
          { label: '例题', text: '已知正四棱台的上底面边长为 $2$，下底面边长为 $4$，高为 $3$，求它的体积。',
            list: [
              '上底面积 $S\'=2^{2}=4$，下底面积 $S=4^{2}=16$。',
              '$V=\\dfrac{1}{3}h\\left(S+\\sqrt{SS\'}+S\'\\right)=\\dfrac{1}{3}\\times 3\\times\\left(16+\\sqrt{16\\times 4}+4\\right)=1\\times(16+8+4)=28$。',
              '所以正四棱台的体积为 $28$。'
            ],
            note: '组合体的体积常用「割补法」：能补成长方体、柱体的就补形，能分割成柱、锥、台的就分割。' }
        ]
      },
      {
        id: 'sphere-surface-volume', kind: '公式', title: '球的表面积与体积公式',
        tags: ['立体几何', '球', '表面积', '体积', '截面'],
        sections: [
          { label: '公式', text: '设球的半径为 $R$，则',
            list: [
              '球的表面积 $S=4\\pi R^{2}$；',
              '球的体积 $V=\\dfrac{4}{3}\\pi R^{3}$。'
            ],
            note: '记忆要点：表面积是「大圆面积的 $4$ 倍」，体积公式中的系数是 $\\dfrac{4}{3}$，不要漏掉。' },
          { label: '动画 · 球的截面', text: '拖动滑块改变截面到球心的距离 $d$ 与球的半径 $R$：截面圆的半径 $r$ 由 $r^{2}=R^{2}-d^{2}$ 决定，同时观察球的表面积与体积的数值变化。',
            anim: {
              bounds: [-3.4, 3.4, -2.5, 2.9], equal: true, aspect: 0.72, duration: 11, pad: 26,
              params: [
                { key: 'R', label: 'R =', value: 2.2, min: 1.2, max: 2.8, step: 0.05 },
                { key: 'd', label: 'd =', value: 0.9, min: 0, max: 2.7, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '以 $O$ 为球心、$R$ 为半径的球，被一个平面所截' },
                { at: 0.26, text: '设球心到截面的距离为 $d=OO_1$，截面圆的半径为 $r$' },
                { at: 0.52, text: '在 $\\text{Rt}\\triangle OO_1A$ 中，$r^{2}+d^{2}=R^{2}$，即 $r=\\sqrt{R^{2}-d^{2}}$' },
                { at: 0.74, text: '当 $d=0$ 时截面过球心，得到最大的圆（大圆），$r=R$；当 $d=R$ 时截面退化为一个点' },
                { at: 0.92, text: '球的表面积 $S=4\\pi R^{2}$，体积 $V=\\dfrac{4}{3}\\pi R^{3}$' }
              ],
              items: [
                { type: 'circle', c: [0, 0], r: 'R', color: 'acc', width: 2.4, draw: [0.02, 0.20] },
                { type: 'polygon', pts: [[-3.2, 'd'], [3.2, 'd']], color: 'dim', width: 1.2, dash: '6 5', from: 0.26, fade: 0.05 },
                { type: 'ellipse', c: [0, 'd'], rx: 'sqrt(max(R*R-d*d,0))', ry: 'sqrt(max(R*R-d*d,0))*0.26',
                  color: 'warn', width: 2.2, from: 0.30, fade: 0.05 },
                { type: 'point', p: [0, 0], color: 'txt', r: 3.6, label: '$O$', labelOffset: [-14, 6], from: 0.10, fade: 0.05 },
                { type: 'point', p: [0, 'd'], color: 'warn', r: 3.6, label: '$O_1$', labelOffset: [-44, -4], from: 0.26, fade: 0.05 },
                { type: 'polygon', pts: [[0, 0], [0, 'd']], color: 'dim', width: 2, from: 0.26, fade: 0.05 },
                { type: 'polygon', pts: [[0, 'd'], ['sqrt(max(R*R-d*d,0))', 'd']], color: 'warn', width: 2, from: 0.52, fade: 0.05 },
                { type: 'polygon', pts: [['sqrt(max(R*R-d*d,0))', 'd'], [0, 0]], color: 'pink', width: 2, from: 0.52, fade: 0.05 },
                { type: 'rightangle', v: [0, 'd'], a: [0, 0], b: ['sqrt(max(R*R-d*d,0))', 'd'], size: 0.22, color: 'dim', from: 0.52, fade: 0.05 },
                { type: 'point', p: ['sqrt(max(R*R-d*d,0))', 'd'], color: 'warn', r: 3.6, label: '$A$', labelOffset: [8, 12], from: 0.52, fade: 0.05 },
                { type: 'text', p: [-0.18, 'd/2'], text: '$d$', color: 'dim', size: 14, dx: -14, from: 0.26, fade: 0.05 },
                { type: 'text', p: ['sqrt(max(R*R-d*d,0))/2', 'd+0.18'], text: '$r$', color: 'warn', size: 14, dy: -14, from: 0.52, fade: 0.05 },
                { type: 'text', p: ['sqrt(max(R*R-d*d,0))/2', 'd/2'], text: '$R$', color: 'pink', size: 14, dx: 16, from: 0.52, fade: 0.05 },
                { type: 'text', p: [-3.2, 2.62], dyn: 'sqrt(max(R*R-d*d,0))', digits: 3, prefix: 'r = ', color: 'warn', size: 14, align: 'left', from: 0.52, fade: 0.05 },
                { type: 'text', p: [-3.2, -2.0], dyn: '4*PI*R*R', digits: 3, prefix: 'S = 4 pi R^2 = ', color: 'acc', size: 14, align: 'left', from: 0.92, fade: 0.04 },
                { type: 'text', p: [-3.2, -2.35], dyn: '4*PI*R*R*R/3', digits: 3, prefix: 'V = (4/3) pi R^3 = ', color: 'acc2', size: 14, align: 'left', from: 0.92, fade: 0.04 }
              ],
              caption: '球的任何截面都是圆；用「球心—截面圆心—截面上的点」构成的直角三角形，可以把 $R$、$r$、$d$ 三个量联系起来。'
            } },
          { label: '说明', ordered: false, list: [
              '球的截面性质：用平面去截球，截面一定是圆。设球心到截面的距离为 $d$，截面圆半径为 $r$，则 $r^{2}=R^{2}-d^{2}$。',
              '过球心的截面圆叫做球的大圆，它的半径最大，等于 $R$。',
              '球面上两点之间的最短连线的长度，就是经过这两点的大圆在这两点间的一段劣弧的长度，这个长度叫做两点的球面距离。',
              '表面积与体积公式的推导要用到极限与分割的思想（把球面分成许多小片，把球分割成许多小锥体），这里直接作为公式使用。'
            ] },
          { label: '例题', text: '已知球的表面积为 $36\\pi$，求它的体积；又若一个正方体的所有顶点都在这个球面上，求该正方体的棱长。',
            list: [
              '由 $S=4\\pi R^{2}=36\\pi$ 得 $R^{2}=9$，$R=3$。',
              '$V=\\dfrac{4}{3}\\pi R^{3}=\\dfrac{4}{3}\\pi\\times 27=36\\pi$。',
              '正方体的八个顶点都在球面上时，球是正方体的外接球，球的直径等于正方体的体对角线。',
              '设棱长为 $a$，则 $\\sqrt{3}a=2R=6$，所以 $a=2\\sqrt{3}$。'
            ],
            note: '常见结论：正方体的外接球半径 $R=\\dfrac{\\sqrt{3}}{2}a$（$a$ 为棱长）；正方体的内切球半径 $r=\\dfrac{a}{2}$。' }
        ]
      }
      ]
    },


    /* ==================================================================== */
    {
      id: 'c2-9', no: '第九章', title: '统计',
      blocks: [
      {
        id: 'percentile-average', kind: '概念', title: '百分位数与平均数、中位数、众数',
        tags: ['统计', '百分位数', '平均数', '中位数', '众数'],
        sections: [
          { label: '概念', text: '一组数据的第 $p$ 百分位数是这样确定的：',
            list: [
              '把 $n$ 个数据按从小到大排列；',
              '计算 $i=n\\times p\\%$；',
              '若 $i$ 不是整数，而大于 $i$ 的最小整数是 $j$，则第 $p$ 百分位数就是第 $j$ 个数据；',
              '若 $i$ 是整数，则第 $p$ 百分位数是第 $i$ 个数据与第 $i+1$ 个数据的平均数。'
            ],
            note: '中位数就是第 $50$ 百分位数。第 $25$ 百分位数、第 $50$ 百分位数、第 $75$ 百分位数合称四分位数，与最小值、最大值一起构成「箱线图」的五个数。' },
          { label: '平均数、中位数、众数', text: '设一组数据为 $x_1,x_2,\\cdots,x_n$，则',
            list: [
              '平均数：$\\overline{x}=\\dfrac{1}{n}(x_1+x_2+\\cdots+x_n)=\\dfrac{1}{n}\\sum_{i=1}^{n}x_i$；',
              '中位数：把数据从小到大排列后，处于中间位置的数（$n$ 为奇数时取中间那个，$n$ 为偶数时取中间两个的平均数）；',
              '众数：出现次数最多的数据（可能不止一个，也可能没有）。'
            ] },
          { label: '说明 · 百分位数与中位数的关系', text: '把百分位数的算法用到 $p=50$ 上，就得到中位数的算法，可见中位数只是百分位数的一个特例。',
            ordered: true, list: [
              '设数据已从小到大排列为 $x_1\\le x_2\\le\\cdots\\le x_n$。',
              '取 $p=50$，则 $i=n\\times 50\\%=\\dfrac{n}{2}$。',
              '当 $n$ 为奇数时 $\\dfrac{n}{2}$ 不是整数，大于它的最小整数是 $\\dfrac{n+1}{2}$，故第 $50$ 百分位数是 $x_{\\frac{n+1}{2}}$——正是中间那个数。',
              '当 $n$ 为偶数时 $\\dfrac{n}{2}$ 是整数，第 $50$ 百分位数是 $\\dfrac{x_{\\frac{n}{2}}+x_{\\frac{n}{2}+1}}{2}$——正是中间两个数的平均数。',
              '两种情形都与中位数的定义完全一致，所以中位数 $=$ 第 $50$ 百分位数。'
            ],
            qa: '平均数要用到每一个数据，因此对极端值最敏感；中位数只与位置有关，众数只与出现次数有关。描述数据时常把三者结合起来看：三者接近说明数据比较对称，平均数明显大于中位数说明数据右偏（存在较大的极端值）。' },
          { label: '动画 · 三个统计量的比较', text: '拖动滑块改变数据中的「最大值」：平均数会被拉大，中位数几乎不动，众数完全不变——这正是平均数「敏感」而中位数「稳健」的原因。',
            anim: {
              bounds: [-0.6, 8.6, -0.7, 9.8], equal: false, aspect: 0.62, duration: 11, pad: 30,
              params: [{ key: 'mx', label: '最大值 =', value: 7, min: 5, max: 9, step: 0.2 }],
              steps: [
                { at: 0, text: '一组数据：$2,\\ 3,\\ 3,\\ 4,\\ 5,\\ 5,\\ 5,\\ 7$（按从小到大排列）' },
                { at: 0.26, text: '众数：出现次数最多的数是 $5$（出现 $3$ 次）' },
                { at: 0.50, text: '中位数：共 $8$ 个数，取第 $4$、第 $5$ 个的平均数 $\\dfrac{4+5}{2}=4.5$' },
                { at: 0.74, text: '平均数：$\\overline{x}=\\dfrac{2+3+3+4+5+5+5+7}{8}=4.25$' },
                { at: 0.90, text: '把最大值从 $7$ 调到 $9$：平均数变大，中位数与众数不变——平均数对极端值最敏感' }
              ],
              items: [
                { type: 'axes', color: 'line', axisY: 0, alpha: 0.5 },
                { type: 'polygon', pts: [[0.2, 0], [0.2, 2]], color: 'acc', width: 2 },
                { type: 'polygon', pts: [[1.2, 0], [1.2, 3]], color: 'acc', width: 2 },
                { type: 'polygon', pts: [[2.2, 0], [2.2, 3]], color: 'acc', width: 2 },
                { type: 'polygon', pts: [[3.2, 0], [3.2, 4]], color: 'acc', width: 2 },
                { type: 'polygon', pts: [[4.2, 0], [4.2, 5]], color: 'acc', width: 2 },
                { type: 'polygon', pts: [[5.2, 0], [5.2, 5]], color: 'acc', width: 2 },
                { type: 'polygon', pts: [[6.2, 0], [6.2, 5]], color: 'acc', width: 2 },
                { type: 'polygon', pts: [[7.2, 0], [7.2, 'mx']], color: 'warn', width: 2, draw: [0.04, 0.16] },
                { type: 'text', p: [0.2, -0.32], text: '2', color: 'dim', size: 12.5 },
                { type: 'text', p: [1.2, -0.32], text: '3', color: 'dim', size: 12.5 },
                { type: 'text', p: [2.2, -0.32], text: '3', color: 'dim', size: 12.5 },
                { type: 'text', p: [3.2, -0.32], text: '4', color: 'dim', size: 12.5 },
                { type: 'text', p: [4.2, -0.32], text: '5', color: 'dim', size: 12.5 },
                { type: 'text', p: [5.2, -0.32], text: '5', color: 'dim', size: 12.5 },
                { type: 'text', p: [6.2, -0.32], text: '5', color: 'dim', size: 12.5 },
                { type: 'text', p: [7.2, -0.32], dyn: 'mx', digits: 1, prefix: '', color: 'warn', size: 12.5, from: 0.04, fade: 0.05 },
                { type: 'polygon', pts: [[-0.4, 4.5], [8.4, 4.5]], color: 'acc2', width: 1.8, dash: '7 5', from: 0.50, fade: 0.05 },
                { type: 'text', p: [8.4, 4.88], text: '中位数 4.5', color: 'acc2', size: 13, align: 'right', from: 0.50, fade: 0.05 },
                { type: 'polygon', pts: [[-0.4, '(27+mx)/8'], [8.4, '(27+mx)/8']], color: 'pink', width: 1.8, dash: '7 5', from: 0.74, fade: 0.05 },
                { type: 'text', p: [8.4, '(27+mx)/8-0.5'], dyn: '(27+mx)/8', digits: 3, prefix: '平均数 ', color: 'pink', size: 13, align: 'right', from: 0.74, fade: 0.05 },
                { type: 'text', p: [0.6, 8.6], text: '众数 = 5（不受最大值影响）', color: 'dim', size: 13.5, align: 'left', from: 0.26, fade: 0.05 },
                { type: 'text', p: [0.6, 8.05], text: '中位数 = 第 50 百分位数', color: 'dim', size: 13.5, align: 'left', from: 0.90, fade: 0.04 }
              ],
              caption: '描述一组数据的「集中趋势」，平均数、中位数、众数各有侧重：平均数用上全部数据，中位数只看位置，众数只看次数。'
            } },
          { label: '例题', text: '求数据 $3,\\ 1,\\ 4,\\ 1,\\ 5,\\ 9,\\ 2,\\ 6$ 的平均数、中位数、众数与第 $75$ 百分位数。',
            list: [
              '平均数 $\\overline{x}=\\dfrac{3+1+4+1+5+9+2+6}{8}=\\dfrac{31}{8}=3.875$。',
              '从小到大排列：$1,\\ 1,\\ 2,\\ 3,\\ 4,\\ 5,\\ 6,\\ 9$，共 $8$ 个数，中位数为第 $4$、$5$ 个数的平均数 $\\dfrac{3+4}{2}=3.5$。',
              '众数是出现次数最多的数：$1$（出现 $2$ 次）。',
              '第 $75$ 百分位数：$i=8\\times 75\\%=6$ 是整数，取第 $6$ 个与第 $7$ 个数据的平均数 $\\dfrac{5+6}{2}=5.5$。'
            ],
            note: '百分位数的算法有两种约定，不同教材的处理可能略有差别，考试中按教材（人教A版）的算法作答即可。' }
        ]
      },
      {
        id: 'variance-std', kind: '公式', title: '方差与标准差',
        tags: ['统计', '方差', '标准差', '离散程度'],
        sections: [
          { label: '公式', text: '设一组数据为 $x_1,x_2,\\cdots,x_n$，平均数为 $\\overline{x}$，则',
            list: [
              '方差：$s^{2}=\\dfrac{1}{n}\\sum_{i=1}^{n}(x_i-\\overline{x})^{2}=\\dfrac{1}{n}\\left[(x_1-\\overline{x})^{2}+(x_2-\\overline{x})^{2}+\\cdots+(x_n-\\overline{x})^{2}\\right]$；',
              '标准差：$s=\\sqrt{s^{2}}=\\sqrt{\\dfrac{1}{n}\\sum_{i=1}^{n}(x_i-\\overline{x})^{2}}$。'
            ],
            note: '方差与标准差都刻画数据的离散程度：数值越大，数据越分散、越不稳定；数值越小，数据越集中。标准差的单位与原数据一致，因此更常用来做比较。' },
          { label: '动画 · 数据的离散程度', text: '两组数据的平均数相同，但第二组的数据离平均数更远，方差更大。拖动滑块放大「偏离程度」，观察方差与标准差的变化。',
            anim: {
              bounds: [-0.4, 12.4, -1.8, 11.8], equal: false, aspect: 0.62, duration: 11, pad: 30,
              params: [{ key: 'k', label: '偏离倍数 =', value: 1, min: 0.5, max: 1.8, step: 0.1 }],
              steps: [
                { at: 0, text: '甲组数据：$4,\\ 5,\\ 5,\\ 6,\\ 5$（都靠近平均数 $5$）' },
                { at: 0.26, text: '乙组数据：$2,\\ 4,\\ 5,\\ 8,\\ 6$（偏离程度更大）' },
                { at: 0.50, text: '两组平均数都是 $5$，但乙组的数据更分散' },
                { at: 0.72, text: '方差 = 各数据与平均数差的平方的平均数：甲组 $s^{2}=0.4$，乙组 $s^{2}=4$' },
                { at: 0.90, text: '把偏离倍数 $k$ 调大，乙组的方差按 $k^{2}$ 迅速增大——方差对极端值非常敏感' }
              ],
              items: [
                { type: 'axes', color: 'line', axisY: 0, alpha: 0.5 },
                { type: 'polygon', pts: [[-0.2, 5], [12.2, 5]], color: 'dim', width: 1.6, dash: '7 5' },
                { type: 'text', p: [12.2, 5.3], text: '平均数 5', color: 'dim', size: 12.5, align: 'right' },
                { type: 'point', p: [1, 5], color: 'acc', r: 4.5 },
                { type: 'point', p: [2.6, 5], color: 'acc', r: 4.5 },
                { type: 'point', p: [4.2, 5], color: 'acc', r: 4.5 },
                { type: 'point', p: [5.8, 5], color: 'acc', r: 4.5 },
                { type: 'point', p: [7.4, 5], color: 'acc', r: 4.5 },
                { type: 'point', p: [1, '5-3*k'], color: 'warn', r: 4.5, from: 0.26, fade: 0.05 },
                { type: 'point', p: [2.6, '5-1*k'], color: 'warn', r: 4.5, from: 0.26, fade: 0.05 },
                { type: 'point', p: [4.2, 5], color: 'warn', r: 4.5, from: 0.26, fade: 0.05 },
                { type: 'point', p: [5.8, '5+1*k'], color: 'warn', r: 4.5, from: 0.26, fade: 0.05 },
                { type: 'point', p: [7.4, '5+3*k'], color: 'warn', r: 4.5, from: 0.26, fade: 0.05 },
                { type: 'polygon', pts: [[1, 5], [1, '5-3*k']], color: 'dim', width: 1.2, dash: '4 4', from: 0.30, fade: 0.05 },
                { type: 'polygon', pts: [[2.6, 5], [2.6, '5-1*k']], color: 'dim', width: 1.2, dash: '4 4', from: 0.30, fade: 0.05 },
                { type: 'polygon', pts: [[5.8, 5], [5.8, '5+1*k']], color: 'dim', width: 1.2, dash: '4 4', from: 0.30, fade: 0.05 },
                { type: 'polygon', pts: [[7.4, 5], [7.4, '5+3*k']], color: 'dim', width: 1.2, dash: '4 4', from: 0.30, fade: 0.05 },
                { type: 'text', p: [4.2, 8.4], text: '甲组：数据集中，方差小', color: 'acc', size: 14, from: 0.50, fade: 0.04 },
                { type: 'text', p: [4.2, 7.8], text: '乙组：数据分散，方差大', color: 'warn', size: 14, from: 0.50, fade: 0.04 },
                { type: 'text', p: [4.2, -0.3], dyn: '4*k*k', digits: 3, prefix: '乙组方差 s^2 = ', color: 'warn', size: 14, from: 0.72, fade: 0.04 },
                { type: 'text', p: [4.2, -0.75], dyn: '2*k', digits: 3, prefix: '乙组标准差 s = ', color: 'pink', size: 14, from: 0.72, fade: 0.04 },
                { type: 'text', p: [4.2, 9.0], text: '方差与标准差：刻画数据的离散程度', color: 'dim', size: 13.5, from: 0.90, fade: 0.04 }
              ],
              caption: '两组数据平均数相同时，方差（或标准差）越小，说明数据越稳定。这正是「比较两人成绩谁更稳定」这类问题的标准做法。'
            } },
          { label: '说明 · 为什么用「偏差的平方」', text: '衡量数据的离散程度，最自然的想法是看各数据与平均数的偏差 $x_i-\\overline{x}$，但直接对偏差求和会失效。',
            ordered: true, list: [
              '由平均数的定义，$\\sum_{i=1}^{n}(x_i-\\overline{x})=\\sum_{i=1}^{n}x_i-n\\overline{x}=n\\overline{x}-n\\overline{x}=0$：偏差有正有负，求和后恒为 $0$，无法反映离散程度。',
              '为避免正负抵消，也可以取绝对值，但绝对值不便于进一步运算；更好的做法是取平方 $(x_i-\\overline{x})^{2}$。',
              '平方后再取平均数，就得到方差 $s^{2}=\\dfrac{1}{n}\\sum_{i=1}^{n}(x_i-\\overline{x})^{2}$，它恒为非负数，且偏差越大、方差越大。',
              '方差的单位是原数据单位的平方，开方后得到标准差 $s$，单位与原数据一致，便于与数据本身作比较。'
            ] },
          { label: '常用变形公式', display: 's^{2}=\\dfrac{1}{n}\\sum_{i=1}^{n}x_i^{2}-\\overline{x}^{2}',
            text: '即「平方的平均数减去平均数的平方」。它常常能让计算更简便，因为不必逐个求 $x_i-\\overline{x}$。',
            ordered: true, list: [
              '$\\dfrac{1}{n}\\sum_{i=1}^{n}(x_i-\\overline{x})^{2}=\\dfrac{1}{n}\\sum_{i=1}^{n}\\left(x_i^{2}-2x_i\\overline{x}+\\overline{x}^{2}\\right)$。',
              '$=\\dfrac{1}{n}\\sum_{i=1}^{n}x_i^{2}-\\dfrac{2\\overline{x}}{n}\\sum_{i=1}^{n}x_i+\\dfrac{1}{n}\\cdot n\\overline{x}^{2}$。',
              '由 $\\dfrac{1}{n}\\sum_{i=1}^{n}x_i=\\overline{x}$ 得 $=\\dfrac{1}{n}\\sum_{i=1}^{n}x_i^{2}-2\\overline{x}^{2}+\\overline{x}^{2}=\\dfrac{1}{n}\\sum_{i=1}^{n}x_i^{2}-\\overline{x}^{2}$。'
            ] },
          { label: '例题', text: '甲、乙两名同学 $5$ 次测验成绩如下（单位：分）：甲 $80,90,90,90,100$；乙 $70,85,95,100,100$。比较两人的平均成绩与成绩的稳定性。',
            list: [
              '$\\overline{x}_{\\text{甲}}=\\dfrac{80+90+90+90+100}{5}=90$；$\\overline{x}_{\\text{乙}}=\\dfrac{70+85+95+100+100}{5}=90$。两人的平均水平相同。',
              '$s_{\\text{甲}}^{2}=\\dfrac{1}{5}\\left[(80-90)^{2}+0+0+0+(100-90)^{2}\\right]=\\dfrac{1}{5}(100+100)=40$。',
              '$s_{\\text{乙}}^{2}=\\dfrac{1}{5}\\left[(70-90)^{2}+(85-90)^{2}+(95-90)^{2}+0+0\\right]=\\dfrac{1}{5}(400+25+25)=90$。',
              '因为 $s_{\\text{甲}}^{2}<s_{\\text{乙}}^{2}$，所以甲的成绩更稳定。'
            ],
            note: '注意：比较稳定性时，若两组数据的平均数相差较大，直接比较方差并不合理，此时应改用「变异系数」（标准差与平均数的比）。' }
        ]
      },
      {
        id: 'stratified-sampling', kind: '方法', title: '分层随机抽样与样本平均数',
        tags: ['统计', '抽样', '分层随机抽样', '样本平均数', '加权平均'],
        sections: [
          { label: '方法', text: '一般地，在抽样时，将总体分成互不交叉的层，然后按照一定的比例，从各层独立地抽取一定数量的个体，将各层取出的个体合在一起作为样本，这种抽样的方法叫做分层随机抽样。',
            list: [
              '分层抽样适用于总体由差异明显的几部分构成的情况，这样能使样本的结构更接近总体的结构，样本更具代表性。',
              '每层抽取的个体数按比例分配：第 $i$ 层有 $N_i$ 个个体，总体容量为 $N$，样本容量为 $n$，则该层应抽取 $n_i=n\\cdot\\dfrac{N_i}{N}$ 个个体。',
              '各层的抽取数必须是整数，若按比例算出的不是整数，可先取整再作适当调整。'
            ],
            note: '简单随机抽样（抽签法、随机数法）适合总体容量较小、个体差异不大的情形；分层随机抽样适合总体由差异明显的几部分组成的情形。' },
          { label: '动画 · 按比例抽取', text: '总体分三层，容量分别为 $50$、$30$、$20$（共 $100$）。拖动滑块改变样本容量 $n$，各层抽取数始终按比例分配。',
            anim: {
              bounds: [-0.6, 10.6, -1.9, 7.2], equal: false, aspect: 0.62, duration: 10, pad: 30,
              params: [{ key: 'n', label: '样本容量 n =', value: 20, min: 5, max: 40, step: 1 }],
              steps: [
                { at: 0, text: '总体容量 $N=50+30+20=100$，按差异分为高、中、低三层' },
                { at: 0.26, text: '第 $1$ 层 $N_1=50$，占总体的一半，应抽 $n_1=n\\times\\dfrac{50}{100}$' },
                { at: 0.50, text: '第 $2$ 层 $N_2=30$，占 $30\\%$，应抽 $n_2=n\\times\\dfrac{30}{100}$' },
                { at: 0.72, text: '第 $3$ 层 $N_3=20$，占 $20\\%$，应抽 $n_3=n\\times\\dfrac{20}{100}$' },
                { at: 0.90, text: '各层抽取数之和恰好等于样本容量 $n$，样本结构与总体结构一致' }
              ],
              items: [
                { type: 'polygon', pts: [[0, 5.4], [10, 5.4], [10, 6.8], [0, 6.8]], close: true,
                  fill: 'acc', fillAlpha: 0.12, color: 'acc', width: 1.8 },
                { type: 'polygon', pts: [[0, 3.4], [6, 3.4], [6, 4.8], [0, 4.8]], close: true,
                  fill: 'acc2', fillAlpha: 0.12, color: 'acc2', width: 1.8 },
                { type: 'polygon', pts: [[0, 1.4], [4, 1.4], [4, 2.8], [0, 2.8]], close: true,
                  fill: 'warn', fillAlpha: 0.12, color: 'warn', width: 1.8 },
                { type: 'text', p: [5, 6.1], text: '第 1 层：$N_1=50$（占 50%）', color: 'acc', size: 14 },
                { type: 'text', p: [3, 4.1], text: '第 2 层：$N_2=30$（占 30%）', color: 'acc2', size: 14 },
                { type: 'text', p: [2, 2.1], text: '第 3 层：$N_3=20$（占 20%）', color: 'warn', size: 14 },
                { type: 'polygon', pts: [[0, 0.9], ['n/4', 0.9], ['n/4', 1.5], [0, 1.5]], close: true,
                  fill: 'acc', fillAlpha: 0.5, color: 'acc', width: 1.6, from: 0.26, fade: 0.05 },
                { type: 'polygon', pts: [[0, -0.2], ['3*n/20', -0.2], ['3*n/20', 0.4], [0, 0.4]], close: true,
                  fill: 'acc2', fillAlpha: 0.5, color: 'acc2', width: 1.6, from: 0.50, fade: 0.05 },
                { type: 'polygon', pts: [[0, -1.3], ['n/5', -1.3], ['n/5', -0.7], [0, -0.7]], close: true,
                  fill: 'warn', fillAlpha: 0.5, color: 'warn', width: 1.6, from: 0.72, fade: 0.05 },
                { type: 'text', p: [6.4, 1.2], dyn: 'n/4', digits: 2, prefix: '第 1 层抽 n1 = ', color: 'acc', size: 13.5, align: 'left', from: 0.26, fade: 0.05 },
                { type: 'text', p: [6.4, 0.1], dyn: '3*n/20', digits: 2, prefix: '第 2 层抽 n2 = ', color: 'acc2', size: 13.5, align: 'left', from: 0.50, fade: 0.05 },
                { type: 'text', p: [6.4, -1.0], dyn: 'n/5', digits: 2, prefix: '第 3 层抽 n3 = ', color: 'warn', size: 13.5, align: 'left', from: 0.72, fade: 0.05 },
                { type: 'text', p: [0, 6.95], text: '按比例分配：$n_i=n\\cdot\\dfrac{N_i}{N}$', color: 'dim', size: 14, align: 'left', from: 0.90, fade: 0.04 }
              ],
              caption: '分层随机抽样的关键是「按比例」：层越大，抽得越多，这样样本才能代表总体。'
            } },
          { label: '样本平均数的计算', text: '在分层随机抽样中，如果第 $i$ 层的样本平均数为 $\\overline{x}_i$，样本量为 $n_i$，则样本平均数',
            display: '\\overline{x}=\\dfrac{n_1\\overline{x}_1+n_2\\overline{x}_2+\\cdots+n_k\\overline{x}_k}{n_1+n_2+\\cdots+n_k}=\\sum_{i=1}^{k}\\dfrac{n_i}{n}\\overline{x}_i',
            note: '这说明：总样本的平均数等于各层样本平均数的加权平均，权重就是各层的样本量在总样本量中所占的比例。' },
          { label: '证明 · 样本平均数是各层平均数的加权平均', text: '把总样本的每一个数据按层归类，逐层求和。',
            ordered: true, list: [
              '设第 $i$ 层的样本数据为 $x_{i1},x_{i2},\\cdots,x_{in_i}$，其平均数为 $\\overline{x}_i$，则 $x_{i1}+x_{i2}+\\cdots+x_{in_i}=n_i\\overline{x}_i$。',
              '总样本共 $n=n_1+n_2+\\cdots+n_k$ 个数据，把它们全部相加得 $n_1\\overline{x}_1+n_2\\overline{x}_2+\\cdots+n_k\\overline{x}_k$。',
              '由平均数的定义，$\\overline{x}=\\dfrac{n_1\\overline{x}_1+n_2\\overline{x}_2+\\cdots+n_k\\overline{x}_k}{n_1+n_2+\\cdots+n_k}=\\dfrac{n_1}{n}\\overline{x}_1+\\dfrac{n_2}{n}\\overline{x}_2+\\cdots+\\dfrac{n_k}{n}\\overline{x}_k$。',
              '其中 $\\dfrac{n_i}{n}$ 就是第 $i$ 层的样本量在总样本量中所占的比例，即权重，所以总样本平均数是各层平均数的加权平均。',
              '特别地，当按比例分配（$\\dfrac{n_i}{n}=\\dfrac{N_i}{N}$）时，权重恰好等于各层在总体中的占比，因此用样本平均数估计总体平均数更可靠。'
            ],
            qa: '注意：只有当各层抽取数按比例分配时，样本平均数的权重才等于总体中各层的占比。若分层时比例不同，必须按实际的 $\\dfrac{n_i}{n}$ 加权，不能直接用各层占比。' },
          { label: '例题', text: '某校高一年级有男生 $300$ 人、女生 $200$ 人。为了解全年级学生的身高情况，按性别分层随机抽样，抽取一个容量为 $50$ 的样本。已知样本中男生的平均身高为 $173$ cm，女生的平均身高为 $161$ cm，估计全年级学生的平均身高。',
            list: [
              '总体容量 $N=300+200=500$，样本容量 $n=50$。',
              '男生应抽 $50\\times\\dfrac{300}{500}=30$ 人，女生应抽 $50\\times\\dfrac{200}{500}=20$ 人。',
              '样本平均数 $\\overline{x}=\\dfrac{30\\times 173+20\\times 161}{50}=\\dfrac{5190+3220}{50}=\\dfrac{8410}{50}=168.2$（cm）。',
              '所以估计全年级学生的平均身高约为 $168.2$ cm。'
            ],
            note: '用样本估计总体时，样本的代表性至关重要：分层随机抽样得到的样本，其结构更接近总体，估计往往更准确。' }
        ]
      }
      ]
    },


    /* ==================================================================== */
    {
      id: 'c2-10', no: '第十章', title: '概率',
      blocks: [
      {
        id: 'classical-probability', kind: '公式', title: '古典概型的概率公式 $P(A)=\\dfrac{k}{n}$',
        tags: ['概率', '古典概型', '等可能', '样本空间'],
        sections: [
          { label: '定义', text: '具有以下两个特征的随机试验的数学模型称为古典概型：',
            list: [
              '有限性：样本空间的样本点只有有限个；',
              '等可能性：每个样本点发生的可能性相等。'
            ],
            note: '在古典概型中，如果样本空间 $\\Omega$ 包含 $n$ 个样本点，事件 $A$ 包含 $k$ 个样本点，那么 $P(A)=\\dfrac{k}{n}$。' },
          { label: '公式', display: 'P(A)=\\dfrac{\\text{事件}A\\text{包含的样本点数}}{\\text{样本空间}\\Omega\\text{包含的样本点总数}}=\\dfrac{k}{n}',
            list: [
              '必然事件的概率 $P(\\Omega)=1$，不可能事件的概率 $P(\\varnothing)=0$，因此 $0\\le P(A)\\le 1$。',
              '求古典概型概率的步骤：① 确定样本空间，写出所有样本点；② 数出样本点总数 $n$；③ 数出事件 $A$ 包含的样本点数 $k$；④ 代入公式。'
            ] },
          { label: '动画 · 掷两枚骰子的样本空间', text: '掷两枚质地均匀的骰子，用有序数对 $(x,y)$ 表示结果。拖动滑块改变「点数和」的目标值，观察满足条件的样本点个数的变化。',
            anim: {
              bounds: [-1.2, 7.2, -1.2, 7.6], equal: true, aspect: 0.68, duration: 11, pad: 26,
              params: [{ key: 's', label: '点数和 =', value: 7, min: 2, max: 12, step: 1 }],
              steps: [
                { at: 0, text: '掷两枚骰子共有 $6\\times 6=36$ 个等可能的样本点，用有序数对 $(x,y)$ 表示' },
                { at: 0.26, text: '样本点 $(x,y)$ 对应平面上的一个格点，$36$ 个格点组成 $6\\times 6$ 的方阵' },
                { at: 0.52, text: '把「点数和等于 $s$」的格点用橙色标出：它们都在直线 $x+y=s$ 上' },
                { at: 0.76, text: '点数和为 $7$ 时格点最多（$6$ 个），概率 $P=\\dfrac{6}{36}=\\dfrac{1}{6}$；点数和为 $2$ 或 $12$ 时只有 $1$ 个，概率为 $\\dfrac{1}{36}$' },
                { at: 0.92, text: '由对称性，点数和为 $s$ 与为 $14-s$ 的概率相同' }
              ],
              items: [
                { type: 'polygon', pts: [[0.4, 0.4], [6.6, 0.4], [6.6, 6.6], [0.4, 6.6]], close: true,
                  color: 'dim', width: 1.4 },
                { type: 'grid', step: 1, color: 'line', alpha: 0.35 },
                { type: 'polygon', pts: [[0.4, 's-0.4'], ['min(s-0.4,6.6)', 'max(s-min(s-0.4,6.6),0.4)']],
                                  color: 'pink', width: 1.4, dash: '6 5', from: 0.52, fade: 0.05 },
                                { type: 'polygon', pts: [['max(s-6.6,0.4)', 'min(6.6,s-0.4)'], [6.6, 'max(s-6.6,0.4)']],
                                  color: 'pink', width: 1.4, dash: '6 5', from: 0.52, fade: 0.05 },
                { type: 'point', p: [1, 's-1'], color: 'warn', r: 6.5, alpha: 'min(step(s-1), step(7-s+1))', from: 0.52, fade: 0.04 },
                { type: 'point', p: [2, 's-2'], color: 'warn', r: 5.5, alpha: 'min(step(s-2), step(7-s+2))', from: 0.52, fade: 0.04 },
                { type: 'point', p: [3, 's-3'], color: 'warn', r: 5.5, alpha: 'min(step(s-3), step(7-s+3))', from: 0.52, fade: 0.04 },
                { type: 'point', p: [4, 's-4'], color: 'warn', r: 5.5, alpha: 'min(step(s-4), step(7-s+4))', from: 0.52, fade: 0.04 },
                { type: 'point', p: [5, 's-5'], color: 'warn', r: 5.5, alpha: 'min(step(s-5), step(7-s+5))', from: 0.52, fade: 0.04 },
                { type: 'point', p: [6, 's-6'], color: 'warn', r: 6.5, alpha: 'min(step(s-6), step(7-s+6))', from: 0.52, fade: 0.04 },
                { type: 'text', p: [0.1, 0.1], text: '$x$', color: 'dim', size: 15, dx: -12, dy: 14 },
                { type: 'text', p: [0.1, 6.8], text: '$y$', color: 'dim', size: 15, dx: -12, dy: -8 },
                { type: 'text', p: [3.5, 7.3], text: '样本空间共 $36$ 个等可能的样本点', color: 'dim', size: 14, from: 0.26, fade: 0.05 },
                { type: 'text', p: [3.5, -0.55], text: '橙色格点：点数和等于 $s$ 的样本点', color: 'warn', size: 14, from: 0.52, fade: 0.05 },
                { type: 'text', p: [3.5, -1.0], dyn: 'min(s-1,13-s,6)', digits: 0, prefix: '满足条件的样本点数 k = ', color: 'pink', size: 14, from: 0.76, fade: 0.04 },
                { type: 'text', p: [3.5, 6.9], text: '对称性：点数和为 $s$ 与为 $14-s$ 的概率相同', color: 'dim', size: 13.5, from: 0.92, fade: 0.04 },
                { type: 'polygon', pts: [[0.4, 6.6], [6.6, 0.4]], close: false, color: 'warn', width: 1.6, dash: '7 5', from: 0.92, fade: 0.04 },
                { type: 'point', p: [1, '14-s-1'], color: 'acc', r: 6.5, alpha: 'min(step(1+s-7), step(14-s-1), step(abs(14-2*s)))', from: 0.92, fade: 0.04 },
                { type: 'point', p: [2, '14-s-2'], color: 'acc', r: 6.5, alpha: 'min(step(2+s-7), step(14-s-2), step(abs(14-2*s)))', from: 0.92, fade: 0.04 },
                { type: 'point', p: [3, '14-s-3'], color: 'acc', r: 6.5, alpha: 'min(step(3+s-7), step(14-s-3), step(abs(14-2*s)))', from: 0.92, fade: 0.04 },
                { type: 'point', p: [4, '14-s-4'], color: 'acc', r: 6.5, alpha: 'min(step(4+s-7), step(14-s-4), step(abs(14-2*s)))', from: 0.92, fade: 0.04 },
                { type: 'point', p: [5, '14-s-5'], color: 'acc', r: 6.5, alpha: 'min(step(5+s-7), step(14-s-5), step(abs(14-2*s)))', from: 0.92, fade: 0.04 },
                { type: 'point', p: [6, '14-s-6'], color: 'acc', r: 6.5, alpha: 'min(step(6+s-7), step(14-s-6), step(abs(14-2*s)))', from: 0.92, fade: 0.04 },
                { type: 'text', p: [3.5, 5.3], text: '蓝点：点数和为 $14-s$ 的样本点（$s=7$ 时与橙点重合）', color: 'acc', size: 13.5, from: 0.92, fade: 0.04 }
              ],
              caption: '古典概型的核心是「数样本点」：只要样本点有限且等可能，概率就等于两个计数的比。'
            } },
          { label: '说明 · 公式的合理性', text: '在古典概型中，样本空间 $\\Omega$ 有 $n$ 个样本点，且每个样本点发生的可能性相等。',
            ordered: true, list: [
              '因为 $n$ 个样本点等可能且两两互斥，设每个样本点发生的概率都是 $p$。',
              '由 $\\Omega=\\{\\omega_1\\}\\cup\\{\\omega_2\\}\\cup\\cdots\\cup\\{\\omega_n\\}$ 及互斥事件的概率加法公式得 $1=P(\\Omega)=np$，所以 $p=\\dfrac{1}{n}$。',
              '事件 $A$ 含有 $k$ 个样本点，即 $A=\\{\\omega_{i_1}\\}\\cup\\cdots\\cup\\{\\omega_{i_k}\\}$，这些单点事件仍两两互斥。',
              '再次用加法公式得 $P(A)=\\dfrac{1}{n}+\\dfrac{1}{n}+\\cdots+\\dfrac{1}{n}=\\dfrac{k}{n}$（共 $k$ 项）。',
              '所以古典概型的概率只与「样本点个数」有关，求概率就归结为「数样本点」。'
            ],
            qa: '使用公式前必须先验证「有限性」与「等可能性」。例如掷一枚质地不均匀的骰子就不是古典概型，因为各点数出现的可能性不相等。' },
          { label: '例题', text: '一个袋中装有 $4$ 个红球和 $2$ 个白球，这 $6$ 个球除颜色外完全相同。从中随机摸出 $2$ 个球，求摸出的 $2$ 个球都是红球的概率。',
            list: [
              '给 $6$ 个球编号，样本空间包含的样本点总数 $n=C_{6}^{2}=\\dfrac{6\\times 5}{2}=15$。',
              '事件 $A$「摸出的 $2$ 个球都是红球」包含的样本点数 $k=C_{4}^{2}=\\dfrac{4\\times 3}{2}=6$。',
              '所以 $P(A)=\\dfrac{k}{n}=\\dfrac{6}{15}=\\dfrac{2}{5}$。'
            ],
            note: '如果不用组合数，也可以把 $6$ 个球看成互不相同、按顺序摸出两个球，此时 $n=6\\times 5=30$，$k=4\\times 3=12$，同样得到 $P(A)=\\dfrac{12}{30}=\\dfrac{2}{5}$。关键在于样本空间与事件所用的「数法」必须一致。' }
        ]
      },
      {
        id: 'mutually-exclusive', kind: '性质', title: '互斥事件与对立事件',
        tags: ['概率', '互斥', '对立', '概率加法公式'],
        sections: [
          { label: '定义', list: [
              '互斥事件：事件 $A$ 与事件 $B$ 不可能同时发生，即 $A\\cap B=\\varnothing$。',
              '对立事件：事件 $A$ 与事件 $B$ 必有一个发生，且不可能同时发生，即 $A\\cap B=\\varnothing$ 且 $A\\cup B=\\Omega$。事件 $A$ 的对立事件记作 $\\overline{A}$。'
            ],
            note: '对立事件一定是互斥事件，但互斥事件不一定是对立事件。例如掷骰子时「点数为 $1$」与「点数为 $2$」互斥但不对立，因为还可能掷出 $3,4,5,6$。' },
          { label: '性质', display: 'P(A\\cup B)=P(A)+P(B)\\quad(A,\\ B\\text{ 互斥})',
            list: [
              '当 $A$ 与 $B$ 互斥时，$P(A\\cup B)=P(A)+P(B)$；',
              '一般地，若 $A_1,A_2,\\cdots,A_n$ 两两互斥，则 $P(A_1\\cup A_2\\cup\\cdots\\cup A_n)=P(A_1)+P(A_2)+\\cdots+P(A_n)$；',
              '对立事件的概率之和为 $1$：$P(A)+P(\\overline{A})=1$，即 $P(\\overline{A})=1-P(A)$；',
              '对任意两个事件，有 $P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$。'
            ] },
          { label: '动画 · 掷骰子的互斥与对立', text: '掷一枚质地均匀的骰子，用韦恩图表示样本空间 $\\Omega=\\{1,2,3,4,5,6\\}$。拖动滑块选择事件，观察互斥与对立的区别。',
            anim: {
              bounds: [-1.0, 7.0, -1.0, 5.4], equal: true, aspect: 0.7, duration: 10, pad: 26,
              params: [{ key: 'm', label: '事件 A 的点数 =', value: 2, min: 1, max: 6, step: 1 }],
              steps: [
                { at: 0, text: '样本空间 $\\Omega=\\{1,2,3,4,5,6\\}$，每个样本点发生的概率都是 $\\dfrac{1}{6}$' },
                { at: 0.26, text: '事件 $A$：掷出的点数是 $m$，则 $P(A)=\\dfrac{1}{6}$' },
                { at: 0.52, text: '事件 $B$：掷出的点数与 $m$ 的和为 $7$（即点数为 $7-m$），$A$ 与 $B$ 不可能同时发生，互斥' },
                { at: 0.76, text: '因为 $A\\cup B\\ne\\Omega$（还可能是其它点数），所以 $A$ 与 $B$ 互斥但不对立，$P(A\\cup B)=P(A)+P(B)=\\dfrac{1}{3}$' },
                { at: 0.92, text: '事件 $C$：掷出的点数不是 $m$，则 $C$ 是 $A$ 的对立事件，$P(C)=1-P(A)=\\dfrac{5}{6}$' }
              ],
              items: [
                { type: 'polygon', pts: [[-0.5, -0.5], [6.5, -0.5], [6.5, 3.4], [-0.5, 3.4]], close: true,
                  fill: 'acc', fillAlpha: 0.05, color: 'dim', width: 1.5 },
                { type: 'point', p: [0, 0.5], color: 'txt', r: 4.5, label: '1', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'point', p: [1, 0.5], color: 'txt', r: 4.5, label: '2', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'point', p: [2, 0.5], color: 'txt', r: 4.5, label: '3', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'point', p: [3, 0.5], color: 'txt', r: 4.5, label: '4', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'point', p: [4, 0.5], color: 'txt', r: 4.5, label: '5', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'point', p: [5, 0.5], color: 'txt', r: 4.5, label: '6', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'circle', c: ['m-1', 0.5], r: 0.34, color: 'acc', width: 2.2, from: 0.26, fade: 0.05 },
                { type: 'text', p: ['m-1', 1.25], text: '$A$', color: 'acc', size: 15, from: 0.26, fade: 0.05 },
                { type: 'circle', c: ['6-m', 0.5], r: 0.34, color: 'warn', width: 2.2, from: 0.52, fade: 0.05 },
                { type: 'text', p: ['6-m', 1.25], text: '$B$', color: 'warn', size: 15, from: 0.52, fade: 0.05 },
                { type: 'polygon', pts: [[-0.5, 2.5], [6.5, 2.5]], color: 'dim', width: 1.3, dash: '6 5', from: 0.76, fade: 0.05 },
                { type: 'text', p: [3, 2.9], text: '$A$ 与 $B$ 互斥：$P(A\\cup B)=P(A)+P(B)$', color: 'pink', size: 14, from: 0.76, fade: 0.05 },
                { type: 'text', p: [3, -0.85], text: '除 $m$ 以外的 $5$ 个样本点构成 $A$ 的对立事件 $\\overline{A}$', color: 'dim', size: 13.5, from: 0.92, fade: 0.04 },
                { type: 'text', p: [3, 4.55], dyn: '1/6', digits: 4, prefix: 'P(A) = ', color: 'acc', size: 14, from: 0.26, fade: 0.05 },
                { type: 'text', p: [3, 4.05], dyn: '1-1/6', digits: 4, prefix: 'P(对立事件) = ', color: 'acc2', size: 14, from: 0.92, fade: 0.04 }
              ],
              caption: '求「至少」「至多」类事件的概率时，常先求其对立事件的概率，再用 $P(\\overline{A})=1-P(A)$——这叫「正难则反」。'
            } },
          { label: '证明 · 加法公式与对立事件公式', text: '在古典概型中用样本点计数来证明。',
            ordered: true, list: [
              '设样本空间 $\\Omega$ 共有 $n$ 个样本点，事件 $A$ 含 $k$ 个样本点，事件 $B$ 含 $m$ 个样本点。',
              '因为 $A$ 与 $B$ 互斥，所以它们没有公共的样本点，$A\\cup B$ 中共有 $k+m$ 个样本点。',
              '由古典概型的概率公式，$P(A\\cup B)=\\dfrac{k+m}{n}=\\dfrac{k}{n}+\\dfrac{m}{n}=P(A)+P(B)$，加法公式得证。',
              '若 $B$ 是 $A$ 的对立事件，则 $A\\cup B=\\Omega$ 且 $A\\cap B=\\varnothing$，由加法公式得 $P(A)+P(B)=P(\\Omega)=1$。',
              '所以 $P(\\overline{A})=1-P(A)$，对立事件的概率公式得证。'
            ],
            qa: '由一般公式 $P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$ 也能看出：当 $A$、$B$ 互斥时 $P(A\\cap B)=0$，一般公式就退化为加法公式。' },
          { label: '例题', text: '从装有 $3$ 个红球、$2$ 个白球的袋中任取 $2$ 个球，求「至少有 $1$ 个白球」的概率。',
            list: [
              '样本点总数 $n=C_{5}^{2}=10$。',
              '记 $A$ 为「至少有 $1$ 个白球」，则 $\\overline{A}$ 为「$2$ 个球都是红球」。',
              '$\\overline{A}$ 包含的样本点数 $k=C_{3}^{2}=3$，所以 $P(\\overline{A})=\\dfrac{3}{10}$。',
              '由对立事件的性质，$P(A)=1-P(\\overline{A})=1-\\dfrac{3}{10}=\\dfrac{7}{10}$。'
            ],
            note: '如果直接数「至少有 $1$ 个白球」要分成「$1$ 白 $1$ 红」与「$2$ 白」两种情况，用对立事件只需数一种，明显更简单。' }
        ]
      },
      {
        id: 'independent-events', kind: '性质', title: '相互独立事件与乘法公式',
        tags: ['概率', '相互独立', '乘法公式', '条件概率'],
        sections: [
          { label: '定义', text: '对任意两个事件 $A$ 与 $B$，如果',
            display: 'P(AB)=P(A)P(B)',
            list: [
              '则称事件 $A$ 与事件 $B$ 相互独立，简称 $A$ 与 $B$ 独立。这里 $AB$ 表示事件 $A$ 与 $B$ 同时发生，即 $A\\cap B$。',
              '直观理解：$A$ 是否发生不影响 $B$ 发生的概率，反之亦然。',
              '若 $A$ 与 $B$ 相互独立，则 $A$ 与 $\\overline{B}$、$\\overline{A}$ 与 $B$、$\\overline{A}$ 与 $\\overline{B}$ 也都相互独立。'
            ] },
          { label: '动画 · 独立事件的概率乘法', text: '甲、乙两人独立射击，命中率分别为 $p_1$、$p_2$。拖动滑块改变命中率，观察「两人都命中」「恰有一人命中」「至少一人命中」的概率变化。',
            anim: {
              bounds: [-1.0, 11.0, -2.3, 7.6], equal: false, aspect: 0.62, duration: 11, pad: 30,
              params: [
                { key: 'p1', label: '甲命中率 =', value: 0.8, min: 0.1, max: 0.9, step: 0.05 },
                { key: 'p2', label: '乙命中率 =', value: 0.6, min: 0.1, max: 0.9, step: 0.05 }
              ],
              steps: [
                { at: 0, text: '甲命中记作事件 $A$，乙命中记作事件 $B$，两人射击互不影响，$A$ 与 $B$ 相互独立' },
                { at: 0.24, text: '两人都命中：$P(AB)=P(A)P(B)=p_1p_2$' },
                { at: 0.46, text: '恰有一人命中：$A\\overline{B}$ 与 $\\overline{A}B$ 互斥，概率为 $p_1(1-p_2)+(1-p_1)p_2$' },
                { at: 0.68, text: '至少一人命中：先求对立事件「两人都没命中」，概率为 $(1-p_1)(1-p_2)$' },
                { at: 0.88, text: '所以「至少一人命中」的概率为 $1-(1-p_1)(1-p_2)$' }
              ],
              items: [
                { type: 'polygon', pts: [[-0.6, 0], [10.6, 0]], color: 'dim', width: 1.4 },
                { type: 'polygon', pts: [[0, 0], [10, 0], [10, 5.4], [0, 5.4]], close: true, color: 'dim', width: 1.3, alpha: 0.7 },
                { type: 'polygon', pts: [[0, 0], ['10*p1', 0], ['10*p1', '5.4*p2'], [0, '5.4*p2']], close: true,
                  fill: 'acc', fillAlpha: 0.22, color: 'acc', width: 2, draw: [0.04, 0.24] },
                { type: 'polygon', pts: [['10*p1', 0], [10, 0], [10, '5.4*p2'], ['10*p1', '5.4*p2']], close: true,
                  fill: 'acc2', fillAlpha: 0.16, color: 'acc2', width: 1.8, draw: [0.30, 0.46] },
                { type: 'polygon', pts: [[0, '5.4*p2'], ['10*p1', '5.4*p2'], ['10*p1', 5.4], [0, 5.4]], close: true,
                  fill: 'warn', fillAlpha: 0.16, color: 'warn', width: 1.8, draw: [0.52, 0.68] },
                { type: 'text', p: ['5*p1', '2.7*p2'], text: '$AB$', color: 'acc', size: 16, from: 0.24, fade: 0.05 },
                { type: 'text', p: ['(10+10*p1)/2', '2.7*p2'], text: '$A\\overline{B}$', color: 'acc2', size: 14, from: 0.46, fade: 0.05 },
                { type: 'text', p: ['5*p1', '(5.4+5.4*p2)/2'], text: '$\\overline{A}B$', color: 'warn', size: 14, from: 0.68, fade: 0.05 },
                { type: 'text', p: [5, -0.6], dyn: 'p1*p2', digits: 4, prefix: '两人都命中 P = ', color: 'acc', size: 14, from: 0.24, fade: 0.05 },
                { type: 'text', p: [5, -1.1], dyn: 'p1*(1-p2)+(1-p1)*p2', digits: 4, prefix: '恰有一人命中 P = ', color: 'pink', size: 14, from: 0.46, fade: 0.05 },
                { type: 'text', p: [5, -1.6], dyn: '1-(1-p1)*(1-p2)', digits: 4, prefix: '至少一人命中 P = ', color: 'acc2', size: 14, from: 0.88, fade: 0.04 },
                { type: 'text', p: [5, 6.1], text: '矩形被分成四块：$AB$、$A\\overline{B}$、$\\overline{A}B$、$\\overline{A}\\overline{B}$', color: 'dim', size: 13.5, from: 0.46, fade: 0.05 },
                { type: 'text', p: [5, 5.6], text: '面积之比就是概率之比', color: 'dim', size: 13.5, from: 0.88, fade: 0.04 }
              ],
              caption: '相互独立事件的「同时发生」用乘法，「至少有一个发生」常用对立事件转化为「都不发生」。'
            } },
          { label: '证明 · 独立的等价刻画', text: '设 $P(B)>0$，则 $A$ 与 $B$ 相互独立当且仅当 $P(A\\mid B)=P(A)$。',
            ordered: true, list: [
              '由条件概率的定义 $P(A\\mid B)=\\dfrac{P(AB)}{P(B)}$。',
              '若 $A$ 与 $B$ 相互独立，则 $P(AB)=P(A)P(B)$，代入得 $P(A\\mid B)=\\dfrac{P(A)P(B)}{P(B)}=P(A)$。',
              '反之，若 $P(A\\mid B)=P(A)$，则 $\\dfrac{P(AB)}{P(B)}=P(A)$，两边同乘 $P(B)>0$ 得 $P(AB)=P(A)P(B)$，即 $A$ 与 $B$ 相互独立。',
              '这说明「独立」就是「$B$ 发生与否不影响 $A$ 发生的概率」，与定义是一致的。'
            ],
            qa: '注意区分：互斥说的是「不能同时发生」（$P(AB)=0$），独立说的是「互不影响」（$P(AB)=P(A)P(B)$）。若 $P(A)>0$、$P(B)>0$ 且 $A$、$B$ 互斥，则它们一定不独立。' },
          { label: '例题', text: '甲、乙两人独立解同一道题，甲解出的概率为 $0.8$，乙解出的概率为 $0.6$。求：(1) 两人都解出的概率；(2) 至少有一人解出的概率。',
            list: [
              '记 $A$ 为「甲解出」，$B$ 为「乙解出」，$A$ 与 $B$ 相互独立。',
              '两人都解出：$P(AB)=P(A)P(B)=0.8\\times 0.6=0.48$。',
              '至少有一人解出的对立事件是「两人都没解出」，其概率为 $P(\\overline{A})P(\\overline{B})=(1-0.8)\\times(1-0.6)=0.2\\times 0.4=0.08$。',
              '所以至少有一人解出的概率为 $1-0.08=0.92$。'
            ] }
        ]
      },
      {
        id: 'conditional-probability', kind: '公式', title: '条件概率 $P(B\\mid A)=\\dfrac{P(AB)}{P(A)}$',
        tags: ['概率', '条件概率', '样本空间', '乘法公式'],
        sections: [
          { label: '定义', text: '设 $A$、$B$ 为两个事件，且 $P(A)>0$，称',
            display: 'P(B\\mid A)=\\dfrac{P(AB)}{P(A)}',
            list: [
              '为在事件 $A$ 发生的条件下，事件 $B$ 发生的条件概率。',
              '直观理解：已知 $A$ 发生，样本空间就缩小为 $A$；此时 $B$ 发生的概率，就是「$AB$ 在 $A$ 中所占的比例」。',
              '条件概率也是概率，同样满足 $0\\le P(B\\mid A)\\le 1$，且 $P(\\Omega\\mid A)=1$。'
            ],
            note: '若用样本点计数（古典概型），则 $P(B\\mid A)=\\dfrac{n(AB)}{n(A)}$，即「$AB$ 的样本点数」除以「$A$ 的样本点数」。' },
          { label: '动画 · 样本空间的缩小', text: '掷一枚质地均匀的骰子。已知掷出的点数是偶数（事件 $A$），求点数为 $2$ 的倍数且大于 $2$（事件 $B$）的概率。',
            anim: {
              bounds: [-1.0, 7.0, -1.4, 6.0], equal: true, aspect: 0.7, duration: 10, pad: 26,
              steps: [
                { at: 0, text: '样本空间 $\\Omega=\\{1,2,3,4,5,6\\}$，共 $6$ 个等可能的样本点' },
                { at: 0.24, text: '事件 $A$：点数为偶数，$A=\\{2,4,6\\}$，$P(A)=\\dfrac{3}{6}=\\dfrac{1}{2}$' },
                { at: 0.48, text: '已知 $A$ 发生，样本空间由 $\\Omega$ 缩小为 $A$，只保留 $3$ 个样本点' },
                { at: 0.70, text: '事件 $B$：点数大于 $2$，则 $AB=\\{4,6\\}$，在缩小后的样本空间中有 $2$ 个样本点' },
                { at: 0.90, text: '所以 $P(B\\mid A)=\\dfrac{n(AB)}{n(A)}=\\dfrac{2}{3}$，而 $\\dfrac{P(AB)}{P(A)}=\\dfrac{2/6}{3/6}=\\dfrac{2}{3}$，两者一致' }
              ],
              items: [
                { type: 'polygon', pts: [[-0.6, -0.6], [6.6, -0.6], [6.6, 3.6], [-0.6, 3.6]], close: true,
                  fill: 'acc', fillAlpha: 0.05, color: 'dim', width: 1.5 },
                { type: 'point', p: [0, 0.6], color: 'txt', r: 4.5, label: '1', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'point', p: [1, 0.6], color: 'txt', r: 4.5, label: '2', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'point', p: [2, 0.6], color: 'txt', r: 4.5, label: '3', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'point', p: [3, 0.6], color: 'txt', r: 4.5, label: '4', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'point', p: [4, 0.6], color: 'txt', r: 4.5, label: '5', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'point', p: [5, 0.6], color: 'txt', r: 4.5, label: '6', labelOffset: [0, -14], labelAlign: 'center' },
                { type: 'circle', c: [1, 0.6], r: 0.4, color: 'acc', width: 2.4, from: 0.24, fade: 0.05 },
                { type: 'circle', c: [3, 0.6], r: 0.4, color: 'acc', width: 2.4, from: 0.24, fade: 0.05 },
                { type: 'circle', c: [5, 0.6], r: 0.4, color: 'acc', width: 2.4, from: 0.24, fade: 0.05 },
                { type: 'text', p: [3, 1.6], text: '$A=\\{2,4,6\\}$（已知发生）', color: 'acc', size: 14, from: 0.24, fade: 0.05 },
                { type: 'circle', c: [3, 0.6], r: 0.62, color: 'pink', width: 2.6, from: 0.48, fade: 0.05 },
                { type: 'circle', c: [5, 0.6], r: 0.62, color: 'pink', width: 2.6, from: 0.48, fade: 0.05 },
                { type: 'text', p: [4, 2.3], text: '$AB=\\{4,6\\}$（点数为 $4$ 或 $6$）', color: 'pink', size: 14, from: 0.70, fade: 0.05 },
                { type: 'text', p: [3, -1.0], text: '缩小后的样本空间只剩 $A$ 中的 $3$ 个样本点', color: 'dim', size: 13.5, from: 0.48, fade: 0.05 },
                { type: 'text', p: [3, 5.4], dyn: '2/3', digits: 4, prefix: 'P(B|A) = ', color: 'pink', size: 15, from: 0.90, fade: 0.04 },
                { type: 'text', p: [3, 4.85], text: '$P(B\\mid A)=\\dfrac{n(AB)}{n(A)}=\\dfrac{2}{3}$', color: 'acc', size: 15, from: 0.90, fade: 0.04 },
                { type: 'text', p: [3, 3.9], text: '条件概率 = 在缩小后的样本空间里重新算概率', color: 'dim', size: 13.5, from: 0.90, fade: 0.04 }
              ],
              caption: '理解条件概率的关键：$P(B\\mid A)$ 不是「$B$ 的概率」，而是「在 $A$ 已经发生的世界里，$B$ 所占的比例」。'
            } },
          { label: '乘法公式与性质', ordered: false, list: [
              '乘法公式：$P(AB)=P(A)P(B\\mid A)=P(B)P(A\\mid B)$（$P(A)>0$，$P(B)>0$）。',
              '若 $A$ 与 $B$ 相互独立，则 $P(B\\mid A)=P(B)$，乘法公式化为 $P(AB)=P(A)P(B)$。',
              '互斥事件的条件概率：若 $B$、$C$ 互斥，则 $P(B\\cup C\\mid A)=P(B\\mid A)+P(C\\mid A)$。',
              '注意 $P(B\\mid A)$ 与 $P(A\\mid B)$ 一般不相等，计算时要看清「已知」的是哪个事件。'
            ] },
          { label: '例题', text: '某工厂甲、乙两条生产线生产同一种产品，甲线产量占 $60\\%$，次品率为 $1\\%$；乙线产量占 $40\\%$，次品率为 $2\\%$。从出厂产品中任取一件，求取到甲线生产的次品的概率。',
            list: [
              '记 $A$ 为「产品来自甲线」，$B$ 为「产品是次品」，则 $P(A)=0.6$，$P(B\\mid A)=0.01$。',
              '由乘法公式 $P(AB)=P(A)P(B\\mid A)=0.6\\times 0.01=0.006$。',
              '所以取到甲线生产的次品的概率为 $0.006$。'
            ],
            note: '「任取一件是甲线的次品」与「任取一件是次品」是两个不同的事件：前者是 $AB$，后者还要加上乙线的次品，这正是下一节全概率公式要处理的问题。' }
        ]
      },
      {
        id: 'total-probability', kind: '公式', title: '全概率公式',
        tags: ['概率', '全概率公式', '完备事件组', '分情况'],
        sections: [
          { label: '公式', text: '设 $A_1,A_2,\\cdots,A_n$ 是一组两两互斥的事件，且 $A_1\\cup A_2\\cup\\cdots\\cup A_n=\\Omega$，$P(A_i)>0$（$i=1,2,\\cdots,n$），则对任意事件 $B$，有',
            display: 'P(B)=\\sum_{i=1}^{n}P(A_i)P(B\\mid A_i)',
            list: [
              '即 $P(B)=P(A_1)P(B\\mid A_1)+P(A_2)P(B\\mid A_2)+\\cdots+P(A_n)P(B\\mid A_n)$。',
              '这样的一组事件 $A_1,A_2,\\cdots,A_n$ 叫做样本空间的一个划分（也叫完备事件组）。',
              '直观理解：把事件 $B$ 按「原因」$A_i$ 分成若干互斥的部分，分别求概率再相加——「分情况讨论」的量化版本。'
            ] },
          { label: '动画 · 按生产线拆分概率', text: '甲、乙两条生产线生产同一种产品。拖动滑块改变甲线的产量占比与两条线的次品率，观察「任取一件是次品」的概率如何被拆分。',
            anim: {
              bounds: [-1.0, 11.0, -2.2, 7.0], equal: false, aspect: 0.62, duration: 12, pad: 30,
              params: [
                { key: 'pa', label: '甲线产量占比 =', value: 0.6, min: 0.2, max: 0.8, step: 0.05 },
                { key: 'da', label: '甲线次品率 =', value: 0.01, min: 0.005, max: 0.05, step: 0.005 },
                { key: 'db', label: '乙线次品率 =', value: 0.02, min: 0.005, max: 0.05, step: 0.005 }
              ],
              steps: [
                { at: 0, text: '甲线产量占 $p_1$，乙线占 $1-p_1$，两条线构成样本空间的一个划分' },
                { at: 0.26, text: '事件 $B$「取到次品」可以按来源拆成两部分：$B=BA_1\\cup BA_2$，且两部分互斥' },
                { at: 0.52, text: '由互斥事件的概率加法公式，$P(B)=P(BA_1)+P(BA_2)$' },
                { at: 0.76, text: '再由乘法公式，$P(BA_i)=P(A_i)P(B\\mid A_i)$，所以 $P(B)=p_1d_1+(1-p_1)d_2$' },
                { at: 0.92, text: '拖动滑块：甲线占比越大、次品率越低，总次品率就越接近甲线的水平' }
              ],
              items: [
                { type: 'polygon', pts: [[0, 4.4], [10, 4.4], [10, 6.4], [0, 6.4]], close: true,
                  fill: 'acc', fillAlpha: 0.14, color: 'acc', width: 2 },
                { type: 'polygon', pts: [['10*pa', 4.4], [10, 4.4], [10, 6.4], ['10*pa', 6.4]], close: true,
                  fill: 'acc2', fillAlpha: 0.14, color: 'acc2', width: 2, draw: [0.20, 0.34] },
                { type: 'polygon', pts: [[0, 1.4], ['10*pa', 1.4], ['10*pa', '1.4+3*da*20'], [0, '1.4+3*da*20']], close: true,
                  fill: 'warn', fillAlpha: 0.28, color: 'warn', width: 1.8, draw: [0.40, 0.56] },
                { type: 'polygon', pts: [['10*pa', 1.4], [10, 1.4], [10, '1.4+3*db*20'], ['10*pa', '1.4+3*db*20']], close: true,
                  fill: 'pink', fillAlpha: 0.28, color: 'pink', width: 1.8, draw: [0.60, 0.76] },
                { type: 'text', p: ['5*pa', 5.4], text: '$A_1$：甲线', color: 'acc', size: 14, from: 0.06, fade: 0.05 },
                { type: 'text', p: ['5*(1+pa)', 5.4], text: '$A_2$：乙线', color: 'acc2', size: 14, from: 0.20, fade: 0.05 },
                { type: 'text', p: ['5*pa', 0.9], text: '$BA_1$：甲线的次品', color: 'warn', size: 13.5, from: 0.40, fade: 0.05 },
                { type: 'text', p: ['5*(1+pa)', 0.9], text: '$BA_2$：乙线的次品', color: 'pink', size: 13.5, from: 0.60, fade: 0.05 },
                { type: 'text', p: [5, 6.9], text: '两条生产线的产量占比之和为 $1$', color: 'dim', size: 13.5, from: 0.06, fade: 0.05 },
                { type: 'text', p: [5, -0.6], dyn: 'pa*da', digits: 5, prefix: 'P(BA1) = p1*d1 = ', color: 'warn', size: 13.5, from: 0.52, fade: 0.05 },
                { type: 'text', p: [5, -1.15], dyn: '(1-pa)*db', digits: 5, prefix: 'P(BA2) = (1-p1)*d2 = ', color: 'pink', size: 13.5, from: 0.52, fade: 0.05 },
                { type: 'text', p: [5, -1.85], dyn: 'pa*da+(1-pa)*db', digits: 5, prefix: 'P(B) = ', color: 'acc', size: 15, from: 0.76, fade: 0.04 },
                { type: 'text', p: [5, 3.4], text: '$P(B)=P(A_1)P(B\\mid A_1)+P(A_2)P(B\\mid A_2)$', color: 'dim', size: 14, from: 0.76, fade: 0.04 }
              ],
              caption: '全概率公式的本质是「分类计数，再求和」：把复杂事件按原因拆开，每一类用乘法公式，最后用加法公式合起来。'
            } },
          { label: '证明', text: '因为 $A_1\\cup A_2\\cup\\cdots\\cup A_n=\\Omega$，所以 $B=B\\cap\\Omega=B\\cap(A_1\\cup A_2\\cup\\cdots\\cup A_n)$。',
            ordered: true, list: [
              '由分配律 $B\\cap(A_1\\cup A_2\\cup\\cdots\\cup A_n)=(BA_1)\\cup(BA_2)\\cup\\cdots\\cup(BA_n)$。',
              '因为 $A_1,A_2,\\cdots,A_n$ 两两互斥，所以 $BA_1,BA_2,\\cdots,BA_n$ 也两两互斥（若 $BA_i$ 与 $BA_j$ 有公共样本点，则 $A_i$ 与 $A_j$ 也有公共样本点，矛盾）。',
              '由互斥事件的概率加法公式，$P(B)=P(BA_1)+P(BA_2)+\\cdots+P(BA_n)$。',
              '对每个 $i$，由乘法公式 $P(BA_i)=P(A_i)P(B\\mid A_i)$（$P(A_i)>0$）。',
              '代入即得 $P(B)=\\sum_{i=1}^{n}P(A_i)P(B\\mid A_i)$。'
            ],
            qa: '要点：全概率公式把「求 $P(B)$」的问题转化为「先分情况，再对每种情况用乘法公式」。解题时先找出合适的划分 $A_1,A_2,\\cdots,A_n$，这是最关键的一步。' },
          { label: '例题', text: '某工厂甲、乙两条生产线生产同一种产品，甲线产量占 $60\\%$，次品率为 $1\\%$；乙线产量占 $40\\%$，次品率为 $2\\%$。从出厂产品中任取一件，求取到次品的概率；若已知取到的是次品，求它来自甲线的概率。',
            list: [
              '记 $A_1$ 为「产品来自甲线」，$A_2$ 为「产品来自乙线」，$B$ 为「产品是次品」。$A_1$、$A_2$ 构成样本空间的一个划分。',
              '由全概率公式 $P(B)=P(A_1)P(B\\mid A_1)+P(A_2)P(B\\mid A_2)=0.6\\times 0.01+0.4\\times 0.02=0.006+0.008=0.014$。',
              '所以任取一件是次品的概率为 $0.014$。',
              '若已知取到的是次品，则由条件概率的定义 $P(A_1\\mid B)=\\dfrac{P(A_1B)}{P(B)}=\\dfrac{0.006}{0.014}=\\dfrac{3}{7}$。',
              '即次品来自甲线的概率为 $\\dfrac{3}{7}$。'
            ],
            note: '最后一问的解法就是「贝叶斯公式」的思想：$P(A_i\\mid B)=\\dfrac{P(A_i)P(B\\mid A_i)}{P(B)}$，分子是「某一种原因造成 $B$ 的概率」，分母是全概率公式算出的 $P(B)$。' }
        ]
      }
      ]
    }

    ]
  }]
});
