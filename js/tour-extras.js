// Only the IDs travel between pages. Names and prices always come from this tour.
function setupTourExtras(trip, links) {
  const section = $('#extras');
  if (!section) return;
  section.hidden = !trip?.extras?.length;
  if (section.hidden) return;
  const list = section.querySelector('.tour-extras');
  const selected = history.state?.extras ?? new URLSearchParams(location.search).getAll('extra');
  list.innerHTML = trip.extras.map(({id,name,day,price,unit}) => `
    <label>
      <input type="checkbox" name="extra" value="${id}" ${selected.includes(id) ? 'checked' : ''}>
      <span>${name}&nbsp;<span class="day-number">(Day ${day})</span></span>
      <span class="trip-price">€${price} <span>per ${unit}</span></span>
      <span class="round" aria-hidden="true">${icon('plus')}${icon('check')}</span>
    </label>`).join('');

  function updateLinks() {
    const ids = [...list.querySelectorAll(':checked')].map(input => input.value);
    for (const link of links) {
      const url = new URL(link.href);
      url.searchParams.delete('extra');
      for (const id of ids) url.searchParams.append('extra',id);
      link.href = url.href;
    }
    return ids;
  }
  list.addEventListener('change', () => {
    // Keep edits on reload without adding a Back step for each checkbox.
    const extras = updateLinks();
    history.replaceState({...history.state, extras}, '');
  });
  window.addEventListener('pageshow',updateLinks);
  updateLinks();
}
