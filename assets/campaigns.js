(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const grid = document.querySelector('.pm-grid');
  if (grid) {
    const cards = [...grid.children];
    const controls = document.querySelector('.pm-controls');
    const [prev, next] = controls.querySelectorAll('button');
    const [counter, title] = controls.querySelectorAll('.pm-position span');
    const mobile = matchMedia('(max-width:760px)');
    let active = 0;
    const format = n => String(n).padStart(2, '0');
    // Measure once per resize. Scrolling only needs the current scroll position.
    let stride = 0, scrollFrame = 0;
    function measure() {
      stride = cards[1].offsetLeft - cards[0].offsetLeft;
      if (mobile.matches) grid.scrollLeft = active * stride;
    }
    measure();
    new ResizeObserver(measure).observe(grid);
    function select(index, scroll = true) {
      const target = (index + cards.length) % cards.length;
      if (active !== target) {
        cards[active].classList.remove('is-active');
        active = target;
        cards[active].classList.add('is-active');
        counter.textContent = format(active+1) + ' / ' + format(cards.length);
        title.textContent = cards[active].querySelector('h3').textContent;
      }
      if (mobile.matches && scroll) grid.scrollTo({left:active * stride, behavior:'instant'});
    }
    prev.addEventListener('click',()=>select(active-1));
    next.addEventListener('click',()=>select(active+1));
    cards.forEach((card,i)=>{
      let firstTap=false;
      card.addEventListener('pointerenter',e=>{
        if (!mobile.matches && e.pointerType==='mouse' && i!==active) select(i);
      });
      card.addEventListener('pointerdown',e=>{
        firstTap = !mobile.matches && e.pointerType!=='mouse' && active!==i;
      });
      card.addEventListener('click',e=>{
        if(firstTap && e.detail){e.preventDefault();select(i)}
        firstTap=false;
      });
      card.addEventListener('focus',()=>select(i));
      card.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        e.preventDefault();
        const n=e.key==='Home'?0:e.key==='End'?cards.length-1:i+(e.key==='ArrowRight'?1:-1);
        cards[(n+cards.length)%cards.length].focus({preventScroll:true});
      });
    });
    grid.addEventListener('scroll',()=>{
      if (!mobile.matches || scrollFrame || !stride) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        if (mobile.matches) select(Math.max(0, Math.min(cards.length-1, Math.round(grid.scrollLeft/stride))), false);
      });
    },{passive:true});

    // Typeset the decorative wave once, independent of the pointer.
    const wave = document.querySelector('.pm-ascii');
    const rows = Array.from({length:27},()=>Array(98).fill(' '));
    for(let c=0;c<98;c++) {
      for(let k=0;k<12;k++) {
        const y = Math.round(13 + 6 * Math.sin(c*.087 + k*.15) + (k-6)*1.04);
        rows[y][c] = '··+//+::++··'[k];
      }
    }
    wave.textContent=rows.map(row=>row.join('')).join('\n');
  }

  if (motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      for(const entry of entries) {
        if(!entry.isIntersecting) continue;
        const area=entry.target;
        observer.unobserve(area);
        area.classList.add('pm-drawn');
        const number=area.querySelector('[data-pm-count]');
        if (!number) continue;
        const original=number.textContent;
        const target=Number(original);
        if(!Number.isFinite(target)) continue;
        const start=performance.now();
        function tick(time) {
          const t=Math.min(1,Math.max(0,(time-start)/320));
          if(t===1 || !motion.matches){number.textContent=original;return}
          number.textContent=Math.round(target*(1-(1-t)**3));
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }
    },{threshold:.15});
    document.querySelectorAll('.pm-cover,.pm-report').forEach(area=>observer.observe(area));
  }

  const form=document.querySelector('.pm-calc');
  if(!form) return;
  form.hidden=false;
  const revenue=form.dataset.measure==='roas';
  const fmt=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const output=form.querySelector('output');
  function calculate(){
    const spend=form.elements.spend, count=form.elements.count;
    if(!spend.validity.valid || !count.validity.valid){
      output.value=spend.validity.badInput || count.validity.badInput ? 'Check inputs' :
        spend.value && count.value ? 'Check amounts' : '—';
      return;
    }
    const n=revenue ? count.valueAsNumber/spend.valueAsNumber : spend.valueAsNumber/count.valueAsNumber;
    output.value=Number.isFinite(n) ? revenue ? fmt.format(n)+'×' : 'AED '+fmt.format(n) : 'Check amounts';
  }
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',calculate);
  calculate();
})();
