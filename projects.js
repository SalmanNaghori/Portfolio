(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress bar
  const scrollProgress = document.querySelector('.scroll-progress span');
  let ticking = false;
  const updateScroll = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${Math.min(1, window.scrollY / maxScroll)})`;
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  window.addEventListener('resize', updateScroll, { passive: true });
  updateScroll();

  const listRows = [...document.querySelectorAll('.project-row')];
  const detailBlocks = [...document.querySelectorAll('.detail-reveal')];
  const flowSteps = [...document.querySelectorAll('.flow-step')];

  if (!listRows.length && !detailBlocks.length && !flowSteps.length) return;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    [...listRows, ...detailBlocks, ...flowSteps].forEach(el => el.classList.add('is-visible'));
    return;
  }

  // Staggered list rows & general detail blocks
  const revealObserver = new IntersectionObserver((entries, obs) => {
    const visible = entries.filter(entry => entry.isIntersecting);
    visible.forEach((entry, batchIndex) => {
      const el = entry.target;
      const delay = el.classList.contains('project-row')
        ? Math.min(batchIndex, 8) * 40
        : Math.min(batchIndex, 3) * 50;
      el.style.setProperty('--stagger-delay', `${delay}ms`);
      el.classList.add('is-visible');
      obs.unobserve(el);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

  [...listRows, ...detailBlocks].forEach(el => {
    el.classList.add('reveal-ready');
    revealObserver.observe(el);
  });

  // Flow steps reveal strictly one by one as they scroll into view
  let flowQueueIndex = 0;
  let flowResetTimer = 0;
  const flowObserver = new IntersectionObserver((entries, obs) => {
    const entering = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

    entering.forEach(entry => {
      const el = entry.target;
      const delay = flowQueueIndex * 90;
      flowQueueIndex += 1;
      el.style.setProperty('--stagger-delay', `${delay}ms`);
      el.classList.add('is-visible');
      obs.unobserve(el);
    });

    if (entering.length) {
      window.clearTimeout(flowResetTimer);
      flowResetTimer = window.setTimeout(() => { flowQueueIndex = 0; }, 180);
    }
  }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });

  flowSteps.forEach(step => {
    step.classList.add('reveal-ready');
    flowObserver.observe(step);
  });
})();
