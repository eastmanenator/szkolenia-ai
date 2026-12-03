const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const initLocalRegistration = () => {
  const { hostname, port } = window.location;
  if (!['localhost', '127.0.0.1'].includes(hostname) || port !== '4173') return;

  const frame = document.querySelector('.registration-page-frame');
  if (frame) {
    frame.src = 'http://127.0.0.1:4174/?mode=embed';
    frame.hidden = false;
    document.querySelector('.registration-page-fallback').hidden = true;
    return;
  }

  document.querySelectorAll('a[data-registration-link]').forEach(link => {
    link.href = 'formularz.html';
    link.removeAttribute('target');
  });
};

const initEmbeddedVersionRefresh = () => {
  if (window.self === window.top) return;

  const currentVersion = document.querySelector('meta[name="app-version"]')?.content;
  if (!currentVersion || currentVersion === 'development') return;

  let isChecking = false;
  const checkForNewVersion = async () => {
    if (isChecking) return;
    isChecking = true;

    try {
      const versionUrl = new URL('version.json', document.baseURI);
      versionUrl.searchParams.set('cache-bust', Date.now().toString());

      const response = await fetch(versionUrl, { cache: 'no-store' });
      if (!response.ok) return;

      const { version: deployedVersion } = await response.json();
      if (!deployedVersion || deployedVersion === currentVersion) return;

      const freshUrl = new URL(window.location.href);
      if (freshUrl.searchParams.get('site-version') === deployedVersion) return;

      freshUrl.searchParams.set('site-version', deployedVersion);
      window.location.replace(freshUrl);
    } catch {
      // Brak sieci lub chwilowo niedostępny plik wersji nie blokuje strony.
    } finally {
      isChecking = false;
    }
  };

  checkForNewVersion();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForNewVersion();
  });
};

const scheduleEditions = {
  'weekend-hybrid': {
    title: 'Hybrydowa edycja weekendowa',
    subtitle: 'sobota i niedziela · Łódź i online na żywo',
    color: '#6ebf36',
    range: '9–31 stycznia 2027',
    recruitment: '8 stycznia 2027',
    note: 'Zajęcia stacjonarne odbędą się w biurowcu Textilimpex przy ul. Traugutta 25 w Łodzi. Zajęcia online odbędą się na żywo na platformie Zoom.',
    sessions: [
      { no: 1, date: '9–10.01.2027', hours: '09:00–17:00', type: 'stacjonarnie', days: ['2027-01-09', '2027-01-10'] },
      { no: 2, date: '16–17.01.2027', hours: '09:00–17:00', type: 'online', days: ['2027-01-16', '2027-01-17'] },
      { no: 3, date: '23–24.01.2027', hours: '09:00–17:00', type: 'online', days: ['2027-01-23', '2027-01-24'] },
      { no: 4, date: '30–31.01.2027', hours: '09:00–17:00', type: 'stacjonarnie', days: ['2027-01-30', '2027-01-31'] }
    ]
  }
};

const monthNames = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'];

const setAccordionItem = (item, shouldOpen) => {
  const trigger = item.querySelector('.acc-trigger');
  const body = item.querySelector('.acc-body');
  if (!trigger || !body) return;

  trigger.setAttribute('aria-expanded', String(shouldOpen));

  if (shouldOpen) {
    item.classList.add('open');
    body.style.height = '0px';
    requestAnimationFrame(() => {
      body.style.height = `${body.scrollHeight}px`;
    });
    return;
  }

  body.style.height = `${body.scrollHeight}px`;
  requestAnimationFrame(() => {
    item.classList.remove('open');
    body.style.height = '0px';
  });
};

const initAccordion = () => {
  const accordion = document.getElementById('accordion');
  if (!accordion) return;

  accordion.querySelectorAll('.acc-item').forEach(item => {
    const body = item.querySelector('.acc-body');
    if (!body) return;

    body.style.height = item.classList.contains('open') ? 'auto' : '0px';
    body.addEventListener('transitionend', event => {
      if (event.propertyName === 'height' && item.classList.contains('open')) {
        body.style.height = 'auto';
      }
    });
  });

  accordion.addEventListener('click', event => {
    const trigger = event.target.closest('.acc-trigger');
    if (!trigger || !accordion.contains(trigger)) return;

    const item = trigger.closest('.acc-item');
    const isOpen = item.classList.contains('open');

    accordion.querySelectorAll('.acc-item.open').forEach(openItem => {
      setAccordionItem(openItem, false);
    });

    if (!isOpen) setAccordionItem(item, true);
  });
};

const eventForDay = (edition, isoDay) => {
  for (const session of edition.sessions) {
    if (session.days.includes(isoDay)) return session;
  }
  return null;
};

const renderMonth = (edition, year, monthIndex) => {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingEmpty = (firstDay.getDay() + 6) % 7;
  let days = '';

  for (let i = 0; i < leadingEmpty; i++) {
    days += '<div class="month-day muted"></div>';
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const isoDay = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const session = eventForDay(edition, isoDay);
    const event = session ? `<span class="day-event ${session.type === 'online' ? 'online' : ''}" title="Zjazd ${session.no}, ${session.type}">${day}</span>` : day;
    days += `<div class="month-day">${event}</div>`;
  }

  return `
    <div class="month-card">
      <div class="month-title">${monthNames[monthIndex]} ${year}</div>
      <div class="month-weekdays" aria-hidden="true"><span>Pn</span><span>Wt</span><span>Śr</span><span>Cz</span><span>Pt</span><span>So</span><span>Nd</span></div>
      <div class="month-days">${days}</div>
    </div>
  `;
};

const renderScheduleDialog = (dialog, edition) => {
  dialog.style.setProperty('--modal-edition', edition.color);
  dialog.querySelector('#schedule-dialog-title').textContent = edition.title;
  dialog.querySelector('#schedule-dialog-sub').textContent = edition.subtitle;
  dialog.querySelector('#schedule-dialog-range').textContent = edition.range;
  dialog.querySelector('#schedule-dialog-recruitment').textContent = edition.recruitment;
  dialog.querySelector('#schedule-dialog-note').textContent = edition.note;
  dialog.querySelector('#schedule-dialog-rows').innerHTML = edition.sessions.map(session => `
    <tr>
      <td>${session.no}</td>
      <td>${session.date}<small>${session.type}</small></td>
      <td>${session.hours}</td>
    </tr>
  `).join('');

  const monthKeys = [...new Set(edition.sessions.flatMap(session => session.days.map(day => day.slice(0, 7))))];
  dialog.querySelector('#schedule-dialog-calendar').innerHTML = monthKeys.map(key => {
    const [year, month] = key.split('-').map(Number);
    return renderMonth(edition, year, month - 1);
  }).join('');
};

const initSchedule = () => {
  const dialog = document.getElementById('schedule-dialog');
  let lastTrigger = null;

  document.querySelectorAll('[data-edition]').forEach(btn => {
    btn.addEventListener('click', () => {
      const edition = scheduleEditions[btn.dataset.edition];
      if (!edition || !dialog) return;

      lastTrigger = btn;
      renderScheduleDialog(dialog, edition);
      dialog.showModal();
    });
  });

  if (!dialog) return;

  dialog.querySelectorAll('[data-close-schedule]').forEach(btn => {
    btn.addEventListener('click', () => dialog.close());
  });

  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    dialog.close();
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    if (lastTrigger) lastTrigger.focus();
  });
};

const initCounters = () => {
  if (prefersReducedMotion) return;

  document.querySelectorAll('.hero-stat-num[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1200;
    let start;

    const tick = now => {
      if (start === undefined) start = now;
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };

    setTimeout(() => requestAnimationFrame(tick), 300);
  });
};

const initScrolling = () => {
  const root = document.documentElement;
  const nav = document.querySelector('nav');
  const progressBar = document.querySelector('.scroll-progress');
  const toTop = document.querySelector('.to-top');
  const hero = document.querySelector('.hero');
  const collage = hero?.querySelector('.hero-collage');
  const sectionSelector = '.forwhom, #co-zyskasz, #program, .pricing, .trainer-section, #informacje, #faq, #rejestracja';
  const gridSelector = '.forwhom-grid, .benefits-grid, .accordion, .pricing-cards, .trainer-wrap, ' +
    '.edition-tiles, .info-grid, .faq-list, .register-perks, .register > .container-xxl';
  const cardSelector = ':scope > :is(.fw-card, .benefit-card, .acc-item, .price-card, .trainer-photo-wrap, ' +
    '.edition-tile, .info-card, .faq-item, .register-perk, .register-box)';
  const sections = Array.from(document.querySelectorAll(sectionSelector), section => ({
    section,
    grids: Array.from(section.querySelectorAll(gridSelector), grid => ({
      grid,
      cards: Array.from(grid.querySelectorAll(cardSelector)),
    })),
  }));
  const canAnimate = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const desktop = window.matchMedia('(min-width: 961px)');

  const clamp = value => Math.min(Math.max(value, 0), 1);
  let ticking = false;

  const readMotion = vh => {
    const changes = [];
    const addProgress = (element, name, progress) => {
      const value = progress.toFixed(4);
      if (element.style.getPropertyValue(name) !== value) changes.push([element, name, value]);
    };

    if (collage && desktop.matches && hero.getBoundingClientRect().bottom >= 0) {
      const collageRect = collage.getBoundingClientRect();
      const collageCenter = collageRect.top + collageRect.height / 2;
      addProgress(collage, '--hero-k', clamp((vh * 0.5 - collageCenter) / (vh * 0.85)));
    }

    sections.forEach(({ section, grids }) => {
      const { top, bottom } = section.getBoundingClientRect();
      if (top >= vh * 1.15 || bottom <= -vh * 0.15) return;

      addProgress(section, '--section-scroll', clamp((vh * 0.9 - top) / (vh * 1.35)));
      grids.forEach(({ grid, cards }) => {
        const { top: gridTop, bottom: gridBottom, width } = grid.getBoundingClientRect();
        if (!width || gridTop >= vh * 1.15 || gridBottom <= -vh * 0.15) return;

        cards.forEach(card => {
          // Pozycja układu jest niezależna od przesunięcia animowanej karty.
          const cardTop = gridTop + card.offsetTop;
          const columnDelay = card.offsetLeft / width * 0.18;
          addProgress(card, '--card-scroll', clamp((vh * (0.97 - columnDelay) - cardTop) / (vh * 0.38)));
        });
      });
    });
    return changes;
  };

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = root.scrollHeight - vh;
    const changes = canAnimate.matches ? readMotion(vh) : [];

    // Odczyty układu kończą się przed aktualizacją stylów.
    nav?.classList.toggle('scrolled', y > 24);
    if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;
    toTop?.classList.toggle('show', y > 600);
    changes.forEach(([element, name, value]) => element.style.setProperty(name, value));
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  document.addEventListener('scroll', requestUpdate, { passive: true });
  document.querySelector('.faq-list')?.addEventListener('toggle', requestUpdate, true);
  const accordion = document.querySelector('.accordion');
  if (accordion && 'ResizeObserver' in window) {
    new ResizeObserver(requestUpdate).observe(accordion);
  }
  window.addEventListener('resize', requestUpdate);
  canAnimate.addEventListener('change', requestUpdate);
  update();

  toTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: canAnimate.matches ? 'smooth' : 'instant' });
  });
};

// Na telefonie natywna animacja kotwic oddaje sterowanie przy geście przewijania.
const initAnchorScroll = () => {
  const links = document.querySelectorAll('a[href^="#"]');
  if (!links.length) return;

  const offset = 84; // odpowiada scroll-padding-top
  const slowdown = 1.2; // 20% wolniej
  const root = document.documentElement;
  const nativeScroll = window.matchMedia('(max-width: 900px), (pointer: coarse), (prefers-reduced-motion: reduce)');
  let animationFrame = 0;
  let previousInlineScrollBehavior = '';

  const beginAnimation = () => {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    else previousInlineScrollBehavior = root.style.scrollBehavior;

    // Kolejne kroki animacji muszą być natychmiastowe. W przeciwnym razie
    // globalne scroll-behavior: smooth animuje każdy z nich ponownie.
    root.style.scrollBehavior = 'auto';
    document.body.classList.add('is-anchor-scrolling');
  };

  const endAnimation = () => {
    animationFrame = 0;
    root.style.scrollBehavior = previousInlineScrollBehavior;
    document.body.classList.remove('is-anchor-scrolling');
  };

  links.forEach(link => {
    link.addEventListener('click', event => {
      if (nativeScroll.matches) return;
      const hash = link.getAttribute('href');
      const target = hash === '#' ? document.body : document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      history.pushState(null, '', hash);
      beginAnimation();

      const destY = hash === '#'
        ? 0
        : Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);

      const startY = window.scrollY;
      const distance = destY - startY;
      if (distance === 0) {
        endAnimation();
        return;
      }

      // Bazowa długość zbliżona do natywnego płynnego scrolla, wydłużona o 20%.
      const baseDuration = Math.min(Math.max(Math.abs(distance) * 0.28, 240), 520);
      const duration = baseDuration * slowdown;
      let start;

      const tick = now => {
        if (start === undefined) start = now;
        const t = Math.min((now - start) / duration, 1);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        window.scrollTo({ top: startY + distance * eased, behavior: 'auto' });
        if (t < 1) {
          animationFrame = requestAnimationFrame(tick);
          return;
        }
        endAnimation();
      };

      animationFrame = requestAnimationFrame(tick);
    });
  });
};

const initCookieConsent = () => {
  const panel = document.getElementById('cookie-consent');
  const settings = document.querySelector('.cookie-settings');
  const consent = window.textilimpexConsent;
  if (!panel || !settings || !consent) return;

  let openedFromSettings = false;
  const setPanelOpen = (open) => {
    panel.hidden = !open;
    settings.hidden = open;
    settings.setAttribute('aria-expanded', String(open));
  };

  setPanelOpen(consent.getChoice() === null);

  settings.addEventListener('click', () => {
    openedFromSettings = true;
    setPanelOpen(true);
    panel.querySelector('h2').focus({ preventScroll: true });
  });

  panel.querySelectorAll('[data-cookie-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      consent.setChoice(button.dataset.cookieChoice);
      setPanelOpen(false);
      settings.focus({ preventScroll: true });
      openedFromSettings = false;
    });
  });

  panel.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !openedFromSettings) return;
    setPanelOpen(false);
    settings.focus({ preventScroll: true });
    openedFromSettings = false;
  });
};

initCookieConsent();
initLocalRegistration();
initAccordion();
initSchedule();
initEmbeddedVersionRefresh();
initCounters();
initScrolling();
initAnchorScroll();
