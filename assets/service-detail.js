(() => {
  'use strict';
  const root = document.querySelector('#detail');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const feeTool = root.querySelector('.fee-tool');
  if (feeTool) {
    const budget = feeTool.querySelector('#budget');
    const plans = feeTool.querySelector('#plans');
    const price = Number(root.querySelector('[data-aed-price]').dataset.aedPrice);
    const format = new Intl.NumberFormat('en',{style:'currency',currency:'AED',currencyDisplay:'code',minimumFractionDigits:0});
    const help = feeTool.querySelector('.estimate-help');
    const hint = help.textContent;
    function calculate() {
      const spend = budget.valueAsNumber;
      const count = plans.valueAsNumber;
      const valid = budget.value && plans.value && budget.validity.valid && plans.validity.valid &&
        Number.isSafeInteger(Math.round(spend * 100)) && Number.isSafeInteger(count * price * 100);
      const management = Math.round(Math.round(spend*100) / 4) / 100;
      const strategy = count*price;
      const fees = management + strategy;
      const amounts = {management,strategy,fees,total:spend+fees};
      for (const [key,value] of Object.entries(amounts)) {
        feeTool.querySelector('#'+key).value = valid ? format.format(value) : '—';
      }
      help.textContent = valid ? hint : 'Enter a non-negative budget and a whole number of plans.';
    }
    feeTool.hidden = false;
    feeTool.addEventListener('input',calculate);
    calculate();
  }

  const reveal = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      if (!motion.matches) target.animate([{opacity:.2,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
    }
  },{threshold:.08});
  root.querySelectorAll('.brief,.folds,.starting-rate-row,.invite h2,.ai-process li').forEach(node => reveal.observe(node));
  root.querySelectorAll('details').forEach(node => {
    node.addEventListener('toggle', () => {
      if (!node.open) return;
      if (node.getBoundingClientRect().top < 0 && node.contains(document.activeElement))
        node.scrollIntoView({block:'start',behavior:'instant'});
      if (!motion.matches) node.querySelector('p')?.animate([{opacity:0},{opacity:1}],{duration:240});
    });
  });

  // Assemble the individual service sculptures from ribbons, rings and sampled surfaces.
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const {sin,cos,PI} = Math, tau = PI*2;
  const dots = [];
  let pitch = -.16, yaw = .18, roll = -.13, spin = 0, field = 1;
  function dot(x,y,z,light=1) { dots.push([x,y,z,light]); }
  function curve(n,fn) { for(let i=0; i<n; i++) dot(...fn(i/n)); }
  function ring(x,y,z,rx,ry,light=1) {
    curve(Math.max(22,Math.round(Math.max(rx,ry)*238)),u => [x+rx*cos(u*tau),y+ry*sin(u*tau),z,light]);
  }
  function line(a,b,light=1) {
    const diff = b.map((k,j) => k-a[j]);
    curve(Math.ceil(Math.hypot(...diff)*42),u=>[...a.map((k,j) => k+diff[j]*u),light]);
  }
  function box(x,y,z,w,h) {
    line([x,y,z],[x+w,y,z]);line([x+w,y,z],[x+w,y+h,z]);
    line([x+w,y+h,z],[x,y+h,z]);line([x,y+h,z],[x,y,z]);
  }
  function globe(x,y,z,r) {
    for(let j=1;j<36;j++){
      const v=PI*j/36;
      curve(110,u=>[x+r*cos(tau*u)*sin(v),y+r*cos(v),z+r*sin(tau*u)*sin(v),.82]);
    }
  }
  switch (root.dataset.service) {
    case 'performance-marketing':
      pitch=-.38; yaw=.09; roll=.21; field=.94;
      for(let i=0;i<52;i++){
        const v=i/51, r=.075+.86*(1-v)**1.68;
        curve(150,u=>[r*cos(tau*u),1.56*v-.77,r*sin(tau*u),i%8===0?1.45:.74]);
      }
      for(const [r,y] of [[1,-.86],[.68,-.22],[.4,.29],[.21,.92]]) {
        curve(184,u=>[r*cos(u*tau),y,r*sin(u*tau),1.2]);
      }
      break;
    case 'branding':
      roll=-.2;spin=.056;
      for(let j=0;j<68;j++)curve(136,u=>{
        const v=tau*j/68,a=tau*u,r=.65+.32*cos(a);
        return [r*cos(v+.41*sin(a)),r*sin(v+.41*sin(a)),.3*sin(a+v*6),.93+.32*cos(a*3)];
      });
      break;
    case 'websites-ecommerce':
      yaw=-.49; pitch=-.22; roll=-.09; field=.94;
      for(let j=-2;j<=2;j++){
        const z=j*.23;
        box(-.94,-.61,z,1.88,1.22);
        line([-.94,-.425,z],[.94,-.425,z]);
        for(let i=0;i<3;i++)ring(-.81+i*.11,-.52,z,.023,.023);
        for(let i=0;i<7;i++)line([-.8,-.24+i*.09,z],[-.08-(i%3)*.105,-.24+i*.09,z],.68);
        box(.04,-.28,z,.72,.74);
        for(let i=0;i<21;i++)line([.08,-.23+i*.032,z],[.72,-.23+i*.032,z],.42+.25*sin(i*.34));
      }
      break;
    case 'content-production':
      yaw=-.4;pitch=.1;roll=-.08;
      for(let i=0;i<36;i++){
        const z=(i-17.5)*.021;
        ring(0,0,z,.94,.94,i%6===0?1:.47);
        for(let j=0;j<3;j++) {
          const a=tau*j/3;
          line([.61*cos(a),.61*sin(a),z],[.61*cos(a+tau/3),.61*sin(a+tau/3),z]);
        }
      }
      break;
    case 'photography-videography':
      pitch=-.33;yaw=.38;spin=.046;
      for(let i=0;i<19;i++) ring(0,0,-.32+i*.035,.96,.96,i%4?.48:1.2);
      ring(0,0,.32,.9,.9); ring(0,0,.32,.84,.84);
      for(let i=0;i<9;i++)for(let j=0;j<15;j++){
        const v=tau*i/9+j*.036;
        curve(36,u=>{
          const a=v+.97*u,r=.79-.49*u;
          return [r*cos(a),r*sin(a),.32-.26*u,.63+j*.04];
        });
      }
      for(let i=0;i<7;i++)ring(0,0,-.05*i,.29,.29);
      break;
    case 'social-email':
      roll=-.11;yaw=.29;field=.94;
      for(let i=0;i<34;i++){
        const v=i/33;
        line([-.98+.72*v,-.09+.42*v,.48*v],[.89,-.75,0],.65+v*.44);
        line([-.26+.08*v,.33+.46*v,.48-.86*v],[.89,-.75,0],.88);
        line([-.11+.54*v,.15+.53*v,.63-.4*v],[.89,-.75,0],1.05);
      }
      for(let i=0;i<15;i++)curve(132,u=>[-.33-.66*u+.19*sin(tau*u),.33+u*.30-.19*sin(u*PI*3)+.006*i,.42-.46*u,(1-u)*.84]);
      break;
    case 'personal-brand':
      yaw=.22;roll=.29;
      for(let j=2;j<35;j++){
        const r=.026*j;
        curve(180,u=>{
          const a=-1.1+u*(5.64+.32*cos(j*.33));
          return [.85*r*cos(a)+.09*cos(r*5)*sin(a)**2,r*sin(a)+.09*sin(a*3)*r,.13*cos(4*r),.96];
        });
      }
      break;
    case 'search-discovery':
      pitch=.12;yaw=-.26;roll=.05;field=.94;
      globe(-.2,-.2,0,.61);
      for(let i=0;i<12;i++)ring(-.2,-.2,i*.027-.16,.72,.72);
      for(let i=0;i<22;i++){
        const a=i*tau/22;
        line([.3+.077*cos(a),.3-.077*cos(a),.1*sin(a)],[.87+.077*cos(a),.87-.077*cos(a),.1*sin(a)]);
      }
      break;
    case 'ai-search-optimisation':
      spin=.08;pitch=-.35; yaw=.32;
      for(let j=0;j<42;j++){
        const v=PI*j/42;
        curve(185,u=>{
          const a=tau*u,r=.99*cos(a);
          return [r*cos(v),.99*sin(a)*cos(3*v),r*sin(v)+.52*sin(a)*sin(3*v),.79+.23*sin(4*a)];
        });
      }
      globe(0,0,0,.2);
      break;
    case 'crm-automation':
      spin=.037; yaw=.3;pitch=.32;
      globe(0,0,0,.33);
      for(let j=0;j<8;j++){
        const a=tau*j/8,x=.84*cos(a),y=.84*sin(a),z=.34*cos(3*a);
        for(let i=0;i<14;i++){
          const v=i*PI/14;
          curve(41,u=>[x+.133*cos(tau*u)*sin(v),y+.133*cos(v),z+.133*sin(tau*u)*sin(v)]);
        }
        for(let i=-3;i<=3;i++)line([-.009*i*sin(a),.009*i*cos(a),0],[x,y,z],.76);
        line([x,y,z],[.84*cos(a+PI/4),.84*sin(a+PI/4),.34*cos(3*(a+PI/4))],.68);
      }
      break;
  }
  let frame=0, visible=false, last=0, clock=0, tx=0, ty=0, dx=0, dy=0, width=0, height=0;
  function draw() {
    const a=pitch+.11*sin(clock*.64)+dy, b=yaw+.17*sin(clock*.49)+dx, g=roll+clock*spin;
    const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
    const unit=Math.min(width,height)*.414*field;
    ctx.clearRect(0,0,width,height);
    ctx.save();
    ctx.translate(width/2,height/2);
    ctx.rotate(g);
    ctx.fillStyle='#fff';
    ctx.font=Math.max(6,unit*.045)+'px monospace';
    for(let i=0;i<dots.length;i++){
      const [x,y,z,light]=dots[i];
      const px=x*cb+z*sb, pz=z*cb-x*sb;
      const py=y*ca-pz*sa, depth=y*sa+pz*ca;
      const scale=unit/(1-depth*.115);
      const shine=sin(px*4+py*2-clock*1.42);
      const d=Math.max(1.1,unit*.009)*(1+.35*depth+.18*shine);
      ctx.globalAlpha=Math.min(.99,Math.max(.12,light*(.6+.39*depth+.17*shine)));
      if(i%23===0)ctx.fillText(i%3?'+':':',px*scale-d,py*scale+d);
      else ctx.fillRect(px*scale,py*scale,d,d);
    }
    ctx.restore();
  }
  function run(now){
    frame=0;
    if (!visible || document.hidden || motion.matches) return;
    if(now-last>32){
      clock+=Math.min(60,now-last)*.001;
      dx+=(tx-dx)*.07;
      dy+=(ty-dy)*.07;
      last=now;
      draw();
    }
    frame=requestAnimationFrame(run);
  }
  function sync() {
    if(!visible || document.hidden) return;
    draw();
    if(!motion.matches && !frame)frame=requestAnimationFrame(run);
  }
  new ResizeObserver(([{contentRect:r}])=>{
    width=r.width;height=r.height;
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    sync();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  const intro=root.querySelector('.intro');
  intro.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch'||motion.matches)return;
    tx=(event.clientX/innerWidth-.5)*.68;
    ty=(.5-event.clientY/innerHeight)*.56;
  },{passive:true});
  intro.addEventListener('pointerleave',()=>{tx=ty=0});
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
})();
