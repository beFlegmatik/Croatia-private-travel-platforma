// Keep the planner in the booking draft, so Cancel changes leaves the saved route intact.
function setupIdeasEditor(root, onChange) {
  const groups = {
    duration:['Day trip','2–3 days','4–6 days','7–10 days','11+ days'],
    places:['Split','Dubrovnik','Ston','Hvar','Krka','Zadar','Plitvice Lakes','Rovinj','Zagreb'],
    interests:['Food & wine','History & culture','Islands & sailing','Nature','Beaches','Family activities']
  };
  const entry = root.querySelector('#idea-place');
  const add = root.querySelector('#add-place');
  const stops = root.querySelector('#idea-route');
  const brief = root.querySelector('#trip-brief');
  let ideas;

  function placeIndex(name) {
    return ideas.places.findIndex(place => normalizePlace(place) === normalizePlace(name));
  }
  function toggle(group,value) {
    if (group === 'duration') ideas.duration = ideas.duration === value ? '' : value;
    else {
      const index = group === 'places' ? placeIndex(value) : ideas.interests.indexOf(value);
      if (index < 0) ideas[group].push(value);
      else ideas[group].splice(index,1);
    }
    render();
    onChange();
  }

  for (const [group,values] of Object.entries(groups)) {
    const list = root.querySelector(group === 'duration' ? '#trip-length' : '#trip-' + group);
    for (const value of values) {
      const button = document.createElement('button');
      button.type = 'button';
      button.value = value;
      button.dataset.group = group;
      button.textContent = value;
      button.addEventListener('click',() => toggle(group,value));
      list.append(button);
    }
  }

  function render() {
    for (const button of root.querySelectorAll('[data-group]')) {
      const group = button.dataset.group;
      const active = group === 'duration' ? ideas.duration === button.value :
        group === 'places' ? placeIndex(button.value) >= 0 : ideas.interests.includes(button.value);
      button.setAttribute('aria-pressed',String(active));
    }
    stops.innerHTML = ideas.places.map((place,i) => {
      const action = (name,label,disabled) => `<button type="button" data-move="${name}" ${disabled ? 'disabled' : ''} aria-describedby="place-${i}">
        ${icon(name)}<span class="sr-only">${label}</span></button>`;
      return `<li><span id="place-${i}" translate="no">${escapeText(place)}</span>
        ${action('up','Move earlier',i === 0)}${action('down','Move later',i === ideas.places.length - 1)}${action('close','Remove place')}</li>`;
    }).join('');
    add.disabled = !entry.value.trim() || placeIndex(entry.value) >= 0;
  }
  stops.addEventListener('click',event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const i = Array.from(stops.children).indexOf(button.closest('li'));
    const action = button.dataset.move;
    const [place] = ideas.places.splice(i,1);
    const target = action === 'up' ? i - 1 : action === 'down' ? i + 1 : Math.min(i,ideas.places.length - 1);
    if (action !== 'close') ideas.places.splice(target,0,place);
    render();
    onChange();
    const row = stops.children[target];
    const next = row?.querySelector('[data-move="' + action + '"]:enabled') || row?.querySelector('button:enabled');
    (next || entry).focus({preventScroll:true});
  });
  function addPlace() {
    const name = entry.value.trim();
    if (name && placeIndex(name) < 0) toggle('places',name);
    entry.value = '';
    add.disabled = true;
  }
  entry.addEventListener('input',() => { add.disabled = !entry.value.trim() || placeIndex(entry.value) >= 0; });
  entry.addEventListener('keydown',event => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      addPlace();
    }
  });
  add.addEventListener('click',() => { addPlace(); entry.focus(); });

  return {
    open(draft,notes) {
      root.hidden = !draft.ideas;
      brief.required = !!draft.ideas;
      if (!draft.ideas) return;
      ideas = draft.ideas;
      entry.value = '';
      brief.value = notes.value;
      brief.setCustomValidity('');
      render();
    },
    save(notes) {
      addPlace();
      brief.setCustomValidity(brief.value.trim() ? '' : 'Tell us one thing you’d love to do.');
      if (!brief.reportValidity()) return false;
      notes.value = brief.value.trim();
      notes.setCustomValidity('');
      return true;
    }
  };
}
