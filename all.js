// Shared site chrome: keep navigation and footer markup consistent on every page.
const sharedHeader = `
  <header class="site-header">
    <div class="sponsor-bar" id="sponsor-bar" hidden>
  <div class="wrap sponsor-inner">
    <span class="sponsor-label">Our sponsors</span>
    <div class="sponsor-window"><div class="sponsor-track" id="sponsor-track"></div></div>
  </div>
  </div>
    <div class="wrap header-main">
      <a class="brand" href="index.html#home" aria-label="Thunder Ridge Football home">
        <img class="brand-mark" data-theme-logo src="favicon.svg" alt="" aria-hidden="true">
        <span><strong>THUNDER RIDGE</strong><small>FOOTBALL · TITANS</small></span>
      </a>
      <nav id="main-nav" class="main-nav" aria-label="Main navigation">
        <a href="index.html#home" data-page="home">Home</a>
        <a href="storefront.html" data-page="storefront">Storefront</a>
        <a href="gallary.html" data-page="gallery">Gallery</a>
        <a href="sponsors.html" data-page="sponsors">Sponsors</a>
        <a href="https://teamsideline.com/sites/thunderridgegridkids" data-page="gridkids" target="_blank" rel="noopener noreferrer" aria-label="Grid Kids (opens in a new tab)">Grid Kids <span aria-hidden="true">↗</span></a>
      </nav>
      <div class="header-controls">
        <button class="theme-toggle" type="button" role="switch" aria-checked="false" aria-label="Dark mode" title="Switch to dark mode">
          <svg class="theme-icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.7 13A8.7 8.7 0 0 1 11 3.3 8.8 8.8 0 1 0 20.7 13Z"/></svg>
          <svg class="theme-icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></svg>
        </button>
        <button class="menu-toggle" type="button" aria-label="Open site menu" aria-expanded="false" aria-controls="mobile-drawer">
          <span class="menu-icon" aria-hidden="true"><span></span><span></span><span></span></span>
        </button>
      </div>
    </div>
  </header>
`;

const sharedFooter = `
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <a class="brand brand-footer" href="index.html#home" aria-label="Thunder Ridge Football home">
        <img class="brand-mark" data-theme-logo="favicon_black.svg" src="favicon_black.svg" alt="" aria-hidden="true">
        <span><strong>THUNDER RIDGE FOOTBALL</strong><small>BOOSTER CLUB</small></span>
      </a>
      <nav class="footer-links" aria-label="External school links">
        <a href="https://www.thunderridgetitans.com/" target="_blank" rel="noreferrer" data-href="footer_link_1_url" data-content="footer_link_1_label">Thunder Ridge High School</a>
        <a href="https://ps.d93.k12.id.us/" target="_blank" rel="noreferrer" data-href="footer_link_2_url" data-content="footer_link_2_label">PowerSchool - Bonneville Joint School District 93</a>
      </nav>
    </div>
  </footer>
`;

// Add page-specific section links here. Each entry appears in a desktop
// dropdown and beneath its site link in every mobile drawer.
const PAGE_NAVIGATION = {
  home: [
    { id: 'updates', label: 'Latest Update' },
    { id: 'schedule', label: 'Calendars' },
    { id: 'registration', label: 'Registration' },
    { id: 'about', label: 'About' }
  ]
};
const PAGE_PATHS = {
  home: 'index.html',
  storefront: 'storefront.html',
  gallery: 'gallary.html',
  sponsors: 'sponsors.html'
};

// Add shared elements before page-specific scripts initialize.
document.body.insertAdjacentHTML('afterbegin', sharedHeader);
document.body.insertAdjacentHTML('beforeend', sharedFooter);

// Shared mobile shortcut; keep it clear of the storefront reservation bar.
document.body.insertAdjacentHTML('beforeend', `
  <button class="back-to-top" type="button" aria-label="Back to top" title="Back to top" hidden>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>
  </button>
`);
const backToTop = document.querySelector('.back-to-top');
const reservationBar = document.querySelector('#cart-bar');
let backToTopFrame = 0;

function updateBackToTop() {
  backToTop.hidden = !window.matchMedia('(max-width: 800px)').matches || window.scrollY < 300;
  let lift = 0;
  if (!backToTop.hidden && reservationBar && !reservationBar.hidden) {
    const rect = reservationBar.getBoundingClientRect();
    const previousLift = parseFloat(backToTop.style.getPropertyValue('--back-to-top-lift')) || 0;
    const baseBottom = parseFloat(getComputedStyle(backToTop).bottom) - previousLift;
    const buttonTop = window.innerHeight - baseBottom - backToTop.offsetHeight;
    if (rect.bottom > buttonTop && rect.top < window.innerHeight - baseBottom) {
      lift = Math.max(0, window.innerHeight - rect.top);
    }
  }
  backToTop.style.setProperty('--back-to-top-lift', lift + 'px');
}

function scheduleBackToTop() {
  if (backToTopFrame) return;
  backToTopFrame = requestAnimationFrame(() => {
    backToTopFrame = 0;
    updateBackToTop();
  });
}

window.addEventListener('scroll', scheduleBackToTop, { passive: true });
window.addEventListener('resize', scheduleBackToTop);
if (reservationBar) new ResizeObserver(scheduleBackToTop).observe(reservationBar);
backToTop.addEventListener('click', () => {
  document.querySelector('.site-header .brand').focus({ preventScroll: true });
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
});
updateBackToTop();

// Follow the browser preference until the visitor chooses a mode.
const themeStorageKey = 'tr-color-mode';
const browserTheme = window.matchMedia('(prefers-color-scheme: dark)');
const themeToggle = document.querySelector('.theme-toggle');
let chosenTheme = null;
try {
  const savedTheme = localStorage.getItem(themeStorageKey);
  if (savedTheme === 'light' || savedTheme === 'dark') chosenTheme = savedTheme;
} catch (error) { /* Continue when browser storage is unavailable. */ }

function applyTheme() {
  const theme = chosenTheme || (browserTheme.matches ? 'dark' : 'light');
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute('aria-checked', String(isDark));
  themeToggle.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  document.querySelectorAll('[data-theme-logo]').forEach((logo) => {
    logo.src = isDark ? 'favicon_white.svg' : (logo.dataset.themeLogo || 'favicon.svg');
  });
  updateHeaderAppearance();
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    const palette = getComputedStyle(document.documentElement);
    themeMeta.content = palette.getPropertyValue(isDark ? '--surface' : '--royal-blue').trim();
  }
}

applyTheme();
themeToggle.addEventListener('click', () => {
  chosenTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(themeStorageKey, chosenTheme); } catch (error) { /* Keep the current choice for this page. */ }
  applyTheme();
});
browserTheme.addEventListener('change', () => {
  if (!chosenTheme) applyTheme();
});
window.addEventListener('storage', (event) => {
  if (event.key !== themeStorageKey && event.key !== null) return;
  chosenTheme = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
  applyTheme();
});

// Keep keyboard shortcuts first in the tab order on every page.
const mainContent = document.querySelector('main');
if (!mainContent.id) mainContent.id = 'main-content';
if (!mainContent.hasAttribute('tabindex')) mainContent.tabIndex = -1;
document.body.insertAdjacentHTML('afterbegin', `
  <nav class="skip-links" aria-label="Page shortcuts">
    <a href="#main-nav" data-skip="navigation">Skip to navigation</a>
    <a href="#${mainContent.id}" data-skip="content">Skip to main content</a>
  </nav>
`);

// The mobile drawer combines shared site links with any page-specific links.
const siteHeader = document.querySelector('.site-header');
const mainNav = document.querySelector('#main-nav');
mainNav.tabIndex = -1;
const menuButton = document.querySelector('.menu-toggle');
const navHome = document.createComment('main navigation placement');
const mobileDrawer = document.createElement('aside');
mobileDrawer.id = 'mobile-drawer';
mobileDrawer.className = 'mobile-drawer';
mobileDrawer.setAttribute('aria-label', 'Site menu');
const drawerNav = document.createElement('div');
drawerNav.className = 'drawer-navigation';
mobileDrawer.appendChild(drawerNav);
const drawerBackdrop = document.createElement('button');
drawerBackdrop.className = 'drawer-backdrop';
drawerBackdrop.type = 'button';
drawerBackdrop.setAttribute('aria-label', 'Close site menu');
drawerBackdrop.setAttribute('tabindex', '-1');
siteHeader.after(drawerBackdrop, mobileDrawer);
mainNav.before(navHome);

const currentPage = location.pathname.endsWith('/storefront.html')
  ? 'storefront'
  : location.pathname.endsWith('/gallary.html')
    ? 'gallery'
    : location.pathname.endsWith('/sponsors.html')
      ? 'sponsors'
      : 'home';
const currentLink = mainNav.querySelector(`[data-page="${currentPage}"]`);
if (currentLink) currentLink.setAttribute('aria-current', 'page');

const siteNavItems = new Map();
mainNav.querySelectorAll('a[data-page]').forEach((siteLink) => {
  const pageKey = siteLink.dataset.page;
  const item = document.createElement('div');
  item.className = 'site-nav-item';
  siteLink.before(item);
  item.append(siteLink);
  siteNavItems.set(pageKey, item);
});

function createPageLinks(pageKey, items, id = '') {
  const links = document.createElement('nav');
  if (id) links.id = id;
  links.className = 'quick-links';
  links.setAttribute('aria-label', 'Page navigation');

  items.forEach(({ id: sectionId, label }, index) => {
    const link = document.createElement('a');
    link.href = `${PAGE_PATHS[pageKey] || `${pageKey}.html`}#${sectionId}`;
    const number = document.createElement('span');
    number.textContent = String(index + 1);
    link.append(number, document.createTextNode(label));
    links.appendChild(link);
  });
  return links;
}

Object.entries(PAGE_NAVIGATION).forEach(([pageKey, items]) => {
  const siteNavItem = siteNavItems.get(pageKey);
  if (!siteNavItem || !items.length) return;

  const group = document.createElement('div');
  group.className = 'page-nav-group';
  group.append(createPageLinks(pageKey, items));
  siteNavItem.append(group);
});

function placeNavigation() {
  const isMobile = window.matchMedia('(max-width: 800px)').matches;
  if (isMobile) {
    drawerNav.append(mainNav);
  } else {
    navHome.after(mainNav);
  }
}
placeNavigation();

// Match overscroll areas to the shared sponsor bar above and footer below.
function updateEdgeBackground() {
  const root = document.documentElement;
  const atBottom = root.scrollHeight > window.innerHeight &&
    window.scrollY >= root.scrollHeight - window.innerHeight - 1;
  const color = atBottom ? 'var(--surface)' : 'var(--sponsor-bg)';

  root.style.background = color;
  document.body.style.background = color;
}

window.addEventListener('scroll', updateEdgeBackground, { passive: true });
window.addEventListener('resize', updateEdgeBackground);
new ResizeObserver(updateEdgeBackground).observe(document.body);
updateEdgeBackground();

// Pages marked data-no-sponsor-bar (the sponsors page) don't show the scrolling bar
if (document.body.hasAttribute('data-no-sponsor-bar')) {
  document.querySelector('#sponsor-bar')?.remove();
}

// Keep sticky elements below the header, whatever its height (sponsor bar included)
let lastHeaderHeight = 0;

function syncHeaderHeight() {
  const h = siteHeader.offsetHeight;
  if (h === lastHeaderHeight) return;
  lastHeaderHeight = h;
  document.documentElement.style.setProperty('--header-h', h + 'px');
  window.dispatchEvent(new Event('resize')); // lets the page menu recalculate its position
}

new ResizeObserver(syncHeaderHeight).observe(siteHeader);
syncHeaderHeight();

// On light desktop pages, change the sticky header once it covers the hero's end.
function updateHeaderAppearance() {
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('main > .hero, main > .page-hero');
  const isDark = document.documentElement.dataset.theme === 'dark';
  const pastHero = !!hero && !isDark && window.matchMedia('(min-width: 801px)').matches &&
    hero.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom;
  header.classList.toggle('is-past-hero', pastHero);

  const logo = header.querySelector('[data-theme-logo]');
  const source = isDark || pastHero ? 'favicon_white.svg' : (logo.dataset.themeLogo || 'favicon.svg');
  if (logo.getAttribute('src') !== source) logo.src = source;
}

let headerAppearanceFrame = 0;
function scheduleHeaderAppearance() {
  if (headerAppearanceFrame) return;
  headerAppearanceFrame = requestAnimationFrame(() => {
    headerAppearanceFrame = 0;
    updateHeaderAppearance();
  });
}

window.addEventListener('scroll', scheduleHeaderAppearance, { passive: true });
window.addEventListener('resize', scheduleHeaderAppearance);
const pageHero = document.querySelector('main > .hero, main > .page-hero');
if (pageHero) new ResizeObserver(scheduleHeaderAppearance).observe(pageHero);
updateHeaderAppearance();

function closeMobileMenu() {
  mobileDrawer.classList.remove('is-open');
  drawerBackdrop.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open site menu');
}

document.querySelector('.skip-links').addEventListener('click', (event) => {
  const link = event.target.closest('a[data-skip]');
  if (!link) return;
  event.preventDefault();

  if (link.dataset.skip === 'navigation') {
    // The navigation lives in a hidden drawer on small screens.
    if (drawerNav.contains(mainNav)) {
      mobileDrawer.classList.add('is-open');
      drawerBackdrop.classList.add('is-open');
      menuButton.setAttribute('aria-expanded', 'true');
      menuButton.setAttribute('aria-label', 'Close site menu');
    }
    mainNav.focus({ preventScroll: true });
    mainNav.scrollIntoView({ behavior: 'instant', block: 'nearest' });
  } else {
    closeMobileMenu();
    mainContent.focus({ preventScroll: true });
    mainContent.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
});

menuButton.addEventListener('click', () => {
  const isOpen = mobileDrawer.classList.toggle('is-open');
  drawerBackdrop.classList.toggle('is-open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close site menu' : 'Open site menu');
});

drawerBackdrop.addEventListener('click', closeMobileMenu);
drawerNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMobileMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    const focusInDrawer = mobileDrawer.contains(document.activeElement);
    closeMobileMenu();
    if (focusInDrawer) menuButton.focus();
  }
});
window.addEventListener('resize', () => {
  const wasMobile = drawerNav.contains(mainNav);
  placeNavigation();
  if (wasMobile !== drawerNav.contains(mainNav)) closeMobileMenu();
});


// ADD SPONSOR CAROUSEL TO EACH PAGE HERE, EXCEPT FOR SPONSOR PAGE.
// Sponsor strip: reads the "sponsors" tab of the Google Sheet.
// Wrapped in a function so it can't clash with other scripts on the page.
(() => {
  // Published CSV link of the "sponsors" tab (File → Share → Publish to web → pick the tab → CSV)
  const SPONSORS_SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTbuSz2W3-9TrBprkb3iMMsOYp5wBmMDHrBJVXlA_JiE3yUgmEyAVZjR0CTnjHuxtz7Tbhdp8PzNKjC/pub?gid=435942087&single=true&output=csv';

  const bar = document.querySelector('#sponsor-bar');
  const track = document.querySelector('#sponsor-track');
  if (!bar || !track) return;


  // On mobile, tapping anywhere on the bar opens the Sponsors page
  bar.addEventListener('click', (e) => {
    if (!window.matchMedia('(max-width: 800px)').matches) return;
    e.preventDefault(); // stops the tap from opening a sponsor's own website
    window.location.href = 'sponsors.html';
  });

  const SPEED = 40;            // pixels per second; lower = slower

  function parseCSV(text) {
    const rows = []; let row = [], cell = '', inQ = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i], n = text[i + 1];
      if (inQ) {
        if (c === '"' && n === '"') { cell += '"'; i++; }
        else if (c === '"') inQ = false;
        else cell += c;
      } else if (c === '"') inQ = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && n === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  async function loadSheet(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Sheet request failed: ' + res.status);
    const [head, ...body] = parseCSV(await res.text());
    const keys = head.map((h) => h.trim().toLowerCase());
    return body
      .filter((r) => r.some((c) => c.trim()))
      .map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] || '').trim()])));
  }

  function imageUrl(link) {
    if (!link) return '';
    const m = link.match(/drive\.google\.com\/file\/d\/([\w-]+)/) ||
              link.match(/drive\.google\.com\/(?:open|uc)\?(?:.*&)?id=([\w-]+)/);
    return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w400` : link;
  }

  let sponsors = [];

  function buildItem(s, hidden) {
      const safeLink = /^https?:\/\//i.test(s.link) ? s.link : '';
      const node = document.createElement(safeLink ? 'a' : 'span');
      node.className = 'sponsor-item';
      if (safeLink) {
        node.href = safeLink;
        node.target = '_blank';
        node.rel = 'noopener noreferrer';
        node.setAttribute('aria-label', s.name + ' (opens in a new tab)');
      }
      if (hidden) {
        node.setAttribute('aria-hidden', 'true');
        if (safeLink) node.tabIndex = -1;
      }

      const src = imageUrl(s.logo);
      if (src) {
        const img = document.createElement('img');
        img.src = src;
        img.alt = hidden ? '' : s.name;
        img.onload = scheduleSpeed;
        img.onerror = () => { img.remove(); node.textContent = s.name; scheduleSpeed(); };
        node.appendChild(img);
      } else {
        node.textContent = s.name;
      }
      return node;
    }

// Sets the scroll duration from the track's real width
  function updateSpeed() {
    track.style.setProperty('--dur', (track.scrollWidth / 2 / SPEED) + 's');
  }

  let speedTimer;
  function scheduleSpeed() {
    clearTimeout(speedTimer);
    speedTimer = setTimeout(updateSpeed, 200);
  }

  // Measures one set, repeats it to fill the bar, then doubles it for a seamless loop
  function render() {
    if (!sponsors.length) return;
    const width = track.parentElement.clientWidth || window.innerWidth;

    track.innerHTML = '';
    sponsors.forEach((s) => track.appendChild(buildItem(s, false)));
    const oneSet = track.scrollWidth || 1;
    const repeats = Math.max(1, Math.ceil(width / oneSet));

    track.innerHTML = '';
    for (let copy = 0; copy < 2; copy++) {
      for (let r = 0; r < repeats; r++) {
        sponsors.forEach((s) => track.appendChild(buildItem(s, copy === 1)));
      }
    }
    updateSpeed();
  }

  async function init() {
    let rows;
    try {
      rows = await loadSheet(SPONSORS_SHEET_URL);
    } catch (e) {
      console.warn('sponsors', e);
      return; // bar stays hidden
    }

    sponsors = rows
      .map((r) => ({
        name: r.name || '',
        logo: r.logo || r.image || '',
        link: r.link || r.url || '',
        order: parseFloat(r.order) || 999,
        show: r.show || ''
      }))
      .filter((s) => s.name && !/^(no|n|false|hide)$/i.test(s.show))
      .sort((a, b) => a.order - b.order);

    if (!sponsors.length) return;
    bar.hidden = false;
    render();

    let timer;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(render, 250);
    });
  }

  init();
})();


// ===== Editable site text (Google Sheet tab with "key" and "value" columns) =====
// data-content="key"  -> the element's text comes from the sheet
// data-href="key"     -> the element's link comes from the sheet
// Empty cell = keep the default written in the HTML. Type "hide" to hide that element.
(() => {
  // Published CSV link of the tab that holds the key/value rows (same tab as the announcement)
  const SITE_SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTbuSz2W3-9TrBprkb3iMMsOYp5wBmMDHrBJVXlA_JiE3yUgmEyAVZjR0CTnjHuxtz7Tbhdp8PzNKjC/pub?gid=0&single=true&output=csv';
  const CACHE_KEY = 'tr-site-content';
  const HIDE = /^(no|n|false|hide)$/i;
  const SAFE_LINK = /^(https?:\/\/|mailto:|tel:)/i;

  function parseCSV(text) {
    const rows = []; let row = [], cell = '', inQ = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i], n = text[i + 1];
      if (inQ) {
        if (c === '"' && n === '"') { cell += '"'; i++; }
        else if (c === '"') inQ = false;
        else cell += c;
      } else if (c === '"') inQ = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && n === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  async function loadRows(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Sheet request failed: ' + res.status);
    const [head, ...body] = parseCSV(await res.text());
    const keys = head.map((h) => h.trim().toLowerCase());
    return body
      .filter((r) => r.some((c) => c.trim()))
      .map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] || '').trim()])));
  }

  function apply(data) {
    const get = (k) => (data[String(k).toLowerCase()] || '').trim();
    const hide = (n) => { n.style.display = 'none'; };
    const reveal = (n) => {
      n.removeAttribute('hidden');
      const p = n.closest('p[hidden]');
      if (p) p.removeAttribute('hidden');
    };

    document.querySelectorAll('[data-content]').forEach((n) => {
      const v = get(n.dataset.content);
      if (!v) return;
      if (HIDE.test(v)) return hide(n);
      n.textContent = v;
      if (v.includes('\n')) n.style.whiteSpace = 'pre-line'; // line breaks typed in the cell
    });
    document.querySelectorAll('[data-href]').forEach((n) => {
      const v = get(n.dataset.href);
      if (!v) return;
      if (HIDE.test(v)) return hide(n);
      if (SAFE_LINK.test(v)) n.href = v;
    });
    document.querySelectorAll('[data-mailto]').forEach((n) => {
      const v = get(n.dataset.mailto);
      if (!v || HIDE.test(v)) return;
      n.href = 'mailto:' + v; n.textContent = v; reveal(n);
    });
    document.querySelectorAll('[data-tel]').forEach((n) => {
      const v = get(n.dataset.tel);
      if (!v || HIDE.test(v)) return;
      n.href = 'tel:' + v.replace(/[^\d+]/g, ''); n.textContent = v; reveal(n);
    });
  }

  // Show the last-known text instantly (avoids a flash of the defaults), then refresh from the sheet
  let cached = {};
  try { cached = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}; } catch (e) { /* ignore */ }
  apply(cached);

  // Other scripts (like the calendar) can wait on window.siteContent
  window.siteContent = loadRows(SITE_SHEET_URL)
    .then((rows) => {
      const data = Object.fromEntries(rows.filter((r) => r.key).map((r) => [r.key.toLowerCase(), r.value || '']));
      apply(data);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (e) { /* storage blocked */ }
      return data;
    })
    .catch((e) => { console.warn('site content', e); return cached; });
})();

// ===== Editable page hero (child pages) =====
// Each page's own sheet tab can have these columns: "hero eyebrow", "hero heading", "hero text".
// The first non-empty cell in each column is used (put it in row 2, or any row).
// Empty = keep the default in the HTML. Type "hide" to hide that element.
(() => {
  const HIDE = /^(no|n|false|hide)$/i;
  const CACHE_KEY = 'tr-hero-' + currentPage;
  const COLUMNS = { eyebrow: 'hero eyebrow', heading: 'hero heading', text: 'hero text' };
  const nodes = document.querySelectorAll('[data-hero]');
  if (!nodes.length) return;

  nodes.forEach((n) => { n.dataset.default = n.textContent; });

  function apply(values) {
    nodes.forEach((n) => {
      n.textContent = n.dataset.default;   // start from the HTML default
      n.style.display = '';
      n.style.whiteSpace = '';
      const v = (values[n.dataset.hero] || '').trim();
      if (!v) return;
      if (HIDE.test(v)) { n.style.display = 'none'; return; }
      n.textContent = v;
      if (v.includes('\n')) n.style.whiteSpace = 'pre-line';
    });
  }

  // Last-known text first (avoids a flash of the defaults)
  try { apply(JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}); } catch (e) { /* ignore */ }

  // Called by each page's script once its sheet rows are loaded
  window.setPageHero = (rows) => {
    const values = {};
        Object.entries(COLUMNS).forEach(([key, name]) => {
      // Key/Value rows: a "Key" cell of e.g. "hero eyebrow" with the text in the "Value" cell
      let row = rows.find((r) => (r.key || '').toLowerCase() === name && (r.value || '').trim());
      if (row) { values[key] = row.value.trim(); return; }
      // Or a column whose header is e.g. "hero eyebrow"
      row = rows.find((r) => (r[name] || '').trim());
      values[key] = row ? row[name].trim() : '';
    });
    apply(values);
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(values)); } catch (e) { /* storage blocked */ }
  };
})();
