(() => {
  const byId = id => document.getElementById(id);
  const guide = byId('full-guide');
  const groups = [
    ['visit'], ['fees'], ['checkup'], ['faq'], ['surgery'], ['joint-care'],
    ['tour','operating'], ['safety','care-guide'], ['decision'], ['cruciate']
  ];
  function reveal() {
    const key = location.hash.slice(1);
    const legacy = {gait:'cruciate.html#gait',experience:'director.html#experience',
      doctor:'director.html',cases:'cases.html',walk:'cruciate.html#gait',
      clinics:'#surgery',more:'#fees','full-guide':'#surgery'};
    if (Object.hasOwn(legacy,key)) { location.replace(legacy[key]); return; }
    const target = byId(key);
    const group = groups.find(ids => ids.includes(key)) ||
      groups.find(ids => ids.some(id => byId(id).contains(target)));
    guide.hidden = !group;
    guide.toggleAttribute('open', !!group);
    byId('compact').hidden = !!group;
    if (!group) {
      window.dispatchEvent(new Event('resize'));
      if (target) target.scrollIntoView({behavior:'instant'});
      return;
    }
    for (const id of groups.flat()) byId(id).hidden = !group.includes(id);
    guide.querySelector('.story').hidden = !group.some(id => ['surgery','joint-care','operating','care-guide'].includes(id));
    byId('surgery').hidden = !group.includes('surgery') && key !== 'joint-care';
    byId('doctor').hidden = !['decision','cruciate'].includes(key);
    byId('more').hidden = !group.some(id => ['fees','checkup'].includes(id));
    if (target.tagName === 'DETAILS') target.open = true;
    if (key === group[0]) window.scrollTo({top:0,behavior:'instant'});
    else target.scrollIntoView({behavior:'instant'});
    window.dispatchEvent(new Event('scroll'));
  }
  window.addEventListener('hashchange', reveal);
  reveal();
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
