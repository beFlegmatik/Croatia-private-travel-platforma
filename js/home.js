// The text still jumps down to the grid. The chevron opens individual trips.
function setupDayShortcuts() {
  const group = $('.travel-days');
  const toggle = group.querySelector('button');
  const menu = $('#day-shortcuts');
  menu.innerHTML = dayLinks + `<a href="${collectionHref('days')}">View all day trips</a>`;
  toggle.hidden = false;
  let timer;
  function close() {
    clearTimeout(timer);
    toggle.setAttribute('aria-expanded','false');
    menu.hidden = true;
  }
  function open() {
    clearTimeout(timer);
    const box = group.getBoundingClientRect();
    menu.hidden = false;
    const below = innerHeight - box.bottom - 10;
    const above = box.top - header.offsetHeight - 10;
    const up = below < menu.scrollHeight + 2 && above > below;
    menu.classList.toggle('above',up);
    menu.style.maxHeight = (up ? above : below) + 'px';
    const width = menu.offsetWidth;
    const left = Math.max(12,Math.min(innerWidth - width - 12,box.left + (box.width - width) / 2));
    menu.style.left = (left - box.left) + 'px';
    toggle.setAttribute('aria-expanded','true');
  }
  group.addEventListener('pointerenter',event => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(timer);
    if (menu.hidden) timer = setTimeout(open,150);
  });
  group.addEventListener('pointerleave',event => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(timer);
    if (!menu.contains(document.activeElement)) timer = setTimeout(close,160);
  });
  toggle.onclick = () => menu.hidden ? open() : close();
  group.addEventListener('keydown',event => {
    if (event.key === 'ArrowDown' && !menu.contains(event.target)) {
      event.preventDefault();
      open();
      menu.querySelector('a').focus({preventScroll:true});
    }
  });
  document.addEventListener('keydown',event => {
    if (event.key !== 'Escape' || menu.hidden) return;
    if (group.contains(document.activeElement)) toggle.focus({preventScroll:true});
    close();
  });
  group.addEventListener('focusout',event => {
    if (!group.contains(event.relatedTarget)) close();
  });
  document.addEventListener('pointerdown',event => {
    if (!group.contains(event.target)) close();
  });
  group.addEventListener('click',event => { if (event.target.closest('a')) close(); });
  window.addEventListener('resize',close);
}
setupDayShortcuts();

const journeyRows = $$('.journey-row[data-kind]');
journeyRows.forEach(row => {
  const kind = row.dataset.kind;
  row.querySelector('.view-all').href = experiencePages.find(page => page.kind === kind).href;
  const items = journeys.filter(trip => trip.kind === kind);
  const featured = kind === 'days' ? bookingConfig.homeDayTrips.map(id => items.find(trip => trip.id === id)).filter(Boolean).slice(0,6) : items;
  renderTrips(row, kind === 'transfers' ? homeTransfers() : featured);
});
initCarousel($('#journal'), 'story');
// Honour bookmarked links from the former category filter.
const experience = new URLSearchParams(location.search).get('experience');
const initialRow = journeyRows.find(row => row.dataset.kind === experience);
if (initialRow && (!location.hash || location.hash === '#journeys')) {
  location.replace('#' + initialRow.id);
}

initCarousel($('#reviews'), 'review');

$('#phone-link').href = 'tel:+' + phoneDigits;
$('#phone-link').append(contactPhone);
$('#email-link').href = 'mailto:' + contactEmail;
$('#email-link').append(contactEmail);

let storyIndex = -1;
const chapterButtons = $$('.chapters button');
const storyPhotos = $$('.story-photo');
function setStory(next) {
  if (next === storyIndex) return;
  storyIndex = next;
  chapterButtons.forEach((button,i) => button.setAttribute('aria-pressed', i === next));
  for (const column of storyPhotos) {
    Array.from(column.children).forEach((photo,i) => photo.classList.toggle('current',i === next));
  }
  $$('.story-text p').forEach((paragraph,i) => paragraph.setAttribute('aria-hidden',i !== next));
  if (window.gsap && !reduceMotion.matches) gsap.fromTo('.story-text', {opacity:.55,y:6},{opacity:1,y:0,duration:.48,overwrite:true,ease:'power2.out'});
}
setStory(0);
chapterButtons.forEach((button,i) => button.addEventListener('click', () => setStory(i)));

// The photo and title share a mask. The live form sits outside it so it can
// follow the lower edge all the way into the header without losing input.
function setupHero() {
  const hero = $('#home');
  const scene = $('.hero-scene');
  const slot = $('.transfer-slot');
  const form = $('#transfer');
  const travelLinks = $('.travel-links');
  const clamp = value => Math.max(0,Math.min(1,value));
  const ease = t => t * t * (3 - 2 * t);
  let height, distance, photoEnd, center, chatAt, last;

  // Ease the mask in either direction without delaying the search bar's docking.
  const mask = {close:0};
  const follow = window.gsap?.quickTo(mask, 'close', {duration:.24, ease:'power2.out', onUpdate:paintScene});
  function paintScene() {
    const {close} = mask;
    const side = ease(close) * (compactTravel.matches ? 30 : 33);
    const top = close * photoEnd + ease(clamp(close * 5)) * (2 * center + 9);
    const bottom = (height - photoEnd - center) * ease(clamp(close * 2.5));
    scene.style.clipPath = close ? `inset(${top}px ${side}% ${bottom}px round ${Math.min(24,close*145)}px)` : '';
    scene.style.setProperty('--drift',close * photoEnd * .84 + 'px');
    scene.style.setProperty('--aim',ease(clamp(close * 1.65)));
    scene.style.setProperty('--close',close);
  }
  function draw() {
    const scroll = Math.max(0,window.scrollY);
    const mobile = compactTravel.matches;
    const progress = clamp(scroll / distance);
    if (progress === last) return;
    if (scroll) document.body.classList.add('hero-visited');
    const close = reduceMotion.matches ? 0 : clamp(scroll / photoEnd);
    if (last == null || !follow || reduceMotion.matches) {
      follow?.tween.pause();
      mask.close = close;
      paintScene();
    } else {
      follow(close, mask.close);
    }
    last = progress;
    const fold = reduceMotion.matches ? Number(progress === 1) : ease(clamp((progress - .37) / .54));
    form.style.setProperty('--fold',mobile ? 0 : fold);
    form.classList.toggle('mini',!mobile && fold > .21);
    document.body.classList.toggle('search-arriving',!mobile && progress > .62);
    document.body.classList.toggle('search-pinned',progress === 1);
    document.body.classList.toggle('search-near-bottom',scroll < chatAt);
  }
  function measure() {
    // Measure the reserved space, never the shrinking search itself.
    height = hero.offsetHeight;
    // Keep the search and the wrapped travel links clear of both floating buttons.
    const lastControl = compactTravel.matches ? travelLinks : slot;
    chatAt = lastControl.offsetTop + lastControl.offsetHeight + 150 - window.innerHeight;
    center = parseFloat(getComputedStyle(hero).getPropertyValue('--bar-h')) / 2;
    distance = Math.max(1,compactTravel.matches ? slot.offsetTop + slot.offsetHeight - center : slot.offsetTop - (center - 26));
    photoEnd = compactTravel.matches ? Math.max(1,slot.offsetTop - center) : distance;
    last = null;
    draw();
  }
  const observer = new ResizeObserver(measure);
  observer.observe(hero);
  observer.observe(slot);
  observer.observe(travelLinks);
  compactTravel.addEventListener('change',measure);
  reduceMotion.addEventListener('change',measure);
  window.addEventListener('pageshow',measure);
  window.addEventListener('scroll',draw,{passive:true});
  document.addEventListener('focusin',() => document.body.classList.add('hero-visited'),{once:true});
  for (const button of form.querySelectorAll('.field,.find')) {
    button.addEventListener('pointerenter',() => {
      button.title = form.classList.contains('mini') ? button.textContent.trim().replace(/\s+/g,' ') : '';
    });
  }
  measure();
}

// Only animate newly arriving photographs. Keep prices and links in place,
// including when the browser restores a scroll position or follows a bookmark.
function setupReveals() {
  if (!window.IntersectionObserver) return;
  // Leave the right-hand cards unobstructed on smaller screens.
  const grid = $('.benefit-grid');
  if (grid) {
    new IntersectionObserver(([entry]) => {
      document.body.classList.toggle('reading-benefits',entry.isIntersecting);
    }).observe(grid);
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting,boundingClientRect:box} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reduceMotion.matches || box.top < window.innerHeight * .35) continue;
      if (target.matches('.trip-image, .benefit-photo')) {
        // Stagger by the actual column, including after a change of orientation.
        target.style.setProperty('--arrival',Math.round(230 * box.left / window.innerWidth) + 'ms');
      }
      target.classList.add('in-view');
    }
  });
  $$('.featured-grid .trip-image, .benefit-photo, .planning-photo, .steps, .contact-photo').forEach(el => observer.observe(el));
}

function startMotion() {
  setupHero();
  setupReveals();
  startScrolling();
  if (!window.gsap) return;
  const media = gsap.matchMedia();
  const motion = '(prefers-reduced-motion: no-preference)';
  if (!window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  media.add(motion + ' and (max-width: 767px)', () => {
    const titles = $$('.story-reading h3');
    function highlight(index) {
      titles.forEach((title,i) => title.classList.toggle('current', i === index));
    }
    highlight(0);
    titles.slice(1).forEach((title,i) => {
      ScrollTrigger.create({
        trigger:title, start:'center 56%',
        onEnter:() => highlight(i+1),
        onLeaveBack:() => highlight(i)
      });
    });
    $$('.story-reading img').forEach(img => {
      gsap.fromTo(img, {y:12}, {
        y:-12, ease:'none',
        scrollTrigger:{trigger:img.parentElement, start:'top bottom', end:'bottom top', scrub:.35}
      });
    });
    return () => titles.forEach(title => title.classList.remove('current'));
  });
  media.add(motion + ' and (min-width: 768px)', () => {
    const drift = [16, 29, 21, 25, 14, 30];
    gsap.fromTo('.story-photo img', {yPercent:i => drift[i]}, {
      yPercent:i => -drift[i], ease:'none',
      scrollTrigger:{trigger:'.story-inner', start:'top bottom', end:'bottom top', scrub:.5}
    });
    ['center 65%', 'center 45%'].forEach((start,i) => {
      ScrollTrigger.create({
        trigger:'.story-copy', start,
        onEnter:() => setStory(i+1),
        onLeaveBack:() => setStory(i)
      });
    });
  });
  media.add(motion + ' and (min-width: 768px) and (min-height: 610px)', () => {
    gsap.fromTo('.planning-photo img',{yPercent:-3},{yPercent:3,ease:'none',
      scrollTrigger:{trigger:'.planning',start:'top bottom',end:'bottom top',scrub:.6}});
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  document.querySelectorAll('.answers details').forEach(item => item.addEventListener('toggle', () => {
    const resize = item.getAnimations({subtree:true}).find(animation => animation.transitionProperty === 'grid-template-rows');
    if (resize) resize.addEventListener('finish', () => ScrollTrigger.refresh(), {once:true});
    else ScrollTrigger.refresh();
  }));
  window.addEventListener('pageshow', () => ScrollTrigger.refresh());
}
startMotion();
