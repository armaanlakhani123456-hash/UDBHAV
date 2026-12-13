(() => {
  const hero = document.querySelector('.record-hero');
  if (!hero) return;
  const disc = hero.querySelector('.record-plate');
  const label = disc.querySelector('.record-label');
  const canvas = hero.querySelector('.record-wave');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame, x = 0, y = 0, track = 0;

  // A dotted waveform drawn at the actual width of the hero, including on rotation.
  function drawWave() {
    if (!ctx) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.scale(scale, scale);
    const mobile = w <= 700;
    const step = mobile ? 5 : 7;
    const ink = ctx.createLinearGradient(0, 0, w, 0);
    ink.addColorStop(0, '#d5efff77');
    ink.addColorStop(.25, mobile ? '#cedfff59' : '#cedfff14');
    ink.addColorStop(.6, '#d5efff80');
    ink.addColorStop(1, '#e6f6ffcc');
    ctx.fillStyle = ink;
    for (let row = 0; row < 55; row++) {
      const t = row / 54;
      ctx.globalAlpha = Math.sin(Math.PI * t) ** 1.4;
      ctx.beginPath();
      for (let px = 0; px < w; px += step) {
        const u = px / w;
        const wave = Math.sin(9 * u + t * 3.6 - 2) + .35 * Math.sin(14 * u - t * 2);
        const height = mobile ? .57 + .18 * t + wave * .055 : .63 - .27 * u + .22 * t + wave * .116;
        const r = (.6 + t * .86) * (mobile ? .76 : 1);
        ctx.moveTo(px + r, h * height);
        ctx.arc(px, h * height, r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  function reflect() {
    frame = 0;
    if (reduced.matches) x = y = track = 0;
    const progress = reduced.matches ? 0 : Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
    disc.style.setProperty('--turn', (-18 + progress * 38) + 'deg');
    disc.style.setProperty('--pitch', (13 - y * 10) + 'deg');
    disc.style.setProperty('--yaw', (-22 + x * 12) + 'deg');
    disc.style.setProperty('--gleam', (x * 24 + y * 16 + track * 30 + progress * 90) + 'deg');
  }
  function update() {
    if (!frame) frame = requestAnimationFrame(reflect);
  }
  hero.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || reduced.matches) return;
    const box = hero.getBoundingClientRect();
    x = 2 * (e.clientX - box.left) / box.width - 1;
    y = 2 * (e.clientY - box.top) / box.height - 1;
    update();
  });
  hero.addEventListener('pointerleave', () => { x = y = 0; update(); });
  let visible = false;
  function syncMotion() {
    if (visible && !reduced.matches) {
      window.addEventListener('scroll', update, {passive: true});
    } else {
      window.removeEventListener('scroll', update);
    }
    update();
  }
  reduced.addEventListener('change', syncMotion);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }).observe(hero);

  const tracks = [...hero.querySelectorAll('.record-tracks a')];
  function selectTrack() {
    const active = tracks.find(a => a.matches(':focus-visible')) || tracks.find(a => a.matches(':hover'));
    track = tracks.indexOf(active) + 1;
    label.textContent = active ? active.textContent.trim().toUpperCase() : 'SELECTED WORK';
    update();
  }
  for (const link of tracks) {
    for (const event of ['focus', 'blur', 'pointerenter', 'pointerleave']) {
      link.addEventListener(event, selectTrack);
    }
  }
  new ResizeObserver(drawWave).observe(canvas);
})();
