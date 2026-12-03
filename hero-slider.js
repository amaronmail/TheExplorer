(() => {
  const hero = document.querySelector('.foxico-hero');
  if (!hero) return;
  const slides = [
    { country:'VIETNAM', description:'Start in the electric energy of Saigon, then follow the road to Vietnam’s coast and beyond.', image:'images/cities/ho-chi-minh-city.jpg', kicker:'STOP 01 / 10', subtitle:'SAIGON · VIETNAM' },
    { country:'THAILAND', description:'Golden temples, buzzing streets and the thrill of discovering a new city.', image:'images/cities/bangkok.jpg', kicker:'STOP 02 / 10', subtitle:'BANGKOK · THAILAND' },
    { country:'MALAYSIA', description:'A new rhythm between bold city skylines, border towns and the open road.', image:'images/cities/kuala-lumpur.jpg', kicker:'STOP 03 / 10', subtitle:'KUALA LUMPUR · MALAYSIA' },
    { country:'INDONESIA', description:'Trade the city rush for island horizons and open water.', image:'images/cities/batam.jpg', kicker:'STOP 04 / 10', subtitle:'BATAM · INDONESIA' },
    { country:'VIETNAM', description:'Take a coastal pause in Vung Tau, where the city gives way to sea views.', image:'images/cities/vung-tau.jpg', kicker:'STOP 05 / 10', subtitle:'VUNG TAU · VIETNAM' },
    { country:'THAILAND', description:'Discover the southern gateway of Thailand and its lively street scenes.', image:'images/cities/hat-yai.jpg', kicker:'STOP 06 / 10', subtitle:'HAT YAI · THAILAND' },
    { country:'MALAYSIA', description:'Follow the cross-border route to Padang Besar and see where journeys meet.', image:'images/cities/padang-besar.jpg', kicker:'STOP 07 / 10', subtitle:'PADANG BESAR · MALAYSIA' },
    { country:'MALAYSIA', description:'Explore Johor Bahru, a lively southern city on the Malaysian route.', image:'images/cities/johor-bahru.jpg', kicker:'STOP 08 / 10', subtitle:'JOHOR BAHRU · MALAYSIA' },
    { country:'INDIA', description:'Every great overland adventure has a starting point. This one begins in India.', image:'images/cities/new-delhi.jpg', kicker:'STOP 09 / 10', subtitle:'NEW DELHI · INDIA' },
    { country:'VIETNAM', description:'Take in Vung Tau’s sweeping shoreline, turquoise water and golden-hour city views.', image:'https://images.pexels.com/photos/18738830/pexels-photo-18738830.jpeg?cs=srgb&dl=pexels-makeyourday-18738830.jpg&fm=jpg', kicker:'STOP 10 / 10', subtitle:'VUNG TAU COASTLINE · VIETNAM' }
  ];
  const title = hero.querySelector('#hero-country-title');
  const description = hero.querySelector('#hero-country-description');
  const kicker = hero.querySelector('#hero-country-kicker');
  const subtitle = hero.querySelector('#hero-country-subtitle');
  const count = hero.querySelector('#hero-active-count');
  const stack = hero.querySelector('.hero-card-stack');
  const cards = [...stack.querySelectorAll('[data-hero-slide]')];
  const prev = hero.querySelector('[data-hero-prev]');
  const next = hero.querySelector('[data-hero-next]');
  let active = 0;
  let carouselPosition = 0;
  let timer = null;
  let resetTimer = null;
  let touchStart = null;
  const originals = cards.length;
  const step = () => {
    const card = stack.querySelector('[data-hero-slide]');
    if (!card) return 0;
    const style = getComputedStyle(stack);
    return card.getBoundingClientRect().width + (parseFloat(style.columnGap || style.gap) || 0);
  };
  // Clone the first three cards so the continuous loop never shows an empty gap.
  cards.slice(0, 3).forEach((card) => {
    const clone = card.cloneNode(true);
    clone.removeAttribute('data-clone');
    clone.dataset.clone = 'true';
    clone.setAttribute('aria-hidden', 'true');
    clone.tabIndex = -1;
    stack.appendChild(clone);
  });
  function show(index, scrollCard = true) {
    active = (index + slides.length) % slides.length;
    const slide = slides[active];
    title.innerHTML = `${slide.country}<span>.</span>`;
    description.textContent = slide.description;
    kicker.textContent = slide.kicker;
    subtitle.textContent = slide.subtitle;
    count.textContent = String(active + 1).padStart(2, '0');
    hero.style.setProperty('--hero-image', `url("${slide.image}")`);
    stack.querySelectorAll('[data-hero-slide]').forEach((card) => {
      const selected = Number(card.dataset.heroSlide) === active;
      card.classList.toggle('is-active', selected && !card.dataset.clone);
      if (!card.dataset.clone) card.setAttribute('aria-pressed', String(selected));
    });
    hero.querySelector('.hero-side-number').textContent = String(active + 1).padStart(2, '0');
    if (scrollCard) {
      const target = stack.querySelector(`[data-hero-slide="${active}"]:not([data-clone])`);
      if (target) stack.scrollTo({ left: active * step(), behavior: 'smooth' });
    }
  }
  function pause() { if (timer) clearInterval(timer); timer = null; }
  function start() {
    pause();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = setInterval(() => advance(1, true), 3200);
  }
  function advance(direction, fromAuto = false) {
    if (resetTimer) clearTimeout(resetTimer);
    if (direction < 0 && carouselPosition === 0) {
      carouselPosition = originals;
      stack.scrollTo({ left: originals * step(), behavior: 'instant' });
    }
    carouselPosition += direction;
    stack.scrollTo({ left: carouselPosition * step(), behavior: 'smooth' });
    if (carouselPosition >= originals) {
      resetTimer = setTimeout(() => {
        carouselPosition = 0;
        stack.scrollTo({ left: 0, behavior: 'instant' });
      }, 650);
    }
    const logical = ((carouselPosition % originals) + originals) % originals;
    show(logical, false);
    if (!fromAuto) { pause(); start(); }
  }
  cards.forEach((card) => card.addEventListener('click', () => {
    const index = Number(card.dataset.heroSlide);
    carouselPosition = index;
    show(index, true);
    pause(); start();
  }));
  prev?.addEventListener('click', () => advance(-1));
  next?.addEventListener('click', () => advance(1));
  stack.addEventListener('touchstart', (event) => { touchStart = event.changedTouches[0].clientX; pause(); }, { passive:true });
  stack.addEventListener('touchend', (event) => {
    if (touchStart === null) return;
    const delta = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(delta) > 45) advance(delta < 0 ? 1 : -1);
    touchStart = null; start();
  }, { passive:true });
  show(0, false);
  start();
})();
