startScrolling();
const enquiry = $('#enquiry');
const fields = enquiry.elements;
const statusText = $('#enquiry-status');
setupPhoneField(fields);

const [less,more] = $$('.enquiry-party button');
function syncTravellers() {
  less.disabled = !fields.guests.value;
  more.disabled = Number(fields.guests.value) >= Number(fields.guests.max);
}
function adjustTravellers(increment) {
  const count = Number(fields.guests.value) + increment;
  fields.guests.value = count < 1 ? '' : Math.min(count,Number(fields.guests.max));
  fields.guests.dispatchEvent(new Event('input',{bubbles:true}));
}
less.onclick = () => adjustTravellers(-1);
more.onclick = () => adjustTravellers(1);
fields.guests.addEventListener('input',syncTravellers);
window.addEventListener('pageshow',syncTravellers);

enquiry.addEventListener('input', event => {
  event.target.setCustomValidity('');
  statusText.textContent = '';
});
enquiry.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(enquiry);
  const name = data.get('name').trim();
  const message = data.get('message').trim();
  const phone = guestPhone(fields);
  if (!name) fields.namedItem('name').setCustomValidity('Enter your name.');
  if (!message) fields.message.setCustomValidity('Enter your message.');
  if (phone === null) fields.phone.setCustomValidity('Check the number and the selected country code.');
  if (!enquiry.reportValidity()) return;

  const details = [
    ['Name', name], ['Email', data.get('email')], ['Phone', phone],
    ['Travel dates', data.get('dates').trim()], ['Travellers', data.get('guests')]
  ].filter(([, value]) => value).map(([label, value]) => label + ': ' + value);
  const whatsapp = event.submitter?.value === 'whatsapp';
  openEnquiry(whatsapp, 'Enquiry', [message, '', ...details].join('\n'));
  statusText.textContent = whatsapp ? 'Review and send your draft in WhatsApp.' : 'Review and send your draft in your email app.';
});

enquiry.hidden = false;

const mapDialog = $('#location-map');
const viewMap = $('.view-location');
viewMap.hidden = false;
viewMap.onclick = () => {
  mapDialog.showModal();
  if (!mapDialog.querySelector('.map-surface')) createRouteMap();
};
mapDialog.querySelector('button').onclick = () => mapDialog.close();
mapDialog.addEventListener('click',event => {
  if (event.target !== mapDialog) return;
  const rect = mapDialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) mapDialog.close();
});

const splitClock = $('#split-clock');
const splitTime = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Zagreb',hour:'2-digit',minute:'2-digit'});
function showSplitTime() {
  const time = splitTime.format(new Date());
  const [hours,minutes] = time.split(':').map(Number);
  splitClock.querySelector('time').textContent = time;
  splitClock.querySelector('.hour').setAttribute('transform','rotate(' + (hours * 30 + minutes / 2) + ' 12 12)');
  splitClock.querySelector('.minute').setAttribute('transform','rotate(' + minutes * 6 + ' 12 12)');
  splitClock.hidden = false;
  setTimeout(showSplitTime,60000 - Date.now() % 60000);
}
showSplitTime();
