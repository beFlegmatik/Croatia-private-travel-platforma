// A local sandbox for the two sample transfers. Nothing is saved or sent.
function setupBookingPreview() {
  const panel = document.createElement('dialog');
  panel.id = 'preview-settings';
  panel.setAttribute('aria-labelledby','preview-title');
  panel.setAttribute('data-lenis-prevent','');
  const previewRoute = makeService({from:'Dubrovnik',to:'Split'});
  const routeKey = previewRoute.from + '|' + previewRoute.to;
  const routes = bookingConfig.routes[routeKey].slice();
  const suggestionsForSplit = bookingConfig.suggestions.Split.slice();
  const names = {
    ...Object.fromEntries(serviceOptions(previewRoute).map(option =>
      [option.id,optionTitle(previewRoute,option)])),
    return:'Return transfer',airport:'Airport drop-off',transfer:'Another transfer'
  };
  function choices(group,ids) {
    return ids.map(id => `<label><input type="checkbox" name="${group}" value="${id}" checked>
      ${names[id] || journeys.find(trip => trip.id === id).title}</label>`).join('');
  }
  panel.innerHTML = `<form>
    <div class="preview-head"><h2 id="preview-title">Preview settings</h2>
      <button class="round" type="button" aria-label="Close settings">${icon('close')}</button></div>
    <p>Try different offers in this tab. Reload the page to restore the sample itinerary.</p>
    <div class="contact-grid">
      <label>Extra service (%)<input type="number" name="additional" min="0" max="100" step="1" required></label>
      <label>Turnaround (minutes)<input type="number" name="buffer" min="0" max="1440" step="1" required></label>
    </div>
    ${bookingConfig.arrivals.map((row,i) => `<fieldset class="contact-grid">
      <legend>Previous drive · ${row.from} → ${row.to}</legend>
      <label>Arrival date<input type="date" name="date${i}" required></label>
      <label>Arrival time<input type="time" name="end${i}" required></label>
      <label>Available vehicle<select name="vehicle${i}">${fleet.map((car,j) => `<option value="${j}">${car.name}</option>`).join('')}</select></label>
      <label>Direct return (%)<input type="number" name="percent${i}" min="0" max="100" step="1" required></label>
    </fieldset>`).join('')}
    <fieldset id="preview-routes"><legend>Routes · Dubrovnik to Split</legend>${choices('routes',routes)}</fieldset>
    <fieldset><legend>Suggestions in Split</legend>${choices('recommended',suggestionsForSplit)}</fieldset>
    <button class="btn dark" type="submit">Apply to preview ${icon('arrow')}</button>
  </form>`;
  document.body.append(panel);
  const settings = panel.querySelector('form');
  const controls = settings.elements;
  const routeList = panel.querySelector('#preview-routes');
  panel.querySelector('button').addEventListener('click',() => panel.close());
  $('#preview-button').addEventListener('click',() => {
    controls.additional.value = bookingConfig.additionalServicePercent;
    controls.buffer.value = bookingConfig.turnaroundMinutes;
    bookingConfig.arrivals.forEach((row,i) => {
      for (const key of ['date','end','vehicle','percent']) controls[key+i].value = row[key];
    });
    routeList.hidden = cart.length > 0;
    controls.routes[0].setCustomValidity('');
    for (const box of controls.routes) box.checked = bookingConfig.routes[routeKey].includes(box.value);
    for (const box of controls.recommended) box.checked = bookingConfig.suggestions.Split.includes(box.value);
    panel.showModal();
    panel.scrollTop = 0;
  });
  routeList.addEventListener('change',() => {
    controls.routes[0].setCustomValidity(new FormData(settings).has('routes') ? '' : 'Select at least one route.');
  });
  settings.addEventListener('submit',event => {
    event.preventDefault();
    const values = new FormData(settings);
    bookingConfig.additionalServicePercent = controls.additional.valueAsNumber;
    bookingConfig.turnaroundMinutes = controls.buffer.valueAsNumber;
    bookingConfig.arrivals.forEach((row,i) => {
      row.date = controls['date'+i].value;
      row.end = controls['end'+i].value;
      row.vehicle = Number(controls['vehicle'+i].value);
      row.percent = controls['percent'+i].valueAsNumber;
    });
    if (!cart.length) bookingConfig.routes[routeKey] = values.getAll('routes');
    bookingConfig.suggestions.Split = values.getAll('recommended');
    panel.close();
    if (stage === 'editor') refreshEditor();
    else showItinerary(stage);
  });
}
