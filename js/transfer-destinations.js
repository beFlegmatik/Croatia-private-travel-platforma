// Editorial fields for the transfer pages. The booking catalogue owns fares,
// travel times, vehicle capacity and stops. Popular routes are in display order.
const transferDestinations = {
  Dubrovnik: {
    image:'dubrovnik-old-town', cover:'dubrovnik-dusk',
    intro:'Beyond the city walls, the coast winds past the bays of Ston towards Split. Head south instead for the mountains and waterfront of Kotor.',
    pickup:'If you’re staying inside the city walls, send us the name of your hotel or apartment. We’ll arrange a meeting point by the nearest accessible gate. For a pick-up at Gruž, include the name of your ship or ferry.',
    popular:['dubrovnik-to-split','dubrovnik-airport-to-split','dubrovnik-to-kotor',
      'dubrovnik-to-trogir','dubrovnik-to-zadar','dubrovnik-airport-to-dubrovnik']
  },
  Split: {
    image:'split-bell-tower', cover:'split-riva',
    intro:'The lanes of Diocletian’s Palace open onto the palm-lined Riva. Meet your driver by the old town, at the ferry port or at Split Airport.',
    pickup:'Staying inside Diocletian’s Palace? We’ll meet you just outside the pedestrian lanes. If you’re arriving from the islands, share your ferry time and we’ll agree on a spot by the port.',
    popular:['split-to-dubrovnik','split-to-dubrovnik-via-ston','split-airport-to-split',
      'split-to-zadar','split-to-zagreb-via-plitvice','split-to-trogir']
  },
  Zagreb: {
    image:'zagreb-art-pavilion', cover:'zagreb-st-marks-church',
    intro:'Spend the morning in the cafés of the Upper Town. From Zagreb, take the road south to the coast or linger at the lakes of Plitvice.',
    pickup:'Share your hotel address or flight details when you book. If your hotel is in a pedestrian street, we’ll agree on a nearby place to meet before you travel.',
    popular:['zagreb-to-split','zagreb-airport-to-zagreb','zagreb-to-plitvice-lakes',
      'zagreb-to-rovinj','zagreb-to-dubrovnik','zagreb-to-ljubljana']
  },
  Zadar: {
    image:'zadar-st-donatus', cover:'zadar-forum',
    intro:'Listen to the Sea Organ on the waterfront or walk through the Roman Forum. From the peninsula, the coast road leads south towards Šibenik and Split.',
    pickup:'For a pick-up in the old town, send us your address so we can suggest the nearest meeting point. If you’re arriving by ferry, tell us the terminal and sailing time.',
    popular:['zadar-to-split','zadar-airport-to-zadar','zadar-to-zagreb',
      'zadar-to-sibenik','zadar-to-dubrovnik','zadar-to-split-via-krka']
  },
  Rovinj: {
    image:'rovinj', cover:'rovinj',
    intro:'Narrow lanes climb from the fishing harbour to the bell tower of St Euphemia. Beyond the old town, the roads of Istria lead to Pula, Trieste and Venice.',
    pickup:'Much of the old town is pedestrian. Tell us where you’re staying and we’ll confirm a meeting point that your car can reach. For an airport journey, include your flight time.',
    popular:['rovinj-to-venice','rovinj-to-zagreb','rovinj-to-pula-airport',
      'rovinj-to-split','rovinj-to-trieste','rovinj-to-ljubljana']
  }
};

// Add text or a photograph here for any route without duplicating its fare.
const transferStories = {
  'split-airport-to-split': {
    copy:'A private drive along Kaštela Bay, straight to your hotel in Split or the ferry port for the islands.',
    questions:[
      ['Can I go straight to the ferry?',
        'Yes. Include the island, ferry company and sailing time in your request. We’ll plan the drop-off with time for the walk to your ferry.'],
      ['What if my flight changes?',
        'Send our team your updated flight number and landing time. We’ll check the new pick-up time with you.']
    ]
  },
  'dubrovnik-to-split': {
    image:'split-riva',
    questions:[
      ['Can we stop for oysters on the way to Split?',
        'Choose Dubrovnik to Split via Ston below the map. You can add oyster or wine tasting just for the guests who want to join.'],
      ['Can you drop us at the ferry port in Split?',
        'Yes. Include the island and your ferry departure time in the pick-up and drop-off details so we can plan the arrival.']
    ],
    copy:'Meet your driver near the old town or at your hotel and head north across the Pelješac Bridge. In Split, finish by the Riva, at your accommodation or at the ferry port for the islands.'
  },
  'dubrovnik-airport-to-split': {
    image:'split-bell-tower',
    questions:[['Do we need to go into Dubrovnik first?',
      'No. Your driver meets you at the airport and continues north towards Split.']],
    copy:'Meet your driver in arrivals at Dubrovnik Airport and continue straight to Split. If you’re catching a ferry, let us know the departure time and island so we can plan the drop-off.'
  },
  'dubrovnik-to-kotor': {
    image:'kotor-bay',
    questions:[['Does the driving time include the border queue?',
      'Waiting times at the Montenegro border vary. If you have a connection in Kotor, let us know the departure time so we can plan for a longer crossing.']],
    copy:'Follow the coast south into Montenegro, then travel beside the Bay of Kotor to the walled town. Allow extra time for the border crossing, especially in summer.'
  },
  'dubrovnik-to-trogir': {
    image:'trogir-aerial',
    copy:'Travel north along the Adriatic to the small island of Trogir. For a stay in the old town, we’ll agree on a drop-off by the bridge so you can continue on foot.'
  },
  'dubrovnik-to-zadar': {
    image:'zadar-forum',
    copy:'Leave Dubrovnik for the drive to northern Dalmatia. Your driver can take you to your accommodation, the edge of the old town or the ferry terminal at Gaženica.'
  },
  'dubrovnik-airport-to-dubrovnik': {
    image:'dubrovnik-harbour',
    copy:'Your driver meets you in the arrivals hall at Čilipi. For a stay inside the walls, we’ll arrange a drop-off by the gate closest to your accommodation.'
  }
};

const transferPhotos = {
  ...Object.fromEntries(Object.entries(transferDestinations).map(([name,city]) => [name,city.image])),
  Trogir:'trogir-aerial', 'Šibenik':'sibenik-cathedral', Kotor:'kotor-bay', Tivat:'our-lady-of-the-rocks-sunset',
  'Plitvice Lakes':'plitvice-lakes', Makarska:'makarska', Ljubljana:'ljubljana-river', Bled:'bled-island',
  Trieste:'trieste', Venice:'venice-grand-canal', 'Međugorje':'medjugorje', 'Trieste Airport':'trieste-airport'
};

// Order the gallery around the selected stop and the two ends of the drive.
function routeGallery(route) {
  const local = {
    ston:['oysters','wine-vineyard'],mostar:['blagaj-tekke','mostar-old-town'],
    plitvice:['plitvice-lakes'],krka:['krka-skradinski-buk','skradin-krka'],
    sibenik:['trogir-kamerlengo'],klis:['klis-fortress']
  };
  const endpoints = [route.to,route.from].map(place => place.replace(/ Airport$/,''));
  const photos = [route.image,...(local[route.stop] || []),...endpoints.map(p => transferPhotos[p]),
    ...(route.images || []),...endpoints.map(p => transferDestinations[p]?.cover)];
  const gallery = [...new Set(photos.filter(Boolean))];
  if (gallery.length < 2) gallery.push('adriatic-coast-road');
  return gallery.slice(0,6);
}

function publishedRoutes(city) {
  const airport = bookingConfig.airports[city];
  const routes = bookingTransfers.filter(({from,to,stop}) => {
    const enabled = bookingConfig.routes[from + '|' + to];
    return (from === city || from === airport) && (!enabled || enabled.includes(stop || 'direct'));
  });
  return routes.map(route => {
    const slug = transferSlug(route);
    const stop = transferStops[route.stop];
    const story = transferStories[slug];
    const image = story?.image || stop?.image || route.images?.[0] || transferPhotos[route.to] ||
      transferPhotos[route.to.replace(/ Airport$/,'')] || 'adriatic-coast-road';
    const name = route.from + ' to ' + route.to + (stop ? ' via ' + stop.name : '');
    const copy = story?.copy || route.copy || stop?.description ||
      `Travel directly from ${route.from} to ${route.to} with your own driver. We’ll confirm your meeting point and drop-off address before you travel.`;
    return {...route,city,slug,name,image,copy,questions:story?.questions || []};
  });
}

function featuredRoutes(city,routes) {
  return transferDestinations[city].popular.map(slug => routes.find(route => route.slug === slug)).filter(Boolean);
}

// Use the published route price, display name and local detail page on the homepage.
function homeTransfers() {
  const routes = Object.keys(transferDestinations).flatMap(publishedRoutes);
  const covers = new Set();
  return bookingConfig.homeTransfers.slice(0,8).flatMap(slug => {
    const route = routes.find(item => item.slug === slug);
    if (!route) return [];
    // When several drives share one stop, show the destination on later cards.
    const image = covers.has(route.image) ? transferPhotos[route.to] || route.image : route.image;
    covers.add(image);
    return [{...route,id:slug,kind:'transfers',title:route.name,page:transferHref(route),
      length:driveTime(route.minutes),images:[image]}];
  });
}

// Keep a reverse quote or a custom address in booking unless that direction
// has a published detail page of its own.
function attachTransferPages(service,options) {
  const from = placeName(service.from);
  const to = placeName(service.to);
  const city = Object.keys(transferDestinations).find(name => name === from || bookingConfig.airports[name] === from);
  if (!city) return;
  const routes = publishedRoutes(city).filter(route => route.from === from && route.to === to);
  for (const option of options) {
    const page = routes.find(route => (route.stop || 'direct') === option.id);
    if (!page || !option.fares) continue;
    option.page = transferHref(page);
    option.image = page.image;
    option.copy = page.copy;
  }
}
