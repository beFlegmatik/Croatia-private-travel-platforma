// Locale changes affect only presentation. Keep form values, URLs for routes and
// the current cart intact, including while a booking step is being edited.
(() => {
  const locales = ['en','es','de'];
  const query = new URLSearchParams(location.search);
  let language = query.get('lang');
  if (!locales.includes(language)) {
    try { language = localStorage.getItem('cpt-language'); } catch {}
  }
  if (!locales.includes(language)) language = 'en';
  document.documentElement.lang = language;
  const originals = new WeakMap();
  const attributes = ['aria-label','placeholder','title','alt'];
  const skip = 'script,style,svg,noscript,[translate=no],.map-pin,#review-contact,.legal-layout,.legal-banner,.field.filled .field-value:not([data-airport])';
  const monthNames = 'January February March April May June July August September October November December'.split(' ');
  const pick = (es,de) => language === 'es' ? es : de;
  const exact = text => sitePhrases.get(text)?.[language === 'es' ? 0 : 1];
  function translate(text) {
    if (language === 'en' || !text) return text;
    if (exact(text)) return exact(text);
    const arrival = text.match(/^Arriving in (.+)$/);
    if (arrival) return pick('Llegada a ','Ankunft in ') + translate(arrival[1]);
    if (text.includes(' | ')) return text.split(' | ').map(translate).join(' | ');
    if (text.includes(' · ')) return text.split(' · ').map(translate).join(' · ');
    const date = text.match(/^(?:(\d{1,2}) )?([A-Z][a-z]+) (\d{4})$/);
    if (date) {
      const month = monthNames.findIndex(name => name.startsWith(date[2]));
      if (month >= 0) return new Intl.DateTimeFormat(language,{
        day:date[1] ? 'numeric' : undefined,month:date[1] && date[2].length <= 4 ? 'short' : 'long',year:'numeric'
      }).format(new Date(+date[3],month,+date[1] || 1));
    }
    const ride = text.match(/^([\p{L}\d ,()’'.-]+?) to ([\p{L}\d ,()’'.-]+?)( direct transfer| with a custom stop| via .+)?$/u);
    if (ride && !text.startsWith('Other ways to travel from ') && (ride[3] || /^[A-ZŠŽČĆĐ]/.test(ride[2]))) {
      const start = translate(ride[1]), end = translate(ride[2]);
      const suffix = ride[3] || '';
      const direct = suffix === ' direct transfer' ? pick('Traslado directo de ','Direkttransfer von ') : '';
      const stop = suffix.startsWith(' via ') ? pick(' vía ',' über ') + translate(suffix.slice(5)) :
        suffix === ' with a custom stop' ? pick(' con parada personalizada',' mit eigenem Stopp') : '';
      return direct + start + pick(' a ',' nach ') + end + stop;
    }
    const price = text.match(/^(From )?(€[\d,.]+)(?: per (vehicle|person|boat|hour|group))?$/);
    if (price) return (price[1] ? pick('Desde ','Ab ') : '') + price[2] +
      (price[3] ? pick(' por ',' pro ') + translate(price[3]) : '');
    const per = text.match(/^(\d+) (days?|hours?)( from .+)?$/);
    if (per) return per[1] + ' ' + translate(per[2]) + (per[3] || '').replace(' from ',pick(' desde ',' ab '));
    const people = text.match(/^(\d+) (?:people|person), (\d+) (?:bag )?sets?(?: of bags)?$/);
    if (people) return people[1] + pick(' pers., ',' Pers., ') + people[2] + pick(' equipajes',' Gepäcksets');
    const template = text.match(/^(.+?) × (\d+)$/);
    if (template) return translate(template[1]) + ' × ' + template[2];
    const heading = text.match(/^(Transfers from|Private transfers from|Planning your transfer from|Plan another route from|Add experiences in|Day trip from|From|View photo|Service) (.+)$/);
    if (heading) return translate(heading[1]) + ' ' + heading[2];
    const actions = text.match(/^(Edit|Remove|Book now,|Pick-up fares for|Add one guest to|Remove one guest from) (.+)$/);
    if (actions) return translate(actions[1]) + ' ' + translate(actions[2]);
    // The following phrases are formatted by the quote calculator and the party picker.
    return text
      .replace(/^(\d+) reviews$/,pick('$1 opiniones','$1 Bewertungen'))
      .replace(/^(\d+)% off every additional service$/,pick('$1% de descuento en cada servicio adicional','$1% Rabatt auf jede weitere Leistung'))
      .replace(/(\d+)% off the vehicle fare$/,pick('$1% de descuento en el vehículo','$1% Rabatt auf den Fahrpreis'))
      .replace(/(\d+)% off$/,pick('$1% de descuento','$1% Rabatt'))
      .replace(/^Save (\d+)% at ([\d:]+)/,pick('Ahorra un $1% a las $2','$1% sparen um $2'))
      .replace(/^Use (\d\d:\d\d)/,pick('Elegir $1','$1 wählen'))
      .replace(/^You save /,pick('Ahorras ','Sie sparen '))
      .replace(/^(\d+) other services?$/,pick('$1 servicios más','$1 weitere Leistungen'))
      .replace(/^(\d+) × checked bags?$/,pick('$1 × maleta','$1 × Koffer'))
      .replace(/^(\d+) × carry-on bags?$/,pick('$1 × equipaje de mano','$1 × Handgepäck'))
      .replace(/^(\d+) bag sets?$/,pick('$1 equipajes','$1 Gepäcksets'))
      .replace(/^(\d+) guests?$/,pick('$1 viajeros','$1 Gäste'))
      .replace(/^(\d+) adults?, (\d+) child(?:ren)?$/,pick('$1 adultos, $2 niños','$1 Erwachsene, $2 Kinder'))
      .replace(/^(.*) Airport( \([A-Z]{3}\))?$/,pick('Aeropuerto de $1$2','Flughafen $1$2'))
      .replace(/^Other ways to travel from (.+) to (.+)$/,(_,from,to) =>
        pick('Otras formas de ir de ','Weitere Verbindungen von ') + translate(from) + pick(' a ',' nach ') + translate(to))
      .replace(/^How long is the transfer from (.+) to (.+)\?$/,(_,from,to) =>
        pick('¿Cuánto dura el traslado de ','Wie lange dauert der Transfer von ') + translate(from) + pick(' a ',' nach ') + translate(to) + '?')
      .replace(/^Allow about (.+?)\. Traffic, road conditions and any extra stops can change your arrival time\.$/,
        (_,duration) => pick('Calcula unos ','Planen Sie etwa ') + duration.replace(' including the stop at ',pick(' con la parada en ',' mit Halt in ')) +
        pick('. El tráfico y las paradas pueden cambiar la hora de llegada.',' ein. Verkehr und Stopps können die Ankunftszeit ändern.'))
      .replace(/^The starting fare of (.+?) covers the entire standard car\..+$/,pick('La tarifa inicial de $1 cubre el coche estándar completo. El precio depende del vehículo, el equipaje y los extras. Comidas, degustaciones y entradas se cobran aparte salvo indicación expresa.','Der Grundpreis von $1 gilt für den ganzen Standardwagen. Fahrzeug, Gepäck und Extras bestimmen den Endpreis. Mahlzeiten, Verkostungen und Eintritte sind nur enthalten, wenn im Angebot erwähnt.'))
      .replace(/^Travel directly from (.+?) to (.+?) with your own driver\..+$/,(_,from,to) =>
        pick('Viaja de ','Fahren Sie mit Ihrem Fahrer direkt von ') + translate(from) + pick(' a ',' nach ') + translate(to) +
        pick(' con un conductor privado. Confirmaremos el punto de encuentro y la dirección de destino antes del viaje.','. Treffpunkt und Zieladresse bestätigen wir vor der Fahrt.'))
      .replace(/^Book now goes straight.+?(\d+)% off\.$/,pick('«Reservar ahora» lleva a tus datos. «Siguiente paso» muestra servicios con un $1% de descuento.','„Jetzt buchen“ führt zu Ihren Angaben. „Weiter“ zeigt zusätzliche Leistungen mit $1% Rabatt.'));
  }
  function render(node,key,value,write) {
    if (!value || !/[A-Za-z]/.test(value)) return;
    const known = originals.get(node) || {};
    const previous = known[key];
    const source = previous && previous.shown === value ? previous.source : value;
    const trimmed = source.trim();
    const result = translate(trimmed.replace(/\s+/g,' '));
    const shown = result === trimmed.replace(/\s+/g,' ') ? source : source.replace(trimmed,() => result);
    if (shown !== value) write(shown);
    if (shown !== source || previous) {
      known[key] = {source,shown};
      originals.set(node,known);
    }
  }
  function renderTree(root) {
    if (!root.isConnected) return;
    if (root.nodeType === 3) {
      if (!root.parentElement?.closest(skip)) render(root,'text',root.data,value => { root.data = value; });
      return;
    }
    if (root.nodeType !== 1 || root.closest(skip)) return;
    for (const key of attributes) if (root.hasAttribute(key)) render(root,key,root.getAttribute(key),value => root.setAttribute(key,value));
    for (const child of root.childNodes) renderTree(child);
  }
  // Embla duplicates cards when a short carousel fills the screen.
  window.copyLocaleText = (node,clone) => {
    if (originals.has(node)) originals.set(clone,{...originals.get(node)});
    node.childNodes.forEach((child,i) => window.copyLocaleText(child,clone.childNodes[i]));
  };
  document.addEventListener('DOMContentLoaded',() => {
    const button = document.getElementById('language');
    if (!button) return;
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'attributes') {
          const key = record.attributeName, node = record.target;
          if (!node.closest(skip)) render(node,key,node.getAttribute(key),value => node.setAttribute(key,value));
        } else record.addedNodes.forEach(renderTree);
      }
    });
    function apply(change) {
      observer.disconnect();
      document.documentElement.lang = language;
      button.querySelector('span').textContent = language.toUpperCase();
      if (change || query.has('lang')) {
        try { localStorage.setItem('cpt-language',language); } catch {}
      }
      if (change) {
        const url = new URL(location.href);
        url.searchParams.set('lang',language);
        history.replaceState(history.state,'',url);
      }
      for (const form of document.querySelectorAll('form[method="get"]')) {
        const lang = form.elements.lang || document.createElement('input');
        lang.type = 'hidden';
        lang.name = 'lang';
        lang.value = language;
        if (!lang.isConnected) form.append(lang);
      }
      if (change || language !== 'en') {
        renderTree(document.querySelector('title'));
        renderTree(document.body);
      }
      if (language !== 'en') observer.observe(document.documentElement,{
        childList:true,subtree:true,attributes:true,attributeFilter:attributes
      });
      if (change) window.dispatchEvent(new Event('site-language'));
      window.ScrollTrigger?.refresh();
    }
    button.addEventListener('click',() => showChoices(button,'Language',[
      {value:'en',label:'English',lang:'en'},
      {value:'es',label:'Español',lang:'es'},
      {value:'de',label:'Deutsch',lang:'de'}
    ],language,value => { language = value; apply(true); }));
    apply(false);
  });
})();
