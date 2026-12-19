/* 沉潮遗响 · 卷三：潮图与残页
   —— 盐灯 记：七间屋子、两段支路、两块心核、两口首领，还有几个还留在潮里的旧人。
      地图摆成原版墟壤图志东侧的两列（6~7 列），从余烬站的平台上推门下去。
      运行方式：本文件末尾调用 XRC.DLC.register(def)，其余两卷把图标/音乐/敌人挂在 XRC.TideFall 上。 */
(function () {
  'use strict';
  const XRC = window.XRC;
  const TF = (XRC.TideFall = XRC.TideFall || {});

  /* ---------------- 小工具 ---------------- */
  /* 传送门：x/y/w/h 为图块坐标，y = floorRow - 2 → 门底正好贴着第 floorRow 行的顶面（地面或平台）。 */
  function P(id, x, floorRow, to, t, label) {
    return { id: id, x: x, y: floorRow - 2, w: 2, h: 2, to: to, t: t, label: label };
  }
  function enemy(t, x, y) { return { t: t, x: x, y: y }; }
  function npc(id, x, y, name, color, prompt, talk) {
    return { t: 'npc', id: id, x: x, y: y, name: name, color: color, prompt: prompt, talk: talk };
  }
  function tablet(id, x, y) { return { t: 'tablet', id: id, x: x, y: y }; }
  function note(id, x, y) { return { t: 'note', id: id, x: x, y: y }; }
  function heart(id, x, y) { return { t: 'heart', id: id, x: x, y: y }; }

  /* ---------------- 石碑 ---------------- */
  const TABLETS = {
    t_tide_c: {
      name: '暗渠刻石', color: '#58d6e0',
      lines: [
        '潮退七日，旧港始见。渡者记：栈桥承重，暗渠承影，皆可通灯廊。',
        '又记：盐灯以旧调为芯，灯灭则潮声不止。凡执鸣环者，可击灯下之珠，使水退而路开。',
        '渠底多盐壳蟹，遇人则横冲。避其锋，击其背，或引其撞墙，蟹自晕眩。'
      ]
    },
    t_brine_a: {
      name: '盐灯铭', color: '#ffcf8a',
      lines: [
        '盐下灯廊，旧时船工归港所经。每盏灯里封着一句没唱完的调子，船工说，灯亮着，人就认得回家的水路。',
        '后来码头沉了。调子还在灯里，只是再没有船来听。',
        '灯下有水母，名盐灯，喜吐光珠。光珠可击，击之得振频。'
      ]
    },
    t_brine_b: {
      name: '守潮人誓约', color: '#ffcf8a',
      lines: [
        '我名岬，自愿负盐壳为闸，潮不回则壳不卸。',
        '壳重百斤，心重千斤。若后来者见壳中潮心，请替我把它放回海里。',
        '滚壳之时壳护其前，绕后击之方中；壳翻之时，处处可击。'
      ]
    },
    t_brine_d: {
      name: '井底旧闻（残）', color: '#9ff2e2',
      lines: [
        '灯芯井底悬一钟，名曰涵。昔为归港之船报平安，声闻十里。',
        '潮水忽至，船沉港没，涵亦坠井。潮退之后，井中犹有钟声，一声，又一声，数十年未绝。',
        '守潮人欲碎其钟以免伤人。然钟不伤人，钟只是不肯停。',
        '（页脚有一行小字：旧仓的灯下压着开关，站上高台，朝灯打一发鸣环，闸就开了。）'
      ]
    }
  };

  /* ---------------- 两个还留在潮里的人 ---------------- */
  function talkDu(game, npcObj, room) {
    const flags = game.save.flags;
    const lines = [];
    const first = !flags.npc.tide_du;
    flags.npc.tide_du = true;
    const wardenDown = !!flags.bosses.boss_tide_warden;
    const drownedDown = !!flags.bosses.boss_tide_drowned;
    if (drownedDown) {
      lines.push('「听见了吗？钟声停了。几十年了，头一回这么安静。」');
      lines.push('「涵当年是给归港的船报平安的。船没了，它还在敲。你替它把最后一声敲完了，它该歇了。」');
      lines.push('「潮水退得很慢，这回是真的在退。灯廊的灯一盏盏自己亮起来，盐壳底下的旧路也露出来了。」');
      lines.push('「旧闸这扇门以后一直开着。井底退潮道直通回这儿，想回来看看就回来。」');
    } else if (wardenDown) {
      lines.push('「岬把壳卸了？我听见动静了，半边港都听见了。」');
      lines.push('「他背那副壳背了半辈子，我劝过，没用。现在倒好，睡得很沉。」');
      lines.push('「灯芯井在守潮庭东南面，从盐灯廊一直往下走。井底那口钟——涵——它吐出来的光珠，鸣环能打掉，别用脸去接。」');
      lines.push('「它砸下来的时候会掀两排浪，浪贴着地走，跳起来就躲开了。别慌，它只是不肯停，不是恨你。」');
    } else if (first) {
      lines.push('「哟，余烬站上头来的？那扇潮门多少年没人走过了。」');
      lines.push('「这儿是沉潮港的旧闸。潮水退了才能走动，涨潮的时候连石头都看不见。」');
      lines.push('「往东过栈桥能下盐下灯廊；中间那道矮台上有个暗渠的入口，拾贝的螺在上头守着一块刻石。」');
      lines.push('「灯廊深处有个守潮庭，岬守在那儿。他滚壳的时候正面撞不得，鸣环打过去也只会被盐壳弹开——绕到背后，或者等他撞累了壳翻开再打。」');
      lines.push('「先去碑上歇歇脚吧，就在我身后。潮里那些灯水母吐的珠子，鸣环一碰就碎。」');
    } else {
      lines.push('「还没过守潮庭？岬那人认死理，你当他是个闸就行——闸滚累了，总要歇的。」');
      lines.push('「歇的时候壳是翻开的，那时候往哪儿打都算数。他跳起来砸地会掀浪，记得跳。」');
      lines.push('「过了岬，往东南是灯芯井。井底那口钟叫涵，它不咬人，它只是不肯停。」');
    }
    if (first) game.saveGame();
    XRC.UI.openDialog({ name: npcObj.name, color: npcObj.color, icon: 'lantern', lines: lines });
  }

  function talkLuo(game, npcObj, room) {
    const flags = game.save.flags;
    const lines = [];
    const first = !flags.npc.tide_luo;
    flags.npc.tide_luo = true;
    const wardenDown = !!flags.bosses.boss_tide_warden;
    const drownedDown = !!flags.bosses.boss_tide_drowned;
    const gateOpen = !!flags.switches['brine_d:A'];
    if (drownedDown) {
      lines.push('「钟不响了。你听，暗渠里的水都不数拍子了。」');
      lines.push('「我在这儿捡了好多年的贝壳，每捡一枚，就听见涵在井底敲一声。今天捡的这几枚，是安静的。」');
      lines.push('「渡说灯廊的灯自己亮了。旧调子唱完了，灯也就该歇了。这枚最大的螺壳送你，放在耳边，能听见一点很轻的潮声。」');
    } else if (wardenDown) {
      lines.push('「守潮庭那边没动静了，是岬睡着了吧。」');
      lines.push('「涵还在敲。它敲一声，我手里这片螺就跟着震一下，震得人心口发闷。」');
      lines.push('「去灯芯井吧，顺着灯廊往下。它吐的光珠用鸣环打掉，别让它堵你的路。它不是坏东西，只是停不下来——你让它停，轻一点。」');
    } else if (first) {
      lines.push('「嘘——别踩着水。我在数潮水今天退到第几道石缝了。」');
      lines.push('「我叫螺，拾贝的。这些宝贝都是潮水搬来的：这片是旧港的螺，这片是灯廊的盐贝。」');
      lines.push('「盐下灯廊的灯，是用旧调子点的。调子没唱完，灯就一直亮着。你顺着灯往东南走，能走到守潮庭。」');
      lines.push('「对了，灯廊半道上有个旧仓，潮水搬空了，角落里还亮着一盏灯。仓门是闸的，开关在灯下面——站在对面那块高台上，朝灯打鸣环就成。」');
    } else if (gateOpen) {
      lines.push('「旧仓的闸开了？那盏灯终于有人管了。里头有颗心核，是潮水留下来的，拿去吧。」');
      lines.push('「守潮庭的岬可不好惹。他滚起来的时候别跟他顶，壳正面硬得很。」');
    } else {
      lines.push('「潮水退到第七道缝了。再退下去，旧仓的门就该露出来啦。」');
      lines.push('「旧仓在守潮庭西边。仓门开关在灯下头，站上对面那块高台，横着打一发鸣环，打中了灯就亮，闸就开。」');
      lines.push('「守潮庭的岬滚壳的时候，正面有盐壳护着；等壳翻开再打，事半功倍。」');
    }
    if (first) game.saveGame();
    XRC.UI.openDialog({ name: npcObj.name, color: npcObj.color, icon: 'conch', lines: lines });
  }

  /* ---------------- 房间 ---------------- */
  const ROOMS = {
    /* 沉潮港 · 旧闸 */
    tide_a: {
      name: '沉潮港 · 旧闸', short: '旧闸', sub: '退潮后才露出来的旧港闸口',
      region: 'tide', music: 'tide', map: [6, 1], w: 44, h: 24, spawn: { x: 5, y: 19 },
      paint: [
        ['#', 1, 19, 11, 4], ['#', 15, 19, 13, 4], ['#', 31, 19, 12, 4],
        ['#', 12, 22, 3, 1], ['~', 12, 21, 3, 1],
        ['#', 28, 22, 3, 1], ['~', 28, 21, 3, 1],
        ['=', 21, 16, 5, 1],
        ['C', 6, 18, 1, 1]
      ],
      portals: [
        P('w', 2, 19, 'hub', 'tidegate', '余烬站'),
        P('s', 21, 16, 'tide_c', 'n', '暗渠'),
        P('e', 40, 19, 'tide_b', 'w', '栈桥')
      ],
      spawns: [
        npc('du', 10.5, 19, '守闸人·渡', '#58d6e0', '问问旧闸的事', talkDu),
        enemy('saltcrab', 25, 19),
        enemy('saltcrab', 36, 19),
        enemy('lantern', 22, 12)
      ],
      items: [
        note('n_tide_a', 24.2, 14.7)
      ]
    },

    /* 沉潮港 · 栈桥 */
    tide_b: {
      name: '沉潮港 · 栈桥', short: '栈桥', sub: '架在潮沟上的旧木栈道',
      region: 'tide', music: 'tide', map: [7, 1], w: 44, h: 24, spawn: { x: 4, y: 19 },
      paint: [
        ['#', 1, 19, 10, 4], ['#', 15, 19, 20, 4], ['#', 39, 19, 4, 4],
        ['#', 11, 22, 3, 1], ['~', 11, 21, 3, 1],
        ['#', 35, 22, 3, 1], ['~', 35, 21, 3, 1],
        ['=', 7, 15, 6, 1], ['=', 17, 12, 6, 1], ['=', 28, 15, 6, 1]
      ],
      portals: [
        P('w', 2, 19, 'tide_a', 'e', '旧闸'),
        P('s', 24, 19, 'brine_a', 'n', '盐下灯廊')
      ],
      spawns: [
        enemy('saltcrab', 19, 19),
        enemy('saltcrab', 30, 19),
        enemy('lantern', 20, 9),
        enemy('lantern', 31, 12)
      ],
      items: [
        note('n_tide_b', 19.5, 10.7)
      ]
    },

    /* 沉潮港 · 暗渠 */
    tide_c: {
      name: '沉潮港 · 暗渠', short: '暗渠', sub: '水声在石缝里数着拍子',
      region: 'tide', music: 'tide', map: [6, 2], w: 44, h: 24, spawn: { x: 24, y: 19 },
      paint: [
        ['#', 1, 19, 13, 4], ['#', 17, 19, 26, 4],
        ['#', 14, 22, 3, 1], ['~', 14, 21, 3, 1],
        ['#', 17, 4, 8, 1],
        ['=', 13, 15, 6, 1], ['=', 25, 15, 5, 1],
        ['C', 22, 18, 1, 1]
      ],
      portals: [
        P('n', 20, 4, 'tide_a', 's', '旧闸'),
        P('e', 40, 19, 'brine_a', 'w', '灯廊·口')
      ],
      spawns: [
        enemy('saltcrab', 8, 19),
        enemy('saltcrab', 27, 19),
        enemy('lantern', 12, 12),
        enemy('lantern', 28, 11),
        tablet('t_tide_c', 30, 19),
        npc('luo', 34.5, 19, '拾贝人·螺', '#ffcf8a', '和螺说说话', talkLuo)
      ],
      items: [
        note('n_tide_c', 14.5, 13.7)
      ]
    },

    /* 盐下灯廊 · 口 */
    brine_a: {
      name: '盐下灯廊 · 口', short: '灯廊·口', sub: '盐晶灯一盏一盏亮下去',
      region: 'brine', music: 'brine', map: [7, 2], w: 44, h: 24, spawn: { x: 4, y: 19 },
      paint: [
        ['#', 1, 19, 42, 4],
        ['#', 21, 4, 7, 1],
        ['=', 9, 15, 5, 1], ['=', 17, 12, 5, 1], ['=', 28, 15, 5, 1], ['=', 35, 12, 6, 1],
        ['C', 6, 18, 1, 1]
      ],
      portals: [
        P('n', 24, 4, 'tide_b', 's', '潮上栈桥'),
        P('w', 2, 19, 'tide_c', 'e', '暗渠'),
        P('s', 33, 19, 'brine_b', 'n', '守潮庭')
      ],
      spawns: [
        enemy('saltcrab', 12, 19),
        enemy('saltcrab', 38, 19),
        enemy('lantern', 12, 12),
        enemy('lantern', 37, 9),
        tablet('t_brine_a', 29, 19)
      ],
      items: [
        note('n_brine_a', 19, 10.7)
      ]
    },

    /* 盐下灯廊 · 守潮庭（首领：盐壳守潮人 · 岬） */
    brine_b: {
      name: '盐下灯廊 · 守潮庭', short: '守潮庭', sub: '盐壳守潮人·岬 守在闸前',
      region: 'brine', music: 'brine', map: [7, 3], w: 48, h: 24, spawn: { x: 23.5, y: 4 },
      paint: [
        ['#', 1, 19, 46, 4],
        ['#', 21, 4, 7, 1],
        ['=', 4, 15, 4, 1], ['=', 39, 15, 4, 1]
      ],
      portals: [
        P('n', 21, 4, 'brine_a', 's', '灯廊·口'),
        P('w', 2, 19, 'brine_d', 'w', '旧仓'),
        P('s', 44, 19, 'brine_c', 'n', '灯芯井')
      ],
      spawns: [
        tablet('t_brine_b', 25.5, 4)
      ],
      boss: {
        type: 'boss_tide_warden', x: 24, y: 19, float: false,
        name: '盐壳守潮人 · 岬', color: '#ffcf8a', phases: 2,
        mapName: '守潮人', mapDone: '守潮人已眠',
        arena: { x1: 11, x2: 35, floor: 19 },
        trigger: { x: 11, y: 8, w: 25, h: 11 },
        gates: [{ x: 9, y: 1, w: 1, h: 18 }, { x: 37, y: 1, w: 1, h: 18 }],
        reward: {
          kicker: '潮汐印记', title: '盐壳下的潮心', icon: 'tide', color: '#58d6e0',
          maxHp: 1, shards: 25, heal: true, flags: { tideWardenDown: true },
          desc: function (game, boss, save) {
            return '守潮人卸下了背了半辈子的盐壳。生命上限提升至 ' + save.maxHp + '，潮水退去后的路已经让开。';
          }
        }
      }
    },

    /* 盐下灯廊 · 灯芯井（首领：溺钟 · 涵） */
    brine_c: {
      name: '盐下灯廊 · 灯芯井', short: '灯芯井', sub: '井底悬着一口不肯停的钟',
      region: 'brine', music: 'brine', map: [7, 4], w: 48, h: 24, spawn: { x: 23.5, y: 4 },
      paint: [
        ['#', 1, 19, 46, 4],
        ['#', 21, 4, 7, 1]
      ],
      portals: [
        P('n', 24, 4, 'brine_b', 's', '守潮庭'),
        P('w', 2, 19, 'tide_a', 'w', '退潮道 · 旧闸')
      ],
      spawns: [],
      boss: {
        type: 'boss_tide_drowned', x: 24, y: 11, float: true,
        name: '溺钟 · 涵', color: '#9ff2e2', phases: 2,
        mapName: '溺钟', mapDone: '溺钟止息',
        arena: { x1: 8, x2: 39, floor: 19 },
        trigger: { x: 9, y: 8, w: 30, h: 11 },
        gates: [{ x: 7, y: 1, w: 1, h: 18 }, { x: 40, y: 1, w: 1, h: 18 }],
        reward: {
          kicker: '沉潮终章', title: '溺钟止息', icon: 'bell', color: '#9ff2e2',
          maxHp: 1, shards: 40, heal: true, flags: { tideDrownedDown: true },
          desc: function (game, boss, save) {
            return '涵把最后一声敲完了。生命上限提升至 ' + save.maxHp + '，沉潮港的潮声终于归于平静。';
          }
        }
      }
    },

    /* 盐下灯廊 · 旧仓（鸣晶开关 + 闸门 + 心核） */
    brine_d: {
      name: '盐下灯廊 · 旧仓', short: '旧仓', sub: '潮水搬空了的盐仓，角落里还亮着一盏灯',
      region: 'brine', music: 'brine', map: [6, 3], w: 44, h: 24, spawn: { x: 4, y: 19 },
      paint: [
        ['#', 1, 19, 42, 4],
        ['#', 34, 14, 1, 3],
        ['g', 34, 17, 1, 2],
        ['#', 35, 14, 8, 1],
        ['=', 12, 14, 6, 1],
        ['=', 22, 15, 5, 1],
        ['s', 19, 13, 1, 1],
        ['C', 5, 18, 1, 1]
      ],
      switchHints: { 'brine_d:A': '盐灯亮起 · 旧仓闸门开启' },
      portals: [
        P('w', 2, 19, 'brine_b', 'w', '守潮庭')
      ],
      spawns: [
        tablet('t_brine_d', 9, 19),
        enemy('saltcrab', 24, 19),
        enemy('lantern', 18, 12),
        enemy('lantern', 30, 11)
      ],
      items: [
        note('n_brine_d', 24, 13.7),
        heart('h_brine_d', 38.5, 17.6)
      ]
    }
  };

  /* ---------------- 注册 ---------------- */
  XRC.DLC.register({
    id: 'tidefall',
    name: '沉潮遗响',
    author: '盐灯',
    version: '1.0.0',
    game: 'xrc ≥ 1.1',
    icon: 'tide',
    color: '#58d6e0',
    description: '给墟壤补一段退潮时才想起来的旧事：一座沉了一半的旧港、两盏没吹灭的灯，和一口不肯停的钟。两片新区域、七间屋子、两位首领、四块石碑与几页残页。建议先学会登云（二段跳）再去余烬站的高台。',
    regions: TF.regions,
    music: TF.music,
    icons: TF.icons,
    enemies: TF.enemies,
    bossTypes: TF.bossTypes,
    tablets: TABLETS,
    rooms: ROOMS,
    roomOrder: ['tide_a', 'tide_b', 'tide_c', 'brine_a', 'brine_b', 'brine_c', 'brine_d'],
    injectPortals: {
      hub: [{ id: 'tidegate', x: 23, y: 13, w: 2, h: 2, to: 'tide_a', t: 'w', label: '沉潮遗响' }]
    },
    hooks: {
      onRoomEnter: function (game, room) {
        if (!room || !room.def || room.def.dlc !== 'tidefall') return;
        if (room.id === 'brine_c' && !game.save.flags.npc.tideWarn) {
          game.save.flags.npc.tideWarn = true;
          XRC.UI.toast('井底传来一声很慢的钟响', 'bell', '#9ff2e2');
        }
      }
    }
  });
})();
