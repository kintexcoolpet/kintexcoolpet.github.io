(() => {
  'use strict';
  const measurementId = 'G-JHNL9SBT4N';
  const demo = ['localhost', '127.0.0.1'].includes(location.hostname) &&
    new URLSearchParams(location.search).get('clinic_test') === '1';
  if (!demo && (location.hostname !== 'kintexcoolpet.co.kr' ||
      !/^G-[A-Z0-9]+$/.test(measurementId))) return;

  const pages = ['index','patella','cruciate','tplo','small-dog-tplo','patella-cruciate',
    'hip','fracture','stone','general-surgery','cases','director'];
  const page = location.pathname === '/' ? 'index' : location.pathname.slice(1).replace(/\.html$/, '');
  if (!pages.includes(page)) return;
  const key = 'clinicConsentV1';
  function read(store, k) { try { return window[store].getItem(k); } catch { return null; } }
  function save(store, k, value) { try { window[store].setItem(k, value); } catch {} }
  function source() {
    let host = '';
    try { host = new URL(document.referrer).hostname; } catch {}
    if (host === location.hostname || !host) {
      const previous = read('sessionStorage','clinicSource');
      return ['naver_blog','naver','google','instagram','other'].includes(previous) ? previous : 'direct_unknown';
    }
    for (const [name,re] of [
      ['naver_blog',/(^|\.)blog\.naver\.com$/],['naver',/(^|\.)naver\.com$/],
      ['google',/(^|\.)google\.(com|co\.kr)$/],['instagram',/(^|\.)instagram\.com$/]
    ]) if (re.test(host)) return name;
    return 'other';
  }
  function channel(a) {
    const u = new URL(a.href);
    if (u.protocol === 'tel:') return 'phone';
    if (u.hostname === 'map.naver.com' && u.searchParams.get('placePath') === '/booking') return 'naver_booking';
    if (u.hostname === 'booking.naver.com') return 'naver_booking';
    if (['pf.kakao.com','open.kakao.com'].includes(u.hostname)) return 'kakao';
  }
  let enabled = false;
  function start() {
    if (enabled) return;
    enabled = true;
    const origin = source();
    save('sessionStorage','clinicSource',origin);
    const params = {clinic_page:page,clinic_source:origin,
      page_location:location.origin + location.pathname, page_referrer:'',page_title:page};
    function tag() { window.dataLayer.push(arguments); }
    if (!demo) {
      window.dataLayer = window.dataLayer || [];
      tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',
        ad_user_data:'denied',ad_personalization:'denied'});
      tag('js',new Date());
      tag('config',measurementId,{...params,send_page_view:false,allow_google_signals:false,
        allow_ad_personalization_signals:false});
      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
      document.head.append(script);
    }
    function send(event, extra={}) {
      if (!enabled) return;
      const data = {...params,...extra};
      if (demo) {
        document.dispatchEvent(new CustomEvent('clinic-test',{detail:{event,...data}}));
        return;
      }
      tag('event',event,{...data,send_to:measurementId});
    }
    send('page_view');
    document.addEventListener('click', e => {
      const a = e.target.closest?.('a[href]');
      if (!a || e.defaultPrevented) return;
      const kind = channel(a);
      if (kind) send('clinic_contact',{clinic_channel:kind,
        clinic_position:a.closest('.dock')?'dock':a.closest('header')?'header':a.closest('footer')?'footer':'body'});
    },true);
  }
  const panel = document.createElement('aside');
  panel.setAttribute('aria-label','방문 통계 설정');
  panel.style.cssText='background:#eff7f6;color:#102d44;padding:16px 5% 100px;font:15px/1.6 sans-serif';
  document.body.append(panel);
  function show(choice) {
    panel.replaceChildren();
    panel.style.cssText=choice?'background:#eff7f6;color:#102d44;padding:10px 5% 90px;font:14px/1.5 sans-serif':
      'position:fixed;bottom:calc(78px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(94vw,540px);box-sizing:border-box;max-height:45vh;overflow:auto;padding:14px 18px;background:white;color:#102d44;font:14px/1.55 sans-serif;border-radius:14px;box-shadow:0 4px 24px #102d4433;z-index:95';
    function button(label,fn) {
      const b=document.createElement('button');
      b.type='button'; b.textContent=label; b.onclick=fn;
      b.style.cssText='margin:6px;padding:9px 14px;border:1px solid #17655f;background:white;color:#17655f;border-radius:6px';
      panel.append(b);
    }
    if (choice) {
      button('방문 통계 설정',()=>show(null));
      return;
    }
    panel.append(demo?'테스트 모드 · 외부 전송 없음':'동의하시면 Google Analytics 쿠키로 방문 경로와 페이지 조회, 상담 버튼 클릭을 집계합니다. 거절해도 예약과 상담은 그대로 이용할 수 있습니다. 하단에서 언제든 설정을 바꿀 수 있습니다.');
    panel.append(document.createElement('br'));
    button('동의',()=>{save('localStorage',key,'yes');show('yes');start();});
    button('거절',()=>{
      save('localStorage',key,'no');show('no');
      stop();
    });
  }
  function stop() {
    try { sessionStorage.removeItem('clinicSource'); } catch {}
    if (!enabled) return;
    enabled=false;
    window['ga-disable-'+measurementId]=true;
    for (const cookie of document.cookie.split(';')) {
      const name=cookie.split('=')[0].trim();
      if (name==='_ga' || name==='_ga_'+measurementId.slice(2))
        document.cookie=name+'=; Max-Age=0; Path=/; Domain='+location.hostname;
    }
    location.reload();
  }
  window.addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    const value=read('localStorage',key);
    if (value !== 'yes') stop();
    show(value);
    if (value === 'yes') start();
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted && read('localStorage',key) !== 'yes') stop();
  });
  const choice=read('localStorage',key);
  show(choice);
  if (choice==='yes') start();
})();
