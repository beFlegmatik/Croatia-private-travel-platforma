// Route names, photographs and fares always come from the published catalogue.
// The schedule and group size follow a visitor between different routes.
const travelParams = new URLSearchParams(location.search);
const travelDetails = new URLSearchParams();
const travelDay = travelParams.get('date');
if (/^\d{4}-\d\d-\d\d$/.test(travelDay) && travelDay >= todayISO() && Number.isFinite(Date.parse(travelDay)) &&
    localISO(new Date(travelDay + 'T12:00:00')) === travelDay) travelDetails.set('date',travelDay);
for (const [key,min,max] of [['guests',1,maxPassengers],['luggage',0,maxLuggage],['children',0,maxPassengers-1]]) {
  const value = Number(travelParams.get(key));
  if (travelParams.has(key) && Number.isInteger(value) && value >= min && value <= max) travelDetails.set(key,value);
}
if (Number(travelDetails.get('children')) >= Number(travelDetails.get('guests') || 2)) travelDetails.delete('children');

function syncTravelLinks() {
  for (const link of $$('main a[data-travel]')) {
    const url = new URL(link.href);
    if (bookingPreview) url.searchParams.set('demo','1');
    for (const key of ['date','time','guests','children','luggage']) {
      if (travelDetails.has(key)) url.searchParams.set(key,travelDetails.get(key));
      else url.searchParams.delete(key);
    }
    link.href = url.href;
  }
}

function travelField(key,label,graphic) {
  const id = key === 'guests' ? 'guest' : key;
  const hint = key === 'from' || key === 'to' ? 'data-placeholder="City, airport or address"' : '';
  return `<button type="button" class="field" id="${id}-${key === 'time' ? 'field' : 'button'}" aria-expanded="false" aria-haspopup="dialog"
    aria-controls="transfer-dialog" ${hint}>
    ${icon(graphic)}<span class="field-label">${label}</span>
    <span class="field-value" id="${id}-display"></span>
  </button><input type="hidden" name="${key}">${key === 'guests' ? '<input type="hidden" name="children">' : ''}`;
}
function setupRouteSearch() {
  const form = $('#compare-transfers');
  form.innerHTML = `
    ${travelField('from','Pick-up','pin')}
    <button class="swap" type="button" aria-label="Swap pick-up and drop-off">${icon('swap')}</button>
    ${travelField('to','Drop-off','pin')}
    ${travelField('date','Date &amp; time','calendar')}
    <input type="hidden" name="time">
    ${travelField('guests','Travellers','users')}
    <input type="hidden" name="luggage">
    <button class="btn dark" type="submit">Search</button>`;
  setIcons(form);
  const {from,date,time,guests,children,luggage} = form.elements;
  from.value = departureCity || '';
  date.value = travelDetails.get('date') || '';
  time.value = travelDetails.get('time') || '';
  guests.value = travelDetails.get('guests') || 2;
  children.value = travelDetails.get('children') || 0;
  luggage.value = travelDetails.get('luggage') || guests.value;
  form.hidden = false;
  const fields = setupTravelFields(form,searchMode(form));
  form.addEventListener('change',() => {
    if (date.value) travelDetails.set('date',date.value);
    else travelDetails.delete('date');
    if (time.value) travelDetails.set('time',time.value);
    else travelDetails.delete('time');
    travelDetails.set('guests',guests.value);
    travelDetails.set('children',children.value);
    travelDetails.set('luggage',luggage.value);
    syncTravelLinks();
  });
  form.addEventListener('submit',event => {
    if (!fields.validate()) event.preventDefault();
  });
}

function transferPrice(fare) {
  return '€' + fare.toLocaleString('en-GB');
}

function showCities() {
  $('#destinations').innerHTML = cityNames.map(city => {
    const {image} = transferDestinations[city];
    const fare = Math.min(...publishedRoutes(city).map(route => route.fares[0]));
    return `<a class="city-link" href="${destinationHref(city)}" data-travel>
      <img class="cover" src="${sitePath}images/${image}.webp" alt="">
      <div><h3>${city}</h3>${Number.isFinite(fare) ? `<p>From ${transferPrice(fare)}</p>` : ''}</div>
      ${icon('up-right')}
    </a>`;
  }).join('');
}

function bookingHref(route) {
  const params = new URLSearchParams({from:route.from,to:route.to,route:route.stop || 'direct'});
  return sitePath + 'booking.html?' + params;
}
function routeFacts(route) {
  return `<span>${icon('clock')}${driveTime(route.minutes)}</span>
    <span>${icon('route')}${route.distance} km</span>`;
}
function routeCard(route) {
  return `<article class="ride">
    <a class="ride-details" href="${transferHref(route)}" data-travel>
      <div class="ride-image"><img src="${sitePath}images/${route.image}.webp" alt="" loading="lazy"></div>
      <h3>${route.name}</h3>
      <div class="ride-facts">${routeFacts(route)}</div>
    </a>
    <div class="ride-footer">
      <span>From <strong>${transferPrice(route.fares[0])}</strong></span>
      <a href="${bookingHref(route)}" class="book-link" data-travel aria-label="Book now, ${route.name}">Book now${icon('arrow')}</a>
    </div>
  </article>`;
}

function showRoutes(city) {
  const routes = publishedRoutes(city);
  const airport = route => [route.from,route.to].some(place => place.endsWith(' Airport'));
  const sections = [
    ['popular','Popular',featuredRoutes(city,routes)],
    ['direct-transfers','Direct',routes.filter(r => !r.stop && !airport(r))],
    ['airport-transfers','Airport',routes.filter(airport)],
    ['sightseeing','With a stop',routes.filter(r => r.stop)],
    ['all-routes','All routes',routes]
  ].filter(([, ,items]) => items.length);
  const filters = $('.route-filters');
  const results = $('#route-list');
  filters.innerHTML = sections.map(([id,label]) =>
    `<button type="button" id="${id}" aria-controls="route-list">${label}</button>`).join('');
  function display() {
    const [active,,items] = sections.find(([id]) => '#' + id === location.hash) || sections[0] || ['','',[]];
    for (const button of filters.children) button.setAttribute('aria-pressed',button.id === active);
    results.innerHTML = items.map(routeCard).join('');
    $('#route-count').textContent = items.length + ' transfers from ' + city;
    syncTravelLinks();
  }
  filters.addEventListener('click',event => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    history.replaceState(null,'','#' + button.id);
    display();
  });
  window.addEventListener('hashchange',display);
  display();
}

if (travelDetails.has('date') && validPickupTime(travelParams.get('time'))) travelDetails.set('time',travelParams.get('time'));
if (document.body.hasAttribute('data-route')) {
  showRoute();
} else {
  const linkedTrip = journeys.find(trip => trip.kind === 'transfers' && location.hash === '#trip-' + trip.id);
  if (linkedTrip) location.replace(transferHref(linkedTrip));
  if (departureCity) {
    const city = transferDestinations[departureCity];
    $('.drive-copy p').textContent = city.intro;
    const pickup = $('#pickup-note');
    if (pickup) pickup.textContent = city.pickup;
    showRoutes(departureCity);
  } else {
    showCities();
  }
  setupRouteSearch();
  const guide = $('.collection-guide');
  if (guide) initCarousel(guide,'guide');
  if ($('.collection-links')) showOtherCollections('transfers');
}
syncTravelLinks();
startScrolling();
