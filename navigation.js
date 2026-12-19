(() => {
  const nav = document.getElementById('navigation');
  if (!nav) return;

  // Without JavaScript the links stay visible at every width.
  const menu = document.createElement('button');
  menu.type = 'button';
  menu.className = 'menu-toggle';
  menu.setAttribute('aria-label', 'Menu');
  menu.setAttribute('aria-controls', nav.id);
  menu.setAttribute('aria-expanded', 'false');
  menu.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18"/></svg>';
  nav.before(menu);

  const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) closeMenu();
  });
  document.addEventListener('focusin', event => {
    if (event.target !== menu && !nav.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });

  // Experience shares Home's URL. Highlight the section while the reader is there.
  const timeline = document.getElementById('experience');
  const experienceLink = nav.querySelector('[href="#experience"]');
  if (timeline && experienceLink && 'IntersectionObserver' in window) {
    const homeLink = nav.querySelector('[aria-current="page"]');
    const observer = new IntersectionObserver(([entry]) => {
      const onTimeline = entry.intersectionRatio >= 0.12;
      const current = onTimeline ? experienceLink : homeLink;
      const other = onTimeline ? homeLink : experienceLink;
      other.classList.remove('active');
      other.removeAttribute('aria-current');
      current.classList.add('active');
      current.setAttribute('aria-current', onTimeline ? 'location' : 'page');
    }, { threshold: 0.12 });
    observer.observe(timeline);
  }
})();
