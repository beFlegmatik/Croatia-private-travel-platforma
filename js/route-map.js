// Local, non-interactive overviews. Only known stops are plotted.
function createRouteMap(trip) {
  const map = $('.map-preview');
  const city = map.dataset.city;
  const places = {
    ...Object.fromEntries(transferLocations.map(place => [place.name,place.point])),
    'Krka':[15.97,43.81], 'Trsteno':[17.98,42.71],
    'Postojna':[14.20,45.78], 'Predjama':[14.13,45.82],
    'Blagaj':[17.89,43.26], 'Kravice':[17.61,43.16],
    'Klis':[16.52,43.56], 'Salona':[16.48,43.54],
    'Biševo':[16.02,42.98], 'Šolta':[16.29,43.39],
    'Blue Lagoon':[16.17,43.44], 'Šipan':[17.87,42.73], 'Lopud':[17.95,42.69],
    'Koločep':[18.01,42.67], 'Pakleni Islands':[16.38,43.16], 'Vis':[16.19,43.06],
    'Paklenica':[15.47,44.30], 'Kornati':[15.30,43.81], 'Pag':[15.06,44.44]
  };
  // Simplified bends keep the main road connections on the mainland at preview scale.
  const coast = [[16.68,43.45],[16.90,43.40],[17.10,43.23],[17.46,43.06],[17.54,42.96]];
  const toDubrovnik = [...coast,places.Ston,[17.89,42.80]];
  const toKastela = [[16.49,43.52],[16.41,43.565],[16.36,43.568],[16.32,43.56]];
  const throughLika = [[16.33,43.64],[15.94,43.78],[15.59,44.06],[15.53,44.35],[15.32,44.70],[15.25,45.10]];
  const toZagreb = [...throughLika,[15.58,45.53]];
  const toLjubljana = [...toZagreb,[15.82,45.77],[15.16,45.83]];
  const toRijeka = [...throughLika,[15.27,45.40],[14.79,45.39],[14.44,45.34]];
  const toTrieste = [...toRijeka,[14.27,45.50],[13.93,45.62]];
  const toKotorBay = [...toDubrovnik,places.Dubrovnik,[18.27,42.56],[18.54,42.46]];
  const roads = {
    'Split–Ston':coast, 'Split–Dubrovnik':toDubrovnik,
    'Split Airport–Dubrovnik':[[16.38,43.57],[16.52,43.56],...toDubrovnik],
    'Split Ferry Port–Dubrovnik':toDubrovnik, 'Split–Gruž Port':toDubrovnik,
    'Split–Dubrovnik Airport':[...toDubrovnik,places.Dubrovnik,[18.20,42.62]],
    'Split–Zagreb':toZagreb, 'Split–Zagreb Airport':toZagreb,
    'Split–Ljubljana':toLjubljana, 'Split–Ljubljana Airport':[...toLjubljana,places.Ljubljana],
    'Split–Rovinj':[...toRijeka,[14.17,45.32],[13.90,45.22]],
    'Split–Trieste':toTrieste, 'Split–Trieste Airport':[...toTrieste,[13.75,45.72]],
    'Split–Venice':[...toTrieste,[13.52,45.84],[12.92,45.82],[12.26,45.49]],
    'Split–Kotor':[...toKotorBay,[18.67,42.49],[18.69,42.43]],
    'Split–Tivat':[...toKotorBay,[18.67,42.49]],
    'Split–Split Airport':toKastela, 'Split–Trogir':[...toKastela,places['Split Airport']],
    'Split Airport–Makarska':[[16.38,43.57],[16.52,43.56],[16.68,43.45],[16.90,43.40]],
    'Split Airport–Međugorje':[[16.38,43.57],[16.52,43.56],[16.95,43.50],[17.45,43.15]],
    'Dubrovnik–Dubrovnik Airport':[[18.16,42.63],[18.20,42.62],[18.24,42.58]],
    'Split–Mostar':[[16.65,43.44],[16.95,43.50],[17.37,43.46],[17.47,43.38]],
    'Split–Zadar':[[16.39,43.57],[15.96,43.55],[15.91,43.73],[15.57,43.88]],
    'Split–Krka':[[16.49,43.56],[16.32,43.64],[16.12,43.66]],
    'Split–Plitvice Lakes':[[16.30,43.64],[15.92,43.81],[15.60,44.04],[15.63,44.20],[15.82,44.26],[15.89,44.43],[15.74,44.58]],
    'Plitvice Lakes–Zagreb':[[15.55,45.15],[15.62,45.36],[15.54,45.52]]
  };
  const names = new Map(Object.keys(places).map(name => [normalizePlace(name),name]));
  names.set('krka national park','Krka');
  function locate(text) {
    const known = findTransferLocation(text);
    if (known) return known.name;
    // Prefer the specific stop in “Gruž Port, Dubrovnik” over the city.
    const value = normalizePlace(text).replace(/\s+\([a-z]{3}\)$/, '');
    for (const part of value.split(',')) {
      const name = names.get(part.trim());
      if (name) return name;
    }
    return null;
  }
  // Representative stops, in travel order. Return excursions share one home pin.
  const stops = {
    timeless:['Plitvice Lakes','Šibenik','Split','Ston','Dubrovnik','Krka','Zadar'],
    pearls:['Korčula','Hvar','Split','Krka'], alps:['Krka','Hvar','Split','Plitvice Lakes','Ljubljana','Bled'],
    highlights:['Plitvice Lakes','Split','Ston'], countries:['Kravice','Mostar','Blagaj','Dubrovnik','Kotor'],
    parks:['Plitvice Lakes','Zadar','Kornati','Zadar','Paklenica','Krka'], wine:['Pag','Zadar','Skradin','Split','Ston'],
    grand:['Ljubljana','Bled','Rovinj','Pula','Plitvice Lakes','Split','Ston'], best:['Ston','Split','Plitvice Lakes'],
    mostar:['Mostar','Kravice'], klis:['Klis','Salona'], krka:['Krka'], 'plitvice-day':['Plitvice Lakes'], blagaj:['Mostar','Blagaj'],
    hvar:['Pakleni Islands','Hvar'], lagoon:['Trogir','Blue Lagoon','Šolta'],
    cave:['Biševo','Vis','Hvar'], elaphiti:['Koločep','Lopud','Šipan'], zadar:['Krka']
  };
  const base = new Image();
  base.alt = '';
  let route = [], paths = [], ends = [];

  function draw() {
    const w = map.clientWidth, h = map.clientHeight;
    if (!w || !h || !base.naturalWidth) return;
    const lines = paths.map(stops => stops.flatMap((name,i) => {
      const prev = stops[i-1];
      const bends = roads[prev+'–'+name] || roads[name+'–'+prev]?.slice().reverse() || [];
      return [...bends,places[name]];
    }));
    const points = lines.flat();
    const regional = !city && new Set(route).size < 2;
    const frame = regional ? [places.Ljubljana,places.Dubrovnik,...points] : points;
    // The local Natural Earth layer spans 3–29° E, 38–50° N.
    const project = ([lon,lat]) => [(lon-3)*72,(50-lat)*100];
    const [xs,ys] = [0,1].map(i => frame.map(point => project(point)[i]));
    const dx = Math.max(...xs)-Math.min(...xs), dy = Math.max(...ys)-Math.min(...ys);
    const scale = city ? Math.min(w/280,h/210) :
      Math.min((w-112)/Math.max(dx,1), (h-58)/Math.max(dy,1), w/64);
    const left = (w-dx*scale)/2-Math.min(...xs)*scale;
    const top = (h-dy*scale)/2-Math.min(...ys)*scale;
    const xy = point => {
      const [x,y] = project(point);
      return [left+x*scale,top+y*scale];
    };

    // At close range WebKit magnifies strokes when drawing an SVG into canvas.
    // Let the SVG render at its final size there. Cache the denser regional views.
    if (scale > 1.4) {
      base.style.width = 1872*scale+'px';
      base.style.height = 1200*scale+'px';
      base.style.left = left+'px';
      base.style.top = top+'px';
      map.replaceChildren(base);
    } else {
      const canvas = document.createElement('canvas');
      const ratio = window.devicePixelRatio;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      const context = canvas.getContext('2d');
      context.scale(ratio,ratio);
      context.drawImage(base,left,top,1872*scale,1200*scale);
      map.replaceChildren(canvas);
    }
    const projected = lines.map(line => line.map(xy));
    if (!regional) {
      const strokes = projected.map(path => path.length < 2 ? '' : `<polyline points="${path.join(' ')}"/>`);
      map.insertAdjacentHTML('beforeend',`<svg aria-hidden="true">${strokes.join('')}</svg>`);
    }

    // Give the endpoints first choice of space. Keep labels clear of other stops and the line.
    const contextCities = city ? ['Dubrovnik','Zadar','Hvar','Šibenik','Makarska'] :
      regional ? ['Split','Zagreb','Dubrovnik','Zadar'] : [];
    const pins = [];
    for (const name of new Set([...ends,...route,...contextCities])) {
      const [x,y] = xy(places[name]);
      if (x<14 || y<16 || x>w-14 || y>h-16) continue;
      if (!route.includes(name) && pins.some(p => Math.hypot(p.x-x,p.y-y)<20)) continue;
      const pin = document.createElement('span');
      pin.className = 'map-pin' + (ends.includes(name) ? ' endpoint' : route.includes(name) ? ' waypoint' : '');
      pin.style.left = x+'px';
      pin.style.top = y+'px';
      pin.textContent = name;
      map.append(pin);
      pins.push({pin,x,y});
    }
    const reserved = pins.map(({x,y}) => [x-7,x+7,y-7,y+7]);
    // Sample each segment so that a label cannot cover a crossing between two pins.
    for (const path of projected) for (let i=1; i<path.length; i++) {
      const [x,y] = path[i-1];
      const dx = path[i][0]-x, dy = path[i][1]-y;
      const steps = Math.ceil(Math.hypot(dx,dy)/5);
      for (let j=0; j<steps; j++) {
        const px = x + dx*j/steps, py = y + dy*j/steps;
        reserved.push([px,px,py,py]);
      }
    }
    for (const item of pins) {
      item.width = item.pin.offsetWidth;
      item.height = item.pin.offsetHeight;
    }
    for (const {pin,x,y,width,height} of pins) {
      const gap = city && pin.classList.contains('endpoint') ? 19 : 12;
      const sides = [gap,-gap-width];
      if (x<w/2) sides.reverse();
      const options = [[sides[0],0],[sides[1],0],[-width/2,-gap-height/2],[-width/2,gap+height/2],
        [gap,-height],[-gap-width,height],[gap,height],[-gap-width,-height]];
      const position = options.find(([dx,dy]) => {
        const l = x+dx, r = l+width, t = y+dy-height/2, b = t+height;
        if (l<8 || r>w-8 || t<5 || b>h-5) return false;
        if (reserved.some(([x1,x2,y1,y2]) => l<x2+3 && r>x1-3 && t<y2+3 && b>y1-3)) return false;
        reserved.push([l,r,t,b]);
        return true;
      });
      if (!position) {
        if (route.includes(pin.textContent)) pin.textContent = '';
        else pin.remove();
      } else {
        pin.style.setProperty('--shift-x',position[0]+'px');
        pin.style.setProperty('--shift-y',position[1]+'px');
      }
    }
  }

  function update(from = '',to = '',via = [],back,journey = trip) {
    const next = city ? [city] : journey ? [journey.from,...(via.length ? via : stops[journey.id] || [journey.via]),journey.to || journey.from] : [locate(from),...via.map(locate),locate(to)];
    const journeys = [next];
    if (back) journeys.push([locate(back.start),...back.points.map(locate),locate(back.end)]);
    const visible = journeys.map(line => line.filter(name => Object.hasOwn(places,name)));
    if (paths.length && JSON.stringify(paths) === JSON.stringify(visible)) return;
    paths = visible;
    route = paths.flat();
    ends = paths.flatMap(path => path.length ? [path[0],path.at(-1)] : []);
    const caption = city ? city + ', Croatia, on the Dalmatian coast' :
      paths.some(path => path.length > 1) ? 'Approximate route from ' + paths.filter(path => path.length).map(path => path.join(' to ')).join('. Return from ') :
      'Regional overview' + (route.length ? ' showing ' + route[0] : '');
    map.setAttribute('aria-label',caption);
    draw();
  }
  base.onload = draw;
  base.src = sitePath + 'images/adriatic-map.svg';
  new ResizeObserver(draw).observe(map);
  if (city || trip) update();
  return update;
}
