// International dialling and national trunk prefixes use the local
// libphonenumber-js 1.13.19 bundle. No lookup of the visitor's location.
function setupPhoneField({phoneCountry,phone}) {
  const region = Intl.Locale && new Intl.Locale(navigator.language).region;
  const countries = libphonenumber.getCountries().map(country => ({
    country, prefix:'+' + libphonenumber.getCountryCallingCode(country),
    flag:[...country].map(char => String.fromCodePoint(127397 + char.charCodeAt(0))).join('')
  }));
  const prefixButton = $('.phone-prefix');
  prefixButton.addEventListener('click',() => {
    const lang = document.documentElement.lang;
    const names = Intl.DisplayNames && new Intl.DisplayNames([lang],{type:'region'});
    const choices = countries.map(({country,flag,prefix}) => {
      const name = names?.of(country) || country;
      return {value:country,label:flag + ' ' + name + ' (' + prefix + ')',name};
    }).sort((a,b) => a.name.localeCompare(b.name,lang));
    showChoices(prefixButton,'Phone country and calling code',choices,phoneCountry.value,value => {
      phoneCountry.value = value;
      displayPrefix();
      phone.focus();
    },true);
  });
  phoneCountry.value = countries.some(entry => entry.country === region) ? region : 'HR';
  function displayPrefix() {
    const {flag,prefix} = countries.find(item => item.country === phoneCountry.value);
    $('#phone-code').textContent = flag + ' ' + prefix;
    phone.setCustomValidity('');
    clearFieldError(phone);
  }
  phoneCountry.addEventListener('change',displayPrefix);
  phone.addEventListener('change',() => {
    const value = phone.value.trim().replace(/^00/,'+');
    if (!value.startsWith('+')) return;
    const parsed = libphonenumber.parsePhoneNumberFromString(value);
    if (!parsed?.country || parsed.ext || !parsed.isPossible()) return;
    phoneCountry.value = parsed.country;
    displayPrefix();
    phone.value = parsed.formatNational();
  });
  window.addEventListener('pageshow',displayPrefix);
  displayPrefix();
}

function setupGuestDetails(fields) {
  setupPhoneField(fields);
  const {invoice,companyName,billingAddress} = fields;
  function toggleBilling() {
    $('.billing-fields').hidden = !invoice.checked;
    companyName.required = billingAddress.required = invoice.checked;
  }
  invoice.addEventListener('change',toggleBilling);
  $('.dismiss-login').addEventListener('click',() => {
    $('.quick-login').hidden = true;
    fields.guestName.focus();
  });
  window.addEventListener('pageshow',toggleBilling);
  toggleBilling();
}

// Keep each address on its service, so an edit or removal cannot move a
// previous answer to another journey. These fields never go into URLs.
function showMeetingFields(services) {
  const optional = $('#meeting');
  for (const label of $$('#details [data-meeting]')) label.remove();
  optional.hidden = services.every(service => meetingPrompt(service));
  optional.querySelector('textarea').disabled = optional.hidden;
  services.forEach((service,i) => {
    const prompt = meetingPrompt(service);
    if (!prompt) return;
    const label = document.createElement('label');
    label.className = 'wide';
    label.dataset.meeting = '';
    label.textContent = (i + 1) + '. ' + routeTitle(service) + ' · ' + prompt;
    const field = document.createElement('textarea');
    field.name = 'meeting-' + i;
    field.required = true;
    field.rows = 2;
    field.maxLength = 650;
    field.placeholder = prompt;
    field.value = service.meeting || '';
    field.addEventListener('input',() => { service.meeting = field.value; });
    label.append(field);
    optional.before(label);
  });
}

function guestPhone(fields) {
  const value = fields.phone.value.trim().replace(/^00/,'+');
  if (!value) return '';
  const parsed = libphonenumber.parsePhoneNumberFromString(value,{defaultCountry:fields.phoneCountry.value,extract:false});
  return parsed?.isPossible() ? parsed.formatInternational() : null;
}
