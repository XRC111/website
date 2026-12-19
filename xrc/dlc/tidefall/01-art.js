/* 沉潮遗响 · 卷一：图与声
   —— 盐灯 手记：先把图标、配乐、两处区域的底色定下来，后面写怪和地图时直接取用。 */
(function () {
  'use strict';
  const XRC = window.XRC;
  const TF = (XRC.TideFall = XRC.TideFall || {});

  /* 图标：24 格描边，线条与游戏其余图标同一套粗细。名字避开了原版的 i- 前缀和已有图标名。 */
  TF.icons = {
    /* 潮印：三道潮纹 + 一颗悬着的潮心 */
    tide: '<path d="M3 9.2c2.1-1.9 4.2-1.9 6.3 0s4.2 1.9 6.3 0 3.1-1.5 4.6-1"/><path d="M3 14c2.1-1.9 4.2-1.9 6.3 0s4.2 1.9 6.3 0 3.1-1.5 4.6-1"/><path d="M3 18.8c2.1-1.9 4.2-1.9 6.3 0s4.2 1.9 6.3 0 3.1-1.5 4.6-1"/><rect x="15.1" y="2.1" width="4.2" height="4.2" transform="rotate(45 17.2 4.2)"/>',
    /* 盐灯：吊环、灯帽、梯形灯身、灯芯窗 */
    lantern: '<path d="M12 2.4v3.2"/><path d="M8.8 8.4h6.4"/><path d="M7.4 10.4h9.2l1.4 7H6z"/><path d="M10.3 13.4h3.4v4h-3.4z"/><path d="M8.6 20.6h6.8"/>',
    /* 溺钟：钟肩、收腰、下摆、钟舌 */
    bell: '<path d="M9.2 3h5.6"/><path d="M12 3v2.2"/><path d="M6.4 17.2h11.2l-1.8-3.2V9.8a3.8 3.8 0 0 0-7.6 0V14z"/><path d="M9.6 17.2l-.6 3.4"/><path d="M14.4 17.2l.6 3.4"/><path d="M10.2 18.2h3.6v1.6h-3.6z"/>',
    /* 海螺：壳口 + 旋纹 */
    conch: '<path d="M3.6 16c0-6.2 5-11.4 11.2-11.4 3.5 0 5.8 2.2 5.8 5.2 0 4.3-4.2 7.6-9.8 7.6H3.6z"/><path d="M9.4 16c0-2.6 2-4.9 5.1-4.9 1.7 0 2.8 1 2.8 2.5 0 1.5-1.5 2.4-3.4 2.4"/><path d="M3.6 19.6h16.8"/><path d="M3.6 16h2.6"/>',
    /* 盐壳：两块盐晶，一大一小，底下一条盐线 */
    salt: '<path d="M3.6 20v-7.4l3.3-3.3 3.3 3.3V20"/><path d="M12.2 20V9l4-4.2 4 4.2V20"/><path d="M2.4 20h19.2"/><path d="M12.2 11.8h8"/>'
  };

  /* 配乐：沿用音序器的字段（主音、步长、滤波、双音持续、音阶半音表）。 */
  TF.music = {
    /* 沉潮港：低而缓，像退潮后水还在石缝里数拍子 */
    tide: {
      root: 110, step: 0.58, filter: 620, drone: [1, 1.5], droneGain: 0.095, noteGain: 0.072, wave: 'sine',
      notes: [0, null, 7, null, 12, null, 10, 7, null, 5, null, 7, 12, null, 14, 12, null, 7, 5, null, 0, null, 7, 10, null, 12, null, 7, 5, 3, null, null]
    },
    /* 盐下灯廊：稍微亮一点，三音一组，像灯一盏盏被点过去 */
    brine: {
      root: 92.5, step: 0.51, filter: 840, drone: [1, 1.335], droneGain: 0.092, noteGain: 0.072, wave: 'triangle',
      notes: [0, null, 3, 7, null, 10, 12, null, 10, 7, null, 3, 0, null, -2, 0, null, 5, 7, null, 12, 15, null, 12, 10, null, 7, 3, null, 0, null, null]
    }
  };

  /* 区域与调色板。缺的键会从 hub 的默认色补，这里把能看的都填满。 */
  TF.regions = {
    tide: {
      name: '沉潮港',
      color: '#58d6e0',
      palette: {
        bg0: '#061218', bg1: '#0b1d27', far: '#102a36', near: '#173c4d',
        tileFill: '#12303d', tileLine: '#3f8298', tileTop: '#58d6e0',
        accent: '#58d6e0', accent2: '#ffcf8a', hazard: '#ff5a68', acid: '#3fc2de',
        portal: '#58d6e0', playerGlow: '#6fe6ff'
      }
    },
    brine: {
      name: '盐下灯廊',
      color: '#ffcf8a',
      palette: {
        bg0: '#0c0a14', bg1: '#151022', far: '#1d1730', near: '#2b2144',
        tileFill: '#231b37', tileLine: '#6d5aa0', tileTop: '#ffcf8a',
        accent: '#ffcf8a', accent2: '#9ff2e2', hazard: '#ff5a68', acid: '#4fd6e6',
        portal: '#ffcf8a', playerGlow: '#6fe6ff'
      }
    }
  };
})();
