// Active Croatia Tour Packages catalogue. Prices are starting amounts in EUR.
// Vehicle fares follow the booking order: standard car, E-Class, standard van, V-Class.
const categories = { tours: 'Multi-day tour', transfers: 'Private transfer', days: 'Day trip', boats: 'Boat tour' };
const journeys = [
  { id: "timeless", kind: "tours", title: "Timeless Croatia", from: "Zagreb", to: "Zagreb", length: "10 days",
    images: ["dubrovnik-old-town","plitvice-boardwalk","split-riva"],
    copy: "A ten-day private journey from Zagreb through Croatia’s historic cities, national parks and Adriatic coast, returning to Zagreb.",
    path: "tours/timeless-croatia-a-curated-private-experience-10-days-private-tour/",
    page: "private-multi-day-tours/timeless-croatia/",
    stops: ["Plitvice Lakes","Šibenik","Split","Klis","Salona","Split","Ston","Dubrovnik","Krka","Skradin","Zadar"],
    included: ["Private vehicle and English-speaking driver","Vehicle and driver expenses","Bottled water","Local guided visits and attraction entry as agreed in your package","Accommodation in 4 or 5-star hotels","Onboard Wi-Fi"],
    excluded: ["Flights","Travel insurance","Gratuities and personal spending"] },
  { id: "alps", kind: "tours", title: "Croatia & Slovenia: Adriatic to the Alps", from: "Split", to: "Zagreb", length: "10 days",
    images: ["bled-island","plitvice-boardwalk","hvar-harbour"],
    copy: "Travel from Split through Croatia and Slovenia on a ten-day private journey combining coastal cities and Alpine scenery.",
    path: "tours/from-the-adriatic-to-the-alps-croatia-slovenia-10-days-private-tour/",
    page: "private-multi-day-tours/adriatic-to-the-alps/",
    stops: ["Klis","Salona","Krka","Split","Hvar","Split","Plitvice Lakes","Ljubljana","Bled","Ljubljana","Postojna","Predjama","Ljubljana","Zagreb","Trakošćan","Varaždin"],
    included: ["Private vehicle and English-speaking driver","Vehicle and driver expenses","Bottled water","Local guided visits and attraction entry as agreed in your package","Accommodation in 4 or 5-star hotels","Onboard Wi-Fi"],
    excluded: ["Flights","Travel insurance","Gratuities and personal spending"] },
  { id: "pearls", kind: "tours", title: "Pearls of Dalmatia: Dubrovnik to Split", from: "Dubrovnik", to: "Split", length: "9 days",
    images: ["korcula","hvar-harbour","split-peristyle"],
    copy: "A nine-day private journey from Dubrovnik to Split, with time to discover Korčula and Hvar along the way.",
    path: "tours/pearls-of-dalmatia-a-private-journey-from-dubrovnik-to-split-9-days-private-tour/",
    page: "private-multi-day-tours/pearls-of-dalmatia/",
    stops: ["Korčula","Hvar","Biševo","Pakleni Islands","Hvar","Split","Krka"],
    included: ["Private vehicle and English-speaking driver","Vehicle and driver expenses","Bottled water","Local guided visits and attraction entry as agreed in your package","Accommodation in 4 or 5-star hotels","Onboard Wi-Fi"],
    excluded: ["Flights","Travel insurance","Gratuities and personal spending"] },
  { id: "highlights", kind: "tours", title: "Croatia Highlights: Zagreb to Dubrovnik", from: "Zagreb", to: "Dubrovnik", length: "7 days",
    images: ["dubrovnik-dusk","trogir-aerial","plitvice-boardwalk"],
    copy: "A seven-day private journey from Zagreb to Dubrovnik by way of Plitvice Lakes, Split, Trogir and Ston, with your own driver and local guides.",
    path: "tours/croatia-highlights-7-day-private-tour/",
    page: "private-multi-day-tours/croatia-highlights/",
    stops: ["Plitvice Lakes","Split","Trogir","Split","Ston"],
    included: ["Private vehicle and English-speaking driver","Vehicle and driver expenses","Bottled water","Local guided visits and attraction entry as agreed in your package","Accommodation in 4 or 5-star hotels","Onboard Wi-Fi"],
    excluded: ["Flights","Travel insurance","Gratuities and personal spending"] },
  { id: "wine", kind: "tours", title: "Croatia Food & Wine: Istria to Dubrovnik", from: "Rovinj", to: "Dubrovnik", length: "8 days",
    images: ["rovinj","wine-vineyard","oysters"],
    copy: "An eight-day private journey from Rovinj to Dubrovnik built around truffles, olive oil, island cheese, oysters and the wines of Istria and Dalmatia.",
    path: "tours/croatia-food-and-wine-8-day-private-tour/",
    page: "private-multi-day-tours/croatia-food-and-wine/",
    stops: ["Motovun","Rovinj","Pag","Zadar","Skradin","Split","Kaštela","Split","Ston","Pelješac","Dubrovnik","Konavle"],
    included: ["Private vehicle and English-speaking driver","Vehicle and driver expenses","Bottled water","Local guided visits and attraction entry as agreed in your package","Accommodation in 4 or 5-star hotels","Onboard Wi-Fi"],
    excluded: ["Flights","Travel insurance","Gratuities and personal spending"] },
  { id: "countries", kind: "tours", title: "Three Countries: Split, Mostar, Dubrovnik & Kotor", from: "Split", to: "Dubrovnik", length: "7 days",
    images: ["kotor-bay","mostar-bridge-day","dubrovnik-dusk"],
    copy: "A seven-day private journey from Split to Dubrovnik through Bosnia and Herzegovina, with a night in Mostar and a day in Kotor, Montenegro.",
    path: "tours/croatia-bosnia-montenegro-7-day-private-tour/",
    page: "private-multi-day-tours/croatia-bosnia-montenegro/",
    stops: ["Trogir","Split","Kravice","Mostar","Blagaj","Počitelj","Dubrovnik","Kotor","Perast"],
    included: ["Private vehicle and English-speaking driver","Vehicle and driver expenses","Bottled water","Local guided visits and attraction entry as agreed in your package","Accommodation in 4 or 5-star hotels","Onboard Wi-Fi"],
    excluded: ["Flights","Travel insurance","Gratuities and personal spending"] },
  { id: "parks", kind: "tours", title: "Croatia National Parks: Zagreb to Split", from: "Zagreb", to: "Split", length: "8 days",
    images: ["plitvice-boardwalk","krka-waterfalls"],
    copy: "An eight-day private journey from Zagreb to Split through four national parks: Plitvice Lakes, Kornati, Paklenica and Krka.",
    path: "tours/croatia-national-parks-8-day-private-tour/",
    page: "private-multi-day-tours/croatia-national-parks/",
    stops: ["Rastoke","Plitvice Lakes","Zadar","Kornati","Zadar","Paklenica","Zadar","Krka"],
    included: ["Private vehicle and English-speaking driver","Vehicle and driver expenses","Bottled water","Local guided visits and attraction entry as agreed in your package","Accommodation in 4 or 5-star hotels","Onboard Wi-Fi"],
    excluded: ["Flights","Travel insurance","Gratuities and personal spending"] },
  { id: "grand", kind: "tours", title: "Grand Tour of Croatia & Slovenia: Zagreb to Dubrovnik", from: "Zagreb", to: "Dubrovnik", length: "12 days",
    images: ["bled-island","dubrovnik","hvar-harbour"],
    copy: "A twelve-day private grand tour of Croatia and Slovenia from Zagreb to Dubrovnik, by way of Ljubljana, Lake Bled, Istria, Plitvice Lakes and Split.",
    path: "tours/croatia-and-slovenia-12-day-private-tour/",
    page: "private-multi-day-tours/grand-tour-of-croatia-and-slovenia/",
    stops: ["Trakošćan","Varaždin","Zagreb","Ljubljana","Bled","Ljubljana","Postojna","Predjama","Rovinj","Pula","Rovinj","Plitvice Lakes","Split","Salona","Klis","Split","Ston","Pelješac"],
    included: ["Private vehicle and English-speaking driver for all twelve days","Private airport transfers on arrival in Zagreb and departure from Dubrovnik","Licensed local guides in Varaždin, Ljubljana, Pula, Plitvice Lakes, Split and Dubrovnik","Entrance fees at Trakošćan Castle and in Varaždin","Funicular tickets to Ljubljana Castle and entry to Bled Castle","Entrance fees to Postojna Cave, with the train, and Predjama Castle","Entrance fees to the Roman sites in Pula, Salona and Klis Fortress","Plitvice Lakes National Park tickets, booked in advance","Vehicle and driver expenses, bottled water and onboard Wi-Fi","Support from our team throughout the tour","Accommodation in 4 or 5-star hotels"],
    excluded: ["Flights","Travel insurance","Optional tastings and the pletna boat on Lake Bled, paid locally","Gratuities and personal spending"],
    extras: [
      {id: "oysters", name: "Oyster tasting in Mali Ston by private boat", day: 10, price: 55, unit: "person"},
      {id: "wine", name: "Wine tasting on the Pelješac peninsula", day: 10, price: 45, unit: "person"}
    ] },
  { id: "best", kind: "tours", title: "Best of Croatia: Dubrovnik to Zagreb", from: "Dubrovnik", to: "Zagreb", length: "7 days",
    images: ["dubrovnik-harbour","split-riva","plitvice-boardwalk"],
    copy: "A seven-day private tour from Dubrovnik to Zagreb by way of Ston, Split and Plitvice Lakes, with your own driver, local guides and door-to-door transfers.",
    path: "tours/best-of-croatia-7-day-private-tour-dubrovnik-to-zagreb/",
    page: "private-multi-day-tours/dubrovnik-to-zagreb/",
    stops: ["Ston","Split","Klis","Salona","Split","Plitvice Lakes"],
    related: ["highlights","pearls","parks","countries","wine","alps"],
    included: ["Private car and professional driver for all transfers and touring days","Airport pick-up in Dubrovnik and drop-off in Zagreb","Private local guides in Dubrovnik, the Split area, Plitvice Lakes and Zagreb","Entrance tickets on day 4 for the sites in the Split area","Plitvice Lakes National Park tickets on day 5","Accommodation in 4 or 5-star hotels"],
    excluded: ["Flights","Entrance to the Dubrovnik city walls","Meals and drinks","Optional activities: wine and oyster tasting, Dubrovnik Pass, Trakošćan and Varaždin","Gratuities"],
    extras: [
      {id: "walls", day: 2, name: "Private guide on Dubrovnik’s city walls", price: 120, unit: "group"},
      {id: "pass", day: 2, name: "One-day Dubrovnik Pass", price: 40, unit: "person"},
      {id: "wine", day: 3, name: "Pelješac wine tasting", price: 45, unit: "person"},
      {id: "oysters", day: 3, name: "Oyster tasting in Mali Ston", price: 55, unit: "person"},
      {id: "castle", day: 6, name: "Trakošćan Castle and Varaždin with a guide and driver", price: 400, unit: "group"}
    ] },
  { id: "krka", kind: "days", title: "Krka National Park", from: "Split", minutes: 360, pickup: "09:00", fares: [370,400,430,460],
    images: ["krka-waterfalls","skradin-krka","sibenik-cathedral"],
    copy: "From Split to Krka National Park with your own driver: up to four hours at the waterfalls, with Visovac, Roški Slap and Šibenik as options.",
    path: "croatia-private-day-trips/from-split/krka-national-park/",
    page: "private-day-trips/from-split/krka-national-park/",
    stops: ["Krka"],
    extras: [
      {id: "visovac-roski-slap", name: "Visovac and Roški Slap by park boat", price: 100, unit: "vehicle", minutes: 60, points: ["Krka","Visovac","Roški Slap"], note: "Price for your driver’s additional time. Boat tickets are not included and are bought in the park.", excludes: ["sibenik","guide-sibenik"]},
      {id: "sibenik", name: "Šibenik, up to 2 hours", price: 120, unit: "vehicle", minutes: 120, points: ["Krka","Šibenik"]},
      {id: "guide-sibenik", name: "Tour guide for Šibenik", price: 120, unit: "group", requires: "sibenik"},
      {id: "hour", name: "Extra hour at Krka", price: 60, unit: "hour", max: 4, minutes: 60},
      {id: "guide", name: "Tour guide for Skradinski Buk", price: 150, unit: "group", group: "guide"},
      {id: "guide-skradinski-buk-visovac", name: "Tour guide for Skradinski Buk and Visovac", price: 190, unit: "group", group: "guide"},
      {id: "guide-skradinski-buk-visovac-roski-slap", name: "Tour guide for Skradinski Buk, Visovac and Roški Slap", price: 250, unit: "group", group: "guide", excludes: ["sibenik","guide-sibenik"]},
      {id: "wine-tasting", name: "Wine tasting", price: 65, unit: "person", group: "wine", excludes: ["sibenik","guide-sibenik"]},
      {id: "lunch-wine-pairing", name: "Lunch with wine pairing", price: 140, unit: "person", group: "wine", excludes: ["sibenik","guide-sibenik"]}
    ] },
  { id: "mostar", kind: "days", title: "Mostar & Kravice Waterfalls", from: "Split", minutes: 540, pickup: "08:00", fares: [550,580,610,640],
    images: ["mostar-bridge-day","coast-drive"],
    copy: "From Split to Mostar and back in a day with your own driver: a guided walk of the old town, time to yourselves by the Old Bridge and an hour at Kravice Waterfalls.",
    path: "croatia-private-day-trips/from-split/mostar-and-kravice-waterfalls/",
    page: "private-day-trips/from-split/mostar-and-kravice-waterfalls/",
    stops: ["Mostar","Kravice"],
    included: ["Licensed local guide for Mostar old town, up to 1 hour"],
    extras: [
      {id: "hour", name: "Extra hour in Mostar or at Kravice", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "klis", kind: "days", title: "Klis Fortress, Salona & Split", from: "Split", minutes: 330, pickup: "09:00", fares: [570,600,620,650],
    images: ["klis-fortress","split-peristyle","split-riva"],
    copy: "A fortress on a mountain pass, the ruins of a Roman capital and an emperor’s palace that became a city: three sites around Split in half a day, with a licensed guide included at each.",
    path: "croatia-private-day-trips/from-split/klis-fortress-salona-and-split/",
    page: "private-day-trips/from-split/klis-fortress-salona-and-split/",
    stops: ["Klis","Salona"],
    included: ["Licensed guide at Klis Fortress, Salona and in Split"],
    extras: [
      {id: "ticket-klis", name: "Entrance ticket: Klis Fortress", price: 14, unit: "person", always: true},
      {id: "ticket-salona", name: "Entrance ticket: Salona", price: 10, unit: "person", always: true},
      {id: "ticket-cellars", name: "Entrance ticket: cellars of Diocletian’s Palace", price: 12, unit: "person", always: true},
      {id: "ticket-cathedral", name: "Entrance ticket: Cathedral of St Domnius", price: 7, unit: "person", always: true},
      {id: "ticket-jupiter", name: "Entrance ticket: Temple of Jupiter", price: 5, unit: "person", always: true},
      {id: "hour", name: "Extra hour with your driver", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "plitvice-day", kind: "days", title: "Plitvice Lakes", from: "Split", minutes: 540, pickup: "08:00", fares: [570,600,630,660],
    images: ["plitvice-lakes","plitvice-boardwalk","adriatic-coast-road"],
    copy: "Three hours north of Split lies Croatia’s most famous national park. Go with your own driver, and walk the lakes for up to three hours with a licensed guide who is included in the price.",
    path: "croatia-private-day-trips/from-split/plitvice-lakes/",
    page: "private-day-trips/from-split/plitvice-lakes/",
    stops: ["Plitvice Lakes"],
    included: ["Licensed guide at Plitvice Lakes, up to 3 hours"],
    extras: [
      {id: "hour", name: "Extra hour at Plitvice Lakes", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "trogir-day", kind: "days", title: "Trogir", from: "Split", minutes: 240, pickup: "09:00", fares: [250,280,310,340],
    images: ["tours/trogir-aerial","trogir-kamerlengo"],
    copy: "A half day in Trogir old town with your own driver from Split, with a licensed guide and a visit to a local winery as options you can add.",
    path: "croatia-private-day-trips/from-split/trogir/",
    page: "private-day-trips/from-split/trogir/",
    stops: ["Trogir"],
    extras: [
      {id: "trogir-guide", name: "Licensed tour guide for Trogir old town", price: 140, unit: "group", note: "Private guided tour on foot, up to 1 h 30 min."},
      {id: "wine-tasting", name: "Wine tasting at a local winery", price: 65, unit: "person", group: "wine"},
      {id: "wine-tasting-time", name: "Extra time for car and driver, up to 2 hours", price: 120, unit: "vehicle", minutes: 120, mandatoryWith: "wine-tasting"},
      {id: "wine-food-pairing", name: "Wine tasting and food pairing (4 courses) at a local winery", price: 135, unit: "person", group: "wine"},
      {id: "wine-food-pairing-time", name: "Extra time for car and driver, up to 3 hours", price: 180, unit: "vehicle", minutes: 180, mandatoryWith: "wine-food-pairing"}
    ] },
  { id: "dubrovnik-day", kind: "days", title: "Dubrovnik", from: "Split", minutes: 600, pickup: "08:00", fares: [820,850,870,900],
    images: ["tours/dubrovnik-old-town","dubrovnik-harbour","dubrovnik-dusk"],
    copy: "Dubrovnik and back in a day from Split, with your own driver, up to four hours in the city and a licensed guide for the old town included in the price.",
    path: "croatia-private-day-trips/from-split/dubrovnik/",
    page: "private-day-trips/from-split/dubrovnik/",
    stops: ["Dubrovnik"],
    included: ["Licensed guide for Dubrovnik old town, up to 1 h 30 min"],
    extras: [
      {id: "hour", name: "Extra hour in Dubrovnik", price: 60, unit: "hour", max: 4, minutes: 60},
      {id: "city-walls-guided", name: "Additional guided tour of the city walls", price: 100, unit: "group", note: "Price per group. Tickets for the city walls are not included."}
    ] },
  { id: "dubrovnik-kotor-and-perast-montenegro", kind: "days", title: "Montenegro: Perast & Kotor", from: "Dubrovnik", minutes: 525, pickup: "08:00", fares: [630,660,690,720],
    images: ["tours/our-lady-of-the-rocks","tours/perast","tours/perast-st-george-island"],
    copy: "From Dubrovnik to the Bay of Kotor and back with a private driver, with a licensed guide in Perast and Kotor, the tickets for Our Lady of the Rocks and the Kotor tax all included in the price.",
    path: "croatia-private-day-trips/from-dubrovnik/kotor-and-perast-montenegro/",
    page: "private-day-trips/from-dubrovnik/kotor-and-perast-montenegro/",
    stops: ["Perast","Our Lady of the Rocks","Kotor"],
    included: ["Licensed guide in Perast and Kotor","Tickets for the islet of Our Lady of the Rocks","Kotor tax"],
    extras: [
      {id: "hour", name: "Extra hour in Montenegro", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "dubrovnik-mostar-and-kravice-waterfalls", kind: "days", title: "Mostar & Kravice Waterfalls", from: "Dubrovnik", minutes: 555, pickup: "08:00", fares: [550,580,610,640],
    images: ["mostar-old-town","tours/mostar-bridge","mostar-bridge-day"],
    copy: "From Dubrovnik to Mostar and back in a day with a private driver, with a licensed guide for the old town included in the price and a stop at Kravice Waterfalls on the return.",
    path: "croatia-private-day-trips/from-dubrovnik/mostar-and-kravice-waterfalls/",
    page: "private-day-trips/from-dubrovnik/mostar-and-kravice-waterfalls/",
    stops: ["Mostar","Kravice"],
    included: ["Licensed local guide for Mostar old town, up to 1 hour"],
    extras: [
      {id: "hour", name: "Extra hour in Mostar or at Kravice", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "dubrovnik-ston-wine-and-oyster-tour", kind: "days", title: "Ston wine and oyster tour", from: "Dubrovnik", minutes: 270, pickup: "09:00", fares: [260,290,320,350], priceOnNextStep: true, baseMinutes: 180, length: "4 h 30 min to 6 h 30 min",
    images: ["tours/ston-walls","tours/ston-walls-aerial","oysters"],
    copy: "A private day trip from Dubrovnik to Ston with your own driver: free time in the walled town, then a wine tasting, an oyster tasting or both, as you choose.",
    path: "croatia-private-day-trips/from-dubrovnik/ston-wine-and-oyster-tour/",
    page: "private-day-trips/from-dubrovnik/ston-wine-and-oyster-tour/",
    stops: ["Ston"],
    requireOneOf: {"ids":["wine-tasting","oyster-tasting"],"message":"A tasting is part of this day trip. Please choose the wine tasting, the oyster tasting or both."},
    extras: [
      {id: "wine-tasting", name: "Wine tasting on Pelješac", price: 50, unit: "person"},
      {id: "wine-tasting-time", name: "Extra time for car and driver, up to 2 hours", price: 120, unit: "vehicle", minutes: 120, mandatoryWith: "wine-tasting"},
      {id: "oyster-tasting", name: "Oyster tasting in Mali Ston", price: 60, unit: "person"},
      {id: "oyster-tasting-time", name: "Extra time for car and driver, up to 1 h 30 min", price: 90, unit: "vehicle", minutes: 90, mandatoryWith: "oyster-tasting"}
    ] },
  { id: "dubrovnik-korcula-and-peljesac-wine-tasting", kind: "days", title: "Korčula & Pelješac wine tasting", from: "Dubrovnik", minutes: 525, pickup: "08:45", fares: [620,650,680,710],
    images: ["tours/korcula","tours/korcula-tower","tours/orebic"],
    copy: "From Dubrovnik to the island town of Korčula and back in a day with your own driver, with a wine tasting on the Pelješac peninsula on the way and a licensed guide for Korčula old town included in the price.",
    path: "croatia-private-day-trips/from-dubrovnik/korcula-and-peljesac-wine-tasting/",
    page: "private-day-trips/from-dubrovnik/korcula-and-peljesac-wine-tasting/",
    stops: ["Pelješac","Orebić","Korčula","Orebić"],
    included: ["Licensed guide for Korčula old town, up to 1 h 30 min"],
    extras: [
      {id: "wine-tasting", name: "Wine tasting on Pelješac", price: 50, unit: "person", always: true},
      {id: "ferry-tickets", name: "Ferry tickets Orebić – Korčula", price: 8, unit: "person", always: true},
      {id: "ston-lunch-stop", name: "Stop for lunch in Ston", price: 60, unit: "hour", max: 4, minutes: 60, note: "Price for the extra time of the car and driver. Lunch is paid by you."}
    ] },
  { id: "dubrovnik-cavtat-and-konavle", kind: "days", title: "Cavtat & Konavle", from: "Dubrovnik", minutes: 300, pickup: "09:30", fares: [570,600,630,660],
    images: ["tours/cavtat","tours/sokol-grad-konavle"],
    copy: "The harbour town of Cavtat and the villages, mills and fortress of the Konavle valley, with your own driver from Dubrovnik and a licensed guide included in the price.",
    path: "croatia-private-day-trips/from-dubrovnik/cavtat-and-konavle/",
    page: "private-day-trips/from-dubrovnik/cavtat-and-konavle/",
    stops: ["Cavtat","Čilipi","Sokol Grad","Ljuta"],
    included: ["Licensed guide for Cavtat and the Konavle region"],
    extras: [
      {id: "lunch-konavoski-dvori", name: "Traditional lunch at Konavoski Dvori", price: 0, unit: "vehicle", minutes: 90, note: "We reserve the table at no charge. Lunch is paid by you at the restaurant."},
      {id: "hour", name: "Extra hour (driver and car)", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "dubrovnik-split", kind: "days", title: "Split", from: "Dubrovnik", minutes: 600, pickup: "08:00", fares: [820,850,870,900],
    images: ["tours/split-peristyle","split-riva","split-bell-tower"],
    copy: "Split and back in a day from Dubrovnik with a private driver: up to four hours in the city, a licensed guide for the old town included in the price and the entrance tickets arranged in advance.",
    path: "croatia-private-day-trips/from-dubrovnik/split/",
    page: "private-day-trips/from-dubrovnik/split/",
    stops: ["Split"],
    included: ["Licensed guide for Split old town, up to 1 h 30 min"],
    extras: [
      {id: "ticket-cellars", name: "Entrance ticket: cellars of Diocletian’s Palace", price: 12, unit: "person", always: true},
      {id: "ticket-cathedral", name: "Entrance ticket: Cathedral of St Domnius", price: 7, unit: "person", always: true},
      {id: "ticket-jupiter", name: "Entrance ticket: Temple of Jupiter", price: 5, unit: "person", always: true},
      {id: "hour", name: "Extra hour in Split", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "sibenik-krka-national-park", kind: "days", title: "Krka National Park", from: "Šibenik", minutes: 285, pickup: "09:30", fares: [320,350,380,410],
    images: ["skradin-krka","krka-waterfalls"],
    copy: "Krka is Šibenik’s own national park, twenty minutes from the town. Go with a private driver and have up to four hours at the waterfalls.",
    path: "croatia-private-day-trips/from-sibenik/krka-national-park/",
    page: "private-day-trips/from-sibenik/krka-national-park/",
    stops: ["Krka"],
    extras: [
      {id: "visovac-roski-slap", name: "Visovac and Roški Slap by park boat", price: 100, unit: "vehicle", minutes: 60, points: ["Krka","Visovac","Roški Slap"], note: "Price for your driver’s additional time. Boat tickets are not included and are bought in the park."},
      {id: "hour", name: "Extra hour at Krka", price: 60, unit: "hour", max: 4, minutes: 60},
      {id: "guide", name: "Tour guide for Skradinski Buk", price: 150, unit: "group", group: "guide"},
      {id: "guide-skradinski-buk-visovac", name: "Tour guide for Skradinski Buk and Visovac", price: 190, unit: "group", group: "guide"},
      {id: "guide-skradinski-buk-visovac-roski-slap", name: "Tour guide for Skradinski Buk, Visovac and Roški Slap", price: 250, unit: "group", group: "guide"},
      {id: "wine-tasting", name: "Wine tasting", price: 65, unit: "person", group: "wine"},
      {id: "lunch-wine-pairing", name: "Lunch with wine pairing", price: 140, unit: "person", group: "wine"}
    ] },
  { id: "sibenik-plitvice-lakes", kind: "days", title: "Plitvice Lakes", from: "Šibenik", minutes: 450, pickup: "08:45", fares: [570,600,630,660],
    images: ["plitvice-lakes","plitvice-boardwalk"],
    copy: "From Šibenik to Plitvice Lakes and back with a private driver, in about seven and a half hours, with a licensed park guide included in the price.",
    path: "croatia-private-day-trips/from-sibenik/plitvice-lakes/",
    page: "private-day-trips/from-sibenik/plitvice-lakes/",
    stops: ["Plitvice Lakes"],
    included: ["Licensed guide at Plitvice Lakes, up to 3 hours"],
    extras: [
      {id: "hour", name: "Extra hour at Plitvice Lakes", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "sibenik-mostar-and-kravice-waterfalls", kind: "days", title: "Mostar & Kravice Waterfalls", from: "Šibenik", minutes: 630, pickup: "07:30", fares: [670,700,730,760],
    images: ["mostar-old-town","kravice-waterfalls","mostar-bridge-day"],
    copy: "A full day from Šibenik into Herzegovina with a private driver: Mostar’s old town with a guide who is included, time of your own at the Old Bridge, and Kravice Waterfalls before the drive home.",
    path: "croatia-private-day-trips/from-sibenik/mostar-and-kravice-waterfalls/",
    page: "private-day-trips/from-sibenik/mostar-and-kravice-waterfalls/",
    stops: ["Mostar","Kravice"],
    included: ["Licensed local guide for Mostar old town, up to 1 hour"],
    extras: [
      {id: "hour", name: "Extra hour in Mostar or at Kravice", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "zadar-plitvice-lakes", kind: "days", title: "Plitvice Lakes", from: "Zadar", minutes: 390, pickup: "08:15", fares: [570,600,630,660],
    images: ["plitvice-lakes","plitvice-boardwalk"],
    copy: "Plitvice Lakes are an hour and three quarters from Zadar. A private driver takes you there, and a licensed guide, included in the price, shows you the park.",
    path: "croatia-private-day-trips/from-zadar/plitvice-lakes/",
    page: "private-day-trips/from-zadar/plitvice-lakes/",
    stops: ["Plitvice Lakes"],
    included: ["Licensed guide at Plitvice Lakes, up to 3 hours"],
    extras: [
      {id: "hour", name: "Extra hour at Plitvice Lakes", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "zadar-krka-national-park", kind: "days", title: "Krka National Park", from: "Zadar", minutes: 360, pickup: "09:00", fares: [370,400,430,460],
    images: ["krka-waterfalls","skradin-krka"],
    copy: "An hour south of Zadar, with your own driver: up to four hours among the Krka waterfalls, and Visovac, Roški Slap or Šibenik if you want more.",
    path: "croatia-private-day-trips/from-zadar/krka-national-park/",
    page: "private-day-trips/from-zadar/krka-national-park/",
    stops: ["Krka"],
    extras: [
      {id: "visovac-roski-slap", name: "Visovac and Roški Slap by park boat", price: 100, unit: "vehicle", minutes: 60, points: ["Krka","Visovac","Roški Slap"], note: "Price for your driver’s additional time. Boat tickets are not included and are bought in the park.", excludes: ["sibenik","guide-sibenik"]},
      {id: "sibenik", name: "Šibenik, up to 2 hours", price: 120, unit: "vehicle", minutes: 120, points: ["Krka","Šibenik"]},
      {id: "guide-sibenik", name: "Tour guide for Šibenik", price: 120, unit: "group", requires: "sibenik"},
      {id: "hour", name: "Extra hour at Krka", price: 60, unit: "hour", max: 4, minutes: 60},
      {id: "guide", name: "Tour guide for Skradinski Buk", price: 150, unit: "group", group: "guide"},
      {id: "guide-skradinski-buk-visovac", name: "Tour guide for Skradinski Buk and Visovac", price: 190, unit: "group", group: "guide"},
      {id: "guide-skradinski-buk-visovac-roski-slap", name: "Tour guide for Skradinski Buk, Visovac and Roški Slap", price: 250, unit: "group", group: "guide", excludes: ["sibenik","guide-sibenik"]},
      {id: "wine-tasting", name: "Wine tasting", price: 65, unit: "person", group: "wine", excludes: ["sibenik","guide-sibenik"]},
      {id: "lunch-wine-pairing", name: "Lunch with wine pairing", price: 140, unit: "person", group: "wine", excludes: ["sibenik","guide-sibenik"]}
    ] },
  { id: "zadar-mostar-and-kravice-waterfalls", kind: "days", title: "Mostar & Kravice Waterfalls", from: "Zadar", minutes: 720, pickup: "07:00", fares: [750,780,810,840],
    images: ["tours/mostar-bridge","kravice-waterfalls","mostar-bridge-day"],
    copy: "Bosnia and Herzegovina in a day from Zadar: a private car, a guide in Mostar who is already paid for, free time around the Old Bridge and a stop at Kravice Waterfalls.",
    path: "croatia-private-day-trips/from-zadar/mostar-and-kravice-waterfalls/",
    page: "private-day-trips/from-zadar/mostar-and-kravice-waterfalls/",
    stops: ["Mostar","Kravice"],
    included: ["Licensed local guide for Mostar old town, up to 1 hour"],
    extras: [
      {id: "hour", name: "Extra hour in Mostar or at Kravice", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "zadar-nin-and-pag-island", kind: "days", title: "Pag island & Nin", from: "Zadar", minutes: 450, pickup: "09:00", fares: [660,690,720,750],
    images: ["tours/nin","tours/pag"],
    copy: "The old royal town of Nin and its salt works, the bare white island of Pag and a tasting of its famous sheep’s cheese, in one day with your own driver from Zadar and a licensed guide for Nin and Pag included in the price.",
    path: "croatia-private-day-trips/from-zadar/nin-and-pag-island/",
    page: "private-day-trips/from-zadar/nin-and-pag-island/",
    stops: ["Nin","Pag"],
    included: ["Licensed guide for Nin and Pag"],
    extras: [
      {id: "ticket-nin-salt-works", name: "Guided tour ticket: Nin salt works", price: 17, unit: "person", always: true},
      {id: "cheese-tasting", name: "Pag cheese tasting", price: 60, unit: "person", always: true},
      {id: "hour", name: "Extra hour with your driver", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "zadar-split-and-trogir", kind: "days", title: "Split & Trogir", from: "Zadar", minutes: 480, pickup: "08:00", fares: [650,680,710,740],
    images: ["split-bell-tower","tours/trogir-aerial","trogir-kamerlengo"],
    copy: "Two UNESCO towns in one day from Zadar with a private driver: a guided walk in Trogir, a guided tour of Diocletian’s Palace in Split and free time by the sea, with the guide included in the price.",
    path: "croatia-private-day-trips/from-zadar/split-and-trogir/",
    page: "private-day-trips/from-zadar/split-and-trogir/",
    stops: ["Trogir","Split"],
    included: ["Licensed guide in Trogir and in Split"],
    extras: [
      {id: "ticket-trogir-cathedral", name: "Entrance ticket: Trogir Cathedral of St Lawrence", price: 12, unit: "person", always: true},
      {id: "ticket-kamerlengo", name: "Entrance ticket: Kamerlengo Fortress, Trogir", price: 9, unit: "person", always: true},
      {id: "ticket-cellars", name: "Entrance ticket: cellars of Diocletian’s Palace, Split", price: 12, unit: "person", always: true},
      {id: "ticket-cathedral", name: "Entrance ticket: Cathedral of St Domnius, Split", price: 7, unit: "person", always: true},
      {id: "ticket-jupiter", name: "Entrance ticket: Temple of Jupiter, Split", price: 5, unit: "person", always: true},
      {id: "hour", name: "Extra hour with your driver", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "zagreb-plitvice-lakes", kind: "days", title: "Plitvice Lakes", from: "Zagreb", minutes: 420, pickup: "08:00", fares: [500,530,560,590],
    images: ["plitvice-lakes","tours/rastoke","plitvice-boardwalk"],
    copy: "Two hours south of the capital, with your own driver and a licensed guide who is included in the price: Plitvice Lakes in a comfortable day from Zagreb.",
    path: "croatia-private-day-trips/from-zagreb/plitvice-lakes/",
    page: "private-day-trips/from-zagreb/plitvice-lakes/",
    stops: ["Plitvice Lakes"],
    included: ["Licensed guide at Plitvice Lakes, up to 3 hours"],
    extras: [
      {id: "hour", name: "Extra hour at Plitvice Lakes", price: 60, unit: "hour", max: 4, minutes: 60},
      {id: "rastoke-stop", name: "Rastoke, up to 1 hour", price: 60, unit: "vehicle", minutes: 60, points: ["Plitvice Lakes","Rastoke"]}
    ] },
  { id: "zagreb-varazdin-and-trakoscan-castle", kind: "days", title: "Trakošćan Castle & Varaždin", from: "Zagreb", minutes: 390, pickup: "09:00", fares: [690,720,760,790],
    images: ["tours/trakoscan-castle","tours/varazdin"],
    copy: "A white castle above a lake, an optional lunch on a hilltop among the vineyards and the baroque streets of Varaždin, in one easy day with your own driver from Zagreb and a licensed guide for the castle and the town included in the price.",
    path: "croatia-private-day-trips/from-zagreb/varazdin-and-trakoscan-castle/",
    page: "private-day-trips/from-zagreb/varazdin-and-trakoscan-castle/",
    stops: ["Trakošćan","Varaždin"],
    included: ["Licensed guide for Trakošćan Castle and Varaždin"],
    extras: [
      {id: "ticket-trakoscan", name: "Entrance ticket: Trakošćan Castle and museum", price: 12, unit: "person", always: true},
      {id: "hilltop-lunch", name: "Lunch at a hilltop restaurant before Varaždin", price: 0, unit: "vehicle", minutes: 75, note: "We reserve the table at no charge. Lunch is paid by you at the restaurant."},
      {id: "hour", name: "Extra hour with your driver", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "zagreb-ljubljana-and-lake-bled", kind: "days", title: "Lake Bled & Ljubljana", from: "Zagreb", minutes: 570, pickup: "08:00", fares: [770,800,830,860],
    images: ["tours/bled-island","tours/bled-castle","tours/bled-boats"],
    copy: "Slovenia in a day from Zagreb with your own driver: Lake Bled and its castle on the cliff, then a walking tour of Ljubljana, with a licensed guide included in the price.",
    path: "croatia-private-day-trips/from-zagreb/ljubljana-and-lake-bled/",
    page: "private-day-trips/from-zagreb/ljubljana-and-lake-bled/",
    stops: ["Bled","Ljubljana"],
    included: ["Licensed guide for Bled and Ljubljana"],
    extras: [
      {id: "ticket-bled-castle", name: "Entrance ticket: Bled Castle", price: 21, unit: "person", always: true},
      {id: "hour", name: "Extra hour (driver and car)", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "rovinj-truffle-hunting-and-motovun", kind: "days", title: "Truffle hunting & Motovun", from: "Rovinj", minutes: 420, pickup: "08:30", fares: [390,420,450,480], priceOnNextStep: true,
    images: ["tours/truffles","motovun"],
    copy: "A morning in the woods with a truffle hunter and his dogs, a light lunch of what the forest gives, and the walled hill town of Motovun, with your own driver from Rovinj.",
    path: "croatia-private-day-trips/from-rovinj/truffle-hunting-and-motovun/",
    page: "private-day-trips/from-rovinj/truffle-hunting-and-motovun/",
    stops: ["Motovun"],
    extras: [
      {id: "truffle-hunting", name: "Truffle hunting with a light lunch", price: 150, unit: "person", always: true},
      {id: "motovun-guide", name: "Licensed tour guide for Motovun", price: 140, unit: "group", note: "Private guided walk of the town. Price per group."},
      {id: "hour", name: "Extra hour (driver and car)", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "rovinj-pula", kind: "days", title: "Pula & Rovinj", from: "Rovinj", minutes: 300, pickup: "09:00", fares: [360,390,420,450],
    images: ["tours/pula-arena","rovinj"],
    copy: "Roman Pula and Venetian Rovinj in one half day with your own driver: a guided walk through each town, with the guide included in the price and the tickets for the Arena and the Forum arranged for you.",
    path: "croatia-private-day-trips/from-rovinj/pula/",
    page: "private-day-trips/from-rovinj/pula/",
    stops: ["Pula"],
    included: ["Licensed guide in Pula and in Rovinj"],
    extras: [
      {id: "ticket-pula-arena", name: "Entrance ticket: Pula amphitheatre (Arena)", price: 12, unit: "person", always: true},
      {id: "ticket-temple-of-augustus", name: "Entrance ticket: Temple of Augustus on the Forum", price: 4, unit: "person", always: true},
      {id: "olive-oil-tasting", name: "Olive oil tasting on the way back from Pula", price: 70, unit: "person", note: "About 1 hour at a local producer."},
      {id: "olive-oil-tasting-time", name: "Extra time for car and driver, 1 hour", price: 60, unit: "vehicle", minutes: 60, mandatoryWith: "olive-oil-tasting"},
      {id: "hour", name: "Extra hour (driver and car)", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "rovinj-postojna-cave-and-predjama-castle", kind: "days", title: "Postojna, Predjama & Ljubljana", from: "Rovinj", minutes: 600, pickup: "09:00", fares: [620,650,680,710],
    images: ["tours/postojna-cave","tours/postojna-cave-blue","tours/predjama-castle"],
    copy: "Slovenia’s most famous cave, the castle built into a cliff beside it and the riverside capital Ljubljana, in one full day with your own driver from Rovinj.",
    path: "croatia-private-day-trips/from-rovinj/postojna-cave-and-predjama-castle/",
    page: "private-day-trips/from-rovinj/postojna-cave-and-predjama-castle/",
    stops: ["Postojna","Predjama","Ljubljana"],
    extras: [
      {id: "ljubljana-guide", name: "Licensed tour guide for Ljubljana", price: 160, unit: "group", note: "Private guided walk of the old town. Price per group."},
      {id: "hour", name: "Extra hour (driver and car)", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "rovinj-brijuni-national-park", kind: "days", title: "Brijuni National Park", from: "Rovinj", minutes: 360, pickup: "08:30", fares: [390,420,450,480],
    images: ["tours/brijuni","rovinj"],
    copy: "The islands of Brijuni National Park from Rovinj with your own driver: a comfortable ride to the boat in Fažana, up to four hours for your visit, and the car waiting when you step back on shore.",
    path: "croatia-private-day-trips/from-rovinj/brijuni-national-park/",
    page: "private-day-trips/from-rovinj/brijuni-national-park/",
    stops: ["Fažana","Brijuni","Fažana"],
    extras: [
      {id: "hour", name: "Extra hour (driver and car)", price: 60, unit: "hour", max: 4, minutes: 60}
    ] },
  { id: "cave", kind: "boats", title: "Blue Cave and 5 islands", from: "Split", length: "10 hours", price: 1400,
    images: ["island-wake","hvar-harbour"],
    copy: "The Blue Cave on Biševo, the Monk Seal Cave, Stiniva on Vis, Budikovac, Palmižana and Hvar town in one day, on a private boat for up to 12 guests.",
    path: "croatia-private-boat-tours/from-split/blue-cave-and-5-islands/",
    page: "private-boat-tours/from-split/blue-cave-and-5-islands/",
    stops: ["Biševo","Vis","Budikovac","Pakleni Islands","Hvar"],
    included: ["Private boat for your group only, with a professional skipper","Fuel","Water, soft drinks and alcoholic drinks from the fridge on board","Fruit and snacks","Beach towels and warm jackets","Snorkelling and safety equipment","Shower and Wi-Fi on board","Insurance"],
    excluded: ["Blue Cave entrance tickets, paid on Biševo","Lunch","Personal expenses"] },
  { id: "hvar", kind: "boats", title: "Hvar and the Pakleni Islands", from: "Split", length: "9 hours", price: 1300,
    images: ["island-wake","hvar-harbour"],
    copy: "Hvar old town, the Pakleni Islands, the Red Rocks and Dubovica Bay, on a private boat from Split for up to 12 guests.",
    path: "croatia-private-boat-tours/from-split/hvar-and-pakleni-islands/",
    page: "private-boat-tours/from-split/hvar-and-pakleni-islands/",
    stops: ["Hvar","Pakleni Islands","Red Rocks","Dubovica"],
    included: ["Private boat for your group only, with a professional skipper","Fuel","Water, soft drinks and alcoholic drinks from the fridge on board","Fruit and snacks","Beach towels and warm jackets","Snorkelling and safety equipment","Shower and Wi-Fi on board","Insurance"],
    excluded: ["Lunch","Personal expenses"] },
  { id: "lagoon", kind: "boats", title: "Trogir, Blue Lagoon and Šolta", from: "Split", length: "5 hours", price: 900,
    images: ["trogir-aerial","island-wake"],
    copy: "Trogir old town, a swim in the Blue Lagoon and the bays of Šolta in five hours, on a private boat from Split for up to 12 guests.",
    path: "croatia-private-boat-tours/from-split/trogir-blue-lagoon-and-solta/",
    page: "private-boat-tours/from-split/trogir-blue-lagoon-and-solta/",
    stops: ["Trogir","Blue Lagoon","Maslinica","Nečujam"],
    included: ["Private boat for your group only, with a professional skipper","Fuel","Drinks from the fridge on board","Snorkelling and safety equipment","Warm jackets","Shower on board","Insurance"],
    excluded: ["Lunch","Personal expenses"] },
  { id: "elaphiti", kind: "boats", title: "Elaphiti Islands, full day", from: "Dubrovnik", length: "8 hours", price: 1000,
    images: ["dubrovnik","island-wake","dubrovnik-harbour"],
    copy: "The city walls from the sea, the Blue Cave and Green Caves on Koločep, sandy Šunj beach on Lopud and the bays of Šipan, on a private boat for up to 12 guests.",
    path: "croatia-private-boat-tours/from-dubrovnik/elaphiti-islands-full-day/",
    page: "private-boat-tours/from-dubrovnik/elaphiti-islands-full-day/",
    stops: ["Koločep","Lopud","Šipan","Sikirica Bay"],
    included: ["Private boat for your group only, with a skipper","Fuel and docking fees","Water, soft drinks, beer and wine on board","Masks and snorkels","Life vests and safety equipment"],
    excluded: ["Lunch","Personal expenses"] },
  { id: "elaphiti-islands-and-blue-cave-half-day", kind: "boats", title: "Blue Cave and Elaphiti Islands, half day", from: "Dubrovnik", length: "4 hours", price: 800,
    images: ["tours/dubrovnik-old-port","island-wake"],
    copy: "The city walls from the sea, a swim in the Blue Cave and the three Green Caves on Koločep, then Lopud old town or Šunj beach, in four hours on a private boat.",
    path: "croatia-private-boat-tours/from-dubrovnik/elaphiti-islands-and-blue-cave-half-day/",
    page: "private-boat-tours/from-dubrovnik/elaphiti-islands-and-blue-cave-half-day/",
    stops: ["Koločep","Lopud"],
    included: ["Private boat for your group only, with a skipper","Fuel and docking fees","Water, soft drinks, beer and wine on board","Masks and snorkels","Life vests and safety equipment"],
    excluded: ["Meals","Personal expenses"] },
  { id: "dubrovnik-sunset-cruise", kind: "boats", title: "Dubrovnik sunset cruise", from: "Dubrovnik", length: "1.5 hours", price: 550,
    images: ["dubrovnik-dusk","tours/dubrovnik-old-port"],
    copy: "Betina Cave, St Jacob beach, the Pigeon Cave on Lokrum and the sun going down behind the island, on a private boat from the Old Town port.",
    path: "croatia-private-boat-tours/from-dubrovnik/dubrovnik-sunset-cruise/",
    page: "private-boat-tours/from-dubrovnik/dubrovnik-sunset-cruise/",
    stops: ["Betina Cave","St Jacob beach","Lokrum"],
    included: ["Private boat for your group only, with a skipper","Fuel and docking fees","Water, soft drinks, beer and wine on board","Masks and snorkels","Life vests and safety equipment"],
    excluded: ["Meals","Personal expenses"] },
  { id: "blue-cave-and-vis", kind: "boats", title: "Blue Cave and Vis", from: "Hvar", length: "Full day", price: 1800,
    images: ["vis","tours/hvar-square","island-wake"],
    copy: "Budikovac, the Green Cave, the Blue Cave on Biševo, Stiniva on Vis and an afternoon at Palmižana, on a private boat from Hvar for up to 12 guests.",
    path: "croatia-private-boat-tours/from-hvar/blue-cave-and-vis/",
    page: "private-boat-tours/from-hvar/blue-cave-and-vis/",
    stops: ["Budikovac","Biševo","Vis","Pakleni Islands"],
    included: ["Private boat for your group only, with an experienced skipper","Fuel for the agreed route","Water","Snorkelling equipment","Swimming and sightseeing stops along the route"],
    excluded: ["Blue Cave and Green Cave entrance tickets, paid on site","Lunch and drinks","Personal expenses"] },
  { id: "red-rocks-and-the-south-shore", kind: "boats", title: "Red Rocks, the south shore and the Pakleni Islands", from: "Hvar", length: "7.5 hours", price: 1750,
    images: ["hvar","hvar-harbour","island-wake"],
    copy: "The Red Rocks, Dubovica, Zaraće, Milna, the vineyards of Sveta Nedjelja and the Pakleni Islands, on a private boat from Hvar for up to 12 guests.",
    path: "croatia-private-boat-tours/from-hvar/red-rocks-and-the-south-shore/",
    page: "private-boat-tours/from-hvar/red-rocks-and-the-south-shore/",
    stops: ["Red Rocks","Dubovica","Zaraće","Milna","Sveta Nedjelja","Pakleni Islands"],
    included: ["Private boat for your group only, with an experienced skipper","Fuel for the agreed route","Water","Snorkelling equipment","Swimming and sightseeing stops along the route"],
    excluded: ["Lunch and drinks ashore","Wine tasting in Sveta Nedjelja","Beach clubs and reserved tables","Personal expenses"] },
  { id: "ston", kind: "transfers", stop: "ston", from: "Split", to: "Dubrovnik", via: "Ston", minutes: 300, distance: 240, fares: [440,480,500,540],
    images: ["coast-drive","ston-walls-aerial","oysters"],
    copy: "A one-way private transfer down the coast, with a lunchtime stop in the walled town of Ston.",
    path: "croatia-private-transfers/split-to-dubrovnik-via-ston/" },
  { id: "plitvice", kind: "transfers", stop: "plitvice", from: "Split", to: "Zagreb", via: "Plitvice Lakes", minutes: 480, distance: 420, fares: [660,700,730,770],
    images: ["plitvice-boardwalk","coast-drive","adriatic-coast-road"],
    copy: "A one-way private transfer from the coast to the capital, with three hours at Plitvice Lakes on the way.",
    path: "croatia-private-transfers/split-to-zagreb-via-plitvice-lakes/" },
  { id: "blagaj", kind: "transfers", stop: "mostar", from: "Split", to: "Dubrovnik", via: "Mostar", minutes: 540, distance: 310, fares: [540,580,600,640],
    images: ["mostar-bridge-day","dubrovnik-harbour"],
    copy: "A one-way private transfer through Bosnia and Herzegovina, with stops in Mostar and Blagaj.",
    path: "croatia-private-transfers/split-to-dubrovnik-via-mostar/" },
  { id: "zadar", kind: "transfers", stop: "krka", from: "Split", to: "Zadar", via: "Krka Waterfalls", minutes: 300, distance: 165, fares: [450,490,500,540],
    images: ["skradin-krka","krka-waterfalls"],
    copy: "A one-way private transfer up the Dalmatian coast, with up to three hours at the waterfalls of Krka National Park on the way.",
    path: "croatia-private-transfers/split-to-zadar-via-krka-waterfalls/" },
  { id: "rovinj", kind: "transfers", stop: "plitvice", from: "Split", to: "Rovinj", via: "Plitvice Lakes", minutes: 630, distance: 560, fares: [700,740,760,800],
    images: ["rovinj","plitvice-boardwalk"],
    copy: "A one-way private transfer from Dalmatia to Istria, with three hours at Plitvice Lakes on the way.",
    path: "croatia-private-transfers/split-to-rovinj-via-plitvice-lakes/" },
  { id: "ljubljana", kind: "transfers", stop: "plitvice", from: "Split", to: "Ljubljana", via: "Plitvice Lakes", minutes: 600, distance: 510, fares: [700,740,760,800],
    images: ["adriatic-coast-road","plitvice-boardwalk"],
    copy: "A one-way private transfer from the Dalmatian coast to the Slovenian capital, with three hours at Plitvice Lakes on the way.",
    path: "croatia-private-transfers/split-to-ljubljana-via-plitvice-lakes/" }
].map(trip => trip.kind === 'transfers'
  ? {...withDriveTime(trip),title:transferTitle(trip,trip.via)}
  : trip.length ? trip : withDriveTime(trip));

function transferTitle({from,to},via) {
  return from + ' to ' + to + (via ? ' via ' + via : ' direct transfer');
}

function transferSlug({from,to,stop}) {
  const name = from + ' to ' + to + (stop ? ' via ' + stop : '');
  return normalizePlace(name).replace(/[^a-z0-9]+/g,'-');
}

// Keep the short booking IDs independent of the public route folders.
function transferFolder(route) {
  const fullStop = {plitvice:'plitvice-lakes', krka:'krka-waterfalls', klis:'trsteno-and-klis',
    sibenik:'sibenik-and-trogir', postojna:'postojna-and-predjama'};
  return transferSlug({...route,stop:fullStop[route.stop] || route.stop}).replace('me-ugorje','medjugorje');
}

function transferHref(route) {
  return sitePath + 'private-transfers/' + transferFolder(route) + '/' + directoryIndex;
}

function journeyHref(trip) {
  if (trip.kind === 'transfers') return transferHref(trip);
  return sitePath + trip.page + directoryIndex;
}

// Representative stops, in travel order. Return excursions share one home pin.
function journeyPoints(trip,via = []) {
  const stops = via.length ? via : trip.stops || transferStops[trip.stop]?.points || [trip.via];
  return [trip.from,...stops,trip.to || trip.from].filter(Boolean);
}

function journeyNote(trip) {
  if (trip.id === 'krka') return 'Spend up to four hours at Skradinski Buk. Walk past the old watermills and stop at the viewing points beside the falls.';
  if (trip.id === 'plitvice-day') return 'Explore the park for around three hours with a licensed local guide. Your route depends on the season and which trails are open.';
  if (trip.kind === 'boats') return 'Your skipper will adapt the stops to the weather and sea conditions.';
  if (trip.kind === 'days') return 'We’ll agree on a meeting point in ' + trip.from + ' and bring you back the same day.';
  return 'We’ll send a day-by-day plan showing the price and what it covers before you decide.';
}

function tripPrice(trip) {
  if (trip.priceOnNextStep) return 'Calculated in the next step';
  const price = trip.fares?.[0] ?? trip.price;
  if (!price) return 'Price on request';
  return 'From €' + price.toLocaleString('en-GB') + (trip.kind === 'boats' ? ' per boat' : ' per vehicle');
}

// Both the itinerary and the booking form use the same rules, including when
// a guest follows a saved URL or changes their party size.
function extraLimit(extra, guests) {
  return extra.unit === 'person' ? guests : extra.max || 1;
}

function extraRestriction(extra, extras, selected) {
  const name = id => extras.find(item => item.id === id).name;
  if (extra.always) return 'Required for every guest';
  if (extra.mandatoryWith) return 'Required with ' + name(extra.mandatoryWith);
  if (extra.requires && !selected[extra.requires]) return 'Available with ' + name(extra.requires);
  const clash = extras.find(other => selected[other.id] &&
    (other.excludes?.includes(extra.id) || extra.excludes?.includes(other.id)));
  return clash ? 'Unavailable with ' + clash.name : '';
}

function tourQuantities(trip, requested, guests) {
  const extras = trip.extras || [];
  const selected = {};
  // A list of IDs means one of each option, with all guests participating.
  if (Array.isArray(requested)) {
    requested = Object.fromEntries(extras.filter(extra => requested.includes(extra.id))
      .map(extra => [extra.id,extra.unit === 'person' ? guests : 1]));
  }
  for (const extra of extras) {
    const count = Math.floor(requested[extra.id]);
    if (!(count > 0) || extra.always || extra.mandatoryWith || extra.requires) continue;
    if (extraRestriction(extra,extras,selected)) continue;
    if (extra.group && extras.some(other => other.group === extra.group && selected[other.id])) continue;
    selected[extra.id] = Math.min(count,extraLimit(extra,guests));
  }
  for (const extra of extras) {
    if (extra.always || (extra.mandatoryWith && selected[extra.mandatoryWith])) {
      selected[extra.id] = extra.unit === 'person' ? guests : 1;
    } else if (extra.requires && requested[extra.id] > 0 && !extraRestriction(extra,extras,selected)) {
      selected[extra.id] = 1;
    }
  }
  return selected;
}

function changeTourExtra(trip, quantities, id, count) {
  const extra = trip?.extras?.find(item => item.id === id);
  if (!extra) return;
  if (count > 0 && extra.group) {
    for (const other of trip.extras) {
      if (other.group === extra.group) delete quantities[other.id];
    }
  }
  quantities[id] = count;
}

function missingTourChoice(trip, quantities) {
  const rule = trip?.requireOneOf;
  return rule && !rule.ids.some(id => quantities[id] > 0) ? rule.message : '';
}


// The written offer for each sightseeing stop applies in either direction.
// A missing price needs a separate quote. Zero is a request with no vehicle surcharge.
const extraHour = {id:'hour',name:'Extra time',price:60,unit:'hour',max:4,minutes:60};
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
    name:'Mostar', points:['Mostar','Blagaj'], image:'mostar-bridge-day',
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
    name:'Trsteno Arboretum and Klis Fortress', points:['Trsteno','Klis'], image:'klis-fortress',
    description:'Visit the arboretum at Trsteno and the fortress above Split.',
    extras:[
      {id:'guide',name:'Private guide at Klis Fortress'},
      {id:'lunch',name:'An hour for lunch at Klis',price:60,minutes:60,note:'Meal paid locally'},
      extraHour
    ]
  },
  sibenik: {
    name:'Šibenik and Trogir', points:['Šibenik','Trogir'], image:'sibenik-cathedral',
    description:'Allow 90 minutes in each of the two old towns.',
    extras:[{id:'guide',name:'Private guide in Šibenik or Trogir'},wineryVisit,extraHour]
  },
  postojna: {
    name:'Postojna and Predjama', points:['Postojna','Predjama'],
    description:'Explore Postojna Cave and the castle at Predjama.',
    extras:[
      {id:'cave',group:'visit',name:'Visit only Postojna Cave',price:0,minutes:-60,points:['Postojna']},
      {id:'castle',group:'visit',name:'Visit only Predjama Castle',price:0,minutes:-60,points:['Predjama']},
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
