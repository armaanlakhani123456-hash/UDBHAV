(() => {
  const nav = document.querySelector('.loom-switch');
  const tabs = [...nav.querySelectorAll('a')];
  const panels = [...document.querySelectorAll('.loom-panel')];
  nav.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].tabIndex = 0;
  });
  function showTab(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }
  function activate(tab, jump) {
    showTab(tabs.indexOf(tab));
    if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
    tab.focus({preventScroll:true});
    if (jump) nav.scrollIntoView({block:'start', behavior:'instant'});
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      activate(tab, false);
    });
    tab.addEventListener('keydown', e => {
      const next = {ArrowLeft:1-i, ArrowRight:1-i, Home:0, End:1, ' ':i}[e.key];
      if (next === undefined) return;
      e.preventDefault();
      activate(tabs[next], false);
    });
    panels[i].querySelector('.pm-next').addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      activate(tabs[1-i], true);
    });
  });
  function syncTab() {
    showTab(Math.max(0,tabs.findIndex(tab => tab.hash === location.hash)));
  }
  syncTab();
  window.addEventListener('popstate',syncTab);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting) return;
        target.classList.add('is-visible');
        observer.unobserve(target);
      });
    }, {threshold:.15});
    document.querySelectorAll('.loom-plot').forEach(plot => observer.observe(plot));
  }

  const inr = new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',minimumFractionDigits:0});
  for (const form of document.querySelectorAll('[data-profit]')) {
    const fields = [...form.querySelectorAll('input')];
    const {profit, threshold} = form.elements;
    function calculate() {
      const valid = fields.every(input => input.validity.valid);
      if (!valid) {
        profit.value = fields.some(input => input.value === '') ? '—' : 'Check inputs';
        threshold.value = '—';
        return;
      }
      // Work in paise so an exact break-even point rounds to the right whole piece.
      const [quantity, price, cost, expenses] = fields.map((input,i) =>
        i === 0 ? input.valueAsNumber : Math.round(input.valueAsNumber * 100));
      const bulk = form.dataset.profit === 'manufacturing';
      const margin = price - cost;
      const available = bulk ? quantity * margin : quantity * price - cost;
      const net = available - expenses;
      if (![quantity*price, cost, expenses, available, net].every(Number.isSafeInteger)) {
        profit.value = 'Check amounts';
        threshold.value = '—';
        return;
      }
      profit.value = inr.format(net/100);
      if (bulk) {
        threshold.value = margin > 0 ? Math.ceil(expenses/margin).toLocaleString('en-IN') + ' pcs'
          : margin === 0 && expenses === 0 ? 'Any quantity' : 'No break-even';
      } else {
        threshold.value = available >= 0 ? inr.format(available/100) : 'Loss before ads';
      }
    }
    form.addEventListener('input', calculate);
    form.addEventListener('submit', e => e.preventDefault());
    calculate();
    form.closest('.field-tool').hidden = false;
  }
})();
