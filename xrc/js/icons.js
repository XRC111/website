(function () {
  'use strict';
  const XRC = (window.XRC = window.XRC || {});

  // All icons are original geometric drawings built for xrc.
  const SYMBOLS = [
    ['emblem', 64, `
      <rect x="14" y="14" width="36" height="36"/>
      <rect x="23" y="23" width="18" height="18" transform="rotate(45 32 32)"/>
      <rect x="29" y="29" width="6" height="6"/>
      <path d="M32 3v9M32 52v9M3 32h9M52 32h9"/>
      <path d="M11 11l5 5M53 11l-5 5M53 53l-5-5M11 53l5-5"/>`],
    ['ring', 24, `
      <path d="M19 8.5A8.5 8.5 0 1 0 19.5 15"/>
      <rect x="10" y="10" width="4" height="4"/>
      <path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>`],
    ['vital', 24, `
      <path d="M12 2.5l8 4.5v10l-8 4.5-8-4.5V7z"/>
      <path d="M12 7.5l3.5 4.5-3.5 4.5L8.5 12z"/>`],
    ['heart', 24, `
      <rect x="3.5" y="3.5" width="17" height="17"/>
      <path d="M12 7.5l4.5 4.5-4.5 4.5L7.5 12z"/>
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>`],
    ['res', 24, `
      <rect x="3" y="3" width="18" height="18"/>
      <path d="M6 13h3l2-5 2 9 2-6 1 2h2"/>`],
    ['dash', 24, `
      <path d="M4 5l7 7-7 7M11 5l7 7-7 7"/>
      <path d="M20 5v14"/>`],
    ['doublejump', 24, `
      <path d="M5 15l7-6 7 6M5 21l7-6 7 6"/>
      <rect x="11" y="2" width="2" height="2"/>`],
    ['burst', 24, `
      <rect x="3" y="3" width="12" height="12"/>
      <rect x="9" y="9" width="12" height="12"/>
      <rect x="13" y="13" width="4" height="4"/>
      <path d="M3 21h3M21 3v3"/>`],
    ['song', 24, `
      <rect x="5" y="8" width="14" height="8"/>
      <path d="M1.5 12h3.5M19 12h3.5M12 3v5M12 16v5"/>
      <rect x="11" y="11" width="2" height="2"/>`],
    ['map', 24, `
      <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/>
      <path d="M9 4v14M15 6v14"/>
      <rect x="10.5" y="10.5" width="3" height="3"/>`],
    ['bench', 24, `
      <rect x="8" y="3" width="8" height="15"/>
      <path d="M5 21h14M12 7l2.5 3.5L12 14l-2.5-3.5z"/>
      <path d="M12 18v3"/>`],
    ['coin', 24, `
      <rect x="4" y="4" width="16" height="16"/>
      <path d="M8 8h8v8H8zM12 8v8M8 12h8"/>`],
    ['shop', 24, `
      <path d="M4 9l8-5 8 5v11H4z"/>
      <rect x="8" y="11" width="8" height="4"/>
      <path d="M8 18h5"/>`],
    ['note', 24, `
      <path d="M9 18V5l10-2v13"/>
      <rect x="4.5" y="17" width="5.5" height="4"/>
      <rect x="14" y="13.5" width="5.5" height="4"/>`],
    ['core', 24, `
      <rect x="4" y="4" width="16" height="16"/>
      <rect x="8.5" y="8.5" width="7" height="7"/>
      <path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5"/>`],
    ['seal', 24, `
      <rect x="3" y="3" width="18" height="18"/>
      <rect x="6.5" y="9" width="3" height="6"/>
      <rect x="10.5" y="9" width="3" height="6"/>
      <rect x="14.5" y="9" width="3" height="6"/>`],
    ['settings', 24, `
      <path d="M4 7h9M19 7h1M4 12h2M12 12h8M4 17h7M17 17h3"/>
      <rect x="14" y="5" width="4" height="4"/>
      <rect x="7" y="10" width="4" height="4"/>
      <rect x="12" y="15" width="4" height="4"/>`],
    ['controls', 24, `
      <rect x="2.5" y="6" width="19" height="12"/>
      <path d="M6 10h4M8 8v4"/>
      <rect x="14" y="9" width="2" height="2"/>
      <rect x="17" y="12" width="2" height="2"/>`],
    ['sound', 24, `
      <path d="M4 9.5h4L13 5v14l-5-4.5H4z"/>
      <path d="M16.5 8.5a5 5 0 010 7M19.5 5.5a9 9 0 010 13"/>`],
    ['mute', 24, `
      <path d="M4 9.5h4L13 5v14l-5-4.5H4z"/>
      <path d="M16.5 9l5 6M21.5 9l-5 6"/>`],
    ['close', 24, `
      <path d="M6 6l12 12M18 6L6 18"/>
      <path d="M2.5 8V2.5H8M16 21.5h5.5V16"/>`],
    ['check', 24, `
      <path d="M4 12.5l5 5L20 6.5"/>`],
    ['arrow', 24, `
      <path d="M4 12h15M13 6l6 6-6 6"/>`],
    ['magnet', 24, `
      <path d="M5 4v9a7 7 0 0014 0V4h-4.5v9a2.5 2.5 0 01-5 0V4z"/>
      <path d="M5 8h4.5M14.5 8H19"/>`],
    ['chamber', 24, `
      <path d="M12 2.5l8 4.5v10l-8 4.5-8-4.5V7z"/>
      <path d="M12 8v8M8 12h8"/>`],
    ['stabilizer', 24, `
      <rect x="2.5" y="7" width="12" height="11"/>
      <rect x="9.5" y="4" width="12" height="11"/>
      <rect x="10" y="10" width="4" height="4"/>`],
    ['atlas', 24, `
      <path d="M4 3.5h11l5 5v12H4z"/>
      <path d="M15 3.5v5h5"/>
      <path d="M7.5 13h8M7.5 16.5h5"/>`],
    ['pause', 24, `
      <rect x="6.5" y="4.5" width="3.5" height="15"/>
      <rect x="14" y="4.5" width="3.5" height="15"/>`],
    ['retry', 24, `
      <path d="M5 9a8 8 0 113 10"/>
      <path d="M4 4v5h5"/>`],
    ['home', 24, `
      <path d="M3.5 11L12 4l8.5 7v9h-17z"/>
      <path d="M9.5 20v-5h5v5"/>`],
    ['spark', 24, `
      <rect x="9.5" y="2.5" width="5" height="5"/>
      <rect x="9.5" y="16.5" width="5" height="5"/>
      <rect x="2.5" y="9.5" width="5" height="5"/>
      <rect x="16.5" y="9.5" width="5" height="5"/>
      <rect x="10.5" y="10.5" width="3" height="3"/>`],
    ['shard', 24, `
      <rect x="7" y="7" width="10" height="10" transform="rotate(45 12 12)"/>
      <rect x="10.5" y="10.5" width="3" height="3"/>`],
    ['dlc', 24, `
      <rect x="2.5" y="10" width="11" height="11"/>
      <rect x="10.5" y="5.5" width="11" height="11"/>
      <rect x="14" y="9" width="4" height="4"/>
      <path d="M5.5 15.5h5M8 13v5"/>`],
    ['upload', 24, `
      <path d="M4 16v4.5h16V16"/>
      <path d="M12 16V3.5M7.5 8L12 3.5 16.5 8"/>`],
    ['reload', 24, `
      <path d="M19.5 12a7.5 7.5 0 11-2.6-5.7"/>
      <path d="M19.5 3.5V8H15"/>`],
    ['fullscreen', 24, `
      <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>
      <rect x="9" y="9" width="6" height="6"/>`]
  ];

  function buildSprite() {
    let html = '<svg id="xrc-sprite" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">';
    for (const item of SYMBOLS) {
      const name = item[0], vb = item[1], body = item[2];
      html += '<symbol id="i-' + name + '" viewBox="0 0 ' + vb + ' ' + vb + '" fill="none" stroke="currentColor" stroke-width="' + (vb > 32 ? 2.6 : 1.8) + '" stroke-linecap="square" stroke-linejoin="miter">' + body + '</symbol>';
    }
    html += '</svg>';
    const holder = document.createElement('div');
    holder.innerHTML = html;
    document.body.insertBefore(holder.firstElementChild, document.body.firstChild);
  }

  function register(name, vb, body) {
    if (!name || typeof body !== 'string') return false;
    const key = String(name).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!key) return false;
    for (const item of SYMBOLS) if (item[0] === key) return false;
    const v = Number(vb) || 24;
    SYMBOLS.push([key, v, body]);
    return true;
  }

  XRC.icon = function (name, cls, size) {
    const s = size || 20;
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" width="' + s + '" height="' + s + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
  };

  XRC.Icons = { buildSprite, register };
})();
