function luggageSummary(n) {
  if (n === 0) return 'No luggage';
  return n === 1 ? '1 suitcase and 1 carry-on' : n + ' suitcases and ' + n + ' carry-ons';
}

// All travel fields share one modal, including focus management and keyboard sizing.
function setupTransferPicker(form, openCalendar, mode) {
  const {from,to,guests,date,luggage,time} = form.elements;
  const buttons = {from:$('#from-button'),to:$('#to-button'),date:$('#date-button'),guests:$('#guest-button'),time:$('#time-field')};
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="transfer-dialog" aria-labelledby="picker-title" data-lenis-prevent>
      <div class="picker-heading">
        <button type="button" class="picker-icon" id="edit-stop" hidden><i data-icon="left"></i></button>
        <h2 id="picker-title" tabindex="-1" aria-live="polite" autofocus></h2>
        <button type="button" class="picker-icon" id="picker-close" aria-label="Close"><i data-icon="close"></i></button>
      </div>
      <div class="place-fields" hidden>
        <div class="place-input">
          <i data-icon="search"></i>
          <input id="place-search" placeholder="City, airport, port or address" maxlength="120" autocomplete="off"
            role="combobox" aria-labelledby="picker-title" aria-autocomplete="list" aria-expanded="false" aria-controls="place-options" aria-describedby="place-error">
          <button type="button" id="place-clear" aria-label="Clear location" hidden><i data-icon="close"></i></button>
          <button type="button" id="place-flexible" hidden>Keep flexible</button>
        </div>
        <div id="place-results" hidden>
          <ul id="place-options" role="listbox" aria-label="Location suggestions"></ul>
          <p id="place-note" role="status" hidden>We’ll confirm this location with you.</p>
          <button type="button" class="btn dark" id="place-continue">Continue</button>
        </div>
        <p id="place-error" role="alert" hidden></p>
      </div>
      <div id="guest-panel" hidden>
        <div class="counter">
          <label for="guest-count">Passengers</label>
          <button type="button" class="round" id="minus" aria-label="Remove a passenger"><i data-icon="minus"></i></button>
          <input type="number" id="guest-count" aria-labelledby="picker-title" min="1" max="${maxPassengers}" step="1" inputmode="numeric" required>
          <button type="button" class="round" id="plus" aria-label="Add a passenger"><i data-icon="plus"></i></button>
        </div>
        <div class="counter">
          <label for="luggage-count">Luggage</label>
          <button type="button" class="round" id="luggage-minus" aria-label="Remove a luggage set"><i data-icon="minus"></i></button>
          <input type="number" id="luggage-count" min="0" max="${maxLuggage}" inputmode="numeric" aria-describedby="luggage-note" required>
          <button type="button" class="round" id="luggage-plus" aria-label="Add a luggage set"><i data-icon="plus"></i></button>
        </div>
        <p id="luggage-note" aria-live="polite"></p>
        <button type="button" id="guest-done" class="btn dark counter-done">Done</button>
      </div>
      ${time ? `
      <form id="time-panel" autocomplete="off" hidden>
        <div class="counter">
          <button type="button" class="round" id="time-minus" aria-label="15 minutes earlier"><i data-icon="minus"></i></button>
          <div class="time-parts">
            <input id="pickup-hour" aria-label="Hours (24-hour clock)" type="number" min="0" max="23" inputmode="numeric" required>
            <span aria-hidden="true">:</span>
            <input id="pickup-minute" aria-label="Minutes" type="number" min="0" max="59" inputmode="numeric" required>
          </div>
          <button type="button" class="round" id="time-plus" aria-label="15 minutes later"><i data-icon="plus"></i></button>
        </div>
        <button type="submit" id="time-done" class="btn dark counter-done">Done</button>
        <button type="button" id="clear-time" class="text-link">Keep time flexible<i data-icon="next"></i></button>
      </form>` : ''}
      <div class="calendar" id="calendar" hidden>
        <p id="date-error" role="alert" hidden>Please select your travel date.</p>
        <div class="month-nav">
          <button class="round" id="previous-month" type="button" aria-label="Previous month"><i data-icon="left"></i></button>
          <strong id="month" aria-live="polite"></strong>
          <button class="round" id="next-month" type="button" aria-label="Next month"><i data-icon="arrow"></i></button>
        </div>
        <table aria-labelledby="month">
          <thead><tr><th>Mo</th><th>Tu</th><th>We</th><th>Th</th><th>Fr</th><th>Sa</th><th>Su</th></tr></thead>
          <tbody id="days"></tbody>
        </table>
        <button type="button" id="clear-date" class="text-link" hidden>Keep dates flexible<i data-icon="next"></i></button>
      </div>
    </dialog>`);
  const dialog = $('#transfer-dialog');
  setIcons(dialog);
  const title = $('#picker-title');
  const fields = $('.place-fields');
  const counter = $('#guest-panel');
  const timePanel = $('#time-panel');
  const panels = {from:fields,to:fields,date:$('#calendar'),guests:counter,time:timePanel};
  const locations = [from,to];
  const search = $('#place-search');
  const placeholder = search.placeholder;
  const results = $('#place-results');
  const list = $('#place-options');
  const proceed = $('#place-continue');
  const note = $('#place-note');
  const keepFlexible = $('#place-flexible');
  const clear = $('#place-clear');
  const error = $('#place-error');
  const edit = $('#edit-stop');
  const viewport = window.visualViewport;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let field, other, active, trigger, resizing;

  function refresh() {
    const n = Number(guests.value);
    const display = $('#guest-display');
    const people = n + (n === 1 ? ' passenger' : ' passengers');
    const sets = Number(luggage.value);
    const extra = !luggage.disabled && sets > n ? ' (+' + (sets - n) + ')' : '';
    display.textContent = (form.id === 'transfer' ? people : n) + extra;
    buttons.guests.setAttribute('aria-label',people + (luggage.disabled ? '' : ', ' + luggageSummary(sets)));
    if (extra && form.id === 'transfer' && display.scrollWidth > display.clientWidth) {
      display.textContent = n + (n === 1 ? ' guest' : ' guests') + extra;
    }
    if (mode.fixed) return;
    for (const input of locations) {
      const button = buttons[input.name];
      const hint = button.dataset.placeholder || (button.clientWidth < 175 ? 'City or address' : placeholder);
      button.querySelector('.field-value').textContent = input.value || hint;
      button.classList.toggle('filled', !!input.value);
    }
  }

  function fit() {
    if (!viewport || !dialog.open) return;
    dialog.style.setProperty('--view-height',viewport.height+'px');
    dialog.style.setProperty('--view-top',viewport.offsetTop+'px');
  }
  viewport?.addEventListener('resize',fit);
  viewport?.addEventListener('scroll',fit);

  // Measure the live height first so a quick selection can reverse a running transition.
  function resizeFrom(previous) {
    resizing?.cancel();
    if (!previous || reduced.matches) return;
    const height = dialog.getBoundingClientRect().height;
    if (previous === height) return;
    resizing = dialog.animate({
      height:[previous+'px',height+'px'],overflow:['clip','clip']
    },{duration:440,easing:getComputedStyle(dialog).getPropertyValue('--curve')});
  }

  function show(step) {
    const changing = dialog.open;
    const previous = dialog.getBoundingClientRect().height;
    if (trigger) {
      trigger.setAttribute('aria-expanded','false');
      panels[dialog.dataset.step].hidden = true;
    }
    trigger = buttons[step];
    trigger.setAttribute('aria-expanded','true');
    dialog.dataset.step = step;
    title.textContent = trigger.querySelector('.field-label').textContent;
    const panel = panels[step];
    panel.hidden = false;
    edit.hidden = fields.hidden || !other?.value;
    if (!fields.hidden) suggest();
    if (!changing) dialog.showModal();
    fit();
    dialog.scrollTop = 0;
    resizeFrom(previous);
    if (changing && !reduced.matches) {
      for (const part of [title,panel]) {
        part.getAnimations().forEach(animation => animation.cancel());
        part.animate([{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],
          {duration:360,easing:getComputedStyle(dialog).getPropertyValue('--curve')});
      }
    }
  }
  async function close() {
    if (!dialog.open || dialog.classList.contains('closing')) return;
    dialog.classList.add('closing');
    const exit = dialog.getAnimations().find(animation => animation.animationName === 'picker-out');
    if (exit) await exit.finished.catch(() => {});
    resizing?.cancel();
    dialog.close();
    dialog.classList.remove('closing');
    trigger.setAttribute('aria-expanded','false');
    trigger.focus({preventScroll:true});
  }
  $('#picker-close').addEventListener('click',close);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) close();
  });

  // Edit a draft. Only Done or Enter changes the booking and its vehicle choices.
  const count = $('#guest-count');
  const luggageCount = $('#luggage-count');
  let bags;
  const inputs = counter.querySelectorAll('input');
  let luggageOffset;
  function updateCounts(changed) {
    if (bags && count.validity.valid) {
      if (changed === count) bags.value = Math.max(0,Math.min(bags.max,count.valueAsNumber + luggageOffset));
      else if (bags.validity.valid) luggageOffset = bags.valueAsNumber - count.valueAsNumber;
    }
    if (bags) $('#luggage-note').textContent = bags.validity.valid
      ? luggageSummary(bags.valueAsNumber) : 'One set includes one suitcase and one carry-on.';
    for (const input of inputs) {
      input.previousElementSibling.disabled = input.valueAsNumber <= Number(input.min);
      input.nextElementSibling.disabled = input.valueAsNumber >= Number(input.max);
    }
  }
  buttons.guests.addEventListener('click',() => {
    bags = luggage.disabled ? null : luggageCount;
    count.max = bags ? maxPassengers : 999;
    luggageCount.disabled = !bags;
    luggageCount.closest('.counter').hidden = !bags;
    $('#luggage-note').hidden = !bags;
    count.value = guests.value;
    if (bags) bags.value = luggage.value;
    updateCounts();
    show('guests');
    title.focus({preventScroll:true});
  });
  for (const input of inputs) {
    input.addEventListener('input',() => updateCounts(input));
    input.previousElementSibling.addEventListener('click',() => { input.stepDown(); updateCounts(input); });
    input.nextElementSibling.addEventListener('click',() => { input.stepUp(); updateCounts(input); });
  }
  function acceptCount() {
    if (!count.reportValidity() || (bags && !bags.reportValidity())) return;
    guests.value = count.valueAsNumber;
    if (bags) luggage.value = bags.valueAsNumber;
    refresh();
    guests.dispatchEvent(new Event('change',{bubbles:true}));
    close();
  }
  counter.addEventListener('keydown',event => {
    if (event.key === 'Enter' && event.target.matches('input')) { event.preventDefault(); acceptCount(); }
  });
  $('#guest-done').addEventListener('click',acceptCount);

  // Keep the draft on the chosen travel day. Typing allows any minute.
  if (timePanel) {
    const hours = $('#pickup-hour'), minutes = $('#pickup-minute');
    const earlier = $('#time-minus'), later = $('#time-plus');
    const digits = n => String(n).padStart(2,'0');
    const total = () => hours.valueAsNumber * 60 + minutes.valueAsNumber;
    function updateSteps() {
      const valid = hours.validity.valid && minutes.validity.valid;
      earlier.disabled = !valid || total() < 15;
      later.disabled = !valid || total() + 15 >= 24 * 60;
    }
    function setDraft(value) {
      hours.value = digits(Math.floor(value / 60));
      minutes.value = digits(value % 60);
      updateSteps();
    }
    buttons.time.addEventListener('click',() => {
      const [h,m] = (time.value || '09:30').split(':').map(Number);
      setDraft(h * 60 + m);
      show('time');
      title.focus({preventScroll:true});
    });
    for (const input of [hours,minutes]) {
      input.addEventListener('focus',() => input.select());
      // WebKit places the caret after the tap, overriding the focus selection.
      input.addEventListener('click',() => {
        const value = input.value;
        requestAnimationFrame(() => {
          if (document.activeElement === input && input.value === value) input.select();
        });
      });
      input.addEventListener('blur',() => {
        if (input.validity.valid) input.value = digits(input.valueAsNumber);
      });
    }
    timePanel.addEventListener('input',updateSteps);
    earlier.addEventListener('click',() => setDraft(total() - 15));
    later.addEventListener('click',() => setDraft(total() + 15));
    function saveTime(value) {
      time.value = value;
      time.dispatchEvent(new Event('change',{bubbles:true}));
      close();
    }
    timePanel.addEventListener('submit',event => {
      event.preventDefault();
      saveTime(digits(hours.valueAsNumber) + ':' + digits(minutes.valueAsNumber));
    });
    $('#clear-time').addEventListener('click',() => saveTime(''));
  }

  function showError(message) {
    error.textContent = message;
    error.hidden = !message;
    search.setAttribute('aria-invalid',!!message);
  }
  function showLocation(input, message = '') {
    field = input;
    other = input === from ? to : from;
    search.value = field.value;
    search.enterKeyHint = other.value ? 'done' : 'next';
    edit.setAttribute('aria-label','Edit ' + buttons[other.name].querySelector('.field-label').textContent + ', ' + other.value);
    show(field.name);
    showError(message);
    search.focus({preventScroll:true});
    search.select();
  }
  const places = transferLocations.map(place => {
    const label = place.code ? place.name + ' (' + place.code + ')' : place.name;
    return {...place,label,terms:normalizePlace(label + ' ' + place.detail).split(/[^a-z0-9]+/)};
  });
  function canonical(text) {
    const key = normalizePlace(text);
    return places.find(p => normalizePlace(p.label) === key || normalizePlace(p.name) === key ||
      p.code?.toLowerCase() === key)?.label || text.trim();
  }
  function choose(text) {
    const value = canonical(text);
    if (!mode.flexible && (!value || normalizePlace(value) === normalizePlace(canonical(other.value)))) {
      showError(!value ? 'Enter a location.' : 'Choose two different locations.');
      search.focus({preventScroll:true});
      return;
    }
    field.value = value;
    refresh();
    field.dispatchEvent(new Event('change',{bubbles:true}));
    if (mode.flexible && !value) close();
    else if (!other.value) showLocation(other);
    else if (!date.value || date.value < todayISO()) openCalendar();
    else close();
  }

  function suggest() {
    const query = normalizePlace(search.value);
    const words = query.split(/[^a-z0-9]+/).filter(Boolean);
    active = -1;
    search.removeAttribute('aria-activedescendant');
    clear.hidden = !search.value;
    keepFlexible.hidden = !mode.flexible || !field.value || !!search.value;
    search.placeholder = keepFlexible.hidden ? placeholder : 'City or address';
    showError('');
    results.hidden = !query;
    list.replaceChildren();
    function addOption({label,detail,type}) {
      const symbols = {city:'pin',airport:'plane',port:'boat'};
      const row = document.createElement('li');
      row.id = 'place-option-' + list.children.length;
      row.setAttribute('role','option');
      row.setAttribute('aria-selected','false');
      row.dataset.value = label;
      row.innerHTML = icon(symbols[type]) + '<span><strong></strong><small></small></span>' + icon('next');
      row.querySelector('strong').textContent = label;
      row.querySelector('small').textContent = detail;
      list.append(row);
    }
    if (query) {
      const taken = mode.flexible ? '' : canonical(other.value);
      const matches = words.length ? places.filter(p => p.label !== taken &&
        words.every(word => p.terms.some(term => term.startsWith(word)))) : [];
      // Name and airport-code matches come before matches in the secondary line.
      function rank(p) {
        if (p.code?.toLowerCase() === query || normalizePlace(p.name) === query) return 0;
        return normalizePlace(p.name).startsWith(query) ? 1 : 2;
      }
      matches.sort((a,b) => rank(a)-rank(b)).forEach(addOption);
      note.hidden = matches.length > 0;
      proceed.hidden = matches.length >= 3;
    }
    list.scrollTop = 0;
    search.setAttribute('aria-expanded',!!list.children.length);
  }
  function updateSearch() {
    const changing = results.hidden === !!search.value.trim();
    const previous = changing ? dialog.getBoundingClientRect().height : 0;
    suggest();
    if (changing) resizeFrom(previous);
  }

  for (const input of locations) buttons[input.name].addEventListener('click',() => showLocation(input));
  edit.addEventListener('click',() => showLocation(other));
  search.addEventListener('input',updateSearch);
  proceed.addEventListener('click',() => choose(search.value));
  keepFlexible.addEventListener('click',() => choose(''));
  clear.addEventListener('click',() => {
    search.value = '';
    search.focus({preventScroll:true});
    updateSearch();
  });
  list.addEventListener('mousedown',event => event.preventDefault());
  list.addEventListener('click',event => {
    const row = event.target.closest('li');
    if (row) choose(row.dataset.value);
  });
  search.addEventListener('keydown',event => {
    if (event.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      choose(list.children[active]?.dataset.value ?? search.value);
    }
    if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const length = list.children.length;
    if (!length) return;
    list.children[active]?.setAttribute('aria-selected','false');
    active = event.key === 'ArrowDown' ? (active+1)%length : active <= 0 ? length-1 : active-1;
    const row = list.children[active];
    row.setAttribute('aria-selected','true');
    search.setAttribute('aria-activedescendant',row.id);
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
    }
  });

  function validate() {
    if (mode.fixed || mode.flexible) return true;
    const start = from, end = to;
    if (!start.value) showLocation(start,'Enter a pick-up location.');
    else if (!end.value) showLocation(end,'Enter a drop-off location.');
    else if (normalizePlace(canonical(start.value)) === normalizePlace(canonical(end.value))) showLocation(end,'Choose a different destination.');
    else return true;
    return false;
  }
  return {refresh,validate,showDate:() => show('date'),close};
}
