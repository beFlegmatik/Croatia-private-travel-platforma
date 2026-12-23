// Shared by the homepage search and the compact journey details on booking.
const compactTravel = matchMedia('(max-width: 999px)');
const fleet = [
  {name:'Standard car', model:'Škoda Octavia, VW Passat or similar', seats:3, bags:2},
  {name:'Mercedes E-Class', model:'Premium saloon', seats:3, bags:2},
  {name:'Standard van', model:'Opel Vivaro, Renault Trafic or similar', seats:7, bags:7},
  {name:'Mercedes V-Class', model:'Premium van', seats:7, bags:7}
];
const maxPassengers = Math.max(...fleet.map(car => car.seats));
const maxLuggage = Math.max(...fleet.map(car => car.bags));

function validPickupTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

// Search bars show date and time together. Offer only slots for a vehicle that fits.
function searchMode(form) {
  return {
    requireTime:true,
    pickupOptions() {
      const {from,to,date,guests,luggage} = form.elements;
      const service = makeService({from:from.value,to:to.value,date:date.value,guests:+guests.value,luggage:+luggage.value});
      return serviceQuote(service,0).pickups;
    }
  };
}

function setupTravelFields(bar, mode = {}) {
  const get = id => document.getElementById(id);
  const form = bar.querySelector('[name="from"]').form;
  const {from, to, date, time} = form.elements;
  const combined = time && !get('time-field');
  const dateButton = get('date-button');
  const picker = setupTransferPicker(form, openCalendar, mode);
  window.addEventListener('resize',picker.refresh);
  picker.refresh();

  bar.querySelector('.swap').addEventListener('click', () => {
    [from.value,to.value] = [to.value,from.value];
    picker.refresh();
    from.dispatchEvent(new Event('change', {bubbles:true}));
  });

  // Use local noon for calendar arithmetic across changes in daylight saving time.
  const calendar = get('calendar');
  const days = get('days');
  const previousMonth = get('previous-month');
  const nextMonth = get('next-month');
  const dateError = get('date-error');
  let cursor, calendarTarget;
  function earliestDate() {
    if (calendarTarget) return calendarTarget.min;
    const today = todayISO();
    return mode.minDate > today ? mode.minDate : today;
  }
  function showMonth(day) {
    const today = todayISO();
    const min = earliestDate();
    cursor = localISO(day) < min ? new Date(min + 'T12:00:00') : day;
    const year = cursor.getFullYear(), month = cursor.getMonth();
    const start = new Date(year,month,1,12);
    const offset = (start.getDay() + 6) % 7;
    const length = new Date(year,month + 1,0).getDate();
    const locale = document.documentElement.lang === 'en' ? 'en-GB' : document.documentElement.lang;
    get('month').textContent = cursor.toLocaleDateString(locale,{month:'long',year:'numeric'});
    previousMonth.disabled = localISO(start) <= min;
    days.replaceChildren();
    // Six fixed rows keep both month controls stationary between months.
    for (let week=0; week<6; week++) {
      const row = days.insertRow();
      for (let i=0; i<7; i++) {
        const cell = row.insertCell();
        const n = week * 7 + i - offset + 1;
        const value = new Date(year,month,n,12);
        if (n < 1 || n > length) {
          cell.className = 'outside';
          cell.setAttribute('aria-hidden','true');
          cell.textContent = value.getDate();
          continue;
        }
        const iso = localISO(value);
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.date = iso;
        button.textContent = n;
        button.disabled = iso < min;
        button.tabIndex = n === cursor.getDate() ? 0 : -1;
        button.setAttribute('aria-label',value.toLocaleDateString(locale,{dateStyle:'full'}));
        button.setAttribute('aria-pressed',(calendarTarget || date).value === iso);
        if (iso === today) button.setAttribute('aria-current','date');
        cell.append(button);
      }
    }
  }
  // Scroll only the open panel, leaving room for the keyboard focus ring.
  function revealItem(panel,item) {
    const bounds = panel.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    if (box.top < bounds.top + 4) panel.scrollTop += box.top - bounds.top - 4;
    else if (box.bottom > bounds.bottom - 4) panel.scrollTop += box.bottom - bounds.bottom + 4;
  }
  function focusDay() {
    const day = days.querySelector('[tabindex="0"]');
    day.focus({preventScroll:true});
    revealItem(calendar,day);
  }
  function changeMonth(delta) {
    const year = cursor.getFullYear(), month = cursor.getMonth() + delta;
    const last = new Date(year,month + 1,0).getDate();
    showMonth(new Date(year,month,Math.min(cursor.getDate(),last),12));
  }
  function openCalendar(missing = false,target = null) {
    calendarTarget = target;
    get('clear-date').hidden = !!target || !(mode.flexible || mode.optionalDate) || !date.value;
    dateError.hidden = !missing;
    dateError.textContent = mode.minDate ? 'Choose a date on or after ' + formatDate(earliestDate()) + '.' : 'Please select your travel date.';
    if (missing) dateButton.setAttribute('aria-invalid','true');
    showMonth(new Date(((target || date).value || earliestDate()) + 'T12:00:00'));
    picker.showDate(target);
    focusDay();
  }
  dateButton.addEventListener('click', () => openCalendar());
  previousMonth.addEventListener('click', () => {
    changeMonth(-1);
    if (previousMonth.disabled) nextMonth.focus({preventScroll:true});
  });
  nextMonth.addEventListener('click', () => changeMonth(1));
  days.addEventListener('keydown', event => {
    const weekday = (cursor.getDay() + 6) % 7;
    const moves = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7, Home:-weekday, End:6-weekday };
    if (Object.hasOwn(moves,event.key)) {
      cursor.setDate(cursor.getDate() + moves[event.key]);
      showMonth(cursor);
    } else if (event.key === 'PageUp' || event.key === 'PageDown') {
      changeMonth((event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1));
    } else return;
    event.preventDefault();
    focusDay();
  });
  function displayDate() {
    const dateText = date.value ? formatDate(date.value) : mode.flexible ? 'Flexible' : 'Select date';
    const display = get('date-display');
    const full = !combined ? dateText : !date.value ? 'Select date & time' :
      dateText + ' · ' + (time.value || 'Select time');
    // Keep the time visible on narrow search bars. The calendar retains the year.
    if (combined && dateButton.clientWidth < 222) {
      const language = document.documentElement.lang;
      const day = date.value && new Date(date.value + 'T12:00:00').toLocaleDateString(
        language === 'en' ? 'en-GB' : language, {day:'numeric',month:'short'});
      display.textContent = time.value && day ? day + ' · ' + time.value : day ? 'Select time' : 'Select date';
      dateButton.setAttribute('aria-label','Date & time · ' + full);
    } else {
      display.textContent = full;
      dateButton.removeAttribute('aria-label');
    }
    get('clear-date').hidden = !(mode.flexible || mode.optionalDate) || !date.value;
  }
  function selectDate(value) {
    if (calendarTarget) {
      const field = calendarTarget;
      calendarTarget = null;
      field.value = value;
      field.button.querySelector('span').textContent = formatDate(value);
      field.dispatchEvent(new Event('change',{bubbles:true}));
      picker.close();
      return;
    }
    if (mode.requireTime && value !== date.value && time.value) {
      time.value = '';
      time.dispatchEvent(new Event('change',{bubbles:true}));
    }
    date.value = value;
    displayDate();
    dateButton.removeAttribute('aria-invalid');
    date.dispatchEvent(new Event('change', {bubbles:true}));
    if (mode.requireTime && value) picker.showTime();
    else picker.close();
  }
  get('clear-date').addEventListener('click', () => selectDate(''));
  days.addEventListener('click', event => {
    const button = event.target.closest('button[data-date]');
    if (button && !button.disabled) selectDate(button.dataset.date);
  });

  function auxiliaryPicker(button,field) {
    field.button = button;
    if (button.dataset.pick === 'date') openCalendar(false,field);
    else picker.showTime(false,field);
  }
  if (combined) window.addEventListener('resize',displayDate);
  window.addEventListener('site-language',() => { displayDate(); picker.refresh(); });
  time?.addEventListener('change',displayDate);
  displayDate();
  window.addEventListener('pageshow', () => {
    picker.refresh();
    if (date.value < todayISO()) {
      date.value = '';
      if (combined) time.value = '';
    }
    displayDate();
  });
  function validate() {
    if (!picker.validate()) return false;
    if ((!mode.flexible && !mode.optionalDate && !date.value) || (date.value && date.value < earliestDate())) {
      openCalendar(true);
      return false;
    }
    if (mode.requireTime && !validPickupTime(time.value)) {
      picker.showTime(true);
      return false;
    }
    if (mode.confirmLuggage) {
      picker.showGuests();
      return false;
    }
    return true;
  }
  return {validate,auxiliaryPicker,refresh() { picker.refresh(); displayDate(); }};
}

const transferForm = document.getElementById('transfer');
if (transferForm) {
  window.addEventListener('pageshow', event => {
    // Wait for the browser to finish following the form's fragment first.
    if (!event.persisted && location.hash === '#transfer') {
      requestAnimationFrame(() => document.getElementById('from-button').focus({preventScroll:true}));
    }
  });

  const fields = setupTravelFields(transferForm,searchMode(transferForm));
  transferForm.addEventListener('submit', event => {
    if (!fields.validate()) event.preventDefault();
  });
}
