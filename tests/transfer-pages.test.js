// Static pages and booking run in the same classic-script environment, with no build.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const source = ['shared','translations','locations','journeys','transfer-routes','transfer-catalog','transfer-picker',
  'transfer','booking-config','transfer-plan','transfer-destinations','booking-views','guest-details','road-lines','route-map']
  .map(name => read('js/' + name + '.js')).join('\n');

const api = vm.runInNewContext(read('vendor/libphonenumber-min.js') + '\n' + source + `
  ({transferDestinations,publishedRoutes,featuredRoutes,homeTransfers,transferHref,transferFolder,makeService,
    serviceOptions,serviceQuote,applyBookingChoices,addTransferChoices,attachTransferPages,
    suggestedServices,guestContactLines,guestPhone,bookingConfig,routeGallery,roadPath,transferStages,
    journeys,journeyHref,journeyPoints,journeyNote,sitePhrases})
`, {URLSearchParams,location:{search:''},document:{getElementById:() => null,querySelectorAll:() => []},matchMedia:() => ({}),
  sitePath:'../../',directoryIndex:'',collectionHref:kind => '../../' + kind + '/'});

test('each destination and route links to local pages, a photograph and its own bookable fare', () => {
  const keys = new Set();
  for (const [city,entry] of Object.entries(api.transferDestinations)) {
    const dir = 'private-transfers/from-' + city.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase() + '/';
    const html = read(dir + 'index.html');
    assert.ok(html.includes('data-origin="' + city + '"'));
    assert.ok(html.includes('images/' + entry.cover + '.webp'));
    const routes = api.publishedRoutes(city);
    const featured = api.featuredRoutes(city,routes);
    assert.deepEqual(featured.map(route => route.slug),entry.popular);
    for (const route of routes) {
      const url = new URL(api.transferHref(route),'https://example.test/' + dir);
      assert.equal(url.pathname,'/private-transfers/' + api.transferFolder(route) + '/');
      assert.equal(url.search,'');
      const page = read(url.pathname.slice(1) + 'index.html');
      assert.ok(page.includes('data-route="' + route.slug + '"'),route.slug);
      route.story = JSON.parse(page.match(/id="route-content">([^]*?)<\/script>/)[1]);
      assert.ok(route.story.journey.length >= 2 && route.story.questions.length,route.slug);
      assert.ok(!keys.has(route.slug),route.slug);
      keys.add(route.slug);
      assert.ok(fs.existsSync(path.join(__dirname,'../images',route.image + '.webp')),route.image);
      const photos = api.routeGallery(route);
      assert.ok(new Set(photos).size >= 2,route.slug);
      assert.deepEqual(photos,route.story.gallery);
      assert.equal(api.routeGallery({...route,story:null})[0],route.image);
      assert.notEqual(photos[0],photos[1],route.slug);
      for (const photo of photos) assert.ok(fs.existsSync(path.join(__dirname,'../images',photo + '.webp')),photo);
      const service = api.makeService({from:route.from,to:route.to});
      service.route = route.stop || 'direct';
      const quote = api.serviceQuote(service,0);
      assert.equal(quote.option.id,service.route,route.slug);
      assert.equal(quote.total,route.fares[0],route.slug);
      assert.equal(quote.minutes,route.minutes,route.slug);
    }
  }
  assert.equal(keys.size,135);
});

test('the route guide keeps translated instructions and uses English for new stops', () => {
  for (const city of Object.keys(api.transferDestinations)) {
    for (const route of api.publishedRoutes(city)) {
      const service = api.makeService({from:route.from,to:route.to});
      service.route = route.stop || 'direct';
      const quote = api.serviceQuote(service,0);
      const stages = api.transferStages(service,quote);
      assert.deepEqual(Array.from(stages,stage => stage[0]),[route.from,...quote.points,route.to],route.slug);
      for (const [place,note] of stages) {
        assert.ok(note,route.slug);
        if (route.slug === 'sibenik-to-split-via-trogir' && place === 'Trogir') {
          assert.equal(note,'Take two hours to explore the old town and waterfront.');
          continue;
        }
        const translations = api.sitePhrases.get(note);
        assert.ok(translations?.[0] && translations[1],note);
      }
      if (route.from.endsWith(' Airport')) assert.match(stages[0][1],/arrivals hall/);
      if (route.to.endsWith(' Airport')) assert.match(stages.at(-1)[1],/departures/);
    }
  }
});

test('live fares exclude sample pickup offers and still discount subsequent services', () => {
  const service = api.makeService({from:'Dubrovnik',to:'Split',date:'2027-06-15',time:'13:00'});
  const first = api.serviceQuote(service,0);
  assert.equal(first.pickups.length,0);
  assert.equal(first.total,380);
  assert.equal(api.serviceQuote(service,1).total,361);
});

test('the guide omits the unselected stop when the guest only visits the castle or cave', () => {
  const service = api.makeService({from:'Rovinj',to:'Ljubljana'});
  service.route = 'postojna';
  for (const [extra,place] of [['cave','Postojna'],['castle','Predjama']]) {
    service.quantities = {[extra]:1};
    const stages = api.transferStages(service,api.serviceQuote(service,0));
    assert.deepEqual(Array.from(stages,stage => stage[0]),['Rovinj',place,'Ljubljana']);
    assert.ok(stages[1][1].toLowerCase().includes(extra));
  }
});

test('journey links stay local and the itinerary includes the selected stops in travel order', () => {
  for (const trip of api.journeys) {
    const url = new URL(api.journeyHref(trip),'https://example.test/');
    assert.equal(url.origin,'https://example.test',trip.id);
    if (trip.kind === 'transfers') continue;
    assert.equal(url.pathname,'/' + trip.page);
    assert.ok(read(trip.page + 'index.html').includes('data-journey="' + trip.id + '"'));
    const points = api.journeyPoints(trip);
    assert.ok(points.length >= 3,trip.id);
    assert.equal(points[0],trip.from);
    assert.equal(points.at(-1),trip.to || trip.from);
    assert.ok(api.journeyNote(trip),trip.id);
  }
  const krka = api.journeys.find(trip => trip.id === 'krka');
  const visit = krka.extras.find(extra => extra.id === 'sibenik');
  assert.deepEqual(Array.from(api.journeyPoints(krka,visit.points)),['Split','Krka','Šibenik','Split']);
});

test('the first six Dubrovnik transfers distinguish airport pick-ups from city pick-ups', () => {
  const rows = api.featuredRoutes('Dubrovnik',api.publishedRoutes('Dubrovnik'));
  assert.deepEqual(Array.from(rows,r => [r.name,r.fares[0]]),[
    ['Dubrovnik to Split',380],['Dubrovnik Airport to Split',540],['Dubrovnik to Kotor',430],
    ['Dubrovnik to Trogir',480],['Dubrovnik to Zadar',580],['Dubrovnik Airport to Dubrovnik',75]
  ]);
});

test('homepage transfers use the configured order, full names, prices and route pages', () => {
  const featured = api.homeTransfers();
  assert.deepEqual(featured.map(route => route.id),api.bookingConfig.homeTransfers);
  assert.equal(featured.length,8);
  assert.equal(new Set(featured.map(route => route.images[0])).size,8);
  assert.equal(featured[0].title,'Dubrovnik to Split');
  assert.equal(featured[0].fares[0],380);
  assert.equal(featured[1].title,'Split to Dubrovnik via Ston');
  for (const route of featured) assert.equal(route.page,api.transferHref(route));
});

test('disabled variants leave both the landing page and the list of featured routes', () => {
  const key = 'Dubrovnik|Split';
  const original = api.bookingConfig.routes[key];
  try {
    api.bookingConfig.routes[key] = ['ston'];
    const rows = api.publishedRoutes('Dubrovnik');
    assert.deepEqual(Array.from(rows.filter(r => r.from === 'Dubrovnik' && r.to === 'Split'),r => r.name),
      ['Dubrovnik to Split via Ston']);
    assert.ok(!api.featuredRoutes('Dubrovnik',rows).some(r => r.slug === 'dubrovnik-to-split'));
    assert.ok(!api.homeTransfers().some(route => route.id === 'dubrovnik-to-split'));
  } finally {
    api.bookingConfig.routes[key] = original;
  }
});

test('chosen vehicle and per-person quantities pass through to the itinerary, bounded by capacity', () => {
  const service = api.makeService({from:'Dubrovnik',to:'Split',guests:2,luggage:3});
  service.route = 'ston';
  const option = api.serviceOptions(service).find(o => o.id === 'ston');
  api.applyBookingChoices(service,option,new URLSearchParams('vehicle=0&extra=wine&qty-wine=1&extra=oysters&qty-oysters=99'));
  assert.equal(api.serviceQuote(service,0).vehicle,2);
  assert.equal(service.quantities.wine,1);
  assert.equal(service.quantities.oysters,2);
  assert.equal(api.serviceQuote(service,0).total,670);
  api.applyBookingChoices(service,option,new URLSearchParams('vehicle=3'));
  assert.equal(api.serviceQuote(service,0).vehicle,3);
  assert.equal(api.serviceQuote(service,0).total,710);
  assert.ok(api.suggestedServices([service]).some(s => s.suggestion === 'return'));
});

test('lead traveller, country code, business details and special requests are consistent in the review', () => {
  const values = {guestName:'Example',surname:'Guest',phoneCountry:'HR',phone:'091 234 5678',email:'guest@example.com',
    addresses:'Split',notes:'Child seat',companyName:'Example',taxId:'TEST1',billingAddress:'Test 1, Split'};
  const fields = Object.fromEntries(Object.entries(values).map(([name,value]) => [name,{value}]));
  fields.invoice = {checked:true};
  const text = api.guestContactLines(fields).join('\n');
  for (const fragment of ['Example Guest','+385 91 234 5678','Business invoice requested','TEST1','Child seat']) {
    assert.ok(text.includes(fragment),fragment);
  }
  fields.invoice.checked = false;
  fields.phone.value = '';
  assert.ok(!api.guestContactLines(fields).join('\n').includes('TEST1'));
  assert.equal(api.guestPhone(fields),'');
  fields.phone.value = '+44 20 7946 0000';
  assert.equal(api.guestPhone(fields),'+44 20 7946 0000');
  fields.phone.value = 'abc';
  assert.equal(api.guestPhone(fields),null);
});

test('opening a published itinerary from booking and coming back preserves the fare and selected experiences', () => {
  const service = api.makeService({from:'Dubrovnik',to:'Split',date:'2027-06-15',time:'13:00',guests:3,luggage:2});
  Object.assign(service,{route:'ston',preferred:1,quantities:{oysters:2,wine:1}});
  const options = api.serviceOptions(service);
  api.attachTransferPages(service,options);
  const ston = options.find(o => o.id === 'ston');
  const link = new URL(ston.page,'https://example.test/booking.html');
  assert.equal(link.pathname,'/private-transfers/dubrovnik-to-split-via-ston/');
  assert.equal(options.find(o => o.id === 'custom').page,undefined);
  api.addTransferChoices(link.searchParams,service,api.serviceQuote(service,0).vehicle);
  const params = link.searchParams;
  assert.equal(params.get('date'),'2027-06-15');
  assert.equal(params.get('time'),'13:00');
  const restored = api.makeService({from:service.from,to:service.to,
    guests:Number(params.get('guests')),luggage:Number(params.get('luggage'))});
  restored.route = 'ston';
  api.applyBookingChoices(restored,ston,params);
  assert.equal(restored.preferred,1);
  assert.deepEqual({...restored.quantities},{oysters:2,wine:1});
  assert.equal(api.serviceQuote(restored,0).total,api.serviceQuote(service,0).total);
});

test('road previews follow road geometry in both directions and skip unknown locations', () => {
  const outbound = api.roadPath('Dubrovnik','Split');
  const reverse = api.roadPath('Split','Dubrovnik');
  assert.ok(outbound.length > 10);
  assert.deepEqual(outbound.slice().reverse(),reverse);
  assert.ok(api.roadPath('Ston','Split').length > 2);
  assert.equal(api.roadPath('Unknown hotel','Split'),null);
});
