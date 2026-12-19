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
