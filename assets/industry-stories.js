(() => {
  const form = document.querySelector('.field-tool form');
  if (form) {
    const outputs = form.querySelectorAll('output');
    const format = new Intl.NumberFormat('en-IN');
    const field = name => form.elements.namedItem(name);
    const money = name => Math.round(Number(field(name).value) * 100);
    function update() {
      const invalid = [...form.elements].some(el => el.willValidate && !el.validity.valid);
      if (invalid) {
        outputs.forEach(output => { output.value = '—'; });
        return;
      }
      const spend = money('spend');
      if (form.dataset.model === 'lead') {
        const currency = field('currency').value;
        outputs[0].value = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
          style:'currency', currency
        }).format(spend / 100 / field('leads').valueAsNumber);
        return;
      }
      const cost = spend + money('fixed');
      const contribution = money('margin');
      outputs[0].value = format.format(Math.ceil(cost / contribution));
      outputs[1].value = format.format(Math.ceil((cost + money('profit')) / contribution));
    }
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('input', update);
    form.closest('.field-tool').hidden = false;
    update();
  }

  const gallery = document.querySelector('.field-gallery');
  if (!gallery) return;
  const rail = gallery.querySelector('.field-frames');
  const ads = [...rail.querySelectorAll('a')];
  const controls = gallery.querySelector('.field-controls');
  const [back, forward] = controls.querySelectorAll('button');
  function move(step) {
    const distance = ads[1].offsetLeft - ads[0].offsetLeft;
    const end = rail.scrollWidth - rail.clientWidth;
    let left = rail.scrollLeft + step * distance;
    if (step > 0 && rail.scrollLeft >= end - 2) left = 0;
    if (step < 0 && rail.scrollLeft <= 2) left = end;
    rail.scrollTo({left, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  back.addEventListener('click', () => move(-1));
  forward.addEventListener('click', () => move(1));
  controls.hidden = false;

  const viewer = gallery.querySelector('dialog');
  if (!viewer.showModal) return;
  const [close, prev, next] = viewer.querySelectorAll('button');
  let current = 0;
  function show(index) {
    current = (index + ads.length) % ads.length;
    const ad = ads[current];
    const picture = ad.querySelector('img').cloneNode();
    picture.loading = 'eager';
    viewer.querySelector('.field-print').replaceChildren(picture);
    viewer.querySelector('#ad-title').textContent = ad.dataset.title;
    viewer.querySelector('[role=status]').textContent = (current + 1) + ' / ' + ads.length;
  }
  ads.forEach((ad,i) => ad.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(i);
    viewer.showModal();
  }));
  close.addEventListener('click', () => viewer.close());
  prev.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
})();
