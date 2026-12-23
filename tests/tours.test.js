// The static site and these tests load the same catalogue without a build step.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const scripts = ['shared','locations','journeys','transfer-routes','transfer-catalog','transfer-picker',
  'transfer','booking-config','transfer-plan','booking-views'].map(name => read('js/' + name + '.js')).join('\n');
const api = vm.runInNewContext(scripts + `
  ({journeys,tripPrice,bookingConfig,changeTourExtra,missingTourChoice,makeService,
    serviceQuote,applyBookingChoices,requestMessage,transferQuote,meetingPrompt,guestContactLines})
`,{URLSearchParams,location:{search:''},matchMedia:() => ({}),
  document:{querySelectorAll:() => [],getElementById:() => null}});
const trips = api.journeys.filter(t => t.kind !== 'transfers');
const find = id => trips.find(t => t.id === id);
const quote = (trip,quantities = {},guests = 2) =>
  api.serviceQuote({...api.makeService({trip,guests}),quantities},0);

test('all active tours have their own itinerary, image files and booking links', () => {
  const steps = {tours:0,days:0,boats:0};
  assert.equal(new Set(trips.map(t => t.page)).size,44);
  assert.equal(new Set(trips.map(t => t.id)).size,44);
  for (const trip of trips) {
    const doc = read(trip.page + 'index.html');
    assert.ok(doc.includes('data-journey="' + trip.id + '"'));
    assert.ok(doc.includes('<h1>' + trip.title.replaceAll('&','&amp;') + '</h1>'));
    assert.ok(doc.includes('https://croatia-private-travel.com/' + trip.page + '"'));
    assert.equal(doc.split('booking.html?trip=' + trip.id + '"').length,3);
    const count = doc.match(/<summary><h3 class="card-title"><span class="day-number">/g).length;
    steps[trip.kind] += count;
    if (trip.kind === 'tours') assert.equal(count,parseInt(trip.length));
    if (trip.kind === 'days') {
      assert.equal(trip.distance,undefined);
      assert.equal(trip.fares.length,4);
      assert.ok(doc.includes('class="day-number">' + trip.pickup + '</span>'));
    }
    for (const image of trip.images) assert.ok(fs.existsSync(path.join(root,'images',image + '.webp')),image);
    for (const [,src] of doc.matchAll(/<img [^>]*src="([^"]+)"/g)) {
      assert.ok(fs.existsSync(path.resolve(root,trip.page,src)),src);
    }
    assert.ok(doc.includes('class="trip-price">' + api.tripPrice(trip) + '</p>'),trip.id);
  }
  assert.deepEqual(steps,{tours:78,days:161,boats:40});
});

test('city carousels and listings cover each active departure exactly once', () => {
  for (const [kind,base,counts] of [
    ['days','private-day-trips/',{Split:6,Šibenik:3,Dubrovnik:6,Zadar:5,Zagreb:3,Rovinj:4}],
    ['boats','private-boat-tours/',{Split:3,Dubrovnik:3,Hvar:2}]
  ]) {
    const national = read(base + 'index.html');
    const all = trips.filter(t => t.kind === kind);
    assert.equal(all.length,Object.values(counts).reduce((a,b) => a+b));
    for (const [city,count] of Object.entries(counts)) {
      const local = all.filter(t => t.from === city);
      assert.equal(local.length,count,city);
      const folder = base + local[0].page.split('/')[1] + '/';
      assert.equal(national.split(folder + 'index.html"').length,2);
      const html = read(folder + 'index.html');
      assert.ok(html.includes('data-origin="' + city + '"'));
      for (const trip of local) assert.ok(html.includes(trip.page + 'index.html"'));
    }
  }
  assert.equal(trips.flatMap(t => t.kind === 'days' ? t.extras : []).length,86);
  assert.equal(find('trogir-day').title,'Trogir');
  assert.equal(find('ston-day'),undefined);
  assert.ok(api.bookingConfig.homeDayTrips.every(id => find(id).from === 'Split'));
  assert.ok(read('day-trips-from-split/index.html').includes('data-origin="Split"'));
  assert.equal(find('best').page,'private-multi-day-tours/dubrovnik-to-zagreb/');
});

test('required tickets follow party size and cannot be reduced or omitted by URL', () => {
  const trip = find('klis');
  const service = api.makeService({trip});
  api.applyBookingChoices(service,trip,new URLSearchParams('extra=ticket-salona&qty-ticket-salona=1'));
  const two = api.serviceQuote(service,0);
  assert.equal(two.total,570 + 48 * 2);
  assert.equal(two.extras.length,5);
  assert.ok(two.extras.every(e => e.quantity === 2));
  assert.equal(api.serviceQuote({...service,guests:5},0).total,620 + 48 * 5);
  const truffles = find('rovinj-truffle-hunting-and-motovun');
  assert.equal(api.tripPrice(truffles),'Calculated in the next step');
  assert.equal(quote(truffles).total,truffles.fares[0] + 300);
});

test('Ston requires at least one tasting and charges the vehicle time only once', () => {
  const trip = find('dubrovnik-ston-wine-and-oyster-tour');
  assert.match(api.missingTourChoice(trip,{}),/tasting/);
  assert.equal(quote(trip,{'wine-tasting-time':1}).total,null);
  for (const [wine,oysters,total,minutes] of [[2,0,480,300],[0,2,470,270],[2,1,630,390]]) {
    const result = quote(trip,{'wine-tasting':wine,'oyster-tasting':oysters});
    assert.equal(result.total,total);
    assert.equal(result.minutes,minutes);
  }
  const large = quote(trip,{'wine-tasting':8},8);
  assert.equal(large.total,null);
  assert.equal(large.minutes,300);
});

test('switching winery packages replaces their attached charges and durations', () => {
  const trip = find('trogir-day');
  const choices = {'wine-tasting':2,'wine-tasting-time':1};
  assert.equal(quote(trip,choices).total,500);
  api.changeTourExtra(trip,choices,'wine-food-pairing',2);
  const selected = quote(trip,choices);
  assert.equal(selected.total,700);
  assert.equal(selected.minutes,420);
  assert.equal(selected.extras.length,2);
  api.changeTourExtra(trip,choices,'wine-food-pairing',0);
  assert.equal(quote(trip,choices).total,250);
});

test('Krka rejects incompatible extras, removes dependent guides and caps extra time', () => {
  const trip = find('krka');
  const selected = {sibenik:1,'guide-sibenik':1,'wine-tasting':2};
  assert.equal(quote(trip,selected).total,610);
  assert.equal(quote(trip,{...selected,'visovac-roski-slap':1}).total,600);
  assert.equal(quote(trip,{'guide-sibenik':1}).total,370);
  const hours = quote(trip,{hour:99});
  assert.equal(hours.total,610);
  assert.equal(hours.minutes,600);
  assert.equal(api.transferQuote(trip,0,3,['hour']).minutes,420);
  const guide = {guide:1};
  api.changeTourExtra(trip,guide,'guide-skradinski-buk-visovac',1);
  assert.equal(quote(trip,guide).total,560);
});

test('boat prices cover the whole boat and multi-day options remain on a manual quote', () => {
  const boat = find('blue-cave-and-vis');
  assert.equal(quote(boat,{},12).total,1800);
  assert.equal(quote(boat,{},13).total,null);
  assert.equal(api.makeService({trip:boat}).time,'');
  const grand = find('grand');
  const result = quote(grand,{wine:2,oysters:1});
  assert.equal(result.total,null);
  assert.deepEqual(Array.from(result.extras,e => e.cost),[55,90]);
  assert.equal(grand.extras.length,2);
  assert.match(read(grand.page + 'index.html'),/Pletna boat.*paid on the spot/);
});

test('guest details and request drafts keep each meeting point with its service', () => {
  const arrival = api.makeService({from:'Split Airport',to:'Split',date:'2027-07-14'});
  const park = api.makeService({trip:find('krka'),date:'2027-07-15'});
  arrival.meeting = 'OU123 to First Hotel';
  park.meeting = 'Second Hotel';
  assert.equal(api.meetingPrompt(arrival),'Flight number and drop-off address');
  assert.equal(api.meetingPrompt(park),'Pick-up address');
  assert.equal(api.meetingPrompt(api.makeService({from:'Split',to:'Split Airport'})),'Pick-up address');
  assert.equal(api.meetingPrompt(api.makeService({trip:find('hvar')})),'');
  const fields = Object.fromEntries(Object.entries({guestName:'Guest',phone:'',email:'guest@example.com',
    addresses:'Old address',notes:'',method:'Bank transfer'}).map(([name,value]) => [name,{value}]));
  fields.addresses.disabled = true;
  const review = api.guestContactLines(fields,[arrival,park]).join('\n');
  assert.match(review,/1\. Split Airport to Split · Flight number and drop-off address · OU123 to First Hotel/);
  assert.match(review,/2\. Krka National Park · Pick-up address · Second Hotel/);
  const message = api.requestMessage([arrival,park],fields);
  assert.match(message,/OU123 to First Hotel[^]*2\. Krka National Park[^]*Pick-up address · Second Hotel/);
  assert.doesNotMatch(message,/Old address/);
  assert.doesNotMatch(api.requestMessage([park],fields),/First Hotel/);
});
