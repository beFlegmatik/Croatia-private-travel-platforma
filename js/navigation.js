const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));

// Share the full menu and travel links. The brand and legal links are in the HTML
// so a reader can still navigate between documents without JavaScript.
const currentCollection = document.body.dataset.collection;
const departureCity = document.body.dataset.origin;
const sitePath = document.body.dataset.journey || departureCity ? '../../' : currentCollection ? '../' : '';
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
// The hamburger links to the same collections as the desktop dropdown photos.
const menuCategories = [
  {kind:'tours', image:'dubrovnik-dusk', caption:'View all multi-day tours',
    featured:['best','pearls','grand']},
  {kind:'days', image:'krka-waterfalls', caption:'Day trips from Split',
    featured:['krka','mostar','klis']},
  {kind:'boats', image:'hvar-harbour', caption:'View all boat tours',
    featured:['cave','hvar','elaphiti']},
  {kind:'transfers', image:'coast-drive', caption:'View all private transfers',
    featured:['ston','plitvice','zadar']}
].map(category => ({...experiencePages.find(page => page.kind === category.kind), ...category}));
const shortTitles = {
  grand:'Croatia & Slovenia', mostar:'Mostar & Kravice', klis:'Klis, Salona & Split', elaphiti:'Elaphiti Islands'
};
function featuredLink(id, category) {
  const trip = journeys.find(item => item.id === id && item.kind === category.kind);
  if (!trip) return '';
  const href = trip.page ? journeyHref(trip) : category.href + '#trip-' + id;
  let note = trip.length;
  if (trip.kind === 'boats') note = 'From ' + trip.from;
  return `<a href="${href}"${document.body.dataset.journey === id ? ' aria-current="page"' : ''}>
    ${shortTitles[id] || trip.title} <small>${note}</small>
  </a>`;
}
function categoryName({kind,label}) {
  return kind === 'transfers' ? 'Transfers' : label;
}
function categoryLink({kind,href}) {
  return `href="${href}"${kind === currentCollection && !departureCity ? ' aria-current="page"' : ''}`;
}
function categoryButton(category) {
  return `<button type="button" class="explore inline-flex items-center gap-2"
    aria-expanded="false" aria-controls="menu-${category.kind}">
    <span class="nav-roll"><span>${categoryName(category)}</span></span><i data-icon="chevron"></i>
  </button>`;
}
function categoryPanel(category) {
  const {kind,label,featured,image,caption} = category;
  return `<div class="mega-panel" id="menu-${kind}" hidden>
      <nav class="mega-links" aria-label="${label}">${featured.map(id => featuredLink(id,category)).join('')}</nav>
      <a ${categoryLink(category)} class="mega-photo relative">
        <img src="${sitePath}images/${image}.webp" alt="" class="cover" loading="lazy">
        <span class="relative flex items-center justify-between">${caption}<i data-icon="arrow"></i></span>
      </a>
    </div>`;
}
$('.header-inner').insertAdjacentHTML('beforeend', `
    <nav class="nav-start flex items-center" aria-label="Main">
      ${menuCategories.slice(0,3).map(categoryButton).join('')}
    </nav>
    <nav class="nav-end flex items-center justify-end" aria-label="Travel planning">
      ${categoryButton(menuCategories[3])}
      <a href="${sitePath}contact.html" class="contact-link"><span class="nav-roll"><span>Contact</span></span></a>
      <a href="${sitePath}booking.html?type=tailored" class="btn plan"><span class="btn-track"><span>Plan your trip</span></span></a>
      <button type="button" class="menu-toggle" aria-label="Open menu" aria-controls="explore-menu" aria-expanded="false"><span></span><span></span></button>
    </nav>
    <div class="mega" id="explore-menu" data-lenis-prevent inert>
      <div class="mega-inner">
        ${menuCategories.map(categoryPanel).join('')}
        <nav class="mega-links compact-only" aria-label="Experiences">
          ${menuCategories.map(category => `<a ${categoryLink(category)}>${categoryName(category)}</a>`).join('')}
        </nav>
        <nav class="mega-quick" aria-label="Discover">
          <a href="#transfer" class="find-transfer" hidden>Find a transfer</a>
          <a href="#about">About us</a>
          <a href="#how">How it works</a>
          <a href="#reviews">Guest reviews</a>
          <a ${journalLink}>Journal</a>
          <a href="#faq">FAQs</a>
          <a href="${sitePath}contact.html" class="compact-only">Contact</a>
        </nav>
        <a href="${sitePath}booking.html?type=tailored" class="mega-photo relative compact-only">
          <img src="${sitePath}images/rovinj.webp" alt="" class="cover" loading="lazy">
          <span class="relative flex items-center justify-between">Tailor-made journeys<i data-icon="arrow"></i></span>
        </a>
      </div>
    </div>`);
// Use the homepage until the new profile URLs are available.
const socialProfiles = [
  ['Instagram', '#home'], ['Facebook', '#home'], ['WhatsApp', whatsappUrl], ['LinkedIn', '#home']
];
const popularTransfers = [
  ['Split Airport', 'Split'], ['Dubrovnik Airport', 'Dubrovnik'],
  ['Split', 'Dubrovnik'], ['Zagreb', 'Split']
];
const footer = $('footer');
footer.insertAdjacentHTML('beforebegin', `
    <section class="wrap newsletter" aria-labelledby="newsletter-title">
      <h2 id="newsletter-title">Travel newsletter</h2>
      <form aria-labelledby="newsletter-title">
        <label class="sr-only" for="newsletter-email">Your email address</label>
        <input id="newsletter-email" name="email" type="email" autocomplete="email" placeholder="Email address" required>
        <button class="btn outline-btn" type="submit"><span class="btn-track"><span>Subscribe</span></span></button>
        <output aria-live="polite"></output>
      </form>
    </section>
`);
$('.footer-base').insertAdjacentHTML('beforebegin', `
    <div class="footer-links grid">
      <div class="footer-brand">
        <a class="brand flex items-center" href="#home" aria-label="Croatia Private Travel home">
          <img src="${sitePath}images/wordmark.svg" width="182" height="48" alt="Croatia Private Travel">
        </a>
        <nav class="footer-socials" aria-label="Social networks">
          ${socialProfiles.map(([name,href]) => `<a class="round" href="${href}" aria-label="${name}"
            ${href.startsWith('https:') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${icon(name.toLowerCase())}</a>`).join('')}
        </nav>
      </div>
      <nav aria-labelledby="footer-transfers"><h3 id="footer-transfers">Popular transfers</h3>
        ${popularTransfers.map(([from,to]) => {
          const label = from.endsWith(' Airport') ? from + '<span class="airport-suffix"> transfers</span>' : from + ' to ' + to;
          return `<a href="${sitePath}booking.html?${new URLSearchParams({from,to})}">${label}</a>`;
        }).join('')}
        <a href="${experiencePages.find(page => page.kind === 'transfers').href}">All private transfers</a>
      </nav>
      <div><h3>Destinations</h3>
        <ul><li>Dubrovnik</li><li>Hvar</li><li>Plitvice Lakes</li><li>Split</li><li>Zadar</li></ul>
      </div>
      <nav class="footer-planning" aria-labelledby="footer-planning"><h3 id="footer-planning">Planning &amp; company</h3>
        <a href="${sitePath}booking.html?type=tailored">Plan your trip</a>
        <a href="${experiencePages.find(page => page.kind === 'days').href}">Day trips</a>
        <a ${journalLink}>Travel journal</a>
        <a href="#about">About us</a>
      </nav>
      <a href="#top" class="round back-top" aria-label="Back to top"><i data-icon="up"></i></a>
    </div>
`);
// Bound the reveal to the footer and support, leaving the rest of the page in normal flow.
const siteEnd = document.createElement('div');
siteEnd.className = 'site-end';
footer.before(siteEnd);
siteEnd.append(footer);
const supportLinks = {
  phone: `href="tel:+${phoneDigits}"`,
  whatsapp: `href="${whatsappUrl}" target="_blank" rel="noopener noreferrer"`,
  email: `href="mailto:${contactEmail}"`
};
footer.insertAdjacentHTML('afterend', `
  <section class="support wrap editorial-copy" aria-labelledby="support-title">
    <h2 id="support-title">Help &amp; support</h2>
    <p class="lead">
      Call our team in Split on <a class="inline-link" ${supportLinks.phone}>${contactPhone}</a>
      or email <a class="inline-link" ${supportLinks.email}>${contactEmail}</a>.
    </p>
    <div class="support-actions">
      <a class="round" ${supportLinks.phone} data-icon="phone" aria-label="Call ${contactPhone}"></a>
      <a class="round" ${supportLinks.whatsapp} data-icon="whatsapp" aria-label="Message us on WhatsApp (opens in a new tab)"></a>
      <a class="round" ${supportLinks.email} data-icon="mail" aria-label="Email ${contactEmail}"></a>
    </div>
  </section>
`);
const newsletter = $('.newsletter form');
setIcons(newsletter);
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

$('#veil').insertAdjacentHTML('afterend', `
  <a class="round whatsapp-float" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer"
     aria-label="Chat with us on WhatsApp (opens in a new tab)" hidden>${icon('whatsapp')}</a>
`);
// Keep the corner clear when the footer's own WhatsApp and back-to-top links arrive.
setTimeout(() => {
  const chat = $('.whatsapp-float');
  const footerObserver = new IntersectionObserver(([entry]) => {
    chat.hidden = entry.isIntersecting;
  });
  footerObserver.observe(siteEnd);
}, 3000);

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
  const triggers = $$('.explore');
  const panels = $$('.mega-panel');
  const search = $('.find-transfer');
  const lastDesktopLink = $$('.mega-quick a:not(.compact-only)').at(-1);
  let active;
  let timer;

  function setMenu(open, button = null) {
    clearTimeout(timer);
    const panelId = button?.getAttribute('aria-controls');
    if (open) {
      // Keep the previous contents in place during the close transition.
      panels.forEach(panel => panel.hidden = panel.id !== panelId);
      search.hidden = panelId !== 'menu-transfers';
      scroller.scrollTop = 0;
    }
    active?.setAttribute('aria-expanded', 'false');
    active = button;
    active?.setAttribute('aria-expanded', 'true');
    menu.inert = !open;
    header.classList.toggle('opened', open);
    toggle.setAttribute('aria-expanded', open && header.classList.contains('compact'));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  function resizeMenu() {
    setMenu(false);
    header.classList.toggle('compact', narrow.matches || document.body.classList.contains('booking'));
  }
  resizeMenu();
  narrow.addEventListener('change', resizeMenu);

  toggle.addEventListener('click', () => setMenu(menu.inert));

  // Allow the pointer to cross neighbouring labels on its way into the panel.
  const cancelTimer = () => clearTimeout(timer);
  for (const button of triggers) {
    // WebKit can report a tap as a mouse click. Use the original pointer.
    let mouseDown = false;
    button.addEventListener('pointerdown', event => { mouseDown = event.pointerType === 'mouse'; });
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      cancelTimer();
      if (menu.inert) setMenu(true, button);
      else if (active !== button) timer = setTimeout(() => setMenu(true, button), 120);
    });
    button.addEventListener('click', event => {
      const open = active !== button || (mouseDown && event.detail > 0);
      setMenu(open, open ? button : null);
    });
  }
  function delayedClose(event) {
    if (event.pointerType !== 'mouse' || header.classList.contains('compact')) return;
    cancelTimer();
    timer = setTimeout(() => setMenu(false), 180);
  }
  header.addEventListener('pointerleave', delayedClose);
  header.addEventListener('pointerenter', cancelTimer);
  menu.addEventListener('pointerenter', cancelTimer);
  $$('.nav-end > a, .masthead .brand').forEach(link => link.addEventListener('pointerenter', delayedClose));
  $('#veil').addEventListener('click', () => setMenu(false));
  header.addEventListener('click', event => {
    if (!menu.inert && event.target.closest('a,.booking-route')) setMenu(false);
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  header.addEventListener('focusin', event => {
    if (!menu.inert && !menu.contains(event.target) && event.target !== active && event.target !== toggle) setMenu(false);
  });

  // The desktop panel is shared, so bridge the tab order to its active button.
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.inert) {
      const returnTo = header.classList.contains('compact') ? toggle : active;
      setMenu(false);
      returnTo.focus({preventScroll:true});
      return;
    }
    if (header.classList.contains('compact')) return;
    if (event.key === 'ArrowDown' && event.target.matches('.explore')) {
      event.preventDefault();
      setMenu(true, event.target);
      $('.mega-panel:not([hidden]) a').focus({preventScroll:true});
    }
    if (event.key !== 'Tab' || !active) return;
    const first = $('.mega-panel:not([hidden]) a');
    if (event.target === active && !event.shiftKey) {
      event.preventDefault();
      first.focus({preventScroll:true});
    } else if (event.target === first && event.shiftKey) {
      event.preventDefault();
      active.focus({preventScroll:true});
    } else if (event.target === lastDesktopLink && !event.shiftKey) {
      event.preventDefault();
      (triggers[triggers.indexOf(active) + 1] || $('.contact-link')).focus({preventScroll:true});
    }
  });
}
setupMenu();
