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

const menu = document.querySelector('.site-menu');
document.addEventListener('click', event => {
  if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) {
    menu.open = false;
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target)) menu.open = false;
});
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
