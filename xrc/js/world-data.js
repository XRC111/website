(function () {
  'use strict';
  const XRC = (window.XRC = window.XRC || {});

  /* ---------------- Palettes & regions ---------------- */
  const BIOMES = {
    hub: {
      name: '余烬站', bg0: '#0b0f17', bg1: '#141b28', far: '#1a2436', near: '#243149',
      tileFill: '#1b2537', tileLine: '#4a6692', tileTop: '#f0b85a', accent: '#f0b85a', accent2: '#ffd37a',
      hazard: '#ff5a68', acid: '#ff9a3d', portal: '#ffd37a', playerGlow: '#6fe6ff'
    },
    moss: {
      name: '苔语回廊', bg0: '#09120f', bg1: '#10201a', far: '#13251f', near: '#1b352b',
      tileFill: '#173028', tileLine: '#3f7c60', tileTop: '#62d68d', accent: '#7ee08c', accent2: '#c4f5c9',
      hazard: '#ff5c6c', acid: '#ff9a3d', portal: '#7ee08c', playerGlow: '#6fe6ff'
    },
    fungal: {
      name: '锈菌窖', bg0: '#120f0a', bg1: '#1e1810', far: '#281f13', near: '#3a2d1a',
      tileFill: '#2a2117', tileLine: '#8a6c35', tileTop: '#e0ad4a', accent: '#e6b24c', accent2: '#ffd78a',
      hazard: '#ff5c5c', acid: '#ff9a3d', portal: '#e6b24c', playerGlow: '#6fe6ff'
    },
    crystal: {
      name: '琉璃矿脉', bg0: '#090e1d', bg1: '#111a33', far: '#192548', near: '#26366b',
      tileFill: '#1c2a55', tileLine: '#5279d6', tileTop: '#6fe6ff', accent: '#6fe6ff', accent2: '#ff6bd6',
      hazard: '#ff4d7a', acid: '#ff9a3d', portal: '#6fe6ff', playerGlow: '#6fe6ff'
    },
    city: {
      name: '沉钟城', bg0: '#0a111e', bg1: '#101c30', far: '#15243e', near: '#1f3456',
      tileFill: '#1b2b48', tileLine: '#4a70b0', tileTop: '#7fb2ff', accent: '#8bb8ff', accent2: '#e3b35c',
      hazard: '#ff5b6e', acid: '#ff9a3d', portal: '#8bb8ff', playerGlow: '#6fe6ff'
    },
    sanctum: {
      name: '回声圣所', bg0: '#100c1c', bg1: '#1a122c', far: '#231936', near: '#33234d',
      tileFill: '#291d43', tileLine: '#7758b8', tileTop: '#c197ff', accent: '#c197ff', accent2: '#ffd37a',
      hazard: '#ff5f8f', acid: '#ff9a3d', portal: '#c197ff', playerGlow: '#6fe6ff'
    },
    deep: {
      name: '深壤', bg0: '#0e090d', bg1: '#190d14', far: '#23121a', near: '#341b25',
      tileFill: '#29161d', tileLine: '#8a4352', tileTop: '#ff7c8c', accent: '#ff7c8c', accent2: '#56d6c2',
      hazard: '#ff4d5f', acid: '#ff9a3d', portal: '#ff7c8c', playerGlow: '#6fe6ff'
    },
    abyss: {
      name: '无光基座', bg0: '#080a12', bg1: '#10131f', far: '#161b2d', near: '#232a42',
      tileFill: '#1d2336', tileLine: '#6676a8', tileTop: '#e8eeff', accent: '#e8eeff', accent2: '#ffd37a',
      hazard: '#ff586c', acid: '#ff9a3d', portal: '#e8eeff', playerGlow: '#6fe6ff'
    }
  };

  const REGIONS = {
    hub: { name: '余烬站', color: '#f0b85a' },
    moss: { name: '苔语回廊', color: '#7ee08c' },
    fungal: { name: '锈菌窖', color: '#e6b24c' },
    crystal: { name: '琉璃矿脉', color: '#6fe6ff' },
    city: { name: '沉钟城', color: '#8bb8ff' },
    sanctum: { name: '回声圣所', color: '#c197ff' },
    deep: { name: '深壤', color: '#ff7c8c' },
    abyss: { name: '无光基座', color: '#e8eeff' }
  };

  const MAP_COLS = 6;
  const MAP_ROWS = 5;

  /* ---------------- Helpers ---------------- */
  function portal(id, x, floorRow, to, t, label) {
    return { id, x, y: floorRow - 2, w: 2, h: 2, to, t, label };
  }
  function enemy(t, x, y) { return { t, x, y }; }
  function npc(id, x, y, name, color) { return { t: 'npc', id, x, y, name, color }; }
  function board(x, y) { return { t: 'board', x, y }; }
  function tablet(id, x, y) { return { t: 'tablet', id, x, y }; }
  function note(id, x, y) { return { t: 'note', id, x, y }; }
  function heart(id, x, y) { return { t: 'heart', id, x, y }; }

  /* ---------------- Texts ---------------- */
  const TABLETS = {
    t_moss_c: {
      name: '苔下刻痕', color: '#7ee08c',
      lines: [
        '旧日的鸣国以钟声丈量昼夜。三座守钟者分守苔庭、锈窖与琉璃之巅，各自保管一枚钟芯。',
        '后来钟声停了。苔藓先于遗忘覆盖了这里，只有甲卫仍按着旧日的节拍巡行。'
      ]
    },
    t_city_a: {
      name: '沉钟城记', color: '#8bb8ff',
      lines: [
        '钟楼里的铎曾是王的仪仗。王离去后，他把自己锁进钟楼，等待一个能让他再次鸣响的人。',
        '旁注：有些琉璃墙并非为了阻挡，而是为了被一击正确地击碎。'
      ]
    },
    t_sanctum_a: {
      name: '记谱人的札记', color: '#c197ff',
      lines: [
        '记谱人把未能唱出的音节封进琉璃匣，散放在墟壤各处。集齐十二枚，寂钟的余韵才会完整。',
        '他说，缺席的音符并不悲伤，它们只是在等下一双手。'
      ]
    },
    t_sanctum_b: {
      name: '内殿铭文', color: '#c197ff',
      lines: [
        '寂钟并非乐器，而是一道门。三枚钟芯并列之时，无光基座上的封印才会承认来者。',
        '门后没有王座，只有一口吞下过所有回声的钟。'
      ]
    },
    t_deep_a: {
      name: '深壤拾遗', color: '#ff7c8c',
      lines: [
        '深壤的织母以回声为食。她不憎恨来者，只是饥饿。',
        '若你听见头顶有丝线摩擦的声音，请把鸣环留在手里。'
      ]
    },
    t_abyss_a: {
      name: '基座铭文', color: '#e8eeff',
      lines: [
        '三芯并列，门始回应。门后之钟会模仿你的节拍——让它听见自己的声音。',
        '鸣环归于手中之时，振频才会真正属于你。'
      ]
    }
  };

  const CORE_NAMES = { moss: '苔芯', fungal: '菌芯', crystal: '晶芯' };

  const SHOP_ITEMS = [
    { id: 'magnet', icon: 'magnet', name: '引音磁芯', cost: 35, desc: '拾取范围扩大，音屑会主动飞向你。' },
    { id: 'stabilizer', icon: 'stabilizer', name: '稳频环', cost: 65, desc: '命中与接环获得的振频提升 25%。' },
    { id: 'atlas', icon: 'atlas', name: '遗图拓片', cost: 45, desc: '在墟壤图志上标出所有未探明的房间轮廓。' },
    { id: 'chamber', icon: 'chamber', name: '厚鸣腔', cost: 85, desc: '鸣腔扩容：生命上限永久提升 1 点。' }
  ];

  /* ---------------- Rooms ---------------- */
  const ROOMS = {

    hub: {
      id: 'hub', name: '余烬站', short: '余烬站', region: 'hub', music: 'hub', map: [2, 1],
      sub: '最后仍亮着灯的驿站', w: 48, h: 24,
      spawn: { x: 9.5, y: 20 },
      paint: [
        ['#', 1, 20, 46, 3],
        ['=', 30, 12, 6, 1], ['=', 8, 14, 6, 1], ['=', 20, 15, 7, 1], ['=', 39, 16, 5, 1],
        ['C', 7, 19, 1, 1]
      ],
      portals: [
        portal('w', 2, 20, 'moss_a', 'e', '苔语回廊'),
        portal('e', 44, 20, 'fungal_a', 'w', '锈菌窖'),
        portal('s', 36, 20, 'city_a', 'n', '沉钟城')
      ],
      spawns: [
        npc('merchant', 12.5, 20, '调律师·算', '#e6b24c'),
        npc('keeper', 17.5, 20, '守灯人·砾', '#f0b85a'),
        board(24.5, 20)
      ],
      items: []
    },

    moss_a: {
      id: 'moss_a', name: '苔语回廊 · 东', short: '苔廊·东', region: 'moss', music: 'moss', map: [1, 1],
      sub: '余烬站以西，苔藓覆过旧日节拍', w: 44, h: 24,
      spawn: { x: 38, y: 19 },
      paint: [
        ['#', 1, 19, 27, 4], ['#', 33, 19, 10, 4],
        ['#', 28, 22, 5, 1], ['^', 28, 21, 5, 1],
        ['=', 29, 17, 3, 1], ['=', 34, 15, 7, 1], ['=', 8, 15, 7, 1], ['=', 20, 12, 7, 1]
      ],
      portals: [
        portal('e', 40, 19, 'hub', 'w', '余烬站'),
        portal('s', 17, 19, 'moss_b', 'n', '苔语回廊·深')
      ],
      spawns: [
        enemy('crawler', 6, 19), enemy('crawler', 24, 19), enemy('crawler', 36, 19),
        enemy('spitter', 11, 15)
      ],
      items: [note('n_moss_a', 22.5, 10.7)]
    },

    moss_b: {
      id: 'moss_b', name: '苔语回廊 · 深', short: '苔廊·深', region: 'moss', music: 'moss', map: [1, 2],
      sub: '守钟者·蘅 仍在巡行', w: 44, h: 24,
      spawn: { x: 18.5, y: 4 },
      paint: [
        ['#', 1, 19, 4, 4], ['#', 12, 19, 31, 4],
        ['#', 5, 22, 7, 1], ['^', 5, 21, 7, 1],
        ['#', 15, 4, 9, 1],
        ['=', 17, 17, 5, 1], ['=', 30, 17, 5, 1]
      ],
      portals: [
        portal('n', 18, 4, 'moss_a', 's', '苔语回廊·东'),
        portal('w', 2, 19, 'moss_c', 'e', '苔语回廊·根窖'),
        portal('e', 40, 19, 'city_a', 'w', '沉钟城·外环')
      ],
      spawns: [],
      items: [],
      boss: {
        type: 'boss_moss', x: 26, y: 19, float: false, name: '苔甲卫 · 蘅', color: '#7ee08c',
        arena: { x1: 14, x2: 39, floor: 19 },
        trigger: { x: 14, y: 8, w: 25, h: 11 },
        gates: [{ x: 13, y: 1, w: 1, h: 18 }, { x: 39, y: 1, w: 1, h: 18 }]
      }
    },

    moss_c: {
      id: 'moss_c', name: '苔语回廊 · 根窖', short: '根窖', region: 'moss', music: 'moss', map: [0, 2],
      sub: '被根须封存的余音', w: 44, h: 24,
      spawn: { x: 38, y: 19 },
      paint: [
        ['#', 1, 19, 28, 4], ['#', 36, 19, 7, 4],
        ['#', 29, 22, 7, 1], ['^', 29, 21, 7, 1],
        ['=', 21, 17, 5, 1], ['=', 14, 15, 5, 1], ['=', 7, 13, 6, 1]
      ],
      portals: [portal('e', 40, 19, 'moss_b', 'w', '苔语回廊·深')],
      spawns: [
        enemy('crawler', 12, 19), enemy('crawler', 38, 19),
        enemy('spitter', 25, 19), enemy('spitter', 16, 15),
        tablet('t_moss_c', 5, 19)
      ],
      items: [heart('h_moss_c', 10, 11.8)]
    },

    fungal_a: {
      id: 'fungal_a', name: '锈菌窖 · 口', short: '锈窖·口', region: 'fungal', music: 'fungal', map: [3, 1],
      sub: '酸池上的孢子云', w: 44, h: 24,
      spawn: { x: 4, y: 19 },
      paint: [
        ['#', 1, 19, 11, 4], ['#', 16, 19, 11, 4], ['#', 31, 19, 12, 4],
        ['#', 12, 22, 4, 1], ['~', 12, 21, 4, 1],
        ['#', 27, 22, 4, 1], ['~', 27, 21, 4, 1],
        ['=', 8, 15, 6, 1], ['=', 18, 12, 7, 1], ['=', 33, 15, 6, 1]
      ],
      portals: [
        portal('w', 2, 19, 'hub', 'e', '余烬站'),
        portal('s', 19, 19, 'fungal_b', 'n', '锈菌窖·腹'),
        portal('e', 40, 19, 'fungal_c', 'w', '锈菌窖·梢')
      ],
      spawns: [
        enemy('spitter', 7, 19), enemy('hopper', 23, 19),
        enemy('spitter', 35, 15), enemy('hopper', 38, 19)
      ],
      items: [note('n_fungal_a', 21, 10.7)]
    },

    fungal_b: {
      id: 'fungal_b', name: '锈菌窖 · 腹', short: '锈窖·腹', region: 'fungal', music: 'fungal', map: [3, 2],
      sub: '霉冠母的温床', w: 44, h: 24,
      spawn: { x: 18.5, y: 4 },
      paint: [
        ['#', 1, 19, 42, 4],
        ['#', 15, 4, 11, 1],
        ['=', 12, 17, 4, 1], ['=', 29, 17, 4, 1],
        ['=', 33, 15, 4, 1], ['=', 25, 11, 4, 1], ['=', 26, 7, 4, 1]
      ],
      portals: [portal('n', 18, 4, 'fungal_a', 's', '锈菌窖·口')],
      spawns: [],
      items: [],
      boss: {
        type: 'boss_fungal', x: 22, y: 10, float: true, name: '霉冠母', color: '#e6b24c',
        arena: { x1: 2, x2: 42, floor: 19 },
        trigger: { x: 4, y: 9, w: 36, h: 10 },
        gates: []
      }
    },

    fungal_c: {
      id: 'fungal_c', name: '锈菌窖 · 梢', short: '锈窖·梢', region: 'fungal', music: 'fungal', map: [4, 1],
      sub: '通往高处与圣所的路口', w: 44, h: 24,
      spawn: { x: 4, y: 19 },
      paint: [
        ['#', 1, 19, 42, 4],
        ['#', 26, 5, 7, 1],
        ['=', 5, 15, 4, 1], ['=', 10, 15, 4, 1], ['=', 16, 11, 4, 1], ['=', 22, 7, 4, 1],
        ['C', 36, 18, 1, 1]
      ],
      portals: [
        portal('w', 2, 19, 'fungal_a', 'e', '锈菌窖·口'),
        portal('n', 28, 5, 'crystal_a', 's', '琉璃矿脉·下层'),
        portal('e', 40, 19, 'sanctum_a', 'w', '回声圣所·外庭')
      ],
      spawns: [
        enemy('hopper', 22, 19), enemy('crawler', 15, 19), enemy('drone', 20, 10)
      ],
      items: [note('n_fungal_c', 6.5, 13.9)]
    },

    crystal_a: {
      id: 'crystal_a', name: '琉璃矿脉 · 下层', short: '琉璃·下', region: 'crystal', music: 'crystal', map: [4, 0],
      sub: '需要二段腾跃才能攀上的晶阶', w: 44, h: 24,
      spawn: { x: 38, y: 19 },
      paint: [
        ['#', 1, 19, 42, 4],
        ['g', 11, 1, 2, 18],
        ['#', 2, 5, 8, 1],
        ['=', 18, 15, 4, 1], ['=', 32, 15, 4, 1], ['=', 37, 11, 4, 1],
        ['=', 4, 16, 4, 1], ['=', 3, 12, 4, 1], ['=', 5, 8, 4, 1],
        ['s', 38, 10, 1, 1],
        ['C', 28, 18, 1, 1]
      ],
      portals: [
        portal('s', 38, 19, 'fungal_c', 'n', '锈菌窖·梢'),
        portal('w', 2, 5, 'crystal_b', 'e', '琉璃矿脉·峰')
      ],
      spawns: [
        enemy('crawler', 18, 19), enemy('drone', 23, 11), enemy('sentry', 31, 9)
      ],
      items: [
        note('n_crystal_a', 33.5, 14.2),
        heart('h_crystal_a', 5.5, 18.0)
      ],
      switchHints: { 'crystal_a:A': '鸣晶已响应 · 琉璃闸门开启' }
    },

    crystal_b: {
      id: 'crystal_b', name: '琉璃矿脉 · 峰', short: '琉璃·峰', region: 'crystal', music: 'crystal', map: [3, 0],
      sub: '晶棱守卫守在折光之顶', w: 44, h: 24,
      spawn: { x: 40, y: 19 },
      paint: [
        ['#', 1, 19, 42, 4],
        ['=', 8, 17, 4, 1], ['=', 29, 17, 4, 1], ['=', 26, 15, 4, 1], ['=', 18, 11, 5, 1]
      ],
      portals: [portal('e', 40, 19, 'crystal_a', 'w', '琉璃矿脉·下层')],
      spawns: [],
      items: [note('n_crystal_b', 20, 10.0)],
      boss: {
        type: 'boss_crystal', x: 22, y: 11, float: true, name: '晶棱守卫', color: '#6fe6ff',
        arena: { x1: 2, x2: 38, floor: 19 },
        trigger: { x: 4, y: 8, w: 31, h: 11 },
        gates: [{ x: 38, y: 1, w: 1, h: 18 }]
      }
    },

    city_a: {
      id: 'city_a', name: '沉钟城 · 外环', short: '沉钟·外', region: 'city', music: 'city', map: [2, 2],
      sub: '雨声早已停了，钟楼还在等', w: 48, h: 24,
      spawn: { x: 13.5, y: 19 },
      paint: [
        ['#', 1, 19, 46, 4],
        ['=', 16, 13, 6, 1], ['=', 31, 16, 5, 1], ['=', 6, 17, 5, 1],
        ['#', 36, 15, 8, 1],
        ['B', 37, 16, 1, 3],
        ['#', 43, 16, 1, 3],
        ['C', 29, 18, 1, 1]
      ],
      portals: [
        portal('w', 2, 19, 'moss_b', 'e', '苔语回廊·深'),
        portal('n', 12, 19, 'hub', 's', '余烬站'),
        portal('s', 22, 19, 'city_b', 'n', '沉钟城·钟楼')
      ],
      spawns: [
        enemy('spitter', 8, 17), enemy('shield', 18, 19),
        enemy('drone', 28, 11), enemy('crawler', 34, 19),
        tablet('t_city_a', 41, 19)
      ],
      items: [note('n_city_a', 39.5, 17.9)]
    },

    city_b: {
      id: 'city_b', name: '沉钟城 · 钟楼', short: '沉钟·钟', region: 'city', music: 'city', map: [2, 3],
      sub: '钟卫·铎 与他的最后礼仪', w: 44, h: 24,
      spawn: { x: 7, y: 19 },
      paint: [
        ['#', 1, 19, 42, 4],
        ['=', 18, 17, 5, 1], ['=', 33, 17, 5, 1], ['=', 25, 14, 5, 1]
      ],
      portals: [
        portal('w', 2, 19, 'deep_a', 'e', '深壤·坠道'),
        portal('n', 6, 19, 'city_a', 's', '沉钟城·外环'),
        portal('s', 10, 19, 'abyss_a', 'n', '无光基座')
      ],
      spawns: [],
      items: [note('n_city_b', 27, 12.8)],
      boss: {
        type: 'boss_city', x: 28, y: 19, float: false, name: '钟卫 · 铎', color: '#8bb8ff',
        arena: { x1: 14, x2: 43, floor: 19 },
        trigger: { x: 15, y: 8, w: 26, h: 11 },
        gates: [{ x: 13, y: 1, w: 1, h: 18 }]
      }
    },

    sanctum_a: {
      id: 'sanctum_a', name: '回声圣所 · 外庭', short: '圣所·庭', region: 'sanctum', music: 'sanctum', map: [5, 1],
      sub: '记谱人仍在清点缺席的音符', w: 44, h: 24,
      spawn: { x: 4, y: 19 },
      paint: [
        ['#', 1, 19, 42, 4],
        ['=', 7, 15, 5, 1], ['=', 24, 15, 5, 1], ['=', 18, 11, 5, 1],
        ['t', 20, 10, 1, 1],
        ['#', 36, 15, 7, 1],
        ['h', 36, 16, 2, 3]
      ],
      portals: [
        portal('w', 2, 19, 'fungal_c', 'e', '锈菌窖·梢'),
        portal('s', 40, 19, 'sanctum_b', 'n', '回声圣所·内殿')
      ],
      spawns: [
        enemy('drone', 14, 8), enemy('sentry', 32, 10),
        npc('scribe', 29.5, 19, '记谱人·弦', '#c197ff'),
        tablet('t_sanctum_a', 13, 19)
      ],
      items: [note('n_sanctum_a', 9, 13.8)],
      switchHints: { 'sanctum_a:B': '鸣晶已响应 · 圣所侧门开启' }
    },

    sanctum_b: {
      id: 'sanctum_b', name: '回声圣所 · 内殿', short: '圣所·殿', region: 'sanctum', music: 'sanctum', map: [5, 2],
      sub: '被琉璃封存的音节与心核', w: 44, h: 24,
      spawn: { x: 4, y: 19 },
      paint: [
        ['#', 1, 19, 13, 4], ['#', 19, 19, 24, 4],
        ['#', 14, 22, 5, 1], ['~', 14, 21, 5, 1],
        ['=', 15, 17, 2, 1],
        ['=', 5, 16, 5, 1], ['=', 22, 15, 4, 1], ['=', 22, 11, 6, 1],
        ['#', 33, 15, 10, 1],
        ['B', 33, 16, 2, 3]
      ],
      portals: [portal('n', 2, 19, 'sanctum_a', 's', '回声圣所·外庭')],
      spawns: [
        enemy('spitter', 7, 16), enemy('drone', 20, 9), enemy('shadow', 27, 19),
        tablet('t_sanctum_b', 10, 19)
      ],
      items: [
        note('n_sanctum_b1', 24.5, 10.0),
        note('n_sanctum_b2', 40.5, 17.9),
        heart('h_sanctum_b', 37.5, 17.9)
      ]
    },

    deep_a: {
      id: 'deep_a', name: '深壤 · 坠道', short: '深壤·道', region: 'deep', music: 'deep', map: [1, 3],
      sub: '丝线在头顶摩擦', w: 36, h: 30,
      spawn: { x: 30, y: 6 },
      paint: [
        ['#', 1, 26, 34, 3],
        ['#', 1, 6, 10, 1], ['#', 21, 6, 14, 1],
        ['=', 13, 10, 6, 1], ['=', 19, 14, 6, 1], ['=', 9, 18, 7, 1], ['=', 19, 22, 7, 1],
        ['^', 7, 25, 4, 1], ['^', 27, 25, 3, 1]
      ],
      portals: [
        portal('e', 30, 6, 'city_b', 'w', '沉钟城·钟楼'),
        portal('s', 17, 26, 'deep_b', 'n', '深壤·织巢')
      ],
      spawns: [
        enemy('spitter', 12, 18), enemy('drone', 22, 11), enemy('shadow', 22, 26),
        tablet('t_deep_a', 3.5, 6)
      ],
      items: [note('n_deep_a', 8, 4.8)]
    },

    deep_b: {
      id: 'deep_b', name: '深壤 · 织巢', short: '深壤·巢', region: 'deep', music: 'deep', map: [1, 4],
      sub: '深壤织母以回声为食', w: 44, h: 24,
      spawn: { x: 4, y: 19 },
      paint: [
        ['#', 1, 19, 42, 4],
        ['=', 13, 17, 5, 1], ['=', 31, 17, 5, 1], ['=', 22, 13, 5, 1]
      ],
      portals: [portal('n', 4, 19, 'deep_a', 's', '深壤·坠道')],
      spawns: [],
      items: [note('n_deep_b', 24, 11.8)],
      boss: {
        type: 'boss_deep', x: 27, y: 19, float: false, name: '深壤织母', color: '#ff7c8c',
        arena: { x1: 9, x2: 43, floor: 19 },
        trigger: { x: 10, y: 8, w: 32, h: 11 },
        gates: [{ x: 8, y: 1, w: 1, h: 18 }]
      }
    },

    abyss_a: {
      id: 'abyss_a', name: '无光基座 · 前庭', short: '基座·庭', region: 'abyss', music: 'abyss', map: [2, 4],
      sub: '三芯并列，门始回应', w: 44, h: 24,
      spawn: { x: 5, y: 19 },
      paint: [
        ['#', 1, 19, 42, 4],
        ['F', 24, 1, 2, 18],
        ['C', 10, 18, 1, 1]
      ],
      portals: [
        portal('n', 4, 19, 'city_b', 's', '沉钟城·钟楼'),
        portal('e', 40, 19, 'abyss_b', 'w', '寂钟之座')
      ],
      spawns: [
        enemy('shadow', 20, 19), enemy('drone', 14, 10),
        tablet('t_abyss_a', 16, 19)
      ],
      items: []
    },

    abyss_b: {
      id: 'abyss_b', name: '寂钟之座', short: '寂钟座', region: 'abyss', music: 'abyss', map: [3, 4],
      sub: '门后只有一口吞下所有回声的钟', w: 44, h: 24,
      spawn: { x: 4, y: 19 },
      paint: [
        ['#', 1, 19, 42, 4],
        ['=', 12, 16, 5, 1], ['=', 28, 16, 5, 1], ['=', 20, 12, 5, 1]
      ],
      portals: [portal('w', 2, 19, 'abyss_a', 'e', '无光基座·前庭')],
      spawns: [],
      items: [],
      boss: {
        type: 'boss_final', x: 25, y: 11, float: true, name: '寂钟', color: '#e8eeff',
        arena: { x1: 7, x2: 43, floor: 19 },
        trigger: { x: 8, y: 8, w: 34, h: 11 },
        gates: [{ x: 6, y: 1, w: 1, h: 18 }]
      }
    }
  };

  const ROOM_ORDER = [
    'hub', 'moss_a', 'moss_b', 'moss_c',
    'fungal_a', 'fungal_b', 'fungal_c',
    'crystal_a', 'crystal_b', 'city_a', 'city_b',
    'sanctum_a', 'sanctum_b', 'deep_a', 'deep_b',
    'abyss_a', 'abyss_b'
  ];

  const ABILITIES = {
    dash: { id: 'dash', name: '回风', icon: 'dash', key: 'SHIFT', desc: '向面朝方向瞬移冲刺，可在空中使用一次。' },
    doubleJump: { id: 'doubleJump', name: '登云', icon: 'doublejump', key: 'SPACE x2', desc: '在空中再次跃起。' },
    burst: { id: 'burst', name: '裂音', icon: 'burst', key: 'E 轻按', desc: '消耗 40 振频释放震荡，震碎琉璃壁、触发鸣晶并击退敌人。' },
    song: { id: 'song', name: '长鸣', icon: 'song', key: 'J', desc: '鸣环可以穿透敌人，射程更远。' }
  };

  XRC.WorldData = {
    BIOMES, REGIONS, ROOMS, ROOM_ORDER, TABLETS, CORE_NAMES, SHOP_ITEMS, ABILITIES,
    MAP_COLS, MAP_ROWS
  };
})();
