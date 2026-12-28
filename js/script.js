/* ============================================================
   Jessica Llego — Personal Real Estate Website
   File: js/script.js
   ------------------------------------------------------------
   Handles: theme toggle, sticky nav, mobile menu, listings
   rendering + filters, category shortcuts, property detail
   drawer (gallery, focus handling), inquiry form (Messenger /
   email prefilled messages), scroll reveals and copy-to-clipboard.

   Content lives in js/listings-data.js — no need to edit this
   file to update listings or contact details.
   ============================================================ */
(function () {
  'use strict';

  /* ----------------------------------------------------------
     DATA & SMALL HELPERS
     ---------------------------------------------------------- */
  const config = window.SITE_CONFIG || {};
  const contact = config.contact || {};
  const listings = Array.isArray(window.LISTINGS) ? window.LISTINGS : [];
  const categories = Array.isArray(window.CATEGORIES) ? window.CATEGORIES : [];

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const root = document.documentElement;

  const pad2 = (n) => String(n).padStart(2, '0');
  const esc = (value) =>
    String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const smoothBehavior = () => (prefersReducedMotion.matches ? 'auto' : 'smooth');
  const stripUrl = (url) =>
    String(url || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const digitsOnly = (value) => String(value || '').replace(/[^\d+]/g, '');

  /* Inline SVG icon set (stroke style, inherits currentColor) */
  const svgWrap = (inner, strokeWidth) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
    (strokeWidth || 1.8) +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    inner +
    '</svg>';

  const ICONS = {
    arrowRight: svgWrap('<path d="M5 12h14M13 6l6 6-6 6"></path>'),
    house: svgWrap('<path d="M3 10.8 12 3.5l9 7.3"></path><path d="M5.5 9.6V20h13V9.6"></path><path d="M9.8 20v-5.6h4.4V20"></path>'),
    condo: svgWrap('<rect x="6" y="3.5" width="12" height="16.5" rx="1"></rect><path d="M9.5 8h1.5M13 8h1.5M9.5 12h1.5M13 12h1.5M10.5 20v-3.5h3V20"></path>'),
    townhouse: svgWrap('<path d="M4 20V9.5l4-2.5 4 2.5V20"></path><path d="M12 20V11l4-2.5 4 2.5v9"></path><path d="M7.4 20v-4h2.4v4M15 20v-3.5h2V20"></path>'),
    messenger: svgWrap('<path d="M12 3.2c-5.1 0-9.2 3.8-9.2 8.5 0 2.6 1.3 4.9 3.3 6.4v3l3-1.7c.9.3 1.9.4 2.9.4 5.1 0 9.2-3.8 9.2-8.5S17.1 3.2 12 3.2Z"></path><path d="m7.8 12.9 2.7-2.9 2.2 2 2.2-2 2.4 2.9-2.4-1.5-2.2 2-2.2-2-2.7 1.5Z"></path>', 1.6),
    facebook: svgWrap('<path d="M14.5 8.5H17V5.5h-2.6c-2.1 0-3.4 1.3-3.4 3.5v1.5H8.5v3H11V21h3.2v-7.5h2.4l.4-3h-2.8V9.4c0-.6.1-.9.3-.9Z"></path>', 1.6),
    instagram: svgWrap('<rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none"></circle>', 1.6),
    tiktok: svgWrap('<path d="M14 3.5v11.1a3.2 3.2 0 1 1-2.7-3.2"></path><path d="M14 3.5c.4 2.1 1.8 3.5 4 3.8v3c-1.5 0-2.9-.5-4-1.3"></path>', 1.7),
    mail: svgWrap('<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3.5 7 8.5 6 8.5-6"></path>', 1.6),
    phone: svgWrap('<path d="M5 4h3.2l1.5 4-2 1.4a11.5 11.5 0 0 0 5 5l1.4-2 4 1.5V19a1.5 1.5 0 0 1-1.7 1.5A15.2 15.2 0 0 1 3.5 5.7 1.5 1.5 0 0 1 5 4Z"></path>', 1.6)
  };

  /* ----------------------------------------------------------
     TOAST & CLIPBOARD
     ---------------------------------------------------------- */
  const toast = $('#toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 4600);
  }

  async function copyText(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall through to legacy fallback */ }

    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  /* ----------------------------------------------------------
     THEME (light default, dark via toggle, saved in localStorage)
     ---------------------------------------------------------- */
  const themeToggle = $('#themeToggle');

  function isDarkTheme() {
    return root.getAttribute('data-theme') === 'dark';
  }

  function syncThemeUI() {
    const dark = isDarkTheme();
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#101C2A' : '#006199');
  }

  if (themeToggle) {
    syncThemeUI();
    themeToggle.addEventListener('click', () => {
      const next = isDarkTheme() ? 'light' : 'dark';
      if (next === 'dark') root.setAttribute('data-theme', 'dark');
      else root.removeAttribute('data-theme');
      try { localStorage.setItem('jl-theme', next); } catch (e) {}
      syncThemeUI();
    });
  }

  /* ----------------------------------------------------------
     CONTACT LINKS & CHANNEL LIST
     ---------------------------------------------------------- */
  function bindContactLinks() {
    $$('[data-bind]').forEach((el) => {
      const key = el.getAttribute('data-bind');
      if (key === 'email') {
        el.setAttribute('href', 'mailto:' + (contact.email || ''));
      } else if (key === 'phone') {
        el.setAttribute('href', 'tel:' + digitsOnly(contact.phone));
      } else if (contact[key]) {
        el.setAttribute('href', contact[key]);
        if (!el.hasAttribute('target')) {
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener');
        }
      }
    });
  }

  function renderChannels() {
    const list = $('#channelList');
    if (!list) return;

    const channels = [
      { key: 'messenger', name: 'Messenger', icon: 'messenger', href: contact.messenger, display: stripUrl(contact.messenger), external: true },
      { key: 'facebook', name: 'Facebook', icon: 'facebook', href: contact.facebook, display: stripUrl(contact.facebook), external: true },
      { key: 'instagram', name: 'Instagram', icon: 'instagram', href: contact.instagram, display: stripUrl(contact.instagram), external: true },
      { key: 'tiktok', name: 'TikTok', icon: 'tiktok', href: contact.tiktok, display: stripUrl(contact.tiktok), external: true },
      { key: 'email', name: 'Email', icon: 'mail', href: contact.email ? 'mailto:' + contact.email : '', display: contact.email || '', external: false },
      { key: 'phone', name: 'Phone', icon: 'phone', href: contact.phone ? 'tel:' + digitsOnly(contact.phone) : '', display: contact.phoneDisplay || contact.phone || '', external: false }
    ].filter((c) => c.href);

    list.innerHTML = channels
      .map((c) => {
        const isMessenger = c.key === 'messenger';
        return (
          '<li>' +
          '<a class="channel" href="' + esc(c.href) + '"' +
          (c.external ? ' target="_blank" rel="noopener"' : '') +
          (isMessenger ? ' data-default-inquiry' : '') +
          '>' +
          '<span class="channel-icon">' + (ICONS[c.icon] || ICONS.mail) + '</span>' +
          '<span class="channel-body">' +
          '<span class="channel-name">' + esc(c.name) + '</span>' +
          '<span class="channel-value">' + esc(c.display) + '</span>' +
          '</span>' +
          '<svg class="channel-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9"></path></svg>' +
          '</a>' +
          '</li>'
        );
      })
      .join('');

    /* Copy the default inquiry whenever a Messenger link is used */
    $$('[data-default-inquiry]').forEach((link) => {
      if (link.dataset.copyBound) return;
      link.dataset.copyBound = '1';
      link.addEventListener('click', () => {
        copyText(config.defaultInquiry || '').then((ok) => {
          showToast(
            ok
              ? 'Inquiry copied — paste it into the Messenger chat if it is not there yet.'
              : 'Opening Messenger…'
          );
        });
      });
    });
  }

  /* ----------------------------------------------------------
     SCROLL REVEAL
     ---------------------------------------------------------- */
  let revealObserver = null;

  function setupRevealObserver() {
    if (revealObserver) revealObserver.disconnect();
    revealObserver = null;
    if (!('IntersectionObserver' in window) || prefersReducedMotion.matches) return;

    revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -5% 0px' }
    );
  }

  function observeReveals(scope) {
    const els = $$('[data-reveal]', scope || document).filter(
      (el) => !el.classList.contains('is-visible')
    );
    if (!revealObserver) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    els.forEach((el) => {
      if (el.dataset.revealBound) return;
      el.dataset.revealBound = '1';
      revealObserver.observe(el);
    });
  }

  if (prefersReducedMotion.addEventListener) {
    prefersReducedMotion.addEventListener('change', () => {
      setupRevealObserver();
      if (prefersReducedMotion.matches) {
        $$('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
      } else {
        observeReveals(document);
      }
    });
  }

  /* ----------------------------------------------------------
     HEADER SCROLL STATE + ACTIVE SECTION LINK
     ---------------------------------------------------------- */
  const header = $('#siteHeader');
  let scrollTicking = false;

  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();

  const navLinks = $$('.nav-link');

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      const active = link.getAttribute('data-nav') === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
    );
    ['properties', 'about', 'services', 'contact'].forEach((id) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  /* ----------------------------------------------------------
     MOBILE MENU
     ---------------------------------------------------------- */
  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');
  let menuOpen = false;

  function setMobileMenu(open) {
    menuOpen = !!open;
    if (!menuToggle || !mobileMenu) return;
    menuToggle.classList.toggle('is-active', menuOpen);
    menuToggle.setAttribute('aria-expanded', String(menuOpen));
    menuToggle.setAttribute('aria-label', menuOpen ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('is-open', menuOpen);
    mobileMenu.setAttribute('aria-hidden', String(!menuOpen));
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => setMobileMenu(!menuOpen));

    $$('a, button', mobileMenu).forEach((el) => {
      el.addEventListener('click', () => setMobileMenu(false));
    });

    document.addEventListener('click', (e) => {
      if (menuOpen && header && !header.contains(e.target)) setMobileMenu(false);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1020 && menuOpen) setMobileMenu(false);
    });
  }

  /* ----------------------------------------------------------
     CATEGORIES (only those with listings are shown)
     ---------------------------------------------------------- */
  const categoryGrid = $('#categoryGrid');

  function renderCategories() {
    if (!categoryGrid) return;
    const visible = categories.filter((c) => listings.some((l) => l.category === c.key));

    categoryGrid.innerHTML = visible
      .map((c, i) => {
        const count = listings.filter((l) => l.category === c.key).length;
        return (
          '<li class="category-item" data-reveal style="--reveal-delay:' + i * 90 + 'ms">' +
          '<button class="category-tile" type="button" data-category="' + esc(c.key) + '" aria-pressed="false">' +
          '<span class="category-top">' +
          '<span class="category-num">' + pad2(i + 1) + '</span>' +
          '<span class="category-icon">' + (ICONS[c.icon] || ICONS.house) + '</span>' +
          '</span>' +
          '<span class="category-name">' + esc(c.label) + '</span>' +
          '<span class="category-tagline">' + esc(c.tagline || '') + '</span>' +
          '<span class="category-desc">' + esc(c.description || '') + '</span>' +
          '<span class="category-foot">' +
          '<span class="category-count">' + count + (count === 1 ? ' listing' : ' listings') + '</span>' +
          '<span class="category-cta">View listings ' + ICONS.arrowRight + '</span>' +
          '</span>' +
          '</button>' +
          '</li>'
        );
      })
      .join('');
  }

  /* ----------------------------------------------------------
     LISTINGS: RENDER + FILTERS
     ---------------------------------------------------------- */
  const grid = $('#listingsGrid');
  const listingsEmpty = $('#listingsEmpty');
  const filterSummary = $('#filterSummary');
  const filterClear = $('#filterClear');
  const filterTabs = $$('.filter-tab');
  const state = { status: 'all', category: 'all' };

  function availabilityLevel(text) {
    const t = String(text || '').toLowerCase();
    if (t.indexOf('limited') !== -1) return 'limited';
    if (t.indexOf('sold') !== -1 || t.indexOf('rented') !== -1 || t.indexOf('unavailable') !== -1) return 'unavailable';
    return 'available';
  }

  function spansFor(count) {
    if (count <= 0) return [];
    if (count === 1) return [8];
    if (count === 2) return [6, 6];
    if (count === 3) return [4, 4, 4];
    if (count === 4) return [7, 5, 6, 6];
    const base = [7, 5, 4, 4, 4];
    return Array.from({ length: count }, (_, i) => (i < base.length ? base[i] : 4));
  }

  function getFilteredListings() {
    return listings.filter(
      (l) =>
        (state.status === 'all' || l.status === state.status) &&
        (state.category === 'all' || l.category === state.category)
    );
  }

  function cardTemplate(listing, index, span, offset) {
    const photo = (listing.photos && listing.photos[0]) || { src: '', alt: '' };
    const facts = (listing.cardFacts || [])
      .slice(0, 4)
      .map((f) => '<li>' + esc(f) + '</li>')
      .join('');

    return (
      '<article class="listing-card' + (offset ? ' is-offset' : '') + '" data-id="' + esc(listing.id) + '" data-span="' + span + '"' +
      ' style="--span:' + span + '; --reveal-delay:' + (index % 3) * 80 + 'ms" data-reveal>' +
      '<button class="listing-overlay" type="button" data-open-listing="' + esc(listing.id) + '"' +
      ' aria-label="View details for ' + esc(listing.name) + ', ' + esc(listing.location) + '"></button>' +
      '<div class="listing-media">' +
      '<span class="badge badge--' + esc(listing.status) + '">' + esc(listing.statusLabel) + '</span>' +
      '<img src="' + esc(photo.src) + '" alt="' + esc(photo.alt) + '" loading="lazy" decoding="async">' +
      '</div>' +
      '<div class="listing-body">' +
      '<p class="listing-kicker"><span>' + esc(listing.type) + '</span><span class="sep" aria-hidden="true">•</span><span>' + esc(listing.location) + '</span></p>' +
      '<h3 class="listing-name">' + esc(listing.name) + '</h3>' +
      '<p class="listing-price">' + esc(listing.priceLabel) + '</p>' +
      '<ul class="listing-facts" aria-label="Key details">' + facts + '</ul>' +
      '<div class="listing-foot">' +
      '<span class="listing-avail" data-avail="' + availabilityLevel(listing.availability) + '">' + esc(listing.availability) + '</span>' +
      '<span class="listing-cta">View Details ' + ICONS.arrowRight + '</span>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function syncStatusTabs() {
    filterTabs.forEach((tab) => {
      const active = tab.getAttribute('data-filter-status') === state.status;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
  }

  function updateFilterUI(count) {
    const cat = categories.find((c) => c.key === state.category);
    let noun = count === 1 ? 'property' : 'properties';
    if (cat) noun = cat.label.toLowerCase() + (count === 1 ? ' listing' : ' listings');
    const suffix = state.status === 'sale' ? ' for sale' : state.status === 'rent' ? ' for rent' : '';
    if (filterSummary) filterSummary.textContent = 'Showing ' + count + ' ' + noun + suffix;
    if (filterClear) filterClear.hidden = state.category === 'all';

    $$('[data-count]').forEach((el) => {
      const key = el.getAttribute('data-count');
      el.textContent = key === 'all' ? listings.length : listings.filter((l) => l.status === key).length;
    });
  }

  function renderListings() {
    if (!grid) return;
    const filtered = getFilteredListings();
    const spans = spansFor(filtered.length);

    grid.innerHTML = filtered
      .map((l, i) => cardTemplate(l, i, spans[i], i === 1 && filtered.length >= 2))
      .join('');

    grid.hidden = filtered.length === 0;
    if (listingsEmpty) listingsEmpty.hidden = filtered.length > 0;

    observeReveals(grid);
    updateFilterUI(filtered.length);

    $$('.category-tile').forEach((tile) => {
      const active = tile.getAttribute('data-category') === state.category;
      tile.classList.toggle('is-active', active);
      tile.setAttribute('aria-pressed', String(active));
    });
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.status = tab.getAttribute('data-filter-status') || 'all';
      syncStatusTabs();
      renderListings();
    });
  });

  function selectCategory(key) {
    state.category = key;
    state.status = 'all';
    syncStatusTabs();
    renderListings();

    const section = $('#properties');
    if (section) section.scrollIntoView({ behavior: smoothBehavior(), block: 'start' });

    const activeTab = $('.filter-tab.is-active');
    if (activeTab) activeTab.focus({ preventScroll: true });
  }

  if (categoryGrid) {
    categoryGrid.addEventListener('click', (e) => {
      const tile = e.target.closest('.category-tile');
      if (!tile) return;
      selectCategory(tile.getAttribute('data-category'));
    });
  }

  if (filterClear) {
    filterClear.addEventListener('click', () => {
      state.category = 'all';
      renderListings();
      const activeTab = $('.filter-tab.is-active');
      if (activeTab) activeTab.focus();
    });
  }

  const listingsReset = $('#listingsReset');
  if (listingsReset) {
    listingsReset.addEventListener('click', () => {
      state.status = 'all';
      state.category = 'all';
      syncStatusTabs();
      renderListings();
    });
  }

  /* ----------------------------------------------------------
     PROPERTY DETAIL DRAWER
     ---------------------------------------------------------- */
  const drawer = $('#propertyDrawer');
  const drawerOverlay = $('#drawerOverlay');
  const drawerScroll = $('#drawerScroll');
  const drawerClose = $('#drawerClose');
  const drawerBack = $('#drawerBack');
  const drawerMainImage = $('#drawerMainImage');
  const drawerPrev = $('#drawerPrev');
  const drawerNext = $('#drawerNext');
  const drawerThumbs = $('#drawerThumbs');
  const drawerInquire = $('#drawerInquire');
  const drawerEmail = $('#drawerEmail');
  const drawerUseForm = $('#drawerUseForm');
  const drawerContact = $('#drawerContact');

  let activeListing = null;
  let activePhotoIndex = 0;
  let lastDrawerTrigger = null;
  let drawerTimer = null;
  let drawerOpen = false;

  function buildListingMessage(listing) {
    const isRent = listing.status === 'rent';
    const intent = isRent ? 'rent' : 'buy';
    return (
      'Hi Jessica, I\'m interested in ' + listing.name + ' (' + listing.statusLabel + ') in ' + listing.location + '. ' +
      'I\'m looking to ' + intent + ' and would like to know the latest ' + (isRent ? 'rental rate' : 'price') +
      ', availability, and viewing schedule.'
    );
  }

  function listingMailto(listing) {
    const subject = 'Property inquiry: ' + listing.name + ' (' + listing.statusLabel + ')';
    const body = buildListingMessage(listing);
    return 'mailto:' + (contact.email || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function updateGallery(animate) {
    if (!activeListing) return;
    const photos = activeListing.photos || [];
    if (!photos.length) return;

    activePhotoIndex = ((activePhotoIndex % photos.length) + photos.length) % photos.length;
    const photo = photos[activePhotoIndex];

    if (drawerMainImage) {
      drawerMainImage.src = photo.src;
      drawerMainImage.alt = photo.alt || activeListing.name;
      if (animate) {
        drawerMainImage.classList.remove('photo-in');
        void drawerMainImage.offsetWidth;
        drawerMainImage.classList.add('photo-in');
      }
    }

    const counter = $('#drawerCounter');
    if (counter) counter.textContent = pad2(activePhotoIndex + 1) + ' / ' + pad2(photos.length);

    $$('.drawer-thumb', drawer).forEach((btn, i) => {
      const on = i === activePhotoIndex;
      btn.classList.toggle('is-active', on);
      if (on) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
  }

  function populateDrawer(listing) {
    if (!drawer) return;
    const photos = listing.photos || [];

    const collection = $('#drawerCollection');
    if (collection) {
      collection.textContent = listing.collection || 'Featured Collection · ' + (listing.locationShort || listing.location);
    }

    const statusEl = $('#drawerStatus');
    if (statusEl) {
      statusEl.textContent = listing.statusLabel;
      statusEl.className = 'badge badge--' + listing.status;
    }

    const availEl = $('#drawerAvailability');
    if (availEl) availEl.setAttribute('data-level', availabilityLevel(listing.availability));
    const availText = $('#drawerAvailabilityText');
    if (availText) availText.textContent = listing.availability || 'Available';

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value || '';
    };

    setText('drawerTitle', listing.name);
    setText('drawerLocation', listing.location);
    setText('drawerPrice', listing.priceLabel || 'Inquire for price');
    setText('drawerSummary', listing.summary);

    const specsEl = $('#drawerSpecs');
    if (specsEl) {
      specsEl.innerHTML = (listing.specs || [])
        .map((s) => '<div class="spec"><dt>' + esc(s.label) + '</dt><dd>' + esc(s.value) + '</dd></div>')
        .join('');
    }

    const features = listing.features || [];
    const featuresSection = $('#drawerFeaturesSection');
    if (featuresSection) featuresSection.hidden = features.length === 0;
    const featuresEl = $('#drawerFeatures');
    if (featuresEl) featuresEl.innerHTML = features.map((f) => '<li>' + esc(f) + '</li>').join('');

    const terms = listing.terms || [];
    const termsSection = $('#drawerTermsSection');
    if (termsSection) termsSection.hidden = terms.length === 0;
    const termsEl = $('#drawerTerms');
    if (termsEl) termsEl.innerHTML = terms.map((t) => '<li>' + esc(t) + '</li>').join('');

    const notesSection = $('#drawerNotesSection');
    if (notesSection) notesSection.hidden = !listing.notes;
    setText('drawerNotes', listing.notes || '');

    if (drawerThumbs) {
      drawerThumbs.innerHTML = photos
        .map(
          (p, i) =>
            '<button class="drawer-thumb" type="button" data-photo-index="' + i + '"' +
            ' aria-label="Show photo ' + (i + 1) + ' of ' + photos.length + '">' +
            '<img src="' + esc(p.src) + '" alt="" loading="lazy" decoding="async">' +
            '</button>'
        )
        .join('');
    }

    const hasMultiple = photos.length > 1;
    if (drawerPrev) drawerPrev.hidden = !hasMultiple;
    if (drawerNext) drawerNext.hidden = !hasMultiple;

    activePhotoIndex = 0;
    updateGallery(false);
  }

  function openDrawer(id, trigger) {
    if (!drawer || !drawerOverlay) return;
    const listing = listings.find((l) => l.id === id);
    if (!listing) return;

    window.clearTimeout(drawerTimer);
    activeListing = listing;
    lastDrawerTrigger = trigger || document.activeElement;

    populateDrawer(listing);

    drawerOverlay.hidden = false;
    drawer.hidden = false;
    root.classList.add('drawer-open');
    if (drawerScroll) drawerScroll.scrollTop = 0;

    /* Force reflow so the slide-in transition runs */
    void drawer.offsetWidth;
    drawerOverlay.classList.add('is-open');
    drawer.classList.add('is-open');
    drawerOpen = true;

    window.requestAnimationFrame(() => {
      if (drawerClose) drawerClose.focus({ preventScroll: true });
    });
  }

  function closeDrawer(opts) {
    opts = opts || {};
    if (!drawer || !drawerOverlay || !drawerOpen) return;
    const restoreFocus = opts.restoreFocus !== false;

    drawerOpen = false;
    drawer.classList.remove('is-open');
    drawerOverlay.classList.remove('is-open');
    root.classList.remove('drawer-open');

    const delay = prefersReducedMotion.matches ? 0 : 420;
    window.clearTimeout(drawerTimer);
    drawerTimer = window.setTimeout(() => {
      drawer.hidden = true;
      drawerOverlay.hidden = true;
    }, delay);

    const trigger = lastDrawerTrigger;
    lastDrawerTrigger = null;
    activeListing = null;

    if (restoreFocus && trigger && document.contains(trigger)) {
      trigger.focus({ preventScroll: true });
    }
  }

  function trapDrawerFocus(e) {
    if (e.key !== 'Tab' || !drawer) return;
    const focusables = $$(
      'button:not([disabled]):not([hidden]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      drawer
    ).filter((el) => el.getClientRects().length > 0);
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first || !drawer.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  if (grid) {
    grid.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-listing]');
      if (!trigger) return;
      openDrawer(trigger.getAttribute('data-open-listing'), trigger);
    });
  }

  if (drawer) {
    if (drawerOverlay) drawerOverlay.addEventListener('click', () => closeDrawer());
    if (drawerClose) drawerClose.addEventListener('click', () => closeDrawer());
    if (drawerBack) drawerBack.addEventListener('click', () => closeDrawer());

    if (drawerPrev) {
      drawerPrev.addEventListener('click', () => {
        activePhotoIndex -= 1;
        updateGallery(true);
      });
    }
    if (drawerNext) {
      drawerNext.addEventListener('click', () => {
        activePhotoIndex += 1;
        updateGallery(true);
      });
    }
    if (drawerThumbs) {
      drawerThumbs.addEventListener('click', (e) => {
        const btn = e.target.closest('.drawer-thumb');
        if (!btn) return;
        const idx = parseInt(btn.getAttribute('data-photo-index'), 10);
        if (!Number.isNaN(idx)) {
          activePhotoIndex = idx;
          updateGallery(true);
        }
      });
    }

    if (drawerInquire) {
      drawerInquire.addEventListener('click', () => {
        if (!activeListing) return;
        const listing = activeListing;
        const message = buildListingMessage(listing);
        window.open(contact.messenger, '_blank', 'noopener');
        copyText(message).then((ok) => {
          showToast(
            ok
              ? 'Inquiry for ' + listing.name + ' copied — paste it into the Messenger chat to send it.'
              : 'Opening Messenger — please mention ' + listing.name + ' in your message.'
          );
        });
      });
    }

    if (drawerEmail) {
      drawerEmail.addEventListener('click', () => {
        if (!activeListing) return;
        const listing = activeListing;
        window.location.href = listingMailto(listing);
        showToast('Opening your email app with the inquiry for ' + listing.name + ' prefilled.');
      });
    }

    const handleDrawerForm = () => {
      if (!activeListing) return;
      const listing = activeListing;
      closeDrawer({ restoreFocus: false });
      startInquiry({ type: listing.status === 'rent' ? 'rent' : 'buy', listing: listing });
    };
    if (drawerUseForm) drawerUseForm.addEventListener('click', handleDrawerForm);
    if (drawerContact) drawerContact.addEventListener('click', handleDrawerForm);

    drawer.addEventListener('keydown', trapDrawerFocus);
  }

  /* ----------------------------------------------------------
     INQUIRY FORM
     ---------------------------------------------------------- */
  const form = $('#inquiryForm');
  const buyerFields = $('#buyerFields');
  const ownerFields = $('#ownerFields');
  const inqName = $('#inqName');
  const formStatus = $('#formStatus');
  let selectedListingId = null;

  const isBuyerType = (t) => t === 'buy' || t === 'rent';
  const isOwnerType = (t) => t === 'sell' || t === 'rentout';

  function getInquiryType() {
    const checked = form ? form.querySelector('input[name="inquiryType"]:checked') : null;
    return checked ? checked.value : 'buy';
  }

  function getSelectedListing() {
    return selectedListingId ? listings.find((l) => l.id === selectedListingId) || null : null;
  }

  function updateSelectedListingBox() {
    const box = $('#selectedListingBox');
    if (!box) return;
    const listing = getSelectedListing();
    const show = !!listing && isBuyerType(getInquiryType());
    box.hidden = !show;
    if (show) {
      const nameEl = $('#selectedListingName');
      const metaEl = $('#selectedListingMeta');
      if (nameEl) nameEl.textContent = listing.name;
      if (metaEl) metaEl.textContent = listing.statusLabel + ' · ' + listing.type + ' · ' + listing.location;
    }
  }

  function syncInquiryType() {
    if (!form) return;
    const type = getInquiryType();
    const buyer = isBuyerType(type);
    const owner = isOwnerType(type);

    if (buyerFields) {
      buyerFields.hidden = !buyer;
      buyerFields.disabled = !buyer;
    }
    if (ownerFields) {
      ownerFields.hidden = !owner;
      ownerFields.disabled = !owner;
    }

    const ownerLocation = $('#inqOwnerLocation');
    const ownerType = $('#inqOwnerType');
    const ownerDesc = $('#inqOwnerDesc');
    if (ownerLocation) ownerLocation.required = owner;
    if (ownerType) ownerType.required = owner;
    if (ownerDesc) ownerDesc.required = owner;

    const priceLabel = $('#inqOwnerPriceLabel');
    const priceInput = $('#inqOwnerPrice');
    if (priceLabel && priceInput) {
      if (type === 'rentout') {
        priceLabel.textContent = 'Expected monthly rent (optional)';
        priceInput.placeholder = 'e.g. ₱85,000 / month';
      } else {
        priceLabel.textContent = 'Asking price (optional)';
        priceInput.placeholder = 'e.g. ₱12,000,000';
      }
    }

    const budget = $('#inqBudget');
    if (budget) {
      budget.placeholder = type === 'rent' ? 'e.g. ₱30,000–₱60,000 / month' : 'e.g. ₱8M–₱15M';
    }

    /* Drop a selected listing that does not match the chosen intention */
    if (selectedListingId && buyer) {
      const listing = getSelectedListing();
      if (listing && ((type === 'rent' && listing.status !== 'rent') || (type === 'buy' && listing.status !== 'sale'))) {
        selectedListingId = null;
      }
    }

    updateSelectedListingBox();
  }

  function setInquiryType(type) {
    if (!form) return;
    const radio = form.querySelector('input[name="inquiryType"][value="' + type + '"]');
    if (radio) radio.checked = true;
    syncInquiryType();
  }

  function setFormStatus(text, isError) {
    if (!formStatus) return;
    formStatus.textContent = text || '';
    formStatus.classList.toggle('is-error', !!isError);
  }

  function startInquiry(opts) {
    opts = opts || {};
    if (!form) return;

    if (opts.listing) selectedListingId = opts.listing.id;
    setInquiryType(opts.type || 'general');
    if (opts.listing) {
      selectedListingId = opts.listing.id;
      updateSelectedListingBox();
    }
    if (opts.message) {
      const msg = $('#inqMessage');
      if (msg) msg.value = opts.message;
    }

    setFormStatus('', false);

    const section = $('#contact');
    if (section) section.scrollIntoView({ behavior: smoothBehavior(), block: 'start' });

    window.setTimeout(
      () => {
        if (inqName) inqName.focus({ preventScroll: true });
      },
      prefersReducedMotion.matches ? 0 : 520
    );
  }

  const labelForType = {
    buy: 'BUYER INQUIRY — Looking to buy a property',
    rent: 'TENANT / RENTER INQUIRY — Looking to rent a property',
    sell: 'OWNER / SELLER INQUIRY — Wants to sell a property',
    rentout: 'OWNER / LANDLORD INQUIRY — Wants to rent out a property',
    general: 'GENERAL REAL ESTATE INQUIRY'
  };

  function fieldValue(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function composeFormMessage() {
    const type = getInquiryType();
    const lines = ['Hi Jessica,', '', labelForType[type] || labelForType.general, ''];
    lines.push('Name: ' + fieldValue('inqName'));
    lines.push('Preferred contact: ' + fieldValue('inqContact'));

    if (isBuyerType(type)) {
      const listing = getSelectedListing();
      if (listing) {
        lines.push('Selected property: ' + listing.name + ' — ' + listing.location + ' (' + listing.statusLabel + ')');
      }
      if (fieldValue('inqLocation')) lines.push('Preferred location: ' + fieldValue('inqLocation'));
      if (fieldValue('inqPropertyType')) lines.push('Property type: ' + fieldValue('inqPropertyType'));
      if (fieldValue('inqBudget')) lines.push('Budget range: ' + fieldValue('inqBudget'));
      if (fieldValue('inqTimeline')) lines.push('Timeline: ' + fieldValue('inqTimeline'));
    }

    if (isOwnerType(type)) {
      lines.push('Intention: ' + (type === 'rentout' ? 'For rent (rent out)' : 'For sale (sell)'));
      lines.push('Property location: ' + fieldValue('inqOwnerLocation'));
      lines.push('Property type: ' + fieldValue('inqOwnerType'));
      if (fieldValue('inqOwnerPrice')) {
        lines.push((type === 'rentout' ? 'Expected monthly rent: ' : 'Asking price: ') + fieldValue('inqOwnerPrice'));
      }
      if (fieldValue('inqOwnerTenure')) lines.push('Ownership status: ' + fieldValue('inqOwnerTenure'));
      lines.push('Property description: ' + fieldValue('inqOwnerDesc'));
    }

    if (fieldValue('inqMessage')) {
      lines.push('', 'Message: ' + fieldValue('inqMessage'));
    }

    lines.push('', 'Thank you!');
    return lines.join('\n');
  }

  function composeFormSubject() {
    const type = getInquiryType();
    const subjectMap = {
      buy: 'Buyer inquiry',
      rent: 'Tenant inquiry',
      sell: 'OWNER / SELLER inquiry',
      rentout: 'OWNER / LANDLORD inquiry',
      general: 'General real estate inquiry'
    };
    const listing = getSelectedListing();
    const name = fieldValue('inqName');
    let subject = subjectMap[type] || 'Property inquiry';
    if (listing && isBuyerType(type)) subject += ' — ' + listing.name;
    if (name) subject += ' — ' + name;
    return subject;
  }

  function validateForm() {
    if (!form) return false;
    form.classList.add('was-validated');
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.focus();
      setFormStatus('Please complete the highlighted fields so your inquiry can be prepared.', true);
      return false;
    }
    return true;
  }

  async function handleMessengerSubmit(e) {
    if (e) e.preventDefault();
    if (!validateForm()) return;

    const message = composeFormMessage();

    /* Open Messenger synchronously (inside the click/submit gesture) */
    window.open(contact.messenger, '_blank', 'noopener');
    const copied = await copyText(message);

    if (copied) {
      setFormStatus(
        'Your inquiry has been copied to the clipboard. Paste it into the Messenger chat that just opened, then press send.',
        false
      );
      showToast('Inquiry copied — paste it into Messenger to send.');
    } else {
      setFormStatus(
        'Messenger is opening in a new tab. If your inquiry was not copied automatically, use “Send via Email” instead.',
        true
      );
    }
  }

  function handleEmailSend() {
    if (!validateForm()) return;
    const subject = composeFormSubject();
    const body = composeFormMessage();
    window.location.href = 'mailto:' + (contact.email || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    setFormStatus('Opening your email app with your inquiry prefilled. Please review it and press Send.', false);
  }

  if (form) {
    form.addEventListener('submit', handleMessengerSubmit);

    const sendEmailBtn = $('#sendEmailBtn');
    if (sendEmailBtn) sendEmailBtn.addEventListener('click', handleEmailSend);

    $$('input[name="inquiryType"]', form).forEach((radio) => {
      radio.addEventListener('change', syncInquiryType);
    });

    const clearSel = $('#selectedListingClear');
    if (clearSel) {
      clearSel.addEventListener('click', () => {
        selectedListingId = null;
        updateSelectedListingBox();
      });
    }
  }

  /* Shortcut buttons: owners, services, footer, hero link */
  $$('[data-inquiry-shortcut]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-inquiry-shortcut') || 'general';
      const message = btn.getAttribute('data-prefill-message') || '';

      if (menuOpen) setMobileMenu(false);
      if (listingsEmpty && !listingsEmpty.hidden) {
        /* no-op: keeps reference meaningful without side effects */
      }
      startInquiry({ type: type, message: message });
    });
  });

  /* ----------------------------------------------------------
     GLOBAL KEYBOARD: ESCAPE CLOSES DRAWER / MENU
     ---------------------------------------------------------- */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawerOpen) {
      closeDrawer();
    } else if (menuOpen) {
      setMobileMenu(false);
      if (menuToggle) menuToggle.focus();
    }
  });

  /* ----------------------------------------------------------
     INIT
     ---------------------------------------------------------- */
  function init() {
    if (!config.previewMode) {
      $$('.preview-only').forEach((el) => { el.hidden = true; });
    }

    bindContactLinks();
    renderChannels();

    setupRevealObserver();
    renderCategories();
    renderListings();
    observeReveals(document);

    if (form) syncInquiryType();

    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  init();
})();
