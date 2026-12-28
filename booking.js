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
})();
