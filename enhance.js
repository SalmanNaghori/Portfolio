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
