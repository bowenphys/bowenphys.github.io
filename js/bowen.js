(() => {
  const root = document.documentElement;
  const header = document.querySelector('#site-header');
  const menu = document.querySelector('#menu-toggle');
  const nav = document.querySelector('.site-nav');
  const themeToggle = document.querySelector('#theme-toggle');
  const searchPanel = document.querySelector('#search-panel');
  const searchToggle = document.querySelector('#search-toggle');
  const searchClose = document.querySelector('#search-close');
  const searchInput = document.querySelector('#search-input');
  const searchCount = document.querySelector('#search-count');
  const results = document.querySelector('#search-results');
  const toastEl = document.querySelector('#tactile-toast');
  const toastTextEl = document.querySelector('#tactile-toast-text');
  const isEnglish = document.body.classList.contains('is-en');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Global Tactile Toast ---------------- */
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl || !toastTextEl || !message) return;
    toastTextEl.textContent = message;
    toastEl.classList.add('is-visible');
    toastEl.setAttribute('aria-hidden', 'false');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
      toastEl.setAttribute('aria-hidden', 'true');
    }, 2000);
  };

  /* ---------------- Safe Clipboard Helper ---------------- */
  const copyText = async (text) => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  };

  /* ---------------- Header Scroll Polish ---------------- */
  if (header) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  /* ---------------- Theme Management (View Transitions API) ---------------- */
  let renderMermaidDiagrams = () => {};
  let redrawCanvas = () => {};

  const applyThemeMeta = (theme) => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#FAFAFA' : '#07080A');
    themeToggle?.setAttribute(
      'aria-label',
      theme === 'dark'
        ? (isEnglish ? 'Switch to light mode' : '切换为浅色模式')
        : (isEnglish ? 'Switch to dark mode' : '切换为深色模式')
    );
  };

  const commitTheme = (theme) => {
    root.dataset.theme = theme;
    try { localStorage.setItem('bowen-theme', theme); } catch { /* storage disabled */ }
    applyThemeMeta(theme);
    renderMermaidDiagrams();
    redrawCanvas();
  };

  applyThemeMeta(root.dataset.theme === 'light' ? 'light' : 'dark');
  themeToggle?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (typeof document.startViewTransition === 'function' && !reduceMotion) {
      document.startViewTransition(() => commitTheme(next));
    } else {
      commitTheme(next);
    }
  });

  /* ---------------- Mobile Navigation ---------------- */
  menu?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', String(open));
  });
  nav?.addEventListener('click', (event) => {
    if (event.target.closest('a') && nav.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      menu?.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------------- Staggered Reveal Observer ---------------- */
  const revealEls = [...document.querySelectorAll('[data-reveal]')];
  if (revealEls.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px 40px 0px', threshold: 0.01 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
      // Guarantee visible & near-viewport items reveal crisply
      const flushVisible = () => {
        revealEls.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 1.25) el.classList.add('is-revealed');
        });
      };
      window.setTimeout(flushVisible, 160);
      window.addEventListener('scroll', flushVisible, { passive: true });
    }
  }

  /* ---------------- Cursor-Tracked Bento Spotlight ---------------- */
  if (!reduceMotion) {
    document.querySelectorAll('.bento-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });
  }

  /* ---------------- Command-K Spotlight Search ---------------- */
  let searchIndex;
  let activeIndex = -1;
  let currentLinks = [];

  const quickNavItems = isEnglish
    ? [
        { title: 'Research Areas', meta: 'PAGE', url: '/en/research/', snippet: 'First-principles magnetism, skyrmions, Wannier optics, and VQE.' },
        { title: 'Code & Tools', meta: 'CODE', url: '/en/projects/', snippet: 'Open-source scripts and solvers for DFT, mumax3, and Wannier90.' },
        { title: 'Publications', meta: 'BIB', url: '/en/publications/', snippet: 'Journal articles, arXiv preprints, and BibTeX citations.' },
        { title: 'Notes Archive', meta: 'NOTES', url: '/en/archives/', snippet: 'All calculation logs, setup guides, and troubleshooting notes.' },
        { title: 'About', meta: 'INFO', url: '/en/about/', snippet: 'Background, advisor, and daily computing stack.' },
        { title: 'Curriculum Vitae', meta: 'CV', url: '/en/cv/', snippet: 'Education, publications, talks, and awards.' }
      ]
    : [
        { title: '研究方向', meta: '方向', url: '/research/', snippet: '二维磁性材料、斯格明子动力学、Wannier 非线性光学与 VQE。' },
        { title: '开源代码与工具', meta: '代码', url: '/projects/', snippet: '平时整理的第一性原理分析、微磁模拟与后处理脚本。' },
        { title: '论文列表', meta: '论文', url: '/publications/', snippet: '已发表期刊论文、arXiv 预印本与 BibTeX 引用。' },
        { title: '全部笔记', meta: '归档', url: '/archives/', snippet: '按时间排列的计算记录、软件配置与踩坑备忘。' },
        { title: '关于我', meta: '简介', url: '/about/', snippet: '个人简介、教育经历与常用计算工具。' },
        { title: '个人简历 (CV)', meta: '简历', url: '/cv/', snippet: '教育背景、代表论文、会议报告与获奖情况。' }
      ];

  const stripText = (html = '') => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    // Remove KaTeX MathML/annotation/SVG noise so search snippets stay crisp
    tmp.querySelectorAll('.katex-mathml, annotation, .katex-html, script, style, .lab-doc-eyebrow').forEach((el) => el.remove());
    return (tmp.textContent || '').replace(/\s+/g, ' ').trim();
  };

  const appendHighlighted = (parent, text, query) => {
    if (!query || !text) {
      parent.textContent = text || '';
      return;
    }
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    let cursor = 0;
    let matchIdx = lowerText.indexOf(lowerQuery, cursor);
    if (matchIdx === -1) {
      parent.textContent = text;
      return;
    }
    while (matchIdx !== -1) {
      if (matchIdx > cursor) {
        parent.append(document.createTextNode(text.slice(cursor, matchIdx)));
      }
      const mark = document.createElement('mark');
      mark.textContent = text.slice(matchIdx, matchIdx + query.length);
      parent.append(mark);
      cursor = matchIdx + query.length;
      matchIdx = lowerText.indexOf(lowerQuery, cursor);
    }
    if (cursor < text.length) {
      parent.append(document.createTextNode(text.slice(cursor)));
    }
  };

  const loadSearch = async () => {
    if (searchIndex) return searchIndex;
    try {
      const response = await fetch('/search.xml');
      if (!response.ok) throw new Error(`Search index failed: ${response.status}`);
      const xml = new DOMParser().parseFromString(await response.text(), 'text/xml');
      searchIndex = [...xml.querySelectorAll('entry')]
        .map((entry, idx) => ({
          title: entry.querySelector('title')?.textContent || '',
          url: entry.querySelector('url')?.textContent || '',
          text: stripText(entry.querySelector('content')?.textContent || ''),
          date: entry.querySelector('pubDate')?.textContent || '',
          order: idx
        }))
        .sort((a, b) => {
          const am = a.url.match(/\/posts\/(\d{4})\/(\d{2})\//);
          const bm = b.url.match(/\/posts\/(\d{4})\/(\d{2})\//);
          const ak = am ? Number(am[1]) * 100 + Number(am[2]) : 0;
          const bk = bm ? Number(bm[1]) * 100 + Number(bm[2]) : 0;
          if (bk !== ak) return bk - ak;
          return b.order - a.order;
        });
    } catch {
      searchIndex = null;
      results.replaceChildren();
      const message = document.createElement('p');
      message.className = 'search-empty';
      message.textContent = isEnglish ? 'Search index unavailable.' : '搜索索引暂时不可用。';
      const wrap = document.createElement('div');
      wrap.style.textAlign = 'center';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'pub-pill search-retry';
      retry.textContent = isEnglish ? 'Try again' : '重试';
      wrap.append(retry);
      results.append(message, wrap);
    }
    return searchIndex;
  };

  const updateSelection = (nextIndex) => {
    if (!currentLinks.length) {
      activeIndex = -1;
      return;
    }
    activeIndex = (nextIndex + currentLinks.length) % currentLinks.length;
    currentLinks.forEach((link, idx) => {
      link.classList.toggle('is-selected', idx === activeIndex);
    });
    currentLinks[activeIndex].scrollIntoView({ block: 'nearest' });
  };

  const makeSnippet = (text, query) => {
    if (!text) return '';
    if (!query) {
      return text.length > 84 ? `${text.slice(0, 84).replace(/[\s,.;:，。；：]+$/, '')}…` : text;
    }
    const pos = text.toLowerCase().indexOf(query.toLowerCase());
    if (pos < 0) {
      return text.length > 84 ? `${text.slice(0, 84).replace(/[\s,.;:，。；：]+$/, '')}…` : text;
    }
    const start = Math.max(0, pos - 24);
    const prefix = start > 0 ? '…' : '';
    const slice = text.slice(start, pos + query.length + 60);
    const suffix = pos + query.length + 60 < text.length ? '…' : '';
    return `${prefix}${slice}${suffix}`;
  };

  const addResultLink = (item, cleanQuery, idx) => {
    let target;
    try { target = new URL(item.url, window.location.origin); } catch { return; }
    if (target.origin !== window.location.origin || !target.pathname.startsWith('/')) return;

    const link = document.createElement('a');
    link.className = 'search-result';
    if (idx === 0) link.classList.add('is-selected');
    link.href = target.pathname + target.search + target.hash;

    const top = document.createElement('div');
    top.className = 'search-result-top';
    const title = document.createElement('span');
    title.className = 'search-result-title';
    appendHighlighted(title, item.title, cleanQuery);

    const meta = document.createElement('span');
    meta.className = 'search-result-meta';
    meta.textContent = item.meta || (item.date ? item.date.slice(0, 10) : '');
    top.append(title, meta);
    link.append(top);

    const rawSnippet = item.snippet ?? makeSnippet(item.text, cleanQuery);
    if (rawSnippet) {
      const snippet = document.createElement('span');
      snippet.className = 'search-result-snippet';
      appendHighlighted(snippet, rawSnippet, cleanQuery);
      link.append(snippet);
    }

    link.addEventListener('pointerenter', () => updateSelection(idx));
    results.append(link);
    currentLinks.push(link);
  };

  const appendGroupLabel = (label) => {
    const el = document.createElement('div');
    el.className = 'search-group-label';
    el.textContent = label;
    results.append(el);
  };

  let recentNotesData = null;
  try {
    const recentEl = document.querySelector('#recent-notes-data');
    if (recentEl) {
      const parsed = JSON.parse(recentEl.textContent || '[]');
      if (Array.isArray(parsed) && parsed.length) recentNotesData = parsed;
    }
  } catch { /* fallback to searchIndex */ }

  const renderSearch = (query = '') => {
    if (!results) return;
    const clean = query.trim();
    const lower = clean.toLowerCase();
    results.replaceChildren();
    currentLinks = [];
    activeIndex = -1;

    if (!clean) {
      appendGroupLabel(isEnglish ? 'QUICK NAVIGATION' : '快速跳转');
      quickNavItems.forEach((item) => addResultLink(item, '', currentLinks.length));
      const recentList = recentNotesData ? recentNotesData.slice(0, 4) : (searchIndex?.length ? searchIndex.slice(0, 4) : []);
      if (recentList.length) {
        appendGroupLabel(isEnglish ? 'RECENT NOTES' : '近期笔记');
        recentList.forEach((item) => addResultLink(item, '', currentLinks.length));
      }
      if (searchCount) {
        searchCount.textContent = isEnglish
          ? `${searchIndex ? searchIndex.length : 0} indexed`
          : `已索引 ${searchIndex ? searchIndex.length : 0} 篇`;
      }
      if (currentLinks.length) activeIndex = 0;
      return;
    }

    const navMatches = quickNavItems.filter((item) =>
      `${item.title} ${item.snippet}`.toLowerCase().includes(lower)
    );
    const noteMatches = (searchIndex || [])
      .filter((item) => `${item.title} ${item.text}`.toLowerCase().includes(lower))
      .slice(0, 10);

    if (!navMatches.length && !noteMatches.length) {
      const message = document.createElement('p');
      message.className = 'search-empty';
      message.textContent = isEnglish
        ? `No results for "${clean}".`
        : `没有找到与「${clean}」匹配的内容。`;
      results.append(message);
      if (searchCount) searchCount.textContent = isEnglish ? '0 matches' : '0 条结果';
      return;
    }

    if (navMatches.length) {
      appendGroupLabel(isEnglish ? 'PAGES' : '页面');
      navMatches.forEach((item) => addResultLink(item, clean, currentLinks.length));
    }
    if (noteMatches.length) {
      appendGroupLabel(isEnglish ? 'FIELD NOTES' : '科研笔记');
      noteMatches.forEach((item) => addResultLink(item, clean, currentLinks.length));
    }

    const totalFound = navMatches.length + noteMatches.length;
    if (searchCount) {
      searchCount.textContent = isEnglish ? `${totalFound} matches` : `${totalFound} 条结果`;
    }
    if (currentLinks.length) activeIndex = 0;
  };

  const openSearch = async () => {
    if (!searchPanel) return;
    searchPanel.classList.add('is-open');
    searchPanel.removeAttribute('inert');
    document.body.style.overflow = 'hidden';
    searchPanel.setAttribute('aria-hidden', 'false');
    searchToggle?.setAttribute('aria-expanded', 'true');
    renderSearch(searchInput?.value || '');
    window.setTimeout(() => searchInput?.focus(), 20);
    await loadSearch();
    renderSearch(searchInput?.value || '');
  };

  const closeSearch = () => {
    if (!searchPanel) return;
    searchPanel.classList.remove('is-open');
    searchPanel.setAttribute('inert', '');
    document.body.style.overflow = '';
    searchPanel.setAttribute('aria-hidden', 'true');
    searchToggle?.setAttribute('aria-expanded', 'false');
    searchToggle?.focus();
  };

  searchToggle?.addEventListener('click', openSearch);
  searchClose?.addEventListener('click', closeSearch);
  searchPanel?.addEventListener('click', (event) => {
    if (event.target === searchPanel) closeSearch();
  });
  searchInput?.addEventListener('input', () => renderSearch(searchInput.value));
  results?.addEventListener('click', (event) => {
    if (!event.target.classList.contains('search-retry')) return;
    searchIndex = null;
    loadSearch().then(() => renderSearch(searchInput.value));
  });

  searchPanel?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      updateSelection(activeIndex + 1);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      updateSelection(activeIndex - 1);
      return;
    }
    if (event.key === 'Enter' && activeIndex >= 0 && currentLinks[activeIndex] && document.activeElement === searchInput) {
      event.preventDefault();
      currentLinks[activeIndex].click();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...searchPanel.querySelectorAll('button, input, a')].filter((el) => !el.disabled);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('keydown', (event) => {
    const isModK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
    if (isModK) {
      event.preventDefault();
      if (searchPanel?.classList.contains('is-open')) closeSearch();
      else openSearch();
      return;
    }
    if (event.key === 'Escape' && searchPanel?.classList.contains('is-open')) {
      closeSearch();
      return;
    }
    const activeTag = document.activeElement?.tagName;
    if (event.key === '/' && activeTag !== 'INPUT' && activeTag !== 'TEXTAREA' && !document.activeElement?.isContentEditable) {
      event.preventDefault();
      openSearch();
    }
  });

  /* ---------------- Signature Dual-Mode Physics Canvas ---------------- */
  const canvas = document.querySelector('#skyrmion-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const titleEl = document.querySelector('#instrument-title');
    const qLabelEl = document.querySelector('#field-q-label');
    const qValEl = document.querySelector('#field-q-value');
    const pLabelEl = document.querySelector('#field-p-label');
    const pValEl = document.querySelector('#field-p-value');
    const rLabelEl = document.querySelector('#field-r-label');
    const coordsEl = document.querySelector('#field-coords');
    const modeTabs = [...document.querySelectorAll('.mode-tab[data-mode]')];

    const state = {
      mode: 'skyrmion',
      width: 0,
      height: 0,
      dpr: 1,
      time: 0,
      targetX: 0,
      targetY: 0,
      coreX: 0,
      coreY: 0,
      helicity: 0.28 * Math.PI,
      pulse: 0,
      rafId: null,
      pointerActive: false,
      visible: true
    };

    const getPalette = () => {
      const dark = root.dataset.theme !== 'light';
      return {
        dark,
        pos: dark ? [122, 165, 248] : [26, 79, 214],     // Ice-Cobalt / Ultramarine
        neg: dark ? [226, 130, 99] : [194, 65, 12],      // Copper-Amber / Terracotta
        neutral: dark ? [150, 160, 178] : [100, 110, 128],
        coreTip: dark ? [244, 246, 250] : [10, 13, 18],
        guide: dark ? 'rgba(244,246,250,0.08)' : 'rgba(10,13,18,0.08)',
        guideAccent: dark ? 'rgba(122,165,248,0.34)' : 'rgba(26,79,214,0.3)',
        label: dark ? 'rgba(176,186,204,0.85)' : 'rgba(72,82,98,0.85)'
      };
    };

    const mixRGB = (a, b, t) => [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];

    const syncTelemetryLabels = () => {
      if (state.mode === 'skyrmion') {
        if (titleEl) titleEl.textContent = 'FIG. 01 · S(r) SKYRMION';
        if (qLabelEl) qLabelEl.textContent = 'Q';
        if (qValEl) qValEl.textContent = '-1.00';
        if (pLabelEl) pLabelEl.textContent = 'γ';
        if (pValEl) pValEl.textContent = `${(state.helicity / Math.PI).toFixed(2)}π`;
        if (rLabelEl) rLabelEl.textContent = 'r/a';
      } else if (state.mode === 'berry') {
        if (titleEl) titleEl.textContent = 'FIG. 02 · Ω(k) BERRY';
        if (qLabelEl) qLabelEl.textContent = 'Cᵥ';
        if (qValEl) qValEl.textContent = '±1';
        if (pLabelEl) pLabelEl.textContent = 'Δ/t';
        if (pValEl) pValEl.textContent = (0.45 + Math.abs(state.coreY) * 0.25).toFixed(2);
        if (rLabelEl) rLabelEl.textContent = 'k/π';
      } else {
        if (titleEl) titleEl.textContent = 'FIG. 03 · E(k) DIRAC';
        if (qLabelEl) qLabelEl.textContent = 'M/t';
        if (qValEl) qValEl.textContent = (Math.abs(state.coreY) * 0.65).toFixed(2);
        if (pLabelEl) pLabelEl.textContent = 'ν';
        if (pValEl) pValEl.textContent = '±1';
        if (rLabelEl) rLabelEl.textContent = 'μ/t';
      }
    };

    const drawSkyrmionMode = (pal) => {
      const { width: w, height: h, coreX, coreY, time, helicity, pulse } = state;
      const cx = w * 0.5 + coreX * w * 0.2;
      const cy = h * 0.5 + coreY * h * 0.2;
      const R = Math.min(w, h) * 0.29;

      // Subtle concentric phase guides
      ctx.strokeStyle = pal.guide;
      ctx.lineWidth = 1;
      [0.45, 0.85, 1.25].forEach((scale) => {
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, R * scale, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Crosshair axes
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.5);
      ctx.lineTo(w * 0.92, h * 0.5);
      ctx.moveTo(w * 0.5, h * 0.08);
      ctx.lineTo(w * 0.5, h * 0.92);
      ctx.stroke();

      // Core soft dipolar radial wash (subtle, zero tacky neon glow)
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.92);
      halo.addColorStop(0, `rgba(${pal.neg.join(',')},${pal.dark ? 0.14 : 0.09})`);
      halo.addColorStop(0.55, `rgba(${pal.pos.join(',')},${pal.dark ? 0.05 : 0.03})`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.92, 0, Math.PI * 2);
      ctx.fill();

      // Iso-Sz = 0 boundary ring (dashed precision circle)
      const breath = reduceMotion ? 0 : Math.sin(time * 1.15) * 3.5;
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = pal.guideAccent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.72 + breath, 0, Math.PI * 2);
      ctx.stroke();

      // Propagating click spin-wave pulse ring
      if (pulse > 0.02) {
        const pulseR = (1 - pulse) * Math.min(w, h) * 0.62 + 12;
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(${pal.pos.join(',')},${(pulse * 0.55).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Hexagonal / triangular Bravais lattice of spin vectors
      const spacing = Math.max(22, Math.min(30, Math.min(w, h) / 13.5));
      const rowH = spacing * 0.866;
      const padX = w * 0.07;
      const padY = h * 0.08;
      const maxLen = spacing * 0.43;

      let rowIdx = 0;
      for (let y = padY; y <= h - padY; y += rowH, rowIdx++) {
        const xOffset = (rowIdx % 2) * spacing * 0.5;
        for (let x = padX + xOffset; x <= w - padX; x += spacing) {
          const dx = x - cx;
          const dy = y - cy;
          const r = Math.hypot(dx, dy);
          if (r > Math.min(w, h) * 0.46) continue; // Circular aperture framing

          const phi = Math.atan2(dy, dx);
          const wave = reduceMotion ? 0 : (0.18 + pulse * 0.45) * Math.sin(r * 0.06 - time * 2.2) * Math.exp(-r / (R * 2.1));
          const theta = Math.PI * Math.exp(-Math.pow(r / (R * 0.88), 1.65)) + wave;
          const mz = Math.cos(theta); // -1 at core (copper), +1 outside (cobalt/neutral)
          const inPlane = Math.sin(theta);

          const angle = phi + helicity + (reduceMotion ? 0 : 0.07 * Math.sin(time * 0.8 + r * 0.02));
          const len = Math.max(2.4, Math.abs(inPlane) * maxLen + 2.1);

          // Physical color map: Sz = -1 (neg pole), Sz = 0 (pos/accent), Sz = +1 (neutral)
          let rgb;
          let alpha;
          if (mz < 0) {
            const t = Math.min(1, -mz);
            rgb = mixRGB(pal.pos, pal.neg, t);
            alpha = (pal.dark ? 0.58 : 0.55) + t * 0.36;
          } else {
            const t = Math.min(1, mz);
            rgb = mixRGB(pal.pos, pal.neutral, t * 0.82);
            alpha = (pal.dark ? 0.82 : 0.78) - t * (pal.dark ? 0.46 : 0.42);
          }

          const vx = Math.cos(angle) * len;
          const vy = Math.sin(angle) * len;
          const x1 = x - vx * 0.48;
          const y1 = y - vy * 0.48;
          const x2 = x + vx * 0.52;
          const y2 = y + vy * 0.52;

          ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.abs(mz) < 0.55 || mz < 0 ? 1.55 : 1.08;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          // Sharp vector head dot
          ctx.fillStyle = mz < -0.55
            ? `rgba(${pal.neg.join(',')},${Math.min(1, alpha + 0.1).toFixed(3)})`
            : Math.abs(mz) < 0.35
              ? `rgba(${pal.coreTip.join(',')},${(alpha * 0.92).toFixed(3)})`
              : `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x2, y2, mz < -0.45 ? 1.75 : 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Precision core reticle
      ctx.strokeStyle = `rgba(${pal.neg.join(',')},0.9)`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(${pal.neg.join(',')},1)`;
      ctx.beginPath();
      ctx.arc(cx, cy, 1.9, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawBerryMode = (pal) => {
      const { width: w, height: h, coreX, coreY, time, pulse } = state;
      const cx = w * 0.5;
      const cy = h * 0.52;
      const bzR = Math.min(w, h) * 0.34;

      // Valley vertices of hexagonal First Brillouin Zone
      const vertices = [];
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i - Math.PI / 6;
        vertices.push({
          x: cx + Math.cos(ang) * bzR,
          y: cy + Math.sin(ang) * bzR,
          sign: i % 2 === 0 ? 1 : -1,
          label: i % 2 === 0 ? 'K' : "K'"
        });
      }

      // Background valley Berry curvature Ω(k) lobes
      const massScale = 0.24 + Math.abs(coreY) * 0.08 + pulse * 0.06;
      vertices.forEach((v) => {
        const vx = v.x + coreX * 10 * v.sign;
        const vy = v.y + coreY * 10 * v.sign;
        const rgb = v.sign > 0 ? pal.pos : pal.neg;
        const lobe = ctx.createRadialGradient(vx, vy, 0, vx, vy, bzR * (massScale + 0.28));
        lobe.addColorStop(0, `rgba(${rgb.join(',')},${pal.dark ? 0.34 : 0.22})`);
        lobe.addColorStop(0.5, `rgba(${rgb.join(',')},${pal.dark ? 0.11 : 0.07})`);
        lobe.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = lobe;
        ctx.beginPath();
        ctx.arc(vx, vy, bzR * (massScale + 0.28), 0, Math.PI * 2);
        ctx.fill();
      });

      // Hexagonal BZ boundary & high-symmetry Γ-K-M dashed axes
      ctx.strokeStyle = pal.guideAccent;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      vertices.forEach((v, idx) => (idx === 0 ? ctx.moveTo(v.x, v.y) : ctx.lineTo(v.x, v.y)));
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = pal.guide;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      vertices.forEach((v) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(v.x, v.y);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Iso-energy hexagonal contours around Γ
      [0.34, 0.58, 0.8].forEach((scale, idx) => {
        const rot = reduceMotion ? 0 : Math.sin(time * 0.5 + idx) * 0.012;
        ctx.strokeStyle = pal.guide;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 3) * i - Math.PI / 6 + rot;
          const px = cx + Math.cos(ang) * bzR * scale;
          const py = cy + Math.sin(ang) * bzR * scale;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      });

      // Berry connection / dipolar vector field inside BZ
      const gridStep = Math.max(22, Math.min(28, Math.min(w, h) / 13.5));
      for (let y = h * 0.09; y <= h * 0.91; y += gridStep) {
        for (let x = w * 0.09; x <= w * 0.91; x += gridStep) {
          const rFromCenter = Math.hypot(x - cx, y - cy);
          if (rFromCenter > bzR * 1.12) continue;

          let fx = 0;
          let fy = 0;
          let omega = 0;
          for (const v of vertices) {
            const dx = x - (v.x + coreX * 10 * v.sign);
            const dy = y - (v.y + coreY * 10 * v.sign);
            const d2 = dx * dx + dy * dy + 780 * massScale;
            omega += (v.sign * 1800) / Math.pow(d2, 1.35);
            fx += (v.sign * -dy) / d2;
            fy += (v.sign * dx) / d2;
          }

          const mag = Math.hypot(fx, fy) || 1;
          const strength = Math.min(1, Math.abs(omega) * 2.1);
          const angle = Math.atan2(fy, fx) + (reduceMotion ? 0 : 0.16 * Math.sin(time * 1.5 - rFromCenter * 0.03));
          const len = 4 + strength * 9.5;
          const rgb = omega >= 0 ? pal.pos : pal.neg;
          const alpha = (pal.dark ? 0.28 : 0.26) + strength * 0.65;

          const x1 = x - Math.cos(angle) * len * 0.45;
          const y1 = y - Math.sin(angle) * len * 0.45;
          const x2 = x + Math.cos(angle) * len * 0.55;
          const y2 = y + Math.sin(angle) * len * 0.55;

          ctx.strokeStyle = `rgba(${rgb.join(',')},${alpha.toFixed(3)})`;
          ctx.lineWidth = strength > 0.45 ? 1.55 : 1.05;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          if (strength > 0.32) {
            ctx.fillStyle = `rgba(${rgb.join(',')},${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x2, y2, 1.45, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // High-symmetry point markers & monospace labels
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Γ point
      ctx.fillStyle = `rgba(${pal.coreTip.join(',')},0.9)`;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.label;
      ctx.fillText('Γ', cx, cy - 12);

      // K and K' points
      vertices.forEach((v, i) => {
        const rgb = v.sign > 0 ? pal.pos : pal.neg;
        ctx.fillStyle = `rgba(${rgb.join(',')},0.95)`;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 3.2, 0, Math.PI * 2);
        ctx.fill();

        const ang = (Math.PI / 3) * i - Math.PI / 6;
        const lx = v.x + Math.cos(ang) * 16;
        const ly = v.y + Math.sin(ang) * 16;
        ctx.fillStyle = `rgba(${rgb.join(',')},0.92)`;
        ctx.fillText(v.label, lx, ly);
      });
    };

    const drawBandMode = (pal) => {
      const { width: w, height: h, coreX, coreY, time, pulse } = state;
      const cx = w * 0.5;
      const cy = h * 0.53;
      const scale = Math.min(w, h) * 0.34;
      const yaw = time * 0.24 + coreX * 0.85;
      const pitch = 0.42;
      const gap = 0.04 + Math.abs(coreY) * 0.36 + pulse * 0.14;

      const project = (kx, ky, E) => {
        const rx = kx * Math.cos(yaw) - ky * Math.sin(yaw);
        const ry = kx * Math.sin(yaw) + ky * Math.cos(yaw);
        const py = ry * Math.sin(pitch) - E * Math.cos(pitch);
        const persp = 1 / (1 + ry * 0.18);
        return { x: cx + rx * scale * persp, y: cy + py * scale * persp, depth: ry };
      };

      // Subtle equatorial Fermi plane ellipse (E = 0)
      ctx.strokeStyle = pal.guideAccent;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const p = project(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw upper (conduction, cobalt) and lower (valence, copper) Dirac hyperboloid rings
      const drawSheet = (sign, rgb) => {
        const rings = 7;
        for (let rIdx = 1; rIdx <= rings; rIdx++) {
          const r = (rIdx / rings) * 0.96;
          const E = sign * Math.sqrt(r * r * 0.92 + gap * gap);
          const alpha = (pal.dark ? 0.24 : 0.22) + (1 - rIdx / (rings + 1)) * 0.56;
          ctx.strokeStyle = `rgba(${rgb.join(',')},${alpha.toFixed(3)})`;
          ctx.lineWidth = rIdx === rings ? 1.45 : 1.05;
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const a = (i / 64) * Math.PI * 2;
            const p = project(Math.cos(a) * r, Math.sin(a) * r, E);
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
        }
        // Meridian ribs
        const spokes = 12;
        for (let s = 0; s < spokes; s++) {
          const a = (s / spokes) * Math.PI * 2;
          ctx.strokeStyle = `rgba(${rgb.join(',')},${(pal.dark ? 0.28 : 0.24).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          for (let rIdx = 0; rIdx <= 20; rIdx++) {
            const r = (rIdx / 20) * 0.96;
            const E = sign * Math.sqrt(r * r * 0.92 + gap * gap);
            const p = project(Math.cos(a) * r, Math.sin(a) * r, E);
            if (rIdx === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
        }
      };

      drawSheet(-1, pal.neg);
      drawSheet(1, pal.pos);

      // Highlight Dirac / gap-opening apex nodes
      const topApex = project(0, 0, gap);
      const botApex = project(0, 0, -gap);
      ctx.fillStyle = `rgba(${pal.pos.join(',')},0.95)`;
      ctx.beginPath();
      ctx.arc(topApex.x, topApex.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(${pal.neg.join(',')},0.95)`;
      ctx.beginPath();
      ctx.arc(botApex.x, botApex.y, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Axis labels
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = pal.label;
      ctx.textAlign = 'center';
      const pTop = project(0, 0, 1.18);
      ctx.fillText('E(k)', pTop.x, pTop.y);
      const pK = project(1.16, 0, 0);
      ctx.fillText('kₓ', pK.x, pK.y + 3);
      const pKy = project(0, 1.16, 0);
      ctx.fillText('kᵧ', pKy.x, pKy.y + 3);
    };

    const drawFrame = () => {
      if (!state.width || !state.height) return;
      const pal = getPalette();
      ctx.clearRect(0, 0, state.width, state.height);
      ctx.save();
      if (state.mode === 'skyrmion') drawSkyrmionMode(pal);
      else if (state.mode === 'berry') drawBerryMode(pal);
      else drawBandMode(pal);
      ctx.restore();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = rect.width;
      state.height = rect.height;
      canvas.width = Math.round(rect.width * state.dpr);
      canvas.height = Math.round(rect.height * state.dpr);
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      syncTelemetryLabels();
      drawFrame();
    };

    const tick = () => {
      if (document.hidden || !state.visible) {
        state.rafId = null;
        return;
      }
      state.time += 0.022;
      state.pulse *= 0.962;
      if (!state.pointerActive) {
        state.targetX = Math.sin(state.time * 0.36) * 0.14;
        state.targetY = Math.cos(state.time * 0.28) * 0.11;
      }
      state.coreX += (state.targetX - state.coreX) * 0.07;
      state.coreY += (state.targetY - state.coreY) * 0.07;

      if (coordsEl) {
        if (state.mode === 'band') {
          coordsEl.textContent = `${(-state.coreY * 0.45).toFixed(2)}`;
        } else {
          coordsEl.textContent = `(${state.coreX.toFixed(2)}, ${(-state.coreY).toFixed(2)})`;
        }
      }
      if (state.mode === 'berry' && pValEl) {
        pValEl.textContent = (0.45 + Math.abs(state.coreY) * 0.25).toFixed(2);
      } else if (state.mode === 'band' && qValEl) {
        qValEl.textContent = (Math.abs(state.coreY) * 0.65).toFixed(2);
      }
      drawFrame();
      state.rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reduceMotion || state.rafId || document.hidden || !state.visible) return;
      state.rafId = window.requestAnimationFrame(tick);
    };

    redrawCanvas = () => {
      syncTelemetryLabels();
      drawFrame();
    };

    modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const nextMode = tab.dataset.mode;
        if (!nextMode || nextMode === state.mode) return;
        state.mode = nextMode;
        state.pulse = 0.85;
        modeTabs.forEach((btn) => {
          const active = btn === tab;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });
        syncTelemetryLabels();
        drawFrame();
        startLoop();
      });
    });

    const stage = canvas.parentElement;
    stage?.addEventListener('pointermove', (event) => {
      if (reduceMotion) return;
      const rect = canvas.getBoundingClientRect();
      state.pointerActive = true;
      state.targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      state.targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
    });
    stage?.addEventListener('pointerleave', () => {
      state.pointerActive = false;
    });
    stage?.addEventListener('click', () => {
      if (state.mode === 'skyrmion') {
        state.helicity = (state.helicity + Math.PI * 0.22) % (Math.PI * 2);
      }
      state.pulse = 1;
      syncTelemetryLabels();
      drawFrame();
      startLoop();
    });

    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }

    if ('IntersectionObserver' in window) {
      const visObserver = new IntersectionObserver(
        (entries) => {
          state.visible = entries[0].isIntersecting;
          if (state.visible) startLoop();
        },
        { threshold: 0.05 }
      );
      visObserver.observe(canvas);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.visible) startLoop();
    });

    resize();
    startLoop();
  }

  /* ---------------- Mermaid Theme-Aware Rendering (Defer-Safe) ---------------- */
  const mermaidBlocks = [...document.querySelectorAll('figure.highlight.mermaid, pre > code.language-mermaid, pre > code.mermaid')];
  const mermaidContainers = [];
  mermaidBlocks.forEach((block) => {
    const host = block.matches('figure') ? block : block.closest('pre');
    if (!host) return;
    const lines = host.querySelectorAll('td.code pre span.line');
    const source = lines.length
      ? [...lines].map((line) => line.textContent).join('\n')
      : block.textContent;
    const diagram = document.createElement('div');
    diagram.className = 'mermaid';
    diagram.dataset.mermaidSrc = source;
    diagram.textContent = source;
    host.replaceWith(diagram);
    mermaidContainers.push(diagram);
  });

  renderMermaidDiagrams = () => {
    if (!window.mermaid || !mermaidContainers.length) return;
    const isDark = root.dataset.theme !== 'light';
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      themeVariables: isDark
        ? {
            background: '#101319',
            primaryColor: '#151922',
            primaryTextColor: '#F4F6FA',
            primaryBorderColor: 'rgba(109, 156, 245, 0.48)',
            lineColor: '#6D9CF5',
            secondaryColor: '#0C0E12',
            tertiaryColor: '#101319',
            fontFamily: 'Inter, Noto Sans SC, sans-serif'
          }
        : {
            background: '#FFFFFF',
            primaryColor: '#F4F6F9',
            primaryTextColor: '#0A0D12',
            primaryBorderColor: 'rgba(26, 79, 214, 0.42)',
            lineColor: '#1A4FD6',
            secondaryColor: '#FAFAFA',
            tertiaryColor: '#FFFFFF',
            fontFamily: 'Inter, Noto Sans SC, sans-serif'
          }
    });
    mermaidContainers.forEach((diagram) => {
      diagram.removeAttribute('data-processed');
      diagram.textContent = diagram.dataset.mermaidSrc || '';
    });
    window.mermaid.run({ nodes: mermaidContainers, suppressErrors: true });
  };

  if (mermaidContainers.length) {
    if (window.mermaid) {
      renderMermaidDiagrams();
    } else {
      window.addEventListener('load', () => renderMermaidDiagrams(), { once: true });
    }
  }

  /* ---------------- Responsive Table Wrapper & Missing Image Fallback ---------------- */
  document.querySelectorAll('.prose table').forEach((table) => {
    if (table.closest('.highlight') || table.closest('.table-scroll')) return;
    const wrap = document.createElement('div');
    wrap.className = 'table-scroll';
    table.parentNode.insertBefore(wrap, table);
    wrap.append(table);
  });

  const attachImgFallback = (img) => {
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = 'true';
    const fig = document.createElement('div');
    fig.className = 'img-fallback-figure';
    const code = document.createElement('span');
    code.className = 'img-fallback-code';
    code.textContent = 'FIG · ASSET NOT FOUND';
    const cap = document.createElement('span');
    cap.className = 'img-fallback-caption';
    cap.textContent = img.getAttribute('alt') || img.getAttribute('src') || '';
    fig.append(code, cap);
    img.replaceWith(fig);
  };

  document.querySelectorAll('.prose img').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) attachImgFallback(img);
    else img.addEventListener('error', () => attachImgFallback(img), { once: true });
  });

  /* ---------------- Magazine Code Blocks (Language + Copy + Toast) ---------------- */
  const sourceFor = (el) => {
    const lines = el.querySelectorAll('td.code span.line, span.line');
    if (lines.length) return [...lines].map((line) => line.textContent).join('\n');
    return el.querySelector('code')?.textContent ?? el.textContent;
  };

  const makeToolbar = (langLabel, getText) => {
    const bar = document.createElement('div');
    bar.className = 'code-toolbar';
    const lang = document.createElement('span');
    lang.className = 'code-lang';
    lang.textContent = langLabel || 'CODE';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'copy-button';
    const defaultLabel = isEnglish ? 'Copy' : '复制';
    copy.textContent = defaultLabel;
    copy.addEventListener('click', async () => {
      try {
        await copyText(getText());
        copy.textContent = isEnglish ? 'Copied' : '已复制';
        copy.classList.add('is-copied');
        showToast(isEnglish ? 'Snippet copied to clipboard' : '代码已复制到剪贴板');
        window.setTimeout(() => {
          copy.textContent = defaultLabel;
          copy.classList.remove('is-copied');
        }, 1800);
      } catch {
        copy.textContent = isEnglish ? 'Unavailable' : '不可用';
      }
    });
    bar.append(lang, copy);
    return bar;
  };

  document.querySelectorAll('.prose figure.highlight').forEach((fig) => {
    if (fig.classList.contains('mermaid') || fig.querySelector('.code-toolbar')) return;
    const classes = [...fig.classList].filter((c) => c !== 'highlight');
    const lang = classes[0] && classes[0] !== 'plaintext' ? classes[0] : 'TEXT';
    fig.prepend(makeToolbar(lang, () => sourceFor(fig)));
  });

  document.querySelectorAll('.prose pre').forEach((pre) => {
    if (pre.closest('figure.highlight') || pre.closest('.code-block-wrap') || pre.closest('.mermaid') || pre.closest('.pub-bib-drawer')) return;
    const code = pre.querySelector('code');
    const match = code?.className.match(/language-([a-zA-Z0-9_+-]+)/);
    const lang = match ? match[1] : 'TEXT';
    const wrap = document.createElement('div');
    wrap.className = 'code-block-wrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.append(makeToolbar(lang, () => sourceFor(pre)), pre);
  });

  /* ---------------- Reading Progress Bar & Sticky TOC ---------------- */
  const postShell = document.querySelector('.post-shell[data-post-page="true"]');
  const progressWrap = document.querySelector('#reading-progress');
  const progressBar = document.querySelector('#reading-progress-bar');
  const tocProgressEl = document.querySelector('#toc-progress');
  const desktopTocLinks = [...document.querySelectorAll('.post-toc .post-toc-nav a[href^="#"]')];

  if (postShell && progressWrap && progressBar) {
    progressWrap.classList.add('is-active');
    const headings = desktopTocLinks
      .map((link) => {
        const raw = link.getAttribute('href').slice(1);
        let id = raw;
        try { id = decodeURIComponent(raw); } catch { /* ignore */ }
        return { link, el: document.getElementById(id) };
      })
      .filter((item) => item.el);

    const setActiveToc = (activeLink) => {
      desktopTocLinks.forEach((link) => link.classList.toggle('is-active', link === activeLink));
    };

    let scrollTicking = false;
    const updateReadingState = () => {
      scrollTicking = false;
      const article = postShell.querySelector('.post-page');
      if (article) {
        const rect = article.getBoundingClientRect();
        const total = Math.max(1, article.offsetHeight - window.innerHeight * 0.72);
        const passed = Math.max(0, -rect.top + window.innerHeight * 0.14);
        const ratio = Math.min(1, passed / total);
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        if (tocProgressEl) tocProgressEl.textContent = `${Math.round(ratio * 100)}%`;
      }

      if (headings.length) {
        if (window.scrollY < 160) {
          setActiveToc(headings[0].link);
          return;
        }
        const offset = window.scrollY + 128;
        let current = headings[0];
        for (const h of headings) {
          if (h.el.offsetTop <= offset) current = h;
          else break;
        }
        setActiveToc(current.link);
      }
    };

    updateReadingState();
    window.addEventListener('scroll', () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateReadingState);
      }
    }, { passive: true });
  }

  /* ---------------- Email Copy ---------------- */
  const emailBtn = document.querySelector('#copy-email-btn');
  emailBtn?.addEventListener('click', async () => {
    const email = emailBtn.dataset.email || '';
    const span = emailBtn.querySelector('span');
    const orig = emailBtn.dataset.label || (isEnglish ? 'Copy email' : '复制邮箱');
    const done = emailBtn.dataset.copied || (isEnglish ? 'Copied' : '已复制');
    try {
      await copyText(email);
      if (span) span.textContent = done;
      emailBtn.classList.add('is-copied');
      showToast(isEnglish ? `Copied ${email}` : `已复制邮箱 ${email}`);
      window.setTimeout(() => {
        if (span) span.textContent = orig;
        emailBtn.classList.remove('is-copied');
      }, 1800);
    } catch { /* ignore */ }
  });

  /* ---------------- Publications: Filter Pills, BibTeX Copy & Drawer ---------------- */
  document.querySelectorAll('.pub-container').forEach((container) => {
    const lang = container.dataset.pubLang || (isEnglish ? 'en' : 'zh');
    const filterBtns = [...container.querySelectorAll('.pub-filter-btn[data-filter]')];
    const groups = [...container.querySelectorAll('.pub-year-group')];

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        groups.forEach((group) => {
          const items = [...group.querySelectorAll('.pub-item')];
          let visibleCount = 0;
          items.forEach((item) => {
            const match = filter === 'all' || item.dataset.pubType === filter;
            item.hidden = !match;
            if (match) visibleCount++;
          });
          group.hidden = visibleCount === 0;
          const countEl = group.querySelector('.pub-year-count');
          if (countEl) {
            countEl.textContent = lang === 'en'
              ? `${visibleCount} ${visibleCount === 1 ? 'entry' : 'entries'}`
              : `${visibleCount} 篇`;
          }
        });
      });
    });
  });

  document.querySelectorAll('.pub-bib-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const bib = btn.dataset.bibtex || '';
      const orig = btn.dataset.label || 'BibTeX';
      const done = btn.dataset.copied || 'Copied';
      try {
        await copyText(bib);
        btn.textContent = done;
        btn.classList.add('is-copied');
        showToast(isEnglish ? 'BibTeX copied to clipboard' : 'BibTeX 引用已复制');
        window.setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove('is-copied');
        }, 1800);
      } catch {
        btn.textContent = isEnglish ? 'Unavailable' : '不可用';
      }
    });
  });

  document.querySelectorAll('.pub-bib-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const drawer = targetId ? document.getElementById(targetId) : null;
      if (!drawer) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      drawer.hidden = expanded;
    });
  });
})();
