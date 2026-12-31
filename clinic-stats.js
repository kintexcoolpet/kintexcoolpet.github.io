(() => {
  'use strict';
  // The existing counter receives only a page key and action, independently of GA.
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
  const measurement = 'G-JHNL9SBT4N';
  const choice = 'clinic-ga-consent';
  const disabled = 'ga-disable-' + measurement;
  function preference() {
    try {
      if (localStorage.getItem('clinic-stats-excluded') === '1') return 'no';
      return localStorage.getItem(choice);
    } catch { return 'no'; }
  }

  function attribution() {
    const params = new URLSearchParams(location.search);
    const source = (params.get('utm_source') || '').toLowerCase();
    const medium = (params.get('utm_medium') || '').toLowerCase();
    const campaign = (params.get('utm_campaign') || '').toLowerCase();
    const result = {page_location: location.origin + location.pathname, page_referrer: ''};
    // Do not forward full referring paths, arbitrary campaign values or search terms.
    if (document.referrer) {
      try {
        const from = new URL(document.referrer);
        if (/^https?:$/.test(from.protocol) && from.hostname !== location.hostname) {
          result.page_referrer = from.origin + '/';
        }
      } catch { /* No usable referrer. */ }
    }
    if (/^(naver|naver_blog|naver_place|naver_cafe|google|google_maps|instagram|threads|facebook|kakao|kakaotalk|daangn|youtube|chatgpt|gemini|claude)$/.test(source)
        && /^(social|referral|organic|cpc|paid_social|messenger|email|qr)$/.test(medium)) {
      result.campaign_source = source;
      result.campaign_medium = medium;
      if (/^(clinic|profile|patella|cruciate|tplo|fracture|hip|surgery|calendar|booking)$/.test(campaign)) {
        result.campaign_name = campaign;
      }
    }
    return result;
  }

  let started = false;
  function tag() { window.dataLayer.push(arguments); }
  function startAnalytics() {
    if (started || preference() !== 'yes') return;
    started = true;
    window[disabled] = false;
    window.dataLayer = window.dataLayer || [];
    tag('consent', 'default', {
      analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied'
    });
    tag('js', new Date());
    tag('config', measurement, {
      ...attribution(), send_page_view:true, allow_google_signals:false,
      allow_ad_personalization_signals:false, cookie_expires: 60 * 60 * 24 * 90
    });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
    document.head.appendChild(script);
  }

  function init() {
    count('view');
    if (preference() === 'yes') return startAnalytics();
    if (preference() === 'no') return;
    const box = document.createElement('section');
    box.setAttribute('aria-label', '선택 방문 통계');
    box.style.cssText = 'position:fixed;z-index:40;bottom:calc(76px + env(safe-area-inset-bottom));right:12px;width:min(360px,calc(100% - 24px));box-sizing:border-box;padding:16px;border:1px solid #cedddc;border-radius:14px;background:white;color:#163a40;box-shadow:0 3px 20px #10283e24;font:14px/1.55 system-ui,sans-serif;word-break:keep-all';
    box.innerHTML = '방문자 수와 유입 경로를 알아보기 위해 Google 애널리틱스 쿠키를 사용해도 될까요? 거절해도 진료 안내와 예약을 이용하실 수 있어요. <a style="color:inherit;text-decoration:underline" href="/stats-settings.html" target="_blank" rel="noopener">자세히 보기</a><div style="display:flex;gap:10px;margin-top:10px"></div>';
    for (const [value,label] of [['no','거절'],['yes','동의']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.style.cssText = 'flex:1;min-height:42px;border:1px solid #1e6763;border-radius:8px;background:#f3faf9;color:#154a47;cursor:pointer;font:600 15px system-ui';
      button.onclick = () => {
        box.remove();
        try { localStorage.setItem(choice,value); } catch { return; }
        if (value === 'yes') startAnalytics();
      };
      box.lastElementChild.appendChild(button);
    }
    document.body.appendChild(box);
  }
  function sync() {
    window[disabled] = preference() !== 'yes';
    if (preference()) document.querySelector('section[aria-label="선택 방문 통계"]')?.remove();
    if (!document.prerendering && !window[disabled]) startAnalytics();
  }
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', sync);
  if (document.prerendering) document.addEventListener('prerenderingchange', init, {once:true});
  else init();

  function contact(action) {
    count(action);
    if (started && preference() === 'yes') {
      tag('event', action + '_click', {send_to:measurement});
    }
  }

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || !event.isTrusted) return;
    const url = new URL(link.href, location.href);
    if (url.protocol === 'tel:') contact('phone');
    else if ((url.hostname === 'map.naver.com' && url.searchParams.get('placePath') === '/booking') ||
             url.href === 'https://m.place.naver.com/pet/37455090/booking') contact('booking');
  });
})();
