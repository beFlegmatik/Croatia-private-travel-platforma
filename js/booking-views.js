// Route names and custom addresses may come from the URL or the guest.
function escapeText(value) {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'",'&#39;');
}
function money(value) {
  return value == null ? 'On request' : '€' + value.toLocaleString('en-GB',{
    minimumFractionDigits:Number.isInteger(value) ? 0 : 2, maximumFractionDigits:2
  });
}
function routeTitle(service) {
  if (service.trip) return service.trip.title;
  if (service.kind === 'tailored') return 'Your custom itinerary';
  return service.from && service.to ? service.from + ' to ' + service.to : 'Private transfer';
}
function optionTitle(service, option) {
  if (service.kind !== 'transfers' || !service.from || !service.to) return routeTitle(service);
  if (option?.id === 'custom') return routeTitle(service) + ' with a custom stop';
  return transferTitle(service,option?.stop?.name);
}
function optionPhoto(service, option) {
  return option?.stop?.image || option?.images?.[0] || option?.image ||
    (isDeparture(service) ? 'trieste-airport' : 'adriatic-coast-road');
}
function optionCopy(service, option) {
  if (option.stop) return option.stop.description;
  if (option.id === 'custom') return 'Tell us where you’d like to stop along the way.';
  if (option.copy) return option.copy;
  if (service.from === 'Dubrovnik' && service.to === 'Split') {
    return 'Cross the Pelješac Bridge and continue straight to your address in Split.';
  }
  if (isDeparture(service)) return 'Meet your driver at your accommodation for a private ride to departures.';
  return 'Travel door to door in a private vehicle with an English-speaking driver.';
}
function serviceFacts(quote) {
  const values = [];
  if (quote.minutes || quote.option?.length) values.push(icon('clock') + (driveTime(quote.minutes) || quote.option.length));
  if (quote.option?.distance) values.push(icon('route') + quote.option.distance + ' km');
  return values.length ? `<span class="offer-facts">${values.join('')}</span>` : '';
}
function fareLabel(quote) {
  return `<span class="fare">${quote.saving ? `<del>${money(quote.fare)}</del>` : ''}
    <b>${money(quote.net)}</b>${quote.saving ? `<small>${quote.percent}% off</small>` : ''}</span>`;
}
function extraTitle(extra) {
  return extra.name + (extra.day ? ' · Day ' + extra.day : '');
}
function extraUnit(extra) {
  if (extra.price == null) return 'On request';
  if (!extra.price) return 'No surcharge';
  return money(extra.price) + ' per ' + (extra.unit || 'vehicle');
}
function extrasView(service, option) {
  const extras = option.stop?.extras || option.extras || [];
  if (!extras.length) return '';
  const countable = extras.some(item => item.unit === 'person' && !item.always);
  const required = option.requireOneOf || extras.some(extra => extra.always || extra.mandatoryWith);
  return `<fieldset class="add-ons"><legend>${required ? 'Tickets and extras' : 'Optional extras'}</legend>
    ${option.requireOneOf ? '<p>' + option.requireOneOf.message + '</p>' : ''}
    ${countable ? '<p>Choose how many guests will join each experience.</p>' : ''}
    ${extras.map(extra => {
      const count = service.quantities[extra.id] || 0;
      const limit = extraLimit(extra,service.guests);
      const restriction = extraRestriction(extra,extras,service.quantities);
      const note = [extraUnit(extra),restriction, extra.minutes > 0 && !['hour','lunch'].includes(extra.id) && '+' + driveTime(extra.minutes),extra.note].filter(Boolean).join(' · ');
      const label = escapeText(extraTitle(extra));
      const unit = extra.unit === 'hour' ? 'hour' : 'guest';
      const controls = extra.unit === 'person' || extra.max ?
        `<span class="adjust">
          <button type="button" class="round" data-extra="${extra.id}" data-change="-1" aria-label="Remove one ${unit} from ${label}" ${count && !restriction ? '' : 'disabled'}>${icon('minus')}</button>
          <output aria-label="${label}">${count}</output>
          <button type="button" class="round" data-extra="${extra.id}" data-change="1" aria-label="Add one ${unit} to ${label}" ${restriction || count >= limit ? 'disabled' : ''}>${icon('plus')}</button>
        </span>` :
        `<button type="button" class="extra-switch" ${restriction ? 'disabled' : ''} data-extra="${extra.id}" data-change="${count ? -1 : 1}" aria-pressed="${!!count}" aria-label="${label}">${icon(count ? 'check' : 'plus')}${count ? 'Added' : 'Add'}</button>`;
      return `<div class="extra-row"><span><b>${label}</b><small>${note}</small></span>${controls}</div>`;
    }).join('')}
  </fieldset>`;
}

function transferActions(service,option,quote,editing) {
  const canAdd = service.route !== option.id && option.stop?.extras?.length;
  const vehicle = fleet[quote.vehicle]?.name || 'Group arrangements';
  const detail = canAdd
    ? `<button type="button" class="inline-action" data-show-extras="${option.id}">${icon('plus')}Optional extras</button>`
    : quote.extras.length
      ? `<span>With extras <b>${money(quote.total)}</b></span>`
      : `<span>${icon('car')}${vehicle}</span>`;
  const action = (value,label,style) => `<button type="button" class="btn ${style}" data-offer-action="${value}"
    data-route="${option.id}" aria-describedby="offer-title-${option.id}">${label}</button>`;
  return `<div class="offer-footer">
    ${detail}
    <div class="booking-actions">
      ${editing ? action('save','Save changes','dark') :
        action('book','Book now','outline-btn') + action('next','Next step ' + icon('arrow'),'dark')}
    </div>
  </div>`;
}

// Keep both base fares visible when a timed offer is selected or typed manually.
function firstPickupView(service,quote) {
  if (!quote.pickups.length) return '';
  const fares = [...quote.pickups,{start:'',percent:0}];
  const name = escapeText(optionTitle(service,quote.option));
  const buttons = fares.map(({start,percent}) => {
    const active = start ? service.time === start : !quote.percent;
    return `<button type="button" class="pickup-fare" aria-pressed="${active}"
      data-route="${quote.option.id}" data-pickup="${start}" ${start ? '' : 'aria-haspopup="dialog" aria-controls="transfer-dialog"'}>
      <span class="pickup-label">${start || 'Other times'}</span>
      <span class="pickup-price"><strong>${money(discountedFare(quote.fare,percent))}</strong>
        <small>${start ? percent + '% off' : 'Regular fare'}</small></span>
    </button>`;
  }).join('');
  return `<div class="pickup-fares" role="group" aria-label="Pick-up fares for ${name}">${buttons}</div>`;
}

function choosePickup(button,field) {
  const time = button.dataset.pickup;
  if (time || button.getAttribute('aria-pressed') !== 'true') {
    field.value = time;
    field.dispatchEvent(new Event('change',{bubbles:true}));
  }
  if (!time) $('#time-field').click();
}

function offerView(service, option, index, editing = false, previous) {
  const chosen = service.route === option.id;
  const quote = serviceQuote(service,index,option);
  const title = optionTitle(service,option);
  const custom = option.id === 'custom';
  const singleTrip = service.kind !== 'transfers';
  const label = singleTrip ? 'div' : 'label';
  let deal = '';
  if (quote.saving && quote.rate === 'Pick-up offer') {
    const status = chosen ? 'pick-up offer applied' : 'off this route';
    deal = `<div class="deal">${icon(chosen ? 'check' : 'clock')}<span>${quote.percent}% ${status} for ${service.time}</span><b>−${money(quote.saving)}</b></div>`;
  }
  for (const {start,percent} of pickupChoices(service,quote,previous)) {
    const dealPrice = money(discountedFare(quote.fare,percent));
    deal += `<button class="deal" type="button" data-pickup="${start}" data-route="${option.id}">${icon('clock')}<span>Save ${percent}% at ${start} · ${dealPrice}</span><b>Use ${start} ${icon('arrow')}</b></button>`;
  }
  const details = custom ? '' : `<button type="button" class="read-more" data-description="${option.id}" aria-haspopup="dialog">
    ${optionCopy(service,option)} <span>View details ${icon('up-right')}</span></button>`;
  const customField = custom && chosen ? `<label class="stop-request">Where would you like to stop?
    <input required name="customStop" maxlength="160" placeholder="Town, address or several stops" value="${escapeText(service.custom)}"></label>` : '';
  return `<article aria-labelledby="offer-title-${option.id}" class="offer${chosen ? ' selected' : ''}${custom ? ' custom' : ''}${singleTrip ? ' single-trip' : ''}">
    <div class="offer-main">
      ${custom ? '' : `<img src="images/${optionPhoto(service,option)}.webp" alt="">`}
      <div class="offer-info">
        <${label} class="offer-heading">
          ${singleTrip ? '' : `<input type="radio" name="route" value="${option.id}" ${chosen ? 'checked' : ''}>`}
          <span id="offer-title-${option.id}">${singleTrip ? categories[service.kind] + ' from ' + escapeText(service.from) : escapeText(title)}</span>
          ${fareLabel(quote)}
        </${label}>
        ${serviceFacts(quote)}${details}
      </div>
    </div>
    ${deal}${customField}${chosen && !service.stay ? extrasView(service,option) : ''}
    ${singleTrip ? '' : transferActions(service,option,quote,editing)}
  </article>`;
}

function returnRows(service,i,index,previous) {
  const choices = serviceOptions(service);
  const routes = choices.filter(o => o.id !== 'custom' || choices.length === 1);
  return routes.map(option => {
    const fares = returnFares(service,index,option,previous);
    const name = escapeText(optionTitle(service,option));
    const buttons = fares.map(({time,quote}) => `<button type="button" class="return-fare"
      data-suggestion="${i}" data-return-route="${option.id}" ${time ? `data-return-time="${time}"` : ''}>
      <span class="sr-only">${name}, </span>
      <span class="return-time">${time ? `<strong>${time}</strong> Fixed pick-up` : 'Flexible pick-up'}</span>
      ${fareLabel(quote)}${icon('next')}
    </button>`).join('');
    return `<div class="return-choice">
      <div class="return-route">
        <img src="images/${optionPhoto(service,option)}.webp" alt="">
        <span class="return-name">${name}${serviceFacts(fares[0].quote)}</span>
      </div>
      <div class="return-prices">${buttons}</div>
    </div>`;
  }).join('');
}

function returnChoices(service,i,index,previous) {
  const minDate = previous && nextServiceDate(previous,true) || todayISO();
  return `<section class="return-choices" aria-labelledby="return-title">
    <div class="return-heading">
      <h2 id="return-title">Return transfer</h2>
      <div class="return-date">Return date
        <input type="hidden" name="returnDate" data-return-index="${i}" min="${minDate}" value="${service.date}">
        <button type="button" class="pick-field" data-pick="date" data-heading="Return date" aria-haspopup="dialog">
          ${icon('calendar')}<span>${formatDate(service.date)}</span>${icon('chevron')}
        </button>
      </div>
    </div>
    <div id="return-options" aria-live="polite">${returnRows(service,i,index,previous)}</div>
  </section>`;
}

function suggestionView(service,i,index,previous) {
  if (service.suggestion === 'return') return returnChoices(service,i,index,previous);
  const option = serviceOptions(service).find(o => o.id === service.route);
  const quote = serviceQuote(service,index,option);
  const type = service.suggestion;
  const transfer = type === 'transfer';
  const title = transfer ? 'Another transfer' : optionTitle(service,option);
  const image = type === 'airport' ? 'trieste-airport' : transfer ? 'coast-drive' : optionPhoto(service,option);
  const tag = {airport:'Airport drop-off',transfer:'Choose a destination'}[type] || categories[service.kind];
  return `<button type="button" class="suggestion" data-suggestion="${i}">
    <span class="suggestion-photo"><img src="images/${image}.webp" alt=""><span>${tag}</span></span>
    <span class="suggestion-name">${escapeText(title)}</span>
    <span class="suggestion-meta">${transfer ? (service.from ? 'From ' + escapeText(service.from) : 'Choose both locations') :
      service.trip ? service.trip.length + ' from ' + escapeText(service.from) : driveTime(quote.minutes || 0) || 'Private transfer'}</span>
    <span class="suggestion-price">${transfer ? 'Choose route' : fareLabel(quote)}<span class="round">${icon('arrow')}</span></span>
  </button>`;
}

function itemTitle(service, quote) {
  if (quote.option?.id === 'custom' && service.custom) return transferTitle(service,service.custom);
  return optionTitle(service,quote.option);
}
function itemSummary(service,quote) {
  const party = partySummary(service.guests,service.children);
  if (service.ideas) return party;
  const bags = service.kind === 'transfers' && service.luggage + (service.luggage === 1 ? ' bag set' : ' bag sets');
  const vehicle = quote.large ? 'Group arrangements' : fleet[quote.vehicle]?.name || 'Private boat';
  return [vehicle,party,bags].filter(Boolean).join(' · ');
}
function itemTiming(service,quote) {
  return [service.date ? formatDate(service.date) : service.kind === 'tailored' ? 'Flexible dates' : 'Select date',
    service.ideas?.duration,service.time, quote.minutes ? driveTime(quote.minutes) : service.trip?.length].filter(Boolean).join(' · ');
}
function plannedRoute(service) {
  const places = [service.from,...service.ideas.places,service.to].filter(Boolean);
  return places.filter((place,i) => !i || normalizePlace(place) !== normalizePlace(places[i-1])).join(' → ');
}
function ideaSummary(service) {
  const route = plannedRoute(service);
  const interests = service.ideas.interests.map(interest => `<span>${escapeText(interest)}</span>`);
  return (route ? `<p class="idea-path" translate="no">${escapeText(route)}</p>` : '') +
    (interests.length ? `<p>${interests.join(' · ')}</p>` : '');
}
function itemView(service, quote, index, active, editable, multiple) {
  const name = itemTitle(service,quote);
  const breakdown = quote.percent || quote.extras.length;
  const description = itemSummary(service,quote);
  const row = (key,value,cls = '') => `<div class="price-row ${cls}"><span>${escapeText(key)}</span><b>${value}</b></div>`;
  return `<section class="line-item${active ? ' current' : ''}">
    <h3>${escapeText(name)}</h3>
    <p>${itemTiming(service,quote)}</p>
    ${service.ideas ? ideaSummary(service) : ''}
    ${multiple || breakdown ? row(description,money(quote.fare)) : `<p>${escapeText(description)}</p>`}
    ${quote.percent ? row(quote.rate + ' · ' + quote.percent + '%',quote.saving ? '−' + money(quote.saving) : 'On quote','discount') : ''}
    ${quote.extras.map(extra => row(extraTitle(extra) + (extra.unit === 'person' || extra.unit === 'hour' ? ' × ' + extra.quantity : ''),extraCostLabel(extra))).join('')}
    ${service.stay ? `<p>${escapeText(service.stay)}</p>` : ''}
    ${editable ? `<div class="item-actions"><button type="button" data-edit="${index}" aria-label="Edit ${escapeText(name)}">Edit</button>
       ${multiple ? `<button type="button" data-remove="${index}" aria-label="Remove ${escapeText(name)}">Remove</button>` : ''}
       ${multiple && breakdown ? `<b>${money(quote.total)}</b>` : ''}</div>` : ''}
  </section>`;
}

function inclusionsFor(service) {
  const {trip,kind} = service;
  const tailored = kind === 'tailored', overnight = kind === 'tours', boat = kind === 'boats';
  const driver = [['car','Private vehicle'],['users','English-speaking driver']];
  const onboard = [['water','Bottled water'],['wifi','Onboard Wi-Fi']];
  let items, separate;
  if (boat || overnight) {
    items = trip.included.map(text => {
      const graphic = /ticket|entrance/i.test(text) ? 'ticket' : /accommodation/i.test(text) ? 'bed' :
        /airport/i.test(text) ? 'plane' : /guide|skipper/i.test(text) ? 'users' :
        /water|drink/i.test(text) ? 'water' : /wi-fi/i.test(text) ? 'wifi' : boat ? 'boat' : 'car';
      return [graphic,text];
    });
    separate = 'Not included · ' + trip.excluded.join(' · ');
  } else if (tailored) {
    items = [['car','Private transfers'],['users','Local guides'],['bed','Hotels'],['boat','Island trips'],['ticket','Entrance tickets'],['route','Sightseeing stops']];
    separate = 'We’ll send a day-by-day plan showing the price and what it covers before you decide.';
  } else if (trip?.kind === 'days') {
    items = [...driver,['pin','Hotel pick-up and return'],['route','Driver expenses'],...onboard];
    for (const text of trip.included || []) items.push([/guide/i.test(text) ? 'users' : 'ticket',text]);
    separate = trip.extras.some(extra => extra.always)
      ? 'Required tickets and activities are added for each guest. See your itinerary for details.'
      : 'See your itinerary for entry tickets, meals and other costs.';
  } else {
    items = [...driver,['pin','Pick-up and drop-off'],['route','Fuel, tolls and parking'],...onboard];
    separate = 'The estimate includes selected extras with a listed price. Meals and entry tickets are separate.';
  }
  return {list:items.map(([name,text]) => `<li>${icon(name)}${text}</li>`).join(''),separate};
}

// Use the same meeting instructions in the route guide and the booking preview.
function transferStages(service,quote) {
  const {from,to} = service;
  const start = placeName(from), end = placeName(to);
  const pickUp = {
    Split:'Meet your driver at your hotel or the ferry port. Inside the palace walls, we’ll agree on a spot just outside the pedestrian lanes.',
    Dubrovnik:'Meet your driver at your hotel or at the nearest accessible gate to the Old Town.',
    Zadar:'For a ferry arrival, share your terminal and sailing time. In the old town, we’ll agree on a nearby street your driver can reach.',
    Rovinj:'For a stay in the pedestrian centre, we’ll arrange a meeting point on the edge of the old town.',
    Zagreb:'Share your hotel address. If the street is pedestrian only, we’ll agree on a nearby meeting point.'
  };
  const dropOff = {
    Split:'For stays inside Diocletian’s Palace, we’ll agree on the closest accessible street. Catching a ferry? Send us the island and sailing time.',
    Dubrovnik:'For a hotel inside the city walls, we’ll confirm the nearest gate so you can walk the last stretch.',
    Zadar:'Finish at your accommodation, the edge of the old town or Gaženica ferry terminal.',
    Rovinj:'For a stay in the old town, we’ll find the closest drop-off outside the pedestrian streets.',
    Zagreb:'We’ll take you to your address or the nearest accessible street in the pedestrian centre.',
    Venice:'For the islands, continue by water from Piazzale Roma. In Mestre, your driver can take you to your hotel.',
    Trogir:'For the old town, cross the bridge on foot from the drop-off by the north gate.',
    'Plitvice Lakes':'Choose the park entrance or your accommodation nearby. Include the entrance shown on your ticket.'
  };
  const visits = {
    Mostar:'Walk through the old bazaar to the Old Bridge over the Neretva.',
    Blagaj:'Visit the spring of the Buna beside the cliffside monastery.',
    Trsteno:'Take a walk through the arboretum above the sea.',
    Klis:'Climb the fortress ramparts for a view over Split.',
    Postojna:'Explore the underground galleries of Postojna Cave.',
    Predjama:'Visit the castle built into the mouth of a cave.',
    'Šibenik':'Spend 90 minutes in the old town around the Cathedral of St James.',
    Trogir:'Spend 90 minutes exploring the waterfront and the old town.'
  };
  const airport = start.endsWith(' Airport');
  const pickup = airport ? 'Share your flight number when you book. After baggage claim, meet your driver in the arrivals hall.' :
    Object.hasOwn(pickUp,start) ? pickUp[start] : 'Your driver will meet you at the agreed address and help load your luggage.';
  const arrival = isDeparture(service) ? 'Your driver takes you to departures. Share your flight time so we can plan the pick-up.' :
    Object.hasOwn(dropOff,end) ? dropOff[end] : 'We’ll agree on a convenient drop-off point close to your destination.';
  const stop = quote.option?.stop;
  return [
    [from || 'Pick-up',pickup],
    ...quote.points.map(name => [name,stop?.points.length > 1 ? visits[name] : stop?.description]),
    [to || 'Drop-off',arrival]
  ];
}

function descriptionView(service,option,quote) {
  const isTransfer = service.kind === 'transfers';
  const heading = optionTitle(service,option);
  const inclusions = inclusionsFor(service);
  const items = option.stop?.extras || option.extras || [];
  const text = option.copy || optionCopy(service,option);
  let timeline;
  if (isTransfer) {
    timeline = transferStages(service,quote);
    if (!option.stop && service.from === 'Dubrovnik' && service.to === 'Split') {
      timeline.splice(1,0,['Pelješac Bridge','Enjoy the coastal views along the peninsula before joining the motorway near Ploče.']);
    }
  } else {
    timeline = journeyPoints(option,quote.points).map(name => [name,'']);
    const park = option.id === 'krka' || option.id === 'plitvice-day';
    if (park) {
      timeline[0][1] = 'Meet your driver at your accommodation at the agreed time.';
      timeline[1] = [option.title,journeyNote(option)];
      timeline[timeline.length-1] = ['Back to Split','Your driver will bring you back to your accommodation.'];
    } else timeline[0][1] = journeyNote(option);
  }
  return `<img class="description-photo" src="images/${optionPhoto(service,option)}.webp" alt="">
    <div class="description-content">
      <h2 id="description-title">${escapeText(heading)}</h2>
      <div class="detail-fare">${serviceFacts(quote)}${fareLabel(quote)}</div>
      <p>${text}</p>
      <ol>${timeline.map(([stop,description]) => `<li><b>${escapeText(stop)}</b>${description || ''}</li>`).join('')}</ol>
      <h3>What’s included</h3><ul class="inclusions grid">${inclusions.list}</ul>
      <p>${inclusions.separate}</p>
      ${items.length ? `<h3>${option.kind === 'days' ? 'Tickets and extras' : 'Optional extras'}</h3>${items.map(item => `<div class="price-row"><span>${extraTitle(item)}</span><b>${extraUnit(item)}</b></div>`).join('')}` : ''}
      <button type="button" class="btn dark" data-select="${option.id}">${service.route === option.id ? 'Back to my journey' : 'Choose this route'} ${icon('arrow')}</button>
    </div>`;
}

function meetingPrompt(service) {
  if (service.kind === 'transfers' && findTransferLocation(service.from)?.type === 'airport') {
    return 'Flight number and drop-off address';
  }
  return ['days','transfers'].includes(service.kind) ? 'Pick-up address' : '';
}

function meetingLine(service) {
  const prompt = meetingPrompt(service);
  return prompt && service.meeting?.trim() ? prompt + ' · ' + service.meeting.trim() : '';
}

function guestContactLines(fields,services = []) {
  const name = [fields.guestName.value,fields.surname?.value].map(part => part?.trim()).filter(Boolean).join(' ');
  const phone = fields.phoneCountry ? guestPhone(fields) : fields.phone.value.trim();
  const lines = [name,fields.email.value.trim(),phone];
  services.forEach((service,i) => {
    const line = meetingLine(service);
    if (line) lines.push((i + 1) + '. ' + routeTitle(service) + ' · ' + line);
  });
  if (!fields.addresses.disabled) lines.push(fields.addresses.value.trim());
  lines.push(fields.notes.value.trim());
  if (fields.invoice?.checked) {
    lines.push('Business invoice requested',fields.companyName.value.trim(),
      fields.taxId.value.trim() && 'Tax ID: ' + fields.taxId.value.trim(),fields.billingAddress.value.trim());
  }
  return lines.filter(Boolean);
}

function requestMessage(cart,fields) {
  const lines = ['Hello, I’d like to request a quote for the following itinerary.'];
  const quotes = cart.map((service,i) => serviceQuote(service,i));
  cart.forEach((service,i) => {
    const quote = quotes[i];
    lines.push('',(i + 1) + '. ' + itemTitle(service,quote),itemTiming(service,quote),itemSummary(service,quote));
    if (service.ideas) {
      const route = plannedRoute(service);
      if (route) lines.push('Places: ' + route);
      if (service.ideas.interests.length) lines.push('Interests: ' + service.ideas.interests.join(', '));
      if (service.stay) lines.push('Accommodation: ' + service.stay);
      return;
    }
    if (service.kind !== 'transfers') lines.push([service.from,service.to !== service.from && service.to].filter(Boolean).join(' → '));
    const meeting = meetingLine(service);
    if (meeting) lines.push(meeting);
    if (service.kind === 'transfers') lines.push(luggageSummary(service.luggage));
    if (service.stay) lines.push('Accommodation: ' + service.stay);
    lines.push('Base price: ' + money(quote.fare));
    if (quote.percent) lines.push(quote.rate + ' (' + quote.percent + '%)' + (quote.saving ? ' −' + money(quote.saving) : ''));
    for (const extra of quote.extras) lines.push(extraTitle(extra) + ' × ' + extra.quantity + ' — ' + extraCostLabel(extra));
    lines.push('Subtotal: ' + money(quote.total));
  });
  lines.push('','Estimated total: ' + money(transferTotal(quotes)),'Preferred payment: ' + fields.method.value,
    '',...guestContactLines(fields));
  return lines.join('\n').trim();
}
