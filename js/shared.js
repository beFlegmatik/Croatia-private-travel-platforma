// Shared by the static pages. No module loader or server required.
const contactEmail = 'info@croatia-private-travel.com';
const contactPhone = '+385 95 7798 679';
const phoneDigits = contactPhone.replace(/\D/g, '');
const whatsappUrl = 'https://wa.me/' + phoneDigits;

// Travellers review and send the draft in their chosen app.
function openEnquiry(whatsapp, subject, body) {
  const message = encodeURIComponent(body);
  if (whatsapp) {
    window.open(whatsappUrl + '?text=' + message, '_blank', 'noopener,noreferrer');
  } else {
    const title = encodeURIComponent('Croatia Private Travel — ' + subject);
    window.location.href = 'mailto:' + contactEmail + '?subject=' + title + '&body=' + message;
  }
}

const icons = {
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
  user: 'M16.5 7.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',
  instagram: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5ZM16.3 12a4.3 4.3 0 1 1-8.6 0 4.3 4.3 0 0 1 8.6 0ZM17.5 6.5h.01',
  facebook: 'M14 22v-9h3.1l.5-3.6H14V7.1c0-1.1.3-1.9 1.9-1.9H18V2.1C17.3 2 16.3 2 15 2c-3.1 0-5 1.9-5 5v2.4H7V13h3v9Z',
  linkedin: 'M3 9h3.8v12H3ZM7 5a2.1 2.1 0 1 1-4.2 0A2.1 2.1 0 0 1 7 5Zm2 4h3.6v1.65a4.2 4.2 0 0 1 3.8-2C20 8.65 21 11 21 14v7h-3.8v-6.2c0-1.6-.3-2.9-2-2.9s-2.4 1.2-2.4 2.9V21H9Z',
  youtube: 'M12 4.5c2.8 0 6.5.1 8 .5 1 .3 1.8 1.1 2.1 2.1.4 1.5.4 3.4.4 4.9s0 3.4-.4 4.9c-.3 1-1.1 1.8-2.1 2.1-1.5.4-5.2.5-8 .5s-6.5-.1-8-.5c-1-.3-1.8-1.1-2.1-2.1C1.5 15.4 1.5 13.5 1.5 12s0-3.4.4-4.9C2.2 6.1 3 5.3 4 5c1.5-.4 5.2-.5 8-.5ZM10 8.6v6.8l6-3.4Z',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  left: 'M21 12H4m7-7-7 7 7 7',
  down: 'M12 3v18m-7-7 7 7 7-7',
  up: 'M12 21V3m-7 7 7-7 7 7',
  'up-right': 'M5 19 19 5M6 5h13v13',
  chevron: 'M6 9l6 6 6-6',
  next: 'M9 5l7 7-7 7',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  carry: 'M7 8h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM10 8V2h4v6M9 20v2m6-2v2M10 12v4m4-4v4',
  expand: 'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6',
  collapse: 'M10 4v6H4m16 0h-6V4M4 14h6v6m4 0v-6h6',
  sparkle: 'M10 4c.9 5.7 2.3 7.1 8 8-5.7.9-7.1 2.3-8 8-.9-5.7-2.3-7.1-8-8 5.7-.9 7.1-2.3 8-8ZM19 2v5m-2.5-2.5h5M19 17v4m-2-2h4',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  case: 'M6 6h12a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 18 20H6a1.5 1.5 0 0 1-1.5-1.5v-11A1.5 1.5 0 0 1 6 6ZM9 6V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3M8 20v2m8-2v2M9 10v6m6-6v6',
  wifi: 'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6.4 6.4 0 0 1 8 0m-4 4h.01',
  water: 'M9 2h6v3H9zM10 5v2l-3 4v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9l-3-4V5m-7 8c3-3 7 3 10 0',
  car: 'M3 11l2.2-6h13.6l2.2 6m-18 0h18a1 1 0 0 1 1 1v6H2v-6a1 1 0 0 1 1-1Zm1 7v2h2v-2m12 0v2h2v-2M6 14h2m8 0h2',
  ticket: 'M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6V5Zm13 0v2m0 4v2m0 4v2',
  bed: 'M2 19V6m0 10h20v3m-20-6h20v3M5 13V9h5v4m3 0V8h6q3 0 3 3v2',
  boat: 'M4 17l-2-6 10-4 10 4-2 6M6 9V5h12v4M12 5V2m0 5v10M2 20q2.5 2 5 0 2.5-2 5 0 2.5 2 5 0 2.5-2 5 0',
  plane: 'M10 9V4a2 2 0 0 1 4 0v5l8 5v2l-8-2.5v4.8l2.5 2V22L12 21l-4.5 1v-1.7l2.5-2v-4.8L2 16v-2Z',
  check: 'M4 12l5 5L20 6',
  close: 'M5 5l14 14m0-14L5 19',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  pin: 'M20 10c0 5-6 10-8 12C10 20 4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  users: 'M14 8a4.2 4.2 0 1 1-8.4 0A4.2 4.2 0 1 1 14 8ZM2 21v-2a5 5 0 0 1 5-4.8h5.5a5 5 0 0 1 5 4.8v2M17 4a4.3 4.3 0 0 1 0 8m1 2.4a5 5 0 0 1 4 4.8V21',
  swap: 'M3 8h18l-4-4M21 16H3l4 4',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-3v6m10-6v6M3 11h18',
  phone: 'M5 3h3l2 5-2.5 2.5a14.9 14.9 0 0 0 6 6L16 14l5 2v3c0 1.1-.9 2-2 2C11 21 3 13 3 5a2 2 0 0 1 2-2Z',
  whatsapp: 'M2 22l1.45-5.17a9.85 9.85 0 1 1 3.84 3.8L2 22Zm2.42-2.38 3.12-.82a8.17 8.17 0 1 0-2.29-2.2l-.83 3.02ZM8.7 6.55c.18 0 .31.06.43.34l1.02 2.42c.09.22.04.37-.08.55l-.87 1.08c-.15.17-.15.32-.04.5a8.1 8.1 0 0 0 3.88 3.35c.2.09.35.07.5-.1l1.12-1.37c.14-.18.32-.22.53-.13l2.38 1.13c.23.12.34.19.34.39 0 .53-.23 1.43-.63 1.82-.5.49-1.44.96-2.19.96-1.39 0-3.77-1.04-5.47-2.52-1.62-1.39-3.57-3.91-3.57-5.62 0-1.09.57-2.06 1.17-2.55.23-.19.49-.25.75-.25Z',
  mail: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-2 2 10 7L22 7',
  letter: 'M2 5h20v14H2ZM2 5l10 8L22 5M2 19l7-8m13 8-7-8',
  route: 'M10 6c0 3-4 6-4 6S2 9 2 6a4 4 0 1 1 8 0ZM6 6h.01M22 11c0 3-4 6-4 6s-4-3-4-6a4 4 0 1 1 8 0Zm-4 0h.01M6 15H5a3 3 0 0 0 0 6h12a1 1 0 0 0 1-1',
  sun: 'M1 17h22m-19 3h16M6 17a6 6 0 0 1 12 0M12 3v5M5 5l2 4M19 5l-2 4M1 10l3 2m19-2-3 2'
};
function icon(name) {
  return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="' + icons[name] + '"/></svg>';
}
function setIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  // Both ends of the sliding label use the same arrow as the carousel controls.
  root.querySelectorAll('.btn-track > span').forEach(label => {
    if (label.childElementCount) return;
    label.insertAdjacentHTML('afterbegin', icon('arrow'));
    label.insertAdjacentHTML('beforeend', icon('arrow'));
  });
}
setIcons();

function normalizePlace(text) {
  return text.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function localISO(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function todayISO() {
  return localISO(new Date());
}
function formatDate(iso) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
document.querySelectorAll('input').forEach(input => input.addEventListener('input', () => input.setCustomValidity('')));
