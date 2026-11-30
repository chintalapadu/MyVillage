/*
 * app.js — loads bilingual JSON content, renders it safely, and switches
 * between Telugu (te) and English (en) instantly without reloading.
 * All CMS text is inserted with textContent (via Sanitizer) — never innerHTML.
 */
(function () {
  'use strict';

  var S = window.Sanitizer;
  var el = S.el;
  var STORAGE_KEY = 'lang';
  var LANGS = ['te', 'en'];

  /* ---------- Static UI labels ---------- */
  var I18N = {
    te: {
      skip: 'ప్రధాన విషయానికి వెళ్ళండి', brand: 'చింతలపాడు', brandSub: 'గ్రామ సమాచార పోర్టల్ · 521183', menu: 'మెనూ',
      nav_history: 'చరిత్ర', nav_demographics: 'విస్తీర్ణం & ఓటర్లు', nav_location: 'ఉనికి', nav_updates: 'తాజా సమాచారం',
      nav_events: 'కార్యక్రమాలు', nav_facilities: 'సౌకర్యాలు', nav_gallery: 'గ్యాలరీ', sec_gallery: 'ఫోటో గ్యాలరీ',
      slideshow: 'స్లైడ్‌షో ▶', photoOf: 'ఫోటో', viewPhoto: 'పూర్తి ఫోటో చూడండి',
      sec_history: 'చరిత్ర', sec_demographics: 'గ్రామ విస్తీర్ణం & ఓటర్లు', sec_location: 'ఉనికి / ప్రదేశం',
      sec_updates: 'తాజా సమాచారం', sec_events: 'కార్యక్రమాలు', sec_facilities: 'సౌకర్యాలు',
      voters: 'ఓటర్ల సమాచారం', landmarks: 'సమీప ప్రదేశాలు', loadError: 'సమాచారం లోడ్ కాలేదు. దయచేసి పేజీని రిఫ్రెష్ చేయండి.',
      footer: 'చింతలపాడు గ్రామ పంచాయతీ · చందర్లపాడు మండలం · ఎన్టీఆర్ జిల్లా · ఆంధ్రప్రదేశ్',
      footerNote: 'ఈ సమాచారం గ్రామ నిర్వాహకులచే నిర్వహించబడుతుంది.',
      empty: 'ప్రస్తుతం సమాచారం లేదు.', all: 'అన్నీ', viewMap: 'గూగుల్ మ్యాప్స్‌లో చూడండి', moreInfo: 'మరింత సమాచారం',
      venue: 'వేదిక', schedule: 'కార్యక్రమ వివరాలు', upcoming: 'రాబోయే', past: 'ముగిసింది',
      v_total: 'మొత్తం ఓటర్లు', v_male: 'పురుష ఓటర్లు', v_female: 'మహిళా ఓటర్లు', v_wards: 'వార్డులు',
      v_booths: 'పోలింగ్ కేంద్రాలు', v_updated: 'ఓటర్ల జాబితా తేదీ', v_pending: 'త్వరలో నవీకరించబడుతుంది',
      cat_festival: 'పండుగ', cat_scheme: 'ప్రభుత్వ పథకం', cat_notice: 'ప్రకటన', cat_meeting: 'సమావేశం', cat_infrastructure: 'మౌలిక సదుపాయాలు',
      cat_education: 'విద్య', cat_temple: 'దేవాలయాలు', cat_health: 'ఆరోగ్యం', cat_transport: 'రవాణా', cat_water: 'నీటి సరఫరా', cat_civic: 'పౌర సేవలు'
    },
    en: {
      skip: 'Skip to main content', brand: 'Chintalapadu', brandSub: 'Village Community Portal · 521183', menu: 'Menu',
      nav_history: 'History', nav_demographics: 'Size & Voters', nav_location: 'Location', nav_updates: 'Latest Updates',
      nav_events: 'Events', nav_facilities: 'Facilities', nav_gallery: 'Gallery', sec_gallery: 'Photo Gallery',
      slideshow: 'Slideshow ▶', photoOf: 'Photo', viewPhoto: 'View full photo',
      sec_history: 'History', sec_demographics: 'Village Size & Voters', sec_location: 'Location',
      sec_updates: 'Latest Updates', sec_events: 'Events', sec_facilities: 'Facilities',
      voters: 'Voter Information', landmarks: 'Nearby Places', loadError: 'Could not load content. Please refresh the page.',
      footer: 'Chintalapadu Gram Panchayat · Chandarlapadu Mandal · NTR District · Andhra Pradesh',
      footerNote: 'Content is maintained by the village administrators.',
      empty: 'Nothing to show right now.', all: 'All', viewMap: 'View on Google Maps', moreInfo: 'More info',
      venue: 'Venue', schedule: 'Schedule', upcoming: 'Upcoming', past: 'Completed',
      v_total: 'Total voters', v_male: 'Male voters', v_female: 'Female voters', v_wards: 'Wards',
      v_booths: 'Polling stations', v_updated: 'Electoral roll date', v_pending: 'To be updated',
      cat_festival: 'Festival', cat_scheme: 'Govt. Scheme', cat_notice: 'Notice', cat_meeting: 'Meeting', cat_infrastructure: 'Infrastructure',
      cat_education: 'Education', cat_temple: 'Temples', cat_health: 'Health', cat_transport: 'Transport', cat_water: 'Water Supply', cat_civic: 'Civic'
    }
  };

  var ALLOWED_CATEGORIES = ['festival', 'scheme', 'notice', 'meeting', 'infrastructure',
    'education', 'temple', 'health', 'transport', 'water', 'civic'];

  var state = { lang: initialLang(), data: null, facilityFilter: 'all' };

  /* ---------- Helpers ---------- */
  function initialLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (LANGS.indexOf(saved) !== -1) return saved;
    } catch (e) { /* storage blocked */ }
    return 'te';
  }

  function t(key) { return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key; }

  /** Pick the field for the current language, falling back to the other one. */
  function pick(obj, key) {
    if (!obj) return '';
    var other = state.lang === 'te' ? 'en' : 'te';
    return S.cleanText(obj[key + '_' + state.lang]) || S.cleanText(obj[key + '_' + other]) || S.cleanText(obj[key]);
  }

  function parseDate(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(S.cleanText(value));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }

  function formatDate(value) {
    var d = parseDate(value);
    if (!d) return '';
    try {
      return new Intl.DateTimeFormat(state.lang === 'te' ? 'te-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) { return d.toDateString(); }
  }

  function safeCategory(value) {
    var c = S.cleanText(value).toLowerCase();
    return ALLOWED_CATEGORIES.indexOf(c) !== -1 ? c : 'notice';
  }

  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); return node; }

  function image(src, alt) {
    var url = S.safeUrl(src);
    if (!url) return null;
    var img = document.createElement('img');
    img.src = url;
    img.alt = S.cleanText(alt);
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 640;
    img.height = 400;
    return img;
  }

  function externalLink(href, label, className) {
    var url = S.safeUrl(href);
    if (!url) return null;
    var a = el('a', className || 'btn-link', label);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }

  function emptyState(container) { container.appendChild(el('p', 'muted', t('empty'))); }

  function asList(v) { return Array.isArray(v) ? v : []; }

  /* ---------- Renderers ---------- */
  function renderStatic() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach(function (node) { S.safeText(node, t(node.getAttribute('data-i18n'))); });
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === state.lang));
    });
    document.title = state.lang === 'te' ? 'చింతలపాడు గ్రామం (Chintalapadu) – చందర్లపాడు మండలం, ఎన్టీఆర్ జిల్లా' : 'Chintalapadu Village (చింతలపాడు) – Chandarlapadu Mandal, NTR District, AP 521183';
  }

  function renderHero(info) {
    var v = info.village || {};
    S.safeText(document.getElementById('hero-title'), pick(v, 'name') || t('brand'));
    S.safeText(document.getElementById('hero-tagline'), pick(v, 'tagline'));
    var ul = clear(document.getElementById('hero-stats'));
    asList(info.demographics && info.demographics.stats).filter(function (s) { return s.highlight; }).slice(0, 4).forEach(function (s) {
      var li = el('li');
      li.appendChild(el('strong', null, pick(s, 'value')));
      li.appendChild(el('span', null, pick(s, 'label')));
      ul.appendChild(li);
    });
  }

  function renderUpdates(updates) {
    var box = clear(document.getElementById('updates-list'));
    var items = asList(updates.items).slice().sort(function (a, b) {
      return (parseDate(b.date) || 0) - (parseDate(a.date) || 0);
    });
    var photos = photoSet();
    if (!items.length) return emptyState(box);
    items.forEach(function (u) {
      var cat = safeCategory(u.category);
      var card = el('article', 'card');
      var img = image(u.image, pick(u, 'title'));
      if (img) card.appendChild(zoomable(img, photos, u.image, pick(u, 'title'), u.date));
      var body = el('div', 'card-body');
      var meta = el('div', 'card-meta');
      meta.appendChild(el('span', 'badge badge-' + cat, t('cat_' + cat)));
      var time = el('time', null, formatDate(u.date));
      time.dateTime = S.cleanText(u.date);
      meta.appendChild(time);
      body.appendChild(meta);
      body.appendChild(el('h3', null, pick(u, 'title')));
      body.appendChild(el('p', 'pre-line', pick(u, 'description')));
      var link = externalLink(u.link, t('moreInfo'));
      if (link) body.appendChild(link);
      card.appendChild(body);
      box.appendChild(card);
    });
  }

  function renderEvents(events) {
    var box = clear(document.getElementById('events-list'));
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var items = asList(events.items).slice().sort(function (a, b) {
      return (parseDate(a.date) || 0) - (parseDate(b.date) || 0);
    });
    var photos = photoSet();
    if (!items.length) return emptyState(box);
    items.forEach(function (ev) {
      var start = parseDate(ev.date);
      var end = parseDate(ev.end_date) || start;
      var isPast = end && end < today;
      var card = el('article', 'card event-card' + (isPast ? ' is-past' : ''));
      var img = image(ev.image, pick(ev, 'title'));
      if (img) card.appendChild(zoomable(img, photos, ev.image, pick(ev, 'title'), ev.date));
      var body = el('div', 'card-body');
      var meta = el('div', 'card-meta');
      meta.appendChild(el('span', 'badge ' + (isPast ? 'badge-past' : 'badge-upcoming'), t(isPast ? 'past' : 'upcoming')));
      var dateText = formatDate(ev.date);
      if (ev.end_date && ev.end_date !== ev.date) dateText += ' – ' + formatDate(ev.end_date);
      meta.appendChild(el('time', null, dateText));
      body.appendChild(meta);
      body.appendChild(el('h3', null, pick(ev, 'title')));
      body.appendChild(el('p', 'pre-line', pick(ev, 'description')));
      var venue = pick(ev, 'venue');
      if (venue) {
        var vp = el('p', 'venue');
        vp.appendChild(el('strong', null, t('venue') + ': '));
        vp.appendChild(document.createTextNode(venue));
        body.appendChild(vp);
      }
      var schedule = asList(ev.schedule);
      if (schedule.length) {
        var det = el('details', 'schedule');
        det.appendChild(el('summary', null, t('schedule')));
        var ol = el('ol');
        schedule.forEach(function (s) {
          var li = el('li');
          li.appendChild(el('strong', null, pick(s, 'day')));
          li.appendChild(el('span', null, pick(s, 'text')));
          ol.appendChild(li);
        });
        det.appendChild(ol);
        body.appendChild(det);
      }
      card.appendChild(body);
      box.appendChild(card);
    });
  }

  function renderHistory(info) {
    var ol = clear(document.getElementById('history-list'));
    var items = asList(info.history);
    var photos = photoSet();
    if (!items.length) return emptyState(ol);
    items.forEach(function (h) {
      var li = el('li', 'timeline-item');
      var era = pick(h, 'era');
      if (era) li.appendChild(el('span', 'era', era));
      li.appendChild(el('h3', null, pick(h, 'title')));
      var img = image(h.image, pick(h, 'title'));
      if (img) li.appendChild(zoomable(img, photos, h.image, pick(h, 'title'), ''));
      li.appendChild(el('p', 'pre-line', pick(h, 'description')));
      ol.appendChild(li);
    });
  }

  function renderDemographics(info) {
    var d = info.demographics || {};
    var grid = clear(document.getElementById('stats-grid'));
    asList(d.stats).forEach(function (s) {
      var c = el('div', 'stat');
      c.appendChild(el('strong', null, pick(s, 'value')));
      c.appendChild(el('span', null, pick(s, 'label')));
      grid.appendChild(c);
    });
    var vb = clear(document.getElementById('voters-box'));
    var v = d.voters || {};
    [['v_total', v.total], ['v_male', v.male], ['v_female', v.female], ['v_wards', v.wards], ['v_booths', v.polling_stations],
      ['v_updated', v.roll_updated ? formatDate(v.roll_updated) : '']].forEach(function (row) {
      var c = el('div', 'stat stat-small');
      var val = S.cleanText(row[1]);
      c.appendChild(el('strong', val ? null : 'muted', val || t('v_pending')));
      c.appendChild(el('span', null, t(row[0])));
      vb.appendChild(c);
    });
    S.safeText(document.getElementById('demo-note'), pick(d, 'note'));
  }

  function renderLocation(info) {
    var loc = info.location || {};
    var dl = clear(document.getElementById('location-list'));
    asList(loc.facts).forEach(function (f) {
      var row = el('div', 'fact');
      row.appendChild(el('dt', null, pick(f, 'label')));
      row.appendChild(el('dd', null, pick(f, 'value')));
      dl.appendChild(row);
    });
    var ul = clear(document.getElementById('landmarks-list'));
    asList(loc.landmarks).forEach(function (l) {
      var txt = pick(l, 'name');
      var dist = S.cleanText(l.distance);
      ul.appendChild(el('li', null, dist ? txt + ' · ' + dist : txt));
    });
    var lat = parseFloat(loc.lat), lng = parseFloat(loc.lng);
    var frame = document.getElementById('map-frame');
    if (isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      var src = 'https://www.google.com/maps?q=' + lat.toFixed(6) + ',' + lng.toFixed(6) + '&z=14&hl=' + state.lang + '&output=embed';
      if (frame.getAttribute('src') !== src) frame.setAttribute('src', src);
    }
    frame.title = state.lang === 'te' ? 'చింతలపాడు మ్యాప్' : 'Map of Chintalapadu';
  }

  function renderFacilities(info) {
    var items = asList(info.facilities);
    var cats = [];
    items.forEach(function (f) { var c = safeCategory(f.category); if (cats.indexOf(c) === -1) cats.push(c); });

    var filters = clear(document.getElementById('facility-filters'));
    ['all'].concat(cats).forEach(function (c) {
      var b = el('button', 'chip-btn', c === 'all' ? t('all') : t('cat_' + c));
      b.type = 'button';
      b.setAttribute('aria-pressed', String(state.facilityFilter === c));
      b.addEventListener('click', function () { state.facilityFilter = c; renderFacilities(info); });
      filters.appendChild(b);
    });

    var box = clear(document.getElementById('facilities-list'));
    var shown = items.filter(function (f) { return state.facilityFilter === 'all' || safeCategory(f.category) === state.facilityFilter; });
    if (!shown.length) return emptyState(box);
    var photos = photoSet();
    shown.forEach(function (f) {
      var cat = safeCategory(f.category);
      var card = el('article', 'card');
      var img = image(f.image, pick(f, 'title'));
      card.appendChild(img ? zoomable(img, photos, f.image, pick(f, 'title'), '') : el('div', 'img-placeholder img-' + cat, t('cat_' + cat)));
      var body = el('div', 'card-body');
      body.appendChild(el('span', 'badge badge-' + cat, t('cat_' + cat)));
      body.appendChild(el('h3', null, pick(f, 'title')));
      body.appendChild(el('p', 'pre-line', pick(f, 'description')));
      var link = externalLink(f.map_url, '📍 ' + t('viewMap'));
      if (link) body.appendChild(link);
      card.appendChild(body);
      box.appendChild(card);
    });
  }

  function renderAll() {
    renderStatic();
    if (!state.data) return;
    var info = state.data.info;
    renderHero(info);
    renderUpdates(state.data.updates);
    renderEvents(state.data.events);
    renderHistory(info);
    renderDemographics(info);
    renderLocation(info);
    renderFacilities(info);
    renderGallery(state.data.gallery);
  }

  /* ---------- Gallery + slideshow viewer ---------- */
  var gallery = { items: [], index: 0, timer: null, list: [] };

  /** Photo set for one section, filled while its cards render. */
  function photoSet() { return []; }

  /**
   * Make a card image open full-size in the viewer. The whole section's
   * photos are one set, so the user can swipe to the next card's photo.
   */
  function zoomable(img, set, src, caption, date) {
    var i = set.length;
    set.push({ src: S.safeUrl(src), caption: caption, date: date });
    img.classList.add('zoomable');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', (caption ? caption + ' – ' : '') + t('viewPhoto'));
    function open() { openViewer(set, i, false); }
    img.addEventListener('click', open);
    img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    return img;
  }

  function renderGallery(data) {
    var grid = clear(document.getElementById('gallery-grid'));
    gallery.items = asList(data && data.items).filter(function (g) { return S.safeUrl(g.image); })
      .sort(function (a, b) { return (parseDate(b.date) || 0) - (parseDate(a.date) || 0); });
    document.getElementById('gallery-play').hidden = !gallery.items.length;
    if (!gallery.items.length) return emptyState(grid);
    gallery.items.forEach(function (g, i) {
      var btn = el('button', 'gallery-item');
      btn.type = 'button';
      var caption = pick(g, 'caption');
      btn.setAttribute('aria-label', caption || t('photoOf') + ' ' + (i + 1));
      var img = image(g.image, caption);
      img.width = 400; img.height = 300;
      btn.appendChild(img);
      if (caption) btn.appendChild(el('span', 'gallery-cap', caption));
      btn.addEventListener('click', function () { openViewer(galleryList(), i, false); });
      grid.appendChild(btn);
    });
    if (document.getElementById('lightbox').open) showSlide(gallery.index);
  }

  function galleryList() {
    return gallery.items.map(function (g) { return { src: S.safeUrl(g.image), caption: pick(g, 'caption'), date: g.date }; });
  }

  function showSlide(i) {
    var n = gallery.list.length;
    if (!n) return;
    gallery.index = (i + n) % n;
    var g = gallery.list[gallery.index];
    var img = document.getElementById('lb-img');
    img.src = g.src;
    img.alt = g.caption || '';
    var cap = g.caption;
    var date = formatDate(g.date);
    S.safeText(document.getElementById('lb-caption'), [cap, date].filter(Boolean).join(' · '));
    S.safeText(document.getElementById('lb-count'), (gallery.index + 1) + ' / ' + n);
    // Preload the next photo so the slideshow feels instant.
    var next = gallery.list[(gallery.index + 1) % n];
    if (next && n > 1) { var pre = new Image(); pre.src = next.src; }
  }

  function setPlaying(on) {
    clearInterval(gallery.timer);
    if (gallery.list.length < 2) on = false;
    gallery.timer = on ? setInterval(function () { showSlide(gallery.index + 1); }, 4000) : null;
    var b = document.getElementById('lb-play');
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? '❚❚' : '▶';
    b.setAttribute('aria-label', on ? 'Pause' : 'Play');
  }

  function openViewer(list, i, autoplay) {
    var dlg = document.getElementById('lightbox');
    gallery.list = list.filter(function (p) { return p.src; });
    if (!gallery.list.length) return;
    var single = gallery.list.length < 2;
    ['lb-prev', 'lb-next', 'lb-play', 'lb-count'].forEach(function (id) { document.getElementById(id).hidden = single; });
    showSlide(i);
    if (!dlg.open) dlg.showModal();
    setPlaying(!!autoplay);
  }

  function initLightbox() {
    var dlg = document.getElementById('lightbox');
    document.getElementById('gallery-play').addEventListener('click', function () { openViewer(galleryList(), 0, true); });
    document.getElementById('lb-prev').addEventListener('click', function () { setPlaying(false); showSlide(gallery.index - 1); });
    document.getElementById('lb-next').addEventListener('click', function () { setPlaying(false); showSlide(gallery.index + 1); });
    document.getElementById('lb-close').addEventListener('click', function () { dlg.close(); });
    document.getElementById('lb-play').addEventListener('click', function () { setPlaying(!gallery.timer); });
    dlg.addEventListener('close', function () { setPlaying(false); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { setPlaying(false); showSlide(gallery.index + 1); }
      if (e.key === 'ArrowLeft') { setPlaying(false); showSlide(gallery.index - 1); }
    });
    var startX = null;
    dlg.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { setPlaying(false); showSlide(gallery.index + (dx < 0 ? 1 : -1)); }
      startX = null;
    });
  }

  /* ---------- Active menu highlighting ---------- */
  function setActiveNav(id, flash) {
    document.querySelectorAll('.site-nav a').forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (flash) {
      var sec = document.getElementById(id);
      if (sec) { sec.classList.remove('flash'); void sec.offsetWidth; sec.classList.add('flash'); }
    }
  }

  function initScrollSpy() {
    var links = document.querySelectorAll('.site-nav a');
    var sections = [];
    links.forEach(function (a) {
      var s = document.getElementById(a.getAttribute('href').slice(1));
      if (s) sections.push(s);
      a.addEventListener('click', function () { lockUntil = Date.now() + 1200; setActiveNav(s && s.id, true); });
    });
    var lockUntil = 0;
    function update() {

      if (Date.now() < lockUntil) return; // keep the clicked item highlighted while smooth-scrolling
      var line = 140; // just below the sticky header
      var current = null;
      sections.forEach(function (s) { if (s.getBoundingClientRect().top <= line) current = s.id; });
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1].id;
      setActiveNav(current, false);
    }
    // Cheap (8 sections), so run directly; a short throttle avoids work on every pixel.
    var last = 0, trailing = null;
    window.addEventListener('scroll', function () {
      var now = Date.now();
      clearTimeout(trailing);
      if (now - last > 100) { last = now; update(); }
      trailing = setTimeout(update, 120);
    }, { passive: true });
    if (location.hash) setActiveNav(location.hash.slice(1), true); else update();
  }

  /* ---------- Language toggle ---------- */
  function setLang(lang) {
    if (LANGS.indexOf(lang) === -1 || lang === state.lang) return;
    state.lang = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
    renderAll();
  }

  /* ---------- Data loading ---------- */
  function getJSON(path) {
    return fetch(path, { cache: 'no-cache', credentials: 'omit' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return r.json();
    });
  }

  function init() {
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });

    var menuBtn = document.querySelector('.menu-btn');
    var nav = document.getElementById('site-nav');
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });

    renderStatic();

    initLightbox();
    initScrollSpy();

    Promise.all([getJSON('data/site-info.json'), getJSON('data/updates.json'), getJSON('data/events.json'),
      getJSON('data/gallery.json').catch(function () { return { items: [] }; })])
      .then(function (res) {
        state.data = { info: res[0] || {}, updates: res[1] || {}, events: res[2] || {}, gallery: res[3] || {} };
        renderAll();
      })
      .catch(function (err) {
        console.error(err);
        document.getElementById('load-error').hidden = false;
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
