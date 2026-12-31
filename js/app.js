(() => {
  'use strict';
  const root = document.documentElement;
  const prefix = document.body.dataset.root || '';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme
  const THEME_KEY = 'portfolio-theme';
  const applyTheme = (theme) => {
    const mode = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', mode);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'light' ? '#f6f4f1' : '#000000');
    document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(mode === 'light'));
      btn.textContent = mode === 'light' ? 'Dark mode' : 'Light mode';
    });
  };
  try { applyTheme(localStorage.getItem(THEME_KEY) || 'dark'); } catch { applyTheme('dark'); }
  document.addEventListener('click', (event) => {
    const btn = event.target.closest('.theme-toggle-btn');
    if (!btn) return;
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
  });

  // Greeting / compact header
  const nav = document.querySelector('.pill-nav');
  const greeting = document.querySelector('.nav-greeting');
  if (greeting) {
    const hour = new Date().getHours();
    greeting.lastChild.textContent = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  }
  const syncNav = () => nav?.setAttribute('data-compact', String(window.scrollY > 40));
  window.addEventListener('scroll', syncNav, { passive: true });
  syncNav();

  // Menu
  const sheet = document.querySelector('#site-menu');
  const menuBtn = document.querySelector('.menu-toggle');
  const openMenu = () => {
    sheet?.showModal();
    menuBtn?.setAttribute('aria-expanded', 'true');
    document.querySelector('#menu-search-input')?.focus();
  };
  const closeMenu = () => {
    sheet?.close();
    menuBtn?.setAttribute('aria-expanded', 'false');
  };
  menuBtn?.addEventListener('click', () => (sheet?.open ? closeMenu() : openMenu()));
  document.querySelector('.menu-close')?.addEventListener('click', closeMenu);
  sheet?.addEventListener('click', (event) => { if (event.target === sheet) closeMenu(); });
  sheet?.addEventListener('close', () => menuBtn?.setAttribute('aria-expanded', 'false'));
  document.querySelector('.reach-out')?.addEventListener('click', () => { closeMenu(); location.href = `${prefix}contact.html`; });

  // Letter reveal + magnetic hover wave
  let letterIndex = 0;
  const heroLetters = [];
  document.querySelectorAll('[data-split-name]').forEach((word) => {
    const text = word.textContent || '';
    const frag = document.createDocumentFragment();
    for (const letter of text) {
      const span = document.createElement('span');
      span.className = 'name-letter';
      span.dataset.glyph = letter;
      span.style.setProperty('--letter-index', String(letterIndex++));
      const inner = document.createElement('span');
      inner.textContent = letter;
      span.appendChild(inner);
      frag.appendChild(span);
      heroLetters.push(span);
    }
    word.replaceChildren(frag);
  });

  const heroName = document.querySelector('.hero-name');
  if (heroName && heroLetters.length && !reduce && window.matchMedia('(hover: hover)').matches) {
    let hoverRaf = 0;
    let pointerX = 0;
    const clearWave = () => {
      heroLetters.forEach((el) => el.style.setProperty('--hover-p', '0'));
    };
    const updateWave = () => {
      hoverRaf = 0;
      const radius = Math.max(96, heroName.getBoundingClientRect().width * 0.16);
      heroLetters.forEach((el) => {
        const r = el.getBoundingClientRect();
        const center = r.left + r.width / 2;
        const dist = Math.abs(pointerX - center);
        const p = Math.exp(-(dist * dist) / (2 * radius * radius * 0.45));
        el.style.setProperty('--hover-p', p < 0.01 ? '0' : p.toFixed(3));
      });
    };
    heroName.addEventListener('pointermove', (e) => {
      pointerX = e.clientX;
      if (!hoverRaf) hoverRaf = requestAnimationFrame(updateWave);
    }, { passive: true });
    heroName.addEventListener('pointerleave', () => {
      if (hoverRaf) { cancelAnimationFrame(hoverRaf); hoverRaf = 0; }
      clearWave();
    });
  }

  // Reveal
  const reveals = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-visible'));

  // Counters
  const counters = [...document.querySelectorAll('[data-count]')];
  const runCounts = () => {
    counters.forEach((el) => {
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || '';
      if (reduce) { el.textContent = `${target}${suffix}`; return; }
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 1200);
        el.textContent = `${Math.round(target * (1 - Math.pow(1 - p, 3)))}${suffix}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };
  if (counters.length) {
    const stats = document.querySelector('.stats') || counters[0];
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries, obs) => {
        if (entries.some((e) => e.isIntersecting)) { runCounts(); obs.disconnect(); }
      }, { threshold: 0.3 });
      io.observe(stats);
    } else runCounts();
  }

  // Clock — mechanical smooth sweep + interactive 3D tilt & specular light
  const digital = document.querySelector('#ist-digital');
  const hourHand = document.querySelector('#ist-hour');
  const minHand = document.querySelector('#ist-min');
  const secHand = document.querySelector('#ist-sec');
  const gmtHand = document.querySelector('#ist-gmt');
  const watchEl = document.querySelector('#ist-watch');
  const dayEl = document.querySelector('#ist-day');
  const dateEl = document.querySelector('#ist-date');
  let lastMinuteKey = '';
  const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const dateFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', day: '2-digit' });
  const updateClock = () => {
    if (!digital) return;
    const now = new Date();
    const parts = timeFmt.formatToParts(now);
    const get = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
    const h = get('hour'); const m = get('minute'); const s = get('second');
    const ms = reduce ? 0 : now.getMilliseconds();
    const secSmooth = s + ms / 1000;
    const minKey = `${h}:${m}`;
    if (minKey !== lastMinuteKey) {
      lastMinuteKey = minKey;
      digital.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      if (dayEl || dateEl) {
        const dParts = dateFmt.formatToParts(now);
        if (dayEl) dayEl.textContent = (dParts.find((p) => p.type === 'weekday')?.value || '').toUpperCase();
        if (dateEl) dateEl.textContent = dParts.find((p) => p.type === 'day')?.value || '';
      }
      if (watchEl) watchEl.setAttribute('aria-label', `Live time in Ahmedabad IST: ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
    if (gmtHand) gmtHand.style.transform = `rotate(${(h + m / 60 + s / 3600) * 15}deg)`;
    if (hourHand) hourHand.style.transform = `rotate(${(h % 12) * 30 + m * 0.5 + s / 120}deg)`;
    if (minHand) minHand.style.transform = `rotate(${m * 6 + secSmooth * 0.1}deg)`;
    if (secHand) secHand.style.transform = `rotate(${secSmooth * 6}deg)`;
  };
  if (digital) {
    updateClock();
    if (reduce) {
      setInterval(updateClock, 30000);
    } else {
      let watchVisible = true;
      if ('IntersectionObserver' in window && watchEl) {
        new IntersectionObserver((entries) => {
          watchVisible = entries.some((e) => e.isIntersecting);
        }, { threshold: 0.05 }).observe(watchEl);
      }
      const tickWatch = () => {
        if (watchVisible && !document.hidden) updateClock();
        requestAnimationFrame(tickWatch);
      };
      requestAnimationFrame(tickWatch);
    }
  }

  // Interactive 3D tilt + dynamic brushed-steel sheen on watch
  if (watchEl && !reduce && window.matchMedia('(hover: hover)').matches) {
    watchEl.addEventListener('pointermove', (e) => {
      const r = watchEl.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      const ang = (Math.atan2(ny, nx) * 180 / Math.PI) + 90;
      watchEl.classList.add('is-tilting');
      watchEl.style.setProperty('--rx', `${(-ny * 14).toFixed(2)}deg`);
      watchEl.style.setProperty('--ry', `${(nx * 14).toFixed(2)}deg`);
      watchEl.style.setProperty('--lx', nx.toFixed(3));
      watchEl.style.setProperty('--ly', ny.toFixed(3));
      watchEl.style.setProperty('--ang', `${ang.toFixed(1)}deg`);
    }, { passive: true });
    watchEl.addEventListener('pointerleave', () => {
      watchEl.classList.remove('is-tilting');
      watchEl.style.setProperty('--rx', '0deg');
      watchEl.style.setProperty('--ry', '0deg');
      watchEl.style.setProperty('--lx', '-0.62');
      watchEl.style.setProperty('--ly', '-0.78');
      watchEl.style.setProperty('--ang', '-38deg');
    });
  }

  // GitHub
  const heatmap = document.querySelector('#github-heatmap');
  if (heatmap) {
    (async () => {
      try {
        const [profile, contrib] = await Promise.allSettled([
          fetch('https://api.github.com/users/SalmanNaghori'),
          fetch('https://github-contributions-api.jogruber.de/v4/SalmanNaghori?y=last')
        ]);
        if (profile.status === 'fulfilled' && profile.value.ok) {
          const user = await profile.value.json();
          const set = (id, val) => { const n = document.querySelector(id); if (n && typeof val === 'number') n.textContent = String(val); };
          set('#gh-followers', user.followers); set('#gh-repos', user.public_repos); set('#gh-following', user.following);
        }
        if (contrib.status === 'fulfilled' && contrib.value.ok) {
          const data = await contrib.value.json();
          const days = Array.isArray(data.contributions) ? data.contributions : [];
          let sum = 0;
          const frag = document.createDocumentFragment();
          days.forEach((day) => {
            sum += Number(day.count || 0);
            const cell = document.createElement('span');
            cell.className = 'github-cell';
            cell.dataset.level = String(Math.min(4, Math.max(0, Number(day.level || 0))));
            cell.title = `${day.date}: ${day.count} contributions`;
            frag.appendChild(cell);
          });
          heatmap.replaceChildren(frag);
          const total = document.querySelector('#github-total');
          if (total) total.textContent = `${sum} contributions in the last year`;
        }
      } catch {
        const total = document.querySelector('#github-total');
        if (total) total.textContent = 'View the live profile on GitHub';
      }
    })();
  }

  // Search inside the menu
  const searchApi = window.PortfolioSearch;
  const input = document.querySelector('#menu-search-input');
  const results = document.querySelector('#search-results');
  const status = document.querySelector('#search-status');
  const empty = document.querySelector('#search-empty');
  const start = document.querySelector('#search-start');
  if (searchApi && input && results) {
    const items = JSON.parse(document.querySelector('#search-index')?.textContent || '[]');
    const scopes = [...document.querySelectorAll('[data-search-scope]')];
    let scope = 'All';
    const render = () => {
      const query = input.value.trim();
      const matches = searchApi.search(items, query, scope);
      scopes.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.searchScope === scope)));
      const browsing = !query && scope === 'All';
      if (start) start.hidden = !browsing;
      results.hidden = browsing || !matches.length;
      if (empty) empty.hidden = browsing || matches.length > 0;
      results.replaceChildren();
      if (!browsing && matches.length) {
        const list = document.createElement('ul');
        list.className = 'search-result-list';
        matches.forEach((item) => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.className = 'search-result';
          a.href = item.href.startsWith('http') ? item.href : `${prefix}${item.href}`;
          a.innerHTML = `<span class="search-result-location">${item.category}</span><strong class="search-result-title"></strong><span class="search-result-summary"></span>`;
          a.querySelector('.search-result-title').textContent = item.title;
          a.querySelector('.search-result-summary').textContent = item.body || item.metadata || '';
          li.appendChild(a); list.appendChild(li);
        });
        results.appendChild(list);
      }
      if (status) status.textContent = browsing ? 'Search pages, projects, and skills.' : `${matches.length} result${matches.length === 1 ? '' : 's'}`;
    };
    input.addEventListener('input', render);
    scopes.forEach((btn) => btn.addEventListener('click', () => { scope = btn.dataset.searchScope; render(); }));
    document.querySelector('#search-reset')?.addEventListener('click', () => { scope = 'All'; input.value = ''; render(); input.focus(); });
    document.querySelectorAll('[data-search-query]').forEach((btn) => btn.addEventListener('click', () => { input.value = btn.dataset.searchQuery; render(); }));
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') results.querySelector('a')?.click();
    });
    render();
  }

  // Contact
  const tabs = [...document.querySelectorAll('.contact-methods [role=tab]')];
  const panels = [...document.querySelectorAll('.contact-panel')];
  const activate = (tab) => {
    tabs.forEach((t) => { t.setAttribute('aria-selected', String(t === tab)); t.classList.toggle('method-active', t === tab); });
    panels.forEach((p) => { p.hidden = p.id !== tab.getAttribute('aria-controls'); });
  };
  tabs.forEach((tab) => tab.addEventListener('click', () => activate(tab)));
  document.querySelector('#copy-email')?.addEventListener('click', async () => {
    const feedback = document.querySelector('#copy-feedback');
    try { await navigator.clipboard.writeText('salmannaghori@gmail.com'); if (feedback) feedback.textContent = 'Email address copied.'; }
    catch { if (feedback) feedback.textContent = 'Copy this address: salmannaghori@gmail.com'; }
  });
  const form = document.querySelector('#contact-form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = encodeURIComponent(`Portfolio inquiry: ${data.get('topic') || 'Hello'}`);
    const body = encodeURIComponent(`Hi Salman,\n\n${data.get('message')}\n\nFrom: ${data.get('name')}\nEmail: ${data.get('email')}`);
    const feedback = document.querySelector('#contact-feedback');
    if (feedback) feedback.textContent = 'Your email app should open with a prepared message.';
    location.href = `mailto:salmannaghori@gmail.com?subject=${subject}&body=${body}`;
  });

  // Slideshow
  document.querySelectorAll('[data-slideshow]').forEach((rootEl) => {
    const imgs = [...rootEl.querySelectorAll('.slideshow-stage img')];
    const label = rootEl.querySelector('[data-slide-label]');
    const pauseBtn = rootEl.querySelector('[data-slide-pause]');
    let i = 0; let paused = reduce; let timer;
    const stage = rootEl.querySelector('.slideshow-stage');
    const show = (n) => {
      i = (n + imgs.length) % imgs.length;
      const img = imgs[i];
      if (stage && img) {
        const left = img.offsetLeft - (stage.clientWidth - img.clientWidth) / 2;
        stage.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
      }
      if (label) label.textContent = `${String(i + 1).padStart(2, '0')}/${String(imgs.length).padStart(2, '0')}`;
    };
    const play = () => { clearInterval(timer); if (!paused && imgs.length > 1) timer = setInterval(() => show(i + 1), 3200); };
    pauseBtn?.addEventListener('click', () => { paused = !paused; pauseBtn.textContent = paused ? 'Play slideshow' : 'Pause slideshow'; play(); });
    rootEl.querySelector('[data-slide-prev]')?.addEventListener('click', () => show(i - 1));
    rootEl.querySelector('[data-slide-next]')?.addEventListener('click', () => show(i + 1));
    show(0); play();
  });

  document.querySelector('.back-top')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
})();

// Pinned vertical-to-horizontal scroll showcase for Selected work (desktop only)
(() => {
  const section = document.querySelector('#work');
  const strip = document.querySelector('#work-strip');
  if (!section || !strip) return;
  const mq = window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)');
  let maxShift = 0;

  const measure = () => {
    if (!mq.matches) {
      section.classList.remove('is-pinned');
      section.style.height = '';
      strip.style.transform = '';
      maxShift = 0;
      return;
    }
    section.classList.add('is-pinned');
    maxShift = Math.max(0, strip.scrollWidth - window.innerWidth + 40);
    section.style.height = `${window.innerHeight + maxShift}px`;
    update();
  };

  let targetX = 0;
  let currentX = 0;
  let rafId = null;

  const render = () => {
    currentX += (targetX - currentX) * 0.12;
    if (Math.abs(targetX - currentX) < 0.15) currentX = targetX;
    strip.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;
    if (currentX !== targetX) {
      rafId = window.requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  };

  const update = () => {
    if (!mq.matches || maxShift <= 0) return;
    const rect = section.getBoundingClientRect();
    targetX = Math.min(maxShift, Math.max(0, -rect.top));
    if (!rafId) rafId = window.requestAnimationFrame(render);
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  mq.addEventListener?.('change', measure);
  window.addEventListener('load', measure, { once: true });
  measure();

  // Cursor-reactive glass sheen coordinates on cards
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.bento, .work-card, .role-card, .stack-tile').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--gx', `${e.clientX - r.left}px`);
        card.style.setProperty('--gy', `${e.clientY - r.top}px`);
      }, { passive: true });
    });
  }
})();

// Make Stuck on these. stickers draggable inside the board
(() => {
  const board = document.querySelector('.sticker-board');
  if (!board) return;
  let topZ = 10;
  board.querySelectorAll('.sticker-item, .sticker-note').forEach((item) => {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let curX = 0;
    let curY = 0;

    item.querySelectorAll('img').forEach((img) => { img.draggable = false; });
    item.addEventListener('dragstart', (e) => e.preventDefault());
    item.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a')) return;
      e.preventDefault();
      dragging = true;
      topZ += 1;
      item.style.zIndex = String(topZ);
      item.style.cursor = 'grabbing';
      item.style.transition = 'none';
      startX = e.clientX - curX;
      startY = e.clientY - curY;
      item.setPointerCapture?.(e.pointerId);
    });

    item.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const bRect = board.getBoundingClientRect();
      curX = Math.max(-bRect.width * 0.4, Math.min(bRect.width * 0.4, e.clientX - startX));
      curY = Math.max(-bRect.height * 0.35, Math.min(bRect.height * 0.35, e.clientY - startY));
      item.style.transform = `translate3d(${curX}px, ${curY}px, 0) scale(1.06)`;
    });

    const release = () => {
      if (!dragging) return;
      dragging = false;
      item.style.cursor = 'grab';
      item.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
      item.style.transform = `translate3d(${curX}px, ${curY}px, 0) rotate(var(--rot, 0deg))`;
    };
    item.addEventListener('pointerup', release);
    item.addEventListener('pointercancel', release);
  });
})();
