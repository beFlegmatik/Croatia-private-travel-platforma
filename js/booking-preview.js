// Local sample transfers. Nothing is saved or sent.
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
    <p>Set the exact time for a discounted ride in the opposite direction. Leave it blank to use arrival plus turnaround. At other times, guests pay the regular fare for the first ride and get the extra service discount on later rides.</p>
    <div id="preview-arrivals"></div>
    <fieldset id="preview-routes"><legend>Routes · Dubrovnik to Split</legend>${choices('routes',routes)}</fieldset>
    <fieldset><legend>Suggestions in Split</legend>${choices('recommended',suggestionsForSplit)}</fieldset>
    <button class="btn dark" type="submit">Apply to preview ${icon('arrow')}</button>
  </form>`;
  document.body.append(panel);
  const settings = panel.querySelector('form');
  const controls = settings.elements;
  const routeList = panel.querySelector('#preview-routes');
  const arrivalList = panel.querySelector('#preview-arrivals');
  let rows;
  const choicesByField = new Map();
  function field(key,title,type,value,options) {
    if (options) choicesByField.set(key,options);
    const label = options ? options.find(o => o.value === String(value))?.label :
      type === 'date' ? formatDate(value) : value || 'Automatic';
    return `<div class="${options ? 'wide' : ''}">${title}
      <input type="hidden" name="${key}" min="2000-01-01" data-optional="${key.startsWith('pickup')}">
      <button type="button" class="pick-field" data-pick="${type}" data-heading="${title}" aria-haspopup="dialog">
        <span>${label || 'Choose'}</span>${icon('chevron')}
      </button></div>`;
  }
  function showArrivals(arrivals) {
    choicesByField.clear();
    rows = arrivals;
    arrivalList.innerHTML = rows.map((row,i) => `<fieldset class="contact-grid">
      <legend>Previous drive · ${row.from} → ${row.to}</legend>
      ${field('date'+i,'Arrival date','date',row.date)}
      ${field('end'+i,'Arrival time','time',row.end)}
      ${field('pickup'+i,'Fixed pick-up time','time',row.pickup)}
      <label>Pick-up discount (%)<input type="number" name="percent${i}" min="0" max="100" step="1" required></label>
      ${field('vehicle'+i,'Available vehicle','choice',row.vehicle,fleet.map((car,j) => ({value:String(j),label:car.name})))}
      ${field('route'+i,'Discount applies to','choice',row.route,[
        {value:'all',label:'All enabled routes from ' + row.to + ' to ' + row.from},
        ...transferOptions(row.to,row.from).filter(o => o.fares).map(o =>
          ({value:o.id,label:transferTitle({from:row.to,to:row.from},o.stop?.name)}))
      ])}
      <div class="wide preview-times">
        <button type="button" class="inline-action" data-add="${i}">Add another pick-up ${icon('plus')}</button>
        ${rows.some((other,j) => j !== i && row.from === other.from && row.to === other.to) ?
          `<button type="button" class="inline-action" data-remove="${i}">Remove</button>` : ''}
      </div>
    </fieldset>`).join('');
    rows.forEach((row,i) => {
      for (const key of ['date','end','pickup','vehicle','route','percent']) controls[key+i].value = row[key] ?? '';
    });
  }
  function readArrivals() {
    return rows.map((row,i) => ({
      ...row,date:controls['date'+i].value,end:controls['end'+i].value,
      pickup:controls['pickup'+i].value,vehicle:Number(controls['vehicle'+i].value),
      route:controls['route'+i].value,percent:controls['percent'+i].valueAsNumber
    }));
  }
  arrivalList.addEventListener('click',event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.pick) {
      const field = button.previousElementSibling;
      const options = choicesByField.get(field.name);
      if (!options) return travelFields.auxiliaryPicker(button,field);
      showChoices(button,button.dataset.heading,options,field.value,value => {
        field.value = value;
        button.querySelector('span').textContent = options.find(o => o.value === value).label;
      });
      return;
    }
    const {add,remove} = button.dataset;
    const arrivals = readArrivals();
    const i = Number(add ?? remove);
    if (add != null) arrivals.splice(i+1,0,{...arrivals[i],pickup:''});
    else arrivals.splice(i,1);
    showArrivals(arrivals);
    const focus = add != null ? i+1 : Math.min(i,arrivals.length-1);
    controls['pickup'+focus].nextElementSibling.focus();
  });
  panel.querySelector('button').addEventListener('click',() => panel.close());
  $('#preview-button').addEventListener('click',() => {
    controls.additional.value = bookingConfig.additionalServicePercent;
    controls.buffer.value = bookingConfig.turnaroundMinutes;
    showArrivals(bookingConfig.arrivals);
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
  settings.addEventListener('change',() => settings.querySelector('.preview-error')?.remove());
  settings.addEventListener('submit',event => {
    event.preventDefault();
    const values = new FormData(settings);
    const turnaroundMinutes = controls.buffer.valueAsNumber;
    const arrivals = readArrivals();
    for (const [i,row] of arrivals.entries()) {
      if (!row.pickup || pickupSlot(row,{turnaroundMinutes})) continue;
      const field = controls['pickup'+i];
      const error = document.createElement('span');
      error.className = 'preview-error field-error';
      error.setAttribute('role','alert');
      error.textContent = 'Allow time for the previous drive and turnaround before this pick-up.';
      settings.querySelector('.preview-error')?.remove();
      field.nextElementSibling.after(error);
      field.nextElementSibling.focus();
      return;
    }
    bookingConfig.additionalServicePercent = controls.additional.valueAsNumber;
    bookingConfig.turnaroundMinutes = turnaroundMinutes;
    bookingConfig.arrivals = arrivals;
    if (!cart.length) bookingConfig.routes[routeKey] = values.getAll('routes');
    bookingConfig.suggestions.Split = values.getAll('recommended');
    panel.close();
    if (stage === 'editor') refreshEditor();
    else showItinerary(stage);
  });
}
