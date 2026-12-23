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
  partyTotals,partySummary,addTransferChoices,
  bookingConfig,journeys,makeService,serviceOptions,serviceQuote,suggestedServices,returnFares,
  isDeparture,itineraryError,transferTotal,requestMessage,itemView,offerView,descriptionView,suggestionView,firstPickupView
} = vm.runInNewContext(source + `
  ({partyTotals,partySummary,addTransferChoices,bookingConfig,journeys,makeService,serviceOptions,serviceQuote,suggestedServices,returnFares,
    isDeparture,itineraryError,transferTotal,requestMessage,itemView,offerView,descriptionView,suggestionView,firstPickupView})
`,{URLSearchParams,location:{search:'?demo=1'},document:{getElementById:() => null,querySelectorAll:() => []},matchMedia:() => ({})});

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

test('Split to Dubrovnik ends suggestions with fixed and flexible fares for each priced return', () => {
  const outbound = makeService({from:'Split',to:'Dubrovnik',date:'2027-06-14',time:'09:00'});
  const services = suggestedServices([outbound]);
  const back = services.at(-1);
  assert.equal(services.map(service => service.suggestion).join(','),'elaphiti,airport,transfer,return');
  assert.equal(back.suggestion,'return');
  assert.equal(back.date,'2027-06-15');
  const html = suggestionView(back,0,1);
  for (const [id,label,price,fixed] of [['direct','direct transfer',361,285],['ston','via Ston',418,330],['mostar','via Mostar',513,405]]) {
    assert.ok(html.includes('data-return-route="' + id + '" data-return-time="13:00"'));
    assert.ok(html.includes('Dubrovnik to Split ' + label));
    assert.ok(html.includes('€' + price));
    assert.equal(serviceQuote({...back,route:id},1).total,price);
    assert.equal(serviceQuote({...back,route:id,time:'13:00'},1).total,fixed);
  }
  assert.equal(html.match(/data-return-route="direct"/g).length,2);
  assert.match(html,/data-return-time="13:00"[^]*Fixed pick-up[^]*€285[^]*25% off/);
  assert.match(html,/Flexible pick-up[^]*€361[^]*5% off/);
  assert.match(html,/name="returnDate"[^>]*value="2027-06-15"/);
  assert.match(offerView(back,serviceOptions(back)[0],1),/Save 25% at 13:00/);
  assert.equal(serviceQuote({...back,time:'13:00'},1).total,285);
  assert.equal(serviceQuote({...back,time:'13:01'},1).total,361);
  const later = suggestion([{...outbound,date:'2027-06-15'}],'return');
  assert.doesNotMatch(suggestionView(later,0,1),/25% off/);
});

test('return stays last after other services, respects dashboard exclusions and keeps the remaining order', () => {
  const cart = [direct()];
  cart.push(suggestion(cart,'krka'));
  const order = Split => suggestedServices(cart,{...bookingConfig,suggestions:{Split}}).map(s => s.suggestion).join(',');
  assert.equal(order(['return','transfer','plitvice-day','airport']),'transfer,plitvice-day,airport,return');
  assert.equal(order(['transfer','airport']),'transfer,airport');
  assert.equal(order(['return']),'return');
});

test('the €430 van gets 25% only at 13:00 and 5% for a flexible return, including edits', () => {
  const outward = makeService({from:'Split',to:'Dubrovnik',date:'2026-12-20',luggage:3,time:'09:00'});
  const back = suggestion([outward],'return');
  const html = suggestionView(back,3,1,outward);
  assert.match(html,/€322.50/);
  assert.match(html,/€408.50/);
  assert.match(html,/€475/);
  assert.match(html,/€570/);
  const quote = changes => serviceQuote({...back,time:'13:00',...changes},1);
  assert.equal(quote().percent,25);
  assert.equal(quote().total,322.5);
  for (const time of ['','12:59','13:01','14:00']) assert.equal(quote({time}).total,408.5);
  assert.equal(quote({route:'ston'}).total,375);
  assert.equal(quote({route:'mostar'}).total,450);
  for (const change of [{preferred:3},{date:'2026-12-22'}]) assert.equal(quote(change).percent,5);
  assert.equal(transferTotal([serviceQuote(outward,0),quote()]),752.5);
});

test('multiple fixed return times are unique, feasible, and compete with the flexible discount', () => {
  const outward = makeService({from:'Split',to:'Dubrovnik',date:'2027-06-14',time:'11:00'});
  const back = suggestion([outward],'return');
  const arrival = bookingConfig.arrivals[0];
  const config = {...bookingConfig,arrivals:[
    {...arrival,pickup:'15:45',percent:30},arrival,{...arrival,pickup:'13:00',percent:15},
    {...arrival,pickup:'12:59'},{...arrival,pickup:'16:00',percent:4},
    {...arrival,pickup:'17:00',vehicle:1},{...arrival,end:'23:30'}
  ]};
  const fares = (previous,settings = config) => returnFares(back,1,serviceOptions(back)[0],previous,settings)
    .map(({time,quote}) => time + '/' + quote.total).join(',');
  assert.equal(fares(outward),'13:00/285,15:45/266,/361');
  assert.equal(fares({...outward,date:back.date}),'15:45/266,/361');
  assert.equal(fares(outward,{...config,additionalServicePercent:35}),'/247');
  assert.equal(fares(outward,{...config,arrivals:[]}),'/361');
});

test('first transfer shows both fares even when the exact discounted time is selected', () => {
  for (const time of ['','12:59','13:00','13:01','13:30','23:59']) {
    const ride = direct({time});
    const quote = serviceQuote(ride,0);
    const fixed = time === '13:00';
    assert.equal(quote.total,fixed ? 285 : 380);
    assert.equal(quote.percent,fixed ? 25 : 0);
    assert.equal(quote.saving,fixed ? 95 : 0);
    const view = firstPickupView(ride,quote);
    assert.match(view,/13:00<\/span>[^]*€285[^]*25% off/);
    assert.match(view,/Other times[^]*€380[^]*Regular fare/);
    assert.equal(view.match(/aria-pressed="true"/g).length,1);
    assert.equal(view.match(/aria-pressed="true"[^>]+data-pickup="([^"]*)"/)[1],fixed ? '13:00' : '');
  }
});

test('dashboard pick-ups for the first ride can have multiple times with different rates and paid extras', () => {
  const row = {...bookingConfig.arrivals[0],route:'ston'};
  const config = {...bookingConfig,arrivals:[
    {...row,pickup:'15:45',percent:20},{...row,pickup:'13:10',percent:25},
    {...row,pickup:'13:10',percent:15},{...row,pickup:'12:59'},{...row,pickup:'14:30',percent:0}
  ]};
  const ride = direct({route:'ston',time:'13:10',quantities:{wine:1}});
  const quote = time => serviceQuote({...ride,time},0,undefined,undefined,config);
  const view = firstPickupView(ride,quote(ride.time));
  assert.equal(view.match(/class="pickup-fare"/g).length,3);
  assert.match(view,/13:10[^]*€330[^]*25% off[^]*15:45[^]*€352[^]*20% off[^]*Other times[^]*€440/);
  assert.equal(quote('13:10').total,380);
  assert.equal(quote('15:45').total,402);
  assert.equal(quote('13:11').total,490);
  assert.equal(firstPickupView(ride,serviceQuote(ride,0,undefined,undefined,{...config,arrivals:[]})),'');
});

test('the first ride offers the returning car on every priced variant unless limited to a specific one', () => {
  const restricted = {...bookingConfig,arrivals:[{...bookingConfig.arrivals[0],route:'direct'}]};
  for (const [route,regular,fixed] of [['direct',380,285],['ston',440,330],['mostar',540,405]]) {
    const ride = direct({route});
    const quote = serviceQuote(ride,0);
    assert.equal(quote.total,fixed);
    assert.equal(serviceQuote({...ride,time:'13:01'},0).total,regular);
    const view = firstPickupView(ride,quote);
    assert.ok(view.includes('€' + fixed) && view.includes('€' + regular));
    assert.equal(serviceQuote(ride,0,undefined,undefined,restricted).percent,route === 'direct' ? 25 : 0);
    assert.equal(serviceQuote(ride,1,undefined,undefined,restricted).percent,route === 'direct' ? 25 : 5);
  }
  assert.equal(serviceQuote(direct({route:'custom'}),0).pickups.length,0);
});

test('the previous drive must match the day, reverse direction, vehicle and turnaround time', () => {
  const ordinary = serviceQuote(direct({time:'12:59'}),0);
  assert.equal(ordinary.total,380);
  assert.equal(ordinary.pickups[0].start,'13:00');
  for (const change of [{date:'2027-06-16'},{to:'Split Airport'},
    {luggage:3},{preferred:1},{from:'Split',to:'Dubrovnik'}]) {
    const quote = serviceQuote(direct(change),0);
    assert.equal(quote.percent,0);
    assert.equal(quote.saving,0);
    assert.equal(firstPickupView(direct(change),quote),'');
  }
  const config = {...bookingConfig,turnaroundMinutes:30,
    arrivals:[{...bookingConfig.arrivals[0],until:'12:45',percent:30}]};
  const quote = time => serviceQuote(direct({time}),0,undefined,undefined,config);
  assert.equal(quote('12:29').pickups[0].start,'12:30');
  assert.equal(quote('12:30').total,266);
  assert.equal(quote('12:31').total,380);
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

test('one bag set per traveller, additional sets and a shared total respect vehicle capacity', () => {
  const two = partyTotals(2,0,0,false,true);
  assert.equal(two.luggage,2);
  assert.equal(two.maxSets,5);
  const family = partyTotals(2,1,1,false,true);
  assert.equal(family.guests,3);
  assert.equal(family.luggage,4);
  assert.equal(family.maxAdults,5);
  assert.equal(family.maxChildren,4);
  assert.equal(family.maxSets,4);
  const shared = partyTotals(2,1,2,true,true);
  assert.equal(shared.luggage,2);
  assert.equal(shared.maxSets,7);
  assert.equal(serviceQuote(direct(family),0).vehicle,2);
  assert.equal(serviceQuote(direct(shared),0).vehicle,0);
  assert.equal(partyTotals(1,6,0,false,true).maxSets,0);
  assert.equal(partyTotals(2,0,0,true,true).luggage,0);
  assert.equal(partyTotals(10,4,0,false,false).maxAdults,995);
});

test('children stay included in the passenger total through details, add-ons and the return', () => {
  const ride = direct({guests:3,children:1,luggage:4});
  const params = new URLSearchParams();
  addTransferChoices(params,ride,2);
  assert.equal(params.get('guests'),'3');
  assert.equal(params.get('children'),'1');
  assert.equal(params.get('luggage'),'4');
  assert.equal(partySummary(ride.guests,ride.children),'2 adults, 1 child');
  const day = suggestion([ride],'krka');
  assert.equal(day.children,1);
  const back = suggestion([ride,day],'return');
  assert.equal(back.children,1);
  assert.equal(back.guests,3);
  assert.equal(back.luggage,4);
  assert.equal(makeService({guests:3,children:3}).children,0);
  assert.equal(makeService({guests:2,children:-1}).children,0);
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
  const quote = serviceQuote({...ride,time:'14:00'},1);
  assert.equal(quote.net,418);
  assert.equal(quote.total,578);
  assert.equal(serviceQuote(ride,1).net,330);
  assert.equal(serviceQuote(ride,1).total,490);
  assert.equal(quote.minutes,480);
  assert.equal(quote.extras.map(e => e.quantity).join(','),'1,2');
  const other = serviceOptions(ride).find(option => option.id === 'mostar');
  assert.equal(serviceQuote({...ride,quantities:{hour:1}},1,other).minutes,other.minutes);
  ride.guests = 1;
  assert.equal(serviceQuote({...ride,time:'14:00'},1).total,528);
  assert.equal(serviceQuote(ride,1).total,440);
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

test('a single ride uses the summary total once and shows the fare breakdown when needed', () => {
  const ride = makeService({from:'Split Airport',to:'Split'});
  const quote = serviceQuote(ride,0);
  const item = itemView(ride,quote,0,false,true,false);
  assert.match(item,/Standard car/);
  assert.doesNotMatch(item,/€/);
  assert.match(itemView(ride,quote,0,false,true,true),/€75/);
  const trip = direct({route:'ston',quantities:{wine:1}});
  const view = itemView(trip,serviceQuote(trip,0),0,false,true,false);
  assert.match(view,/€440/);
  assert.match(view,/€50/);
  assert.doesNotMatch(view,/€490/);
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
    'Pick-up offer (25%) −€110','Estimated total: €922.75','Bank transfer','Example Guest','Window seat']) assert.ok(body.includes(value),value);
});

test('tailored travel keeps ordered ideas, optional dates and a single unpriced request', () => {
  const trip = makeService({tailored:true,from:'Split',to:'Dubrovnik'});
  trip.ideas.duration = '4–6 days';
  trip.ideas.interests.push('Nature','Food & wine');
  trip.ideas.places.push('Split','Krka','Ston','Dubrovnik');
  const quote = serviceQuote(trip,0);
  assert.equal(quote.total,null);
  assert.deepEqual([...quote.points],['Split','Krka','Ston','Dubrovnik']);
  assert.equal(suggestedServices([trip]).length,0);
  assert.equal(makeService({tailored:true}).ideas.places.length,0);
  const fields = Object.fromEntries(Object.entries({method:'Bank transfer',guestName:'Guest',phone:'',email:'',addresses:'',notes:'A slow lunch'})
    .map(([key,value]) => [key,{value}]));
  const view = itemView(trip,quote,0,true,false,false);
  const message = requestMessage([trip],fields);
  for (const phrase of ['Flexible dates · 4–6 days','Split → Krka → Ston → Dubrovnik','Nature','Please suggest hotels']) {
    assert.ok(view.includes(phrase),phrase);
    assert.ok(message.includes(phrase),phrase);
  }
  assert.ok(message.includes('Food & wine'));
  assert.ok(message.includes('A slow lunch'));
  assert.doesNotMatch(message,/Split → Split|Dubrovnik → Dubrovnik|Standard car|Base price|Subtotal/);
  trip.ideas.places.push('<b>Guest suggestion</b>');
  assert.ok(itemView(trip,quote,0,true,false,false).includes('&lt;b&gt;Guest suggestion&lt;/b&gt;'));
});

test('picking a total number of bags keeps that choice independent of group size', () => {
  assert.equal(partyTotals(2,2,1,true,true).luggage,1);
  assert.equal(partyTotals(2,0,0,true,true).luggage,0);
  const light = serviceQuote(direct({time:'17:30',luggage:2}),0);
  const heavy = serviceQuote(direct({time:'17:30',luggage:3}),0);
  assert.equal(light.vehicle,0);
  assert.equal(heavy.vehicle,2);
  assert.ok(heavy.total > light.total);
});
