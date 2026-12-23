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
  },
  'Šibenik': {
    image:'sibenik-cathedral', cover:'sibenik-cathedral',
    intro:"From Šibenik to Split, Zadar and both airports, or onward to Zagreb, Ljubljana and Dubrovnik with a stop worth the journey.",
    pickup:"Šibenik’s old town is all steps and narrow lanes, with no vehicle access. We agree a meeting point on the waterfront or at the edge of the pedestrian area, and can arrange help with luggage on request.",
    popular:["sibenik-to-split","sibenik-to-zadar","sibenik-to-dubrovnik","sibenik-to-zagreb","sibenik-to-rovinj","sibenik-to-trieste"]
  }
};

// Keyed by the existing booking IDs so saved links resolve to the same route.
const transferStories = {
  "split-to-dubrovnik-via-ston": {image:"tours/ston-walls", copy:"A one-way private transfer down the coast, with a lunchtime stop in the walled town of Ston."},
  "dubrovnik-to-split-via-ston": {image:"tours/ston-walls", copy:"A one-way private transfer up the coast, with the first stop less than an hour out of Dubrovnik."},
  "split-to-dubrovnik-via-mostar": {image:"tours/mostar-bridge", copy:"A one-way private transfer through Bosnia and Herzegovina, with stops in Mostar and Blagaj."},
  "dubrovnik-to-split-via-mostar": {image:"tours/mostar-bridge", copy:"A one-way private transfer north through Herzegovina, with stops in Mostar and Blagaj."},
  "split-to-zadar-via-krka": {image:"krka-skradinski-buk", copy:"A one-way private transfer up the Dalmatian coast, with up to three hours at the waterfalls of Krka National Park on the way."},
  "zadar-to-split-via-krka": {image:"krka-skradinski-buk", copy:"Leave Zadar after breakfast, spend the morning at the waterfalls of Krka National Park and step out in Split in the early afternoon."},
  "split-to-zagreb-via-plitvice": {image:"plitvice-lakes", copy:"A one-way private transfer from the coast to the capital, with three hours at Plitvice Lakes on the way."},
  "zagreb-to-split-via-plitvice": {image:"plitvice-lakes", copy:"A one-way private transfer from the capital to the coast, with a morning at Plitvice Lakes on the way."},
  "split-to-rovinj-via-plitvice": {image:"plitvice-lakes", copy:"A one-way private transfer from Dalmatia to Istria, with three hours at Plitvice Lakes on the way."},
  "split-to-ljubljana-via-plitvice": {image:"plitvice-lakes", copy:"A one-way private transfer from the Dalmatian coast to the Slovenian capital, with three hours at Plitvice Lakes on the way."},
  "rovinj-to-split-via-plitvice": {image:"plitvice-lakes", copy:"A one-way private transfer from Istria to Dalmatia, with the middle of the day at Plitvice Lakes."},
  "dubrovnik-to-zadar-via-krka": {image:"krka-waterfalls", copy:"A one-way private transfer the length of Dalmatia, with up to three hours at the waterfalls of Krka National Park on the way."},
  "dubrovnik-to-sarajevo-via-mostar": {image:"tours/mostar-bridge", copy:"A one-way private transfer from the Adriatic to the Bosnian capital, with stops in Mostar and Blagaj on the way."},
  "dubrovnik-to-trogir-via-ston": {image:"oysters", copy:"A one-way private transfer up the coast to Trogir, with the first stop less than an hour out of Dubrovnik."},
  "dubrovnik-to-sibenik-via-klis": {image:"klis-fortress", copy:"A one-way private transfer up the Dalmatian coast, with an hour in the gardens of Trsteno and up to an hour and a half at the fortress of Klis."},
  "split-to-dubrovnik": {image:"tours/dubrovnik-lovrijenac", copy:"The direct drive down the Dalmatian coast, door to door in about three hours with your own driver."},
  "dubrovnik-to-split": {image:"split-riva", copy:"North along the coast from the walls of Dubrovnik to the palace in Split, in about three hours and without a stop unless you ask for one."},
  "split-airport-to-dubrovnik": {image:"tours/dubrovnik-fort-lovrijenac", copy:"From the arrivals area at Split Airport directly to your address in Dubrovnik, without going into Split."},
  "dubrovnik-to-split-airport": {image:"split-riva", copy:"From your hotel in Dubrovnik straight to departures at Split Airport, timed for your flight."},
  "dubrovnik-airport-to-dubrovnik": {image:"dubrovnik-harbour", copy:"From arrivals at Dubrovnik Airport to the old town, Lapad or Babin Kuk in about half an hour."},
  "dubrovnik-airport-to-split": {image:"split-bell-tower", copy:"From arrivals at Dubrovnik Airport up the coast to your address in Split, in one journey."},
  "split-airport-to-split": {image:"split-peristyle", copy:"From arrivals at Split Airport to the old town, your hotel or the ferry port in about half an hour."},
  "sibenik-to-split-via-krka": {image:"krka-waterfalls", copy:"A one-way private transfer from Šibenik to Split, with up to three hours at the waterfalls of Krka National Park on the way."},
  "sibenik-to-split-via-trogir": {image:"trogir-kamerlengo", copy:"A one-way private transfer along the coast road, with up to two hours in the island old town of Trogir on the way."},
  "sibenik-to-zagreb-via-plitvice": {image:"plitvice-lakes", copy:"A one-way private transfer from Šibenik to Zagreb, with three hours among the lakes and waterfalls of Plitvice on the way."},
  "sibenik-to-ljubljana-via-plitvice": {image:"plitvice-lakes", copy:"A one-way private transfer from Šibenik to Ljubljana, crossing into Slovenia after three hours at Plitvice Lakes."},
  "sibenik-to-dubrovnik-via-ston": {image:"oysters", copy:"A one-way private transfer down the length of Dalmatia, with a lunchtime stop in the walled town of Ston."},
  "sibenik-to-dubrovnik-via-mostar": {image:"mostar-old-town", copy:"A one-way private transfer from Šibenik to Dubrovnik by the inland route, with time in Mostar and Blagaj."},
  "sibenik-to-split": {image:"split-riva", copy:"The direct drive from Šibenik to Split, door to door in a little over an hour with your own driver."},
  "sibenik-to-split-airport": {image:"split-bell-tower", copy:"From your door in Šibenik to the departures hall at Split Airport in about 50 minutes, timed for your flight."},
  "sibenik-to-zadar": {image:"zadar-forum", copy:"The direct drive north from Šibenik to Zadar, door to door in about an hour with your own driver."},
  "sibenik-to-zadar-airport": {image:"zadar-forum", copy:"From your door in Šibenik to the terminal at Zadar Airport in under an hour, timed for your flight."},
  "split-to-sibenik": {image:"sibenik-cathedral", copy:"The direct drive north from Split to Šibenik, door to door in a little over an hour with your own driver."},
  "split-airport-to-sibenik": {image:"sibenik-cathedral", copy:"Met at arrivals at Split Airport and driven straight to your address in Šibenik in about 50 minutes."},
  "zadar-to-sibenik": {image:"sibenik-cathedral", copy:"The direct drive south from Zadar to Šibenik, door to door in about an hour with your own driver."},
  "zadar-airport-to-sibenik": {image:"sibenik-cathedral", copy:"Met at arrivals at Zadar Airport and driven straight to your address in Šibenik in under an hour."},
  "sibenik-to-dubrovnik": {image:"dubrovnik-dusk", copy:"The direct drive down the Dalmatian coast from Šibenik to Dubrovnik, door to door in about four hours with your own driver."},
  "sibenik-to-dubrovnik-airport": {image:"dubrovnik-harbour", copy:"From your door in Šibenik to the departures hall at Dubrovnik Airport in a little over four hours, timed for your flight."},
  "sibenik-to-zagreb-airport": {image:"tours/zagreb-cathedral", copy:"From your door in Šibenik to the departures hall at Zagreb Airport in about three hours and twenty minutes, motorway all the way."},
  "sibenik-to-ljubljana-airport": {image:"tours/ljubljana-castle", copy:"From your door in Šibenik to the terminal at Ljubljana Airport in a little over five hours, across the border in one journey."},
  "sibenik-to-trieste-airport": {image:"trieste-airport", copy:"From your door in Šibenik to the terminal at Trieste Airport in about five hours, across two borders in one journey."},
  "sibenik-to-zagreb": {image:"tours/zagreb-square", copy:"The direct drive from the coast to the capital, door to door in about three and a quarter hours with your own driver."},
  "sibenik-to-rovinj": {image:"rovinj", copy:"From Dalmatia to Istria in one drive, door to door in about four and a half hours with your own driver."},
  "sibenik-to-trieste": {image:"trieste", copy:"From the Dalmatian coast to the Italian port city of Trieste, door to door in under five hours with your own driver."},
  "sibenik-to-venice": {image:"venice-grand-canal", copy:"From the Dalmatian coast to Venice in one day, door to door in a little over six hours with your own driver."},
  "sibenik-to-tivat": {image:"kotor-bay", copy:"From Dalmatia to the Bay of Kotor in one drive, door to door in about five and a half hours with your own driver."},
  "sibenik-to-kotor": {image:"our-lady-of-the-rocks-sunset", copy:"From Šibenik to the walled town of Kotor in one drive, door to door in about six hours with your own driver."},
  "split-to-split-airport": {image:"split-peristyle", copy:"From your hotel, apartment or the ferry port in Split to the departures hall at Split Airport in about half an hour."},
  "split-to-zadar-airport": {image:"zadar-st-donatus", copy:"From your door in Split to the terminal at Zadar Airport in about an hour and a half, motorway all the way."},
  "split-to-dubrovnik-airport": {image:"tours/dubrovnik-fort-lovrijenac", copy:"From your door in Split to the departures hall at Dubrovnik Airport in about three hours and twenty minutes, timed for your flight."},
  "split-to-zagreb-airport": {image:"zagreb-art-pavilion", copy:"From your door in Split to the departures hall at Zagreb Airport in about four hours, motorway all the way."},
  "split-to-ljubljana-airport": {image:"ljubljana-river", copy:"From your door in Split to the terminal at Ljubljana Airport in about six hours, across the border in one journey."},
  "split-to-trieste-airport": {image:"trieste-airport", copy:"From your door in Split to the terminal at Trieste Airport in under six hours, across two borders in one journey."},
  "split-to-trogir": {image:"trogir-aerial", copy:"The short drive from Split to the island old town of Trogir, door to door in about 35 minutes with your own driver."},
  "split-to-zadar": {image:"zadar-st-donatus", copy:"The direct drive up the coast from Split to Zadar, door to door in about an hour and three quarters with your own driver."},
  "split-to-plitvice-lakes": {image:"plitvice-lakes", copy:"From your door in Split to the entrance of Plitvice Lakes National Park, or your hotel beside it, in about two and three quarter hours."},
  "split-to-zagreb": {image:"zagreb-st-marks-church", copy:"The direct drive from the coast to the capital, door to door in about four hours with your own driver."},
  "split-to-ljubljana": {image:"ljubljana", copy:"From the Dalmatian coast to the Slovenian capital, door to door in about five and a half hours with your own driver."},
  "split-to-rovinj": {image:"rovinj", copy:"From Dalmatia to Istria in one drive, door to door in about five and a half hours with your own driver."},
  "split-to-trieste": {image:"trieste", copy:"From Split to the Italian port city of Trieste, door to door in about five and a half hours with your own driver."},
  "split-to-venice": {image:"venice-grand-canal", copy:"From Split to Venice in one day, door to door in about seven hours with your own driver."},
  "split-to-tivat": {image:"kotor-bay", copy:"From Split to the Bay of Kotor in one drive, door to door in about four and a half hours with your own driver."},
  "split-to-kotor": {image:"kotor-bay", copy:"From Split to the walled town of Kotor in one drive, door to door in about five hours with your own driver."},
  "split-airport-to-makarska": {image:"makarska", copy:"Met at arrivals at Split Airport and driven straight to your hotel on the Makarska Riviera in about an hour and a quarter."},
  "split-airport-to-zadar": {image:"zadar-st-donatus", copy:"Met at arrivals at Split Airport and driven straight to your address in Zadar in about an hour and a half."},
  "split-airport-to-me-ugorje": {image:"medjugorje", copy:"Met at arrivals at Split Airport and driven across the border to your guesthouse in Međugorje in about two and a quarter hours."},
  "dubrovnik-to-kotor": {image:"kotor-bay", copy:"From Dubrovnik to the walled town of Kotor in Montenegro, door to door in about two hours with your own driver."},
  "dubrovnik-to-zadar": {image:"zadar-forum", copy:"The whole length of Dalmatia in one drive, from Dubrovnik to Zadar, door to door in a little over four hours with your own driver."},
  "dubrovnik-to-trogir": {image:"trogir-aerial", copy:"From Dubrovnik straight to the island town of Trogir, door to door in about three and a quarter hours with your own driver."},
  "dubrovnik-to-sibenik": {image:"sibenik-cathedral", copy:"The direct drive up the Dalmatian coast from Dubrovnik to Šibenik, door to door in about four hours with your own driver."},
  "dubrovnik-to-makarska": {image:"makarska", copy:"From Dubrovnik to the beaches of the Makarska Riviera, door to door in about two and a quarter hours with your own driver."},
  "dubrovnik-to-cavtat": {image:"tours/cavtat", copy:"From Dubrovnik to the harbour town of Cavtat, door to door in about 25 minutes with your own driver."},
  "dubrovnik-to-orebic": {image:"tours/orebic", copy:"From Dubrovnik along the Pelješac peninsula to Orebić and the ferry for Korčula, door to door in about an hour and three quarters."},
  "dubrovnik-airport-to-orebic": {image:"tours/orebic", copy:"Met at arrivals at Dubrovnik Airport and driven along the Pelješac peninsula to Orebić and the ferry for Korčula in about two hours."},
  "dubrovnik-airport-to-kotor": {image:"kotor-bay", copy:"Met at arrivals at Dubrovnik Airport and driven across the border to Kotor in Montenegro in about an hour and a half."},
  "dubrovnik-airport-to-tivat": {image:"kotor-bay", copy:"Met at arrivals at Dubrovnik Airport and driven into Montenegro to the marina town of Tivat, about an hour and a half away."},
  "dubrovnik-airport-to-orasac": {image:"adriatic-coast-road", copy:"Met at arrivals at Dubrovnik Airport and driven past the city to your resort, hotel or villa in Orašac in about 45 minutes."},
  "dubrovnik-to-dubrovnik-airport": {image:"tours/dubrovnik-srd-view", copy:"From your hotel or the gates of the old town to the departures hall at Čilipi in about half an hour, at a time worked out from your flight."},
  "zadar-to-split": {image:"split-peristyle", copy:"South from Zadar to Split in about an hour and three quarters, set down at your hotel, the ferry port or the edge of Diocletian’s Palace."},
  "zadar-to-split-airport": {image:"split-riva", copy:"From your accommodation in Zadar to the departures hall at Split Airport in about an hour and a half, planned around your flight."},
  "zadar-airport-to-split": {image:"split-riva", copy:"Land at Zadar Airport, meet your driver at arrivals and be in Split about an hour and a half later."},
  "zadar-to-dubrovnik": {image:"tours/dubrovnik-fort-lovrijenac", copy:"From Zadar to the walls of Dubrovnik in a little over four hours, by motorway and the Pelješac Bridge, with a driver and a car to yourselves."},
  "zadar-to-dubrovnik-via-krka": {image:"krka-waterfalls", copy:"Start the day at the waterfalls of Krka, an hour from Zadar, and finish it in Dubrovnik: one private transfer with the sightseeing done before lunch."},
  "zadar-to-zagreb-via-plitvice": {image:"plitvice-lakes", copy:"From the sea at Zadar to the capital in one day, with three unhurried hours among the lakes of Plitvice before you get there."},
  "zadar-to-rovinj-via-plitvice": {image:"plitvice-lakes", copy:"Dalmatia in the morning, Plitvice Lakes at midday and Istria by the evening: a private transfer from Zadar to Rovinj that makes a sight of the detour."},
  "zadar-to-ljubljana-via-plitvice": {image:"plitvice-lakes", copy:"Cross from Croatia to Slovenia in a day and see Plitvice Lakes on the way: a private transfer from Zadar to the centre of Ljubljana."},
  "zadar-to-split-via-sibenik": {image:"trogir-aerial", copy:"Two stone towns on the way south: Šibenik for its cathedral, Trogir for lunch on the waterfront, and Split by mid-afternoon."},
  "zadar-airport-to-zadar": {image:"zadar-st-donatus", copy:"Walk out of arrivals at Zadar Airport, find your name on a signboard and be at your hotel or apartment in Zadar about half an hour later."},
  "zadar-to-zagreb": {image:"zagreb-art-pavilion", copy:"Under three hours from the Adriatic to the capital: a private car from your door in Zadar to your hotel, the station or a meeting in Zagreb."},
  "zadar-to-trogir": {image:"trogir-aerial", copy:"An hour and twenty-five minutes from Zadar to the island town of Trogir, to a villa on Čiovo or to the pontoon where your boat is waiting."},
  "zadar-to-rovinj": {image:"rovinj", copy:"Northern Dalmatia to the west coast of Istria in about four hours, in a private car that takes the motorway round the Kvarner Gulf."},
  "zadar-to-venice": {image:"venice-grand-canal", copy:"From a city Venice once ruled to Venice itself: about five and a half hours by private car from Zadar to the edge of the lagoon."},
  "zadar-to-zadar-airport": {image:"zadar-st-donatus", copy:"The last ride of the holiday, kept simple: a driver at your door in Zadar at the agreed minute and the departures hall half an hour later."},
  "zagreb-to-split": {image:"split-peristyle", copy:"Four hours from the capital to the sea: a private car down the whole length of the A1, from your hotel in Zagreb to your address in Split."},
  "zagreb-to-zadar": {image:"zadar-forum", copy:"The nearest point of the Dalmatian coast to the capital: from Zagreb to Zadar in about two and three quarter hours, by private car."},
  "zagreb-to-ljubljana": {image:"tours/ljubljana-castle", copy:"Capital to capital in an hour and three quarters: a private car from your hotel in Zagreb to your hotel in Ljubljana."},
  "zagreb-airport-to-zagreb": {image:"tours/zagreb-square", copy:"From the arrivals hall of Zagreb Airport to the door of your hotel in about half an hour, with a driver who is already waiting when you land."},
  "zagreb-airport-to-ljubljana": {image:"tours/ljubljana-triple-bridge", copy:"Fly into Zagreb, sleep in Ljubljana: a driver meets you at arrivals and has you in the Slovenian capital in under two hours."},
  "zagreb-airport-to-split": {image:"split-riva", copy:"Land in Zagreb and be in Split the same day: about four hours by private car from the arrivals hall to your hotel on the coast."},
  "zagreb-to-zadar-via-plitvice": {image:"plitvice-lakes", copy:"Waterfalls at lunchtime and the sea by late afternoon: a private transfer from Zagreb to Zadar that goes by way of Plitvice Lakes."},
  "zagreb-to-sibenik-via-plitvice": {image:"plitvice-lakes", copy:"One national park on the way to another: three hours at Plitvice Lakes between Zagreb and Šibenik, the town at the gates of Krka."},
  "zagreb-to-rovinj-via-plitvice": {image:"plitvice-lakes", copy:"See Plitvice Lakes without giving up a day of your trip: start in Zagreb, walk the park in the morning and arrive in Rovinj for the evening."},
  "zagreb-to-venice-via-postojna": {image:"tours/predjama-castle", copy:"Three countries, an underground railway and a castle in a cliff: a private transfer from Zagreb to Venice with the best of Slovenia’s Karst on the way."},
  "zagreb-to-rovinj-via-opatija": {image:"tours/opatija", copy:"Break the drive to Istria where the Habsburgs took their winters: up to two and a half hours of free time in Opatija between Zagreb and Rovinj."},
  "zagreb-to-plitvice-lakes": {image:"plitvice-lakes", copy:"Two hours south of the capital: a one-way private transfer from Zagreb to the gates of Plitvice Lakes National Park or to the place where you are spending the night."},
  "zagreb-to-opatija": {image:"tours/opatija", copy:"The closest stretch of sea to the capital: two hours by private car from Zagreb to the seafront hotels of Opatija."},
  "zagreb-to-rovinj": {image:"rovinj", copy:"From the capital to Istria’s prettiest harbour in about two and three quarter hours, in a private car that takes you to the edge of the old town."},
  "zagreb-to-pula": {image:"tours/pula-arena", copy:"To the southern tip of Istria in under three hours: a private transfer from Zagreb to Pula, its amphitheatre and the resorts around it."},
  "zagreb-to-bled": {image:"bled-island", copy:"From the Croatian capital to the lake under the Julian Alps in about two and a quarter hours, with a private driver and no change in Ljubljana."},
  "zagreb-to-trieste": {image:"trieste", copy:"Zagreb to the Italian Adriatic in two and a half hours: a private transfer across Slovenia to Trieste, its port and its railway station."},
  "zagreb-to-venice": {image:"venice-grand-canal", copy:"Breakfast in Zagreb, lunch in Venice: about four hours by private car, straight through Slovenia to the edge of the lagoon."},
  "zagreb-to-budapest": {image:"tours/budapest", copy:"From one Danube-basin capital to another: about three and a half hours by private car from Zagreb to your hotel in Buda or Pest."},
  "zagreb-to-dubrovnik": {image:"dubrovnik-old-town", copy:"The whole country in a day: about six hours by private car from Zagreb to Dubrovnik, on the motorway and over the Pelješac Bridge."},
  "zagreb-airport-to-rovinj": {image:"rovinj", copy:"From the arrivals hall in Zagreb to the harbour of Rovinj in under three hours, with no night in the capital and no change of vehicle."},
  "zagreb-airport-to-bled": {image:"tours/bled-castle", copy:"Land in Croatia and wake up beside an Alpine lake: about two hours and twenty minutes by private car from Zagreb Airport to Bled."},
  "zagreb-airport-to-zadar": {image:"zadar-forum", copy:"From the capital’s airport to the Dalmatian coast in about two and three quarter hours, with a driver waiting for you when you land."},
  "zagreb-to-zagreb-airport": {image:"tours/zagreb-square", copy:"From your hotel in the centre of Zagreb to the departures level of the airport in about half an hour, with the pickup planned around your flight."},
  "rovinj-to-ljubljana-via-postojna": {image:"tours/predjama-castle", copy:"Leave the Istrian coast after breakfast, go underground at Postojna, look up at Predjama and be in the Slovenian capital by mid-afternoon."},
  "rovinj-to-zagreb-via-plitvice": {image:"plitvice-lakes", copy:"One private vehicle from the Istrian coast to Zagreb, with the afternoon at Croatia’s best-known national park in between."},
  "rovinj-to-split": {image:"split-bell-tower", copy:"The longest of our routes from Istria, done in a single comfortable day: breakfast in Rovinj, a late lunch on the Riva in Split."},
  "rovinj-to-zagreb": {image:"zagreb-st-marks-church", copy:"Under three hours from the Istrian coast to the capital, timed to your plans in the city or to your flight home."},
  "rovinj-to-ljubljana": {image:"ljubljana", copy:"From the Adriatic to the Slovenian capital in well under three hours, with one driver and no change at the border."},
  "rovinj-to-bled": {image:"tours/bled-boats", copy:"Swap the Adriatic for the Julian Alps in a morning: three hours from Rovinj to the shore of Lake Bled."},
  "rovinj-to-trieste": {image:"trieste", copy:"Three countries in less than two hours: from Rovinj through a strip of Slovenia to the grand seafront of Trieste."},
  "rovinj-to-zadar": {image:"zadar-st-donatus", copy:"Four hours on the motorway take you from one old peninsula town to another, with the mountains of Lika in between."},
  "rovinj-to-venice": {image:"venice-grand-canal", copy:"Rovinj was Venetian for five centuries. Today the mother city is three hours away by private car, whatever the sea is doing."},
  "rovinj-to-opatija": {image:"tours/opatija", copy:"From Istria’s west coast to the old Habsburg riviera on the east, in about an hour and a quarter."},
  "rovinj-to-budapest": {image:"tours/budapest", copy:"One car and one driver from the Istrian coast to the Hungarian capital, on motorway from the Učka tunnel to the Danube."},
  "rovinj-to-zagreb-airport": {image:"zagreb-art-pavilion", copy:"From your hotel in Rovinj to the terminal at Zagreb Airport in under three hours, without going through the city."},
  "rovinj-to-trieste-airport": {image:"trieste-airport", copy:"The nearest Italian airport to Istria, two hours and twenty minutes from Rovinj with one driver across both borders."},
  "rovinj-to-venice-airport": {image:"venice-grand-canal", copy:"Marco Polo is the long-haul gateway for the northern Adriatic. From Rovinj it is under three hours by private car."},
  "rovinj-to-ljubljana-airport": {image:"ljubljana-river", copy:"Slovenia’s main airport sits at the foot of the Alps, two hours and forty minutes from your hotel in Rovinj."},
  "rovinj-to-pula-airport": {image:"tours/pula-arena", copy:"Rovinj’s own airport is forty minutes down the road. A private car gets you there with time to spare and no parking to think about."},
  "rovinj-to-portoroz-airport": {image:"tours/portoroz", copy:"The small airport just across the Slovenian border, an hour from Rovinj and a favourite of private pilots and charter guests."},
  "rovinj-to-klagenfurt-airport": {image:"tours/klagenfurt", copy:"From the Adriatic to Carinthia in an afternoon: one car across Slovenia and under the Alps to Klagenfurt Airport."}
};

const transferPhotos = {
  ...Object.fromEntries(Object.entries(transferDestinations).map(([name,city]) => [name,city.image])),
  Trogir:'trogir-aerial', 'Šibenik':'sibenik-cathedral', Kotor:'kotor-bay', Tivat:'our-lady-of-the-rocks-sunset',
  'Plitvice Lakes':'plitvice-lakes', Makarska:'makarska', Ljubljana:'ljubljana-river', Bled:'bled-island',
  Trieste:'trieste', Venice:'venice-grand-canal', 'Međugorje':'medjugorje', 'Trieste Airport':'trieste-airport'
};

// The published page owns the gallery order. When guests change endpoints
// in the form, preview the new drive using its stops and destinations.
function routeGallery(route) {
  if (route.story) return route.story.gallery;
  const local = {
    ston:['oysters','wine-vineyard'],mostar:['blagaj-tekke','mostar-old-town'],
    plitvice:['plitvice-lakes'],krka:['krka-skradinski-buk','skradin-krka'],
    sibenik:['trogir-kamerlengo'],klis:['klis-fortress']
  };
  const endpoints = [route.to,route.from].map(place => place.replace(/ Airport$/,''));
  const photos = [route.image,...(local[route.stop] || []),...endpoints.map(p => transferPhotos[p]),
    ...(route.images || []),...endpoints.map(p => transferDestinations[p]?.cover)];
  const gallery = [];
  const seen = new Set();
  for (const photo of photos.filter(Boolean)) {
    const name = photo.split('/').pop();
    if (seen.has(name)) continue;
    seen.add(name);
    gallery.push(photo);
  }
  if (gallery.length < 2) gallery.push(transferDestinations[route.city].cover);
  return gallery.slice(0,6);
}

function publishedRoutes(city) {
  const airport = city + ' Airport';
  const routes = bookingTransfers.filter(({from,to,stop}) => {
    const enabled = bookingConfig.routes[from + '|' + to];
    return (from === city || from === airport) && (!enabled || enabled.includes(stop || 'direct'));
  });
  return routes.map(route => {
    const slug = transferSlug(route);
    const stop = transferStops[route.stop];
    const story = transferStories[slug];
    const image = stop?.image || route.images?.[0] || story.image;
    const name = route.from + ' to ' + route.to + (stop ? ' via ' + stop.name : '');
    return {...route,city,slug,name,image,copy:story.copy};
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
  const city = Object.keys(transferDestinations).find(name => name === from || name + ' Airport' === from);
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
