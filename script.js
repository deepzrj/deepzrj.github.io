// Progressive enhancement only: every link, image and paragraph works without this file.
(() => {
  const root = document.documentElement;
  const KEY = 'deepthy-portfolio-theme';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = navigator.connection && navigator.connection.saveData;

  // Footer year
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Theme toggle
  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    const sync = () => {
      const dark = root.dataset.theme === 'dark';
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.setAttribute('aria-label', dark ? 'Light mode' : 'Dark mode');
    };
    toggle.hidden = false;
    sync();
    toggle.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, root.dataset.theme); } catch (_) { /* storage unavailable */ }
      sync();
    });
  }

  // Masthead rule appears once the page scrolls
  const masthead = document.querySelector('.masthead');
  if (masthead) {
    const onScroll = () => masthead.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Video thumbnails: silent loops that play in view (or on hover when motion is reduced)
  const videos = [...document.querySelectorAll('.media video')];
  const play = (v) => {
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };
  videos.forEach((v) => {
    const box = v.closest('.media');
    box.classList.add('has-video');
    v.addEventListener('playing', () => box.classList.add('is-playing'));
    v.addEventListener('pause', () => box.classList.remove('is-playing'));
    const host = v.closest('.project, .tile, .pub') || box;
    host.addEventListener('pointerenter', () => { v.preload = 'auto'; play(v); });
    host.addEventListener('focusin', () => play(v));
    host.addEventListener('pointerleave', () => { if (reduceMotion.matches || saveData) v.pause(); });
  });
  if (videos.length && 'IntersectionObserver' in window && !saveData) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting && !reduceMotion.matches) { target.preload = 'auto'; play(target); }
        else if (!isIntersecting) target.pause();
      });
    }, { threshold: 0.35 });
    videos.forEach((v) => io.observe(v));
  }

  // The fresco animates itself (CSS inside the SVG, off under reduced motion).
  // Offer a pause control, and rest the animation while it is off screen.
  const fresco = document.querySelector('[data-fresco]');
  const button = document.querySelector('.fresco-button');
  const status = document.querySelector('.fresco-status');
  if (fresco && button) {
    const lines = [
      'Paused mid-creation. The cat has nine lives to wait.',
      'Paused. The haptic loop holds at 1 kHz, give or take a purr.',
      'Paused. The robot is still booting.',
      'Paused. Somewhere, a Phantom Omni hums approvingly.',
    ];
    let count = 0;
    const setPaused = (on) => {
      fresco.classList.toggle('is-paused', on);
      button.setAttribute('aria-pressed', String(on));
      if (status) status.textContent = on ? lines[count++ % lines.length] : '';
    };
    const toggle = () => setPaused(!fresco.classList.contains('is-paused'));
    const sync = () => {
      button.hidden = reduceMotion.matches;
      if (reduceMotion.matches) setPaused(false);
    };
    sync();
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', sync);
    button.addEventListener('click', toggle);
    fresco.addEventListener('click', () => { if (!reduceMotion.matches) toggle(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        fresco.classList.toggle('is-offscreen', !entry.isIntersecting);
      }).observe(fresco);
    }
  }

  // Home-page cat: sits while the page is still, runs towards you while scrolling down and
  // away while scrolling up, and naps in its bed (petted by a robot) at the bottom.
  // Without this script it simply sits; with reduced motion it never runs.
  const pet = document.querySelector('.pet');
  if (pet) {
    let lastY = window.scrollY;
    let timer = 0;
    const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const settle = () => { pet.dataset.state = atBottom() ? 'rest' : 'idle'; };
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y !== lastY) pet.dataset.dir = y > lastY ? 'down' : 'up';
      lastY = y;
      clearTimeout(timer);
      if (atBottom()) { pet.dataset.state = 'rest'; return; }
      if (!reduceMotion.matches) pet.dataset.state = 'run';
      timer = setTimeout(settle, 220);
    }, { passive: true });
    window.addEventListener('resize', settle);
    settle();
  }
})();
