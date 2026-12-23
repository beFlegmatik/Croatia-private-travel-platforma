// A self-contained preview. The quote, vehicle and booking links use the same
// catalogue and discount rules as the transfer editor.
(() => {
  const ride = makeService({from:'Dubrovnik',to:'Split',date:'2027-06-15',time:'13:00',guests:2,luggage:2});
  ride.route = 'ston';
  ride.quantities = {oysters:2,wine:2};
  const {option,vehicle} = serviceQuote(ride,0);
  // Use the same road geometry as the interactive map, in this chart’s view box.
  const path = [...roadPath(ride.from,'Ston'),...roadPath('Ston',ride.to)];
  $('#coastal-route').setAttribute('d','M' + path.map(([lon,lat]) =>
    [(lon-3)*240-3225.6,(50-lat)*1000/3-2163.33].map(n => n.toFixed(1)).join(' ')).join('L'));
  const experiences = option.stop.extras.filter(extra => extra.id in ride.quantities);
  const photos = {oysters:'oysters',wine:'wine-vineyard'};
  const names = {oysters:'Oyster tasting',wine:'Wine tasting'};
  $('#summary-route').textContent = optionTitle(ride,option);
  $('#ride-date').dateTime = ride.date;
  $('#ride-date').textContent = new Date(ride.date + 'T12:00:00').toLocaleDateString('en-GB',{
    day:'numeric',month:'long',year:'numeric'
  });
  $('#ride-distance').textContent = option.distance + ' km';
  $('#depart').textContent = ride.time;
  $('#car-type').textContent = fleet[vehicle].name;
  $('#car-model').textContent = fleet[vehicle].model;
  $('#people').textContent = ride.guests + ' travellers';
  $('#bags').textContent = ride.luggage + ' sets of bags';
  $('#experiences').innerHTML = experiences.map(extra => `
    <div class="tasting">
      <img src="images/${photos[extra.id]}.webp" width="56" height="48" alt="">
      <div><h3>${extra.name}</h3><p>${money(extra.price)} per person</p></div>
      <div class="portion" data-tasting="${extra.id}" role="group" aria-label="${extra.name}">
        <button type="button" aria-label="Remove one guest from ${names[extra.id]}" data-change="-1">${icon('minus')}</button>
        <output></output>
        <button type="button" aria-label="Add one guest to ${names[extra.id]}" data-change="1">${icon('plus')}</button>
      </div>
    </div>`).join('');

  function render() {
    const quote = serviceQuote(ride,0);
    const arrival = minuteOfDay(ride.time) + quote.minutes;
    $('#arrive').textContent = [Math.floor(arrival / 60),arrival % 60].map(n => String(n).padStart(2,'0')).join(':');
    $('#ride-length').textContent = driveTime(quote.minutes);
    $('#stop-duration').textContent = driveTime(90 + quote.minutes - option.minutes) + ' stop';
    $('#stop-detail').textContent = ['Old town walk','Old town & tasting','Old town & tastings'][quote.extras.length];
    for (const group of $$('.portion')) {
      const count = ride.quantities[group.dataset.tasting];
      group.firstElementChild.disabled = count === 0;
      group.querySelector('output').value = count;
      group.lastElementChild.disabled = count === ride.guests;
    }
    const lines = [['Private transfer',money(quote.fare)]];
    if (quote.saving) lines.push([ride.time + ' pick-up · ' + quote.percent + '% off','−' + money(quote.saving),'discount']);
    for (const extra of quote.extras) lines.push([names[extra.id] + ' × ' + extra.quantity,money(extra.cost)]);
    $('#fare-lines').innerHTML = lines.map(([label,amount,style = '']) =>
      `<div class="${style}"><dt>${label}</dt><dd>${amount}</dd></div>`).join('');
    $('#journey-total').textContent = money(quote.total);

    const params = new URLSearchParams({from:ride.from,to:ride.to,route:ride.route,demo:'1'});
    addTransferChoices(params,ride,quote.vehicle);
    $('#edit-journey').href = 'booking.html?' + params;
    params.set('step','suggestions');
    $('#continue').href = 'booking.html?' + params;
  }
  $('#experiences').addEventListener('click',event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const id = button.closest('.portion').dataset.tasting;
    ride.quantities[id] += Number(button.dataset.change);
    render();
  });
  render();
})();
