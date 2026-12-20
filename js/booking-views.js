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
  const countable = extras.some(item => item.unit === 'person');
  return `<fieldset class="add-ons"><legend>Optional extras</legend>
    ${countable ? '<p>Choose how many guests will join each experience.</p>' : ''}
    ${extras.map(extra => {
      const count = service.quantities[extra.id] || 0;
      const limit = extraLimit(extra,service.guests);
      const note = [extraUnit(extra), extra.minutes > 0 && !['hour','lunch'].includes(extra.id) && '+' + driveTime(extra.minutes),extra.note].filter(Boolean).join(' · ');
      const label = extraTitle(extra);
      const unit = extra.unit === 'hour' ? 'hour' : 'guest';
      const controls = extra.unit === 'person' || extra.max ?
        `<span class="adjust">
          <button type="button" class="round" data-extra="${extra.id}" data-change="-1" aria-label="Remove one ${unit} from ${label}" ${count ? '' : 'disabled'}>${icon('minus')}</button>
          <output aria-label="${label}">${count}</output>
          <button type="button" class="round" data-extra="${extra.id}" data-change="1" aria-label="Add one ${unit} to ${label}" ${count >= limit ? 'disabled' : ''}>${icon('plus')}</button>
        </span>` :
        `<button type="button" class="extra-switch" data-extra="${extra.id}" data-change="${count ? -1 : 1}" aria-pressed="${!!count}" aria-label="${label}">${icon(count ? 'check' : 'plus')}${count ? 'Added' : 'Add'}</button>`;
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

function offerView(service, option, index, editing = false) {
  const chosen = service.route === option.id;
  const quote = serviceQuote(service,index,option);
  const title = optionTitle(service,option);
  const custom = option.id === 'custom';
  const singleTrip = service.kind !== 'transfers';
  const label = singleTrip ? 'div' : 'label';
  let deal = '';
  if (quote.offer) {
    const {start,until,percent} = quote.offer;
    const window = until === '23:59' ? 'from ' + start : start + '–' + until;
    const dealPrice = money(discountedFare(quote.fare,percent));
    deal = `<button class="deal" type="button" data-pickup="${start}" data-route="${option.id}">${icon('clock')}<span>Save ${percent}% ${window} · ${dealPrice}</span><b>Use ${start} ${icon('arrow')}</b></button>`;
  } else if (quote.saving && quote.rate === 'Pick-up offer') {
    const status = chosen ? 'pick-up offer applied' : 'off this route';
    deal = `<div class="deal">${icon(chosen ? 'check' : 'clock')}<span>${quote.percent}% ${status} for ${service.time}</span><b>−${money(quote.saving)}</b></div>`;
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

function returnChoices(service,i,index) {
  const choices = serviceOptions(service);
  const routes = choices.filter(o => o.id !== 'custom' || choices.length === 1);
  const rows = routes.map(option => {
    const quote = serviceQuote(service,index,option);
    const attributes = `data-suggestion="${i}" data-return-route="${option.id}"`;
    const name = escapeText(optionTitle(service,option));
    const slot = quote.offer;
    const times = slot && (slot.until === '23:59' ? 'from ' + slot.start : slot.start + '–' + slot.until);
    const timedOffer = slot ? `<button type="button" class="deal" ${attributes} data-return-time="${slot.start}">
      ${icon('clock')}<span>${slot.percent}% off ${times} · ${money(discountedFare(quote.fare,slot.percent))}</span>
      <b>Use ${slot.start} ${icon('arrow')}</b></button>` : '';
    return `<div class="return-choice">
      <button type="button" ${attributes} class="return-route">
        <img src="images/${optionPhoto(service,option)}.webp" alt="">
        <span class="return-name">${name}${serviceFacts(quote)}</span>
        ${fareLabel(quote)}${icon('next')}
      </button>
      ${timedOffer}
    </div>`;
  }).join('');
  return `<section class="return-choices" aria-labelledby="return-title">
    <h2 id="return-title">Return transfer</h2>
    <p>${service.date ? 'Suggested date · ' + formatDate(service.date) + '. ' : ''}You can change the date and pick-up time.</p>
    ${rows}
  </section>`;
}

function suggestionView(service,i,index) {
  if (service.suggestion === 'return') return returnChoices(service,i,index);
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
  const party = service.guests + (service.guests === 1 ? ' guest' : ' guests');
  const bags = service.kind === 'transfers' && service.luggage + (service.luggage === 1 ? ' bag' : ' bags');
  const vehicle = quote.large ? 'Group arrangements' : fleet[quote.vehicle]?.name || 'Private boat';
  return [vehicle,party,bags].filter(Boolean).join(' · ');
}
function itemTiming(service,quote) {
  return [service.date ? formatDate(service.date) : service.kind === 'tailored' ? 'Flexible dates' : 'Select date',
    service.time, quote.minutes ? driveTime(quote.minutes) : service.trip?.length].filter(Boolean).join(' · ');
}
function itemView(service, quote, index, active, editable, removable) {
  const name = itemTitle(service,quote);
  const row = (key,value,cls = '') => `<div class="price-row ${cls}"><span>${escapeText(key)}</span><b>${value}</b></div>`;
  return `<section class="line-item${active ? ' current' : ''}">
    <h3>${escapeText(name)}</h3>
    <p>${itemTiming(service,quote)}</p>
    ${row(itemSummary(service,quote),money(quote.fare))}
    ${quote.percent ? row(quote.rate + ' · ' + quote.percent + '%',quote.saving ? '−' + money(quote.saving) : 'On quote','discount') : ''}
    ${quote.extras.map(extra => row(extraTitle(extra) + (extra.unit === 'person' || extra.unit === 'hour' ? ' × ' + extra.quantity : ''),extraCostLabel(extra))).join('')}
    ${service.stay ? `<p>${escapeText(service.stay)}</p>` : ''}
    ${editable ? `<div class="item-actions"><button type="button" data-edit="${index}" aria-label="Edit ${escapeText(name)}">Edit</button>
       ${removable ? `<button type="button" data-remove="${index}" aria-label="Remove ${escapeText(name)}">Remove</button>` : ''}
       <b>${money(quote.total)}</b></div>` : ''}
  </section>`;
}

function inclusionsFor(service) {
  const {trip,kind} = service;
  const tailored = kind === 'tailored', overnight = kind === 'tours', boat = kind === 'boats';
  const driver = [['car','Private vehicle'],['users','English-speaking driver']];
  const onboard = [['water','Bottled water'],['wifi','Onboard Wi-Fi']];
  let items, separate;
  if (boat) {
    items = [['boat','Private boat and skipper'],['check','Fuel'],['water','Drinks on board'],['sun','Snorkelling equipment']];
    if (trip.id === 'hvar' || trip.id === 'cave') items.push(['wifi','Onboard Wi-Fi'],['check','Towels and snacks']);
    separate = 'Lunch and personal expenses are separate.' + (trip.id === 'cave' ? ' Buy Blue Cave tickets on Biševo.' : '');
  } else if (tailored) {
    items = [['car','Private transfers'],['users','Local guides'],['bed','Hotels'],['boat','Island trips'],['ticket','Entrance tickets'],['route','Sightseeing stops']];
    separate = 'We’ll send a day-by-day plan showing the price and what it covers before you decide.';
  } else if (overnight) {
    items = [...driver,['bed','Hotel stays'],['pin','Local guided visits'],['ticket','Agreed entrance tickets'],['route','Driver expenses']];
    if (trip.id === 'best') {
      items[1] = ['users','Private driver'];
      items[5] = ['route','Airport transfers'];
    }
    separate = 'Flights, personal expenses and optional activities are separate. Your itinerary will list the visits and tickets included.';
  } else if (trip?.kind === 'days') {
    items = [...driver,['pin','Hotel pick-up and return'],['route','Driver expenses'],...onboard];
    if (trip.id === 'klis') items.push(['ticket','Entry to the listed sites'],['users','Licensed local guide']);
    if (trip.id === 'mostar') items.push(['users','Guided walk in Mostar']);
    if (trip.id === 'plitvice-day') items.push(['users','Licensed local guide']);
    separate = trip.id === 'klis' ? 'Meals and personal expenses are separate.' :
      'Allow for entry tickets, meals and personal expenses.';
  } else {
    items = [...driver,['pin','Pick-up and drop-off'],['route','Fuel, tolls and parking'],...onboard];
    separate = 'The estimate includes selected extras with a listed price. Meals and entry tickets are separate.';
  }
  return {list:items.map(([name,text]) => `<li>${icon(name)}${text}</li>`).join(''),separate};
}

function descriptionView(service,option,quote) {
  const isTransfer = service.kind === 'transfers';
  const heading = optionTitle(service,option);
  const inclusions = inclusionsFor(service);
  const items = option.stop?.extras || option.extras || [];
  const text = option.copy || optionCopy(service,option);
  let timeline;
  if (isTransfer) {
    const pick = service.from === 'Dubrovnik' ? 'Meet your driver at your hotel or at the nearest accessible gate to the Old Town.' :
      'Your driver will meet you at the agreed address and help load your luggage.';
    const drop = service.to === 'Split' ? 'Continue to your hotel, the ferry port or the closest vehicle access to Diocletian’s Palace.' :
      'We’ll agree on a convenient drop-off point close to your destination.';
    const middle = option.id === 'ston' ?
      ['Ston','Take 90 minutes to explore the stone lanes and salt pans. Add a tasting in Mali Ston or at a Pelješac winery for a longer stop.'] :
      option.stop ? [option.stop.name,option.stop.description] :
      service.from === 'Dubrovnik' && service.to === 'Split' ? ['Pelješac Bridge','Enjoy the coastal views along the peninsula before joining the motorway near Ploče.'] :
      ['On the road','Your vehicle is reserved for your group. Let the driver know if you’d like a short comfort break.'];
    timeline = [[service.from || 'Pick-up',pick],middle,[service.to || 'Drop-off',drop]];
  } else if (option.id === 'krka' || option.id === 'plitvice-day') {
    timeline = [['Split','Meet your driver at your accommodation at the agreed time.'],
      [option.title,option.id === 'krka' ? 'Spend up to four hours at Skradinski Buk. Walk past the old watermills and stop at the viewing points beside the falls.' :
      'Explore the park for around three hours with a licensed local guide. Your route depends on the season and which trails are open.'],
      ['Back to Split','Your driver will meet you at the park and bring you back to your accommodation.']];
  } else {
    timeline = [[option.from,'We’ll confirm the meeting point and the full itinerary with you before departure.']];
  }
  return `<img class="description-photo" src="images/${optionPhoto(service,option)}.webp" alt="">
    <div class="description-content">
      <h2 id="description-title">${escapeText(heading)}</h2>
      <div class="detail-fare">${serviceFacts(quote)}${fareLabel(quote)}</div>
      <p>${text}</p>
      <ol>${timeline.map(([stop,description]) => `<li><b>${escapeText(stop)}</b>${description}</li>`).join('')}</ol>
      <h3>What’s included</h3><ul class="inclusions grid">${inclusions.list}</ul>
      <p>${inclusions.separate}</p>
      ${items.length ? `<h3>Optional extras</h3>${items.map(item => `<div class="price-row"><span>${extraTitle(item)}</span><b>${extraUnit(item)}</b></div>`).join('')}` : ''}
      <button type="button" class="btn dark" data-select="${option.id}">${service.route === option.id ? 'Back to my journey' : 'Choose this route'} ${icon('arrow')}</button>
    </div>`;
}

function requestMessage(cart,fields) {
  const lines = ['Hello, I’d like to request a quote for the following itinerary.'];
  const quotes = cart.map((service,i) => serviceQuote(service,i));
  cart.forEach((service,i) => {
    const quote = quotes[i];
    lines.push('',(i + 1) + '. ' + itemTitle(service,quote),itemTiming(service,quote),itemSummary(service,quote));
    if (service.kind !== 'transfers') lines.push([service.from,service.to !== service.from && service.to].filter(Boolean).join(' → '));
    if (service.kind === 'transfers') lines.push(luggageSummary(service.luggage));
    if (service.stay) lines.push('Accommodation: ' + service.stay);
    lines.push('Base price: ' + money(quote.fare));
    if (quote.percent) lines.push(quote.rate + ' (' + quote.percent + '%)' + (quote.saving ? ' −' + money(quote.saving) : ''));
    for (const extra of quote.extras) lines.push(extraTitle(extra) + ' × ' + extra.quantity + ' — ' + extraCostLabel(extra));
    lines.push('Subtotal: ' + money(quote.total));
  });
  lines.push('','Estimated total: ' + money(transferTotal(quotes)),'Preferred payment: ' + fields.method.value,
    '',fields.guestName.value.trim(),fields.email.value,fields.phone.value,fields.addresses.value.trim(),fields.notes.value.trim());
  return lines.join('\n').trim();
}
