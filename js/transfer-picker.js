function luggageSummary(n) {
  if (n === 0) return 'No luggage';
  return n === 1 ? '1 suitcase and 1 carry-on' : n + ' suitcases and ' + n + ' carry-ons';
}

function partySummary(guests,children = 0) {
  if (!children) return guests + (guests === 1 ? ' guest' : ' guests');
  const adults = guests - children;
  return adults + (adults === 1 ? ' adult' : ' adults') + ', ' + children + (children === 1 ? ' child' : ' children');
}

// An extra set stays extra as the party grows. An explicitly edited total stays fixed.
function partyTotals(adults,children,sets,manual,withBags) {
  const guests = adults + children;
  const limit = withBags ? Math.min(maxPassengers,maxLuggage - (manual ? 0 : sets)) : 999;
  return {
    guests, luggage:withBags ? (manual ? sets : guests + sets) : 0,
    maxAdults:limit - children,maxChildren:limit - adults,maxSets:manual ? maxLuggage : maxLuggage - guests
  };
}

function setupPartyPicker(form,dialog,onConfirm) {
  const {guests,children,luggage} = form.elements;
  function stepper(id,label,detail,unit,min = 0) {
    return `<div class="party-row">
      <div><label for="${id}-count">${label}</label><small id="${id}-detail">${detail}</small></div>
      <div class="party-step">
        <button type="button" aria-label="Remove ${unit}">${icon('minus')}</button>
        <input id="${id}-count" type="number" min="${min}" inputmode="numeric" required aria-describedby="${id}-detail">
        <button type="button" aria-label="Add ${unit}">${icon('plus')}</button>
      </div>
    </div>`;
  }
  dialog.insertAdjacentHTML('beforeend', `
    <form id="guest-panel" autocomplete="off" hidden>
      ${stepper('adult','Adults','Age 12 and over','an adult',1)}
      ${stepper('child','Children','Age 0–11','a child')}
      <div id="bag-options">
        ${stepper('luggage','Extra sets of bags','1 suitcase + 1 carry-on','a set of bags')}
        <p id="luggage-note"></p>
        <div class="bag-allowance">
          <div class="bag-heading"><strong>Your group can bring</strong><button type="button" id="edit-bags">Edit total</button></div>
          <div id="bag-totals" aria-live="polite" aria-atomic="true">
            <div>${icon('case')}<span id="checked-bags"></span><small>29 × 21 × 11 in</small></div>
            <div>${icon('carry')}<span id="carry-ons"></span><small>22 × 14 × 9 in</small></div>
          </div>
        </div>
      </div>
      <button type="submit" class="btn dark counter-done" id="confirm-party"></button>
    </form>`);
  const panel = $('#guest-panel');
  const adults = $('#adult-count'), kids = $('#child-count'), sets = $('#luggage-count');
  const editBags = $('#edit-bags');
  const inputs = [adults,kids,sets];
  let manual = false;
  const totals = () => partyTotals(adults.valueAsNumber,kids.valueAsNumber,sets.valueAsNumber,manual,!luggage.disabled);

  function update() {
    if (inputs.some(input => !input.validity.valid)) return;
    const group = totals();
    adults.max = group.maxAdults;
    kids.max = group.maxChildren;
    sets.max = group.maxSets;
    for (const input of inputs) {
      input.previousElementSibling.disabled = input.valueAsNumber <= Number(input.min);
      input.nextElementSibling.disabled = input.valueAsNumber >= Number(input.max);
    }
    if (!luggage.disabled) {
      const n = group.luggage;
      $('#checked-bags').textContent = n + (n === 1 ? ' × checked bag' : ' × checked bags');
      $('#carry-ons').textContent = n + (n === 1 ? ' × carry-on bag' : ' × carry-on bags');
      $('#luggage-note').textContent = group.guests > fleet[0].seats || n > fleet[0].bags
        ? 'Your group needs a van. There’s no separate fee for bags.'
        : 'There’s no fee for extra bags, but you may need a larger vehicle.';
    }
  }

  panel.addEventListener('submit',event => {
    event.preventDefault();
    const group = totals();
    guests.value = group.guests;
    children.value = kids.value;
    if (!luggage.disabled) luggage.value = group.luggage;
    onConfirm();
    guests.dispatchEvent(new Event('change',{bubbles:true}));
  });

  function setBagMode(total,quantity) {
    manual = total;
    $('#bag-options label').textContent = manual ? 'Total sets of bags' : 'Extra sets of bags';
    editBags.textContent = manual ? 'Use default' : 'Edit total';
    sets.value = quantity;
    sets.max = maxLuggage;
  }
  function load() {
    $('#confirm-party').textContent = luggage.disabled ? 'Confirm travellers' : 'Confirm travellers & bags';
    inputs.forEach(clearFieldError);
    adults.value = Number(guests.value) - Number(children.value);
    kids.value = children.value || 0;
    adults.max = kids.max = luggage.disabled ? 999 : maxPassengers;
    $('#bag-options').hidden = sets.disabled = luggage.disabled;
    // Start from the current total. Changing party size never silently adds bags.
    setBagMode(true,luggage.disabled ? 0 : Number(luggage.value));
    update();
  }
  editBags.addEventListener('click',() => {
    if (!panel.reportValidity()) return;
    setBagMode(!manual,manual ? 0 : totals().luggage);
    update();
  });
  for (const input of inputs) {
    input.addEventListener('input',update);
    input.previousElementSibling.addEventListener('click',() => { input.stepDown(); clearFieldError(input); update(); });
    input.nextElementSibling.addEventListener('click',() => { input.stepUp(); clearFieldError(input); update(); });
  }

  return {panel,load};
}

// Locations, date, time and travellers share one dialog.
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
      ${time ? `
      <form id="time-panel" autocomplete="off" hidden>
        <button type="button" class="time-day" id="time-day"></button>
        <p id="time-error" role="alert" hidden>Please select your pick-up time.</p>
        <div id="time-slots"></div>
        <div class="counter">
          <button type="button" class="round" id="time-minus" aria-label="15 minutes earlier"><i data-icon="minus"></i></button>
          <div class="time-parts">
            <input id="pickup-hour" aria-label="Hours (24-hour clock)" type="number" min="0" max="23" inputmode="numeric" required>
            <span aria-hidden="true">:</span>
            <input id="pickup-minute" aria-label="Minutes" type="number" min="0" max="59" inputmode="numeric" required>
          </div>
          <button type="button" class="round" id="time-plus" aria-label="15 minutes later"><i data-icon="plus"></i></button>
        </div>
        <button type="submit" id="time-done" class="btn dark counter-done">Confirm time</button>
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
  const timePanel = $('#time-panel');
  const party = setupPartyPicker(form,dialog,() => {
    mode.confirmLuggage = false;
    refresh();
    close();
  });
  const panels = {from:fields,to:fields,date:$('#calendar'),time:timePanel,guests:party.panel};
  function showGuests() {
    party.load();
    show('guests');
    title.focus({preventScroll:true});
  }
  buttons.guests.addEventListener('click',showGuests);
  // A regular time or a discounted slot both require an explicit baggage choice.
  time?.addEventListener('change',() => {
    if (!mode.requireTime || luggage.disabled || !validPickupTime(time.value)) return;
    mode.confirmLuggage = true;
    showGuests();
  });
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
    const sets = Number(luggage.value);
    const people = n + (n === 1 ? ' person' : ' people');
    if (form.id === 'request') display.textContent = n;
    else {
      display.textContent = people + ', ' + sets + (sets === 1 ? ' set of bags' : ' sets of bags');
      if (display.scrollWidth > display.clientWidth) display.textContent = people + ', ' + sets + (sets === 1 ? ' bag set' : ' bag sets');
      if (display.scrollWidth > display.clientWidth) display.textContent = people + ', ' + sets + (sets === 1 ? ' set' : ' sets');
    }
    const party = partySummary(n,Number(form.elements.children.value));
    buttons.guests.setAttribute('aria-label','Travellers, ' + party + (luggage.disabled ? '' : ', ' + luggageSummary(sets)));
    if (mode.fixed) return;
    for (const input of locations) {
      const button = buttons[input.name];
      const short = button.clientWidth < 175;
      const hint = form.id === 'compare-transfers' && short ? 'City or address' :
        button.dataset.placeholder || (short ? 'City or address' : placeholder);
      const value = button.querySelector('.field-value');
      value.toggleAttribute('data-airport',findTransferLocation(input.value)?.type === 'airport');
      value.textContent = input.value || hint;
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

  function show(step,auxiliary) {
    const changing = dialog.open;
    const previous = dialog.getBoundingClientRect().height;
    if (trigger) {
      trigger.setAttribute('aria-expanded','false');
      panels[dialog.dataset.step].hidden = true;
    }
    trigger = auxiliary?.button || buttons[step] || buttons.date;
    trigger.setAttribute('aria-expanded','true');
    dialog.dataset.step = step;
    title.textContent = auxiliary ? auxiliary.button.dataset.heading : step === 'time' ? 'Pick-up time' :
      step === 'guests' ? (luggage.disabled ? 'Travellers' : 'Travellers & bags') : trigger.querySelector('.field-label').textContent;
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

  // Keep the draft on the chosen travel day. Typing allows any minute.
  let showTime, timeTarget;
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
    const day = $('#time-day');
    day.addEventListener('click',() => openCalendar());
    showTime = (missing = false,target = null) => {
      timeTarget = target;
      if (!target && mode.requireTime && !date.value) return openCalendar();
      day.hidden = !!target || !date.value;
      day.textContent = date.value ? formatDate(date.value) : '';
      $('#time-error').hidden = !missing;
      $('#clear-time').hidden = target ? target.dataset.optional !== 'true' : !!mode.requireTime;
      const slots = $('#time-slots');
      slots.replaceChildren();
      for (const {start,percent} of target ? [] : mode.pickupOptions?.() || []) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = start + ' · ' + percent + '% off';
        button.addEventListener('click',() => saveTime(start));
        slots.append(button);
      }
      const [h,m] = ((target || time).value || '09:30').split(':').map(Number);
      setDraft(h * 60 + m);
      show('time',target);
      title.focus({preventScroll:true});
    };
    buttons.time?.addEventListener('click',() => showTime());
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
      if (!timeTarget && mode.requireTime && !validPickupTime(value)) return;
      const field = timeTarget || time;
      field.value = value;
      if (timeTarget) field.button.querySelector('span').textContent = value || 'Automatic';
      field.dispatchEvent(new Event('change',{bubbles:true}));
      if (timeTarget || !mode.confirmLuggage) close();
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
    else if (!mode.optionalDate && (!date.value || date.value < todayISO())) openCalendar();
    else if (mode.requireTime && !time.value) showTime();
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
  return {refresh,validate,showGuests,showDate:target => show('date',target),showTime,close};
}
