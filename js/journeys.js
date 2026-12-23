// Catalogue snapshot from croatia-tour-packages.com. Prices are starting amounts in EUR.
// Vehicle fares follow the booking order: standard car, E-Class, standard van, V-Class.
const categories = { tours: 'Multi-day tour', transfers: 'Private transfer', days: 'Day trip', boats: 'Boat tour' };
const journeys = [
  { id: 'timeless', kind: 'tours', title: 'Timeless Croatia', from: 'Zagreb', to: 'Zagreb', length: '10 days', images: ['dubrovnik-old-town', 'plitvice-boardwalk', 'split-riva'],
    copy: 'Follow the lake paths at Plitvice, walk the old streets of Split and Dubrovnik, then return north by way of Krka and Zadar.',
    path: 'tours/timeless-croatia-a-curated-private-experience-10-days-private-tour/' },
  { id: 'hvar', kind: 'boats', title: 'Hvar & the Pakleni Islands', from: 'Split', length: '9 hours', price: 1300, images: ['island-wake', 'hvar-harbour', 'bol-brac'],
    copy: 'Spend the morning exploring Hvar Town, then let your skipper find a sheltered bay in the Pakleni Islands for an afternoon swim.',
    path: 'croatia-private-boat-tours/from-split/hvar-and-pakleni-islands/' },
  { id: 'ston', kind: 'transfers', stop: 'ston', from: 'Split', to: 'Dubrovnik', via: 'Ston', minutes: 300, distance: 240, fares: [440, 480, 500, 540], images: ['coast-drive', 'ston-walls-aerial', 'oysters'],
    copy: 'Break the coastal drive with a walk beneath the walls of Ston. Ask us to leave time for oysters and a glass of local wine by the bay.',
    path: 'croatia-private-transfers/split-to-dubrovnik-via-ston/' },
  { id: 'krka', kind: 'days', distance: 190, title: 'Krka National Park', from: 'Split', length: '6 hours', minutes: 360, pickup: '08:00', fares: [370, 400, 430, 460], images: ['krka-waterfalls', 'skradin-krka', 'sibenik-cathedral'],
    copy: 'Set out from Split for the cascades at Skradinski Buk and follow the wooden paths through the park at your own pace.',
    path: 'croatia-private-day-trips/from-split/krka-national-park/',
    extras: [
      {id:'guide',name:'Private guide at Skradinski Buk',price:150,unit:'group'},
      {id:'sibenik',name:'Stop in Šibenik',price:120,minutes:120,points:['Krka','Šibenik']},
      {id:'hour',name:'One extra hour in the park',price:60,minutes:60}
    ] },
  { id: 'plitvice-day', kind: 'days', distance: 520, title: 'Plitvice Lakes', from: 'Split', length: '9 hours', minutes: 540, pickup: '08:00',
    fares: [570, 600, 630, 660], images: ['plitvice-lakes', 'plitvice-boardwalk', 'adriatic-coast-road'],
    copy: 'Follow your private guide along the boardwalks to the Great Waterfall and the turquoise waters of Lake Kozjak.',
    path: 'croatia-private-day-trips/from-split/plitvice-lakes/',
    extras: [
      {id:'hour',name:'Extra time at the lakes',price:60,unit:'hour',max:2,minutes:60},
      {id:'lunch',name:'An hour for lunch',price:60,minutes:60,note:'Meal paid locally'}
    ] },
  { id: 'pearls', kind: 'tours', title: 'Pearls of Dalmatia', from: 'Dubrovnik', to: 'Split', length: '9 days', images: ['korcula', 'hvar-harbour', 'split-peristyle'],
    copy: 'Travel from Dubrovnik to Split through Korčula and Hvar, with time for local wine, a private boat excursion and a day at Krka.',
    path: 'tours/pearls-of-dalmatia-a-private-journey-from-dubrovnik-to-split-9-days-private-tour/' },
  { id: 'alps', kind: 'tours', title: 'From the Adriatic to the Alps', from: 'Split', to: 'Zagreb', length: '10 days', images: ['bled-island', 'plitvice-boardwalk', 'hvar-harbour'],
    copy: 'Combine the islands and waterfalls of Croatia with Ljubljana, Lake Bled and Postojna Cave in Slovenia. Finish with a guided walk in Zagreb.',
    path: 'tours/from-the-adriatic-to-the-alps-croatia-slovenia-10-days-private-tour/' },
  { id: 'plitvice', kind: 'transfers', stop: 'plitvice', from: 'Split', to: 'Zagreb', via: 'Plitvice Lakes', minutes: 480, distance: 420, fares: [660, 700, 730, 770], images: ['plitvice-boardwalk', 'coast-drive', 'adriatic-coast-road'],
    copy: 'Turn your travel day into a visit to Plitvice. Your driver waits with your luggage while you walk between the lakes.',
    path: 'croatia-private-transfers/split-to-zagreb-via-plitvice-lakes/' },
  { id: 'mostar', kind: 'days', distance: 360, title: 'Mostar & Kravice Waterfalls', from: 'Split', minutes: 540, fares: [550, 580, 610, 640], images: ['mostar-bridge-day', 'coast-drive'],
    copy: 'Cross into Bosnia and Herzegovina to wander the old bazaar beside Mostar’s bridge and visit the falls at Kravice before returning to Split.',
    path: 'croatia-private-day-trips/from-split/mostar-and-kravice-waterfalls/' },
  { id: 'lagoon', kind: 'boats', title: 'Trogir, Blue Lagoon & Šolta', from: 'Split', length: '5 hours', price: 900, images: ['trogir-aerial', 'island-wake'],
    copy: 'A half day by speedboat with a stop among the stone lanes of Trogir, a swim in the Blue Lagoon and a visit to Šolta.',
    path: 'croatia-private-boat-tours/from-split/trogir-blue-lagoon-and-solta/' },
  { id: 'wine', kind: 'tours', title: 'Istria to Dubrovnik', from: 'Rovinj', to: 'Dubrovnik', length: '8 days', images: ['rovinj', 'wine-vineyard', 'oysters'],
    copy: 'Taste your way south from Istria. Leave room for truffles, olive oil, island cheese, local wines and oysters in Ston.',
    path: 'tours/croatia-food-and-wine-8-day-private-tour/' },
  { id: 'klis', kind: 'days', distance: 45, title: 'Klis Fortress, Salona & Split', from: 'Split', minutes: 330, fares: [570, 600, 620, 650], images: ['klis-fortress', 'split-peristyle', 'split-riva'],
    copy: 'Look down on Split from Klis Fortress, visit the remains of Roman Salona and finish in the heart of Diocletian’s Palace.',
    path: 'croatia-private-day-trips/from-split/klis-fortress-salona-and-split/' },
  // Sample day trips for the local catalogue. Their previews and bookings stay on this site.
  { id: 'trogir-day', kind: 'days', distance: 185, title: 'Trogir & Šibenik', from: 'Split', minutes: 420, pickup: '09:00',
    fares: [320, 350, 380, 410], images: ['trogir-aerial', 'trogir-kamerlengo', 'sibenik-cathedral'],
    copy: 'Start on the waterfront in Trogir, then follow the coast to Šibenik for lunch and a walk to the Cathedral of St James.',
    extras: [{id:'guide', name:'Private guide in Trogir', price:120, unit:'group'}] },
  { id: 'ston-day', kind: 'days', distance: 360, title: 'Ston & the Pelješac Peninsula', from: 'Split', minutes: 480, pickup: '08:30',
    fares: [450, 490, 520, 550], images: ['ston-walls-aerial', 'oysters', 'wine-vineyard'],
    copy: 'Walk the walls of Ston and visit the vineyards of Pelješac. Leave time for fresh oysters on the shore of Mali Ston Bay.',
    extras: [{id:'oysters',name:'Oyster tasting in Mali Ston',price:60,unit:'person'},
      {id:'wine',name:'Wine tasting on Pelješac',price:50,unit:'person'}] },
  { id: 'zadar-day', kind: 'days', distance: 320, title: 'Zadar & Skradin', from: 'Split', minutes: 480, pickup: '09:00',
    fares: [420, 460, 490, 530], images: ['zadar-forum', 'zadar-st-donatus', 'skradin-krka'],
    copy: 'Listen to the Sea Organ in Zadar and explore the Roman Forum. On the way back, pause for a riverside walk in Skradin.',
    extras: [{id:'guide',name:'Private guide in Zadar',price:120,unit:'group'}] },
  { id: 'dubrovnik-day', kind: 'days', distance: 460, title: 'Dubrovnik Old Town', from: 'Split', minutes: 720, pickup: '07:00',
    fares: [580, 620, 650, 690], images: ['dubrovnik-harbour', 'dubrovnik-old-town', 'dubrovnik-dusk'],
    copy: 'Cross the Pelješac Bridge on the way to Dubrovnik. Walk the city walls and explore the Old Port before the drive back to Split.',
    extras: [{id:'guide',name:'Private guide in Dubrovnik',price:150,unit:'group'}] },
  { id: 'elaphiti', kind: 'boats', title: 'The Elaphiti Islands', from: 'Dubrovnik', length: '8 hours', price: 1000, images: ['dubrovnik', 'island-wake', 'dubrovnik-harbour'],
    copy: 'Leave Dubrovnik by private boat and spend the day between Koločep, Lopud and Šipan, stopping for swims and a long island lunch.',
    path: 'croatia-private-boat-tours/from-dubrovnik/elaphiti-islands-full-day/' },
  { id: 'blagaj', kind: 'transfers', stop: 'mostar', from: 'Split', to: 'Dubrovnik', via: 'Mostar & Blagaj', minutes: 540, distance: 310, fares: [540, 580, 600, 640], images: ['mostar-bridge-day', 'dubrovnik-harbour'],
    copy: 'Take the inland route through Bosnia and Herzegovina. Explore Mostar and the spring at Blagaj on the way to Dubrovnik.',
    path: 'croatia-private-transfers/split-to-dubrovnik-via-mostar/' },
  { id: 'cave', kind: 'boats', title: 'Blue Cave & five islands', from: 'Split', length: '10 hours', price: 1400, images: ['island-wake', 'hvar-harbour'],
    copy: 'Set out early for the Blue Cave on Biševo. Your skipper plans the island stops around the sea conditions and the time you want in the water.',
    path: 'croatia-private-boat-tours/from-split/blue-cave-and-5-islands/' },
  { id: 'highlights', kind: 'tours', title: 'Croatia Highlights', from: 'Zagreb', to: 'Dubrovnik', length: '7 days', images: ['dubrovnik-dusk', 'trogir-aerial', 'plitvice-boardwalk'],
    copy: 'Travel from Zagreb to Dubrovnik with your own driver. Walk Plitvice’s boardwalks and discover Split, Trogir and Ston along the way.',
    path: 'tours/croatia-highlights-7-day-private-tour/' },
  { id: 'zadar', kind: 'transfers', stop: 'krka', from: 'Split', to: 'Zadar', via: 'Krka Waterfalls', minutes: 300, distance: 165, fares: [450, 490, 500, 540], images: ['skradin-krka', 'krka-waterfalls'],
    copy: 'Head north from Split and take a break at the waterfalls of Krka before continuing on to Zadar.',
    path: 'croatia-private-transfers/split-to-zadar-via-krka-waterfalls/' },
  { id: 'countries', kind: 'tours', title: 'Three countries in seven days', from: 'Split', to: 'Dubrovnik', length: '7 days', images: ['kotor-bay', 'mostar-bridge-day', 'dubrovnik-dusk'],
    copy: 'Pair Split and Dubrovnik with a night in Mostar and a day on the Bay of Kotor in Montenegro.',
    path: 'tours/croatia-bosnia-montenegro-7-day-private-tour/' },
  { id: 'rovinj', kind: 'transfers', stop: 'plitvice', from: 'Split', to: 'Rovinj', via: 'Plitvice Lakes', minutes: 630, distance: 560, fares: [700, 740, 760, 800], images: ['rovinj', 'plitvice-boardwalk'],
    copy: 'Drive from Dalmatia to the Istrian coast with a stop at Plitvice Lakes before arriving in Rovinj.',
    path: 'croatia-private-transfers/split-to-rovinj-via-plitvice-lakes/' },
  { id: 'parks', kind: 'tours', title: 'Croatia’s national parks', from: 'Zagreb', to: 'Split', length: '8 days', images: ['plitvice-boardwalk', 'krka-waterfalls'],
    copy: 'Explore four national parks in eight days, from the lakes of Plitvice and the islands of Kornati to the canyons of Paklenica and falls of Krka.',
    path: 'tours/croatia-national-parks-8-day-private-tour/' },
  { id: 'ljubljana', kind: 'transfers', stop: 'plitvice', from: 'Split', to: 'Ljubljana', via: 'Plitvice Lakes', minutes: 600, distance: 510, fares: [700, 740, 760, 800], images: ['adriatic-coast-road', 'plitvice-boardwalk'],
    copy: 'Leave the coast for the forest paths of Plitvice before travelling across the Slovenian border to Ljubljana.',
    path: 'croatia-private-transfers/split-to-ljubljana-via-plitvice-lakes/' },
  { id: 'grand', kind: 'tours', title: 'Croatia & Slovenia Grand Tour', from: 'Zagreb', to: 'Dubrovnik', length: '12 days', images: ['bled-island', 'dubrovnik', 'hvar-harbour'],
    copy: 'Give Croatia and Slovenia twelve days, travelling from Zagreb to the Adriatic and finishing in Dubrovnik.',
    path: 'tours/croatia-and-slovenia-12-day-private-tour/' },
  { id: 'best', kind: 'tours', title: 'Dubrovnik to Zagreb', from: 'Dubrovnik', to: 'Zagreb', length: '7 days', images: ['dubrovnik-harbour', 'split-riva', 'plitvice-boardwalk'],
    copy: 'Start in the walled city of Dubrovnik and work north through Croatia to finish your week in the capital.',
    page: 'private-multi-day-tours/dubrovnik-to-zagreb/',
    extras: [
      {id:'walls', day:2, name:'Private guide on Dubrovnik’s city walls', price:120, unit:'group'},
      {id:'pass', day:2, name:'One-day Dubrovnik Pass', price:40, unit:'person'},
      {id:'wine', day:3, name:'Pelješac wine tasting', price:45, unit:'person'},
      {id:'oysters', day:3, name:'Oyster tasting in Mali Ston', price:55, unit:'person'},
      {id:'castle', day:6, name:'Trakošćan Castle and Varaždin with a guide and driver', price:400, unit:'group'}
    ],
    related: ['highlights', 'pearls', 'parks', 'countries', 'wine', 'alps'],
    path: 'tours/best-of-croatia-7-day-private-tour-dubrovnik-to-zagreb/' }
].map(trip => trip.kind === 'transfers'
  ? {...withDriveTime(trip),title:transferTitle(trip,trip.via)}
  : withDriveTime(trip));

function transferTitle({from,to},via) {
  return from + ' to ' + to + (via ? ' via ' + via : ' direct transfer');
}

function transferSlug({from,to,stop}) {
  const name = from + ' to ' + to + (stop ? ' via ' + stop : '');
  return normalizePlace(name).replace(/[^a-z0-9]+/g,'-');
}

function transferHref(route) {
  return sitePath + 'private-transfers/route/' + directoryIndex + '?route=' + transferSlug(route);
}

function journeyHref(trip) {
  if (trip.kind === 'transfers') return transferHref(trip);
  if (trip.page) return sitePath + trip.page + directoryIndex;
  return collectionHref(trip.kind) + '#trip-' + trip.id;
}

// Representative stops, in travel order. Return excursions share one home pin.
const journeyStops = {
  timeless:['Plitvice Lakes','Šibenik','Split','Ston','Dubrovnik','Krka','Zadar'],
  pearls:['Korčula','Hvar','Split','Krka'], alps:['Krka','Hvar','Split','Plitvice Lakes','Ljubljana','Bled'],
  highlights:['Plitvice Lakes','Trogir','Split','Ston'], countries:['Kravice','Mostar','Blagaj','Dubrovnik','Kotor'],
  parks:['Plitvice Lakes','Zadar','Kornati','Zadar','Paklenica','Krka'], wine:['Pag','Zadar','Skradin','Split','Ston'],
  grand:['Ljubljana','Bled','Rovinj','Pula','Plitvice Lakes','Split','Ston'], best:['Ston','Split','Plitvice Lakes'],
  mostar:['Mostar','Kravice'], klis:['Klis','Salona'], krka:['Krka'], 'plitvice-day':['Plitvice Lakes'], blagaj:['Mostar','Blagaj'],
  'trogir-day':['Trogir','Šibenik'], 'ston-day':['Ston'], 'zadar-day':['Zadar','Skradin'], 'dubrovnik-day':['Dubrovnik'],
  hvar:['Hvar','Pakleni Islands'], lagoon:['Trogir','Blue Lagoon','Šolta'],
  cave:['Biševo','Vis','Hvar'], elaphiti:['Koločep','Lopud','Šipan'], zadar:['Krka']
};

function journeyPoints(trip,via = []) {
  const stops = via.length ? via : journeyStops[trip.id] || [trip.via];
  return [trip.from,...stops,trip.to || trip.from].filter(Boolean);
}

function journeyNote(trip) {
  if (trip.id === 'krka') return 'Spend up to four hours at Skradinski Buk. Walk past the old watermills and stop at the viewing points beside the falls.';
  if (trip.id === 'plitvice-day') return 'Explore the park for around three hours with a licensed local guide. Your route depends on the season and which trails are open.';
  if (trip.kind === 'boats') return 'Your skipper will adapt the stops to the weather and sea conditions.';
  if (trip.kind === 'days') return 'We’ll agree on a meeting point in Split and bring you back the same day.';
  return 'We’ll send a day-by-day plan showing the price and what it covers before you decide.';
}

function tripPrice(trip) {
  const price = trip.fares?.[0] ?? trip.price;
  if (!price) return 'Price on request';
  return 'From €' + price.toLocaleString('en-GB') + (trip.kind === 'boats' ? ' per boat' : ' per vehicle');
}


// Transfer extras belong to a stop, not to the city where the journey begins.
// A missing price needs a separate quote. Zero is a request with no vehicle surcharge.
const extraHour = {id:'hour',name:'One extra hour',price:60,minutes:60};
const wineryVisit = {id:'winery',name:'Wine tasting or lunch at a winery'};
const transferStops = {
  ston: {
    name:'Ston', points:['Ston'], image:'ston-walls-aerial',
    description:'Spend 90 minutes exploring the walls and oyster bars.',
    extras:[
      {id:'oysters',name:'Oyster tasting in Mali Ston',price:60,unit:'person',minutes:60},
      {id:'wine',name:'Wine tasting on Pelješac',price:50,unit:'person',minutes:120},
      {id:'lunch',name:'Reserve a table in Ston',price:0,note:'Meal paid locally'},
      extraHour
    ]
  },
  mostar: {
    name:'Mostar & Blagaj', points:['Mostar','Blagaj'], image:'mostar-bridge-day',
    description:'Visit the Old Bridge and the spring at Blagaj in Bosnia and Herzegovina.',
    extras:[
      {id:'guide',name:'Private guide in Mostar'},
      {id:'kravice',name:'Detour to Kravice Waterfalls',price:80,note:'Entry tickets separate'},
      extraHour
    ]
  },
  plitvice: {
    name:'Plitvice Lakes', points:['Plitvice Lakes'], image:'plitvice-boardwalk',
    description:'Enjoy up to three hours on the lakeside paths.',
    extras:[
      {id:'guide',name:'Private guide at Plitvice Lakes'},
      {id:'rastoke',name:'One hour in Rastoke',price:60,minutes:60},
      extraHour
    ]
  },
  krka: {
    name:'Krka Waterfalls', points:['Krka'], image:'krka-waterfalls',
    description:'Walk the trails at Skradinski Buk for up to three hours.',
    extras:[
      {id:'guide',name:'Private guide at Krka'},
      {id:'visovac',name:'Visit Visovac and Roški Slap',note:'Additional tickets required'},
      wineryVisit,extraHour
    ]
  },
  trogir: {
    name:'Trogir', points:['Trogir'], image:'trogir-kamerlengo',
    description:'Take two hours to explore the old town and waterfront.',
    extras:[{id:'guide',name:'Private guide in Trogir'},wineryVisit,extraHour]
  },
  klis: {
    name:'Trsteno & Klis', points:['Trsteno','Klis'], image:'klis-fortress',
    description:'Visit the arboretum at Trsteno and the fortress above Split.',
    extras:[
      {id:'guide',name:'Private guide at Klis Fortress'},
      {id:'lunch',name:'An hour for lunch at Klis',price:60,minutes:60,note:'Meal paid locally'},
      extraHour
    ]
  },
  sibenik: {
    name:'Šibenik & Trogir', points:['Šibenik','Trogir'], image:'sibenik-cathedral',
    description:'Allow 90 minutes in each of the two old towns.',
    extras:[{id:'guide',name:'Private guide in Šibenik or Trogir'},wineryVisit,extraHour]
  },
  postojna: {
    name:'Postojna & Predjama', points:['Postojna','Predjama'],
    description:'Explore Postojna Cave and the castle at Predjama.',
    extras:[
      {id:'cave',name:'Visit only Postojna Cave',price:0,minutes:-60,points:['Postojna']},
      {id:'castle',name:'Visit only Predjama Castle',price:0,minutes:-60,points:['Predjama']},
      extraHour
    ]
  },
  opatija: {
    name:'Opatija', points:['Opatija'],
    description:'Spend up to two and a half hours on the Kvarner coast.',
    extras:[{id:'distillery',name:'Spirits tasting at a family distillery'},extraHour]
  }
};

function driveTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && hours + ' h',rest && rest + ' min'].filter(Boolean).join(' ');
}

function withDriveTime(route) {
  return route.minutes ? {...route,length:driveTime(route.minutes)} : route;
}
