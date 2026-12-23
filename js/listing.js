const grid = $('.trip-grid');
const trips = journeys.filter(trip => trip.kind === currentCollection && (!departureCity || trip.from === departureCity));
// Use alternate gallery photographs where adjacent journeys share a cover.
for (const trip of trips) {
  if (['highlights','grand','hvar','ston'].includes(trip.id)) {
    [trip.images[0],trip.images[1]] = [trip.images[1],trip.images[0]];
  }
}
grid.insertAdjacentHTML('afterbegin',trips.map(tripCard).join(''));

// Older collection bookmarks opened a preview at #trip-ID.
function showLinkedTrip() {
  const match = trips.find(trip => location.hash === '#trip-' + trip.id);
  if (match) location.replace(journeyHref(match) + location.search);
}
showLinkedTrip();
window.addEventListener('hashchange',showLinkedTrip);

showOtherCollections(currentCollection);
const guide = $('.collection-guide');
if (guide) initCarousel(guide, 'guide');
startScrolling();
