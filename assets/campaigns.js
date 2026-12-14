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
    const offset = n => cards[n].offsetLeft - cards[0].offsetLeft;
    function select(index, scroll = true) {
      active = (index + cards.length) % cards.length;
      cards.forEach((card, i) => card.classList.toggle('is-active',i === active));
      counter.textContent = format(active+1) + ' / ' + format(cards.length);
      title.textContent = cards[active].querySelector('h3').textContent;
      if (mobile.matches && scroll) {
        grid.scrollTo({left:offset(active),behavior:motion.matches?'smooth':'instant'});
      }
    }
    prev.addEventListener('click',()=>select(active-1));
    next.addEventListener('click',()=>select(active+1));
    cards.forEach((card,i)=>{
      let firstTap=false;
      card.addEventListener('pointermove',e=>{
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
      if(!mobile.matches)return;
      const nearest=cards.reduce((best,card,i)=>
        Math.abs(grid.scrollLeft-offset(i))<Math.abs(grid.scrollLeft-offset(best))?i:best,0);
      if(active!==nearest)select(nearest,false);
    },{passive:true});
    mobile.addEventListener('change',()=>select(active));
    const wave = document.querySelector('.pm-ascii');
    let frame;
    function draw(x) {
      const rows = Array.from({length:27},()=>Array(98).fill(' '));
      for(let c=0;c<98;c++) {
        for(let k=0;k<12;k++) {
          const y = Math.round(13 + 6 * Math.sin(c*.087 + x + k*.15) + (k-6)*1.04);
          rows[y][c] = '··+//+::++··'[k];
        }
      }
      wave.textContent=rows.map(row=>row.join('')).join('\n');
    }
    draw(0);
    grid.closest('section').addEventListener('pointermove',e=>{
      if (!motion.matches || e.pointerType==='touch' || frame) return;
      frame=requestAnimationFrame(()=>{
        draw(e.clientX/innerWidth*1.25);
        frame=0;
      });
    },{passive:true});
    cards.forEach(card=>{
      card.addEventListener('pointermove',e=>{
        if (!motion.matches || e.pointerType==='touch') return;
        const rect=card.getBoundingClientRect();
        card.style.setProperty('--lift', ((e.clientY-rect.top)/rect.height-.5)*20+'px');
      });
      card.addEventListener('pointerleave',()=>card.style.removeProperty('--lift'));
    });
  }

  if (motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      for(const entry of entries) {
        if(!entry.isIntersecting) continue;
        const area=entry.target;
        observer.unobserve(area);
        area.classList.add('pm-drawn');
        const number=area.querySelector('[data-pm-count]');
        const original=number.textContent;
        const target=Number(original);
        if(!Number.isFinite(target)) continue;
        const start=performance.now();
        function tick(time) {
          const t=Math.min(1,Math.max(0,(time-start)/900));
          if(t===1 || !motion.matches){number.textContent=original;return}
          number.textContent=Math.round(target*(1-(1-t)**3));
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }
    },{threshold:.15});
    document.querySelectorAll('.pm-card,.pm-cover,.pm-report').forEach(area=>observer.observe(area));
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
