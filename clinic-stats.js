(() => {
  'use strict';
  // Public write-only counter. Never send full URLs or identifiers.
  const endpoint = 'https://script.google.com/macros/s/AKfycbx5eNVaLLF2xwNH1oGHRWx5J1x7tTV4jGJiQPR5VCbZknoqAjumhQfSdTvgVS8chLq1/exec';
  if (!endpoint || location.hostname !== 'kintexcoolpet.co.kr' ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  const pages = ['index','patella','cruciate','tplo','small-dog-tplo','patella-cruciate',
    'hip','fracture','stone','general-surgery','cases','director'];
  const page = location.pathname === '/' ? 'index' : location.pathname.slice(1).replace(/\.html$/, '');
  if (!pages.includes(page)) return;

  function count(action) {
    try {
      if (localStorage.getItem('clinic-stats-excluded') === '1') return;
    } catch {
      // Respect browsers that block site storage.
      return;
    }
    fetch(endpoint, {
      method: 'POST', mode: 'no-cors', credentials: 'omit',
      referrerPolicy: 'no-referrer', keepalive: true, body: page + '.' + action
    }).catch(() => {});
  }
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', () => count('view'), {once: true});
  } else count('view');

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || !event.isTrusted) return;
    const url = new URL(link.href, location.href);
    if (url.protocol === 'tel:') count('phone');
    else if ((url.hostname === 'map.naver.com' && url.searchParams.get('placePath') === '/booking') ||
             url.href === 'https://m.place.naver.com/pet/37455090/booking') count('booking');
  });
})();
