// Run with node --test tests/transfers.test.js. No browser, network or npm setup required.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const files = ['shared','locations','journeys','transfer-routes','transfer-catalog','transfer-plan'];
const scripts = files.map(file => fs.readFileSync(path.join(__dirname,'../js',file + '.js'),'utf8'));
const window = {location:{},open(url) { this.link = url; }};
const document = {querySelectorAll:() => []};
const api = vm.runInNewContext(scripts.join('\n') + `
  ({bookingTransfers,transferOptions,transferQuote,transferTotal,transferDetails,
    returnTimeError,findTransferLocation,openEnquiry})
`, {window,document,money:value => '€' + value.toLocaleString('en-GB')});

function ride(start,end,id = 'direct',vehicle = 0,guests = 2,extras = []) {
  const option = api.transferOptions(start,end).find(entry => entry.id === id);
  return {start,end,via:option.stop?.name,...api.transferQuote(option,vehicle,guests,extras)};
}

test('published transfers have unique keys, known endpoints and all four vehicle fares', () => {
  const seen = new Set();
  for (const route of api.bookingTransfers) {
    const {from,to,stop,fares,minutes,distance} = route;
    const key = [from,to,stop].join('/');
    assert.ok(!seen.has(key),key);
    seen.add(key);
    assert.ok(api.findTransferLocation(from) && api.findTransferLocation(to),key);
    assert.ok(minutes > 0 && distance > 0 && fares.length === 4 && fares.every(n => n > 0),key);
    const option = api.transferOptions(from,to).find(item => item.id === (stop || 'direct'));
    assert.equal(option.fares,fares,key);
    assert.equal(option.minutes,minutes,key);
    if (stop) assert.ok(option.stop && option.points.length,key);
  }
  assert.ok(seen.size >= 135);
});

test('directional prices win over the reverse fallback and airport codes stay distinct', () => {
  assert.equal(ride('Split','Rovinj').total,660);
  assert.equal(ride('Rovinj','Split').total,670);
  assert.equal(ride('Rovinj','Zagreb').total,460);
  assert.equal(ride('Zagreb','Rovinj').total,480);
  assert.equal(ride('Split Airport (SPU)','Split').total,75);
  assert.equal(ride('Dubrovnik','SPU').total,540);
  assert.equal(ride('Dubrovnik','Split').total,380);
  assert.equal(ride('sibenik','Split','trogir').total,250);
  assert.equal(ride('Split','Šibenik','trogir').total,250);
});

test('different sightseeing options come before a repeat stop', () => {
  const options = api.transferOptions('Dubrovnik','Split','ston');
  assert.equal(options.map(option => option.id).join(','),'direct,mostar,ston,custom');
  assert.equal(api.transferOptions('Split','Split Airport').length,2);
});

test('prices combine independent routes, people, vehicles and only applicable extras', () => {
  const first = ride('Split','Dubrovnik');
  const second = ride('Dubrovnik','Split','ston');
  assert.equal(api.transferTotal([first,second]),820);
  const added = ride('Dubrovnik','Split','ston',0,2,['wine','oysters','wine','guide']);
  assert.equal(api.transferTotal([first,added]),1040);
  assert.equal(added.minutes,480);
  assert.equal(ride('Dubrovnik','Split','ston',2,4,['wine','hour']).total,760);
  assert.equal(ride('Split','Dubrovnik','mostar',2,4,['kravice']).total,680);
  assert.equal(ride('Split','Dubrovnik','ston',0,2,['lunch']).total,440);
});

test('manual routes and unpriced requests never use a partial total', () => {
  const known = ride('Split','Dubrovnik');
  for (const other of [
    ride('Dubrovnik','Split','custom'),
    ride('Hotel, Split','Dubrovnik','ston'),
    ride('My address','Other address'),
    ride('Split','Zagreb','plitvice',0,2,['guide'])
  ]) assert.equal(api.transferTotal([known,other]),null);
});

test('return dates respect the outward duration, including after midnight', () => {
  const date = '2027-06-15', next = '2027-06-16';
  assert.ok(api.returnTimeError(next,'',180,date,''));
  assert.ok(api.returnTimeError(date,'09:00',300,date,'13:59'));
  assert.equal(api.returnTimeError(date,'09:00',300,date,'14:00'),'');
  assert.ok(api.returnTimeError(date,'22:00',300,next,'02:59'));
  assert.equal(api.returnTimeError(date,'22:00',300,next,'03:00'),'');
  assert.equal(api.returnTimeError(date,'',300,date,''),'');
});

test('email and WhatsApp drafts preserve both dates, route choices and the quoted extras', () => {
  const first = {...ride('Split','Dubrovnik'),date:'2027-06-15',time:'09:15'};
  const second = {...ride('Dubrovnik','Split','ston',0,2,['wine']),date:'2027-06-18',time:'10:30'};
  const message = api.transferDetails([first,second]).map(item => item.join(': ')).join('\n');
  assert.match(message,/Outward transfer: Split → Dubrovnik\nRoute: Direct\nDate: 15 Jun 2027\nPreferred pick-up time: 09:15/);
  assert.match(message,/Return transfer: Dubrovnik → Split\nRoute: Via Ston\nDate: 18 Jun 2027\nPreferred pick-up time: 10:30/);
  assert.match(message,/Wine tasting on Pelješac \(€100\)\nEstimated total: From €920/);
  api.openEnquiry(true,'Your transfers',message);
  api.openEnquiry(false,'Your transfers',message);
  assert.equal(new URL(window.link).searchParams.get('text'),message);
  assert.equal(new URL(window.location.href).searchParams.get('body'),message);
  assert.doesNotMatch(api.transferDetails([first]).flat().join(' '),/Return transfer|Pelješac/);
});
