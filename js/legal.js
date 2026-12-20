// Only topics appear in the quick links. Individual clauses retain their own anchors.
const contents = $('.contents');
const sections = $('#sections');
const contentsButton = $('.contents button');
const topics = $$('.legal-layout h2');
const links = topics.map(heading => {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = '#' + heading.id;
  link.className = 'text-link';
  link.textContent = heading.textContent;
  link.insertAdjacentHTML('beforeend', icon('next'));
  item.append(link);
  sections.append(item);
  return link;
});
contents.hidden = false;
for (const link of $$('.legal-links a')) {
  if (link.pathname !== location.pathname) continue;
  if (link.hash) link.href = link.hash;
  else link.setAttribute('aria-current', 'page');
}

let currentLink;
let topOffset;
function markTopic() {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  const index = atEnd ? topics.length - 1 : topics.findLastIndex(heading => heading.getBoundingClientRect().top <= topOffset);
  const next = links[Math.max(0, index)];
  if (next === currentLink) return;
  currentLink?.removeAttribute('aria-current');
  currentLink = next;
  currentLink.setAttribute('aria-current', 'location');
}

function setContentsOpen(open) {
  contentsButton.setAttribute('aria-expanded', open);
  sections.toggleAttribute('data-lenis-prevent', open);
  if (!open) {
    sections.style.removeProperty('max-height');
    return;
  }
  // In landscape the banner can leave room for only one link. Reveal the list
  // below the header and let the list itself scroll if it's still too tall.
  const bottom = innerHeight - 12;
  const stickyTop = parseFloat(getComputedStyle(contents).top);
  sections.style.maxHeight = (bottom - stickyTop - contents.offsetHeight) + 'px';
  sections.scrollTop = currentLink.offsetTop - sections.clientHeight / 2;
  if (sections.getBoundingClientRect().bottom > bottom) {
    scrollToPosition(scrollY + contents.getBoundingClientRect().top - stickyTop);
  }
}

function updateLayout() {
  topOffset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 4;
  markTopic();
  if (contentsButton.getAttribute('aria-expanded') === 'true') setContentsOpen(!!contentsButton.offsetHeight);
}

contentsButton.addEventListener('click', () => {
  setContentsOpen(contentsButton.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('click', event => {
  if (!contentsButton.contains(event.target)) setContentsOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && contentsButton.getAttribute('aria-expanded') === 'true') {
    setContentsOpen(false);
    contentsButton.focus({preventScroll:true});
  }
});
contents.addEventListener('focusout', event => {
  if (event.relatedTarget && !contents.contains(event.relatedTarget)) setContentsOpen(false);
});

updateLayout();
// A direct link can land after the initial layout, as the page and fonts load.
window.addEventListener('pageshow', () => requestAnimationFrame(markTopic));
document.fonts.ready.then(markTopic);
window.addEventListener('scroll', markTopic, {passive:true});
window.addEventListener('resize', updateLayout);
startScrolling();
