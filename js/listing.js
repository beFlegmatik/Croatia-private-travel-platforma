const grid = $('.trip-grid');
const trips = journeys.filter(trip => trip.kind === currentCollection && (!departureCity || trip.from === departureCity));
// Use alternate gallery photographs where adjacent journeys share a cover.
for (const trip of trips) {
  if (['highlights','grand','hvar','ston'].includes(trip.id)) {
    [trip.images[0],trip.images[1]] = [trip.images[1],trip.images[0]];
  }
}
grid.insertAdjacentHTML('afterbegin',trips.map(tripCard).join(''));

// Keep the full-width preview immediately after the selected row, even on rotation.
const cards = $$('.trip-grid .trip-card');
function placePreview(card) {
  const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const row = Math.floor(cards.indexOf(card) / columns);
  const last = cards[Math.min((row + 1) * columns, cards.length) - 1];
  if (last.nextElementSibling === detail) return;
  const focused = document.activeElement;
  last.after(detail);
  if (detail.contains(focused)) focused.focus({preventScroll:true});
}
grid.addEventListener('click', event => {
  const card = event.target.closest('button.trip-card');
  if (!card) return;
  placePreview(card);
  showDetail(card, trips);
});
window.addEventListener('resize', () => {
  if (grid.contains(activeCard)) placePreview(activeCard);
});

// Featured journeys without a published page open the same preview as their card.
function showLinkedTrip(instant = false) {
  const card = cards.find(item => item.matches('button') && location.hash === '#trip-' + item.dataset.trip);
  if (!card) {
    if (activeCard) closeDetail(false);
    return;
  }
  if (card === activeCard) {
    detail.focus({preventScroll:true});
    visit(detail,20);
    return;
  }
  placePreview(card);
  showDetail(card, trips, instant);
}
// A deferred script can run before WebKit has applied the grid's column widths.
if (location.hash.startsWith('#trip-')) {
  window.addEventListener('pageshow', () => showLinkedTrip(true), {once:true});
}
window.addEventListener('hashchange', () => showLinkedTrip());

showOtherCollections(currentCollection);
const guide = $('.collection-guide');
if (guide) initCarousel(guide, 'guide');
startScrolling();
