// Shared by the homepage, collection grids and related journeys.
function wrapIndex(i, length) { return (i + length) % length; }

function tripCard(trip, format = '') {
  const action = trip.page
    ? `a href="${journeyHref(trip)}"`
    : 'button aria-expanded="false" aria-controls="trip-detail"';
  const meta = trip.distance ? trip.length + ' · ' + trip.distance + ' km' +
    (format === 'home' ? ' (' + (trip.distance / 1.609344).toFixed(1) + ' mi)' : '') : trip.length + ' from ' + trip.from;
  return `
    <${action} class="trip-card" data-trip="${trip.id}">
      <span class="trip-image"><img src="${sitePath}images/${trip.images[0]}.webp" loading="lazy" alt=""><small>${categories[trip.kind]}</small></span>
      <span class="trip-content">
        <strong>${trip.title}</strong>
        <span class="trip-meta">${meta}</span>
        <span class="price">${tripPrice(trip)}</span>
        <span class="round">${icon('up-right')}</span>
      </span>
    </${trip.page ? 'a' : 'button'}>`;
}

function renderTrips(row, items) {
  row.hidden = items.length === 0;
  if (row.hidden) return;
  const grid = row.dataset.layout === 'grid';
  const cards = items.map(trip => tripCard(trip,grid ? 'home' : '')).join('');
  if (grid) {
    row.insertAdjacentHTML('beforeend', `<div class="wrap featured-grid" id="${row.id}-cards">${cards}</div>`);
    const list = row.querySelector('.featured-grid');
    list.addEventListener('click',event => {
      const card = event.target.closest('button.trip-card');
      if (card) showDetail(card,items);
    });
    row.append(row.querySelector('.view-all'));
    return;
  }
  row.insertAdjacentHTML('beforeend', `<div class="trip-viewport" id="${row.id}-cards"><div class="trip-track">${cards}</div></div>`);
  const track = row.querySelector('.trip-track');
  track.addEventListener('click', event => {
    const card = event.target.closest('button.trip-card');
    if (card) showDetail(card.dataset.copy ? track.querySelector(`[data-trip="${card.dataset.copy}"]`) : card, items);
  });
  const title = categories[row.dataset.kind] || row.querySelector('h2').textContent;
  initCarousel(row, title.replace(/^./, letter => letter.toLowerCase()));
}

// Journey previews and editorial cards use the same controls and loop behaviour.
function initCarousel(row, label) {
  const viewport = row.querySelector('.trip-viewport');
  const track = viewport.firstElementChild;
  const originals = [...track.children];
  const count = originals.length;
  if (count < 2 || !window.EmblaCarousel) return;

  const heading = row.querySelector('.flex');
  const viewAll = heading.querySelector('.view-all');

  heading.insertAdjacentHTML('beforeend', `
    <div class="trip-controls flex gap-2" hidden>
      <button type="button" class="round" aria-label="Previous ${label}" aria-controls="${viewport.id}">${icon('left')}</button>
      <button type="button" class="round" aria-label="Next ${label}" aria-controls="${viewport.id}">${icon('arrow')}</button>
      <span class="sr-only" aria-live="polite"></span>
    </div>`);
  const controls = row.querySelector('.trip-controls');
  const [previous, next, status] = controls.children;
  let carousel;
  let copies = [];
  function updateControls(api) {
    const index = api.selectedScrollSnap() % count;
    const title = [...originals[index].querySelectorAll('h3,strong')].map(item => item.textContent).join(', ');
    status.textContent = title + ' · ' + (index + 1) + ' / ' + count;
  }
  previous.addEventListener('click', () => carousel.scrollPrev(reduceMotion.matches));
  next.addEventListener('click', () => carousel.scrollNext(reduceMotion.matches));
  // The number of visible cards can change while a preview is open.
  track.addEventListener('focusin', event => {
    if (!carousel || !event.target.matches(':focus-visible')) return;
    const bounds = event.target.getBoundingClientRect();
    const edges = viewport.getBoundingClientRect();
    if (bounds.left < edges.left - 1 || bounds.right > edges.right + 1) {
      carousel.scrollTo(originals.indexOf(event.target), true);
    }
  });
  track.addEventListener('keydown', event => {
    if (!carousel || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const index = wrapIndex(originals.indexOf(event.target) + step, count);
    carousel.scrollTo(index, true);
    originals[index].focus({preventScroll:true});
  });

  // Measure the actual row, including its gaps. A fitting row has no drag or controls.
  function measure(available) {
    const cardWidth = originals[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).columnGap);
    const width = count * (cardWidth + gap) - gap;
    const overflow = width > available + 1;
    track.classList.toggle('is-static', !overflow);
    // A short loop can show opposite ends of the same card at both screen edges.
    const repeat = overflow && width - cardWidth - gap < viewport.clientWidth + 2;
    if (overflow === Boolean(carousel) && repeat === Boolean(copies.length)) return;
    const startIndex = (carousel?.selectedScrollSnap() || 0) % count;
    carousel?.destroy();
    carousel = null;
    copies.forEach(copy => copy.remove());
    copies = [];
    controls.hidden = !overflow;
    // Keep a single category link in reading order as the row changes layout.
    if (viewAll) {
      const focused = document.activeElement === viewAll;
      (overflow ? row : heading).append(viewAll);
      if (focused) viewAll.focus({preventScroll:true});
    }
    if (!overflow) {
      row.removeAttribute('aria-roledescription');
      return;
    }
    if (repeat) {
      copies = originals.map(card => {
        const copy = card.cloneNode(true);
        window.copyLocaleText?.(card,copy);
        if (copy.dataset.trip) {
          copy.dataset.copy = copy.dataset.trip;
          delete copy.dataset.trip;
        }
        copy.tabIndex = -1;
        copy.setAttribute('aria-hidden', 'true');
        return copy;
      });
      track.append(...copies);
    }
    row.setAttribute('aria-roledescription', 'carousel');
    carousel = EmblaCarousel(viewport, {
      loop:true, startIndex,
      align:() => heading.getBoundingClientRect().left - viewport.getBoundingClientRect().left,
      breakpoints:{'(max-width:767px)':{align:'center'}}
    });
    carousel.on('select', updateControls).on('reInit', updateControls);
    updateControls(carousel);
  }
  const observer = new ResizeObserver(([entry]) => {
    requestAnimationFrame(() => measure(entry.contentRect.width));
  });
  observer.observe(viewport);
}

const detail = $('#trip-detail');
let activeCard;
function setTripExpanded(card, expanded) {
  card.setAttribute('aria-expanded', expanded);
  card.closest('.trip-track')?.querySelector(`[data-copy="${card.dataset.trip}"]`)?.setAttribute('aria-expanded', expanded);
}
function closeDetail(returnFocus) {
  if (activeCard) {
    if (location.hash === '#trip-' + activeCard.dataset.trip) {
      history.replaceState(history.state, '', location.href.split('#')[0]);
    }
    setTripExpanded(activeCard, false);
    if (returnFocus) {
      activeCard.focus({preventScroll:true});
      visit(activeCard,20);
    }
  }
  detail.hidden = true;
  activeCard = null;
  window.ScrollTrigger?.refresh();
}
let previewMap, updatePreview;
function showDetail(card, items, instant = false) {
  if (activeCard === card) { closeDetail(true);return; }
  closeDetail(false);
  activeCard = card;
  setTripExpanded(card, true);
  const trip = items.find(item => item.id === card.dataset.trip);
  const directTransfer = trip.kind === 'transfers' && !trip.via;
  const inlinePlan = trip.kind !== 'transfers' && !trip.page;
  card.closest('.trip-viewport,.featured-grid')?.after(detail);
  detail.innerHTML = `
    <button class="round detail-close" aria-label="Close journey details">${icon('close')}</button>
    <div class="detail-gallery">
      <img class="cover" src="${sitePath}images/${trip.images[0]}.webp" alt="${trip.title}">
      <div class="thumb-row">${trip.images.map((img,i) => `<button aria-label="View photo ${i+1}" aria-pressed="${i===0}"><img src="${sitePath}images/${img}.webp" alt=""></button>`).join('')}</div>
    </div>
    <div class="detail-info">
      <h3>${trip.title}</h3>
      <p>${trip.copy}</p>
      <dl>
        <div><dt>Departing from</dt><dd>${trip.from}</dd></div>
        <div><dt>${trip.via ? 'Stop in' : 'Duration'}</dt><dd>${trip.via || trip.length}</dd></div>
        <div><dt>${trip.kind === 'boats' ? 'On board' : 'Vehicle options'}</dt><dd>${trip.kind === 'boats' ? 'Private skipper' : 'Car or minivan'}</dd></div>
        <div><dt>${['days','transfers'].includes(trip.kind) ? 'For up to 3 guests' : 'Price'}</dt><dd>${tripPrice(trip)}</dd></div>
      </dl>
      <div class="detail-actions"><a class="btn dark" href="${sitePath}booking.html?${trip.bookingQuery || 'trip=' + trip.id}"><span class="btn-track"><span>${directTransfer ? 'Request this transfer' : 'Request this trip'}</span></span></a>
        ${inlinePlan
          ? `<button type="button" class="text-link" aria-expanded="false" aria-controls="trip-plan">View itinerary ${icon('chevron')}</button>`
          : `<a class="text-link" href="${journeyHref(trip)}">${trip.kind === 'transfers' ? 'Route details' : 'Full itinerary'} ${icon('next')}</a>`}
      </div>
      ${inlinePlan ? `<div id="trip-plan" hidden>
        <ol>${journeyPoints(trip).map(name => `<li>${name}</li>`).join('')}</ol>
        <p>${journeyNote(trip)}</p>
      </div>` : ''}
    </div>`;
  setIcons(detail);
  detail.hidden = false;
  if (typeof createRouteMap === 'function' && trip.kind !== 'boats') {
    if (!previewMap) {
      previewMap = document.createElement('div');
      previewMap.className = 'map-preview';
      updatePreview = createRouteMap(null,previewMap);
    }
    detail.append(previewMap);
    updatePreview(trip.from,trip.to,[],null,trip);
  }
  window.ScrollTrigger?.refresh();
  detail.querySelector('.detail-close').addEventListener('click', () => closeDetail(true));
  const plan = detail.querySelector('#trip-plan');
  const toggle = detail.querySelector('[aria-controls="trip-plan"]');
  toggle?.addEventListener('click',() => {
    plan.hidden = !plan.hidden;
    toggle.setAttribute('aria-expanded',String(!plan.hidden));
    window.ScrollTrigger?.refresh();
  });
  const cover = detail.querySelector('.detail-gallery > .cover');
  const thumbnails = detail.querySelectorAll('.thumb-row button');
  thumbnails.forEach(button => button.addEventListener('click', () => {
    cover.src = button.querySelector('img').src;
    thumbnails.forEach(el => el.setAttribute('aria-pressed',el===button));
  }));
  detail.focus({preventScroll:true});
  if (instant) detail.scrollIntoView({behavior:'instant'});
  else visit(detail,20);
}

detail?.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeDetail(true);
});

// The same photographic category links close a collection and an individual journey.
function showOtherCollections(kindToOmit) {
  const collections = {
    tours:     {image:'dubrovnik-dusk',  caption:'7 to 12 days with your own driver'},
    boats:     {image:'adriatic',        caption:'Island trips from Split, Dubrovnik and Hvar'},
    days:      {image:'krka-waterfalls', caption:'Private day trips from six Croatian cities'},
    transfers: {image:'coast-drive',     caption:'Door to door, with time for a stop'}
  };
  $('.collection-links').innerHTML = experiencePages
    .filter(page => page.kind !== kindToOmit)
    .map(({kind,label,href}) => `
      <a href="${href}" class="relative overflow-hidden">
        <img class="cover" src="${sitePath}images/${collections[kind].image}.webp" loading="lazy" alt="">
        <span class="round">${icon('up-right')}</span>
        <h3>${label}</h3>
        <p>${collections[kind].caption}</p>
      </a>`).join('');
}
