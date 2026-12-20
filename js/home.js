const journeyRows = $$('.journey-row[data-kind]');
journeyRows.forEach(row => {
  const kind = row.dataset.kind;
  row.querySelector('.view-all').href = experiencePages.find(page => page.kind === kind).href;
  renderTrips(row, journeys.filter(trip => trip.kind === kind));
});
initCarousel($('#journal'), 'story');
// Honour bookmarked links from the former category filter.
const experience = new URLSearchParams(location.search).get('experience');
const initialRow = journeyRows.find(row => row.dataset.kind === experience);
if (initialRow && (!location.hash || location.hash === '#journeys')) {
  location.replace('#' + initialRow.id);
}

const guests = $$('[data-guest]');
const reviews = $$('.guest-stories article');
let review = 0;
function selectReview(next) {
  review = wrapIndex(next,guests.length);
  guests.forEach((g,i) => g.setAttribute('aria-pressed',i===review));
  reviews.forEach((a,i) => a.setAttribute('aria-hidden',i!==review));
}
guests.forEach((el,i) => el.addEventListener('click', () => selectReview(i)));
$$('[data-review]').forEach(el => el.addEventListener('click', () => selectReview(review + Number(el.dataset.review))));

$('#phone-link').href = 'tel:+' + phoneDigits;
$('#phone-link').append(contactPhone);
$('#email-link').href = 'mailto:' + contactEmail;
$('#email-link').append(contactEmail);

let storyIndex = -1;
const chapterButtons = $$('.chapters button');
function setStory(next) {
  if (next === storyIndex) return;
  storyIndex = next;
  chapterButtons.forEach((button,i) => button.setAttribute('aria-pressed', i === next));
  $$('.story-text p').forEach((paragraph,i) => paragraph.setAttribute('aria-hidden',i !== next));
  if (window.gsap && !reduceMotion.matches) gsap.fromTo('.story-text', {opacity:.55,y:6},{opacity:1,y:0,duration:.48,overwrite:true,ease:'power2.out'});
}
setStory(0);
chapterButtons.forEach((button,i) => button.addEventListener('click', () => setStory(i)));

function startMotion() {
  startScrolling();
  if (!window.gsap) return;
  const media = gsap.matchMedia();
  const motion = '(prefers-reduced-motion: no-preference)';
  const track = $('.ribbon-track');
  const group = $('.ribbon-items');
  let ribbon;
  track.addEventListener('pointerenter', () => ribbon?.pause());
  track.addEventListener('pointerleave', () => ribbon?.resume());
  track.addEventListener('focusin', () => ribbon?.pause(0));
  track.addEventListener('focusout', () => ribbon?.resume());
  media.add(motion, () => {
    const copies = Math.max(2, Math.ceil(screen.width / group.offsetWidth));
    for (let i=0;i<copies;i++) {
      const copy = group.cloneNode(true);
      copy.setAttribute('aria-hidden','true');
      copy.querySelectorAll('a').forEach(a => a.tabIndex = -1);
      track.append(copy);
    }
    ribbon = gsap.fromTo(track,{xPercent:0},{xPercent:-100/(copies+1),ease:'none',duration:68,repeat:-1});
    // Keep the entire search usable, including during the entrance.
    gsap.from('.hero-content h1, .hero-content > p',{y:15,opacity:.7,duration:1.05,stagger:.07,ease:'expo.out',clearProps:'transform,opacity'});
    return () => {
      ribbon = null;
      track.querySelectorAll('[aria-hidden="true"].ribbon-items').forEach(copy => copy.remove());
    };
  });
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
    gsap.to('.hero-photo', {yPercent:12, ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
    gsap.fromTo('.planning-bg img',{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:'.planning',start:'top bottom',end:'bottom top',scrub:true}});
    gsap.from('.steps li i',{y:18,stagger:.1,duration:.85,ease:'power3.out',scrollTrigger:{trigger:'.steps',start:'top 88%',once:true}});
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  document.querySelectorAll('.answers details').forEach(item => item.addEventListener('toggle', () => {
    const resize = item.getAnimations({subtree:true}).find(animation => animation.transitionProperty === 'grid-template-rows');
    if (resize) resize.addEventListener('finish', () => ScrollTrigger.refresh(), {once:true});
    else ScrollTrigger.refresh();
  }));
  window.addEventListener('pageshow', () => ScrollTrigger.refresh());
}

// If a CDN is unavailable, the fixed local copies provide the same behaviour offline.
async function useFallbacks() {
  const sources = [['gsap','gsap.min.js'],['ScrollTrigger','ScrollTrigger.min.js'],['Lenis','lenis.min.js']];
  for (const [name,file] of sources) {
    if (window[name]) continue;
    await new Promise(resolve => {
      const local = document.createElement('script');
      local.src = 'vendor/' + file;
      local.onload = local.onerror = resolve;
      document.head.append(local);
    });
  }
}
useFallbacks().then(startMotion);
