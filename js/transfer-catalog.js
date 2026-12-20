// Published routes from https://croatia-tour-packages.com/croatia-private-transfers/.
// Each row holds the destination, km, minutes, four starting vehicle fares and optional stop.
// Keep both directions when published. Some reverse fares and journey times differ.
function routesFrom(from, rows) {
  return rows.map(([to,distance,minutes,fares,stop]) => ({from,to,distance,minutes,fares,stop}));
}
const bookingTransfers = [
  ...transferRoutes,
  ...journeys.filter(trip => trip.kind === 'transfers'),
  ...routesFrom('Šibenik', [
    ['Split',85,70,[180,220,230,270]],
    ['Zadar',90,60,[280,320,330,370]],
    ['Dubrovnik',300,240,[500,540,570,610]],
    ['Zagreb',340,195,[630,670,690,730]],
    ['Rovinj',430,270,[660,700,710,750]],
    ['Trieste',440,285,[740,780,800,840]],
    ['Venice',590,375,[960,1000,1130,1170]],
    ['Tivat',375,330,[780,820,880,920]],
    ['Kotor',390,360,[780,820,880,920]],
    ['Split Airport',60,50,[180,220,230,270]],
    ['Zadar Airport',80,55,[280,320,330,370]],
    ['Dubrovnik Airport',320,260,[540,580,600,640]],
    ['Zagreb Airport',345,200,[630,670,690,730]],
    ['Ljubljana Airport',500,315,[680,720,740,780]],
    ['Trieste Airport',470,300,[740,780,800,840]],
    ['Split',100,270,[400,440,460,500],'krka'],
    ['Split',85,240,[250,290,300,340],'trogir'],
    ['Zagreb',320,435,[660,700,730,770],'plitvice'],
    ['Ljubljana',450,555,[700,740,760,800],'plitvice'],
    ['Dubrovnik',300,360,[540,580,610,650],'ston'],
    ['Dubrovnik',370,570,[600,640,760,800],'mostar']
  ]),
  ...routesFrom('Dubrovnik', [
    ['Dubrovnik Airport',21,30,[75,90,85,100]],
    ['Cavtat',20,25,[75,90,85,100]],
    ['Orebić',115,105,[230,270,280,320]],
    ['Kotor',90,120,[430,470,480,520]],
    ['Makarska',155,135,[380,420,430,470]],
    ['Split',230,180,[380,420,430,470]],
    ['Split Airport',255,195,[540,580,600,640]],
    ['Trogir',255,195,[480,520,540,580]],
    ['Šibenik',300,240,[500,540,570,610]],
    ['Zadar',350,255,[580,620,640,680]],
    ['Split',240,300,[440,480,500,540],'ston'],
    ['Split',310,540,[540,580,600,640],'mostar'],
    ['Zadar',370,465,[720,760,780,820],'krka'],
    ['Sarajevo',275,540,[680,720,740,780],'mostar'],
    ['Trogir',265,330,[530,570,590,630],'ston'],
    ['Šibenik',320,420,[560,600,620,660],'klis']
  ]),
  ...routesFrom('Dubrovnik Airport', [
    ['Dubrovnik',21,30,[75,90,85,100]],
    ['Split',250,195,[540,580,600,640]],
    ['Orebić',135,120,[260,300,310,350]],
    ['Kotor',70,90,[430,470,480,520]],
    ['Tivat',60,90,[430,470,480,520]],
    ['Orašac',35,45,[120,150,140,170]]
  ]),
  ...routesFrom('Zadar', [
    ['Zadar Airport',12,30,[75,90,85,100]],
    ['Šibenik',90,60,[280,320,330,370]],
    ['Trogir',130,85,[280,320,330,370]],
    ['Split',160,105,[280,320,330,370]],
    ['Split Airport',135,90,[300,340,350,390]],
    ['Zagreb',285,165,[550,590,610,650]],
    ['Dubrovnik',350,255,[580,620,640,680]],
    ['Rovinj',360,240,[620,660,680,720]],
    ['Venice',500,330,[960,1000,1130,1170]],
    ['Zagreb',260,420,[630,670,700,740],'plitvice'],
    ['Rovinj',420,570,[670,710,730,770],'plitvice'],
    ['Ljubljana',370,540,[670,710,730,770],'plitvice'],
    ['Split',165,300,[450,490,500,540],'krka'],
    ['Split',175,330,[500,540,560,600],'sibenik'],
    ['Dubrovnik',370,465,[720,760,780,820],'krka']
  ]),
  ...routesFrom('Zadar Airport', [
    ['Šibenik',80,55,[280,320,330,370]],
    ['Split',150,90,[280,320,330,370]],
    ['Zadar',12,30,[75,90,85,100]]
  ]),
  ...routesFrom('Zagreb', [
    ['Zagreb Airport',17,30,[75,90,85,100]],
    ['Plitvice Lakes',130,120,[380,420,440,480]],
    ['Ljubljana',140,105,[380,420,430,470]],
    ['Opatija',175,120,[330,370,390,430]],
    ['Bled',195,135,[380,420,430,470]],
    ['Trieste',230,150,[430,470,490,530]],
    ['Rovinj',255,165,[480,520,540,580]],
    ['Pula',265,170,[540,580,600,640]],
    ['Zadar',285,165,[550,590,610,650]],
    ['Budapest',345,210,[530,570,590,630]],
    ['Venice',380,240,[580,620,640,680]],
    ['Split',410,240,[600,640,660,700]],
    ['Dubrovnik',600,360,[1070,1110,1180,1220]],
    ['Split',420,480,[660,700,730,770],'plitvice'],
    ['Zadar',260,420,[630,670,700,740],'plitvice'],
    ['Šibenik',320,435,[660,700,730,770],'plitvice'],
    ['Rovinj',430,570,[700,740,760,800],'plitvice'],
    ['Venice',390,465,[680,720,740,780],'postojna'],
    ['Rovinj',270,345,[530,570,590,630],'opatija']
  ]),
  ...routesFrom('Zagreb Airport', [
    ['Zagreb',17,30,[75,90,85,100]],
    ['Ljubljana',155,110,[380,420,430,470]],
    ['Split',415,240,[630,670,690,730]],
    ['Rovinj',270,170,[520,560,580,620]],
    ['Bled',210,140,[480,520,540,580]],
    ['Zadar',290,165,[550,590,610,650]]
  ]),
  ...routesFrom('Rovinj', [
    ['Split',500,330,[670,710,730,770]],
    ['Zagreb',255,165,[460,500,540,580]],
    ['Ljubljana',200,140,[420,460,480,520]],
    ['Bled',255,180,[470,510,530,570]],
    ['Trieste',105,105,[350,390,410,450]],
    ['Zadar',360,240,[670,710,730,770]],
    ['Venice',250,180,[530,570,580,620]],
    ['Opatija',95,75,[350,390,410,450]],
    ['Budapest',600,375,[820,860,880,920]],
    ['Zagreb Airport',270,170,[520,560,580,620]],
    ['Trieste Airport',140,140,[350,390,410,450]],
    ['Venice Airport',240,170,[530,570,580,620]],
    ['Ljubljana Airport',225,160,[420,460,480,520]],
    ['Pula Airport',40,40,[105,120,135,150]],
    ['Portorož Airport',70,60,[150,190,200,240]],
    ['Klagenfurt Airport',320,225,[430,470,490,530]],
    ['Split',560,630,[700,740,760,800],'plitvice'],
    ['Ljubljana',220,360,[460,500,520,560],'postojna'],
    ['Zagreb',430,570,[700,740,760,800],'plitvice']
  ])
];

// A typed address may suggest a town's stops, but only exact places have published fares.
function transferOptions(start, end, visited) {
  function town(text) {
    return text.split(',').map(findTransferLocation).find(Boolean)?.name;
  }
  const from = town(start), to = town(end);
  const exact = findTransferLocation(start) && findTransferLocation(end);
  const matches = new Map();
  // When there is no dedicated page for this direction, the operator offers the
  // same fare in reverse. A published directional price always takes precedence.
  for (const route of bookingTransfers) {
    const forward = route.from === from && route.to === to;
    const reverse = route.from === to && route.to === from;
    const id = route.stop || 'direct';
    if (!forward && (!reverse || matches.has(id))) continue;
    const stop = transferStops[route.stop];
    const points = stop ? [...stop.points] : [];
    if (!forward) points.reverse();
    matches.set(id, {
      id,stop,points,fares:exact ? route.fares : undefined,
      minutes:exact ? route.minutes : undefined,distance:exact ? route.distance : undefined,
      itinerary:forward && exact ? route.path : undefined,
      copy:forward && exact ? route.copy : undefined, image:forward && route.images?.[0]
    });
  }
  const stops = [...matches.values()].filter(item => item.stop);
  // Suggest a new place first, but leave the outbound stop available.
  stops.sort((a,b) => Number(a.id === visited) - Number(b.id === visited) || (a.minutes || 0) - (b.minutes || 0));
  return [
    matches.get('direct') || {id:'direct',points:[]},
    ...stops,
    {id:'custom',points:[]}
  ];
}

function extraLimit(extra, guests) {
  return extra.unit === 'person' ? guests : extra.max || 1;
}

// A person-based activity extends the drive once, regardless of how many guests join.
function transferQuote(option, vehicle, guests, selected = {}) {
  const fare = option.fares?.[vehicle] ?? option.price;
  const extras = [];
  for (const extra of option.stop?.extras || option.extras || []) {
    const limit = extraLimit(extra,guests);
    const value = Array.isArray(selected) ? (selected.includes(extra.id) ? limit : 0) : selected[extra.id];
    const quantity = Math.min(limit,Math.floor(value));
    if (!(quantity > 0)) continue;
    const cost = extra.price == null ? null : extra.price * quantity;
    extras.push({...extra,quantity,cost});
  }
  const pending = fare == null || extras.some(extra => extra.cost == null);
  const total = pending ? null : fare + extras.reduce((sum,extra) => sum + extra.cost,0);
  const minutes = option.minutes && option.minutes + extras.reduce((sum,extra) =>
    sum + (extra.minutes || 0) * (extra.unit === 'hour' ? extra.quantity : 1),0);
  const points = extras.find(extra => extra.points)?.points || option.points || [];
  return {fare,extras,total,minutes,points};
}

function transferTotal(legs) {
  if (legs.some(leg => leg.total == null)) return null;
  return legs.reduce((sum,leg) => sum + Math.round(leg.total * 100),0) / 100;
}

function returnTimeError(outDate, outTime, duration, backDate, backTime) {
  if (!outDate || !backDate) return '';
  if (backDate < outDate) return 'Choose a return date on or after your outward journey.';
  if (!outTime || !backTime) return '';
  const earliest = new Date(outDate + 'T' + outTime);
  earliest.setMinutes(earliest.getMinutes() + (duration || 1));
  if (new Date(backDate + 'T' + backTime) < earliest) {
    return 'Choose a later return pick-up so you have time to reach your destination.';
  }
  return '';
}
