(() => {
  // Local cost-per-result calculation, with separate demonstration and visitor input modes.
  const tool = document.querySelector('.campaign-tool');
  const sector = tool.querySelector('select');
  const [spend,count] = tool.querySelectorAll('input');
  const label = tool.querySelector('#campaign-outcome');
  const metric = tool.querySelector('output span');
  const amount = tool.querySelector('output strong');
  const format = new Intl.NumberFormat('en-GB', {minimumFractionDigits:2,maximumFractionDigits:2});
  function calculate() {
    const valid = spend.value && count.value && spend.validity.valid && count.validity.valid;
    amount.textContent = valid ? 'AED ' + format.format(spend.valueAsNumber / count.valueAsNumber) : 'AED —';
    if (count.value && !count.validity.valid) amount.textContent = 'Enter a whole number above zero.';
    if (spend.value && !spend.validity.valid) amount.textContent = 'Enter a valid spend.';
  }
  const modes = [...tool.querySelectorAll('button')];
  const note = tool.querySelector('.campaign-note');
  const examples = [[6000,40],[3600,18],[4000,80],[5000,125]];
  const custom = examples.map(() => ['', '']);
  let demo = true;
  function renderTool() {
    const index = sector.selectedIndex;
    label.textContent = ['Qualified Enquiries','Booked Consultations','New Customers','Purchases'][index];
    metric.textContent = 'Cost per ' + sector.selectedOptions[0].dataset.singular;
    modes[0].setAttribute('aria-pressed', String(demo));
    modes[1].setAttribute('aria-pressed', String(!demo));
    note.textContent = demo ? 'Illustrative example only. No client data is shown.' : 'Uses ad spend only. Your figures stay on this device.';
    spend.readOnly = count.readOnly = demo;
    [spend.value, count.value] = demo ? examples[index] : custom[index];
    calculate();
  }
  modes.forEach((button,i) => button.addEventListener('click', () => {
    demo = i === 0;
    renderTool();
    if (!demo) spend.focus({preventScroll:true});
  }));
  sector.addEventListener('change', renderTool);
  for (const input of [spend,count]) input.addEventListener('input', () => {
    custom[sector.selectedIndex] = [spend.value,count.value];
    calculate();
  });
  renderTool();
  tool.hidden = false;
})();
