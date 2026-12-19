# xrc 扩展（DLC）编写指南

这份说明写给想给《xrc》添一段新内容的人：新区域、新屋子、新怪、新首领、新石碑与残页、新配乐、新图标，都可以通过一个普通 `.js` 脚本挂进游戏，不需要改引擎本体。

游戏里自带一份完整的长篇实现 **《沉潮遗响》**（`dlc/tidefall/`，作者：盐灯），它包含七间屋子、两片区域、两位首领、四块石碑、两名人形 NPC、两首配乐和五个图标，是照着这份指南写出来的。读完本文想找实例，直接翻它的三个文件即可。

管理入口在标题界面的 **「扩展内容」** 按钮（主菜单下方、存档信息旁）。那里能看到当前装了哪些 DLC、分别启用了没有，也能导入、停用、移除脚本。

---

## 1. 两种安装方式

### 1.1 文件夹 DLC（`dlc/` 目录）

页面启动时会读取 `dlc/index.js`，它只做一件事：声明一份脚本清单。

```js
// dlc/index.js
window.XRC_DLC_FILES = [
  'tidefall/01-art.js',
  'tidefall/02-bestiary.js',
  'tidefall/03-atlas.js'
];
```

- 路径相对 `dlc/` 目录，按数组顺序加载；不能包含 `..`。
- 每个文件都是一个普通经典脚本（`<script src="dlc/…">`，不是 ES Module）。**不要用 `import` / `export` / 顶层 `await`**，也不能用 `fetch` 读取本地 JSON —— 这个游戏要能直接 `file://` 双击打开。
- 脚本在加载时同步执行。其中**必须有一个文件**调用 `XRC.DLC.register(def)`（多文件时通常放在最后一个文件）。
- 想加自己的文件夹 DLC：在 `dlc/` 下建目录放好 `.js`，再在 `dlc/index.js` 里登记，刷新页面即可。
- 文件夹 DLC 不能在游戏里删除，只能停用；要彻底移除，删掉目录并清掉清单里的条目。

### 1.2 导入 DLC（单文件，存在浏览器本地）

在「扩展内容」窗口里点击 **「导入 DLC 脚本」**，或者把 `.js` 文件直接拖进窗口：

- **单文件、自包含**：所有代码（图标、房间、敌怪……）都在一个 `.js` 里，最后调用 `XRC.DLC.register(def)`。
- 文件上限 **1MB**，导入数量上限 **24 个**。
- 导入时脚本会被立刻试运行一遍做校验；校验通过后源码存进浏览器 `localStorage`（键 `xrc_dlc_imports_v1`），以后每次启动页面都会在文件夹 DLC 之后、按导入时间顺序重新执行。
- 导入项可以 **启用 / 停用 / 移除**；文件夹项只能启用 / 停用。
- 导入项和文件夹项 **不能同 ID**：`id` 已被文件夹 DLC 占用时导入会失败；重复导入同 `id` 的导入项则会覆盖旧版本（提示「已更新」）。
- 导入脚本在本页面里拥有和游戏本体同等的权限（它就是一段直接执行的 JavaScript）。**只导入你信任的脚本。**

> 所有启用、停用、导入、移除操作都只是写入本地记录，**需要点「重载页面」后才会真正生效**。窗口下方按钮会高亮为「重载页面以生效（有改动）」。

### 1.3 启动流程

```
页面打开
  → 加载 dlc/index.js（只是设好清单）
  → 按清单顺序注入每个文件（期间脚本调用 XRC.DLC.register）
  → 依次执行所有本地导入脚本（同样调用 register）
  → 进入游戏前调用 XRC.DLC.finalize()：只把「已启用」的 DLC 合并进世界数据
  → 构建图标雪碧图、进入标题界面
```

几条由此而来的规矩：

1. `register(def)` 必须在脚本执行时**同步**调用，不能放在 `setTimeout` 或 `XRC.DLC.ready().then(...)` 里。
2. 脚本执行时游戏对象（`XRC.game`）、界面都还没建好，**顶层代码里不要访问它们**；只做「定义数据 + 调用 register」。
3. 不要绕过 `register` 直接改 `XRC.WorldData`、`XRC.Enemies` 等全局表。导入校验会在草稿模式下试跑你的脚本，绕过去会产生副作用、也绕过了合并时的冲突检查。
4. 合并按「清单顺序 → 导入顺序」进行，先注册先合并。重名冲突时后来者被跳过，并在管理器的「加载提示」里记一条。

### 1.4 本地存储键

| 键 | 作用 |
| --- | --- |
| `xrc_dlc_state_v1` | 各 DLC 的启用状态，形如 `{ "disabled": { "tidefall": true } }` |
| `xrc_dlc_imports_v1` | 导入脚本的源码与文件名，`{ "<id>": { id, name, filename, source, importedAt } }` |
| `xrc_save_v1` | 游戏存档（调试时清掉它就是新开局） |

---

## 2. 标准结构

### 2.1 小型 DLC：一个文件

图标、配乐、区域、房间、注册全写在同一个 `.js` 里，外面包一层立即执行函数避免变量泄漏。适合一两间屋子的小品，也适合直接走「导入 DLC 脚本」。

### 2.2 大型 DLC：按职责分卷

《沉潮遗响》的目录：

```
xrc/
  dlc/
    index.js                清单
    DLC编写指南.md          本文
    tidefall/
      01-art.js             图标 / 配乐 / 区域与调色板
      02-bestiary.js        普通敌人 + 两位首领（全部类与数值）
      03-atlas.js           石碑、NPC 对话、房间、注册
```

三个文件都约定把中间产物挂在一个自有命名空间上（`XRC.TideFall`），前两卷只「定义并挂上」，最后一卷把整包东西交给 `XRC.DLC.register`：

```js
// 01-art.js 顶部
const XRC = window.XRC;
const TF = (XRC.TideFall = XRC.TideFall || {});
TF.icons = { ... };
TF.music = { ... };
TF.regions = { ... };
```

```js
// 02-bestiary.js 顶部
const TF = (XRC.TideFall = XRC.TideFall || {});
// ... 定义类 ...
TF.enemies = { lantern: { ctor: TideLantern, cfg: LANTERN_CFG }, ... };
TF.bossTypes = { boss_tide_warden: BossTideWarden, ... };
```

```js
// 03-atlas.js 末尾
XRC.DLC.register({ id: 'tidefall', regions: TF.regions, music: TF.music, icons: TF.icons, enemies: TF.enemies, bossTypes: TF.bossTypes, tablets: TABLETS, rooms: ROOMS, roomOrder: [...], injectPortals: {...}, hooks: {...} });
```

建议：

- 命名空间、房间 ID、区域键、图标名、音乐名、石碑 ID、敌人类型、首领类型、残页/心核 ID 全部带自己的前缀或独特拼写，避免与其他 DLC 相撞。
- 每个文件都用 `(function () { 'use strict'; ... })();` 包起来，内部互传的东西显式挂到命名空间。
- 多文件 DLC 不能直接走游戏内「导入」（导入只接受单文件）。若确实需要导入，把所有内容塞进一个文件并在其中调用一次 `register`。
- 多文件 DLC 中引用全局 `XRC.XXX` 时，注意其他文件也可能挂了自己的命名空间；不要覆盖 `XRC.TideFall` 之类的公共命名空间，用自己的。

---

## 3. 最小可运行模板

把下面整段存成 `coin-vault.js`，通过「扩展内容 → 导入 DLC 脚本」导入并重载页面，余烬站地面上（图志板右边、沉钟城传送门左边）会多出一扇门，通向一间只有一块石碑和一枚残页的小窖。它用到了除敌怪/首领外的全部基础字段，可以当作自己第一个 DLC 的起点。

```js
(function () {
  'use strict';
  const XRC = window.XRC;

  XRC.DLC.register({
    id: 'coinvault',                 // 2-32 位字母/数字/短横线/下划线，全局唯一
    name: '旧币窖',
    author: '你的名字',
    version: '1.0.0',
    game: 'xrc ≥ 1.1',
    icon: 'dlc',                     // 复用原版图标；想用自己的图标见第 5 节
    color: '#ffd37a',
    description: '余烬站底下漏风的一间小窖，只有一盏旧灯、一块石碑和一枚没人捡走的残页。',

    regions: {
      vault: {
        name: '旧币窖',
        color: '#ffd37a',
        palette: {
          bg0: '#120f0a', bg1: '#1c1710', far: '#2a2216', near: '#3a2f1f',
          tileFill: '#2b2318', tileLine: '#8a6f45', tileTop: '#ffd37a',
          accent: '#ffd37a', accent2: '#9ff2e2', hazard: '#ff5a68', acid: '#4fd6e6',
          portal: '#ffd37a', playerGlow: '#6fe6ff'
        }
      }
    },

    tablets: {
      v_vault_a: {
        name: '窖壁刻字', color: '#ffd37a',
        lines: [
          '「旧币不值钱了，可灯还值钱。」',
          '刻字很浅，像是有人用指甲一点点划出来的。'
        ]
      }
    },

    rooms: {
      coin_vault: {
        name: '旧币窖 · 灯下', short: '旧币窖', sub: '潮气里还留着一点灯油味',
        region: 'vault', music: 'hub', map: [8, 0],
        w: 36, h: 18, spawn: { x: 4, y: 13 },
        paint: [
          ['#', 1, 13, 34, 3],       // 地面：第 13 行起，34 格宽，3 格厚
          ['=', 16, 9, 6, 1],        // 一块单向上行平台
          ['C', 6, 12, 1, 1]         // 余烬碑（长椅），放在地面上方一格
        ],
        portals: [
          // id:'w' 是这扇门在「本房间」里的编号；to 填目标房间，t 填「目标房间里回程门的 id」
          { id: 'w', x: 2, y: 11, w: 2, h: 2, to: 'hub', t: 'vaultgate', label: '余烬站' }
        ],
        spawns: [
          { t: 'tablet', id: 'v_vault_a', x: 12, y: 13 }
        ],
        items: [
          { t: 'note', id: 'vault_n1', x: 26, y: 11.6 }
        ]
      }
    },
    roomOrder: ['coin_vault'],

    // 把一扇门钉进原版房间 hub（余烬站）。y = 地板行(20) - 2，让门底正好贴地
    injectPortals: {
      hub: [
        { id: 'vaultgate', x: 29, y: 18, w: 2, h: 2, to: 'coin_vault', t: 'w', label: '旧币窖' }
      ]
    }
  });
})();
```

验证要点：进余烬站后往右走两步，站到门里自动传送（传送门没有按键，踩上去且在站在地面上即触发）；进窖后往回走左端门返回；残页捡到后提示「拾得残页 · 第 13 / 13 枚」；打开 Tab/M 图志能看到新房间挂在原版地图东侧。

---

## 4. `XRC.DLC.register(def)` 字段参考

`register` 只接受一个对象。返回规范化后的 `pack`；校验失败时返回 `null`，错误会显示在管理器里。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 唯一标识。`/^[a-z0-9][a-z0-9_-]{1,31}$/i`，即 2~32 位的字母、数字、短横线、下划线，不能以符号开头。 |
| `name` | string | 是 | 显示名，最长 48 字符。 |
| `author` | string | 否 | 作者，最长 40 字符，缺省「佚名」。 |
| `version` | string | 否 | 版本号，最长 20 字符，缺省 `1.0.0`。 |
| `game` | string | 否 | 兼容版本备注（如 `xrc ≥ 1.1`），仅作展示。 |
| `description` | string | 否 | 管理器卡片上的一句话简介，最长 400 字符。 |
| `icon` | string | 否 | 管理器卡片用的图标名，缺省 `dlc`（原版自带）。可填原版图标或本包在 `icons` 里注册的图标。 |
| `color` | string | 否 | 卡片主题色（十六进制），缺省 `#6fe6ff`。 |
| `regions` | object | 否 | 新区域与调色板，见 5.3。 |
| `biomes` | object | 否 | 仅补调色板、不建区域条目的备用写法；通常用 `regions` 即可。 |
| `music` | object | 否 | 新配乐场景，见 5.2。 |
| `icons` | object | 否 | 新 SVG 图标，见 5.1。 |
| `enemies` | object | 否 | 普通敌人类型，见第 7 节。 |
| `bossTypes` | object | 否 | 首领类，见第 8 节。 |
| `tablets` | object | 否 | 石碑文本，见第 9 节。 |
| `rooms` | object | 否 | 房间表：键是房间 ID，值是房间定义，见第 6 节。 |
| `roomOrder` | string[] | 否 | 房间遍历顺序（地图、残页/心核/首领统计都按它）。缺省为 `Object.keys(rooms)`，漏掉的房间会自动补在末尾。 |
| `injectPortals` | object | 否 | 往已有房间（原版或其他已合并的 DLC 房间）里加门，见 6.5。 |
| `shopItems` | array | 否 | 往调律师商店加商品，见第 10 节。 |
| `hooks` | object | 否 | 生命周期钩子，见第 10 节。 |

管理器卡片上的统计（房间、首领、残页、心核、石碑、NPC、门、区域、敌人、图标、配乐）由 `register` 自动汇总，不需要手填。某个 DLC 被停用后，它的卡片仍在、统计仍显示，但 `finalize` 会跳过它的全部内容。

---

## 5. 美术与声音

### 5.1 图标 `icons`

```js
icons: {
  tide: '<path d="M3 9.2c2.1-1.9 4.2-1.9 6.3 0s4.2 1.9 6.3 0 3.1-1.5 4.6-1"/>...'
}
```

- 每个图标是**纯 SVG 路径/形状字符串**，游戏会用固定规格把它包成 `<symbol>`：
  - `viewBox="0 0 24 24"`（24 格描边；若用 `[48, '<path .../>']` 或 `{ vb: 48, body: '…' }` 可换更大的栅格，线宽自动从 1.8 调到 2.6）；
  - `fill="none"`、`stroke="currentColor"`、`stroke-width="1.8"`、`stroke-linecap="square"`、`stroke-linejoin="miter"`。
- 也就是说：**用描边画，不要依赖固定颜色**——颜色由使用处通过 `currentColor` 决定；确实需要实心的地方在单个元素上写 `fill="currentColor"`。
- 名称不能以 `i-` 开头（内部符号 ID 是 `i-名字`），只能包含字母、数字、下划线、短横线；与已有图标重名会被跳过并报错。
- 图标能用在：管理器卡片的 `icon`、对话框 `icon`、奖励 `reward.icon`、商店物品 `icon`、提示 `XRC.UI.toast(text, icon, color)`、你自己的 `XRC.icon(name, '类名', 尺寸)`。
- 想保持和原版一致的观感：24 格内留 2~3 格边距，线条横平竖直或规整的几何曲线，一个图标只表达一个轮廓 + 一两个细节。

### 5.2 配乐 `music`

场景名会传给 `XRC.Audio.registerScene(name, def)`，与原版场景（`title` `hub` `moss` `fungal` `crystal` `city` `sanctum` `deep` `abyss` `boss` `ending` 等）重名会被跳过。定义字段沿用游戏内置音序器：

| 字段 | 说明 |
| --- | --- |
| `root` | 主音频率（Hz），如 110（A2）、92.5（F#2）。 |
| `step` | 每步时长（秒），会被夹到 `0.12 ~ 2`。 |
| `filter` | 低通滤波截止频率（Hz），越小越闷。 |
| `drone` | 两音持续低音的半音比，如 `[1, 1.5]`（纯五度）、`[1, 1.335]`（纯四度）。长度不足 2 会回退成 `title` 的值。 |
| `droneGain` / `noteGain` | 持续音 / 旋律音音量，0.05~0.12 比较合适（原版约 0.07~0.10）。 |
| `wave` | 波形：`sine`（柔）、`triangle`（亮一点）、`square` / `sawtooth`（尖锐，慎用）。 |
| `notes` | 旋律步进数组，最多用 32 个左右；数字是相对 `root` 的半音偏移（0 = 主音，7 = 五度，12 = 高八度，负数向下），`null` 是休止。 |

例（《沉潮遗响》的两首）：

```js
music: {
  tide: {
    root: 110, step: 0.58, filter: 620, drone: [1, 1.5], droneGain: 0.095, noteGain: 0.072, wave: 'sine',
    notes: [0, null, 7, null, 12, null, 10, 7, null, 5, null, 7, 12, null, 14, 12, null, 7, 5, null, 0, null, 7, 10, null, 12, null, 7, 5, 3, null, null]
  },
  brine: {
    root: 92.5, step: 0.51, filter: 840, drone: [1, 1.335], droneGain: 0.092, noteGain: 0.072, wave: 'triangle',
    notes: [0, null, 3, 7, null, 10, 12, null, 10, 7, null, 3, 0, null, -2, 0, null, 5, 7, null, 12, 15, null, 12, 10, null, 7, 3, null, 0, null, null]
  }
}
```

房间的 `music` 字段引用场景名。若省略 `music`：房间所属区域名恰好是已有场景名（比如区域 `tide` 且配乐 `tide`）就用它，否则回落到 `hub`；若写了不存在的场景名，会报错并改用 `hub`。

### 5.3 区域 `regions` 与调色板

```js
regions: {
  tide: {
    name: '沉潮港', color: '#58d6e0',
    palette: { bg0: '#061218', bg1: '#0b1d27', far: '#102a36', near: '#173c4d', tileFill: '#12303d', tileLine: '#3f8298', tileTop: '#58d6e0', accent: '#58d6e0', accent2: '#ffcf8a', hazard: '#ff5a68', acid: '#3fc2de', portal: '#58d6e0', playerGlow: '#6fe6ff' }
  }
}
```

- 区域键不能与原版（`hub` `moss` `fungal` `crystal` `city` `sanctum` `deep` `abyss`）或其他 DLC 的键重复，否则该区域被跳过并报错。
- `name` 显示在界面与地图图例，`color` 用于区域点缀。没填的调色板键会自动从 `hub` 补齐，但建议全部填满，画面才完整。
- 调色板键：`bg0`/`bg1` 背景两层、`far`/`near` 远景剪影、`tileFill`/`tileLine`/`tileTop` 地形填充/描边/顶面高光、`accent`/`accent2` 主辅强调色、`hazard` 尖刺与危险色、`acid` 酸液色、`portal` 传送门色、`playerGlow` 玩家光晕。

---

## 6. 房间 `rooms`

### 6.1 字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | — | 键名即房间 ID，不能与已有房间（原版或其他已合并 DLC）重复。 |
| `name` | string | 完整房间名，进房时大字横幅显示（≤40 字符）。 |
| `short` | string | 短名（≤12 字符）：地图房间块、传送门上的「→ 短名」都用它。 |
| `sub` | string | 副标题，横幅和地图里的小字（≤60 字符）。 |
| `region` | string | 所属区域键；未定义时回退到本包第一个区域或 `hub`，并记一条提示。 |
| `music` | string | 配乐场景名，见 5.2。 |
| `map` | `[col, row]` | 地图格坐标，见 6.4。 |
| `w` / `h` | number | 房间宽高（格），夹到 `20~120` / `14~60`，缺省 44 × 24。 |
| `spawn` | `{x, y}` | 兜底出生点（图块坐标，脚底）。从传送门进入时不用它；新开局、重伤复活到无检查点的房间等场合才用。缺省 `{ x: 4, y: h - 5 }`。 |
| `paint` | array | 地形绘制指令，见 6.2。 |
| `portals` | array | 传送门，见 6.3。 |
| `spawns` | array | NPC、图志板、石碑、敌人的生成点，见 6.6。 |
| `items` | array | 残页与心核，见 6.7。 |
| `boss` | object | 首领配置，见第 8 节；一个房间至多一个。 |
| `switchHints` | object | 开关触发时的提示文案，键是「房间ID:通道」，见 6.8。 |
| `onEnter` | function | 可选的 `onEnter(game, room)` 回调，每次进入房间（含读档、复活）都会调用。 |

### 6.2 坐标与 `paint` 图例

- 图块边长 32 像素，`x` 向右、`y` 向下，`(0, 0)` 在左上角。
- 房间最外一圈（第 0 列、第 `w-1` 列、第 0 行、第 `h-1` 行）**永远自动是实心墙**，`paint` 写不到边界上，也不需要在 paint 里封边。
- 一条 paint 指令是 `[字符, 列, 行, 宽, 高]`，从左到右、从上到下填充矩形；**后写覆盖先写**，方便先铺大地面再挖坑、再嵌机关。

| 字符 | 含义 | 备注 |
| --- | --- | --- |
| `.` | 空气 | 默认；也可以用 `.` 覆盖掉之前画过的实心。 |
| `#` | 实心墙 / 地面 | 四面阻挡，可站。 |
| `=` | 单向平台 | 从下方可跳穿、可从上方站立；下落中按下+跳可穿下。玩家站立面。 |
| `^` | 尖刺 | 碰到扣 1 心并被弹开。放在空气格里。 |
| `~` | 酸液 | 碰到扣 1 心并弹回。通常嵌在凹坑里，见下方示例。 |
| `B` | 鸣晶屏障 | 占一格空气，鸣环或裂音可击碎，打开后本房间永久消失（读档保留）。 |
| `F` | 三芯封印门 | 原版主线专用，DLC 房间请勿使用。 |
| `g` | 开关门 · 通道 A | 初始为实心；同房间的 `s` 全部触发后永久打开。 |
| `s` | 开关 · 通道 A | 占一格，22×22 的鸣晶开关；被鸣环击中或被裂音脉冲覆盖即触发。 |
| `h` | 开关门 · 通道 B | 同 `g`，对应通道 B。 |
| `t` | 开关 · 通道 B | 同 `s`，对应通道 B。 |
| `C` | 余烬碑（长椅） | 交互可存档、回满生命与振频。`C` 放在「地面上方一格」，例如地板在第 13 行，`C` 就写第 12 行。 |

几个常见摆法：

```js
paint: [
  ['#', 1, 19, 11, 4],          // 左段地板：列 1~11，行 19~22
  ['#', 15, 19, 13, 4],         // 右段地板：中间留出列 12~14 的坑
  ['#', 12, 22, 3, 1],          // 坑底垫实心
  ['~', 12, 21, 3, 1],          // 坑里灌一层酸液（行 21 一格深）
  ['=', 21, 16, 5, 1],          // 第 16 行架一段单向平台（离地 3 格）
  ['#', 17, 4, 8, 1],           // 顶部吊一块天花板，用来放上层传送门
  ['C', 6, 18, 1, 1]            // 长椅在地板(行 19)上方一格
]
```

### 6.3 传送门 `portals`

```js
{ id: 'e', x: 40, y: 17, w: 2, h: 2, to: 'tide_b', t: 'w', label: '栈桥' }
```

- `x/y/w/h` 是**图块坐标**的矩形。想让门底贴着第 `floorRow` 行的地面：`y = floorRow - 2, h = 2`。
- 只有玩家矩形与门的内缩触发区重叠、`portalLock` 结束、且**脚踩在地面/平台上**（`p.onGround`）时才会传送；空中飘过不会触发。战斗（`room.bossActive`）期间传送门不响应。
- 传到目标房间后，玩家出现在目标房间里 `id === 本门.t` 的那扇门上，并自动朝向房间中心；同时把该目标门临时屏蔽，防止立刻弹回。
- **所以 `t` 不是方向，而是「目标房间里你将被送到的门」的 `id`**。通常两扇门的 `id` 与 `t` 互相指认，一扇门进、一扇门出；目标门若指回本房间，它的 `t` 必须等于来门的 `id`。也可以故意做成**单向门**：只要目标房间里存在 `id === t` 的门即可，玩家到达后会被屏蔽在该门上直到离开——例如《沉潮遗响》灯芯井的 `w`（退潮道）就指向旧闸的 `w`（那扇门本身通向余烬站），成为打完首领后的回程捷径。
- `id` 在同一房间内唯一。常用 `w` `e` `n` `s`，也可以起 `gate2` 之类的名字。
- 门上画的字取自**目标房间的 `short`**（「→ 短名」），所以 `short` 要短而好认；`label` 只是数据备注。
- 门底贴地但别把门摆在玩家出生/落地的位置：如果出生点正好落在门里，系统会屏蔽该门直到玩家离开再回来——可以工作，但最好把 `spawn`、到达门与石碑/残页错开两格以上（《沉潮遗响》把顶部传送门放在吊顶平台的一侧，另一侧放石碑，避免一进门就被吸走）。
- `finalize` 会检查每扇门的 `to` 是否存在：指向不存在的房间时该门被移除并记一条提示，所以**跨文件/跨 DLC 引用别人的房间需要对方先合并**（合并顺序即清单顺序）。

### 6.4 地图坐标 `map`

- 地图是列 `col` 向右、行 `row` 向下的格子图；`map` 写成 `[col, row]`。
- 原版房间占用情况（列 0~5、行 0~4）：

| 列\行 | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| 0 |  |  | 苔廊·根窖 |  |  |
| 1 |  | 苔廊·东 | 苔廊·深 | 深壤·道 | 深壤·巢 |
| 2 |  | **余烬站** | 沉钟·外 | 沉钟·钟 | 基座·庭 |
| 3 | 琉璃·峰 | 锈窖·口 | 锈窖·腹 |  | 寂钟座 |
| 4 | 琉璃·下 | 锈窖·梢 |  |  |  |
| 5 |  | 圣所·庭 | 圣所·殿 |  |  |

- 自带 DLC《沉潮遗响》占的是**列 6~7**（行 1~4），正好接在余烬站所在的东侧。自己的新房间建议从列 8 起往外排，例如 `[8, 0]`、`[8, 1]`……
- 不写 `map`（或写得不是两个有限数字）时，`finalize` 会从 `(0,0)` 起找一个还没被占的格子自动排进去，并记一条提示。手写坐标重复不会被拦，但地图上两块会叠在一起，请避开。
- 地图界面按所有房间的坐标自动计算边界与格子尺寸，不需要改任何 UI 代码。

### 6.5 往已有房间加门 `injectPortals`

```js
injectPortals: {
  hub: [{ id: 'tidegate', x: 23, y: 13, w: 2, h: 2, to: 'tide_a', t: 'w', label: '沉潮遗响' }]
}
```

- 键是目标房间 ID（可以是原版房间，也可以是排序更靠前的 DLC 房间），值是门的数组；缺省字段会自动补 `id`、`x`、`y=18`、`w=2`、`h=2`、`t='w'`、`label=包名`。
- 余烬站 `hub`（48×24，地板从第 20 行开始）可用的地面位置：左侧长椅/NPC 一带较挤；图志板在列 24~25；沉钟城传送门在列 36~37；**列 29~30 的地面**相对空（模板用的就是这里）。高台上（第 15 行单向平台，列 20~26）也能放，但玩家得先会二段跳才够得着——适合把入口做成「中后期内容」。
- 往原版房间塞东西时注意别压在已有 NPC、长椅、石碑、图志板或原有传送门身上。原版 NPC：调律师·算在列 12.5、守灯人·砾在列 17.5、图志板在列 24.5（都是脚底坐标，地板行 20）。

### 6.6 生成点 `spawns`

```js
spawns: [
  { t: 'npc', id: 'du', x: 10.5, y: 19, name: '守闸人·渡', color: '#58d6e0', prompt: '问问旧闸的事', talk: talkDu },
  { t: 'board', x: 24.5, y: 20 },
  { t: 'tablet', id: 't_tide_c', x: 30, y: 19 },
  { t: 'saltcrab', x: 25, y: 19 },
  { t: 'lantern', x: 22, y: 12 }
]
```

- **坐标都是图块单位**，规则按类型区分：
  - `npc` / `board` / `tablet`：`x` 为身体中线的列（可带小数），`y` 为脚底所在行。例如站在地板行 19 上，`y` 写 19。
  - 地面敌人：`x` 为中线列，`y` 为脚底行（站在地板行 19 上写 19）。
  - 飞行敌人：`x` 为中线列，`y` 为**身体中心**所在行（想悬在地板上方 7 格，写 `12`）。
- `npc`：
  - `id`：房间内唯一，对话里常用 `game.save.flags.npc.<id>` 记「聊过了」。
  - `name`、`color`：名牌与对话框标题颜色。
  - `prompt`：靠近后显示的交互提示；不写就是「交谈」。
  - `talk(game, npcObj, room)`：按 F（交互键）时调用。里面自己调用 `XRC.UI.openDialog({ name, color, icon, lines })`，并根据 `game.save.flags` 写分支台词——参见《沉潮遗响》的 `talkDu` / `talkLuo`（会随两位首领是否击败而换台词，并在首次见面时 `game.saveGame()`）。
  - 不想写函数时也可以用静态台词：`dialog: { lines: ['……', '……'], icon: 'spark', hint: '提示文字' }`（`talk` 优先）。
  - 对话框 `lines` 是一段段文字，逐条翻页；要点：每行尽量不超过 40 个汉字，多分行，少用长段落。
- `board`：墟壤图志板，交互打开地图；一般只给 hub 用，DLC 房间不需要。
- `tablet`：`id` 必须在 `tablets` 表（或原版/更早合并的 DLC 的石碑）里存在，否则该生成点被跳过并报错。交互打开对话框并记入 `flags.tablets[id]`。
- 敌人生成点：`t` 必须是已注册的敌人类型名（原版类型：`crawler` `spitter` `hopper` `drone` `sentry` `shadow` `shield`；自定义类型见第 7 节，必须在本 DLC 的 `enemies` 里注册过）。未注册的类型会被跳过并报错。

### 6.7 物品 `items`

```js
items: [
  { t: 'note', id: 'n_tide_a', x: 24.2, y: 14.7 },
  { t: 'heart', id: 'h_brine_d', x: 38.5, y: 17.6 }
]
```

- `t` 只能是 `note`（残页，18×22）或 `heart`（心核，24×24）。`x/y` 是图块单位的**物品中心**（像素中心 = `x*32, y*32`），可以带小数。拾取判定框是物品框四周再各放宽 6 像素。
- 残页：显示在收集计数里（「第 n / 总数 枚」），总数随启用的 DLC 动态更新；原版记谱人只认原版 12 枚（内部用 `BASE_NOTE_IDS` 单独判定），所以新增残页不会破坏原版奖励。
- 心核：拾取后生命上限 +1（总上限 12）并回满。放在需要机关、二段跳或首领战后才能到的地方——但别放在拿不到的死角。
- `id` 全局唯一（跨原版与所有 DLC，`finalize` 用同一张集合查重），冲突或位置不是有限数字的条目会被丢弃并报错。
- 每个残页/心核的位置建议：离地 1~1.5 格悬浮（地面行 19、残页 `y` 取 `17.2~17.8` 之类需要稍微跳一下或正好被吸入的高度）。实际经验：物品中心在脚底行往上约 1.2~1.6 格时，走过去就能拾到。

### 6.8 机关：开关、闸门与屏障

- 通道 A：`g`（门）+ `s`（开关）；通道 B：`h`（门）+ `t`（开关）。同一个房间里，**只要任意一个开关被触发，该通道就永久打开**，状态记在 `flags.switches['房间ID:A']`（或 `:B`），读档、重生都保留。
- 开关是 22×22 的鸣晶，位于图块中心。两种触发方式：
  - 鸣环（普通攻击）飞过开关所在格并与之重叠；
  - 裂音（爆发脉冲，半径 185）覆盖到开关。
- 常见的「打灯开闸」谜题：把开关 `s` 放在高处或门后够不到的地方，玩家站在对面高台上横向打出鸣环击中它（《沉潮遗响》的旧仓：`s` 在第 13 行平台上方，`g` 是通向心核的竖闸）。
- `switchHints` 可以改开关触发时的提示：`{ '房间ID:A': '盐灯亮起 · 旧仓闸门开启' }`；不写则统一提示「鸣晶已响应」。
- `B` 鸣晶屏障：玩家鸣环或裂音击碎后永久打开（状态存 `flags.barriers` 类内部记录），适合做轻量捷径。
- 不要把门/屏障摆在会卡住玩家或把开关封在门后的死循环位置；也记得通道 A/B 可以在同一房间混用做两步谜题。

---

## 7. 普通敌人 `enemies`

### 7.1 注册格式

```js
TF.enemies = {
  lantern: { ctor: TideLantern, cfg: { w: 24, h: 26, hp: 4, color: '#ffcf8a', shards: 5, tag: 'LTN', flying: true } },
  saltcrab: { ctor: SaltCrab, cfg: { w: 30, h: 22, hp: 5, color: '#d9a066', shards: 4, tag: 'CRB' } }
};
```

- 键名就是房间 `spawns` 里用的 `t`，也是 `boss.queueAdd(type, …)` 用的类型名。不能与原版（`crawler` `spitter` `hopper` `drone` `sentry` `shadow` `shield`）或其他已合并 DLC 重名。
- `cfg` 必须含 `w > 0`、`h > 0`；其余缺省值：`hp: 3`、`color: '#ffffff'`、`shards: 3`、`tag: 'NEW'`，`flying: false`。
- `tag` 是碰撞箱左上角的小标签（通常 2~4 个大写字母），`color` 用于碰撞箱描边、粒子与血点，`shards` 是击杀掉落的碎片数。

### 7.2 构造函数约定（容易踩的坑）

```js
class TideLantern extends XRC.Enemy {            // 飞行怪
  constructor(room, game, x, y) {
    super(room, game, x, y + LANTERN_CFG.h / 2, LANTERN_CFG);   // 飞行怪：传入的是中心 y，要补 h/2
    ...
  }
}
class SaltCrab extends XRC.Enemy {               // 地面怪
  constructor(room, game, x, y) {
    super(room, game, x, y, SALTCARB_CFG);                      // 地面怪：直接传脚底 y
    ...
  }
}
```

- 引擎创建普通敌人时：**地面怪**传入 `spawn.y * 32` 作为脚底；**飞行怪**（`cfg.flying: true`）传入 `spawn.y * 32` 作为**身体中心**。
- `XRC.Enemy` 基类的构造签名是 `(room, game, x, yFeet, cfg)`，它内部会算 `this.y = yFeet - cfg.h / 2`。所以飞行怪必须像上面那样自己加上 `cfg.h / 2` 再传给 `super`，否则身体会偏高半个身位。
- `this.x`、`this.y` 是**碰撞箱中心**；碰撞箱为 `x ± w/2`、`y ± h/2`。

### 7.3 基类给你什么

`XRC.Enemy`（`extends` 它即可）已经提供：

- 字段：`id`（自动，用于鸣环命中一次判定）、`room`、`game`、`w` `h` `x` `y` `vx` `vy`、`hp` `maxHp`、`color`、`shards`、`tag`、`flying`、`contactDmg = 1`、`dead`、`dormant`、`hitFlash`、`blockFlash`、`facing`、`age`、`onGround`、`hitWall`、`touchEnabled = true`、`isBoss = false`。
- `tickCommon(dt)`：推进 `age`、衰减 `hitFlash` / `blockFlash`。自己写 `update(dt)` 时第一行调用它。
- `hurt(dmg, dirX, source)`：扣血、闪白、归零时调 `die()`。鸣环每次 1 点伤害（学会「长鸣」后 2 点），裂音每次 2 点；返回是否真的造成伤害（返回 `false` 时引擎播「被挡下」音效）。
- `die(source)`：标记死亡、累计击杀、生成粒子与碎片、播放音效；房间会把死掉的敌人从列表移除。
- 接触伤害是自动的：只要 `touchEnabled !== false` 且 `!dormant`，玩家与它碰撞箱（内缩 3 像素）重叠即扣 `contactDmg` 心。想让它暂时不伤人（传送、蛰伏、冲撞硬直）就临时把 `touchEnabled` 设 `false`，或设 `dormant = true`（蛰伏的敌人也不能被打）。

你的 `update(dt)` 负责全部行为。移动请用引擎物理：

```js
this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
if (XRC.Physics.moveX(this, this.room, dt)) { /* 撞墙了：this.hitWall === true */ }
XRC.Physics.moveY(this, this.room, dt, true);   // 第四个参数 true = 允许站单向平台
if (this.onGround) { /* 落地了 */ }
```

- `moveY` 返回 `{ onGround, hitCeil, onOneWay }`，同时把 `this.onGround` 设好，落地时会把 `this.vy` 清零。
- 悬崖检测（不让自己走出平台）要自己查格子：前方下方 `room.isSolid(tx, ty) || room.isOneWay(tx, ty)` 都没有就掉头。
- 不要用 `this.room.grid` 直接改地形；需要的话用 `isSolid` / `isOneWay` / `isSolidPixel` 查询。

### 7.4 发射投射物

直接把对象推进 `room.projectiles` 数组。字段约定（`x,y` 是中心）：

| 字段 | 说明 |
| --- | --- |
| `kind` | `'bolt'` 普通飞行弹（默认）；`'wave'` 贴地波（渲染略不同，运动同 bolt）；`'beam'` 固定区域光束（不移动，不计重力，`delay` 倒计时后生效）；`'ghost'` 穿墙弹（不检测墙）。 |
| `x` `y` `w` `h` | 中心与碰撞尺寸。 |
| `vx` `vy` | 速度（像素/秒）；`gravity` 重力加速度；`accel`/`ax` 加速度。 |
| `life` | 存在秒数，归零自动消失；`delay` 生效前的延迟秒数（也是光束的预警时间）。 |
| `color` | 颜色，粒子与碰撞箱描边用。 |
| `dmg` | 对玩家伤害，默认 1。 |
| `destructible` | `true` 时鸣环或裂音能打掉它，鸣环打掉还回 2 点振频（玩家很喜欢这种「弹幕可清」的设计）。 |
| `hitWall` | 默认 `true`：撞到实心图块就消失。贴地滑行的波常常设为 `false` 或配合下面两个字段。 |
| `floorY` | 地面高度（像素）。`y + h/2 >= floorY` 时：`bounce: true` 则反弹（`vy*-0.45, vx*0.7`），否则消失。 |
| `pierce` | 命中玩家后是否继续存在（不填即命中即消）。 |
| `passThroughPlayer` | `true` 时纯粹是视觉/障碍，不伤玩家。 |

- 玩家的受击框比碰撞箱略小（内缩 4 像素），设计弹幕时留一点余量。
- 光束常用写法：`kind:'beam'`，`x,y` 为中心，`w,h` 为尺寸，`delay` 为预警时长，`life` 为持续时长（同时写 `maxLife`），`pierce: true`、`passThroughPlayer: false`；`destructible: false`、不填 `vx/vy`。
- 警告：`room.projectiles` 是普通数组，新弹幕在敌人 `update` 里直接 `push` 即可，不要建自己的弹幕系统。

### 7.5 外观：`drawExtra(ctx, e, renderer)`

渲染器已经替所有敌人画好了碰撞箱本体（填充、描边、四角刻度）、非首领的标签文字、以及 `hp < maxHp` 时的血点。非首领和首领都会调用你的 `drawExtra(ctx, e, renderer)`（`e` 就是敌人自己，`renderer` 提供 `ctx`）。

《沉潮遗响》的 `TideLantern.drawExtra` 示例（全部是碰撞箱风格的线条与色块，没有位图）：

```js
drawExtra(ctx, e) {
  ctx.save();
  ctx.strokeStyle = XRC.util.hexA(e.color, 0.55);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(e.x, e.y - e.h / 2);
  ctx.lineTo(e.x, e.y - e.h / 2 - 10);         // 吊链
  ctx.stroke();
  // 脉动核心
  const k = 0.5 + 0.5 * Math.sin(e.age * 5);
  ctx.fillStyle = XRC.util.hexA(e.color, 0.35 + 0.35 * k);
  ctx.fillRect(e.x - 5, e.y - 6, 10, 12);       // 灯芯窗
  ctx.restore();
}
```

规则：只用 `ctx` 的路径/矩形/文字（`ctx.save()/restore()` 配对）；颜色从 `e.color` 派生，保持「发光碰撞箱」的观感；预警、硬直等状态用虚线框、地面标记线、速度线表达（参考《沉潮遗响》里盐壳蟹的蓄力框、守潮人的虚线冲锋线、溺钟的落点标记）。首领在 `phase >= 2` 时引擎会自动加一圈金色外框，不需要自己画。

---

## 8. 首领 `bossTypes`

### 8.1 结构

`bossTypes` 的键是首领类型名（如 `boss_tide_warden`），值是**继承 `XRC.Boss` 的类**：

```js
class BossTideWarden extends XRC.Boss {
  constructor(room, game, def, xPx, yPx) {
    super(room, game, def, xPx, yPx, WARDEN_CFG);   // def 就是房间里的 room.boss 对象
    this.state = 'dormant';
    this.speedMul = 1;
    ...
  }
  update(dt) { ... }
  checkPhase() { ... }
  onDeath() { ... }
  drawExtra(ctx, e) { ... }
}
bossTypes: { boss_tide_warden: BossTideWarden }
```

`WARDEN_CFG` 与普通敌人同格式：`{ w, h, hp, color, shards, tag: 'BOSS' }`。`hp`、`shards` 等在这里给；**名字、颜色、阶段数、地图文字、奖励在 `room.boss` 里给**（`def.name`、`def.color` 会覆盖 cfg）。

### 8.2 房间里的 `boss` 字段

```js
boss: {
  type: 'boss_tide_warden',            // 必须已在 bossTypes 注册
  x: 24, y: 19, float: false,          // 初始位置（图块）；地面首领 y 为脚底行，通常 = arena.floor
  name: '盐壳守潮人 · 岬', color: '#ffcf8a', phases: 2,
  mapName: '守潮人', mapDone: '守潮人已眠',   // 地图上未击败/已击败时显示的两行字
  arena: { x1: 11, x2: 35, floor: 19 },      // 战斗场地：左右列界（含）与地板行
  trigger: { x: 11, y: 8, w: 25, h: 11 },    // 玩家进入这个图块矩形即开战
  gates: [ { x: 9, y: 1, w: 1, h: 18 }, { x: 37, y: 1, w: 1, h: 18 } ],   // 开战时落下的空气墙（图块矩形）
  reward: { ... },                     // 击败奖励，见 8.5
  onDefeated: function (game, boss) { /* 可选，奖励结算后调用 */ }
}
```

- `float: true` 时：`x/y` 中的 **`y` 是身体中心所在行**（`y*32` 为碰撞箱中心），适合悬空的溺钟、飞蛾类首领；`float: false`（默认）时 `y` 是脚底所在行（脚踩在地板顶面），通常直接写 `arena.floor`。
- 缺省值（`finalize` 自动补）：`arena.x1 = 2`、`arena.x2 = w - 2`、`arena.floor = h - 4`；`x = (x1+x2)/2`、`y = floor - 1`；`name = '无名首领'`、`color = 包主题色`；`trigger = { x: x1+1, y: 1, w: x2-x1-2, h: floor-1 }`；`gates = [{ x: x1-1, y: 1, w: 1, h: floor-1 }]`（只封左侧）。**强烈建议手动写全 `arena`、`trigger`、`gates`**，否则场地边界与封印门可能不合意。
- 如果 `type` 没有注册，`finalize` 会把 `room.boss` 置空并报错，房间就变成没有首领的普通房间。

布局经验（来自《沉潮遗响》的两个首领房，48×24）：

- 地板整条铺满（第 19 行起 4 格厚），竞技场 `arena.x1/x2` 距离房间左右边界留 6~8 格；`gates` 放在竞技场外 2 格左右（例如 `arena.x1=11` 时左门在列 9、`arena.x2=35` 时右门在列 37），这样贴地弹幕不会一出生就卡在门砖里。
- `trigger` 比竞技场范围略窄（左右各缩 0~1 格），避免玩家人还在门外、门先落下夹住人；同时别让 `trigger` 覆盖到出生传送门。
- 如果不想让玩家站在室内平台逃课，就别在竞技场内放单向平台；需要平台就放在竞技场外侧（《沉潮遗响》守潮庭只在 `x=4..7` 和 `x=39..42` 放了外侧平台）。
- 开战后引擎会：自动切换到 `boss` 配乐、关闭所有传送门（`checkPortals` 直接返回）、封上 `gates`、弹「XX 苏醒」提示。击败后恢复房间音乐、收起封印、写 `flags.bosses[type] = true`。

### 8.3 生命周期与基类能力

- 构造后引擎会设 `dormant = true`，在 `update` 里可以用 `this.dormant` 判断（蛰伏时不可受伤、不造成接触伤害）。
- 玩家进入 `trigger` 时调用 `boss.activate()`：`dormant=false`、`state='intro'`、`stateT=0.85`、`touchEnabled=false`、`guardFront=false`。**你的 `update` 需要在 `state === 'intro'` 时让 `stateT` 倒计时，结束后自己 `setState('idle', …)` 并把 `touchEnabled = true`**；否则它会永远停在出场状态。
- `hurt(dmg, dirX, source)`：基类会拦截 `state` 为 `'intro'`、`'blink'`、`'phase_tele'` 时的伤害；当 `this.guardFront === true` 且是鸣环（`source === 'ring'`）从正面（`dirX === -this.facing`）打来时会被弹开（裂音 `source === 'burst'` 无视正面防御）。你可以在冲锋/举壳状态把 `guardFront` 设为 `true`，破绽状态设为 `false`。
- 每次受伤调用 `this.checkPhase()` —— 在子类里重写它，例如 `if (this.phase === 1 && this.hp <= this.maxHp * 0.5) { this.enterPhase(2); ... }`。`enterPhase(p)` 会自动播提示「名字 · 第 p 阶段」、震屏、粒子。也可以不按血量而按时间/次数换阶段（`checkPhase` 里自行判断）。`def.phases` 只是展示用字段。
- `die(source)`（血量归零自动触发）：清空房间弹幕、杀死所有小怪（不含首领）、大粒子、`bossDown` 音效、震屏，然后调用你的 `onDeath()`，再交给 `game.onBossDefeated(this)` 结算奖励。通常不需要重写 `die`。
- 常用场地辅助：
  - `this.leftBound` / `this.rightBound`：把中心夹在场内的合法 x 范围；`this.clampArenaX()` 一步夹好。
  - `this.floorY`：地板顶面的像素 y（`arena.floor * 32`）。
  - `this.arena`：`{x1,x2,floor}`；`this.t`：累计时间；`this.state` / `this.stateT`：当前状态与剩余时间；`this.facing`（-1 左 / 1 右）；`this.think`：习惯动作间隔；`this.guardFront`。
- 小怪召唤：`this.queueAdd(type, px, footY)` 入队，随后调用 `this.flushAdds()` 生成（同时最多 4 只存活小怪）。`type` 是敌人类型名，`px`、`footY` 是像素坐标（通常会写 `(arena.x1+2)*32, floorY`）。生成的小怪 `cool = 0.9`，不会立刻攻击。注意：**在 `update` 里生成的小怪不会自动清掉旧小怪，死亡时 `die()` 才统一清场。**

### 8.4 弹幕与光束辅助

基类 `XRC.Boss` 提供四个便捷方法：

```js
this.vBeam(cx, delay, color, life);   // 竖直光束：从顶部(2*T)一直劈到地板，宽 26，居中 cx（自动夹在场内）
this.hBeam(cy, delay, color, life);   // 横向光束：横贯整个 arena，高 26，中心在 cy
this.spawnBeam(cx, cy, w, h, delay, life, color);   // 任意矩形固定光束（x,y 为中心）
this.fireOrb(x, y, vx, vy, { w, h, gravity, floorY, bounce, life, color, destructible, hitWall, ... });
```

- `delay` 是预警时间（秒），期间光束以虚线/警示样式显示，不伤人；`life` 默认 0.32。示例：`this.vBeam(p.x, 0.14, '#58d6e0', 0.32)`。
- `fireOrb` 默认发射 16×16 的可被鸣环打掉的弹（`destructible: true`，1 点伤害，5 秒寿命，撞墙消失）。想让它贴地反弹就传 `{ gravity: 520, floorY: this.floorY + 4, bounce: true }`；想做不可摧毁的大弹，写 `destructible: false`。
- 别的弹幕可以直接 `this.room.projectiles.push({...})`，字段同 7.4。

### 8.5 击败奖励 `reward`

```js
reward: {
  kicker: '潮汐印记',                    // 解锁面板上方的小字
  title: '盐壳下的潮心',                 // 大字标题
  icon: 'tide', color: '#58d6e0',        // 图标（可用本包图标）与颜色
  maxHp: 1,                              // 生命上限 +n（总上限 12）
  shards: 25,                            // 额外碎片（首领自身 shards 之外）
  heal: true,                            // 回满生命与振频
  flags: { tideWardenDown: true },       // 写入 save.flags 的标记
  flag: 'someFlag',                      // 单个标记的等价写法
  desc: function (game, boss, save) { return '守潮人卸下了背了半辈子的盐壳。生命上限提升至 ' + save.maxHp + '，潮水退去后的路已经让开。'; },
  onGrant: function (game, boss) { }     // 可选：奖励发放后执行
}
```

- `desc` 可以是字符串，也可以是 `function (game, boss, save)`（在数值已经生效后调用，适合拼接新的生命上限等动态文字）。
- 奖励发放顺序：先应用 `maxHp` / `shards` / `flag` / `flags` / `heal`，再显示解锁面板（带音效与震屏），然后调用 `onGrant`。`flags.bosses[bossType]` 在进入结算前就已置为 `true`，NPC 对话可以直接查 `game.save.flags.bosses.boss_tide_warden`。
- 数值参考：玩家初始 5 心，全图最多 12 心；普通鸣环 1 伤、长鸣后 2 伤、裂音 2 伤。给早期首领 30~50 血、后期首领 60~90 血比较合适；奖励里给 1 点生命上限是很强的诱惑，可留给压轴首领。

### 8.6 两个完整设计参考

**盐壳守潮人 · 岬（地面首领，46 血，2 阶段，`02-bestiary.js` 的 `BossTideWarden`）**

- 状态机：`idle` 选招 → `tele_roll`（地面虚线 + 箭头预警，`guardFront = true`）→ `roll`（高速滚壳，撞到左右场界反弹，累计反弹次数）→ 累够了/超时 → `dizzy`（金色虚框 + 转圈星星，`guardFront = false`，这就是输出窗口）；另一招 `tele_slam` → `air`（跃起）→ `land`（落地 `slam()` 掀贴地波 `kind:'wave'` + 落地扬尘）→ `idle`。阶段 2 追加 `tele_tide`（三道竖光束依次砸下），滚壳更快更久、需要 3 次反弹才晕。
- 关键点：正面 `guardFront` 让「只会站桩对射」的玩家吃亏，但 `burst`（裂音）无视防御；破绽期有明确视觉语言；弹幕全部可躲/可清；阶段切换在 50% 血量时召唤盐壳蟹。

**溺钟 · 涵（浮空首领，62 血，2 阶段，`BossTideDrowned`）**

- 浮空运动：`y = hoverY + sin(t*1.7)*26` 类似悬停，`drift()` 缓慢追玩家水平位置但夹在 `[minX, maxX]`、`[minY, maxY]` 内；`state` 分 `tele_rings`（径向一圈可破坏光珠）→ `recover`，`tele_sweep`（横扫 + 沿路径持续落竖直光束）→ `recover`，`tele_drop`（垂直瞄准线 + 地面落点标记 → 高速坠地 `landSlam()` 掀波 → 缓慢 `rise` 回悬停高度）→ `recover`，阶段 2 追加 `tele_tide`（低/高两道横向光束交替）。`drop` 状态自行积分 `vy` 并提前 `return`，避免被悬停夹取逻辑拉回去。
- 关键点：所有高威胁动作都有 0.3~0.6 秒预警（虚线框/瞄准线/地面标记）；玩家在 boss 浮空时够不到它，所以用「坠地后的 `recover`」和阶段 2 的 `cast` 长硬直当输出窗口；`rise` 期间的上升夹取用 `maxAllowed` 允许从落地位置回来，避免瞬移；离开房间时的提示音放在 `hooks.onRoomEnter` 里（首次进入灯芯井时 toast）。

---

## 9. 剧情文本：石碑、对话与残页

### 9.1 石碑 `tablets`

```js
tablets: {
  t_tide_c: {
    name: '暗渠刻石', color: '#58d6e0',
    lines: [
      '潮退七日，旧港始见。渡者记：栈桥承重，暗渠承影，皆可通灯廊。',
      '又记：盐灯以旧调为芯，灯灭则潮声不止。凡执鸣环者，可击灯下之珠，使水退而路开。',
      '渠底多盐壳蟹，遇人则横冲。避其锋，击其背，或引其撞墙，蟹自晕眩。'
    ]
  }
}
```

- 最多 8 行，每行最多 300 字符；`name` ≤32 字符，`color` 是标题与文字点缀色。ID 不能与原版（`t_moss_c` 等 6 块）或其他 DLC 冲突，冲突时整块被跳过并报错。
- 石碑是最好的**教学位**：把新敌人/首领的机制写成「旧时记录」，玩家读得进去也学得会。《沉潮遗响》四块石碑分别承担：区域总览与机关提示、盐灯背景与光珠提示、首领机制（绕后/破绽）、旧仓谜题提示（「站上高台，朝灯打一发鸣环」）。
- 在房间 `spawns` 里用 `{ t: 'tablet', id: 't_tide_c', x: 30, y: 19 }` 放置。

### 9.2 NPC 对话

- 动态台词：`talk(game, npcObj, room)` + `XRC.UI.openDialog({ name, color, icon, lines, hint, onClose })`。
  - `icon` 可以是原版图标（`spark` `note` `shop` `seal` 等）或本包图标。
  - `hint` 是对话框底部的一行灰色小提示（可省略）。
  - 常见写法：读 `game.save.flags` 判断进度，分「首次 / 阶段 A / 阶段 B / 阶段 C / 通关后」多套台词，首次见面设置自己的 `flags.npc.<id> = true` 并 `game.saveGame()`。写完记得给不同的进度分支都写一句，不要只写首次对话。
- 静态台词：不写 `talk` 时用 `dialog: { lines: ['……'], icon: 'spark', hint: '……' }`。
- NPC 的 `icon` 是对话头像用的小图标（显示在对话框名字旁），建议与角色气质匹配（守闸人用 `lantern`，拾贝人用 `conch`）。
- 文本风格建议：短句、口语、留白；用直角引号「」包住台词；把自己的 DLC 当成「墟壤里本来就有的地方」来写，不要写「这是一个示例 DLC」之类的出戏话。

### 9.3 残页与收集

- 残页没有正文，只是收集物（引擎拾取时弹 toast）。想让残页讲事情，可以像《沉潮遗响》那样把叙事放进石碑、NPC 台词与房间名里，或在 `hooks.onRoomEnter` 里对特定房间/进度弹 `XRC.UI.toast`。
- 残页/心核 `id` 全局唯一，建议自带前缀（`n_<dlc>_<房间>`、`h_<dlc>_<房间>`）。

---

## 10. 钩子、商店与注入

### 10.1 `hooks`

只对**已启用**的 DLC 调用，按合并顺序逐个执行；每个钩子包了 `try/catch`，你的脚本出错不会拖垮游戏（只会在控制台报错）。可用的钩子：

| 钩子 | 签名 | 调用时机 |
| --- | --- | --- |
| `onNewGame` | `(game)` | 新开局初始化完成后。 |
| `onRoomEnter` | `(game, room)` | 每次进入房间（含读档、复活、传送）。用 `room.def.dlc === '你的id'` 判断是不是自己的房间。 |
| `onBossDefeated` | `(game, boss, room)` | 任意首领被击败并结算奖励之后（包括原版首领）。 |

例（《沉潮遗响》首次进入灯芯井时的提示）：

```js
hooks: {
  onRoomEnter: function (game, room) {
    if (!room || !room.def || room.def.dlc !== 'tidefall') return;
    if (room.id === 'brine_c' && !game.save.flags.npc.tideWarn) {
      game.save.flags.npc.tideWarn = true;
      XRC.UI.toast('井底传来一声很慢的钟响', 'bell', '#9ff2e2');
    }
  }
}
```

常用界面接口：`XRC.UI.openDialog({ name, color, icon, lines, hint })`、`XRC.UI.toast(text, icon, color)`、`XRC.UI.showUnlock({ kicker, title, desc, icon, color })`、`XRC.Audio.sfx(name)`（可用音效名见 `js/audio.js` 的 `SFX`：`click` `select` `open` `close` `deny` `jump` `doublejump` `dash` `ring` `recall` `catch` `hit` `hitBoss` `blocked` `hurt` `death` `heal` `burst` `pickup` `shard` `note` `unlock` `save` `buy` `portal` `seal` `bossDown` `bossPhase` `telegraph` `switch` `warp`）。

### 10.2 `shopItems`

```js
shopItems: [
  { id: 'tide_charm', name: '潮纹护符', cost: 60, icon: 'tide', desc: '……', effect: { heal: true, flags: ['tideCharm'] } }
]
```

- `id` 不能与原版商品（`magnet` `map` `ring` `reson` `chamber` 等，见 `js/world-data.js` 的 `SHOP_ITEMS`）或其他 DLC 重复。
- `effect` 支持：`maxHp`（+n，≤12）、`shards`（+n）、`heal`（回满）、`res`（振频回满）、`flags: ['名', …]`（写 `save.flags.名 = true`）。
- 需要更复杂的效果就写 `onBuy(game, item)`（在扣款与写 `flags.shop[id]` 之后调用）。
- 商品会出现在调律师·算的商店列表里，购买状态存在 `flags.shop[id]`。

### 10.3 `injectPortals`

见 6.5。只往**已经存在的房间**（原版或合并顺序更早的 DLC 房间）加门；目标房间不存在时该条被跳过并报错。

---

## 11. 管理器界面

标题界面（或按 Esc 打开暂停/标题入口）的 **「扩展内容」**：

- 卡片：图标、名称、版本（`v1.0.0`）、徽章「已启用 / 已停用」、来源（`dlc 文件夹` 或 `导入 · 文件名`）、`作者 · id: xxx`、简介、统计行（按有值的项依次显示：如「房间 7 · 区域 2 · 首领 2 · 残页 5 · 心核 1 · 石碑 4 · 人物 2 · 新敌人 2 · 乐曲 2」）。
- 按钮：`停用` / `启用` 切换；导入来源额外有 `移除`（会弹确认框，移除后不可恢复，要重新导入）。切换时 toast「《名字》已启用/已停用 · 重载页面后生效」。
- 底部：`导入 DLC 脚本`（文件选择器，支持一次选多个 `.js`，也支持把文件拖进窗口）、`重载页面`（有改动时高亮为「重载页面以生效（有改动）」）。
- 窗口内还会出现 `加载提示（n）` 面板：列出加载失败、字段被跳过、自动排布地图等所有非致命问题。**自己的 DLC 在列表里看到任何一条提示，都建议点开看并修掉。**
- 导入结果会显示在导入按钮上方的消息行，例如「已导入《旧币窖》」「「xxx.js」导入失败：脚本没有调用 XRC.DLC.register(...) 注册 DLC」。
- 停用某个 DLC 不会删除它的存档进度（`flags.visited` 等字段只是不再被读取）；重新启用后进度还在。

---

## 12. 常见报错与排查

### 12.1 注册/导入阶段

| 提示 | 原因与处理 |
| --- | --- |
| `id 无效（需为 2-32 位字母、数字、短横线或下划线）` | `id` 为空、太短、太长或含中文/空格；改成 `my-dlc` 这种。 |
| `缺少 name（DLC 名称）` | 没写 `name` 或为空白。 |
| `XRC.DLC.register 需要一个配置对象` | `register()` 传了非对象。 |
| `脚本执行出错：……` | 顶层代码抛异常了。看冒号后的信息；常见是引用了未定义变量、`const` 重名、语法错误。 |
| `脚本没有调用 XRC.DLC.register(...) 注册 DLC` | 导入的文件里没有同步调用 `register`（或 `register` 在异步回调里、在 `return` 后面）。 |
| `文件内容为空` / `脚本过大（上限 1MB）` | 检查文件。 |
| `已存在同 ID 的文件夹 DLC「…」` | 导入的 `id` 已在 `dlc/` 文件夹里存在；换一个 `id`，或删掉文件夹版。 |
| `导入的 DLC 数量已达上限（24 个）` | 先移除不用的导入项。 |
| `无法写入浏览器本地存储（空间不足或被禁用）` | 清理浏览器存储，或换单文件更小的体积；无痕模式可能禁用存储。 |
| `无法读取 dlc/…（请检查 dlc/index.js 中的文件清单）` | 清单路径拼错、文件编码/BOM 异常、文件名大小写不符。 |
| `无效的 DLC 脚本路径：…` | 清单里写了空路径或带 `..` 的路径。 |
| `重复的 DLC ID：…` | 两个文件/两个 DLC 用了同一个 `id`；后注册的整个包不生效。 |

### 12.2 合并（finalize）阶段

| 提示 | 原因与处理 |
| --- | --- |
| `图标名已存在，已跳过：x` / `图标 x 缺少路径内容` / `图标名不能以 i- 开头：x` | 换图标名，或填入 SVG 内容。 |
| `音乐场景名已存在或无效，已跳过：x` | 换场景名；确认 `music.x` 是对象。 |
| `区域键与已有区域冲突：x` | 换区域键（原版占用了 `hub` 等 8 个键）。 |
| `敌人 x 定义无效（需要 { ctor, cfg }）` / `敌人类型注册失败或重名：x` / `首领类型重名，已跳过：x` / `首领类型 x 不是构造函数` | 检查 `enemies`/`bossTypes` 写法与命名。 |
| `石碑 ID 冲突，已跳过：x` | 换石碑 ID。 |
| `房间 ID 与已有房间冲突，已跳过：x` | 换房间 ID。 |
| `房间 x 的区域未定义：r，已回退` | 房间 `region` 拼错或区域被前面的冲突跳过了；补上 `regions` 或修正拼写。 |
| `房间 x 的音乐场景不存在：m，已改用 hub` | `music` 写了自己没注册的名字。 |
| `房间 x 引用了不存在的石碑：id` / `引用了未注册的敌人类型：t` | 石碑没在 `tablets` 登记，敌人没在 `enemies` 注册，或类型名拼错。 |
| `房间 x 的收集物 ID 无效或重复：id` / `收集物位置无效：id` | 残页/心核 `id` 为空或与别的物品（含原版）重名；`x/y` 不是数字。 |
| `房间 x 的首领类型未注册：t` | 忘了在 `bossTypes` 注册，或 `room.boss.type` 拼错；该房间的 `boss` 被置空。 |
| `房间 x 未提供 map 坐标，已自动排布至 [c, r]` | 只是提示；想固定位置就手写 `map`。 |
| `injectPortals 指向不存在的房间：x` | 键写错，或目标房间属于排序更靠后的 DLC。 |
| `房间 x 的入口指向不存在的房间 y，已移除` | 门的 `to` 写错，或目标房间因重名被跳过。 |
| `商店物品 ID 冲突，已跳过：x` | 换商品 `id`。 |

### 12.3 运行时问题

- **进了房间没怪/没首领**：看「加载提示」里是否有被跳过的生成点；确认类型名与注册键一致。
- **踩传送门没反应**：玩家必须站在地面/平台上；`to` 房间存在；目标房间的门 `id` 与 `t` 互相指认；如果出生就重叠在门里会被临时屏蔽，需要离开再回来；战斗期间不响应。
- **一进门就被传回去**：目标房间对应的门放在了出生点/落地碰撞处，或 `spawn` 落在门里；把 `spawn` 与门错开两格。
- **NPC 没反应**：`talk` 里抛异常的话，控制台会有 `[npc talk] id` 错误日志；用浏览器控制台查看，`try/catch` 自己检查字段。
- **首领出场后不动/无敌**：检查 `update` 是否处理了 `state === 'intro'` 并倒计时后 `setState(...)`、`touchEnabled = true`；检查 `checkPhase` 是否会让状态卡在 `'phase_tele'`/`'blink'` 等免疫状态。
- **首领被打死后没有奖励**：看 `reward` 字段拼写（`maxHp`、`shards`、`flag`/`flags`、`heal`、`title`、`desc`、`icon`、`color`、`kicker`、`onGrant`）。
- **自己改的地形没生效**：`paint` 指令必须是 5 元数组 `[字符, 列, 行, 宽, 高]`；边界行列自动是墙；检查是否被后面的 paint 覆盖了。
- **存档里残留了调试数据**：控制台执行 `localStorage.removeItem('xrc_save_v1')` 后重载即可新开局；只停用 DLC 不会清掉旧存档里的 `flags`。

---

## 13. 发布前自检清单

1. 每个文件 `node --check 文件名.js`（或浏览器控制台）无语法错误；所有脚本用 IIFE 包裹，没有泄漏全局变量。
2. 管理器里卡片显示正常：图标没变成空白、名称/版本/作者/简介/统计都对；「加载提示」面板不出现。
3. 从余烬站新入口出发，把每扇门、每条回程路都走一遍（包括从另一侧回来），确认没有卡门、没有掉进酸液拿不到的东西。
4. 每个房间：出生点不会立刻踩门/碰怪；长椅能存档；所有残页和心核都实际走得到；开关/闸门谜题用正常手段（不借助调试）能解。
5. 每个新敌人：能用鸣环打死（不会卡在墙里/掉出房间/无限蓄力）；接触伤害正常；掉碎片、有击杀音效；飞行怪不会穿进实心格。
6. 每个首领：两个阶段都能进入；所有招式都有可读的预警；`guardFront` 破绽期真的能掉血；死亡后奖励面板文案正确、音乐恢复、重进房间首领不再出现（`flags.bosses[type]` 生效）、读档后依然如此。
7. 停用本 DLC 后重载，原版流程（余烬站 NPC、地图、商店、存档）不受影响；重新启用后进度仍在。
8. 多文件 DLC：至少在干净存档下从标题一路打到最后一个房间，再读档复测一次。
9. 无 emoji、无外部图片/音频/网络请求——图标是纯 SVG 字符串，声音用内置音序器与音效。

---

## 14. 参考实现：《沉潮遗响》导读

`dlc/tidefall/` 是照本指南写的完整长篇，读它比读本文更快：

| 文件 | 内容 | 值得看的地方 |
| --- | --- | --- |
| `01-art.js` | 5 个 SVG 图标（`tide` `lantern` `bell` `conch` `salt`）、2 首配乐、2 个区域调色板。 | 24 格描边图标的画法；配乐的步进、持续音与音阶写法；区域调色板每个键的取色。 |
| `02-bestiary.js` | `TideLantern` 盐灯光珠水母（浮空、吐可击破光珠）、`SaltCrab` 盐壳蟹（蓄力冲锋、撞墙自晕）、`BossTideWarden` 盐壳守潮人·岬（地面 2 阶段）、`BossTideDrowned` 溺钟·涵（浮空 2 阶段）。 | 地面/飞行构造的 `y` 差异；状态机与 `stateT` 倒计时；`drawExtra` 的预警线与破绽提示；`guardFront` 与 `checkPhase`；`vBeam` / `hBeam` / `fireOrb` / `queueAdd` 的用法。 |
| `03-atlas.js` | 4 块石碑、2 名 NPC（守闸人·渡、拾贝人·螺）的多阶段对话、7 间屋子（旧闸、栈桥、暗渠、灯廊·口、守潮庭、灯芯井、旧仓）、两个首领房、旧仓的「鸣晶开闸」心核谜题、`injectPortals` 在余烬站高台开门、`hooks.onRoomEnter` 首次进入灯芯井的钟声提示。 | 房间布局与传送门坐标；顶部平台传送门与石碑的错位；`switchHints`；对话分支按 `flags.bosses` / `flags.switches` 切换；`reward.desc` 函数。 |

章节速查（按《沉潮遗响》实际数值）：

- 余烬站入口：注入 `hub` 的 `tidegate` 在 `{x:23, y:13, w:2, h:2}`，落在第 15 行的单向平台上（建议会二段跳再来），门上的字是「→ 旧闸」。
- 路线：旧闸 →（东）栈桥 →（南）灯廊·口；旧闸 →（跳上第 16 行平台，门在平台上）暗渠 →（东）灯廊·口；旧闸 →（西）暗渠 →（东）灯廊·口；灯廊·口 →（南）守潮庭 →（西）旧仓 /（南）灯芯井；灯芯井 →（西）退潮道回旧闸（单向捷径，落在旧闸西侧那扇通余烬站的门上）。除这扇单向捷径外，其余各门的 `id` 与 `t` 两两对应，可以对照着看它们怎么配平。
- 旧仓谜题：`s` 在第 13 行（列 19）的鸣晶开关，对应 `g` 在列 34 行 17~18 的竖闸；玩家站上第 14 行（列 12~17）的单向平台，朝右打一发鸣环穿过开关矩形即可开闸，进右侧小间拿心核。
- 两位首领的 `arena`/`trigger`/`gates` 写法见 8.2 的示例（`brine_b` 与 `brine_c`）；`brine_c` 的溺钟 `float: true, x: 24, y: 11`，即身体中心在第 11 行。

---

## 15. 兼容与数值备忘

- 引擎版本 `XRC.VERSION = '1.1.0'`；DLC 脚本无需处理加载顺序，但跨 DLC 引用（往别人的房间注门、用别人的敌人类型）只能在对方排序在前时生效。
- 房间尺寸范围 20~120 × 14~60 格；原版房间多为 44~48 × 24。相机在房间小于视口（1280×720，即 40×22.5 格）时会自动居中，所以小屋也要至少 20 格宽。
- 每个房间至多 1 个首领；首领 `hp` 由 cfg 决定，`room.boss` 里没有 `hp` 字段。
- 生命上限总上限 12；残页、心核、首领、石碑数量都会自动计入统计与图志，不需要改原版总数。
- 原版记谱人只认原版 12 枚残页；原版结局的完成度分母包含启用的 DLC 内容（`WD.TOTALS` 在 `finalize` 时重算）。
- 手柄/自定义键位：DLC 不需要关心按键，玩家用的交互键、攻击键都是引擎统一读取的；如果要在台词里提到按键，请用 `XRC.Input.keyLabel(XRC.Input.actionKeys('res')[0])` 这类写法动态取当前绑定，不要硬编码字母。
- 性能：碰撞箱风格渲染很轻，但注意别在 `update`/`drawExtra` 里每帧创建大量对象或每帧 `push` 无数弹幕/粒子；警报线、状态文字用简单矩形与 `fillText` 即可。弹幕在首领死亡时会被引擎清空，普通敌人死亡不会清空自己的弹幕，需要的话自行限制寿命 `life`。
- 无 emoji、无外部资源、无网络请求：图标写 SVG 路径，声音用内置音序器 + 音效名，文本随意。
