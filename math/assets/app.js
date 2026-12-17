/* ==========================================================================
   app.js —— 站点外壳：数据合并、侧栏、路由、分块渲染
   数据来源：window.MATH_DATA 或 window.MATH_DATA_PARTS（多文件分块，自动合并）
   ========================================================================== */
(function () {
  'use strict';

  var SELFTEST = /[?&]selftest=1/.test(location.search);

  var KIND_CLASS = {
    '定理': 'thm', '推论': 'cor', '性质': 'thm', '判定': 'thm', '公式': 'cor',
    '公理': 'ax', '定义': 'ax', '例题': 'ex', '方法': 'ex', '模型': 'ex'
  };

  function mergeData() {
    var base = window.MATH_DATA || { books: [] };
    var parts = window.MATH_DATA_PARTS || [];
    var books = (base.books || []).slice();
    parts.forEach(function (p) {
      if (!p || !p.books) return;
      p.books.forEach(function (bk) {
        var found = null;
        for (var i = 0; i < books.length; i++) if (books[i].id === bk.id) { found = books[i]; break; }
        if (!found) { books.push(bk); return; }
        (bk.chapters || []).forEach(function (ch) {
          var fc = null;
          for (var j = 0; j < found.chapters.length; j++) if (found.chapters[j].id === ch.id) { fc = found.chapters[j]; break; }
          if (!fc) { found.chapters.push(ch); return; }
          fc.blocks = (fc.blocks || []).concat(ch.blocks || []);
        });
      });
    });
    return { books: books };
  }

  var DATA = mergeData();
  var INDEX = {};      /* id -> {block, chapter, book} */
  var CHAPTERS = [];
  var TOTAL = 0;
  var ANIM_COUNT = 0;

  DATA.books.forEach(function (bk) {
    (bk.chapters || []).forEach(function (ch) {
      ch._book = bk;
      ch._blocks = ch.blocks || [];
      CHAPTERS.push(ch);
      ch._blocks.forEach(function (b) {
        INDEX[b.id] = { block: b, chapter: ch, book: bk };
        TOTAL++;
        if (b.sections) b.sections.forEach(function (s) { if (s.anim) ANIM_COUNT++; });
      });
    });
  });

  /* ---------------- 渲染工具 ---------------- */
  function T(s) { return window.TeX ? window.TeX.renderText(s) : String(s || ''); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  /* 摘出纯文字预览：去掉公式源码，只保留中文说明 */
  function plainText(s) {
    if (!s) return '';
    return String(s)
      .replace(/\$\$[^]*?\$\$/g, ' ')
      .replace(/\$[^$]*\$/g, ' ')
      .replace(/\\[A-Za-z]+/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function stripTags(html) {
    return String(html).replace(/<[^>]*>/g, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ').trim();
  }
  function previewOf(b) {
    var secs = b.sections || [];
    var cands = [];
    for (var i = 0; i < secs.length; i++) {
      if (secs[i].text) cands.push(secs[i].text);
      if (secs[i].list && secs[i].list.length) cands.push(secs[i].list[0]);
    }
    for (var j = 0; j < cands.length; j++) {
      var p = stripTags(T(cands[j]));
      if (p.replace(/[\s，。、；：]/g, '').length >= 10) return p.slice(0, 76);
    }
    return (b.tags || []).slice(0, 3).join(' · ');
  }

  function esc(s) { return String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function renderSection(sec, block) {
    var wrap = el('div', 'sec');
    if (sec.label) wrap.appendChild(el('div', 'label', T(sec.label)));
    if (sec.display) {
      wrap.appendChild(el('div', 'display', window.TeX.display(sec.display)));
    }
    if (sec.text) wrap.appendChild(el('p', null, T(sec.text)));
    if (sec.list) {
      var tag = sec.ordered === false ? 'ul' : 'ol';
      var l = el(tag);
      sec.list.forEach(function (li) { l.appendChild(el('li', null, T(li))); });
      wrap.appendChild(l);
    }
    if (sec.note) wrap.appendChild(el('div', 'note', T(sec.note)));
    if (sec.qa) wrap.appendChild(el('div', 'qa', T(sec.qa)));
    if (sec.anim) {
      var holder = el('div');
      wrap.appendChild(holder);
      var mount = function () {
        if (!window.Anim) { holder.innerHTML = '<div class="empty">动画脚本未加载</div>'; return; }
        try { window.Anim.mount(holder, sec.anim); }
        catch (e) { holder.innerHTML = '<div class="empty">动画出错：' + esc(e.message) + '</div>'; }
      };
      if (SELFTEST) { mount(); }
      else if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            if (en.isIntersecting) { io.disconnect(); mount(); }
          });
        }, { rootMargin: '260px' });
        io.observe(holder);
      } else mount();
    }
    return wrap;
  }

  function renderBlock(b) {
    var node = el('div', 'block');
    node.id = b.id;
    var kc = KIND_CLASS[b.kind] || 'thm';
    var head = el('header');
    head.innerHTML = '<span class="kind ' + kc + '">' + esc(b.kind || '定理') + '</span>' +
      '<h3>' + T(b.title) + '</h3>' +
      '<a class="anchor" href="#/b/' + b.id + '" title="单条链接">#' + b.id + '</a>';
    node.appendChild(head);
    var body = el('div', 'body');
    (b.sections || []).forEach(function (s) { body.appendChild(renderSection(s, b)); });
    node.appendChild(body);
    return node;
  }

  /* ---------------- 侧栏 ---------------- */
  function buildSide(filter) {
    var nav = document.getElementById('nav');
    nav.innerHTML = '';
    var f = (filter || '').trim().toLowerCase();
    DATA.books.forEach(function (bk) {
      var chapters = bk.chapters.filter(function (ch) {
        if (!f) return true;
        if ((ch.title || '').toLowerCase().indexOf(f) >= 0) return true;
        return ch._blocks.some(function (b) { return matchBlock(b, f); });
      });
      if (!chapters.length) return;
      var grp = el('div', 'grp');
      var cnt = chapters.reduce(function (a, c) { return a + c._blocks.length; }, 0);
      var btn = el('button', null, esc(bk.title) + '<span class="cnt">' + cnt + '</span>');
      grp.appendChild(btn);
      var ul = el('ul');
      chapters.forEach(function (ch) {
        var li = el('li');
        var a = el('a', null, esc(ch.title) + (ch._blocks.length ? '<span class="tag">' + ch._blocks.length + '</span>' : ''));
        a.href = '#/c/' + ch.id;
        a.dataset.ch = ch.id;
        li.appendChild(a);
        if (f && ch._blocks.some(function (b) { return matchBlock(b, f); })) {
          var sub = el('ul');
          ch._blocks.filter(function (b) { return matchBlock(b, f); }).forEach(function (b) {
            var sli = el('li');
            var sa = el('a', null, T(b.title));
            sa.href = '#/b/' + b.id; sa.dataset.blk = b.id;
            sli.appendChild(sa); sub.appendChild(sli);
          });
          li.appendChild(sub);
        }
        ul.appendChild(li);
      });
      grp.appendChild(ul);
      nav.appendChild(grp);
      btn.addEventListener('click', function () { ul.style.display = ul.style.display === 'none' ? '' : 'none'; });
    });
    if (!nav.children.length) nav.innerHTML = '<div class="empty">没有匹配的内容</div>';
  }

  function matchBlock(b, f) {
    if ((b.title || '').toLowerCase().indexOf(f) >= 0) return true;
    if ((b.tags || []).join(' ').toLowerCase().indexOf(f) >= 0) return true;
    return (b.sections || []).some(function (s) {
      return (s.text && s.text.toLowerCase().indexOf(f) >= 0) ||
             (s.display && s.display.toLowerCase().indexOf(f) >= 0) ||
             (s.list && s.list.join(' ').toLowerCase().indexOf(f) >= 0) ||
             (s.note && s.note.toLowerCase().indexOf(f) >= 0);
    });
  }

  function markActive(sel, id) {
    document.querySelectorAll('nav a.on').forEach(function (a) { a.classList.remove('on'); });
    var a = document.querySelector(sel);
    if (a) { a.classList.add('on'); }
  }

  /* ---------------- 页面 ---------------- */
  function homePage() {
    var main = document.getElementById('main');
    main.innerHTML = '';
    main.appendChild(el('h2', 'page-title', '高中数学定理证明与动画'));
    main.appendChild(el('p', 'sub',
      '把高中阶段的定理、公式、判定与性质整理成 <b>分块网页</b>：每块包含「陈述 · 证明 · 动画 · 例题」。' +
      '共收录 <b>' + TOTAL + '</b> 个定理块，<b>' + ANIM_COUNT + '</b> 个交互动画。'));
    var stat = el('div', 'grid');
    [
      ['知识模块', CHAPTERS.length + ' 章'],
      ['定理 / 公式块', TOTAL + ' 块'],
      ['交互动画', ANIM_COUNT + ' 个'],
      ['数据来源', '人教A版 必修+选择性必修']
    ].forEach(function (p) {
      var t = el('div', 'tile');
      t.innerHTML = '<div class="n">' + esc(p[0]) + '</div><h4 style="margin-top:4px">' + esc(p[1]) + '</h4>';
      stat.appendChild(t);
    });
    main.appendChild(stat);
    var tools2 = el('div', 'controls');
    tools2.innerHTML = '<a class="btn" href="#/all">全部定理索引</a>' +
      '<span style="font-size:12.5px;color:var(--dim)">提示：动画可拖动进度条、调节参数；<kbd>←</kbd> <kbd>→</kbd> 切换相邻定理。</span>';
    main.appendChild(tools2);
    main.appendChild(el('h2', 'page-title', '按册浏览'));
    var g = el('div', 'grid');
    DATA.books.forEach(function (bk) {
      var t = el('a', 'tile');
      t.href = '#/book/' + bk.id;
      var n = bk.chapters.reduce(function (a, c) { return a + c._blocks.length; }, 0);
      var withAnim = 0;
      bk.chapters.forEach(function (c) {
        c._blocks.forEach(function (b) {
          (b.sections || []).forEach(function (s) { if (s.anim) withAnim++; });
        });
      });
      var done = bk.chapters.filter(function (c) { return c._blocks.length; }).length;
      var pct = bk.chapters.length ? Math.round(done / bk.chapters.length * 100) : 0;
      t.innerHTML = '<div class="n">' + esc(bk.title) + '</div><h4>' + esc(bk.subtitle || bk.title) + '</h4>' +
        '<p>' + bk.chapters.length + ' 章 · ' + n + ' 个定理块 · ' + withAnim + ' 个动画</p>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<p style="margin-top:6px">已完成 ' + done + '/' + bk.chapters.length + ' 章</p>';
      g.appendChild(t);
    });
    main.appendChild(g);
    if (!DATA.books.length) {
      main.appendChild(el('div', 'empty', '暂无数据：请确认 content/*.js 已正确加载。'));
    }
  }

  function bookPage(bk) {
    var main = document.getElementById('main');
    main.innerHTML = '';
    main.appendChild(el('h2', 'page-title', esc(bk.title)));
    main.appendChild(el('p', 'sub', esc(bk.subtitle || '')));
    var g = el('div', 'grid');
    bk.chapters.forEach(function (ch) {
      var t = el('a', 'tile');
      t.href = '#/c/' + ch.id;
      t.innerHTML = '<div class="n">' + esc(ch.no || '') + '</div><h4>' + esc(ch.title) + '</h4>' +
        '<p>' + (ch._blocks.length ? ch._blocks.length + ' 个定理块' : '待补充') + '</p>';
      g.appendChild(t);
    });
    main.appendChild(g);
  }

  function chapterPage(ch) {
    var main = document.getElementById('main');
    main.innerHTML = '';
    main.appendChild(el('h2', 'page-title', esc(ch.title)));
    main.appendChild(el('p', 'sub', esc(ch._book.title) + (ch.no ? ' · ' + esc(ch.no) : '') +
      ' · 共 ' + ch._blocks.length + ' 个定理块'));
    if (!ch._blocks.length) {
      main.appendChild(el('div', 'empty', '本章内容正在整理中。'));
      return;
    }
    /* 本章目录 */
    var toc = el('div', 'toc');
    var th = el('div', 'toc-h', '本章目录（' + ch._blocks.length + ' 个定理块，点击跳转）');
    toc.appendChild(th);
    var tl = el('div', 'toc-list');
    ch._blocks.forEach(function (b, i) {
      var a = el('a', null, '<span class="toc-n">' + (i + 1) + '</span>' +
        '<span class="toc-k">' + esc(b.kind || '') + '</span>' + T(b.title));
      a.href = '#' + b.id;
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        var t = document.getElementById(b.id);
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      tl.appendChild(a);
    });
    toc.appendChild(tl);
    main.appendChild(toc);
    ch._blocks.forEach(function (b) { main.appendChild(renderBlock(b)); });
  }

  function blockPage(b) {
    var main = document.getElementById('main');
    main.innerHTML = '';
    var crumb = el('div', 'crumb');
    crumb.innerHTML = '<a href="#/book/' + b.book.id + '">' + esc(b.book.title) + '</a> / ' +
      '<a href="#/c/' + b.chapter.id + '">' + esc(b.chapter.title) + '</a> / <b>' + T(b.block.title) + '</b>';
    main.appendChild(crumb);
    main.appendChild(renderBlock(b.block));
    var idx = b.chapter._blocks.indexOf(b.block);
    var nav = el('div', 'controls');
    var prev = b.chapter._blocks[idx - 1], next = b.chapter._blocks[idx + 1];
    nav.innerHTML = (prev ? '<a class="btn" href="#/b/' + prev.id + '">← ' + T(prev.title) + '</a>' : '') +
      (next ? '<a class="btn" href="#/b/' + next.id + '">' + T(next.title) + ' →</a>' : '');
    main.appendChild(nav);
  }

  function allPage(kindFilter) {
    var main = document.getElementById('main');
    main.innerHTML = '';
    main.appendChild(el('h2', 'page-title', '全部定理索引'));
    main.appendChild(el('p', 'sub', '共 ' + TOTAL + ' 个定理块，' + ANIM_COUNT + ' 个交互动画。点击任意条目进入分块详情。'));
    var kinds = {};
    Object.keys(INDEX).forEach(function (id) {
      var k = INDEX[id].block.kind || '其它';
      kinds[k] = (kinds[k] || 0) + 1;
    });
    var chips = el('div', 'controls');
    var html = '<a class="btn' + (kindFilter ? '' : ' primary') + '" href="#/all">全部 ' + TOTAL + '</a>';
    Object.keys(kinds).sort().forEach(function (k) {
      html += '<a class="btn' + (kindFilter === k ? ' primary' : '') + '" href="#/all/' + encodeURIComponent(k) + '">' +
        esc(k) + ' ' + kinds[k] + '</a>';
    });
    chips.innerHTML = html;
    main.appendChild(chips);
    var curBook = null, curCh = null, shown = 0;
    DATA.books.forEach(function (bk) {
      bk.chapters.forEach(function (ch) {
        var list = ch._blocks.filter(function (b) { return !kindFilter || (b.kind || '其它') === kindFilter; });
        if (!list.length) return;
        if (curBook !== bk.id) { main.appendChild(el('h2', 'page-title', esc(bk.title))); curBook = bk.id; }
        main.appendChild(el('div', 'label', esc(ch.no ? ch.no + ' · ' + ch.title : ch.title)));
        var g = el('div', 'grid');
        list.forEach(function (b) {
          var t = el('a', 'tile');
          t.href = '#/b/' + b.id;
          var anims = (b.sections || []).filter(function (s) { return s.anim; }).length;
          t.innerHTML = '<div class="n">' + esc(b.kind) + (anims ? ' · ' + anims + ' 动画' : '') + '</div>' +
            '<h4>' + T(b.title) + '</h4>' +
            '<p>' + esc(previewOf(b)) + '</p>';
          g.appendChild(t);
          shown++;
        });
        main.appendChild(g);
      });
    });
    if (!shown) main.appendChild(el('div', 'empty', '该类别下暂无内容。'));
  }

  function searchPage(q) {
    var main = document.getElementById('main');
    main.innerHTML = '';
    var f = q.toLowerCase();
    var hits = [];
    Object.keys(INDEX).forEach(function (id) {
      if (matchBlock(INDEX[id].block, f)) hits.push(INDEX[id]);
    });
    main.appendChild(el('h2', 'page-title', '搜索：' + esc(q)));
    main.appendChild(el('p', 'sub', '找到 ' + hits.length + ' 个定理块'));
    if (!hits.length) { main.appendChild(el('div', 'empty', '没有找到匹配内容，试试「余弦」「椭圆」「导数」等关键词。')); return; }
    hits.forEach(function (h) {
      var t = el('a', 'tile');
      t.href = '#/b/' + h.block.id;
      t.innerHTML = '<div class="n">' + esc(h.book.title) + ' · ' + esc(h.chapter.title) + '</div>' +
        '<h4>' + T(h.block.title) + '</h4>' +
        '<p>' + esc(previewOf(h.block)) + '</p>';
      main.appendChild(t);
    });
  }

  /* ---------------- 路由 ---------------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/');
    window.scrollTo(0, 0);
    if (parts[0] === 'c' && INDEX_CH[parts[1]]) { chapterPage(INDEX_CH[parts[1]]); markActive('[data-ch="' + parts[1] + '"]'); }
    else if (parts[0] === 'b' && INDEX[parts[1]]) { blockPage(INDEX[parts[1]]); markActive('[data-blk="' + parts[1] + '"]'); }
    else if (parts[0] === 'book') {
      var bk = DATA.books.filter(function (x) { return x.id === parts[1]; })[0];
      if (bk) { bookPage(bk); markActive('[data-bk="' + parts[1] + '"]'); } else homePage();
    }
    else if (parts[0] === 'all') { allPage(parts[1] ? decodeURIComponent(parts[1]) : ''); }
    else if (parts[0] === 'search') { searchPage(decodeURIComponent(parts.slice(1).join('/') || '')); }
    else homePage();
  }
  var INDEX_CH = {};
  CHAPTERS.forEach(function (ch) { INDEX_CH[ch.id] = ch; });

  /* ---------------- 启动 ---------------- */
  /* 运行时错误可视化（便于无头自检发现问题） */
  window.addEventListener('error', function (e) {
    var d = document.getElementById('errbar');
    if (!d) {
      d = document.createElement('div');
      d.id = 'errbar';
      d.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;max-width:70%;font-size:12px;' +
        'background:#7f1d1d;color:#fff;padding:6px 10px;border-radius:8px;font-family:monospace';
      document.body.appendChild(d);
    }
    d.textContent = 'JS 错误：' + (e.message || e.error) + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno;
  });

  function boot() {
    buildSide('');
    var box = document.querySelector('.search input');
    box.addEventListener('input', function () {
      var v = box.value.trim();
      buildSide(v);
      if (v.length >= 2) location.hash = '#/search/' + encodeURIComponent(v);
      else if (/^#\/search/.test(location.hash)) location.hash = '#/';
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && box.value.trim()) location.hash = '#/search/' + encodeURIComponent(box.value.trim());
    });
    document.getElementById('themeBtn').addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', cur);
      try { localStorage.setItem('math-theme', cur); } catch (e) {}
      document.getElementById('themeBtn').textContent = cur === 'light' ? '深色' : '浅色';
    });
    /* URL 参数 ?theme=light|dark 可直接指定主题（便于截图与分享） */
    var mTheme = /[?&]theme=(light|dark)/.exec(location.search);
    if (mTheme) {
      document.documentElement.setAttribute('data-theme', mTheme[1]);
      document.getElementById('themeBtn').textContent = mTheme[1] === 'light' ? '深色' : '浅色';
    }
    try {
      var saved = localStorage.getItem('math-theme');
      if (saved) {
        document.documentElement.setAttribute('data-theme', saved);
        document.getElementById('themeBtn').textContent = saved === 'light' ? '深色' : '浅色';
      }
    } catch (e) {}
    document.getElementById('printBtn').addEventListener('click', function () { window.print(); });
    document.getElementById('topBtn').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.getElementById('homeBtn').addEventListener('click', function () { location.hash = '#/'; });
    document.addEventListener('keydown', function (e) {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      var m = /^#\/b\/(.+)$/.exec(location.hash);
      if (!m || !INDEX[m[1]]) return;
      var cur = INDEX[m[1]], list = cur.chapter._blocks, i = list.indexOf(cur.block);
      if (e.key === 'ArrowRight' && list[i + 1]) location.hash = '#/b/' + list[i + 1].id;
      if (e.key === 'ArrowLeft' && list[i - 1]) location.hash = '#/b/' + list[i - 1].id;
    });
    window.addEventListener('hashchange', route);
    route();
    if (SELFTEST) setTimeout(runSelfTest, 900);
  }
  /* 自检：统计每个动画画布的非透明像素比例，结果写入 <title>，供无头浏览器读取 */
  function runSelfTest() {
    var out = [];
    var canvases = document.querySelectorAll('.stage canvas');
    for (var i = 0; i < canvases.length; i++) {
      var c = canvases[i];
      var pct = -1;
      try {
        var ctx = c.getContext('2d');
        var d = ctx.getImageData(0, 0, c.width, c.height).data;
        var n = 0;
        for (var p = 3; p < d.length; p += 4 * 37) { if (d[p] > 8) n++; }
        pct = Math.round(n / (d.length / (4 * 37)) * 1000) / 10;
      } catch (e) { pct = -2; }
      out.push(pct);
    }
    var blanks = out.filter(function (x) { return x >= 0 && x < 0.6; }).length;
    document.title = 'SELFTEST canvases=' + out.length + ' blank=' + blanks +
      ' pct=[' + out.join(',') + ']';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MATH_APP = { DATA: DATA, INDEX: INDEX, CHAPTERS: CHAPTERS, TOTAL: TOTAL, ANIM_COUNT: ANIM_COUNT };
})();
