(() => {
  const hero = document.querySelector('.sky-hero');
  const layer = hero?.querySelector('.sky-layer');
  const image = layer?.querySelector('img');
  const canvas = layer?.querySelector('.sky-dust');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !image) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, dust, frame, previous = 0, elapsed = 0, visible = false;
  let targetX = 0, targetY = 0, windX = 0, windY = 0;

  // Locate the upper edge of the clouds once, in the photograph's own coordinates.
  function readClouds() {
    const sample = document.createElement('canvas');
    sample.width = 240;
    sample.height = 135;
    const brush = sample.getContext('2d');
    brush.drawImage(image, 0, 0, 240, 135);
    const pixels = brush.getImageData(0, 0, 240, 135).data;
    return Array.from({length:240}, (_, x) => {
      let y = 42;
      while (y < 134 && pixels[(240 * y + x) * 4] < 100) y++;
      return y / 135;
    });
  }

  function start() {
    if (!image.naturalWidth) return;
    const ridge = readClouds();
    function resize() {
      width = layer.clientWidth;
      height = layer.clientHeight;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.scale(ratio, ratio);
      ctx.font = '11px monospace';
      ctx.fillStyle = '#e4f4ff';
      // Match the image's cover crop and 50% 65% focal point.
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
      dust = Array.from({length:Math.min(width, 1850)}, (_, i) => {
        const x = Math.random() * width;
        const column = Math.floor(((x - width / 2) / w + .5) * ridge.length);
        const y = ridge[column] * h + (height - h) * .65;
        return {x, y, phase:Math.random(), speed:.034 + Math.random() * .047,
          rise:Math.min(150,height * .18) * (.2 + Math.random()),
          size:.8 + Math.random() * 1.3, glyph:i % 6 ? '' : ['+', ':', '·'][i / 6 % 3]};
      });
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (const p of dust) {
        const t = (p.phase + elapsed * p.speed) % 1;
        const x = p.x + 10 * Math.sin(t * 5 + p.phase * 12);
        const y = p.y + 11 - t * p.rise;
        const center = Math.min(1, Math.abs(x / width - .5) * 3);
        ctx.globalAlpha = (.09 + .48 * center) * Math.sin(Math.PI * t);
        if (p.glyph) ctx.fillText(p.glyph, x, y);
        else ctx.fillRect(x, y, p.size, p.size);
      }
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (now - previous < 33) return;
      elapsed += Math.min(60, now - previous) / 1000;
      previous = now;
      windX += (targetX - windX) * .06;
      windY += (targetY - windY) * .06;
      layer.style.translate = windX.toFixed(2) + 'px ' + windY.toFixed(2) + 'px';
      draw();
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        layer.style.translate = 'none';
        draw();
      } else if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    }

    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || reduced.matches) return;
      const box = hero.getBoundingClientRect();
      targetX = (e.clientX - box.left - width / 2) * .019;
      targetY = (e.clientY - box.top - height / 2) * .014;
    });
    hero.addEventListener('pointerleave', () => { targetX = targetY = 0; });
    resize();
    new ResizeObserver(resize).observe(layer);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(hero);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
  }
  if (image.complete) start();
  else image.addEventListener('load', start, {once:true});
})();
