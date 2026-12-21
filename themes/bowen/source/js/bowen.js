(() => {
  const root = document.documentElement;
  const menu = document.querySelector('#menu-toggle');
  const nav = document.querySelector('.site-nav');
  const themeToggle = document.querySelector('#theme-toggle');
  const searchPanel = document.querySelector('#search-panel');
  const searchToggle = document.querySelector('#search-toggle');
  const searchClose = document.querySelector('#search-close');
  const searchInput = document.querySelector('#search-input');
  const results = document.querySelector('#search-results');
  const isEnglish = document.body.classList.contains('is-en');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Theme Management ---------------- */
  let renderMermaidDiagrams = () => {};
  let redrawSkyrmion = () => {};

  const applyThemeMeta = (theme) => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f8fafc' : '#09090b');
    themeToggle?.setAttribute(
      'aria-label',
      theme === 'dark'
        ? (isEnglish ? 'Switch to light mode' : '切换为浅色模式')
        : (isEnglish ? 'Switch to dark mode' : '切换为暗色模式')
    );
  };

  const setTheme = (theme) => {
    root.dataset.theme = theme;
    try { localStorage.setItem('bowen-theme', theme); } catch { /* storage disabled */ }
    applyThemeMeta(theme);
    renderMermaidDiagrams();
    redrawSkyrmion();
  };

  applyThemeMeta(root.dataset.theme === 'light' ? 'light' : 'dark');
  themeToggle?.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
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

  /* ---------------- Linear-style Bento Spotlight ---------------- */
  if (!reduceMotion) {
    document.querySelectorAll('.bento-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });
  }

  /* ---------------- Command Palette Search (⌘K / /) ---------------- */
  let searchIndex;
  let activeIndex = -1;
  let currentLinks = [];

  const stripText = (html = '') => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return (tmp.textContent || '').replace(/\s+/g, ' ').trim();
  };

  const loadSearch = async () => {
    if (searchIndex) return searchIndex;
    try {
      const response = await fetch('/search.xml');
      if (!response.ok) throw new Error(`Search index request failed: ${response.status}`);
      const xml = new DOMParser().parseFromString(await response.text(), 'text/xml');
      searchIndex = [...xml.querySelectorAll('entry')].map((entry) => ({
        title: entry.querySelector('title')?.textContent || '',
        url: entry.querySelector('url')?.textContent || '',
        text: stripText(entry.querySelector('content')?.textContent || ''),
        date: entry.querySelector('pubDate')?.textContent || ''
      }));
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
    if (!query) return text.slice(0, 90);
    const pos = text.toLowerCase().indexOf(query);
    if (pos < 0) return text.slice(0, 90);
    const start = Math.max(0, pos - 28);
    const prefix = start > 0 ? '…' : '';
    return prefix + text.slice(start, pos + query.length + 62);
  };

  const renderSearch = (query = '') => {
    if (!searchIndex) return;
    const clean = query.trim().toLowerCase();
    const matches = (searchIndex || [])
      .filter((item) => !clean || `${item.title} ${item.text}`.toLowerCase().includes(clean))
      .slice(0, 8);
    results.replaceChildren();
    currentLinks = [];
    activeIndex = -1;

    if (!matches.length) {
      const message = document.createElement('p');
      message.className = 'search-empty';
      message.textContent = clean
        ? (isEnglish ? 'No matching notes found.' : '没有找到匹配的笔记。')
        : (isEnglish ? 'Type a keyword to search notes.' : '输入关键词搜索笔记。');
      results.append(message);
      return;
    }

    matches.forEach((item, idx) => {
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
      title.textContent = item.title;
      const meta = document.createElement('span');
      meta.className = 'search-result-meta';
      meta.textContent = item.date ? item.date.slice(0, 10) : '';
      top.append(title, meta);

      const snippetText = makeSnippet(item.text, clean);
      link.append(top);
      if (snippetText) {
        const snippet = document.createElement('span');
        snippet.className = 'search-result-snippet';
        snippet.textContent = snippetText;
        link.append(snippet);
      }

      link.addEventListener('pointerenter', () => updateSelection(idx));
      results.append(link);
      currentLinks.push(link);
    });
    if (currentLinks.length) activeIndex = 0;
  };

  const openSearch = async () => {
    if (!searchPanel) return;
    searchPanel.classList.add('is-open');
    searchPanel.removeAttribute('inert');
    document.body.style.overflow = 'hidden';
    searchPanel.setAttribute('aria-hidden', 'false');
    searchToggle?.setAttribute('aria-expanded', 'true');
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

  /* ---------------- Interactive Skyrmion & Spin-Wave Canvas ---------------- */
  const canvas = document.querySelector('#skyrmion-canvas');
  const coordsEl = document.querySelector('#field-coords');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const state = {
      width: 0,
      height: 0,
      dpr: 1,
      time: 0,
      targetX: 0,
      targetY: 0,
      coreX: 0,
      coreY: 0,
      rafId: null,
      pointerActive: false
    };

    const getPalette = () => {
      const dark = root.dataset.theme !== 'light';
      return {
        dark,
        gridLine: dark ? 'rgba(255,255,255,0.045)' : 'rgba(15,23,42,0.06)',
        ring: dark ? 'rgba(56,189,248,0.13)' : 'rgba(2,132,199,0.14)',
        ringAccent: dark ? 'rgba(56,189,248,0.34)' : 'rgba(2,132,199,0.36)',
        arrowLow: dark ? [148, 163, 184] : [100, 116, 139],
        arrowMid: dark ? [56, 189, 248] : [2, 132, 199],
        arrowCore: dark ? [224, 242, 254] : [15, 23, 42]
      };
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
      drawFrame();
    };

    const drawFrame = () => {
      const { width: w, height: h, coreX, coreY, time } = state;
      if (!w || !h) return;
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5 + coreX * w * 0.24;
      const cy = h * 0.5 + coreY * h * 0.24;
      const R = Math.min(w, h) * 0.30;

      // Subtle Brillouin-zone / hexagonal reference guides
      ctx.save();
      ctx.strokeStyle = pal.gridLine;
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * 0.145 * i, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Iso-contour rings around the skyrmion core
      const pulse = reduceMotion ? 0 : Math.sin(time * 1.1) * 4;
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = pal.ringAccent;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.68 + pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([2, 8]);
      ctx.strokeStyle = pal.ring;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.18 - pulse * 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Core soft halo
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.95);
      halo.addColorStop(0, pal.dark ? 'rgba(56,189,248,0.18)' : 'rgba(2,132,199,0.12)');
      halo.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.95, 0, Math.PI * 2);
      ctx.fill();

      // 2D lattice of spin vectors (Néel-type skyrmion + propagating spin-wave ripple)
      const cols = Math.max(11, Math.min(17, Math.round(w / 32)));
      const rows = Math.max(9, Math.min(14, Math.round(h / 32)));
      const padX = w * 0.09;
      const padY = h * 0.1;
      const stepX = (w - padX * 2) / (cols - 1);
      const stepY = (h - padY * 2) / (rows - 1);
      const maxLen = Math.min(stepX, stepY) * 0.42;

      for (let ix = 0; ix < cols; ix++) {
        for (let iy = 0; iy < rows; iy++) {
          const x = padX + ix * stepX;
          const y = padY + iy * stepY;
          const dx = x - cx;
          const dy = y - cy;
          const r = Math.hypot(dx, dy);
          const phi = Math.atan2(dy, dx);

          // Skyrmion radial tilt angle Θ(r): π at core → 0 far away
          const spinWave = reduceMotion ? 0 : 0.22 * Math.sin(r * 0.055 - time * 2.1);
          const theta = Math.PI * Math.exp(-Math.pow(r / (R * 0.92), 1.6)) + spinWave * Math.exp(-r / (R * 2.2));
          const inPlane = Math.sin(theta);
          const mz = Math.cos(theta); // -1 at core, +1 at edge

          // Bloch/Néel hybrid chirality for clean vortex aesthetics
          const helicity = phi + Math.PI * 0.28 + (reduceMotion ? 0 : 0.08 * Math.sin(time * 0.9 + r * 0.02));
          const len = Math.max(2.6, Math.abs(inPlane) * maxLen + 2.2);

          // Blend color based on local out-of-plane spin & proximity to core
          const energy = Math.min(1, Math.max(0, (1 - mz) * 0.52 + Math.exp(-Math.pow((r - R * 0.65) / (R * 0.45), 2)) * 0.55));
          const baseC = pal.arrowLow;
          const midC = pal.arrowMid;
          const cr = Math.round(baseC[0] + (midC[0] - baseC[0]) * energy);
          const cg = Math.round(baseC[1] + (midC[1] - baseC[1]) * energy);
          const cb = Math.round(baseC[2] + (midC[2] - baseC[2]) * energy);
          const alpha = (pal.dark ? 0.28 : 0.30) + energy * (pal.dark ? 0.68 : 0.62);

          const vx = Math.cos(helicity) * len;
          const vy = Math.sin(helicity) * len;
          const x1 = x - vx * 0.45;
          const y1 = y - vy * 0.45;
          const x2 = x + vx * 0.55;
          const y2 = y + vy * 0.55;

          ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
          ctx.lineWidth = energy > 0.45 ? 1.55 : 1.15;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          // Tiny dot at vector tip for precision instrument look
          ctx.fillStyle = energy > 0.65
            ? `rgba(${pal.arrowCore[0]},${pal.arrowCore[1]},${pal.arrowCore[2]},${(alpha * 0.95).toFixed(3)})`
            : `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x2, y2, energy > 0.45 ? 1.8 : 1.25, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Crisp topological core marker
      ctx.strokeStyle = pal.dark ? 'rgba(224,242,254,0.85)' : 'rgba(2,132,199,0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = pal.dark ? '#38bdf8' : '#0284c7';
      ctx.beginPath();
      ctx.arc(cx, cy, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const tick = () => {
      if (document.hidden) {
        state.rafId = null;
        return;
      }
      state.time += 0.022;
      if (!state.pointerActive) {
        state.targetX = Math.sin(state.time * 0.38) * 0.16;
        state.targetY = Math.cos(state.time * 0.31) * 0.12;
      }
      state.coreX += (state.targetX - state.coreX) * 0.06;
      state.coreY += (state.targetY - state.coreY) * 0.06;
      if (coordsEl) {
        coordsEl.textContent = `(${state.coreX.toFixed(2)}, ${(-state.coreY).toFixed(2)})`;
      }
      drawFrame();
      state.rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reduceMotion || state.rafId || document.hidden) return;
      state.rafId = window.requestAnimationFrame(tick);
    };

    redrawSkyrmion = drawFrame;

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

    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) startLoop();
    });

    resize();
    startLoop();
  }

  /* ---------------- Mermaid Theme-Aware Rendering ---------------- */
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
      theme: isDark ? 'dark' : 'default',
      themeVariables: isDark
        ? {
            background: '#11141a',
            primaryColor: '#161b22',
            primaryTextColor: '#eceef2',
            primaryBorderColor: 'rgba(56,189,248,0.45)',
            lineColor: '#38bdf8',
            secondaryColor: '#0e1116',
            tertiaryColor: '#11141a'
          }
        : undefined
    });
    mermaidContainers.forEach((diagram) => {
      diagram.removeAttribute('data-processed');
      diagram.textContent = diagram.dataset.mermaidSrc || '';
    });
    window.mermaid.run({ nodes: mermaidContainers, suppressErrors: true });
  };
  renderMermaidDiagrams();

  /* ---------------- Terminal Code Blocks (Language + Copy) ---------------- */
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
        await navigator.clipboard.writeText(getText());
        copy.textContent = isEnglish ? 'Copied' : '已复制';
        window.setTimeout(() => { copy.textContent = defaultLabel; }, 1800);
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
    if (pre.closest('figure.highlight') || pre.closest('.code-block-wrap') || pre.closest('.mermaid')) return;
    const code = pre.querySelector('code');
    const match = code?.className.match(/language-([a-zA-Z0-9_+-]+)/);
    const lang = match ? match[1] : 'TEXT';
    const wrap = document.createElement('div');
    wrap.className = 'code-block-wrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.append(makeToolbar(lang, () => sourceFor(pre)), pre);
  });

  /* ---------------- Post TOC Active Section Highlight ---------------- */
  const tocLinks = [...document.querySelectorAll('.post-toc-nav a[href^="#"]')];
  if (tocLinks.length) {
    const headings = tocLinks
      .map((link) => {
        const raw = link.getAttribute('href').slice(1);
        let id = raw;
        try { id = decodeURIComponent(raw); } catch { /* ignore */ }
        return { link, el: document.getElementById(id) };
      })
      .filter((item) => item.el);

    const setActive = (activeLink) => {
      tocLinks.forEach((link) => link.classList.toggle('is-active', link === activeLink));
    };

    if (headings.length) {
      setActive(headings[0].link);
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((entry) => entry.isIntersecting);
          if (visible.length) {
            const topEntry = visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
            const found = headings.find((h) => h.el === topEntry.target);
            if (found) setActive(found.link);
          }
        },
        { rootMargin: '-84px 0px -65% 0px', threshold: 0 }
      );
      headings.forEach((h) => observer.observe(h.el));

      window.addEventListener('scroll', () => {
        if (window.scrollY < 160) {
          setActive(headings[0].link);
          return;
        }
        const offset = window.scrollY + 120;
        let current = headings[0];
        for (const h of headings) {
          if (h.el.offsetTop <= offset) current = h;
          else break;
        }
        setActive(current.link);
      }, { passive: true });
    }
  }

  /* ---------------- One-Click Copy: Email & BibTeX ---------------- */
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

  const emailBtn = document.querySelector('#copy-email-btn');
  emailBtn?.addEventListener('click', async () => {
    const email = emailBtn.dataset.email || '';
    const span = emailBtn.querySelector('span');
    const orig = emailBtn.dataset.label || (isEnglish ? 'Copy email' : '复制邮箱');
    const done = emailBtn.dataset.copied || (isEnglish ? 'Copied!' : '已复制');
    try {
      await copyText(email);
      if (span) span.textContent = done;
      emailBtn.classList.add('is-copied');
      window.setTimeout(() => {
        if (span) span.textContent = orig;
        emailBtn.classList.remove('is-copied');
      }, 1800);
    } catch { /* ignore */ }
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
        window.setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove('is-copied');
        }, 1800);
      } catch {
        btn.textContent = isEnglish ? 'Unavailable' : '不可用';
      }
    });
  });
})();
