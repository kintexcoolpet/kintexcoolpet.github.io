(() => {
  // On phones the desktop Maps link opens an app-install prompt.
  const mobileBooking = matchMedia('(max-width: 720px), (pointer: coarse)');
  for (const link of document.querySelectorAll('a[href^="https://map.naver.com/p/entry/place/37455090"]')) {
    const desktop = new URL(link.href);
    if (desktop.searchParams.get('placePath') !== '/booking') continue;
    const updateLink = () => {
      link.href = mobileBooking.matches ? 'https://m.place.naver.com/pet/37455090/booking' : desktop.href;
    };
    mobileBooking.addEventListener('change', updateLink);
    updateLink();
  }
  const byId = id => document.getElementById(id);
  const guide = byId('full-guide');
  const menu = byId('menuBox');
  const toggle = document.querySelector('#compact header button');
  function showMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.onclick = () => showMenu(menu.hidden);
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) showMenu(false);
    const link = event.target.closest('a');
    if (link && link.pathname === location.pathname && link.hash) reveal(link.hash);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { showMenu(false); toggle.focus(); }
  });
  function reveal(hash) {
    const target = byId(hash.slice(1));
    if (!target || !guide.contains(target)) return;
    for (let node = target; node; node = node.parentElement) {
      if (node.tagName === 'DETAILS') node.open = true;
    }
    requestAnimationFrame(() => target.scrollIntoView());
  }
  window.addEventListener('hashchange', () => reveal(location.hash));
  reveal(location.hash);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const video = byId('lecture');
  const play = document.querySelector('#compact aside button');
  let visible = false, paused = reduced.matches || navigator.connection?.saveData;
  function sync() {
    if (paused || !visible || document.hidden || document.querySelector('#clinic-calendar[open]')) video.pause();
    else video.play().catch(() => { play.textContent = '▷'; });
  }
  video.onplay = () => play.textContent = 'Ⅱ';
  video.onpause = () => play.textContent = '▷';
  play.textContent = '▷';
  play.onclick = () => { paused = !video.paused; sync(); };
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('calendar-change', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    sync();
  }, {threshold:[0,.25]}).observe(byId('lecture-scene'));

  for (const rail of [byId('surgeries'), byId('rail')]) {
    const [number, prev, next] = rail.nextElementSibling.children;
    const step = () => rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    function update() {
      prev.disabled = rail.scrollLeft < 2;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
      const count = rail.children.length;
      number.value = (next.disabled ? count : 1 + Math.round(rail.scrollLeft / step())) + ' / ' + count;
    }
    const go = d => rail.scrollBy({left:d * step(),behavior:reduced.matches?'instant':'smooth'});
    prev.onclick = () => go(-1);
    next.onclick = () => go(1);
    rail.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    update();
  }
})();
