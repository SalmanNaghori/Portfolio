(() => {
  'use strict';
  const STORAGE_KEY = 'portfolio-theme';
  const root = document.documentElement;
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    const mode = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', mode);
    if (metaTheme) metaTheme.setAttribute('content', mode === 'light' ? '#fffdfc' : '#08070a');
    const btn = document.querySelector('#theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(mode === 'light'));
      const label = btn.querySelector('.theme-toggle-label');
      const icon = btn.querySelector('.theme-toggle-icon');
      if (label) label.textContent = mode === 'light' ? 'Dark' : 'Light';
      if (icon) icon.textContent = mode === 'light' ? '☾' : '☀';
    }
  };

  try {
    applyTheme(localStorage.getItem(STORAGE_KEY) || 'dark');
  } catch {
    applyTheme('dark');
  }

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('#theme-toggle');
    if (!btn) return;
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* ignore storage errors */ }
  });

  // Right-edge scroll progress thumb.
  const thumb = document.querySelector('.edge-scroll-thumb');
  if (thumb) {
    let ticking = false;
    const syncScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      thumb.style.transform = `scaleY(${Math.min(1, Math.max(0, window.scrollY / max))})`;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(syncScroll);
      }
    }, { passive: true });
    window.addEventListener('resize', syncScroll, { passive: true });
    syncScroll();
  }

  // Live Ahmedabad (IST / Asia/Kolkata) analog + digital clock.
  const digitalEl = document.querySelector('#ist-digital');
  const hourHand = document.querySelector('#ist-hour');
  const minHand = document.querySelector('#ist-min');
  const secHand = document.querySelector('#ist-sec');
  const updateClock = () => {
    if (!digitalEl) return;
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).formatToParts(now);
    const get = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
    const h = get('hour');
    const m = get('minute');
    const s = get('second');
    digitalEl.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    if (hourHand) hourHand.style.transform = `rotate(${((h % 12) * 30) + (m * 0.5)}deg)`;
    if (minHand) minHand.style.transform = `rotate(${m * 6 + s * 0.1}deg)`;
    if (secHand) secHand.style.transform = `rotate(${s * 6}deg)`;
  };
  if (digitalEl) {
    updateClock();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setInterval(updateClock, reduced ? 30000 : 1000);
  }

  // Real public GitHub stats & contribution heatmap for SalmanNaghori (no fabricated numbers).
  const heatmapEl = document.querySelector('#github-heatmap');
  const totalEl = document.querySelector('#github-total');
  const statusEl = document.querySelector('#github-status');
  const followersEl = document.querySelector('#gh-followers');
  const reposEl = document.querySelector('#gh-repos');
  const followingEl = document.querySelector('#gh-following');

  if (heatmapEl) {
    const loadGitHub = async () => {
      try {
        const [profileRes, contribRes] = await Promise.allSettled([
          fetch('https://api.github.com/users/SalmanNaghori'),
          fetch('https://github-contributions-api.jogruber.de/v4/SalmanNaghori?y=last')
        ]);

        if (profileRes.status === 'fulfilled' && profileRes.value.ok) {
          const user = await profileRes.value.json();
          if (followersEl && typeof user.followers === 'number') followersEl.textContent = String(user.followers);
          if (reposEl && typeof user.public_repos === 'number') reposEl.textContent = String(user.public_repos);
          if (followingEl && typeof user.following === 'number') followingEl.textContent = String(user.following);
        }

        if (contribRes.status === 'fulfilled' && contribRes.value.ok) {
          const data = await contribRes.value.json();
          const days = Array.isArray(data.contributions) ? data.contributions : [];
          if (days.length) {
            const frag = document.createDocumentFragment();
            let sum = 0;
            days.forEach((day) => {
              sum += Number(day.count || 0);
              const cell = document.createElement('span');
              cell.className = 'github-cell';
              cell.dataset.level = String(Math.min(4, Math.max(0, Number(day.level || 0))));
              cell.title = `${day.date}: ${day.count} contributions`;
              frag.appendChild(cell);
            });
            heatmapEl.replaceChildren(frag);
            if (totalEl) totalEl.textContent = `${sum} contributions`;
            if (statusEl) statusEl.textContent = 'Last 12 months · Live from GitHub';
            return;
          }
        }
        if (statusEl) statusEl.textContent = 'Live contribution graph unavailable right now — view profile on GitHub.';
      } catch {
        if (statusEl) statusEl.textContent = 'Live contribution graph unavailable right now — view profile on GitHub.';
      }
    };
    loadGitHub();
  }
})();

// Interactive dotted 3D globe pinned to Ahmedabad, India (23.02° N, 72.57° E).
(() => {
  const canvas = document.querySelector('#globe-canvas');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const size = 220;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  ctx.scale(dpr, dpr);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cx = size / 2;
  const cy = size / 2;
  const R = 84;
  // Center initially on Ahmedabad, India (lon 72.57°E, lat 23.02°N)
  const pinLat = 23.02 * (Math.PI / 180);
  const pinLon = 72.57 * (Math.PI / 180);
  let rotY = -pinLon;
  let rotX = pinLat * 0.72;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let velY = reduced ? 0 : 0.0022;

  // Fibonacci sphere lattice of dots
  const dots = [];
  const count = 420;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    dots.push({ x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius });
  }

  // Approximate Ahmedabad vector in sphere coordinates
  const pin = {
    x: Math.cos(pinLat) * Math.cos(pinLon),
    y: -Math.sin(pinLat),
    z: Math.cos(pinLat) * Math.sin(pinLon)
  };

  const project = (pt) => {
    // Rotate Y
    const cy1 = Math.cos(rotY);
    const sy1 = Math.sin(rotY);
    const x1 = pt.x * cy1 - pt.z * sy1;
    const z1 = pt.x * sy1 + pt.z * cy1;
    // Rotate X
    const cx1 = Math.cos(rotX);
    const sx1 = Math.sin(rotX);
    const y2 = pt.y * cx1 - z1 * sx1;
    const z2 = pt.y * sx1 + z1 * cx1;
    return { x: cx + x1 * R, y: cy + y2 * R, z: z2 };
  };

  const draw = () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    ctx.clearRect(0, 0, size, size);

    // Subtle rim circle
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = isLight ? 'rgba(180, 49, 109, 0.16)' : 'rgba(240, 143, 185, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Soft equator & meridian rings
    ctx.beginPath();
    ctx.ellipse(cx, cy, R, R * Math.max(0.18, Math.abs(Math.sin(rotX))), 0, 0, Math.PI * 2);
    ctx.strokeStyle = isLight ? 'rgba(36, 31, 42, 0.08)' : 'rgba(255, 255, 255, 0.07)';
    ctx.stroke();

    for (let i = 0; i < dots.length; i += 1) {
      const p = project(dots[i]);
      const depth = (p.z + 1) / 2;
      if (depth < 0.12) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 0.7 + depth * 1.15, 0, Math.PI * 2);
      ctx.fillStyle = isLight
        ? `rgba(36, 31, 42, ${(0.08 + depth * 0.34).toFixed(3)})`
        : `rgba(246, 243, 246, ${(0.08 + depth * 0.36).toFixed(3)})`;
      ctx.fill();
    }

    // Glowing pin for Ahmedabad
    const pPin = project(pin);
    if (pPin.z > -0.1) {
      const pulse = ctx.createRadialGradient(pPin.x, pPin.y, 1, pPin.x, pPin.y, 18);
      pulse.addColorStop(0, isLight ? 'rgba(201, 68, 128, 0.7)' : 'rgba(240, 143, 185, 0.85)');
      pulse.addColorStop(1, 'rgba(240, 143, 185, 0)');
      ctx.beginPath();
      ctx.arc(pPin.x, pPin.y, 18, 0, Math.PI * 2);
      ctx.fillStyle = pulse;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(pPin.x, pPin.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? '#c94480' : '#f08fb9';
      ctx.fill();
      ctx.strokeStyle = isLight ? '#ffffff' : '#08070a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    rotY += dx * 0.009;
    rotX = Math.max(-1.1, Math.min(1.1, rotX + dy * 0.009));
    velY = dx * 0.0005;
    draw();
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  draw();
  if (!reduced) {
    const tick = () => {
      if (!dragging) {
        rotY += velY || 0.0018;
        velY *= 0.96;
      }
      draw();
      window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  }
})();
