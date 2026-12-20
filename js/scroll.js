const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let lenis;
function visit(target, gap = 0) {
  // The page defines scroll padding for its sticky controls.
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  scrollToPosition(Math.max(0, target.getBoundingClientRect().top + scrollY - padding - gap));
}

function scrollToPosition(top) {
  if (lenis) lenis.scrollTo(top, {duration:1.15});
  else window.scrollTo({top, behavior: reduceMotion.matches ? 'instant' : 'smooth'});
}

function followAnchor(event) {
  const link = event.target.closest('a');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const href = link.getAttribute('href');
  if (!href?.startsWith('#')) return;
  const section = document.getElementById(href.slice(1));
  if (!section) return;
  event.preventDefault();
  if (location.hash !== href) history.pushState(null,'',href);
  // The transfer form can already be fixed directly below the header.
  if (getComputedStyle(section).position !== 'fixed') visit(section);
  if (section.id === 'transfer') {
    section.querySelector('#from-button').focus({preventScroll:true, focusVisible:event.detail === 0});
    return;
  }
  // Keep the section aligned with the header, but give its heading keyboard focus.
  const target = section.querySelector('h1,h2') || section;
  if (!target.hasAttribute('tabindex')) {
    target.setAttribute('tabindex','-1');
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once:true});
  }
  target.focus({preventScroll:true, focusVisible:event.detail === 0});
}

function advanceScroll(seconds) {
  lenis.raf(seconds * 1000);
}
function syncScrolling() {
  if (!window.Lenis) return;
  if (reduceMotion.matches) {
    window.gsap?.ticker.remove(advanceScroll);
    lenis?.destroy();
    lenis = null;
    return;
  }
  lenis = new Lenis({lerp:.098, smoothWheel:true, syncTouch:false, autoRaf:!window.gsap});
  if (window.gsap) {
    gsap.ticker.add(advanceScroll);
    gsap.ticker.lagSmoothing(0);
  }
  if (window.ScrollTrigger) lenis.on('scroll',ScrollTrigger.update);
}

// Home starts this once its animation libraries are ready. Legal pages use Lenis's own frame loop.
function startScrolling() {
  syncScrolling();
  reduceMotion.addEventListener('change', syncScrolling);
  document.addEventListener('click', followAnchor);
}
