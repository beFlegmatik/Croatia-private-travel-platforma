// Run with node --test tests/*.test.js. These scripts also run directly in the browser.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = ['shared','locations','journeys','transfer-routes','transfer-catalog','transfer-picker',
  'transfer','booking-config','transfer-plan','booking-views']
  .map(name => fs.readFileSync(path.join(__dirname,'../js/' + name + '.js'),'utf8')).join('\n');
const {
  bookingConfig,journeys,makeService,serviceOptions,serviceQuote,suggestedServices,
  isDeparture,itineraryError,transferTotal,requestMessage,itemView,offerView,descriptionView,suggestionView
} = vm.runInNewContext(source + `
  ({bookingConfig,journeys,makeService,serviceOptions,serviceQuote,suggestedServices,
    isDeparture,itineraryError,transferTotal,requestMessage,itemView,offerView,descriptionView,suggestionView})
`,{document:{getElementById:() => null,querySelectorAll:() => []},matchMedia:() => ({})});

function direct(overrides = {}) {
  return {...makeService({from:'Dubrovnik',to:'Split',date:'2027-06-15',time:'13:00'}),...overrides};
}
function suggestion(cart,id) {
  return suggestedServices(cart).find(s => s.suggestion === id);
}

test('the full directional route name appears on cards, details, and the itinerary', () => {
  const trip = journeys.find(t => t.id === 'ston');
  assert.equal(trip.title,'Split to Dubrovnik via Ston');
  for (const service of [makeService({trip}),direct({route:'ston'})]) {
    const name = service.from + ' to ' + service.to + ' via Ston';
    const quote = serviceQuote(service,0);
    assert.ok(offerView(service,quote.option,0).includes('>' + name + '</span>'));
    assert.ok(descriptionView(service,quote.option,quote).includes('>' + name + '</h2>'));
    assert.ok(itemView(service,quote,0,true,false,false).includes('>' + name + '</h3>'));
  }
  const address = direct({from:'Hotel <test>, Dubrovnik'});
  const html = offerView(address,serviceQuote(address,0).option,0);
  assert.match(html,/Hotel &lt;test&gt;, Dubrovnik to Split direct transfer/);
});

test('every transfer card has independent actions for its own route, even when unselected', () => {
  const outbound = direct({from:'Split',to:'Dubrovnik',route:'ston',quantities:{wine:1}});
  const back = suggestion([outbound],'return');
  for (const [index,service] of [outbound,back].entries()) {
    for (const option of serviceOptions(service)) {
      const card = offerView(service,option,index);
      for (const [action,text] of [['book','Book now'],['next','Next step']]) {
        const button = card.match(new RegExp('<button[^>]*data-offer-action="' + action + '"[^>]*>'))?.[0];
        assert.ok(button?.includes('data-route="' + option.id + '"'));
        assert.ok(card.includes('>' + text));
      }
      if (index === 0 && option.id === 'ston') assert.match(card,/With extras <b>€490/);
      if (option.id === 'direct') assert.doesNotMatch(card,/With extras/);
      const editing = offerView(service,option,index,true);
      assert.match(editing,/Save changes/);
      assert.doesNotMatch(editing,/data-offer-action="(book|next)"/);
    }
  }
  const ston = direct({route:'ston'});
  const nonSelected = offerView(ston,serviceOptions(ston)[0],0);
  assert.match(nonSelected,/25% off this route/);
  assert.doesNotMatch(nonSelected,/offer applied/);
  const excursion = suggestion([direct()],'krka');
  assert.doesNotMatch(offerView(excursion,excursion.trip,1),/data-offer-action/);
});

test('Split to Dubrovnik immediately offers all three discounted returns with an optional cheaper pick-up', () => {
  const outbound = makeService({from:'Split',to:'Dubrovnik',date:'2027-06-14',time:'09:00'});
  const back = suggestedServices([outbound])[0];
  assert.equal(back.suggestion,'return');
  assert.equal(back.date,'2027-06-15');
  const html = suggestionView(back,0,1);
  for (const [id,label,price] of [['direct','direct transfer',361],['ston','via Ston',418],['mostar','via Mostar &amp; Blagaj',513]]) {
    assert.ok(html.includes('data-return-route="' + id + '"'));
    assert.ok(html.includes('Dubrovnik to Split ' + label));
    assert.ok(html.includes('€' + price));
    assert.equal(serviceQuote({...back,route:id},1).total,price);
  }
  assert.match(html,/25% off from 13:00 · €285/);
  assert.equal(serviceQuote({...back,time:'13:00'},1).total,285);
  const later = suggestion([{...outbound,date:'2027-06-15'}],'return');
  assert.doesNotMatch(suggestionView(later,0,1),/25% off/);
});

test('the previous drive must match the day, reverse route, vehicle, stop and turnaround time', () => {
  const ordinary = serviceQuote(direct({time:'12:59'}),0);
  assert.equal(ordinary.total,380);
  assert.equal(ordinary.offer.start,'13:00');
  for (const time of ['13:00','13:30','23:59']) assert.equal(serviceQuote(direct({time}),0).total,285);
  for (const change of [{time:''},{date:'2027-06-16'},{to:'Split Airport'},{route:'ston'},
    {preferred:1},{from:'Split',to:'Dubrovnik'}]) {
    const quote = serviceQuote(direct(change),0);
    assert.equal(quote.percent,0);
    assert.equal(quote.saving,0);
  }
  const config = {...bookingConfig,turnaroundMinutes:30,
    arrivals:[{...bookingConfig.arrivals[0],until:'12:45',percent:30}]};
  const quote = time => serviceQuote(direct({time}),0,undefined,undefined,config);
  assert.equal(quote('12:29').offer.start,'12:30');
  assert.equal(quote('12:30').total,266);
  assert.equal(quote('12:46').total,380);
});

test('each subsequent base fare gets the single best discount, even after reordering', () => {
  const first = direct({time:'11:00'});
  const extra = suggestion([first],'krka');
  const more = suggestion([first,extra],'plitvice-day');
  assert.equal(serviceQuote(first,0).total,380);
  assert.equal(serviceQuote(extra,1).total,351.50);
  assert.equal(serviceQuote(more,2).total,541.50);
  assert.equal(serviceQuote(extra,0).total,370);
  const twoDeals = serviceQuote(direct(),3);
  assert.equal(twoDeals.total,285);
  assert.equal(twoDeals.saving,95);
  assert.equal(twoDeals.percent,25);
  assert.equal(serviceQuote(direct(),1,undefined,undefined,{...bookingConfig,additionalServicePercent:40}).total,228);
  assert.equal(serviceQuote(direct({time:'12:00'}),1).total,361);
});

test('luggage and passengers trigger the right vehicle and its own rate', () => {
  const ride = direct();
  for (const [guests,luggage,vehicle,price] of [[2,2,0,285],[2,3,2,430],[4,2,2,430],[2,1,0,285]]) {
    Object.assign(ride,{guests,luggage});
    const quote = serviceQuote(ride,0);
    assert.equal(quote.vehicle,vehicle);
    assert.equal(quote.total,price);
  }
  assert.equal(serviceQuote(direct({preferred:3}),0).total,470);
  assert.equal(serviceQuote(direct({guests:8}),1).total,null);
});

test('Ston tastings have independent guest limits and each adds its duration only once', () => {
  const ride = direct({route:'ston',quantities:{oysters:1,wine:2,irrelevant:10}});
  const quote = serviceQuote(ride,1);
  assert.equal(quote.net,418);
  assert.equal(quote.total,578);
  assert.equal(quote.minutes,480);
  assert.equal(quote.extras.map(e => e.quantity).join(','),'1,2');
  const other = serviceOptions(ride).find(option => option.id === 'mostar');
  assert.equal(serviceQuote({...ride,quantities:{hour:1}},1,other).minutes,other.minutes);
  ride.guests = 1;
  assert.equal(serviceQuote(ride,1).total,528);
  ride.route = 'direct';
  assert.equal(serviceQuote(ride,1).extras.length,0);
});

test('a later trip cannot start in the middle of a multi-day itinerary', () => {
  const tour = makeService({trip:journeys.find(trip => trip.id === 'best'),date:'2027-06-15'});
  const airport = suggestion([tour],'airport');
  assert.equal(airport.date,'2027-06-22');
  assert.ok(itineraryError([tour,{...airport,date:'2027-06-16'}]));
  assert.equal(itineraryError([tour,airport]),'');
});

test('Krka and Plitvice repeat the suggestion step while retaining a configurable return route', () => {
  const cart = [direct({route:'ston'})];
  const krka = suggestion(cart,'krka');
  krka.quantities = {sibenik:1};
  assert.equal(serviceQuote(krka,1).total,471.50);
  assert.equal(serviceQuote(krka,1).minutes,480);
  cart.push(krka);
  assert.equal(suggestion(cart,'krka'),undefined);
  const lakes = suggestion(cart,'plitvice-day');
  lakes.quantities = {hour:2};
  assert.equal(serviceQuote(lakes,2).total,661.50);
  assert.equal(serviceQuote(lakes,2).minutes,660);
  cart.push(lakes);
  const reverse = suggestion(cart,'return');
  assert.equal(reverse.date,'2027-06-18');
  assert.equal(reverse.from,'Split');
  assert.equal(reverse.to,'Dubrovnik');
  assert.equal(serviceOptions(reverse).map(o => o.id).join(','),'direct,mostar,ston,custom');
  assert.equal(serviceOptions(reverse,{routes:{'Split|Dubrovnik':['ston','direct']}}).map(o => o.id).join(','),'ston,direct');
  reverse.time = '13:00';
  assert.equal(serviceQuote(reverse,3).total,285);
  assert.equal(itineraryError([...cart,reverse]),'');
  assert.ok(itineraryError([...cart,{...reverse,date:'2027-06-17'}]));
});

test('an arrival can trigger suggestions, a departure always ends them and receives its discount', () => {
  const inbound = direct({from:'Split Airport (SPU)',to:'Split'});
  assert.equal(isDeparture(inbound),false);
  assert.ok(suggestion([inbound],'krka'));
  assert.equal(suggestedServices([inbound]).filter(isDeparture).length,1);
  const last = suggestion([direct()],'airport');
  assert.equal(serviceQuote(last,1).total,71.25);
  assert.equal(isDeparture(last),true);
  assert.equal(suggestedServices([direct(),last]).length,0);
  assert.equal(isDeparture({...last,to:'SPU'}),true);
  assert.ok(itineraryError([last,direct()]));
});

test('custom stops and unpriced requests keep the final amount open', () => {
  const custom = direct({route:'custom',custom:'<i>Rural address</i>'});
  const quote = serviceQuote(custom,1);
  assert.equal(transferTotal([serviceQuote(direct(),0),quote]),null);
  const view = itemView(custom,quote,1,false,true,true);
  assert.doesNotMatch(view,/<i>Rural address/);
  assert.match(view,/&lt;i&gt;Rural address/);
  const trip = makeService({trip:journeys.find(t => t.id === 'best')});
  trip.quantities = {wine:2};
  assert.equal(serviceQuote(trip,0).extras[0].cost,90);
  assert.equal(serviceQuote(trip,0).total,null);
});

test('the enquiry draft includes each selected quantity, applied discount, guest and payment preference', () => {
  const cart = [direct({route:'ston',quantities:{wine:1,oysters:2}})];
  cart.push(suggestion(cart,'krka'));
  cart.push(suggestion(cart,'airport'));
  const values = {method:'Bank transfer',guestName:'Example Guest',email:'guest@example.com',phone:'',addresses:'Split',notes:'Window seat'};
  const fields = Object.fromEntries(Object.entries(values).map(([key,value]) => [key,{value}]));
  const body = requestMessage(cart,fields);
  for (const value of ['Oyster tasting in Mali Ston × 2 — €120','Wine tasting on Pelješac × 1 — €50',
    'Krka National Park','Additional service (5%) −€18.50','Additional service (5%) −€3.75',
    'Estimated total: €1,032.75','Bank transfer','Example Guest','Window seat']) assert.ok(body.includes(value),value);
});
