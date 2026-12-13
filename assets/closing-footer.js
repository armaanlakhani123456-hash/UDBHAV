(() => {
  const sky = document.querySelector('.footer-sky');
  const canvas = sky?.querySelector('.footer-ascii');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame, width, height, visible = false;
  let x = 0, y = 0, strength = 0, target = 0;

  // Build a ribbon of digital type where the white background turns blue.
  function paint() {
    const mobile = width < 700;
    const step = mobile ? 8 : 11;
    const radius = Math.min(180, width * .32);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'white';
    ctx.font = (mobile ? 10 : 13) + 'px monospace';
    const rows = mobile ? 10 : 16;
    for (let i = 0; i <= width / step; i++) {
      const left = i * step;
      const u = left / width;
      const ridge = height * (.32 + .063 * Math.sin(7 * u - 2.5) + .04 * Math.cos(13 * u));
      for (let j = -rows; j <= rows; j++) {
        const v = j / rows;
        const top = ridge + v * height * (.24 + .075 * Math.sin(9 * u + v));
        const dx = left - x, dy = top - y;
        const near = strength * Math.max(0, 1 - Math.hypot(dx,dy) / radius) ** 2;
        const density = (1 - Math.abs(v)) ** 2;
        const seed = ((i * 73 + j * j * 11 + i * j) % 97) / 97;
        ctx.globalAlpha = density * (.1 + seed * .43) + near * .45;
        const mark = near > .22 ? '+*#:'[(i + j + rows) % 4] : seed > .88 ? '+' : seed > .68 ? ':' : '.';
        ctx.fillText(mark, left + dx * near, top + dy * near - 14 * near);
      }
    }
  }

  function animate() {
    frame = null;
    strength += (target - strength) * .16;
    if (Math.abs(target - strength) < .01) strength = target;
    paint();
    if (strength !== target) frame = requestAnimationFrame(animate);
  }

  function point(event) {
    if (!visible || reduced.matches) return;
    const box = sky.getBoundingClientRect();
    x = event.clientX - box.left;
    y = event.clientY - box.top;
    target = 1;
    if (!frame) frame = requestAnimationFrame(animate);
  }
  function reset() {
    target = 0;
    if (!frame && strength) frame = requestAnimationFrame(animate);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    frame = null;
    strength = target = 0;
    if (!visible) return;
    width = sky.clientWidth;
    height = sky.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    paint();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }, {rootMargin:'150px'}).observe(sky);
  new ResizeObserver(refresh).observe(sky);
  reduced.addEventListener('change', refresh);
  sky.addEventListener('pointermove', point, {passive:true});
  sky.addEventListener('pointerdown', point, {passive:true});
  sky.addEventListener('pointerleave', reset);
  sky.addEventListener('pointercancel', reset);
})();
