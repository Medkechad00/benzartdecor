// Static code only: route data stays in escaped HTML attributes, never executable text.
// Native anchors must work while the React bundles are still loading.
export const guideNavigationBootstrap = `(() => {
  function follow(event) {
    const link = event.target instanceof Element ? event.target.closest('a[data-guide-targets],a[data-guide-origin]') : null;
    if (!link) return;
    try {
      if (link.dataset.guideOrigin) {
        const origin = JSON.parse(link.dataset.guideOrigin);
        if (typeof origin.id === 'string' && typeof origin.name === 'string' &&
            typeof origin.path === 'string' && origin.path.startsWith('/') && !origin.path.startsWith('//')) {
          sessionStorage.setItem('bd-guide', JSON.stringify(origin));
        }
      }
      if (link.dataset.guideTargets) {
        const saved = JSON.parse(sessionStorage.getItem('bd-guide') || 'null');
        const targets = JSON.parse(link.dataset.guideTargets);
        const route = targets.find(r => r.id === saved?.id) || targets.find(r => r.paths.includes(saved?.path));
        if (route && route.href.startsWith('/') && !route.href.startsWith('//') &&
            new URL(route.href, location.origin).origin === location.origin) link.setAttribute('href', route.href);
      }
    } catch {}
  }
  document.addEventListener('click', follow, true);
  document.addEventListener('auxclick', follow, true);
})();`;
