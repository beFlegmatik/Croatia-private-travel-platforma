const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));

// Share the full menu and travel links. The brand and legal links are in the HTML
// so a reader can still navigate between documents without JavaScript.
const currentCollection = document.body.dataset.collection;
const departureCity = document.body.dataset.origin;
const sitePath = document.body.dataset.journey || departureCity || document.body.hasAttribute('data-post') || document.body.hasAttribute('data-route') ? '../../' : currentCollection ? '../' : '';
// Folder URLs on the web, explicit documents when browsing the site from disk.
const directoryIndex = location.protocol === 'file:' ? 'index.html' : '';
const journalHref = sitePath + 'blog/' + directoryIndex;
const journalLink = `href="${journalHref}"${currentCollection === 'journal' ? ' aria-current="page"' : ''}`;
const allStories = $('#journal .text-link');
if (allStories) allStories.href = journalHref;
const experiencePages = [
  ['tours','private-multi-day-tours','Multi-day tours'],
  ['boats','private-boat-tours','Boat tours'],
  ['days','day-trips-from-split','Day trips'],
  ['transfers','private-transfers','Private transfers']
].map(([kind,folder,label]) => ({kind,label,href:sitePath + folder + '/' + directoryIndex}));
const cityPhotos = {
  Dubrovnik:'dubrovnik-old-town',Split:'split-riva',Zagreb:'zagreb-art-pavilion',
  Zadar:'zadar-forum',Rovinj:'rovinj'
};
const cityNames = Object.keys(cityPhotos);
function destinationHref(name) {
  return sitePath + 'private-transfers/from-' + normalizePlace(name).replaceAll(' ','-') + '/' + directoryIndex;
}
const collectionHref = kind => experiencePages.find(page => page.kind === kind).href;
const mainLinks = [
  ['Private transfers',collectionHref('transfers'),'transfers'],
  ['Day trips',collectionHref('days'),'days'],
  ['Make your own itinerary',sitePath + 'booking.html?type=tailored'],
  ['Contact us',sitePath + 'contact.html']
];
function mainLink([label,href,kind],compact = false) {
  const current = kind && kind === currentCollection && !departureCity && !document.body.hasAttribute('data-route');
  const contact = href === sitePath + 'contact.html';
  return `<a href="${href}"${current || (contact && location.pathname.endsWith('/contact.html')) ? ' aria-current="page"' : ''}
    class="${contact ? 'contact-link' : 'nav-link'}">${compact ? label : `<span class="nav-roll"><span>${label}</span></span>`}</a>`;
}
const isBookingPage = document.body.classList.contains('booking');
// Keep the original three picks linked to the published day trip previews.
const featuredDays = ['krka','mostar','klis']
  .map(id => journeys.find(trip => trip.kind === 'days' && trip.id === id))
  .filter(Boolean);
const dayLinks = featuredDays.map(trip => `
  <a href="${journeyHref(trip)}"><span>${trip.title}</span><small>${trip.length}</small></a>
`).join('');
$('.header-inner').insertAdjacentHTML('beforeend', `
    <nav class="nav-start flex items-center" aria-label="Journeys">
      <div class="nav-transfers">
        ${mainLink(mainLinks[0])}
        <button class="city-toggle" type="button" aria-expanded="false" aria-controls="menu-transfers"
          aria-label="Choose a departure city">${icon('chevron')}</button>
      </div>
      <div class="nav-days">
        ${mainLink(mainLinks[1])}
        <button class="day-toggle" type="button" aria-expanded="false" aria-controls="menu-days"
          aria-label="Choose a day trip">${icon('chevron')}</button>
      </div>
    </nav>
    <nav class="nav-end flex items-center justify-end" aria-label="Travel planning">
      ${isBookingPage ? '<a href="index.html#journeys" class="btn dark plan"><span class="btn-track"><span>All journeys</span></span></a>'
        : mainLink(mainLinks[2]) + mainLink(mainLinks[3])}
      <button type="button" class="locale-picker" id="language" aria-label="Language" aria-haspopup="dialog">
        ${icon('globe')}<span translate="no" aria-hidden="true">EN</span>${icon('chevron')}
      </button>
      <button type="button" class="sign-in" aria-label="Sign in" aria-haspopup="dialog">${icon('user')}<span>Sign in</span></button>
      <button type="button" class="menu-toggle" aria-label="Open menu" aria-controls="explore-menu" aria-expanded="false"><span></span><span></span></button>
    </nav>
    <div class="mega" id="explore-menu" data-lenis-prevent inert>
      <nav class="mega-inner" aria-label="Main">
        <div class="menu-links">
          ${mainLink(mainLinks[0],true)}
          <button type="button" class="compact-days" aria-expanded="false" aria-controls="menu-days">
            Day trips ${icon('chevron')}
          </button>
        </div>
        <div id="menu-days" class="menu-days" hidden>
          <div class="day-links" role="group" aria-label="Day trips from Split">${dayLinks}</div>
          <div class="day-quick">
            <a href="#about">About us</a>
            <a href="#how">How it works</a>
            <a href="#reviews">Guest reviews</a>
            <a href="#faq">FAQs</a>
          </div>
          <a class="day-cover" href="${collectionHref('days')}">
            <img src="${sitePath}images/krka-waterfalls.webp" class="cover" alt="" loading="lazy">
            <span>Day trips from Split</span>
          </a>
        </div>
        <div class="menu-links">${mainLinks.slice(2).map(link => mainLink(link,true)).join('')}</div>
        <div id="menu-transfers">
          <div class="menu-heading">
            <span id="choose-city">Transfers from</span>
            <a href="${collectionHref('transfers')}">All private transfers ${icon('arrow')}</a>
          </div>
          <div class="menu-cities" role="group" aria-labelledby="choose-city">
            ${cityNames.map(name => `<a href="${destinationHref(name)}" aria-label="Transfers from ${name}">
              <img src="${sitePath}images/${cityPhotos[name]}.webp" alt="" loading="lazy">
              <span>${name}${icon('up-right')}</span>
            </a>`).join('')}
          </div>
        </div>
      </nav>
    </div>`);

if ($('.mobile-search')) $('.nav-end').prepend($('.mobile-search'));

// Supply a URL for each account type when its portal is available.
const accountLinks = {
  agents:{label:'Login for travel agents',url:'',help:'For a client itinerary or a group quote, please contact our team in Split.'},
  b2b:{label:'Login for B2B',url:'',help:'Contact our team in Split about partner rates or working with us.'},
  guests:{label:'Login for guests',url:'',help:'For help with an existing journey, contact our team with your travel date and booking reference.'}
};
// Only link a social profile once its address is available.
const socialProfiles = [
  ['Instagram',''], ['LinkedIn',''], ['YouTube',''], ['WhatsApp',whatsappUrl]
];
const popularTransfers = [
  ['Split Airport', 'Split'], ['Dubrovnik Airport', 'Dubrovnik'],
  ['Split', 'Dubrovnik'], ['Zagreb', 'Split']
];
const supportLinks = {
  phone: `href="tel:+${phoneDigits}"`,
  whatsapp: `href="${whatsappUrl}" target="_blank" rel="noopener noreferrer"`,
  email: `href="mailto:${contactEmail}"`
};
const footer = $('footer');
$('.footer-base').insertAdjacentHTML('beforebegin', `
    <section class="newsletter" aria-labelledby="newsletter-title">
      <div class="newsletter-intro">
        ${icon('mail')}
        <div>
          <h2 id="newsletter-title">Stay in the know</h2>
          <p>Seasonal offers, day trips and local tips from our team in Split.</p>
        </div>
      </div>
      <form aria-labelledby="newsletter-title">
        <label class="sr-only" for="newsletter-email">Your email address</label>
        <input id="newsletter-email" name="email" type="email" autocomplete="email" placeholder="Enter your email address" required>
        <button type="submit">Subscribe</button>
        <output aria-live="polite"></output>
      </form>
    </section>
    <div class="footer-brand">
      <a class="brand flex items-center" href="#home" aria-label="Croatia Private Travel home">
        <img src="${sitePath}images/wordmark.svg" width="182" height="48" alt="Croatia Private Travel">
      </a>
      <nav class="footer-socials" aria-label="Social networks">
        ${socialProfiles.map(([name,href]) => {
          const mark = `class="round" data-icon="${name.toLowerCase()}"`;
          return href ?
            `<a ${mark} href="${href}" aria-label="${name} (opens in a new tab)" target="_blank" rel="noopener noreferrer"></a>` :
            `<span ${mark} role="img" aria-label="${name} · Coming soon" title="${name} · Coming soon"></span>`;
        }).join('')}
      </nav>
    </div>
    <div class="footer-links">
      <nav aria-labelledby="footer-transfers"><h3 id="footer-transfers">Popular transfers</h3>
        ${popularTransfers.map(([from,to]) => `<a href="${transferHref({from,to})}">${from} to ${to}</a>`).join('')}
        <a href="${collectionHref('transfers')}">All private transfers</a>
      </nav>
      <nav aria-labelledby="footer-cities"><h3 id="footer-cities">Destinations</h3>
        ${cityNames.map(name => `<a href="${destinationHref(name)}">${name}</a>`).join('')}
      </nav>
      <nav class="footer-planning" aria-labelledby="footer-planning"><h3 id="footer-planning">Planning &amp; company</h3>
        <a href="${collectionHref('days')}">Day trips</a>
        <a href="${sitePath}booking.html?type=tailored">Custom itineraries</a>
        <a href="${collectionHref('boats')}">Boat tours</a>
        <a href="${collectionHref('tours')}">Multi-day tours</a>
        <a href="#about">About us</a>
        <a href="#reviews">Guest reviews</a>
        <a ${journalLink}>Blog</a>
      </nav>
    </div>
    <nav class="footer-accounts" aria-label="Accounts">
      ${Object.entries(accountLinks).map(([role,{label,url}]) => url ? `<a href="${url}">${label}</a>` :
        `<button type="button" data-account="${role}" aria-haspopup="dialog">${label}</button>`).join('')}
      <a href="#top" class="round back-top" aria-label="Back to top">${icon('up')}</a>
    </nav>
`);
$('.footer-base').insertAdjacentHTML('beforeend', `<span class="footer-domain">croatia-private-travel.com</span>`);
document.body.insertAdjacentHTML('beforeend', `
  <dialog class="account-notice sign-panel" aria-labelledby="sign-title" data-lenis-prevent>
    <form method="dialog"><button class="round" aria-label="Close">${icon('close')}</button></form>
    <h2 id="sign-title">Sign in</h2>
    <p>Choose your account type.</p>
    <div class="sign-options">
      ${['guests','agents','b2b'].map(role => `<button type="button" data-account="${role}">${accountLinks[role].label}${icon('arrow')}</button>`).join('')}
    </div>
    <form method="dialog"><button class="btn dark">Continue as a guest</button></form>
  </dialog>
  <dialog class="account-notice account-help" aria-labelledby="account-title" data-lenis-prevent>
    <form method="dialog"><button class="round" aria-label="Close">${icon('close')}</button></form>
    <h2 id="account-title"></h2>
    <p>Online login isn’t available yet. <span></span></p>
    <a class="btn dark" href="${sitePath}contact.html">Contact us</a>
    <form method="dialog" hidden><button class="btn dark">Continue as a guest</button></form>
  </dialog>`);
const accountNotice = $('.account-help');
const signPanel = $('.sign-panel');
$('.sign-in').addEventListener('click',() => signPanel.showModal());
for (const dialog of [accountNotice,signPanel]) {
  dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-account]');
  if (!button) return;
  if (signPanel.open) signPanel.close();
  const {label,help,url} = accountLinks[button.dataset.account];
  if (url) return location.assign(url);
  const guest = button.classList.contains('login-guest');
  accountNotice.querySelector('.btn').hidden = guest;
  accountNotice.querySelector('form:last-child').hidden = !guest;
  $('#account-title').textContent = label;
  accountNotice.querySelector('p span').textContent = guest ? 'You can continue as a guest and use your browser’s autofill for your contact details.' : help;
  accountNotice.showModal();
});
// Bound the reveal to the footer and support, leaving the rest of the page in normal flow.
const siteEnd = document.createElement('div');
siteEnd.className = 'site-end';
footer.before(siteEnd);
siteEnd.append(footer);
footer.insertAdjacentHTML('afterend', `
  <section class="support wrap editorial-copy" aria-labelledby="support-title">
    <h2 id="support-title">Help &amp; support</h2>
    <p class="lead">
      Call our team in Split on <a class="inline-link" ${supportLinks.phone}>${contactPhone}</a>
      or&nbsp;email <a class="inline-link" ${supportLinks.email}>${contactEmail}</a>.
    </p>
    <div class="support-actions">
      <a class="round" ${supportLinks.phone} data-icon="phone" aria-label="Call ${contactPhone}"></a>
      <a class="round" ${supportLinks.whatsapp} data-icon="whatsapp" aria-label="Message us on WhatsApp (opens in a new tab)"></a>
      <a class="round" ${supportLinks.email} data-icon="mail" aria-label="Email ${contactEmail}"></a>
    </div>
  </section>
`);
const newsletter = $('.newsletter form');
const newsletterStatus = newsletter.querySelector('output');
newsletter.addEventListener('input', () => { newsletterStatus.textContent = ''; });
newsletter.addEventListener('submit', event => {
  event.preventDefault();
  newsletterStatus.textContent = 'Send the draft in your email app to request signup. If it didn’t open, email ' + contactEmail + '.';
  openEnquiry(false, 'Newsletter signup', 'Please subscribe ' + newsletter.elements.email.value + ' to the Croatia Private Travel newsletter.');
});
$('#year').textContent = new Date().getFullYear();
if (!$('#home')) {
  for (const link of $$('header a[href^="#"], footer a[href^="#"]')) {
    if (link.classList.contains('back-top')) continue;
    link.href = sitePath + 'index.html' + link.hash;
  }
} else {
  $('.back-top').href = '#home';
}
setIcons($('#header'));
setIcons(siteEnd);

function setupFloatingChat() {
  $('#veil').insertAdjacentHTML('afterend', `
    <div class="whatsapp-float" hidden>
      <button type="button" class="round assistant-toggle" aria-label="AI Assistant" title="AI Assistant"
        aria-haspopup="dialog" aria-controls="assistant" aria-expanded="false">${icon('sparkle')}</button>
      <section id="assistant" role="dialog" aria-labelledby="assistant-title" tabindex="-1" data-lenis-prevent hidden>
        <div class="assistant-head">
          <h2 id="assistant-title">AI Assistant</h2><small>Demo</small>
          <button type="button" class="round assistant-expand" aria-label="Expand chat">${icon('expand')}</button>
          <button type="button" class="round assistant-close" aria-label="Close">${icon('close')}</button>
        </div>
        <div class="assistant-body">
          <div class="assistant-log" role="log" aria-live="polite"></div>
          <div id="assistant-questions"></div>
        </div>
        <form class="assistant-form" autocomplete="off">
          <span aria-hidden="true">${icon('sparkle')}</span>
          <input type="text" maxlength="400" enterkeyhint="send" placeholder="Ask about your trip" aria-label="Ask about your trip">
          <button type="button" class="assistant-help" aria-label="Suggested questions" aria-controls="assistant-questions" aria-expanded="false" hidden>?</button>
          <button type="submit" class="assistant-send" aria-label="Send question" disabled>${icon('up')}</button>
        </form>
      </section>
      <a class="round whatsapp-link" ${supportLinks.whatsapp}
        aria-label="Chat with us on WhatsApp (opens in a new tab)">${icon('whatsapp')}</a>
    </div>`);
  const chat = $('.whatsapp-float');
  const toggle = $('.assistant-toggle');
  const panel = $('#assistant');
  const expand = $('.assistant-expand');
  const body = $('.assistant-body');
  const log = $('.assistant-log');
  const questions = $('#assistant-questions');
  const help = $('.assistant-help');
  const input = $('#assistant input');
  const send = $('.assistant-send');

  // Local demo. Match typed questions against the same answers as the shortcuts.
  const topics = {
    luggage:{match:/\b(luggage|bag|suitcase|passenger|how many people|seat|equipaje|maleta|pasajero|gepack|koffer|personen|prtljag|kofer|putnik)/,
      question:'How much luggage fits?',
      answer:'A car seats up to three guests and fits two medium suitcases and two carry-on bags. A van seats up to seven and fits seven of each. Tell us about oversized items in advance.', link:mainLinks[0]},
    prices:{match:/\b(price|cost|fare|how much|quote|precio|cuanto|cuesta|preis|kost|wie viel|cijen|koliko kosta)/,
      question:'Are prices per person or per group?',
      answer:'Transfers and day trips are priced per vehicle. Boat tours are priced per boat. For a multi-day tour, we prepare an individual quote based on your dates, group and itinerary.'},
    airport:{match:/\b(airport|flight|arrival|aeropuerto|vuelo|flughafen|flug|aerodrom|zracna luka)/,
      question:'Where do I meet my airport driver?',
      answer:'Share your flight number and arrival time when you book. We’ll confirm your meeting point in the arrivals hall.', link:mainLinks[0]},
    boats:{match:/\b(boat|island|skipper|barco|isla|boot|insel|brod|otok)/,
      question:'Where do your boat tours depart from?',
      answer:'We arrange private departures from Split, Dubrovnik and Hvar. Your skipper will help you choose the stops based on the day’s sea conditions.', link:['Boat tours',collectionHref('boats')]},
    days:{match:/\b(day trip|excursion|krka|plitvice|klis|mostar|ausflug|tagesausflug|izlet)/,
      question:'Which day trips leave from Split?',
      answer:'Visit Klis Fortress and the Roman ruins of Salona in a morning, or spend the day at Krka National Park or Plitvice Lakes.', link:mainLinks[1]},
    transfers:{match:/\b(transfer|route|pick[ -]?up|driver|traslado|ruta|fahrer|prijevoz|vozac)/,
      question:'How do I book a transfer?',
      answer:'Enter your pick-up and drop-off locations, date and group size. Choose a vehicle and send your request. Our team will confirm the fare and availability.', link:mainLinks[0]},
    tailored:{match:/\b(itiner|custom|tailor|multi[ -]?day|reiseplan|mehrtag|visednev)/,
      answer:'Send your dates, group size and a few places you’d love to see.', link:mainLinks[2]},
    booking:{match:/\b(book|confirm|payment|reserv|pago|buch|bestatig|zahl|rezerv|potvrd)/,
      answer:'After you send your request, our team checks the meeting points, fare and availability. We’ll confirm the details and payment arrangements with you.'}
  };
  const fallback = {answer:'I can help with transfers, day trips, boat tours and prices. For other questions, ask our team in Split.'};

  function showLatest() {
    // Measure after the language picker has translated the new reply.
    requestAnimationFrame(() => {
      const latest = questions.hidden ? log.lastElementChild : questions;
      body.scrollTop = latest.offsetTop - 4;
    });
  }
  function showQuestions(show) {
    questions.hidden = !show;
    help.setAttribute('aria-expanded',String(show));
    showLatest();
  }
  function ask(text,topic) {
    const message = document.createElement('p');
    message.translate = false;
    message.textContent = text;
    const reply = document.createElement('div');
    reply.textContent = topic.answer;
    const [label,href] = topic.link || mainLinks[3];
    reply.insertAdjacentHTML('beforeend',`<a href="${href}">${label} ${icon('arrow')}</a>`);
    log.append(message,reply);
    help.hidden = false;
    showQuestions(false);
  }
  for (const key of ['transfers','days','boats','airport','luggage','prices']) {
    const topic = topics[key];
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = topic.question + icon('plus');
    button.onclick = () => {
      ask(button.textContent,topic);
      help.focus({preventScroll:true});
    };
    questions.append(button);
  }
  help.onclick = () => showQuestions(questions.hidden);
  input.oninput = () => { send.disabled = !input.value.trim(); };
  input.form.onsubmit = event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    const query = normalizePlace(text);
    ask(text,Object.values(topics).find(topic => topic.match.test(query)) || fallback);
    input.value = '';
    send.disabled = true;
    input.focus({preventScroll:true});
  };
  expand.onclick = () => {
    const full = panel.classList.toggle('expanded');
    expand.setAttribute('aria-label',full ? 'Shrink chat' : 'Expand chat');
    expand.innerHTML = icon(full ? 'collapse' : 'expand');
    showLatest();
  };
  function setOpen(open) {
    panel.hidden = !open;
    toggle.hidden = open;
    toggle.setAttribute('aria-expanded',String(open));
  }
  toggle.onclick = event => {
    setOpen(true);
    const focus = event.detail && matchMedia('(pointer:fine)').matches ? input : panel;
    focus.focus({preventScroll:true});
    showLatest();
  };
  function close() {
    setOpen(false);
    toggle.focus({preventScroll:true});
  }
  $('.assistant-close').onclick = close;
  panel.addEventListener('keydown',event => {
    if (event.key === 'Escape') close();
  });
  function dismiss(event) {
    if (!panel.hidden && event.target !== toggle && !panel.contains(event.target)) setOpen(false);
  }
  document.addEventListener('pointerdown',dismiss);
  document.addEventListener('focusin',dismiss);

  // Keep the corner clear when the footer's own WhatsApp and back-to-top links arrive.
  setTimeout(() => {
    const footerObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setOpen(false);
      chat.hidden = entry.isIntersecting;
    });
    footerObserver.observe(siteEnd);
  },3000);
}
setupFloatingChat();

const header = $('#header');
// Leave space for a small scroll, and avoid reversing the transition at the threshold.
const dockAt = 48;
const releaseAt = 12;
function updateHeader() {
  if (scrollY >= dockAt || scrollY <= releaseAt) header.classList.toggle('scrolled', scrollY >= dockAt);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive:true });

function setupMenu() {
  const narrow = matchMedia('(max-width: 1099px)');
  const menu = $('#explore-menu');
  const scroller = $('.mega-inner');
  const toggle = $('.menu-toggle');
  const compactDays = $('.compact-days');
  const days = $('#menu-days');
  const transfers = $('#menu-transfers');
  const triggers = $$('.nav-start button[aria-controls]');
  let active;
  let closeTimer;

  function setMenu(trigger = null) {
    clearTimeout(closeTimer);
    if (trigger === active) return;
    const open = !!trigger;
    const compact = trigger === toggle;
    if (open) {
      const showDays = trigger.getAttribute('aria-controls') === days.id;
      days.hidden = !showDays;
      transfers.hidden = showDays;
      compactDays.setAttribute('aria-expanded','false');
      scroller.scrollTop = 0;
    }
    active?.setAttribute('aria-expanded','false');
    active = trigger;
    active?.setAttribute('aria-expanded','true');
    menu.inert = !open;
    header.classList.toggle('opened',open);
    toggle.setAttribute('aria-label',compact ? 'Close menu' : 'Open menu');
  }
  function resizeMenu() {
    setMenu();
    header.classList.toggle('compact', narrow.matches || isBookingPage);
  }
  resizeMenu();
  narrow.addEventListener('change',resizeMenu);
  toggle.addEventListener('click',() => setMenu(menu.inert ? toggle : null));
  compactDays.addEventListener('click',() => {
    days.hidden = !days.hidden;
    compactDays.setAttribute('aria-expanded',String(!days.hidden));
  });

  // Give diagonal pointer movement from a label into its panel a little room.
  function leaveMenu(event) {
    if (event.pointerType !== 'mouse' || !active || active === toggle) return;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (menu.matches(':hover, :focus-within') || active?.parentElement.matches(':hover')) return;
      setMenu();
    },260);
  }
  menu.addEventListener('pointerenter',() => clearTimeout(closeTimer));
  menu.addEventListener('pointerleave',leaveMenu);
  for (const button of triggers) {
    const group = button.parentElement;
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    group.addEventListener('pointerenter',event => {
      if (event.pointerType !== 'mouse' || header.classList.contains('compact')) return;
      setMenu(button);
    });
    group.addEventListener('pointerleave',leaveMenu);
    function focusPanel() {
      setMenu(button);
      panel.querySelector('.menu-cities a,.day-links a,a.day-cover')?.focus({preventScroll:true});
    }
    button.addEventListener('click',event => {
      if (!event.detail) focusPanel();
      else if (event.pointerType !== 'mouse') setMenu(active === button ? null : button);
    });
    group.addEventListener('keydown',event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      focusPanel();
    });
  }
  $('#veil').addEventListener('click',() => setMenu());
  header.addEventListener('click',event => {
    if (active && event.target.closest('a,.booking-route,.sign-in,.locale-picker,.mobile-search')) setMenu();
  });
  header.addEventListener('focusout',event => {
    if (active && event.relatedTarget && !header.contains(event.relatedTarget)) setMenu();
  });
  document.addEventListener('keydown',event => {
    if (!active) return;
    if (event.key === 'Escape') {
      const returnTo = active;
      setMenu();
      returnTo.focus({preventScroll:true});
    }
  });
}
setupMenu();
