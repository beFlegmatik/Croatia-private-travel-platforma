// One editor is reused for each service. Both booking paths validate the same draft.
const form = $('#request');
const fields = form.elements;
const routeBar = $('.booking-route');
const mode = {};
const travelFields = setupTravelFields(routeBar,mode);
const updateMap = createRouteMap();
const steps = $('#checkout-steps');
const back = $('.nav-end .plan');
back.href = 'index.html#journeys';
back.classList.add('dark');
back.querySelector('.btn-track > span').textContent = 'All journeys';
setIcons(back);
function placeSteps() {
  if (compactTravel.matches) form.before(steps);
  else $('.header-inner .brand').after(steps);
}
placeSteps();
compactTravel.addEventListener('change',placeSteps);

const cart = [];
let directCheckout = false;
let stage, draft, index, returnStage, suggestions, options;
const query = new URLSearchParams(location.search);
const demo = query.get('demo') === '1';

function initialSelection() {
  const trip = journeys.find(item => item.id === query.get('trip'));
  const tailored = !trip && query.get('type') === 'tailored';
  const transfer = !tailored && (!trip || trip.kind === 'transfers');
  const readPlace = key => (query.get(key) || '').slice(0,120).trim();
  const number = Number(query.get('guests'));
  const guests = Number.isInteger(number) && number > 0 && number <= 999 ? number : 2;
  const sets = Number(query.get('luggage') || guests);
  const day = query.get('date');
  const validDay = /^\d{4}-\d\d-\d\d$/.test(day) && day >= todayISO() &&
    Number.isFinite(Date.parse(day)) && localISO(new Date(day + 'T12:00:00')) === day;
  const time = query.get('time');
  const service = makeService({
    trip,tailored,from:readPlace('from'),to:readPlace('to'),date:validDay ? day : '',
    time:/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : undefined,
    guests:transfer ? Math.min(guests,maxPassengers) : guests,
    luggage:Math.min(Number.isInteger(sets) && sets >= 0 ? sets : guests,maxLuggage)
  });
  const choices = serviceOptions(service);
  const requestedRoute = transfer && !trip ? query.get('route') : '';
  const selected = choices.find(o => o.id === requestedRoute) || choices.find(o => o.id === service.route) || choices[0];
  if (selected) service.route = selected.id;
  for (const extra of selected?.stop?.extras || selected?.extras || []) {
    if (query.getAll('extra').includes(extra.id)) service.quantities[extra.id] = extra.unit === 'person' ? service.guests : 1;
  }
  return service;
}

function heading(label,title,intro = '') {
  $('#stage-label').textContent = label;
  $('#request-title').textContent = title;
  $('#request-intro').textContent = intro;
  document.title = title + ' | Croatia Private Travel';
}

function stageView(name,backText) {
  stage = name;
  form.dataset.stage = stage;
  for (const id of ['editor','suggestions','details','payment','complete']) $('#'+id).hidden = stage !== id;
  $('#details').disabled = stage !== 'details';
  $('#payment').disabled = stage !== 'payment';
  $('#go-back').hidden = !backText;
  $('#go-back span').textContent = backText || '';
  $('#booking-error').textContent = $('#message').textContent = '';
  $('#preview-button').hidden = !demo || stage === 'complete';
  const position = {editor:index ? 1 : 0,suggestions:1,details:2,payment:3,complete:4}[name];
  Array.from(steps.children).forEach((step,i) => {
    step.hidden = directCheckout && i === 1;
    step.classList.toggle('done',i < position);
    if (i === position) step.setAttribute('aria-current','step');
    else step.removeAttribute('aria-current');
  });
  if (name === 'details') {
    const requireNotes = cart.some(s => s.kind === 'tailored');
    $('#notes').required = requireNotes;
    $('#notes-title').textContent = requireNotes ? 'What would you like to do?' : 'Additional details (optional)';
    $('#notes').placeholder = requireNotes ? 'Places, length of stay and anything you’d love to include' : 'Special requests or anything else we should know';
    heading('Guest details','Who’s travelling?', 'We’ll use these details to confirm your itinerary and meeting points.');
  } else if (name === 'payment') {
    heading('Review & payment','How would you like to pay?',demo ?
      'Preview only. You can try the last step without sending a request or paying.' :
      'Payment is due after we confirm the price and availability. Your request will open as a draft for you to send.');
    $('#review-contact').textContent = [fields.guestName,fields.email,fields.phone,fields.addresses,fields.notes].map(input => input.value.trim()).filter(Boolean).join('\n');
  } else if (name === 'complete') {
    heading('Preview complete','Your itinerary is ready','This was a test booking. No request was sent and no payment was taken.');
  }
}
function showTop() {
  $('#request-title').focus({preventScroll:true});
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(0,{immediate:true});
  } else window.scrollTo(0,0);
}
function serviceList() {
  const list = cart.slice();
  if (stage === 'editor') list[index] = draft;
  return list;
}
function startEditor(service,position = cart.length,fromStage = '') {
  index = position;
  returnStage = fromStage;
  draft = {...service,quantities:{...service.quantities}};
  mode.fixed = !!draft.trip;
  mode.flexible = draft.kind === 'tailored';
  mode.minDate = index ? nextServiceDate(cart[index - 1],true) : '';
  for (const [id,label] of [['from','Starting point'],['to','Destination']]) {
    const button = $('#' + id + '-button');
    const fallback = id === 'from' ? 'Pick-up' : 'Drop-off';
    button.dataset.placeholder = mode.flexible ? label : fallback;
    button.querySelector('.field-label').textContent = mode.flexible ? label : fallback + ' location';
  }
  stageView('editor',index < cart.length ? 'Cancel changes' : index ? 'Back to suggestions' : '');
  $('.journey-places').hidden = mode.fixed;
  $('#preset-route').hidden = !mode.fixed;
  $('#route-name').textContent = draft.from === draft.to ? 'From ' + draft.from : draft.from + ' → ' + draft.to;
  $('#time-field').hidden = !['transfers','days'].includes(draft.kind);
  fields.luggage.disabled = draft.kind !== 'transfers';
  $('#bag-display').hidden = fields.luggage.disabled;
  $('#stay').hidden = !draft.stay;
  if (draft.stay) {
    fields.stay.value = draft.stay;
    $('#stay-info').textContent = mode.flexible ? 'We can suggest hotels or plan around your own bookings.' :
      'This tour includes four or five-star hotels. If you book your own, we’ll adjust the quote.';
  }
  for (const key of ['from','to','date','time','guests','luggage']) fields[key].value = draft[key];
  for (const button of $$('.route-control')) button.removeAttribute('aria-invalid');
  const inclusions = inclusionsFor(draft);
  $('#included-title').textContent = mode.flexible ? 'What we can arrange' : 'What’s included';
  $('.service-details .inclusions').innerHTML = inclusions.list;
  $('#separate').textContent = inclusions.separate;
  refreshEditor();
}

function drawVehicles(quote) {
  const boat = draft.kind === 'boats';
  $('#vehicles').hidden = boat || quote.large;
  $('#large-group').hidden = !quote.large;
  if (quote.large) {
    $('#large-group').textContent = boat ? 'For this group we’ll arrange a larger boat or several boats.' :
      'We’ll quote a larger vehicle or a combination of cars and vans for your group.';
  }
  if (boat || quote.large) return;
  $('.vehicle-grid').innerHTML = fleet.map((car,i) => {
    const fits = fitsVehicle(draft,car);
    const value = fits ? serviceQuote(draft,index,quote.option,i).net : null;
    return `<label class="vehicle">
      <input type="radio" name="car" value="${i}" ${quote.vehicle === i ? 'checked' : ''} ${fits ? '' : 'disabled'}>
      <span class="vehicle-image" aria-hidden="true"></span>
      <span class="vehicle-body">
        <b>${car.name}</b>
        <span class="capacity">
          <span>${icon('users')}${car.seats}<span class="sr-only"> passengers</span></span>
          <span>${icon('case')}${car.bags}<span class="sr-only"> suitcases</span></span>
          ${value == null ? '' : `<strong>${money(value)}</strong>`}
        </span>
      </span>
    </label>`;
  }).join('');
  const car = fleet[quote.vehicle];
  const required = !fitsVehicle(draft,fleet[0]);
  $('#vehicle-note').textContent = (required ? 'A van is needed for your group or luggage. ' : '') +
    car.model + '. Up to ' + car.bags + ' suitcases and ' + car.bags + ' carry-ons.';
}
function refreshEditor() {
  const transfer = draft.kind === 'transfers';
  options = serviceOptions(draft);
  const option = options.find(o => o.id === draft.route) || options[0];
  const label = index ? 'Service ' + (index + 1) + ' · ' : '';
  const category = draft.suggestion === 'return' ? 'Return transfer' : categories[draft.kind] || 'Tailor-made travel';
  heading(label + category,option?.stop ? optionTitle(draft,option) : routeTitle(draft),
    mode.flexible ? 'Tell us where you’d like to go. We’ll shape the route around your dates and interests.' : '');
  travelFields.refresh();
  $('#bag-count').textContent = draft.luggage;
  $('#time-display').textContent = draft.time || 'Pick-up time';
  $('#time-field').setAttribute('aria-label','Pick-up time, ' + (draft.time || 'flexible'));
  $('#booking-error').textContent = '';
  draft.route = option?.id;
  const quote = serviceQuote(draft,index,option);
  draft.quantities = Object.fromEntries(quote.extras.map(e => [e.id,e.quantity]));
  const showOffers = !mode.flexible && (!transfer || draft.from && draft.to);
  $('#offers').innerHTML = showOffers ? options.map(o => offerView(draft,o,index,index < cart.length)).join('') :
    transfer ? '<p class="empty-search">Choose your pick-up and drop-off locations to see available routes and fares.</p>' : '';
  if (!options.length) $('#offers').innerHTML = '<p class="empty-search">No routes are available. Choose another destination.</p>';
  $('#tour-extras').innerHTML = draft.trip && draft.stay ? extrasView(draft,option) : '';
  const itinerary = $('#itinerary');
  itinerary.hidden = !draft.trip && !option?.itinerary;
  if (!itinerary.hidden) {
    const link = new URL(draft.trip ? journeyHref(draft.trip) : 'https://croatia-tour-packages.com/' + option.itinerary,location.href);
    for (const extra of quote.extras) link.searchParams.append('extra',extra.id);
    itinerary.href = link.href;
    itinerary.target = draft.trip?.page ? '_self' : '_blank';
  }
  drawVehicles(quote);
  drawSummary();
}

function drawSummary() {
  const services = serviceList();
  const quotes = services.map((s,i) => serviceQuote(s,i));
  const edit = stage === 'editor';
  const active = edit ? index : services.length - 1;
  const current = services[active];
  const total = transferTotal(quotes);
  const saved = quotes.reduce((sum,q) => sum + q.saving,0);
  const showMap = services.length === 1 || edit;
  $('.map-preview').hidden = !showMap;
  if (showMap) updateMap(current.from,current.to,quotes[active].points,null,current.trip);
  const items = services.map((s,i) => itemView(s,quotes[i],i,edit && i === index,
    !edit && stage !== 'complete',cart.length > 1));
  const lines = $('#lines');
  if (services.length > 1 && (edit || stage === 'suggestions')) {
    const other = quotes.filter((_,i) => i !== active);
    const open = lines.querySelector('details')?.open && edit;
    const label = other.length === 1 ? '1 other service' : other.length + ' other services';
    lines.innerHTML = `<details class="other-services" ${open ? 'open' : ''}>
      <summary>${label}<b>${money(transferTotal(other))}</b></summary>
      <div>${items.filter((_,i) => i !== active).join('')}</div>
    </details>${items[active]}`;
  } else lines.innerHTML = items.join('');
  $('#estimate').textContent = money(total);
  $('#savings').textContent = saved ? 'You save ' + money(Math.round(saved*100)/100) : '';
  const first = edit && cart.length === 0;
  const hasChoice = first && suggestedServices([draft]).length > 0;
  for (const book of $$('[data-action="book"]')) book.hidden = !hasChoice;
  const next = {
    editor:index < cart.length ? 'Save changes' : first && !hasChoice ? 'Book now' : 'Next step',
    suggestions:'No thanks, I’ll skip',details:'Continue to payment',
    payment:demo ? 'Finish preview' : 'Request by email'
  }[stage];
  $('#actions').hidden = stage === 'complete';
  $('#next-step .btn-track').innerHTML = `<span>${next || ''}</span>`;
  setIcons($('#next-step'));
  $('#whatsapp').hidden = stage !== 'payment' || demo;
  const discount = bookingConfig.additionalServicePercent;
  const choiceHelp = 'Book now goes straight to guest details. Next step shows additional services' +
    (discount ? ' with ' + discount + '% off.' : '.');
  $('#summary-help').textContent = {
    editor:hasChoice ? choiceHelp : quotes[index]?.percent && index ? 'We apply the highest discount to each base fare. Extras are priced separately.' : 'Our team will confirm your price and availability.',
    suggestions:'You can continue with the services already in your itinerary.',
    details:'You won’t be charged at this step.',
    payment:demo ? 'Demo only. Your details stay in this tab.' : 'Review and send the draft in your preferred app.'
  }[stage] || '';
  $('#mobile-next strong').textContent = money(total);
  $('#mobile-next [type="submit"]').textContent = next || '';
  updateMobileButton();
}

function updateMobileButton() {
  const cardsVisible = stage === 'editor' && draft.kind === 'transfers' &&
    $('#offers').getBoundingClientRect().bottom > $('#header').getBoundingClientRect().bottom;
  $('#mobile-next').hidden = stage !== 'editor' || cardsVisible || $('#next-step').getBoundingClientRect().top < window.innerHeight;
}
window.addEventListener('scroll',updateMobileButton,{passive:true});
window.addEventListener('resize',updateMobileButton);
new ResizeObserver(() => {
  const summary = $('.request-summary');
  summary.style.setProperty('--summary-height',summary.offsetHeight + 'px');
  updateMobileButton();
}).observe($('.request-summary'));

function showItinerary(name = 'suggestions') {
  suggestions = directCheckout ? [] : suggestedServices(cart);
  if (name === 'suggestions' && !suggestions.length) name = 'details';
  if (name === 'suggestions') {
    stageView(name,'Edit last service');
    const rate = bookingConfig.additionalServicePercent;
    heading('Plan your stay','Need additional suggestions?');
    $('#discount-note').textContent = rate ? rate + '% off every additional service' : 'Add another service to your itinerary';
    $('#suggestion-list').innerHTML = suggestions.map((service,i) => suggestionView(service,i,cart.length)).join('');
  } else {
    const previous = directCheckout ? 'Back to journey' : suggestions.length ? 'Back to suggestions' : 'Edit last service';
    stageView(name,{details:previous,payment:'Back to guest details'}[name]);
  }
  drawSummary();
  showTop();
}

function saveService(bookNow = false) {
  if (!travelFields.validate() || !options.length) return;
  const custom = fields.customStop;
  if (custom && !custom.value.trim()) {
    custom.setCustomValidity('Enter a place to stop.');
    custom.reportValidity();
    return;
  }
  const problem = itineraryError(serviceList());
  if (problem) {
    $('#booking-error').textContent = problem;
    $('#booking-error').focus();
    return;
  }
  const formerlyDeparture = cart[index] && isDeparture(cart[index]);
  if (!cart.length) directCheckout = bookNow || !suggestedServices([draft]).length;
  cart[index] = draft;
  if (bookNow || directCheckout) return showItinerary(returnStage || 'details');
  const leaveEditor = formerlyDeparture && !isDeparture(draft) ? 'suggestions' : returnStage || 'suggestions';
  showItinerary(leaveEditor);
}
function removeService(i) {
  cart.splice(i,1);
  showItinerary(stage);
}
function submitRequest(whatsapp) {
  if (demo) {
    showItinerary('complete');
    return;
  }
  openEnquiry(whatsapp,'Travel request',requestMessage(cart,fields));
  $('#message').textContent = 'If ' + (whatsapp ? 'WhatsApp' : 'your email app') + ' doesn’t open, contact us at ' + contactEmail + '.';
}
form.addEventListener('submit',event => {
  event.preventDefault();
  if (stage === 'editor') saveService();
  else if (stage === 'suggestions') showItinerary('details');
  else if (stage === 'details') {
    for (const field of [fields.guestName,fields.email,fields.phone,fields.notes]) {
      field.setCustomValidity(field.required && !field.value.trim() ? 'Please fill in this field.' : '');
      if (!field.reportValidity()) return;
    }
    showItinerary('payment');
  } else if (stage === 'payment') submitRequest(false);
});
$('#whatsapp').addEventListener('click',() => submitRequest(true));
$('#go-back').addEventListener('click',() => {
  if (stage === 'editor') showItinerary(returnStage || 'suggestions');
  else if (stage === 'payment') showItinerary('details');
  else if (stage === 'details' && directCheckout) {
    directCheckout = false;
    startEditor(cart.pop());
    showTop();
  }
  else if (stage === 'details' && suggestions.length) showItinerary();
  else {
    startEditor(cart.at(-1),cart.length-1,stage);
    showTop();
  }
});

// A card action can choose an unselected route. Only carry extras for the same route.
function applyRoute(id) {
  if (draft.route === id) return;
  draft.route = id;
  draft.quantities = {};
  refreshEditor();
}
function selectRoute(id,fromModal = false) {
  if (draft.route === id) return;
  const target = $('input[name="route"][value="' + id + '"]');
  const top = target.getBoundingClientRect().top;
  applyRoute(id);
  const radio = $('input[name="route"]:checked');
  const focus = fields.customStop || radio;
  focus.focus({preventScroll:true});
  // Collapsing the preceding route’s extras must not move this choice out of sight.
  const shift = radio.getBoundingClientRect().top - top;
  if (shift && !fromModal) {
    if (lenis) lenis.scrollTo(scrollY + shift,{immediate:true});
    else window.scrollBy(0,shift);
  }
  if (fromModal || draft.route === 'custom') visit(radio.closest('.offer'),12);
}
form.addEventListener('change',event => {
  if (stage !== 'editor') return;
  const {name,value} = event.target;
  if (name === 'route') return selectRoute(value);
  if (name === 'stay') {
    draft.stay = value;
    drawSummary();
    return;
  }
  if (name === 'car') draft.preferred = Number(value);
  else if (name === 'from' || name === 'to') {
    draft.from = fields.from.value;
    draft.to = fields.to.value;
    draft.route = 'direct';
    draft.quantities = {};
    draft.custom = '';
    draft.visited = null;
    draft.suggestion = null;
  } else if (name === 'guests' || name === 'luggage') {
    draft.guests = Number(fields.guests.value);
    draft.luggage = Number(fields.luggage.value);
  } else if (name === 'date' || name === 'time') draft[name] = value;
  else return;
  refreshEditor();
  if (name === 'car') $('input[name="car"]:checked')?.focus({preventScroll:true});
});
form.addEventListener('input',event => {
  event.target.setCustomValidity('');
  if (event.target.name === 'customStop') {
    draft.custom = event.target.value.trim();
    drawSummary();
  }
});
function updateExtra({extra,change}) {
  const count = (draft.quantities[extra] || 0) + Number(change);
  if (extra === 'cave' || extra === 'castle') delete draft.quantities[extra === 'cave' ? 'castle' : 'cave'];
  draft.quantities[extra] = count;
  refreshEditor();
  const controls = $$('[data-extra="' + extra + '"]:enabled');
  (controls.find(button => button.dataset.change === change) || controls[0])?.focus({preventScroll:true});
}
const modal = $('#description');
function openDescription(id) {
  const option = options.find(o => o.id === id);
  $('#description-body').innerHTML = descriptionView(draft,option,serviceQuote(draft,index,option));
  modal.showModal();
  modal.scrollTop = 0;
}
$('#close-description').addEventListener('click',() => modal.close());
modal.addEventListener('click',event => {
  const button = event.target.closest('[data-select]');
  if (button) {
    modal.close();
    selectRoute(button.dataset.select,true);
  } else if (event.target === modal) modal.close();
});
form.addEventListener('click',event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.offerAction) {
    applyRoute(data.route);
    saveService(data.offerAction === 'book');
  } else if (data.showExtras) {
    applyRoute(data.showExtras);
    const extras = $('#offers .selected .add-ons');
    extras.querySelector('button:enabled')?.focus({preventScroll:true});
    visit(extras.closest('.offer'),12);
  } else if (data.action === 'book') saveService(true);
  else if (data.description) openDescription(data.description);
  else if (data.pickup) {
    applyRoute(data.route);
    fields.time.value = draft.time = data.pickup;
    refreshEditor();
    $('#time-field').focus({preventScroll:true});
  } else if (data.extra) updateExtra(data);
  else if (data.action === 'skip' || data.action === 'details') showItinerary('details');
  else if (data.suggestion != null) {
    const service = suggestions[data.suggestion];
    startEditor(data.returnRoute ? {...service,route:data.returnRoute,time:data.returnTime || ''} : service);
    showTop();
  } else if (data.edit != null) {
    startEditor(cart[data.edit],Number(data.edit),stage);
    showTop();
  } else if (data.remove != null) removeService(Number(data.remove));
});

if (demo) setupBookingPreview();
startEditor(initialSelection());
startScrolling();
