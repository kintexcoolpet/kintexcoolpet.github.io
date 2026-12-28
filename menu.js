// Show only upcoming schedule changes, using the clinic's time zone.
function updateHolidayNotice() {
  if (document.querySelector('#clinic-calendar')) return;
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  const periods = [
    ['2026-12-25', '2026년 12월 23일(수)~25일(금) 휴진'],
    ['2026-12-30', '12월 30일(수) 정상 진료 10:00–19:00'],
    ['2027-01-01', '2027년 1월 1일(금) 휴진']
  ].filter(([end]) => today <= end);
  document.querySelector('#holiday-notice')?.remove();
  if (!periods.length) return;
  const notice = document.createElement('aside');
  notice.id = 'holiday-notice';
  notice.setAttribute('aria-label', '연말연시 진료 안내');
  const title = document.createElement('strong');
  title.textContent = '진료 안내';
  notice.append(title);
  for (const [, label] of periods) {
    const item = document.createElement('span');
    item.textContent = label;
    notice.append(item);
  }
  document.querySelector('header')?.after(notice);
}
updateHolidayNotice();
window.addEventListener('pageshow', updateHolidayNotice);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateHolidayNotice();
});

// Keep the original HTML directory as the no-script fallback.
(() => {
  const fallback = document.querySelector('.site-menu');
  const hero = document.querySelector('#compact header button');
  const button = hero || document.createElement('button');
  button.classList.add('directory-toggle');
  button.setAttribute('aria-label', '전체 메뉴');
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', 'directory');
  if (!hero) {
    button.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M2 5H22M2 12H22M2 19H22"/></svg>';
    fallback.parentElement.prepend(button);
  }
  const dialog = document.createElement('dialog');
  dialog.id = 'directory';
  dialog.setAttribute('aria-labelledby', 'directory-title');
  dialog.innerHTML = '<div class="directory-top"><a href="./" id="directory-title"><img src="images/logo.png" alt="">쿨펫외과동물병원</a><button type="button" aria-label="메뉴 닫기" autofocus>×</button></div>';
  const list = fallback.querySelector('[role=navigation]');
  for (const a of list.querySelectorAll('a')) {
    if (hero && a.hash) a.setAttribute('href', a.hash);
    if (a.pathname === location.pathname && !a.hash) a.setAttribute('aria-current','page');
  }
  dialog.append(list);
  if (hero) fallback.replaceWith(button.cloneNode(true));
  else fallback.remove();
  const contact = document.querySelector('footer .contact-row').cloneNode(true);
  contact.className = 'directory-contact';
  dialog.append(contact);
  document.body.append(dialog);
  const floating = document.createElement('button');
  floating.type = 'button';
  floating.className = 'directory-toggle directory-fixed';
  floating.setAttribute('aria-haspopup','dialog');
  floating.setAttribute('aria-controls','directory');
  floating.append(button.querySelector('svg').cloneNode(true), '전체 메뉴');
  floating.hidden = true;
  document.body.prepend(floating);
  const triggers = [...document.querySelectorAll('header .directory-toggle')];
  function syncMenu() {
    floating.hidden = triggers.some(el => {
      const rect = el.getBoundingClientRect();
      return rect.height && rect.bottom > 0 && rect.top < 70;
    });
  }
  syncMenu();
  window.addEventListener('scroll', syncMenu, {passive:true});
  window.addEventListener('resize', syncMenu);
  window.addEventListener('pageshow', syncMenu);
  for (const trigger of document.querySelectorAll('.directory-toggle')) {
    trigger.onclick = () => { dialog.showModal(); dialog.scrollTop = 0; };
  }
  dialog.addEventListener('click', event => {
    if (event.target.closest('a,button') || event.target === dialog) dialog.close();
  });
})();
for (const link of document.querySelectorAll('header nav a')) {
  if (link.pathname === location.pathname && !link.hash) link.setAttribute('aria-current', 'page');
}

function revealSection(){
  const item = document.getElementById(location.hash.slice(1));
  const section = item?.closest("details.extra");
  if (section) { section.open = true; item.scrollIntoView(); }
}
window.addEventListener("hashchange", revealSection);
revealSection();
