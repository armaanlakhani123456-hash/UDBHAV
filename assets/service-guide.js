(() => {
  'use strict';
  const root = document.querySelector('#guide');
  const narrow = matchMedia('(max-width:760px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const index = root.querySelector('.directory-index');
  const heading = root.querySelector('#expertise-heading');
  const reason = index.querySelector('.reason');
  const reset = root.querySelector('.guide-actions button');
  const goals = [...root.querySelectorAll('[data-picks]')];
  const offers = [...root.querySelectorAll('.offering')];
  const titles = offers.map(item => item.querySelector('h3'));
  const panels = offers.map(item => item.querySelector('.offer-body'));
  const buttons = offers.map((item, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'selector';
    btn.id = 'choose-' + item.id;
    btn.setAttribute('aria-controls', panels[i].id);
    btn.append(...[...titles[i].children].map(el => el.cloneNode(true)),root.querySelector('.browse svg').cloneNode(true));
    btn.addEventListener('click', () => {
      const top = btn.getBoundingClientRect().top;
      select(narrow.matches && current === i ? -1 : i);
      if (!narrow.matches && btn.closest('.directory').getBoundingClientRect().top < -90)
        btn.closest('.directory').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
      if (narrow.matches && top >= 0 && btn.getBoundingClientRect().top < 0)
        btn.scrollIntoView({block:'start',behavior:'instant'});
    });
    btn.addEventListener('keydown', e => {
      const choices = order.map(j => buttons[j]);
      const p = choices.indexOf(btn);
      const next = {ArrowUp:(p+choices.length-1)%choices.length,ArrowDown:(p+1)%choices.length,Home:0,End:choices.length-1}[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(order[next]);
      choices[next].focus();
    });
    return btn;
  });
  let order = offers.map((_,i) => i), current = 0;
  function select(i) {
    current = i;
    buttons.forEach((button,j) => {
      const included = order.includes(j);
      button.hidden = !included;
      button.setAttribute('aria-expanded',String(j === i));
      offers[j].hidden = !included || (!narrow.matches && j !== i);
      panels[j].hidden = j !== i;
    });
    if (i >= 0 && !reduced.matches)
      panels[i].animate([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'});
  }
  function layout() {
    buttons.forEach((btn,i) => {
      if (narrow.matches) {
        titles[i].replaceChildren(btn);
      } else {
        if (titles[i].contains(btn)) titles[i].replaceChildren(btn.children[1].cloneNode(true));
      }
    });
    if (!narrow.matches) order.forEach(j => index.append(buttons[j]));
    select(current < 0 && !narrow.matches ? order[0] : current);
  }
  function filter(goal, target) {
    const picks = goal ? goal.dataset.picks.split(' ') : offers.map(item => item.id);
    order = picks.map(slug => offers.findIndex(item => item.id === slug));
    heading.textContent = goal ? goal.textContent : 'Services & Pricing';
    goals.forEach(link => {
      if (goal === link) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
    reason.textContent = goal?.dataset.why || '';
    reset.hidden = reason.hidden = !goal;
    const container = root.querySelector('.directory-panels');
    order.forEach((j,n) => {
      buttons[j].firstElementChild.textContent = String(n+1).padStart(2,'0');
      if (!narrow.matches) index.append(buttons[j]);
      container.append(offers[j]);
    });
    select(target ?? order[0]);
  }
  function jump(goal) {
    filter(goal);
    heading.focus({preventScroll:true});
    root.querySelector('#services').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
  }
  goals.concat(root.querySelector('.browse')).forEach(link => link.addEventListener('click',e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    jump(link.dataset.picks ? link : null);
  }));
  reset.addEventListener('click', () => jump(null));
  function openAnchor() {
    const i = offers.findIndex((item,j) => location.hash === '#'+item.id || location.hash === '#'+panels[j].id);
    if (i < 0) return;
    filter(null,i);
    (narrow.matches ? offers[i] : heading).scrollIntoView({behavior:'instant'});
  }
  index.hidden = false;
  root.classList.add('enhanced');
  layout();
  narrow.addEventListener('change',layout);
  window.addEventListener('hashchange',openAnchor);
  openAnchor();

  // Reveal each process step once without hiding any content before it enters view.
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (!reduced.matches) entry.target.animate(
        [{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
        {duration:370,easing:'ease-out'}
      );
    }
  },{threshold:.1});
  root.querySelectorAll('.path-list li, .terms dl div, .next-call h2').forEach(el => reveal.observe(el));

  // Render only the artwork in view, with one static frame for reduced motion.
  const hero = root.querySelector('.sculpture canvas');
  const visible = new Set();
  const sizes = new WeakMap();
  let frame = 0, last = 0, time = 0, tilt = 0, pointer = 0;
  root.querySelector('.goal-hero').addEventListener('pointermove', e => {
    pointer = e.clientX / innerWidth - .5;
  },{passive:true});
  root.querySelector('.goal-hero').addEventListener('pointerleave', () => pointer = 0);
  function draw(canvas) {
    const box = sizes.get(canvas);
    if (!box?.width || !box.height) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const {width:w,height:h} = box;
    const scale = Math.min(devicePixelRatio || 1,2);
    if (canvas.width !== Math.round(w*scale) || canvas.height !== Math.round(h*scale)) {
      canvas.width = Math.round(w*scale);
      canvas.height = Math.round(h*scale);
    }
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.translate(w/2,h/2);
    if (canvas === hero) weave(ctx,Math.min(w,h),time);
    else study(ctx,canvas.closest('article').id,Math.min(w/2.25,h),time);
  }
  function tick(now) {
    frame = 0;
    if (!visible.size || document.hidden || reduced.matches) return;
    if (now-last >= 33) {
      time += Math.min(60,now-last)/1000;
      last = now;
      tilt += (pointer-tilt)*.06;
      visible.forEach(draw);
    }
    frame = requestAnimationFrame(tick);
  }
  function refresh(){
    if (document.hidden) return;
    visible.forEach(draw);
    if (!frame && visible.size && !reduced.matches) frame = requestAnimationFrame(tick);
  }
  const viewport = new IntersectionObserver(entries => {
    entries.forEach(({target,isIntersecting}) => isIntersecting ? visible.add(target) : visible.delete(target));
    refresh();
  });
  const resize = new ResizeObserver(entries => {
    entries.forEach(({target,contentRect}) => sizes.set(target,contentRect));
    refresh();
  });
  root.querySelectorAll('canvas').forEach(c => {viewport.observe(c);resize.observe(c)});
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);

  // A trefoil drawn as an open mesh of luminous type, turning gently with the pointer.
  const {sin,cos,PI} = Math;
  const tau = 2*PI;
  function weave(c,size,t) {
    const rot = .43 + t*.065 + tilt*.48;
    const yaw = .33*sin(t*.31) + tilt*.58;
    const s = size/7.95;
    c.rotate(rot);
    c.fillStyle = 'white';
    const count = size < 400 ? 205 : 290;
    const step = size < 400 ? 21 : 29;
    c.font = Math.max(7,size*.015)+'px monospace';
    for (let k=0;k<count;k++) {
      const u = tau*(k/count+t*.016);
      const x = sin(u)+2*sin(2*u), y = cos(u)-2*cos(2*u), z = -sin(3*u);
      const a = Math.atan2(-sin(u)+4*sin(2*u),cos(u)+4*cos(2*u));
      const depth = z*cos(yaw)-x*sin(yaw);
      const weight = .55 + .11*sin(u*6+t*.7);
      for (let j=0;j<step;j++) {
        const v = tau*j/step + u*2 + t*.2;
        const r = weight*cos(v);
        const px = (x-r*sin(a))*cos(yaw)+(z+weight*sin(v))*sin(yaw);
        const py = y+r*cos(a);
        const d = depth+weight*sin(v);
        const zoom = s*(1+d*.047);
        c.globalAlpha = Math.max(.13,Math.min(.99,.52+.24*d+.14*sin(v*3+u*4)));
        const dot = Math.max(.95,size*(.0033+.00095*d));
        if ((k+7*j)%23 === 0) c.fillText(j%3?'+':':',px*zoom-dot,py*zoom+dot);
        else c.fillRect(px*zoom,py*zoom,dot,dot);
      }
    }
    c.globalAlpha=1;
  }

  // Each service has its own plotted figure, using the hero's dot and plus alphabet.
  function study(c,id,h,t) {
    c.fillStyle='#010e80';
    c.font=Math.max(7,h*.039)+'px monospace';
    let n=0;
    function point(x,y,alpha=.9) {
      const d=Math.max(1.25,h*.009);
      c.globalAlpha=Math.max(.12,Math.min(1,alpha));
      if (++n%19===0) c.fillText('+',x*h-d*1.25,y*h+d*1.3);
      else c.fillRect(x*h,y*h,d,d);
    }
    function ring(x,y,r,ratio=1,spin=0,opacity=1) {
      const count=Math.max(12,Math.round(r*300));
      for(let j=0;j<count;j++){
        const v=j*tau/count;
        const a=r*cos(v),b=r*sin(v)*ratio;
        point(x+a*cos(spin)-b*sin(spin),y+a*sin(spin)+b*cos(spin),opacity);
      }
    }
    function line(x,y,xx,yy) {
      const count=Math.ceil(Math.hypot(xx-x,yy-y)*43);
      for(let i=0;i<=count;i++) point(x+(xx-x)*i/count,y+(yy-y)*i/count);
    }
    if(id==='performance-marketing') {
      for(let i=0;i<58;i++){
        const a=t*.56-i*.02;
        for(let j=2;j<22;j++)point(.02*j*cos(a),.02*j*sin(a),1-i/58);
      }
      for(let i=1;i<5;i++) ring(0,0,i*.11,1,0,.42+i*.12);
      for(const [x,y] of [[.17,-.25],[-.24,-.08],[.04,.16]])ring(x,y,.031);
      line(-.56,0,.56,0);line(0,-.48,0,.48);
    } else if(id==='websites-ecommerce') {
      for(let i=0;i<4;i++){
        const x=-.66+i*.069,y=-.43+i*.058;
        line(x,y,x+1.11,y);line(x,y,x,y+.68);line(x+1.11,y,x+1.11,y+.68);line(x,y+.68,x+1.11,y+.68);
        line(x,y+.13,x+1.11,y+.13);
      }
      for(let i=0;i<26;i++)for(let j=0;j<9;j++)point(i*.034-.33,j*.04,.48+.5*sin(i*.38+j*.3-t));
    } else if(id==='crm-automation') {
      for(let i=0;i<7;i++) {
        const a=tau*i/7+t*.1;
        const x=.61*cos(a),y=.35*sin(a);
        ring(x,y,.074);line(0,0,x,y);point(x*(t%1),y*(t%1));
      }
      for(let i=0;i<4;i++)ring(0,0,.06+i*.023);
    } else if(id==='personal-brand'){
      for(let i=0;i<12;i++) {
        ring(0,-.15,.09+i*.012,1,0,1-i*.05);
        ring(0,.29,.24+i*.015,.35,.09*sin(t+i*.13));
      }
    } else if(id==='search-discovery'){
      for(let i=0;i<14;i++)ring(-.11,-.07,.32,.92*sin(i*PI/14+t*.25),0,.75);
      ring(-.11,-.07,.34);line(.13,.17,.42,.46);line(.15,.15,.44,.44);
    } else if(id==='content-production'){
      for(let i=0;i<67;i++){
        const x=(i-33)*.023;
        const extent=.05+.39*cos(x*1.96)**2*(.5+.5*sin(t*2+i*.34));
        line(x,-extent,x,extent);
      }
    } else if(id==='social-email'){
      for(let i=0;i<16;i++)ring((i-7.5)*.055,0,.32,.5+.2*sin(i*.4+t),i*.23+t*.18,.82);
    } else if(id==='photography-videography'){
      ring(0,0,.45);ring(0,0,.42);
      for(let i=0;i<9;i++) for(let j=0;j<9;j++){
        const a=i*tau/9+t*.16+j*.027,b=a+1.29+.23*sin(t);
        line(.4*cos(a),.4*sin(a),.24*cos(b),.24*sin(b));
      }
    } else if(id==='branding') {
      for(let i=0;i<17;i++){
        const a=t*.19+i*.044, r=.45-i*.014;
        for(let j=0;j<4;j++){
          const v=j*PI/2+a;
          line(r*cos(v),r*sin(v),-r*sin(v),r*cos(v));
        }
      }
    } else {
      for(let i=0;i<20;i++)ring(0,0,.44,.28+.2*sin(t*.8),i*PI/20+t*.14,.69);
    }
    c.globalAlpha=1;
  }
})();
