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
  let timer = null;
  let touchStart = null;
  function sizeCards() {
    const gap = parseFloat(getComputedStyle(stack).gap) || 0;
    const width = stack.clientWidth;
    const available = width - gap * 2;
    const activeWidth = available * 0.52;
    const sideWidth = available * 0.24;
    const edge = (width - activeWidth) / 2;
    stack.style.paddingInline = `${edge}px`;
    cards.forEach((card, index) => {
      card.style.flexBasis = `${index === active ? activeWidth : sideWidth}px`;
    });
  }
  function show(index, scrollCard = true) {
    active = (index + slides.length) % slides.length;
    const slide = slides[active];
    title.innerHTML = `${slide.country}<span>.</span>`;
    description.textContent = slide.description;
    kicker.textContent = slide.kicker;
    subtitle.textContent = slide.subtitle;
    count.textContent = String(active + 1).padStart(2, '0');
    hero.style.setProperty('--hero-image', `url("${slide.image}")`);
    cards.forEach((card, cardIndex) => {
      const selected = cardIndex === active;
      const previous = cardIndex === (active - 1 + slides.length) % slides.length;
      const nextCard = cardIndex === (active + 1) % slides.length;
      card.classList.toggle('is-active', selected);
      card.classList.toggle('is-neighbor-left', previous);
      card.classList.toggle('is-neighbor-right', nextCard);
      card.setAttribute('aria-pressed', String(selected));
    });
    sizeCards();
    hero.querySelector('.hero-side-number').textContent = String(active + 1).padStart(2, '0');
    if (scrollCard) {
      const target = cards[active];
      if (target) {
        const left = target.offsetLeft + target.offsetWidth / 2 - stack.clientWidth / 2;
        stack.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
      }
    }
  }
  function pause() { if (timer) clearInterval(timer); timer = null; }
  function start() {
    pause();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = setInterval(() => advance(1, true), 3200);
  }
  function advance(direction, fromAuto = false) {
    show(active + direction, true);
    if (!fromAuto) { pause(); start(); }
  }
  cards.forEach((card) => card.addEventListener('click', () => {
    const index = Number(card.dataset.heroSlide);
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
  let resizeFrame = null;
  window.addEventListener('resize', () => {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      sizeCards();
      show(active, true);
    });
  });
  show(0, true);
  start();
})();
