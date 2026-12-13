(() => {
  const section = document.getElementById('services');
  const buttons = [...section.querySelectorAll('.expertise-trigger')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const figure = section.querySelector('.expertise-visual');
  const column = section.querySelector('.expertise-intro-column');
  const art = figure.querySelector('pre');
  const label = figure.querySelector('.expertise-art-label');
  const position = figure.querySelector('.expertise-position');
  const mobile = matchMedia('(max-width:700px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const initial = buttons.findIndex(button => button.getAttribute('aria-expanded') === 'true');
  let active = initial, visible = false, frame = 0, time = 0, last = 0;
  window.udbhavServices = {active, frames:0};

  function placeArt() {
    if (mobile.matches && active >= 0) panels[active].prepend(figure);
    else column.append(figure);
    figure.hidden = active < 0;
  }

  function select(index, userAction = true) {
    const before = buttons[index]?.getBoundingClientRect().top;
    active = index;
    window.udbhavServices.active = active;
    buttons.forEach((button, i) => {
      button.setAttribute('aria-expanded', String(i === active));
      panels[i].hidden = i !== active;
    });
    placeArt();
    if (active < 0) return;
    label.textContent = buttons[index].firstElementChild.textContent;
    position.textContent = String(index + 1).padStart(2, '0') + ' / ' + buttons.length;
    last = time = 0;
    draw();
    if (!frame && visible && !reduced.matches) frame = requestAnimationFrame(animate);
    if (userAction && before >= 0 && buttons[index].getBoundingClientRect().top < 0) {
      buttons[index].scrollIntoView({block:'start',behavior:'instant'});
    }
  }

  buttons.forEach((button, index) => {
    button.querySelector('.expertise-toggle').textContent = '';
    button.addEventListener('click', () => select(index === active ? -1 : index));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown') next = (index+1) % buttons.length;
      else if (event.key === 'ArrowUp') next = (index+buttons.length-1) % buttons.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length-1;
      else return;
      event.preventDefault();
      select(next, false);
      buttons[next].focus();
    });
  });
  mobile.addEventListener('change', placeArt);
// Each service is a distinct, monochrome ASCII composition on a shared character grid.
function draw(){const kind=[8,0,1,2,3,7,4,5,6,9][active],phase=(reduced.matches?2:time/1000)/14*Math.PI*2,cols=51,rows=25;let output='';for(let r=0;r<rows;r++){for(let c=0;c<cols;c++){const x=(c-25)/25,y=(r-12)/12,rad=Math.hypot(x,y),angle=Math.atan2(y,x);let hit=false,strong=false;
if(kind===0){hit=[.22,.47,.72].some(v=>Math.abs(rad-v)<.038);const sweep=(angle-phase+Math.PI*4)%(Math.PI*2);strong=rad<.76&&sweep<.09;hit=hit||strong}
if(kind===1){const breathe=1+.09*Math.sin(phase);const d=(Math.abs(x)+Math.abs(y)*.8)/breathe;hit=Math.abs(d-.78)<.045||Math.abs(d-.43)<.045;strong=Math.abs(x)<.035&&Math.abs(y)<.11}
if(kind===2){const outer=Math.abs(x)<.82&&Math.abs(y)<.73;hit=outer&&(Math.abs(x)>.76||Math.abs(y)>.65||Math.abs(y+.4)<.04);hit=hit||(outer&&y>-.22&&y<.43&&(Math.abs(x+.47)<.04||Math.abs(x-.02)<.04||Math.abs(x-.47)<.04||Math.abs(y-.38)<.04));strong=outer&&((y<-.48&&x<-.45&&c%3===0)||(y>-.22&&y<.34&&Math.abs(y-Math.sin(phase)*.26)<.06))}
if(kind===3){const frame=Math.abs(x)<.8&&Math.abs(y)<.7&&(Math.abs(x)>.74||Math.abs(y)>.63);const triangle=x>-.24&&x<.39&&Math.abs(y)<(.4-x)*.8;hit=frame||triangle;strong=triangle&&Math.abs(x-Math.sin(phase)*.28)<.065}
if(kind===4){const box=Math.abs(x)<.79&&Math.abs(y)<.6;hit=box&&(Math.abs(x)>.73||Math.abs(y)>.53||Math.abs(y-(.5-Math.abs(x)*1.3))<.05);strong=box&&Math.abs(x-Math.sin(phase)*.69)<.065}
if(kind===5){const lens=Math.hypot(x+.14,y+.13);hit=Math.abs(lens-.47)<.045||(x>.18&&x<.7&&Math.abs(y-x)<.055);const scan=Math.sin(phase)*.32;strong=lens<.42&&Math.abs(y-scan)<.045}
if(kind===6){const nodes=[[-.65,-.48],[0,-.48],[.65,-.48],[-.65,.48],[0,.48],[.65,.48]];hit=nodes.some(([a,b])=>Math.abs(Math.hypot(x-a,y-b)-.13)<.04);hit=hit||(Math.abs(Math.abs(y)-.48)<.035&&Math.abs(x)<.52)||(Math.abs(x)<.035&&Math.abs(y)<.34);strong=hit&&Math.abs(x-Math.sin(phase)*.65)<.08}
if(kind===7){const body=Math.abs(x)<.79&&y>-.43&&y<.58;const lens=Math.hypot(x,y-.06);hit=(body&&(Math.abs(x)>.73||Math.abs(y+.43)<.045||Math.abs(y-.58)<.045))||Math.abs(lens-(.32+.055*Math.sin(phase)))<.045||(y>-.65&&y<-.43&&Math.abs(x)<.32&&(Math.abs(x)>.26||Math.abs(y+.65)<.045));strong=lens<.11*(1+.35*Math.sin(phase))||body&&x>.48&&y<-.22&&Math.sin(phase)>.3;}
if(kind===8){const head=Math.hypot(x,y+.27),shoulder=Math.hypot(x/.5,(y-.58)/.37);hit=Math.abs(head-.19)<.045||(y>.2&&y<.62&&Math.abs(shoulder-1)<.1)||Math.abs(rad-.77)<.035;strong=Math.abs(rad-.77)<.035&&Math.sin(angle-phase)>.85;}
if(kind===9){hit=Math.abs(rad-.68)<.04||Math.abs(rad-.29)<.04||(Math.abs(y)<.03&&Math.abs(x)<.65)||(Math.abs(x)<.03&&Math.abs(y)<.65);strong=Math.abs(rad-.68)<.04&&Math.cos(angle-phase*2)>.7;}
const movingAccent=hit&&Math.sin(x*3.2+y*2.3-phase*1.5)>.9;output+=(strong||movingAccent)?'+':hit?(c+r)%4===0?':':'.':' ';}output+='\n'}art.textContent=output;window.udbhavServices.frames++}

  function animate(now) {
    frame = 0;
    if (active < 0 || document.hidden || reduced.matches || !visible) return;
    if (now - last >= 80) {
      time += Math.min(110, now - last);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    if (active >= 0 && visible && !document.hidden) draw();
    if (!frame) frame = requestAnimationFrame(animate);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(figure);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  select(initial, false);
})();
