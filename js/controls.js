// A shared, keyboard-accessible picker for short lists and searchable dialling codes.
function showChoices(trigger,title,choices,selected,choose,searchable = false) {
  const panel = document.createElement('dialog');
  panel.className = 'choice-panel';
  panel.setAttribute('aria-labelledby','choice-title');
  panel.setAttribute('data-lenis-prevent','');
  panel.innerHTML = `<div class="choice-head"><h2 id="choice-title"></h2>
    <button type="button" aria-label="Close">${icon('close')}</button></div>
    ${searchable ? '<input type="text" autocomplete="off" placeholder="Country or calling code" aria-label="Country or calling code">' : ''}
    <div class="choice-list"></div><p hidden>No results</p>`;
  panel.querySelector('h2').textContent = title;
  const list = panel.querySelector('.choice-list');
  const search = panel.querySelector('input');
  const buttons = choices.map(item => {
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = !!item.disabled;
    button.setAttribute('aria-pressed',String(item.value === selected));
    button.innerHTML = '<span></span>' + icon('check');
    button.firstElementChild.textContent = item.label;
    if (item.lang) {
      button.lang = item.lang;
      button.translate = false;
    }
    button.onclick = () => {
      panel.close();
      choose(item.value);
    };
    list.append(button);
    return button;
  });
  const enabled = () => buttons.filter(b => !b.hidden && !b.disabled);
  search?.addEventListener('input',() => {
    const key = normalizePlace(search.value);
    buttons.forEach((b,i) => {
      b.hidden = !normalizePlace(choices[i].label + ' ' + choices[i].value).includes(key);
    });
    panel.querySelector('p').hidden = !!enabled().length;
    list.scrollTop = 0;
  });
  panel.addEventListener('keydown',event => {
    const available = enabled();
    if (!available.length) return;
    if (event.target === search && event.key === 'Enter') {
      event.preventDefault();
      available[0].click();
      return;
    }
    const index = available.indexOf(event.target);
    if (index < 0 && !['ArrowUp','ArrowDown'].includes(event.key)) return;
    const dest = {ArrowDown:index + 1,ArrowUp:index <= 0 ? available.length - 1 : index - 1,Home:0,End:available.length-1};
    if (!Object.hasOwn(dest,event.key)) return;
    event.preventDefault();
    available[dest[event.key] % available.length].focus();
  });
  panel.querySelector('.choice-head button').onclick = () => panel.close();
  panel.addEventListener('click',event => {
    if (event.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) panel.close();
  });
  trigger.setAttribute('aria-expanded','true');
  panel.addEventListener('close',() => {
    trigger.setAttribute('aria-expanded','false');
    panel.remove();
  });
  document.body.append(panel);
  panel.showModal();
  (search || buttons.find(b => b.getAttribute('aria-pressed') === 'true') || enabled()[0])?.focus();
}

// Preserve form constraints but render feedback in the site typography.
let errorId = 0;
function clearFieldError(field) {
  if (!field.dataset?.errorId) return;
  document.getElementById(field.dataset.errorId)?.remove();
  field.removeAttribute('aria-invalid');
  field.removeAttribute('aria-errormessage');
  delete field.dataset.errorId;
}
document.addEventListener('input',event => clearFieldError(event.target));
document.addEventListener('invalid',event => {
  event.preventDefault();
  const field = event.target;
  clearFieldError(field);
  const error = document.createElement('span');
  error.className = 'field-error';
  error.setAttribute('role','alert');
  error.id = 'error-' + ++errorId;
  const invalid = field.validity;
  error.textContent = invalid.customError ? field.validationMessage : invalid.typeMismatch ? 'Enter a valid email address.' :
    invalid.rangeOverflow || invalid.rangeUnderflow || invalid.badInput || invalid.stepMismatch ? 'Check this number.' : 'Please fill in this field.';
  const group = field.closest('.phone-input,.time-parts,.party-row') || field;
  group.after(error);
  field.dataset.errorId = error.id;
  field.setAttribute('aria-invalid','true');
  field.setAttribute('aria-errormessage',error.id);
  if (!field.form || field.form.querySelector(':invalid:not(fieldset)') === field) field.focus();
},true);
