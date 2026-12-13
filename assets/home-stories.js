(() => {
  const work = document.querySelector('#selected-work');
  const scenes = [...work.querySelectorAll('.work-scene')];
  const controls = work.querySelector('.work-controls');
  const picker = [...controls.querySelectorAll('.work-picker button')];
  const stage = work.querySelector('.work-stage');
  const status = controls.querySelector('.work-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;

  function show(index, animate = true) {
    current = (index + scenes.length) % scenes.length;
    scenes.forEach((scene, i) => {
      scene.hidden = i !== current;
      picker[i].setAttribute('aria-pressed', String(i === current));
    });
    const scene = scenes[current];
    status.textContent = (current + 1) + ' / ' + scenes.length + ' · ' + scene.querySelector('h3').textContent;
    if (animate && !reduced.matches && scene.animate) {
      const timing = {duration:540, easing:'cubic-bezier(.2,.75,.25,1)'};
      scene.querySelector('.scene-browser').animate([{opacity:0,transform:'translateY(8%)'}, {opacity:1,transform:'none'}],timing);
      scene.querySelector('.scene-copy').animate([{opacity:0,transform:'translateX(-4%)'}, {opacity:1,transform:'none'}],timing);
    }
  }
  picker.forEach((button, index) => button.addEventListener('click', () => show(index)));
  work.querySelector('.work-prev').addEventListener('click', () => show(current - 1));
  work.querySelector('.work-next').addEventListener('click', () => show(current + 1));
  work.addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    if (!controls.contains(event.target) && !stage.contains(event.target)) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
    if (picker.includes(event.target)) picker[current].focus({preventScroll:true});
    else if (stage.contains(event.target)) scenes[current].focus({preventScroll:true});
  });
  let start;
  stage.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchcancel', () => { start = null; });
  stage.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < 1.4 * Math.abs(dy)) return;
    if (e.cancelable) e.preventDefault();
    show(current + (dx < 0 ? 1 : -1));
  }, {passive:false});
  show(0, false);
  controls.hidden = false;

  // Warm the hidden slides only when the visitor is approaching the showcase.
  if ('IntersectionObserver' in window && !navigator.connection?.saveData) {
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      stage.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
      nearby.disconnect();
    }, {rootMargin:'300px'});
    nearby.observe(stage);
  }

  // Local cost-per-result calculation, with separate demonstration and visitor input modes.
  const tool = document.querySelector('.campaign-tool');
  const sector = tool.querySelector('select');
  const [spend,count] = tool.querySelectorAll('input');
  const label = tool.querySelector('#campaign-outcome');
  const metric = tool.querySelector('output span');
  const amount = tool.querySelector('output strong');
  const format = new Intl.NumberFormat('en-GB', {minimumFractionDigits:2,maximumFractionDigits:2});
  function calculate() {
    const valid = spend.value && count.value && spend.validity.valid && count.validity.valid;
    amount.textContent = valid ? 'AED ' + format.format(spend.valueAsNumber / count.valueAsNumber) : 'AED —';
    if (count.value && !count.validity.valid) amount.textContent = 'Enter a whole number above zero.';
    if (spend.value && !spend.validity.valid) amount.textContent = 'Enter a valid spend.';
  }
  const modes = [...tool.querySelectorAll('button')];
  const note = tool.querySelector('.campaign-note');
  const examples = [[6000,40],[3600,18],[4000,80],[5000,125]];
  const custom = examples.map(() => ['', '']);
  let demo = true;
  function renderTool() {
    const index = sector.selectedIndex;
    label.textContent = ['Qualified Enquiries','Booked Consultations','New Customers','Purchases'][index];
    metric.textContent = 'Cost per ' + sector.selectedOptions[0].dataset.singular;
    modes[0].setAttribute('aria-pressed', String(demo));
    modes[1].setAttribute('aria-pressed', String(!demo));
    note.textContent = demo ? 'Illustrative example only. No client data is shown.' : 'Uses ad spend only. Your figures stay on this device.';
    spend.readOnly = count.readOnly = demo;
    [spend.value, count.value] = demo ? examples[index] : custom[index];
    calculate();
  }
  modes.forEach((button,i) => button.addEventListener('click', () => {
    demo = i === 0;
    renderTool();
    if (!demo) spend.focus({preventScroll:true});
  }));
  sector.addEventListener('change', renderTool);
  for (const input of [spend,count]) input.addEventListener('input', () => {
    custom[sector.selectedIndex] = [spend.value,count.value];
    calculate();
  });
  renderTool();
  tool.hidden = false;
})();
