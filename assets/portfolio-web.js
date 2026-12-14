(() => {
  const section = document.getElementById('portfolio-work');
  if (!section) return;
  const projects = [...section.querySelectorAll('.sites-project')];
  const controls = section.querySelector('.sites-controls');
  const menu = section.querySelector('.sites-menu');
  const counter = controls.querySelector('.sites-position');
  const [previous, next] = controls.querySelectorAll('button');
  const picker = document.createElement('select');
  picker.setAttribute('aria-label', 'Select web project');
  const status = document.createElement('span');
  status.className = 'sites-status';
  status.setAttribute('role', 'status');
  const number = n => String(n).padStart(2, '0');
  let active = 0;

  function pan(project, down) {
    const button = project.querySelector('.sites-scroll');
    if (!button) return;
    project.querySelector('.sites-glass').classList.toggle('is-scrolled', down);
    button.setAttribute('aria-pressed', String(down));
    button.querySelector('span').textContent = down ? 'Back to Top' : 'Scroll Preview';
  }

  function show(index, announce = true) {
    const target = (index + projects.length) % projects.length;
    if (active !== target) pan(projects[active], false);
    active = target;
    projects.forEach((project, i) => {
      project.hidden = i !== active;
      buttons[i].setAttribute('aria-pressed', String(i === active));
    });
    picker.selectedIndex = active;
    menu.dataset.label = buttons[active].textContent;
    counter.textContent = number(active + 1) + ' / ' + number(projects.length);
    if (announce) status.textContent = buttons[active].textContent + ', ' + counter.textContent;
  }

  const buttons = projects.map((project, i) => {
    const name = project.querySelector('h3').textContent;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.dataset.number = number(i + 1);
    button.setAttribute('aria-controls', project.id);
    menu.append(button);
    picker.add(new Option(name, i));
    button.addEventListener('click', () => show(i));
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && active !== i) show(i, false);
    });
    button.addEventListener('keydown', event => {
      const positions = { ArrowUp:i-1, ArrowLeft:i-1, ArrowDown:i+1, ArrowRight:i+1, Home:0, End:projects.length-1 };
      if (!Object.hasOwn(positions, event.key)) return;
      event.preventDefault();
      show(positions[event.key], false);
      buttons[active].focus();
    });
    const scroll = project.querySelector('.sites-scroll');
    if (scroll) {
      scroll.hidden = false;
      pan(project, false);
      scroll.addEventListener('click', () => pan(project, scroll.getAttribute('aria-pressed') !== 'true'));
    }
    return button;
  });
  menu.append(picker, status);
  previous.addEventListener('click', () => show(active - 1));
  next.addEventListener('click', () => show(active + 1));
  picker.addEventListener('change', () => show(picker.selectedIndex));

  const previews = section.querySelector('.sites-previews');
  let start;
  previews.addEventListener('touchstart', e => {
    start = e.touches.length === 1 && e.target.closest('.sites-studio') ? e.touches[0] : null;
  }, {passive:true});
  previews.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (e.cancelable) e.preventDefault();
      show(active + (dx < 0 ? 1 : -1));
    }
  }, {passive:false});

  show(0, false);
  menu.hidden = controls.hidden = false;
  section.classList.add('sites-ready');

  // Prepare the remaining screenshots only when this section is nearby.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      previews.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
      observer.disconnect();
    }, {rootMargin:'550px'});
    observer.observe(section);
  }
})();
