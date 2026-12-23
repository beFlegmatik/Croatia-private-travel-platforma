// The page supplies the route copy and photographs. Behaviour is shared by all journeys.
const journey = journeys.find(item => item.id === document.body.dataset.journey);

// Use the same drag and settling behaviour as the journey rows in both views.
function setupGallery() {
  const gallery = $('.journey-gallery');
  if (!gallery) return;
  const images = [...gallery.querySelectorAll('img')];
  const count = images.length;
  if (!count) return;
  const multiple = count > 1;
  const label = multiple ? 'View all ' + count + ' photos' : 'View photo';
  gallery.insertAdjacentHTML('beforeend', `
    <button type="button" class="gallery-cover" aria-haspopup="dialog" aria-label="${label}">
      <span class="gallery-track" aria-hidden="true"></span>
      <span class="gallery-label">${icon('expand')}<span>${label}</span></span>
    </button>
    <div class="gallery-strip">
      <button type="button" aria-label="Previous photo">${icon('left')}</button>
      <div class="gallery-thumbs"></div>
      <button type="button" aria-label="Next photo">${icon('arrow')}</button>
    </div>
    <span class="sr-only" aria-live="polite" aria-atomic="true"></span>`);
  const cover = gallery.querySelector('.gallery-cover');
  const strip = gallery.querySelector('.gallery-strip');
  const thumbs = strip.querySelector('.gallery-thumbs');
  const status = gallery.querySelector('.sr-only');
  cover.firstElementChild.append(...images);
  strip.hidden = !multiple;

  const viewer = document.createElement('dialog');
  // Size the row before lazy photos load so the controls stay still while swiping.
  const ratios = images.map(image => {
    const width = Number(image.getAttribute('width'));
    const height = Number(image.getAttribute('height'));
    return width && height ? width / height : 16 / 9;
  });
  viewer.style.setProperty('--widest-photo', Math.max(1.5, ...ratios));
  viewer.id = 'gallery-dialog';
  viewer.setAttribute('aria-label', 'Tour photographs');
  viewer.setAttribute('data-lenis-prevent','');
  viewer.innerHTML = `
    <button class="round gallery-close" type="button" aria-label="Close photographs" autofocus>${icon('close')}</button>
    <figure>
      <div class="gallery-stage"><div class="gallery-track"></div></div>
      <figcaption>
        <span class="gallery-caption" aria-live="polite" aria-atomic="true"></span>
        <span class="gallery-controls">
          <button class="round" type="button" aria-label="Previous photograph">${icon('left')}</button>
          <span class="gallery-count"></span>
          <button class="round" type="button" aria-label="Next photograph">${icon('arrow')}</button>
        </span>
      </figcaption>
    </figure>`;
  document.body.append(viewer);
  const stage = viewer.querySelector('.gallery-stage');
  const caption = viewer.querySelector('.gallery-caption');
  const counter = viewer.querySelector('.gallery-count');
  const controls = viewer.querySelector('.gallery-controls');
  controls.hidden = !multiple;
  let current = 0;
  let enlarged;

  // The caption and thumbnail labels already describe these copies.
  images.forEach((image, i) => {
    image.draggable = false;
    const photo = image.cloneNode();
    photo.alt = '';
    stage.firstElementChild.append(photo);
    if (!multiple) return;
    photo.addEventListener('click', () => select(i));
    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.setAttribute('aria-label', 'Photo ' + (i + 1) + ', ' + image.alt);
    thumb.append(photo.cloneNode());
    thumb.addEventListener('click', () => select(i));
    thumbs.append(thumb);
  });

  function highlight(index, instant = false) {
    current = index;
    status.textContent = multiple ? (index + 1) + ' of ' + count + ', ' + images[index].alt : images[index].alt;
    if (!multiple) return;
    const active = thumbs.children[index];
    for (const button of thumbs.children) {
      button.setAttribute('aria-pressed', button === active);
      button.tabIndex = button === active ? 0 : -1;
    }
    const left = active.offsetLeft - (thumbs.clientWidth - active.offsetWidth) / 2;
    thumbs.scrollTo({left, behavior:instant || reduceMotion.matches ? 'instant' : 'smooth'});
  }

  function describe(index) {
    current = index;
    caption.textContent = images[index].alt;
    counter.textContent = (index + 1) + ' / ' + count;
    if (viewer.open && !reduceMotion.matches) {
      caption.animate([{opacity:.25}, {opacity:1}], {duration:320, easing:'ease-out'});
    }
  }

  function slider(viewport, onChange) {
    if (!multiple || !window.EmblaCarousel) return;
    const api = EmblaCarousel(viewport, {
      loop:true, align:'center', containScroll:false, startIndex:current, watchFocus:false,
      breakpoints:{'(prefers-reduced-motion: reduce)':{duration:0}}
    });
    api.on('select', () => onChange(api.selectedScrollSnap()));
    return api;
  }

  const inline = slider(cover, highlight);
  highlight(0, true);
  function select(index, instant = false) {
    index = wrapIndex(index, count);
    const api = viewer.open ? enlarged : inline;
    if (api) api.scrollTo(index, instant || reduceMotion.matches);
    else if (viewer.open) {
      // Without Embla, keep one complete photograph centred between the controls.
      const photo = images[index].cloneNode();
      photo.alt = '';
      stage.firstElementChild.replaceChildren(photo);
      describe(index);
    } else {
      cover.firstElementChild.style.transform = 'translateX(' + (-100 * index) + '%)';
      highlight(index, true);
    }
  }

  function navigation(root, buttons, viewport) {
    const [prev, next] = buttons.querySelectorAll(':scope > button');
    prev.addEventListener('click', () => select(current - 1));
    next.addEventListener('click', () => select(current + 1));
    root.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      select(current + (event.key === 'ArrowLeft' ? -1 : 1));
      if (thumbs.contains(event.target)) thumbs.children[current].focus({preventScroll:true});
    });

    // One photograph per horizontal trackpad gesture. Let vertical scrolling reach the page.
    let distance = 0;
    let wheelEnd;
    viewport.addEventListener('wheel', event => {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      event.stopPropagation();
      clearTimeout(wheelEnd);
      wheelEnd = setTimeout(() => { distance = 0; }, 160);
      if (distance === null) return;
      distance += event.deltaX;
      if (Math.abs(distance) < 20 && !event.deltaMode) return;
      select(current + Math.sign(distance));
      distance = null;
    }, {passive:false});
  }
  if (multiple) {
    navigation(gallery, strip, cover);
    navigation(viewer, controls, stage);
  }
  // Pressing a moving carousel can snap it back before the click arrives.
  let pressedIndex;
  cover.addEventListener('pointerdown', () => { pressedIndex = current; });
  cover.addEventListener('click', event => {
    describe(event.detail ? pressedIndex ?? current : current);
    viewer.showModal();
    enlarged = slider(stage, describe);
    if (!enlarged) select(current, true);
  });
  viewer.querySelector('.gallery-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => {
    enlarged?.destroy();
    select(current, true);
  });
}

function setupJourneyMap() {
  if (!journey.from) return;
  $('.journey-plan').insertAdjacentHTML('beforeend', '<div class="map-preview" role="img"></div>');
  createRouteMap(journey);
}

function setupRelatedTrips() {
  const trips = journey.related
    ? journey.related.map(id => journeys.find(trip => trip.id === id))
    : journeys.filter(trip => trip.kind === journey.kind &&
        (journey.kind === 'tours' || trip.from === journey.from));
  renderTrips($('#related-trips'), trips.filter(trip => trip && trip !== journey));
}

function setupRequests() {
  const href = new URL(sitePath + 'booking.html',location.href);
  href.searchParams.set('trip',journey.id);
  if (new URLSearchParams(location.search).get('demo') === '1') href.searchParams.set('demo','1');
  const links = $$('[data-request]');
  for (const link of links) link.href = href;
  setupTourExtras(journey, links);
}

setupGallery();
setupJourneyMap();
setupRequests();
setupRelatedTrips();
showOtherCollections(journey.kind);
startScrolling();
