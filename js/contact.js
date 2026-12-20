startScrolling();
for (const link of $$('a[href="contact.html"]')) link.setAttribute('aria-current', 'page');

const enquiry = $('#enquiry');
const fields = enquiry.elements;
const statusText = $('#enquiry-status');

enquiry.addEventListener('input', event => {
  event.target.setCustomValidity('');
  statusText.textContent = '';
});
enquiry.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(enquiry);
  const name = data.get('name').trim();
  const message = data.get('message').trim();
  if (!name) fields.namedItem('name').setCustomValidity('Enter your name.');
  if (!message) fields.message.setCustomValidity('Enter your message.');
  if (!enquiry.reportValidity()) return;

  const details = [
    ['Name', name], ['Email', data.get('email')], ['Phone', data.get('phone').trim()],
    ['Travel dates', data.get('dates').trim()], ['Travellers', data.get('guests')]
  ].filter(([, value]) => value).map(([label, value]) => label + ': ' + value);
  const whatsapp = event.submitter?.value === 'whatsapp';
  openEnquiry(whatsapp, 'Enquiry', [message, '', ...details].join('\n'));
  statusText.textContent = 'Send the draft in ' + (whatsapp ? 'WhatsApp' : 'your email app') +
    '. If it didn’t open, email us at ' + contactEmail + '.';
});

$('.contact-layout').hidden = false;
createRouteMap();
