// Apply the saved theme before styles paint; storage may be unavailable for local files.
(() => {
  try {
    const saved = localStorage.getItem('deepthy-portfolio-theme');
    const dark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  } catch (_) { document.documentElement.dataset.theme = 'light'; }
})();
