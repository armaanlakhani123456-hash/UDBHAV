(() => {
  const section = document.querySelector('.brand-editions');
  if (!section) return;
  const list = section.querySelector('.edition-list');
  const projects = [...list.children];
  if (projects.length < 2) return;
  const flip = section.querySelector('.edition-flip');
  const controls = section.querySelector('.edition-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const counter = controls.querySelector('span');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 879px)');
  const number = value => String(value).padStart(2, '0');
  let current = 0;

  flip.hidden = false;
  flip.addEventListener('click', () => {
    const showingBack = section.classList.toggle('is-flipped');
    flip.querySelector('span').textContent = showingBack ? 'Show Covers' : 'Flip Covers';
    section.querySelectorAll('.edition-back').forEach(el => el.setAttribute('aria-hidden', String(!showingBack)));
  });

  // Use the browser's own horizontal swipe and scroll snapping.
  function updateIndex(index) {
    current = index;
    counter.textContent = number(current + 1) + ' / ' + number(projects.length);
  }
  function goTo(index) {
    const target = (index + projects.length) % projects.length;
    list.scrollTo({
      left: projects[target].offsetLeft - projects[0].offsetLeft,
      behavior: reduced.matches ? 'instant' : 'smooth'
    });
  }
  previous.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));
  list.addEventListener('scroll', () => {
    if (!mobile.matches) return;
    const pitch = projects[1].offsetLeft - projects[0].offsetLeft;
    const index = Math.max(0, Math.min(projects.length - 1, Math.round(list.scrollLeft / pitch)));
    if (index !== current) updateIndex(index);
  }, { passive: true });
  list.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = projects.indexOf(event.target.closest('.edition'));
    const target = (index + (event.key === 'ArrowLeft' ? -1 : 1) + projects.length) % projects.length;
    projects[target].querySelector('a').focus({ preventScroll: true });
    if (mobile.matches) goTo(target);
  });
  controls.hidden = false;
  updateIndex(0);
})();
