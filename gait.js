(() => {
  const section = document.querySelector('#gait');
  if (!section) return;
  const videos = [...section.querySelectorAll('video')];
  const [toggle, restart] = section.querySelectorAll('button');
  const progress = section.querySelector('.gait-bar i');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let pausedByUser = false;
  let running = false;
  let generation = 0;
  let frame;

  function stop() {
    generation++;
    running = false;
    cancelAnimationFrame(frame);
    videos.forEach(video => video.pause());
    toggle.textContent = '두 영상 재생';
  }

  function update() {
    if (!running) return;
    // Restart both at the shorter clip's end without changing either playback rate.
    const end = Math.min(...videos.map(video => video.duration));
    if (videos.some(video => video.ended || video.currentTime >= end)) {
      play(true);
      return;
    }
    if (end > 0) progress.style.transform = 'scaleX(' + videos[0].currentTime / end + ')';
    frame = requestAnimationFrame(update);
  }

  async function play(fromStart) {
    stop();
    const id = generation;
    if (fromStart) {
      videos.forEach(video => { video.currentTime = 0; });
      progress.style.transform = 'scaleX(0)';
    }
    running = true;
    toggle.textContent = 'Ⅱ　일시정지';
    try {
      await Promise.all(videos.map(video => video.play()));
      if (id === generation) update();
    } catch {
      if (id === generation) stop();
    }
  }

  toggle.onclick = () => {
    pausedByUser = running;
    if (running) stop();
    else play(false);
  };
  restart.onclick = () => {
    pausedByUser = false;
    play(true);
  };
  function sync() {
    if (!visible || document.hidden || document.querySelector("#clinic-calendar[open]")) stop();
    else if (!running && !pausedByUser && !reduced.matches && !navigator.connection?.saveData) play(true);
  }
  document.addEventListener('calendar-change', sync);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) section.classList.add('on');
      visible = entry.intersectionRatio >= 0.43;
      sync();
    }, { threshold: [0, 0.43] }).observe(section);
  }
})();
