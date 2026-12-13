(() => {
  'use strict';
  const page = document.getElementById('about');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 740px)');
  const point = (a,b,t) => a + (b-a)*t;
  const {cos,sin,PI} = Math;
  const tau = 2*PI;

  // The unenhanced version shows every question and answer in reading order.
  for (const group of page.querySelectorAll('[data-switcher]')) {
    const list = group.querySelector('[data-choices]');
    const panels = [...group.querySelectorAll('article')];
    const isStage = group.classList.contains('stage-picker');
    list.setAttribute('role','tablist');
    list.setAttribute('aria-label',isStage ? 'Business stage' : 'Business challenge');
    const buttons = panels.map((panel,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = panel.id + '-choice';
      button.dataset.index = '0' + (i+1);
      button.textContent = panel.querySelector('h3').textContent;
      button.append(page.querySelector('.script-next svg').cloneNode(true));
      button.setAttribute('role','tab');
      button.setAttribute('aria-controls',panel.id);
      panel.setAttribute('role','tabpanel');
      panel.setAttribute('aria-labelledby',button.id);
      panel.tabIndex = 0;
      list.append(button);
      button.addEventListener('click',() => select(i));
      return button;
    });
    let current = -1;
    function select(index) {
      if (index === current) return;
      buttons.forEach((button,i) => {
        button.setAttribute('aria-selected',String(i===index));
        button.tabIndex = i===index ? 0 : -1;
        panels[i].hidden = i!==index;
      });
      if (current !== -1 && !reduced.matches) {
        panels[index].animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
          {duration:320,easing:'cubic-bezier(.2,.7,.2,1)'});
      }
      current = index;
    }
    const orientation = () => list.setAttribute('aria-orientation',isStage && small.matches ? 'horizontal':'vertical');
    small.addEventListener('change',orientation);
    orientation();
    list.addEventListener('keydown', event => {
      const n = buttons.length;
      const next = {Home:0, End:n-1, ArrowRight:(current+1)%n, ArrowDown:(current+1)%n,
        ArrowLeft:(current+n-1)%n, ArrowUp:(current+n-1)%n}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      buttons[next].focus({preventScroll:true});
    });
    select(0);
    group.classList.add('interactive');
  }

  // Use the spellings from UDBHAV’s existing multilingual wordmark.
  const variants = [['उद्भव','Hindi','hi','ltr'],['ਉਦਭਵ','Punjabi','pa','ltr'],['ઉદ્ભવ','Gujarati','gu','ltr'],['أودبهاف','Arabic','ar','rtl'],['உத்பவ்','Tamil','ta','ltr'],['ഉദ്ഭവ്','Malayalam','ml','ltr'],['ಉದ್ಭವ್','Kannada','kn','ltr'],['乌德巴夫','Chinese','zh','ltr'],['Удбхав','Cyrillic','ru','ltr'],['우드바브','Korean','ko','ltr'],['אוּדבהאב','Hebrew','he','rtl'],['อุทภพ','Thai','th','ltr'],['ኡድባቭ','Ethiopic','am','ltr'],['ウドゥバヴ','Japanese','ja','ltr']];
  const stage = page.querySelector('.script-stage');
  const word = stage.querySelector('.script-word');
  const label = page.querySelector('.script-label');
  const pause = page.querySelector('.script-pause');
  let index = 0, paused = reduced.matches, inView = false, timer, fade;
  function fit() {
    word.style.fontSize = '';
    const size = parseFloat(getComputedStyle(word).fontSize);
    const available = stage.clientWidth - 12;
    if (word.scrollWidth > available) word.style.fontSize = size * available / word.scrollWidth + 'px';
  }
  function nextLanguage() {
    clearTimeout(fade);
    const change = () => {
      index = (index+1)%variants.length;
      const [text,language,lang,dir] = variants[index];
      word.lang = lang;
      word.dir = dir;
      word.textContent = text;
      label.textContent = language;
      fit();
      word.classList.remove('switching');
    };
    if (reduced.matches) return change();
    word.classList.add('switching');
    fade = setTimeout(change,100);
  }
  function syncLanguage() {
    clearInterval(timer);
    clearTimeout(fade);
    word.classList.remove('switching');
    if (!paused && inView && !document.hidden) timer = setInterval(nextLanguage,1200);
    pause.setAttribute('aria-label',paused ? 'Play language rotation':'Pause language rotation');
    pause.querySelector('path').setAttribute('d',paused?'M7 5l11 7-11 7Z':'M8 5v14M16 5v14');
  }
  page.querySelector('.script-bar').hidden = false;
  pause.addEventListener('click', () => {paused = !paused;syncLanguage()});
  page.querySelector('.script-next').addEventListener('click', () => {paused = true;syncLanguage();nextLanguage()});
  new ResizeObserver(fit).observe(stage);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncLanguage()}).observe(stage);
  document.addEventListener('visibilitychange',syncLanguage);
  reduced.addEventListener('change',()=>{paused=reduced.matches;syncLanguage()});

  // Each artwork draws in CSS pixels, only while visible.
  const scenes = [];
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) scenes.find(s=>s.el===entry.target).visible=entry.isIntersecting;
    sync();
  });
  const resize = new ResizeObserver(entries => {
    for (const entry of entries) {
      const scene = scenes.find(s=>s.el===entry.target);
      const {width:w,height:h} = entry.contentRect;
      if (!w || !h) continue;
      const ratio = Math.min(2,devicePixelRatio);
      scene.el.width = Math.round(w*ratio);
      scene.el.height = Math.round(h*ratio);
      scene.ctx.setTransform(ratio,0,0,ratio,0,0);
      scene.w=w; scene.h=h;
      draw(scene);
    }
  });
  function register(el,paint) {
    const ctx = el.getContext('2d');
    if (!ctx) return;
    scenes.push({el,ctx,paint,visible:false,w:0,h:0,t:0});
    resize.observe(el);
    visibility.observe(el);
  }
  let frame = 0, last = 0;
  function draw({ctx,paint,w,h,t}) {
    if (!w || !h) return;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    paint(ctx,w,h,reduced.matches?0:t);
    ctx.restore();
  }
  function tick(now) {
    frame = 0;
    if (document.hidden || reduced.matches || !scenes.some(s=>s.visible)) return;
    if (now-last >= 1000/30) {
      const delta = Math.min(60,now-last)/1000;
      last = now;
      scenes.forEach(scene=>{if(scene.visible){scene.t+=delta;draw(scene)}});
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (reduced.matches) scenes.forEach(draw);
    if (!frame) frame = requestAnimationFrame(tick);
  }
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);

  // Sample the actual Devanagari mark instead of stretching a bitmap.
  const mark = page.querySelector('.origin-mark canvas');
  const mask = document.createElement('canvas');
  mask.width = mask.height = 512;
  const ink = mask.getContext('2d',{willReadFrequently:true});
  let seed = 132;
  function random() {
    seed = (Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const particles = [];
  if (ink) {
    ink.font = '340px "Kohinoor Devanagari","Noto Sans Devanagari","Devanagari Sangam MN","Mangal",sans-serif';
    const m = ink.measureText('ऊ');
    ink.fillText('ऊ',256+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
      256+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
    const data=ink.getImageData(0,0,512,512).data;
    let radius=0;
    for(let y=0;y<512;y+=2) for(let x=0;x<512;x+=2) {
      if(data[(512*y+x)*4+3]<120) continue;
      radius=Math.max(radius,Math.abs(x-256),Math.abs(y-256));
      const a=random()*tau, d=.22+random()*.47;
      particles.push({x:x-256,y:y-256,u:d*cos(a),v:d*sin(a),depth:random(),phase:random()*tau});
    }
    for(const p of particles) {p.x*=.322/radius;p.y*=.322/radius}
  }
  const pointer={x:0,y:0,active:false,strength:0};
  function locate(e){
    const box=mark.getBoundingClientRect();
    pointer.x=(e.clientX-box.left)/box.width-.5;
    pointer.y=(e.clientY-box.top)/box.height-.5;
    pointer.active=true;
  }
  mark.addEventListener('pointermove',locate);
  mark.addEventListener('pointerdown',locate);
  for(const event of ['pointerleave','pointercancel','pointerup'])mark.addEventListener(event,()=>pointer.active=false);
  if (particles.length) register(mark,(ctx,w,h,t)=>{
    mark.parentElement.classList.add('ready');
    ctx.translate(w/2,h/2);
    ctx.fillStyle='#eef7ff';
    pointer.strength=point(pointer.strength,pointer.active?1:0,.15);
    const mainSize=Math.max(1.2,w*.0036);
    ctx.font=Math.max(7,w*.014)+'px monospace';
    for (let j=0;j<particles.length;j++) {
      const p=particles[j];
      const progress=reduced.matches?1:1-Math.pow(1-Math.min(1,t/(1+p.depth*.65)),3);
      const shift=(p.depth-.5)*.018;
      let x=point(p.u,p.x+shift*cos(t+p.phase*.3),progress);
      let y=point(p.v,p.y+shift*sin(t+p.phase*.3),progress);
      const dx=x-pointer.x,dy=y-pointer.y;
      const force=Math.max(0,1-(dx*dx+dy*dy)*38)*pointer.strength;
      x+=dx*force*.92;y+=dy*force*.92;
      ctx.globalAlpha=(.5+.32*p.depth+.16*cos(p.phase+t*1.7))*(.54+.46*progress);
      if(j%17===0) ctx.fillText(j%2?'+':':',w*x,h*y);
      else ctx.fillRect(x*w,y*h,mainSize,mainSize);
    }
    // Inclined orbital traces with a few brighter points moving around the mark.
    for(let ring=0;ring<3;ring++){
      ctx.save();
      ctx.rotate(-.44+ring*.07);
      const r=.46-ring*.016, flatten=ring===2?.94:.38+ring*.055;
      for(let i=0;i<340;i++){
        const a=tau*i/340+t*(.09+ring*.03),size=i%113===0?3.6:1.25;
        const x=w*r*cos(a),y=h*r*flatten*sin(a);
        ctx.globalAlpha=size>2?.9:.27+.21*cos(3*a-t);
        ctx.fillRect(x,y,size,size);
      }
      ctx.restore();
    }
  });

  register(page.querySelector('.origin-horizon canvas'),(ctx,w,h,t)=>{
    ctx.fillStyle='white';
    const cols=Math.min(245,Math.round(w/6));
    for(let j=0;j<23;j++) {
      const depth=j/22;
      ctx.globalAlpha=.29+depth*.46;
      for(let i=0;i<cols;i++){
        const x=i/cols;
        const y=.51+depth*.47+.145*sin(6*x+depth*2+t*.29)+.08*sin(12*x-depth*3-t*.35);
        ctx.fillRect(x*w,y*h,.95+depth*1.6,.95+depth*1.6);
      }
    }
  });

  // Six point studies: planes, target, open wave, shell, orbit and interlocking loops.
  page.querySelectorAll('.principles canvas').forEach((canvas,i)=>{
    register(canvas,(ctx,w,h,t)=>{
      const size=Math.min(w,h), step=size<100?34:56;
      const tilt=.4*sin(t*.55+i);
      ctx.translate(w/2,h/2);
      ctx.fillStyle='#ebf5ff';
      ctx.font=Math.max(6,size*.062)+'px monospace';
      for(let j=0;j<21;j++){
        const v=j/20, b=v*tau;
        for(let k=0;k<step;k++){
          const u=k/step, a=u*tau;
          let x,y,z;
          if(i===0){
            x=(u-.5)*1.48;z=(j%7-3)*.2;
            y=(Math.floor(j/7)-1)*.45+.19*x+.39*z+.09*sin(t+u*4);
          }else if(i===1){
            const r=.22+Math.floor(j/7)*.32+.05*sin(3*b);
            x=r*cos(a);y=r*sin(a);z=.12*cos(3*b)+.29*cos(t+a);
          }else if(i===2){
            x=2*u-1;z=2*v-1;
            y=.34*sin(5*u+t)+z*.4;
          }else if(i===3){
            const r=.81+.08*sin(5*a+t)*sin(b/2);
            x=r*sin(b/2)*cos(a);y=r*cos(b/2);z=r*sin(b/2)*sin(a);
          }else if(i===4){
            const angle=t*.38+j*.17;
            x=.85*cos(a);y=.86*sin(a)*cos(angle);z=.86*sin(a)*sin(angle);
            const old=x;x=.85*x-.52*y;y=.52*old+.85*y;
          }else{
            const side=j<10?-1:1,r=.58+.09*cos(b*2);
            x=side*.32+r*cos(a);y=r*sin(a)+.25*x;z=.24*sin(a)*side+.1*sin(2*b);
          }
          const xx=x*cos(tilt)-z*sin(tilt),depth=x*sin(tilt)+z*cos(tilt);
          ctx.globalAlpha=Math.min(1,Math.max(.15,.6+.5*depth));
          const dot=Math.max(1,size/92)*(1+depth*.37);
          if((k+j*19)%37===0)ctx.fillText('+',xx*size*.43,y*size*.46);
          else ctx.fillRect(xx*size*.43,y*size*.46,dot,dot);
        }
      }
    });
  });

  // Both streams share the same rising centreline once they meet.
  register(page.querySelector('.streams canvas'),(ctx,w,h,t)=>{
    ctx.font=Math.max(7,w*.017)+'px monospace';
    const n=Math.min(145,Math.ceil(w/4));
    for(let band=0;band<2;band++){
      ctx.fillStyle=band?'#010e80':'#3975eb';
      for(let j=0;j<23;j++){
        const v=j/22-.5;
        for(let k=0;k<n;k++){
          const x=(k/n+t*.05)%1;
          const d=Math.max(0,1-x*1.95);
          const phase=x*9-t*1.1+v*3;
          const centre=.625-.46*x*x+.072*sin(phase)+.07*cos(x*7);
          const split=d*(.26+.06*cos(phase))*(band?1:-1);
          const y=centre+split+v*(.18+.105*sin(phase*1.4))+.04*cos(phase+3*band);
          const width=Math.min(1,x*8,(1-x)*12);
          const size=Math.max(1,w/255)*(.85+.35*sin(phase));
          ctx.globalAlpha=width*(.61+.33*cos(phase+v));
          if((k*31+j)%79===0)ctx.fillText('+',x*w,y*h);
          else ctx.fillRect(x*w,y*h,size,size);
        }
      }
    }
  });

  if (!reduced.matches) {
    const reveal=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if (!entry.isIntersecting) continue;
        reveal.unobserve(entry.target);
        if(!reduced.matches)entry.target.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],
          {duration:480,easing:'cubic-bezier(.2,.7,.2,1)'});
      }
    },{threshold:.08});
    page.querySelectorAll('.observation h2,.observation-line,.chapter h2,.fit').forEach(el=>reveal.observe(el));
  }
})();
