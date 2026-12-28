(() => {
  const filters = [...document.querySelectorAll('.case-filter a')];
  const cards = [...document.querySelectorAll('.case-index .case-item')];
  function filterCases() {
    const active = filters.find(a => a.hash === location.hash) || filters[0];
    for (const link of filters) {
      if (link === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const card of cards) {
      card.hidden = active.hash !== '#all' && !card.dataset.groups.split(' ').includes(active.hash.slice(1));
    }
    document.getElementById('case-count').textContent = active.textContent + ' · ' + cards.filter(card => !card.hidden).length + '개 항목';
  }
  if (filters.length) {
    window.addEventListener('hashchange', filterCases);
    filterCases();
  }

  const viewer = document.createElement('dialog');
  if (!viewer.showModal) return;
  viewer.id = 'viewer';
  viewer.setAttribute('aria-labelledby', 'film-title');
  viewer.innerHTML = '<header><strong id="film-title"></strong><button type="button" autofocus>닫기 ×</button></header><img alt="">';
  document.body.append(viewer);
  const photo = viewer.querySelector('img');
  const close = viewer.querySelector('button');
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  document.querySelectorAll('.films a').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      photo.src = link.href;
      photo.alt = link.querySelector('img')?.alt || link.getAttribute('aria-label');
      viewer.querySelector('strong').textContent = photo.alt;
      viewer.showModal();
    });
  });
})();
