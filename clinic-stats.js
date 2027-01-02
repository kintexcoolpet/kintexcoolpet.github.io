(() => {
  'use strict';
  // Aggregate keys only. No identifier or raw URL is sent to the counter.
  const endpoint = 'https://script.google.com/macros/s/AKfycbx5eNVaLLF2xwNH1oGHRWx5J1x7tTV4jGJiQPR5VCbZknoqAjumhQfSdTvgVS8chLq1/exec';
  if (!endpoint || location.hostname !== 'kintexcoolpet.co.kr' ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  const pages = ['index','patella','cruciate','tplo','small-dog-tplo','patella-cruciate',
    'hip','fracture','stone','general-surgery','cases','director'];
  const page = location.pathname === '/' ? 'index' : location.pathname.slice(1).replace(/\.html$/, '');
  if (!pages.includes(page)) return;

  function count(action) {
    return sendCount(page + '.' + action);
  }
  function sendCount(body) {
    try {
      if (localStorage.getItem('clinic-stats-excluded') === '1') return;
    } catch {
      // Respect browsers that block site storage.
      return;
    }
    return fetch(endpoint, {
      method: 'POST', mode: 'no-cors', credentials: 'omit',
      referrerPolicy: 'no-referrer', keepalive: true, body
    }).then(() => true, () => false);
  }

  function firstSource() {
    const source = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase();
    if (/^(naver|naver_blog|naver_place|naver_cafe|google|google_maps|instagram|threads|facebook|kakao|kakaotalk|daangn|youtube|chatgpt|gemini|claude|daum|bing)$/.test(source)) return source;
    if (!document.referrer) return 'direct_unknown';
    let host;
    try { host = new URL(document.referrer).hostname; } catch { return 'direct_unknown'; }
    if (host === location.hostname) return 'internal';
    const domains = [
      ['blog.naver.com','naver_blog'], ['cafe.naver.com','naver_cafe'],
      ['place.naver.com','naver_place'], ['map.naver.com','naver_place'],
      ['naver.com','naver'], ['maps.google.com','google_maps'],
      ['gemini.google.com','gemini'], ['google.com','google'], ['google.co.kr','google'],
      ['instagram.com','instagram'], ['threads.net','threads'], ['threads.com','threads'],
      ['facebook.com','facebook'], ['daum.net','daum'], ['kakao.com','kakao'],
      ['daangn.com','daangn'], ['youtube.com','youtube'], ['chatgpt.com','chatgpt'],
      ['claude.ai','claude'], ['bing.com','bing']
    ];
    const match = domains.find(([domain]) => host === domain || host.endsWith('.' + domain));
    return match ? match[1] : 'other';
  }

  async function dailyVisit() {
    const key = 'clinic-visit-kst';
    const day = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
    const record = async () => {
      if (localStorage.getItem('clinic-stats-excluded') === '1' || localStorage.getItem(key) === day) return;
      const source = firstSource();
      localStorage.setItem(key, day);
      if (!await sendCount('uv.' + source) && localStorage.getItem(key) === day) localStorage.removeItem(key);
    };
    try {
      if (navigator.locks) await navigator.locks.request(key, record);
      else await record();
    } catch { /* Storage blocked or page closed. */ }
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
    dailyVisit();
    if (preference() === 'yes') return startAnalytics();
  }
  function sync() {
    window[disabled] = preference() !== 'yes';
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
