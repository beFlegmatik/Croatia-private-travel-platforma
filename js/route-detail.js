function showRoute() {
  const slug = document.body.dataset.route || travelParams.get('route');
  const catalogue = cityNames.flatMap(publishedRoutes);
  const route = catalogue.find(item => item.slug === slug || transferFolder(item) === slug);
  if (!route) {
    document.title = 'Choose a private transfer | Croatia Private Travel';
    $('#main').innerHTML = `<section class="missing-ride"><h1>We can’t find this transfer</h1>
      <a class="btn" href="${collectionHref('transfers')}">Browse private transfers</a></section>`;
    return;
  }
  if (!document.body.dataset.route) {
    // Keep saved query links, including the booking options and language.
    const url = new URL(transferHref(route),location.href);
    url.search = location.search;
    url.searchParams.delete('route');
    url.hash = location.hash;
    location.replace(url.href);
    return;
  }
  route.story = JSON.parse($('#route-content').textContent);
  const stop = transferStops[route.stop];
  $('#main').innerHTML = `
    <section class="drive-hero" aria-labelledby="route-name">
      <img class="cover" fetchpriority="high" src="${sitePath}images/${route.image}.webp" alt="">
      <div class="wrap drive-copy">
        <a class="drive-back" href="${destinationHref(route.city)}" data-travel>${icon('left')}Transfers from ${route.city}</a>
        <h1 id="route-name">${route.name}</h1>
        <p id="route-intro">${escapeText(route.copy)}</p>
        <div class="ride-facts">${routeFacts(route)}<button type="button" class="view-photos" data-photo="0" aria-haspopup="dialog">${icon('expand')}View photos</button></div>
      </div>
    </section>
    <div class="route-layout wrap">
      <aside class="ride-sidebar" aria-label="Plan your transfer">
        <form id="ride-booking" action="${sitePath}booking.html" method="get" autocomplete="off">
          <div class="ride-places">
            ${travelField('from','From','pin')}
            <button type="button" class="swap" aria-label="Swap pick-up and drop-off">${icon('swap')}</button>
            ${travelField('to','To','pin')}
          </div>
          <div class="ride-when">${travelField('date','Travel date','calendar')}${travelField('time','Pick-up time','clock')}</div>
          <div id="first-pickups" aria-live="polite"></div>
          ${travelField('guests','Travellers','users')}
          <input type="hidden" name="luggage">
          <input type="hidden" name="vehicle">
          <button type="button" class="car-select" aria-haspopup="dialog">${icon('car')}<span>Vehicle</span><strong></strong>${icon('chevron')}</button>
          <p id="ride-hint" hidden></p>
          <div class="ride-total" aria-live="polite">
            <small id="ride-vehicle"></small>
            <p id="ride-price"></p>
          </div>
          <button type="submit" class="btn dark"><span class="btn-track"><span>Select options</span></span></button>
          <p class="ride-assurance">No payment until we confirm your transfer.</p>
          ${stop?.extras.length ? `<a href="#ride-extras" class="extras-jump">Add experiences in ${stop.name} ${icon('down')}</a>` : ''}
        </form>
      </aside>
      <div class="ride-dock" hidden>
        <div class="wrap">
          <div class="dock-route"><span></span><small></small></div>
          <a class="inline-link" href="#ride-booking">Edit</a>
          <strong></strong>
          <button class="btn dark" type="submit" form="ride-booking" value="book">Book now ${icon('arrow')}</button>
        </div>
      </div>
      <article class="ride-story">
        <section class="ride-guide" aria-labelledby="guide-title">
          <div>
            <h2 id="guide-title"></h2>
            <ol class="route-stages"></ol>
            <div class="ride-links">
              <a class="inline-link" href="#route-overview">View map</a>
              <a class="inline-link" href="#ride-fleet">Compare vehicles</a>
            </div>
          </div>
          <div class="ride-gallery" role="group" aria-label="Journey photos">
            <button type="button" data-photo="1" aria-haspopup="dialog">
              <img class="cover" alt="">
              <span>${icon('expand')}<span>All photos</span> <small></small></span>
            </button>
          </div>
        </section>
        <div id="ride-extras"></div>
        <figure id="route-overview" class="route-chart" aria-label="Your route at a glance">
          <div class="map-preview"></div>
          <figcaption>
            <span>${icon('route')}<span>Total distance</span><strong id="route-distance"></strong></span>
            <span>${icon('clock')}<span>Estimated time</span><strong id="route-duration"></strong></span>
          </figcaption>
        </figure>
      </article>
    </div>
    <section class="ride-fleet" id="ride-fleet" aria-labelledby="fleet-title">
      <div class="wrap fleet-layout">
        <div>
          <h2 id="fleet-title">Choose your vehicle</h2>
          <p>One-way fares before extras. Each bag set includes a suitcase and a carry-on.</p>
          <div class="fleet-options" role="group" aria-labelledby="fleet-title">
            ${fleet.map((car,i) => `<button type="button" data-vehicle="${i}">
              <span class="fleet-check">${icon('check')}</span>
              <span class="fleet-name">${car.name}</span>
              <span class="fleet-size"><span>${car.seats} guests</span><span>${car.bags} bag sets</span></span>
              <span class="fleet-fare"></span>
            </button>`).join('')}
          </div>
        </div>
        <figure class="fleet-preview">
          <div aria-hidden="true"></div>
          <figcaption aria-live="polite"><strong></strong><span></span></figcaption>
        </figure>
      </div>
    </section>
    <div class="ride-after wrap">
      <section class="other-rides" hidden></section>
      <div class="ride-practical">
        <section>
          <h2>What’s included</h2>
          <ul class="included">
            <li>${icon('car')}Private vehicle</li>
            <li>${icon('users')}English-speaking driver</li>
            <li>${icon('route')}Fuel, tolls and parking</li>
            <li>${icon('case')}Luggage assistance</li>
            <li>${icon('water')}Bottled water</li>
            <li>${icon('wifi')}Onboard Wi-Fi</li>
          </ul>
        </section>
        <section class="route-questions answers" id="faq">
          <h2>Frequently asked questions</h2>
          <div class="ride-answers"></div>
          <a class="book-link" href="#support-title">Ask our team${icon('down')}</a>
        </section>
      </div>
    </div>
    <dialog class="ride-lightbox" data-lenis-prevent aria-label="Journey photos">
      <div class="photo-heading"><span>${route.name}</span>
        <button type="button" aria-label="Close">${icon('close')}</button>
      </div>
      <img class="photo-main" alt="" draggable="false">
      <div class="photo-switch">
        <button type="button" aria-label="Previous photo">${icon('left')}</button>
        <output></output>
        <button type="button" aria-label="Next photo">${icon('arrow')}</button>
      </div>
    </dialog>`;
  setIcons($('#main'));
  setupRideBooking(route,catalogue);
}

function setupGallery() {
  const dialog = $('.ride-lightbox');
  const photo = dialog.querySelector('img');
  const count = dialog.querySelector('output');
  const [close,previous,next] = dialog.querySelectorAll('button');
  let current = 0, touch, photos, name;
  function show(index) {
    current = (index + photos.length) % photos.length;
    photo.src = sitePath + 'images/' + photos[current] + '.webp';
    photo.alt = name + ' · ' + (current + 1);
    count.textContent = (current + 1) + ' / ' + photos.length;
  }
  for (const button of $$('[data-photo]')) button.addEventListener('click',() => {
    show(Number(button.dataset.photo));
    dialog.showModal();
  });
  close.onclick = () => dialog.close();
  previous.onclick = () => show(current-1);
  next.onclick = () => show(current+1);
  dialog.addEventListener('keydown',event => {
    if (event.key === 'ArrowLeft') show(current-1);
    if (event.key === 'ArrowRight') show(current+1);
  });
  photo.addEventListener('touchstart',event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  },{passive:true});
  photo.addEventListener('touchend',event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(50,Math.abs(dy))) show(current - Math.sign(dx));
    touch = null;
  });
  return route => {
    name = route.name;
    photos = routeGallery(route);
    $('.photo-heading span').textContent = name;
    $('.drive-hero .cover').src = sitePath + 'images/' + route.image + '.webp';
    $('.ride-gallery img').src = sitePath + 'images/' + photos[1] + '.webp';
    $('.ride-gallery small').textContent = '(' + photos.length + ')';
  };
}

function routeQuestions(route) {
  const stop = transferStops[route?.stop];
  const questions = route?.story ? [...route.story.questions] : route ? [
    [`How long is the transfer from ${route.from} to ${route.to}?`,
      `Allow about ${driveTime(route.minutes)}${stop ? ' including the stop at ' + stop.name : ''}. Traffic, road conditions and any extra stops can change your arrival time.`],
    ['Where will my driver meet me?',route.from.endsWith(' Airport') ?
      'Share your flight number and arrival time when you book. We’ll confirm your meeting point in the arrivals hall.' :
      transferDestinations[route.city].pickup],
    ['Is the price per person or per vehicle?',
      `The starting fare of ${transferPrice(route.fares[0])} covers the entire standard car. Your vehicle, luggage and any extras you choose determine the total. Meals, tastings and entry tickets are separate unless listed in your quote.`],
  ] : [];
  questions.push(
    ['How much luggage can I bring?',
      'One set includes one suitcase and one carry-on. A car takes up to two sets and a van up to seven. For larger items, tell us what you’re bringing under special requirements.'],
    ['Can I arrange a return transfer?',route?.to.endsWith(' Airport') ?
      'For a separate airport pick-up, start a new transfer from the airport or contact our team with your return flight.' :
      'Choose your date and select options to see return journeys. You can pick another day or choose a different sightseeing stop.'],
    ['When is my booking confirmed?',
      'After you send your request, our team checks the meeting points, fare and availability. We’ll confirm the details and payment arrangements with you.']
  );
  return questions.map(([question,answer]) =>
    `<details name="ride-faq"><summary>${escapeText(question)}</summary><div><p>${escapeText(answer)}</p></div></details>`).join('');
}

function drawRouteStages(service,quote,page) {
  const {time} = service;
  const {minutes,option} = quote;
  const arrival = time && minutes ? minuteOfDay(time) + minutes : null;
  const eta = arrival == null ? '' : [Math.floor(arrival / 60) % 24,arrival % 60]
    .map(n => String(n).padStart(2,'0')).join(':') + (arrival >= 1440 ? ' +1' : '');
  // The published schedule is an example. Once a pickup or extra changes
  // the timing, only the requested start and estimated arrival are fixed.
  const changedStops = quote.extras.some(extra => extra.points);
  const schedule = !changedStops && page?.story?.journey;
  const stages = schedule ? schedule.map(step => [step.title,step.text,step.time]) : transferStages(service,quote);
  const showTimes = !time && minutes === page?.minutes;
  $('.route-stages').replaceChildren(...stages.map(([name,note,sample],i) => {
    const last = i === stages.length - 1;
    const example = /^\d\d:\d\d$/.test(sample);
    const hour = showTimes && example ? sample : i === 0 ? time : last ? eta : '';
    const row = document.createElement('li');
    const title = document.createElement('strong');
    const text = document.createElement('span');
    const description = document.createElement('p');
    title.textContent = name || 'Choose a location';
    const label = i === 0 ? 'Pick-up' : last ? 'Drop-off' : 'On the way';
    text.textContent = sample && !example && showTimes ? sample : label;
    description.textContent = note || '';
    row.append(text,title,description);
    if (hour) {
      const clock = document.createElement('time');
      clock.dateTime = hour.slice(0,5);
      clock.textContent = (last ? '≈ ' : '') + hour;
      row.append(clock);
    }
    return row;
  }));
  $('#route-distance').textContent = option?.distance ? option.distance + ' km' : 'On request';
  $('#route-duration').textContent = minutes ? driveTime(minutes) : 'On request';
}

function setupRideBooking(route,catalogue) {
  const form = $('#ride-booking');
  const {from,to,date,time,guests,children,luggage,vehicle} = form.elements;
  from.value = route.from;
  to.value = route.to;
  date.value = travelDetails.get('date') || '';
  time.value = travelDetails.get('time') || '';
  guests.value = travelDetails.get('guests') || 2;
  children.value = travelDetails.get('children') || 0;
  luggage.value = travelDetails.get('luggage') || guests.value;
  const mode = {requireTime:true};
  const picker = setupTravelFields(form,mode);
  const updateMap = createRouteMap();
  const updateGallery = setupGallery();
  const [duration,distance] = $$('.drive-copy .ride-facts span');
  const service = makeService({from:route.from,to:route.to,guests:Number(guests.value),luggage:Number(luggage.value)});
  applyBookingChoices(service,{stop:transferStops[route.stop]},travelParams);
  const extras = $('#ride-extras');
  const bar = $('.ride-dock');
  const main = $('#main');
  const sidebar = $('.ride-sidebar');
  function showAction() {
    bar.hidden = form.getBoundingClientRect().bottom > header.getBoundingClientRect().bottom ||
      main.getBoundingClientRect().bottom < 125;
  }
  window.addEventListener('scroll',showAction,{passive:true});
  window.addEventListener('resize',showAction);
  new ResizeObserver(() => {
    sidebar.style.setProperty('--form-height',form.offsetHeight + 'px');
    showAction();
  }).observe(form);
  const hint = $('#ride-hint');
  const pickups = $('#first-pickups');
  const carButton = $('.car-select');
  const fleetButtons = $$('.fleet-options button');
  let cars = [], displayed, original;
  function chooseCar(value) {
    vehicle.value = value;
    vehicle.dispatchEvent(new Event('change',{bubbles:true}));
  }
  for (const button of fleetButtons) {
    button.addEventListener('click',() => chooseCar(button.dataset.vehicle));
  }
  carButton.addEventListener('click',() => {
    showChoices(carButton,'Choose your vehicle',cars,vehicle.value,chooseCar);
  });
  pickups.addEventListener('click',event => {
    const button = event.target.closest('button[data-pickup]');
    if (button) choosePickup(button,time);
  });
  function updateGuide(page) {
    const name = page?.name || routeTitle(service);
    if (displayed === name) return;
    displayed = name;
    $('#route-name').textContent = name;
    $('#route-intro').textContent = page?.copy || 'Our team will confirm your price and availability.';
    $('#guide-title').textContent = page?.from.endsWith(' Airport') ? 'Arriving in ' + page.to :
      isDeparture(service) ? 'Your airport transfer' : 'Your journey';
    for (const side of ['from','to']) {
      const graphic = findTransferLocation(service[side])?.type === 'airport' ? 'plane' : 'pin';
      $('#' + side + '-button svg').outerHTML = icon(graphic);
    }
    $('.view-photos').hidden = $('.ride-gallery').hidden = !page;
    if (page) {
      updateGallery(page);
      const back = $('.drive-back');
      back.href = destinationHref(page.city);
      back.innerHTML = icon('left') + 'Transfers from ' + page.city;
    }
    $('.ride-answers').innerHTML = routeQuestions(page);
    const others = $('.other-rides');
    const alternatives = page ? catalogue.filter(item =>
      item.from === page.from && item.to === page.to && item !== page) : [];
    others.hidden = !alternatives.length;
    if (alternatives.length) others.innerHTML = `
      <h2>Other ways to travel from ${page.from} to ${page.to}</h2>
      <div class="ride-grid">${alternatives.map(routeCard).join('')}</div>`;
  }
  function update() {
    const start = placeName(from.value), end = placeName(to.value);
    original = start === route.from && end === route.to;
    Object.assign(service,{from:from.value,to:to.value,date:date.value,time:time.value,
      guests:Number(guests.value),children:Number(children.value),luggage:Number(luggage.value),route:original && route.stop || 'direct'});
    if (!original) service.quantities = {};
    const choices = serviceOptions(service);
    const option = choices.find(o => o.id === service.route) || choices[0];
    const quote = serviceQuote(service,0,option);
    mode.pickupOptions = () => quote.pickups;
    const page = original ? route : catalogue.find(item => !item.stop && item.from === start && item.to === end);
    updateGuide(page);
    duration.hidden = !quote.minutes;
    distance.hidden = !option?.distance;
    if (quote.minutes) duration.innerHTML = icon('clock') + driveTime(quote.minutes);
    if (option?.distance) distance.innerHTML = icon('route') + option.distance + ' km';
    drawRouteStages(service,quote,page);
    updateMap(service.from,service.to,quote.points);
    service.quantities = Object.fromEntries(quote.extras.map(e => [e.id,e.quantity]));
    extras.innerHTML = original && option ? extrasView(service,option) : '';
    $('#time-display').textContent = service.time || 'Select time';
    bar.querySelector('strong').textContent = money(quote.total);
    bar.querySelector('.dock-route span').textContent = page?.name || routeTitle(service);
    bar.querySelector('.dock-route small').textContent = [fleet[quote.vehicle]?.name,date.value && formatDate(date.value),time.value].filter(Boolean).join(' · ');
    const jump = $('.extras-jump');
    if (jump) jump.hidden = !extras.childElementCount;
    const saving = quote.saving ? `<del>${money(quote.total + quote.saving)}</del> ` : '';
    $('#ride-price').innerHTML = quote.total == null ? 'On request' : `${saving}<strong>${money(quote.total)}</strong>`;
    $('#ride-vehicle').textContent = quote.saving ? quote.percent + '% off the vehicle fare' :
      quote.extras.length ? 'Including selected extras' : quote.pickups.length ? 'Regular fare per vehicle' : 'Per vehicle, one way';
    cars = fleet.map((item,i) => {
      const fits = fitsVehicle(service,item);
      const fare = fits ? serviceQuote(service,0,option,i).net : null;
      const button = fleetButtons[i];
      button.disabled = !fits;
      button.setAttribute('aria-pressed',String(i === quote.vehicle));
      button.querySelector('.fleet-fare').textContent = fits ? money(fare) : 'Too small';
      return {value:String(i),label:item.name + (fare ? ' · ' + money(fare) : ''),disabled:!fits};
    });
    vehicle.value = quote.vehicle;
    const car = fleet[quote.vehicle];
    carButton.querySelector('strong').textContent = car.name;
    $('.fleet-preview div').style.backgroundPosition = (quote.vehicle % 2 ? '100%' : '0') + ' ' + (quote.vehicle >= 2 ? '100%' : '0');
    $('.fleet-preview strong').textContent = car.name;
    $('.fleet-preview span').textContent = car.model;
    hint.textContent = !original ? 'You’ve changed the route. Choose a transfer for these new locations on the next step.' :
      !fitsVehicle(service,fleet[0]) ? 'A van fits your group and luggage.' : '';
    pickups.innerHTML = original ? firstPickupView(service,quote) : '';
    hint.hidden = !hint.textContent;
    if (date.value) travelDetails.set('date',date.value);
    if (time.value) travelDetails.set('time',time.value);
    else travelDetails.delete('time');
    travelDetails.set('guests',guests.value);
    travelDetails.set('children',children.value);
    travelDetails.set('luggage',luggage.value);
    syncTravelLinks();
  }
  form.addEventListener('change',event => {
    if (event.target === vehicle) service.preferred = Number(vehicle.value);
    update();
  });
  extras.addEventListener('click',event => {
    const button = event.target.closest('[data-extra]');
    if (!button) return;
    const {extra,change} = button.dataset;
    const quantity = (service.quantities[extra] || 0) + Number(change);
    changeTourExtra(transferStops[route.stop],service.quantities,extra,quantity);
    update();
    const available = Array.from(extras.querySelectorAll('button:enabled')).filter(el => el.dataset.extra === extra);
    (available.find(el => el.dataset.change === change) || available[0])?.focus({preventScroll:true});
  });
  form.addEventListener('submit',event => {
    event.preventDefault();
    if (!picker.validate()) return;
    const params = new URLSearchParams({from:from.value,to:to.value});
    params.set('lang',document.documentElement.lang);
    if (travelParams.get('demo') === '1') params.set('demo','1');
    addTransferChoices(params,service,vehicle.value);
    if (original) {
      params.set('route',service.route);
      params.set('step',event.submitter?.value === 'book' ? 'details' : 'suggestions');
    }
    location.assign(form.action + '?' + params);
  });
  update();
}
