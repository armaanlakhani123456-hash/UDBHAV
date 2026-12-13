// Each surface is drawn from its own grid of dots. Only visible canvases animate.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI } = Math;
  const tau = 2 * PI;
  const studies = [...document.querySelectorAll('#why-us canvas')].map((canvas, index) => {
    const study = {canvas, index, ctx:canvas.getContext('2d'), visible:false, tilt:0, target:0};
    const region = canvas.parentElement;
    region.addEventListener('pointermove', event => {
      if (reduced.matches || event.pointerType === 'touch') return;
      const bounds = region.getBoundingClientRect();
      study.target = (event.clientX - bounds.left) / bounds.width - .5;
    });
    region.addEventListener('pointerleave', () => study.target = 0);
    return study;
  });

  function paint(study, time) {
    const {ctx, index, w, h} = study;
    if (!ctx || !w || !h) return;
    ctx.clearRect(0, 0, w, h);
    study.tilt = reduced.matches ? 0 : study.tilt + (study.target - study.tilt) * .12;
    const phase = time * .00032 + study.tilt;
    const size = Math.min(h, w);
    const columns = Math.max(38, Math.min(92, Math.floor(size * .5)));
    const rows = Math.round(columns * .42);
    const angle = .22 * sin(phase) + study.tilt * .62;
    const ca = cos(angle), sa = sin(angle);
    const radius = Math.max(.75, size / 164);
    ctx.fillStyle = '#ecf7ff';
    for (let i = 0; i < columns; i++) {
      const u = i / columns * tau;
      for (let j = 0; j < rows; j++) {
        const v = j / rows * tau;
        let x, y, z;
        if (index === 0) {
          // A continuous, twisted loop.
          const t = .32 + .12 * cos(3*u + phase);
          const r = .65 + t * cos(v);
          x = r * cos(u);
          y = r * sin(u) * .62 + .48 * sin(2*u + phase) * .55 + .62*t*sin(v);
          z = t * sin(v) + .48 * sin(u);
        } else if (index === 1) {
          // Concentric rings around a common axis.
          const layer = j % 4;
          const r = .31 + layer * .21 + .056 * cos(v);
          const a = .68 + .65 * layer + phase * .48;
          x = r * cos(u);
          y = r * sin(u) * cos(a) - .056*sin(v)*sin(a);
          z = r * sin(u) * sin(a) + .056*sin(v)*cos(a);
        } else if (index === 2) {
          // A rising surface with a moving crest.
          x = i / (columns - 1) * 2 - 1;
          z = j / (rows - 1) * 2 - 1;
          y = -.38*x + .38*z + .29*sin(4*x + 2*z + phase);
        } else {
          // A spherical mesh with a slowly rippling surface.
          const a = (j / (rows - 1) - .5) * PI;
          const r = .82 + .08 * cos(u*5 + phase + 4*a) * cos(a);
          x = r * cos(a) * cos(u);
          z = r * cos(a) * sin(u);
          y = r * sin(a);
        }
        const px = x*ca - z*sa;
        const py = y*.94 + z*.24;
        const depth = z*ca + x*sa;
        const dot = radius * (.87 + .38 * depth);
        ctx.globalAlpha = Math.max(.12, Math.min(1,.61 + depth*.6));
        ctx.fillRect(w/2 + px*size*.47 - dot, h/2 + py*size*.46 - dot, dot*2, dot*2);
      }
    }
  }

  let frame = 0, last = 0;
  function tick(now) {
    frame = 0;
    if (document.hidden || reduced.matches || !studies.some(s => s.visible)) return;
    if (now - last > 48) {
      studies.forEach(s => { if (s.visible) paint(s, now); });
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (reduced.matches) studies.forEach(s => paint(s, 0));
    if (!frame) frame = requestAnimationFrame(tick);
  }
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) studies.find(s => s.canvas === entry.target).visible = entry.isIntersecting;
    sync();
  });
  const resize = new ResizeObserver(entries => {
    for (const entry of entries) {
      const s = studies.find(study => study.canvas === entry.target);
      const dpr = Math.min(devicePixelRatio,2);
      s.w = entry.contentRect.width;
      s.h = entry.contentRect.height;
      s.canvas.width = Math.round(s.w * dpr);
      s.canvas.height = Math.round(s.h * dpr);
      s.ctx?.setTransform(dpr,0,0,dpr,0,0);
      paint(s, reduced.matches ? 0 : performance.now());
    }
  });
  studies.forEach(s => {resize.observe(s.canvas); visibility.observe(s.canvas)});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
})();
