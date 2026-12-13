(() => {
  'use strict';
  const page = document.querySelector('#contact');
  const form = page.querySelector('.enquiry-form');
  const sheet = page.querySelector('#enquiry');
  const panels = [...form.querySelectorAll('.step')];
  const steps = [...form.querySelectorAll('.steps li')];
  const serviceInputs = [...form.querySelectorAll('[name="service"]')];
  const send = form.querySelector('.enquiry-submit');
  const failure = form.querySelector('.enquiry-status');
  const success = page.querySelector('.confirmation');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, busy = false;

  // Keep service links and the existing Custom Plan handoff editable.
  const slug = new URLSearchParams(location.search).get('service');
  const chosen = serviceInputs.find(input => input.dataset.slug === slug);
  if (chosen) chosen.checked = true;
  try {
    const key = 'udbhav.plan-handoff';
    const plan = JSON.parse(sessionStorage.getItem(key) || 'null');
    const message = form.elements.namedItem('message');
    if (typeof plan?.message === 'string' && plan.message.length <= message.maxLength) {
      message.value = plan.message;
      message.rows = 5;
      message.style.height = '9rem';
      const lines = plan.message.split('\n');
      for (const option of serviceInputs) {
        if (lines.some(line => line.startsWith(option.value+' — '))) option.checked = true;
      }
      sessionStorage.removeItem(key);
    }
  } catch { /* Enquiries work without browser storage. */ }

  const messages = {
    message: 'Tell us a little about your business.',
    goals: 'Tell us one thing you’d like to achieve.',
    timing: 'Choose when you’d like to start.',
    name: 'Enter your name.',
    email: 'Enter an email address such as you@business.com.',
    phone: 'Enter your phone number with the country code.'
  };
  function check(input) {
    const valid = input.validity.valid && !!input.value.trim() &&
      (input.name !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim()));
    const note = form.querySelector('#error-'+input.name);
    note.hidden = valid;
    if (valid) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    } else {
      note.textContent = messages[input.name];
      input.setAttribute('aria-invalid','true');
      input.setAttribute('aria-describedby',note.id);
    }
    return valid;
  }
  function controls() {
    steps.forEach((item,i) => {
      item.querySelector('button').disabled = busy || i >= current;
      item.classList.toggle('complete',i < current);
      if (i === current) item.setAttribute('aria-current','step');
      else item.removeAttribute('aria-current');
    });
    form.querySelectorAll('.previous,.advance,.enquiry-submit').forEach(button => button.disabled = busy);
  }
  function show(index) {
    if (busy || !panels[index]) return;
    current = index;
    failure.hidden = true;
    panels.forEach((panel,i) => panel.hidden = i !== index);
    controls();
    const panel = panels[index];
    panel.querySelector('h2').focus({preventScroll:true});
    const box = sheet.getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight)
      sheet.scrollIntoView({block:'start',behavior:'instant'});
    if (!reduced.matches) panel.animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
  }
  function ready() {
    for (let i = 0; i <= current; i++) {
      const invalid = [...panels[i].querySelectorAll('[required]')].filter(field => !check(field));
      if (invalid.length) {
        if (i !== current) show(i);
        invalid[0].focus();
        return false;
      }
    }
    return true;
  }
  steps.forEach((item,i) => item.querySelector('button').addEventListener('click',() => show(i)));
  form.querySelectorAll('.advance').forEach(button => button.addEventListener('click',() => {
    if (ready()) show(current+1);
  }));
  form.querySelectorAll('.previous').forEach(button => button.addEventListener('click',() => show(current-1)));
  form.addEventListener('input',event => {
    if (event.target.hasAttribute('aria-invalid')) check(event.target);
  });
  form.noValidate = true;
  form.addEventListener('submit',async event => {
    event.preventDefault();
    if (busy || form.hidden || !ready()) return;
    if (current < panels.length-1) { show(current+1); return; }
    const data = new FormData(form);
    const payload = Object.fromEntries(data);
    payload.service = data.getAll('service');
    for (const [name,value] of Object.entries(payload)) {
      if (typeof value === 'string') payload[name] = value.trim();
    }
    busy = true;
    controls();
    form.setAttribute('aria-busy','true');
    panels[current].querySelectorAll('input').forEach(input => input.readOnly=true);
    send.firstChild.textContent = 'Sending… ';
    failure.hidden = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(),20000);
    try {
      const response = await fetch(form.action,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(payload),signal:controller.signal
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error('Enquiry not confirmed');
      form.hidden = true;
      form.reset();
      success.hidden = false;
      success.querySelector('h2').focus({preventScroll:true});
      sheet.scrollIntoView({block:'nearest',behavior:'instant'});
    } catch {
      failure.hidden = false;
      failure.focus();
      failure.scrollIntoView({block:'nearest',behavior:'instant'});
    } finally {
      clearTimeout(timeout);
      form.removeAttribute('aria-busy');
      panels[current].querySelectorAll('input').forEach(input => input.readOnly=false);
      busy = false;
      controls();
      send.firstChild.textContent = 'Send Enquiry ';
    }
  });
  controls();
  sheet.querySelector('.fallback').hidden = true;
  form.hidden = false;

  // A pair of rippling dot surfaces meet beneath the invitation.
  const canvas = page.querySelector('.sound');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const intro = page.querySelector('.conversation');
  const welcome = page.querySelector('.welcome');
  const compact = matchMedia('(max-width:900px)');
  let w=0,h=0,clearance=0,frame=0,visible=false,prev=0,time=0,offset=0,target=0;
  function paint() {
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='white';
    const mobile = compact.matches;
    const columns = Math.ceil(w/(mobile ? 4.6 : 6.5));
    const rows = mobile ? 17 : 27;
    const {sin,cos,PI}=Math;
    ctx.font = (mobile?'7':'9')+'px monospace';
    for(let col=0;col<=columns;col++) {
      const u=col/columns, x=u*w;
      const angle=u*PI*(mobile?2.8:5.8)+.5*sin(time*.45)+offset;
      const waist=.28+.72*(.5+.5*cos(angle*1.25-time*.6));
      for(let row=0;row<rows;row++) {
        const v=row/(rows-1)-.5;
        const phase=angle+v*2.4+time*.32;
        const y=h*(.54+.145*sin(phase)+.08*cos(1.85*angle-time*.58-v*2.3)+v*waist*.45);
        const light=.5+.5*sin(v*4+angle*1.3+time*.88);
        ctx.globalAlpha=(.22+light*.68)*(1-.68*Math.abs(v))*Math.min(1,Math.max(0,(y-clearance)/38));
        const d=(mobile ? .75 : 1)+light*(mobile ? .85 : 1.35);
        if((row+col*11)%26===0)ctx.fillText('+',x-2,y+2);
        else ctx.fillRect(x,y,d,d);
      }
    }
  }
  function animate(now) {
    frame=0;
    if (!visible || document.hidden || reduced.matches) return;
    if (now-prev>33) {
      time+=Math.min(60,now-prev)*.001;
      prev=now;
      offset+=(target-offset)*.065;
      paint();
    }
    frame=requestAnimationFrame(animate);
  }
  function sync() {
    if (!visible || document.hidden) return;
    paint();
    if (!frame && !reduced.matches) frame=requestAnimationFrame(animate);
  }
  function fit(){
    if (compact.matches) intro.style.setProperty('--wave-top',(welcome.offsetTop+welcome.offsetHeight-70)+'px');
    clearance=welcome.offsetTop+welcome.offsetHeight-canvas.offsetTop-10;
    w=canvas.clientWidth;
    h=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    sync();
  }
  const observer=new ResizeObserver(fit);
  observer.observe(canvas);
  observer.observe(welcome);
  observer.observe(intro);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  intro.addEventListener('pointermove',event=>{
    if(event.pointerType==='mouse') target=event.clientX/innerWidth-.5;
  },{passive:true});
  intro.addEventListener('pointerleave',()=>target=0);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
})();
