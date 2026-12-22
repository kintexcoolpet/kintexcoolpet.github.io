(() => {
  if (!('IntersectionObserver' in window) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });

  function stagger(selector, delay) {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.style.transitionDelay = (index * delay) + 'ms';
      element.classList.add('exready');
      reveal.observe(element);
    });
  }

  stagger('.exhead, .exportrait, .exquote', 90);
  stagger('.exnums div', 95);
  stagger('.exrules article, .exbottom', 85);
})();
