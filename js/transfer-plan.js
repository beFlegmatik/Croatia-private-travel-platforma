function extraCostLabel(extra) {
  if (extra.cost == null) return 'On request';
  return extra.cost === 0 ? extra.note || 'Included' : money(extra.cost);
}

function transferDetails(legs) {
  const items = [];
  for (const [i,leg] of legs.entries()) {
    items.push([i ? 'Return transfer' : 'Outward transfer',leg.start + ' → ' + leg.end]);
    items.push(['Route',leg.via ? 'Via ' + leg.via : 'Direct']);
    items.push(['Date',formatDate(leg.date)]);
    if (leg.time) items.push(['Preferred pick-up time',leg.time]);
    if (leg.minutes) items.push(['Approximate duration',driveTime(leg.minutes)]);
    items.push(['Vehicle fare',leg.fare == null ? 'On request' : 'From ' + money(leg.fare)]);
    for (const extra of leg.extras) items.push(['Extra',extra.name + ' (' + extraCostLabel(extra) + ')']);
  }
  const total = transferTotal(legs);
  items.push(['Estimated total',total == null ? 'Please quote' : 'From ' + money(total)]);
  return items;
}

// The cart stores travel choices. Rebuild quotes in order after every edit or removal.
function placeName(value) {
  return findTransferLocation(value)?.name || value;
}

function isDeparture(service) {
  return service.kind === 'transfers' && (findTransferLocation(service.to)?.type === 'airport' ||
    /\bairport\b/i.test(service.to));
}

function serviceOptions(service, config = bookingConfig) {
  if (service.kind !== 'transfers') return [service.trip || {id:'tailored'}];
  const options = transferOptions(service.from,service.to,service.visited);
  const order = config.routes[placeName(service.from) + '|' + placeName(service.to)];
  if (!order) return options;
  return order.map(id => options.find(option => option.id === id)).filter(Boolean);
}

function fitsVehicle(service, car) {
  return car.seats >= service.guests && (service.kind !== 'transfers' || car.bags >= service.luggage);
}

function chooseVehicle(service) {
  if (service.kind === 'boats') return -1;
  const preferred = fleet[service.preferred];
  if (preferred && fitsVehicle(service,preferred)) return service.preferred;
  return fleet.findIndex(car => fitsVehicle(service,car));
}

function makeService({trip,from = '',to = '',date = '',time,guests = 2,children = 0,luggage = guests,tailored = false} = {}) {
  const kind = trip?.kind || (tailored ? 'tailored' : 'transfers');
  return {
    kind, trip:kind === 'transfers' ? null : trip, from:trip?.from || from, to:trip ? trip.to || trip.from : to,
    date, time:['days','transfers'].includes(kind) ? time ?? trip?.pickup ?? '' : '',
    guests, children:Number.isInteger(children) && children > 0 && children < guests ? children : 0,
    luggage, preferred:null, route:trip?.stop || trip?.id || (tailored ? 'tailored' : 'direct'), quantities:{}, custom:'',
    ...(kind === 'tailored' && {ideas:{duration:'',places:[],interests:[]}}),
    stay:['tours','tailored'].includes(kind) ? 'Please suggest hotels' : ''
  };
}

function minuteOfDay(time) {
  const [hours,minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function applyBookingChoices(service,option,params) {
  const index = Number(params.get('vehicle'));
  if (service.kind === 'transfers' && params.has('vehicle') && Number.isInteger(index) &&
      fleet[index] && fitsVehicle(service,fleet[index])) service.preferred = index;
  for (const extra of option?.stop?.extras || option?.extras || []) {
    if (!params.getAll('extra').includes(extra.id)) continue;
    const count = Number(params.get('qty-' + extra.id));
    const limit = extraLimit(extra,service.guests);
    service.quantities[extra.id] = Number.isInteger(count) && count > 0
      ? Math.min(count,limit) : extra.unit === 'person' ? service.guests : 1;
  }
}

function addTransferChoices(params,service,vehicle) {
  for (const key of ['date','time','guests','luggage']) {
    if (service[key] !== '') params.set(key,service[key]);
  }
  if (fleet[vehicle]) params.set('vehicle',vehicle);
  if (service.children) params.set('children',service.children);
  else params.delete('children');
  for (const [id,count] of Object.entries(service.quantities)) {
    if (!count) continue;
    params.append('extra',id);
    params.set('qty-' + id,count);
  }
}

function pickupSlot(row, config) {
  const ready = minuteOfDay(row.end) + (row.turnaroundMinutes ?? config.turnaroundMinutes);
  const pad = n => String(n).padStart(2,'0');
  const start = row.pickup || pad(Math.floor(ready / 60)) + ':' + pad(ready % 60);
  const end = row.until || '23:59';
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(start) || minuteOfDay(start) < ready || minuteOfDay(start) > minuteOfDay(end)) return null;
  if (!(row.percent >= 0 && row.percent <= 100)) return null;
  return {start,percent:row.percent};
}

function availablePickups(service, option, vehicle, config = bookingConfig) {
  if (service.kind !== 'transfers' || !option?.fares) return [];
  const from = placeName(service.from), to = placeName(service.to);
  const slots = new Map();
  for (const row of config.arrivals) {
    if (row.from !== to || row.to !== from || row.vehicle !== vehicle || row.date !== service.date) continue;
    if (row.route !== 'all' && row.route !== option.id) continue;
    const slot = pickupSlot(row,config);
    if (slot && slot.percent > (slots.get(slot.start)?.percent || 0)) slots.set(slot.start,slot);
  }
  return [...slots.values()].sort((a,b) => a.start.localeCompare(b.start));
}

function discountedFare(fare,percent) {
  if (fare == null) return null;
  return (Math.round(fare * 100) - Math.round(fare * percent)) / 100;
}

function serviceQuote(service, index, option, vehicle = chooseVehicle(service), config = bookingConfig) {
  if (!option) {
    const choices = serviceOptions(service,config);
    option = choices.find(o => o.id === service.route) || choices[0];
  }
  const boat = service.kind === 'boats';
  const large = boat ? service.guests > 12 : vehicle < 0;
  const priced = large ? {...option,fares:null,price:null} : option || {};
  const quantities = option?.id === service.route ? service.quantities : {};
  const quote = transferQuote(priced,vehicle,service.guests,quantities);
  const loyalty = index > 0 ? config.additionalServicePercent : 0;
  const pickups = quote.fare == null ? [] :
    availablePickups(service,option,vehicle,config).filter(slot => slot.percent > loyalty);
  const match = pickups.find(slot => slot.start === service.time);
  const percent = match?.percent ?? loyalty;
  const rate = percent > loyalty ? 'Pick-up offer' : 'Additional service';
  // Discounts apply once to the base service. Extras retain their unit prices.
  const net = discountedFare(quote.fare,percent);
  const saving = net == null ? 0 : Math.round((quote.fare - net) * 100) / 100;
  const total = quote.total == null ? null : Math.round((quote.total - saving) * 100) / 100;
  if (option?.id === 'custom') quote.points = service.custom.split(',').map(p => p.trim()).filter(Boolean);
  if (service.ideas) quote.points = service.ideas.places.slice();
  return {...quote,option,vehicle,large,pickups,percent,rate,saving,net,total};
}

// Only suggest improvements that fit after the preceding service.
function pickupChoices(service, quote, previous, config = bookingConfig) {
  const choices = quote.pickups.filter(slot => slot.percent > quote.percent);
  if (!choices.length || !previous) return choices;
  const duration = serviceQuote(previous,0,undefined,undefined,config).minutes;
  const date = nextServiceDate(previous,true);
  return choices.filter(slot => !returnTimeError(date,previous.time,duration,service.date,slot.start));
}

function returnFares(service, index, option, previous, config = bookingConfig) {
  const vehicle = chooseVehicle(service);
  const quoteAt = time => serviceQuote({...service,time},index,option,vehicle,config);
  const flexible = quoteAt('');
  const fares = pickupChoices(service,flexible,previous,config).map(({start}) => ({time:start,quote:quoteAt(start)}));
  fares.push({time:'',quote:flexible});
  return fares;
}

function nextServiceDate(service,allowSameDay = false) {
  if (!service.date) return '';
  const day = new Date(service.date + 'T12:00:00');
  const stay = service.kind === 'tours' ? parseInt(service.trip.length,10) : 1;
  day.setDate(day.getDate() + (stay || 1) - (allowSameDay ? 1 : 0));
  return localISO(day);
}

function itineraryError(services) {
  for (let i=0; i<services.length-1; i++) {
    const current = services[i], next = services[i+1];
    if (isDeparture(current)) return 'An airport drop-off must be the last service. Remove later services first.';
    const currentQuote = serviceQuote(current,i);
    if (returnTimeError(nextServiceDate(current,true),current.time,currentQuote.minutes,next.date,next.time)) {
      return 'Check the dates and pick-up times. Service ' + (i + 2) + ' must start after service ' + (i + 1) + '.';
    }
  }
  return '';
}

function suggestedServices(cart, config = bookingConfig) {
  const last = cart.at(-1);
  if (!last || last.kind === 'tailored' || isDeparture(last)) return [];
  const destination = last.to || last.from;
  const city = destination.split(',').map(findTransferLocation).find(Boolean)?.name || destination;
  const previous = cart.findLast(s => s.kind === 'transfers' && placeName(s.to) === placeName(destination));
  const next = {
    from:destination,date:nextServiceDate(last),guests:last.guests,children:last.children,
    luggage:previous?.luggage ?? last.guests
  };
  const services = [];
  const list = Object.hasOwn(config.suggestions,city) ? config.suggestions[city] : config.suggestions.default;
  // The return closes the suggestions even when an older dashboard order puts it first.
  const order = list.filter(id => id !== 'return');
  if (list.includes('return')) order.push('return');
  for (const id of order) {
    let service;
    if (id === 'return') {
      if (!previous || !previous.from) continue;
      service = makeService({...next,to:previous.from});
      service.visited = previous.route;
      service.preferred = previous.preferred;
    } else if (id === 'airport') {
      const airport = Object.hasOwn(config.airports,city) && config.airports[city];
      if (!airport || (list.includes('return') && previous && placeName(previous.from) === airport)) continue;
      service = makeService({...next,to:airport});
    } else if (id === 'transfer') {
      service = makeService(next);
    } else {
      const trip = journeys.find(item => item.id === id);
      if (!trip || cart.some(item => item.trip?.id === id)) continue;
      service = makeService({...next,trip});
    }
    const options = serviceOptions(service,config);
    if (!options.length) continue;
    service.route = options[0].id;
    service.suggestion = id;
    services.push(service);
  }
  return services;
}
