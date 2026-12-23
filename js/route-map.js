// Match published stops to the local road network. Prefer the actual leg whenever
// one exists. For other pairs, join the quickest available set of reference legs.
const roadNetwork = new Map();
for (const [from,to,seconds,points] of roadLines) {
  for (const [a,b,line] of [[from,to,points],[to,from,points.slice().reverse()]]) {
    if (!roadNetwork.has(a)) roadNetwork.set(a,new Map());
    roadNetwork.get(a).set(b,{seconds,line});
  }
}

function roadPath(from,to) {
  const direct = roadNetwork.get(from)?.get(to);
  if (direct) return direct.line;
  if (!roadNetwork.has(from) || !roadNetwork.has(to)) return null;
  const best = new Map([[from,{seconds:0,legs:[]}]]);
  const pending = new Set([from]);
  while (pending.size) {
    let current;
    for (const name of pending) {
      if (!current || best.get(name).seconds < best.get(current).seconds) current = name;
    }
    const route = best.get(current);
    if (current === to) return route.legs.flat();
    pending.delete(current);
    for (const [name,leg] of roadNetwork.get(current)) {
      const seconds = route.seconds + leg.seconds;
      if (best.has(name) && best.get(name).seconds <= seconds) continue;
      best.set(name,{seconds,legs:[...route.legs,leg.line]});
      pending.add(name);
    }
  }
  return null;
}

function createRouteMap(trip,map = $('.map-preview')) {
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
    'Paklenica':[15.47,44.30], 'Kornati':[15.30,43.81], 'Pag':[15.06,44.44],
    'Motovun':[13.83,45.33], 'Nin':[15.18,44.23], 'Lokrum':[18.117,42.633],
    'Perast':[18.70,42.49], 'Trakošćan':[15.95,46.26], 'Varaždin':[16.34,46.31],
    'Brijuni':[13.77,44.92], 'Fažana':[13.80,44.93], 'Rastoke':[15.59,45.12],
    'Sveta Nedjelja':[16.59,43.14], 'Konavle':[18.37,42.52], 'Maslinica':[16.21,43.40],
    'Čilipi':[18.276,42.553], 'Sokol Grad':[18.409,42.542], 'Ljuta':[18.358,42.538],
    'Our Lady of the Rocks':[18.689,42.487], 'Zaraće':[16.508,43.153],
    'Sikirica Bay':[17.945,42.729], 'Betina Cave':[18.123,42.640], 'St Jacob beach':[18.131,42.635],
    'Nečujam':[16.33,43.38], 'Milna':[16.49,43.16], 'Pelješac':[17.46,42.91],
    'Počitelj':[17.73,43.13], 'Visovac':[15.97,43.86], 'Kaštela':[16.38,43.55],
    'Roški Slap':[15.975,43.904], 'Budikovac':[16.24,43.03],
    'Dubovica':[16.534,43.146], 'Red Rocks':[16.548,43.140]
  };
  for (const [from,to,,points] of roadLines) {
    places[from] = points[0];
    places[to] = points.at(-1);
  }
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
  map.removeAttribute('role');
  map.innerHTML = `
    <svg aria-hidden="true" class="map-filter" width="0" height="0"><defs>
      <filter id="route-colors" color-interpolation-filters="sRGB">
        <feColorMatrix values="1.386 0 0 0 -.0326  1.386 0 0 0 -.0326  1.386 0 0 0 -.0326  0 0 0 1 0"/>
        <feComponentTransfer>
          <feFuncR type="table" tableValues=".83 .967 .85 .78 .70"/>
          <feFuncG type="table" tableValues=".895 .96 .85 .79 .73"/>
          <feFuncB type="table" tableValues=".90 .935 .82 .76 .71"/>
        </feComponentTransfer>
      </filter>
    </defs></svg>
    <div class="map-surface" role="img"></div>
    <div class="map-tools">
      <button type="button" aria-label="Zoom in">${icon('plus')}</button>
      <button type="button" aria-label="Zoom out" disabled>${icon('minus')}</button>
      <button type="button" aria-label="Show entire route" disabled>${icon('expand')}</button>
    </div>
    <span class="map-key"><span class="map-status"></span><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a> · <a href="https://project-osrm.org/" target="_blank" rel="noopener noreferrer">OSRM</a></span>`;
  const surface = map.querySelector('.map-surface');
  const [plus,minus,fit] = map.querySelectorAll('.map-tools button');
  const base = new Image();
  base.alt = '';
  let route = [], paths = [], complete = [], ends = [], lines = [];
  let zoom = 1, panX = 0, panY = 0, drag, frameId;
  const clamp = (amount,size) => Math.max(-size,Math.min(size,amount));
  function setZoom(level) {
    const next = Math.max(1,Math.min(4,level));
    panX = next === 1 ? 0 : panX * next/zoom;
    panY = next === 1 ? 0 : panY * next/zoom;
    zoom = next;
    plus.disabled = zoom >= 4;
    minus.disabled = fit.disabled = zoom === 1;
    surface.tabIndex = zoom > 1 ? 0 : -1;
    surface.classList.toggle('zoomed',zoom > 1);
    draw();
  }
  plus.onclick = () => setZoom(zoom * Math.SQRT2);
  minus.onclick = () => setZoom(zoom < 1.42 ? 1 : zoom / Math.SQRT2);
  fit.onclick = () => setZoom(1);
  surface.addEventListener('pointerdown',event => {
    if (zoom === 1 || event.button || !event.isPrimary) return;
    surface.setPointerCapture(event.pointerId);
    drag = [event.clientX - panX,event.clientY - panY];
  });
  surface.addEventListener('pointermove',event => {
    if (!drag || !surface.hasPointerCapture(event.pointerId)) return;
    panX = event.clientX - drag[0];
    panY = event.clientY - drag[1];
    if (!frameId) frameId = requestAnimationFrame(() => { frameId = 0; draw(); });
  });
  surface.addEventListener('lostpointercapture',() => { drag = null; });
  surface.addEventListener('keydown',event => {
    if (zoom === 1 || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    panX += event.key === 'ArrowLeft' ? 45 : event.key === 'ArrowRight' ? -45 : 0;
    panY += event.key === 'ArrowUp' ? 45 : event.key === 'ArrowDown' ? -45 : 0;
    draw();
  });
  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    map.classList.add('in-view');
    visibility.disconnect();
  });
  visibility.observe(map);
  function draw() {
    const w = map.clientWidth, h = map.clientHeight;
    if (!w || !h || !base.naturalWidth) return;
    const points = lines.flat();
    const regional = !city && new Set(route).size < 2;
    const frame = regional ? [places.Ljubljana,places.Dubrovnik,...points] : points;
    // The local Natural Earth layer spans 3–29° E, 38–50° N.
    const project = ([lon,lat]) => [(lon-3)*72,(50-lat)*100];
    const [xs,ys] = [0,1].map(i => frame.map(point => project(point)[i]));
    const dx = Math.max(...xs)-Math.min(...xs), dy = Math.max(...ys)-Math.min(...ys);
    const scale = zoom * (city ? Math.min(w/280,h/210) :
      Math.min(Math.max(40,w-146)/Math.max(dx,1), Math.max(50,h-84)/Math.max(dy,1), w/30));
    panX = clamp(panX,(zoom-1)*w/2);
    panY = clamp(panY,(zoom-1)*h/2);
    const left = panX + (w-34-dx*scale)/2-Math.min(...xs)*scale;
    const top = panY + (h-10-dy*scale)/2-Math.min(...ys)*scale;
    const xy = point => {
      const [x,y] = project(point);
      return [left+x*scale,top+y*scale];
    };
    const paper = document.createElement('div');
    paper.className = 'map-paper';
    surface.replaceChildren(paper);
    // At close range WebKit magnifies strokes when drawing an SVG into canvas.
    // Let the SVG render at its final size there. Cache the denser regional views.
    if (scale > 1.4) {
      base.style.width = 1872*scale+'px';
      base.style.height = 1200*scale+'px';
      base.style.left = left+'px';
      base.style.top = top+'px';
      paper.append(base);
    } else {
      const canvas = document.createElement('canvas');
      const ratio = window.devicePixelRatio;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      const context = canvas.getContext('2d');
      context.scale(ratio,ratio);
      context.drawImage(base,left,top,1872*scale,1200*scale);
      paper.append(canvas);
    }
    const projected = lines.map(line => line.map(xy));
    if (!regional) {
      const strokes = projected.map((path,i) => path.length < 2 || !complete[i] ? '' :
        `<polyline pathLength="1" points="${path.map(([x,y]) => x.toFixed(1)+','+y.toFixed(1)).join(' ')}"/>`).join('');
      surface.insertAdjacentHTML('beforeend',`<svg class="map-route" aria-hidden="true">
        <g class="route-case">${strokes}</g><g class="route-ink">${strokes}</g></svg>`);
    }
    const contextCities = city ? ['Dubrovnik','Zadar','Hvar','Šibenik','Makarska'] :
      ['Split','Dubrovnik','Zadar','Mostar','Zagreb','Hvar','Korčula','Ston','Šibenik','Rijeka','Kotor','Makarska','Trogir','Pula','Ljubljana'];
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
      surface.append(pin);
      pins.push({pin,x,y});
    }
    const reserved = pins.map(({x,y}) => [x-7,x+7,y-7,y+7]);
    reserved.push([w-58,w,9,130],[0,Math.min(w,220),h-24,h]);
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
      const gap = city && pin.classList.contains('endpoint') ? 19 : 14;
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

  function update(from = '',to = '',via = [],back,journey = trip,additional = []) {
    const waypoints = (start,end,via,trip) => {
      const stopsOnRoute = trip ? journeyPoints(trip,via) : [start,...via,end];
      return stopsOnRoute.filter(Boolean).map(locate).filter((name,i,all) => !name || name !== all[i-1]);
    };
    const journeys = [city ? [city] : waypoints(from,to,via,journey)];
    if (back) journeys.push(waypoints(back.start,back.end,back.points));
    for (const leg of additional) journeys.push(waypoints(leg.from,leg.to,leg.points,leg.trip));
    const key = JSON.stringify(journeys);
    if (key === map.dataset.itinerary) return;
    map.dataset.itinerary = key;
    paths = journeys.map(path => path.filter(name => Object.hasOwn(places,name)));
    complete = paths.map((path,i) => path.length === journeys[i].length);
    route = paths.flat();
    ends = paths.flatMap(path => path.length ? [path[0],path.at(-1)] : []);
    lines = paths.map((path,i) => {
      // A missing custom stop must not silently turn into a direct drive.
      if (!complete[i]) return path.map(name => places[name]);
      const boat = (i ? additional[i-1]?.trip : journey)?.kind === 'boats';
      return path.flatMap((name,j) => {
        if (!j || boat) return [places[name]];
        return roadPath(path[j-1],name) || [places[name]];
      });
    });
    const unknown = journeys.some(path => path.includes(null));
    const caption = city ? city + ', Croatia, on the Dalmatian coast' :
      !unknown && paths.some(path => path.length > 1) ? 'Approximate route from ' + paths.filter(path => path.length).map(path => path.join(' to ')).join('. ') :
      'Regional overview';
    surface.setAttribute('aria-label',caption);
    map.querySelector('.map-status').textContent = unknown ? 'Route unavailable' : city ? '' : 'Approximate route';
    setZoom(1);
  }
  base.onload = draw;
  base.src = sitePath + 'images/adriatic-map.svg';
  new ResizeObserver(draw).observe(map);
  if (city || trip) update();
  return update;
}
