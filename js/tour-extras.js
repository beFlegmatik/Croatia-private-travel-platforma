// The booking form resolves prices and guest counts from the selected IDs.
function setupTourExtras(trip, links) {
  const section = $('#extras');
  if (!section || !trip?.extras?.length) return;
  const list = section.querySelector('.tour-extras');
  const ids = history.state?.extras ?? new URLSearchParams(location.search).getAll('extra');
  let selected = Object.fromEntries(ids.map(id => [id,1]));
  list.innerHTML = trip.extras.map(({id,name,day,price,unit}) => `
    <label>
      <input type="checkbox" name="extra" value="${id}">
      <span>${name}${day ? `&nbsp;<span class="day-number">(Day ${day})</span>` : ''}<small></small></span>
      <span class="trip-price">${price ? `€${price} <span>per ${unit || 'vehicle'}</span>` : 'No surcharge'}</span>
      <span class="round" aria-hidden="true">${icon('plus')}${icon('check')}</span>
    </label>`).join('');

  function updateLinks() {
    selected = tourQuantities(trip,selected,1);
    const ids = [];
    for (const input of list.querySelectorAll('input')) {
      const extra = trip.extras.find(item => item.id === input.value);
      const restriction = extraRestriction(extra,trip.extras,selected);
      input.checked = !!selected[extra.id];
      input.disabled = !!restriction;
      input.nextElementSibling.querySelector('small').textContent = restriction ? ' · ' + restriction : '';
      if (input.checked) ids.push(input.value);
    }
    for (const link of links) {
      const url = new URL(link.href);
      url.searchParams.delete('extra');
      for (const id of ids) url.searchParams.append('extra',id);
      link.href = url.href;
    }
    return ids;
  }
  list.addEventListener('change', ({target}) => {
    changeTourExtra(trip,selected,target.value,target.checked ? 1 : 0);
    history.replaceState({...history.state, extras:updateLinks()}, '');
  });
  window.addEventListener('pageshow',updateLinks);
  updateLinks();
}
