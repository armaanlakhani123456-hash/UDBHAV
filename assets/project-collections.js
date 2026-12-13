(() => {
  const preview = document.querySelector('.pf-viewport');
  const pan = document.querySelector('[data-pan]');
  if (pan && preview) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function refresh() {
      const limit = preview.scrollHeight - preview.clientHeight;
      const up = preview.scrollTop >= limit - 3;
      pan.hidden = limit < 4;
      if (pan.classList.contains('up') !== up) {
        pan.classList.toggle('up', up);
        pan.querySelector('span').textContent = up ? 'Back to Top' : 'Scroll Preview';
      }
    }
    pan.addEventListener('click', () => {
      preview.scrollTo({
        top: pan.classList.contains('up') ? 0 : preview.scrollHeight,
        behavior: reduced.matches ? 'instant' : 'smooth'
      });
    });
    preview.addEventListener('scroll', refresh, {passive:true});
    const resize = new ResizeObserver(refresh);
    resize.observe(preview);
    resize.observe(preview.querySelector('img'));
    refresh();
  }

  for (const swatch of document.querySelectorAll('[data-colour]')) {
    swatch.addEventListener('click', async () => {
      const code = swatch.dataset.colour;
      const status = document.querySelector('.pf-feedback');
      try {
        await navigator.clipboard.writeText(code);
        status.textContent = code + ' copied.';
      } catch {
        status.textContent = 'Select and copy ' + code;
        const range = document.createRange();
        range.selectNodeContents(swatch.querySelector('small'));
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    });
  }

  const faces = [...document.querySelectorAll('.pf-faces button')];
  function selectFace(current) {
    for (const button of faces) {
      const active = current === button;
      button.setAttribute('aria-pressed', String(active));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    }
  }
  faces.forEach((button, index) => {
    button.addEventListener('click', () => selectFace(button));
    button.addEventListener('keydown', event => {
      const steps = {ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1};
      const step = steps[event.key];
      if (!step) return;
      event.preventDefault();
      const next = faces[(index + step + faces.length) % faces.length];
      next.focus({preventScroll:true});
      selectFace(next);
    });
  });

  // Links fall back to the original artwork when dialogs are unavailable.
  if (!window.HTMLDialogElement) return;
  for (const link of document.querySelectorAll('[data-enlarge]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const dialog = document.createElement('dialog');
      dialog.className = 'pf-modal';
      dialog.setAttribute('aria-labelledby','pf-modal-title');
      dialog.innerHTML = '<form method="dialog"><span id="pf-modal-title"></span><button type="button" aria-label="Zoom in" class="pf-zoom"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6 10h8"/><path class="pf-plus" d="M10 6v8"/></svg></button><button type="submit" aria-label="Close preview" autofocus><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6"><path d="M5 5l14 14M5 19 19 5"/></svg></button></form>';
      const source = link.querySelector('img') || preview.querySelector('img');
      dialog.querySelector('span').textContent = link.closest('.pf-preview') ? document.querySelector('#page-hero-heading').textContent + ' · Website Preview' : source.alt;
      const image = new Image();
      image.src = link.href;
      image.alt = source.alt;
      const viewer = document.createElement('div');
      viewer.className = 'pf-viewer';
      viewer.tabIndex = 0;
      const detail = link.querySelector('.pf-cut');
      if (detail) {
        dialog.classList.add('pf-closeup');
        const crop = detail.cloneNode(false);
        image.style.cssText = source.style.cssText;
        crop.append(image);
        viewer.append(crop);
        dialog.querySelector('span').textContent = link.closest('.pf-feature').querySelector('h3').textContent;
      } else {
        viewer.append(image);
      }
      dialog.append(viewer);
      const zoom = dialog.querySelector('.pf-zoom');
      function toggleZoom() {
        const active = dialog.classList.toggle('pf-zoomed');
        zoom.setAttribute('aria-label', active ? 'Zoom out' : 'Zoom in');
        viewer.scrollLeft = (viewer.scrollWidth - viewer.clientWidth) / 2;
      }
      zoom.addEventListener('click', toggleZoom);
      image.addEventListener('click', toggleZoom);
      document.body.append(dialog);
      dialog.addEventListener('close', () => dialog.remove(), {once:true});
      dialog.addEventListener('click', e => {if (e.target === dialog) dialog.close()});
      dialog.showModal();
    });
  }
})();
