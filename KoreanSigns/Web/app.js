(function () {
  'use strict';
  const D = window.KoreanSignsDomain;
  const CONTENT = JSON.parse(document.getElementById('content-data').textContent);
  const studyById = Object.fromEntries((CONTENT.studyPhotos || []).map(photo => [photo.signId, photo]));
  const ITEMS = CONTENT.items.map(item => {
    const photo = studyById[item.id];
    return photo ? {...item, ...Object.fromEntries(['src', 'image', 'bbox', 'alt', 'source', 'author', 'license', 'licenseUrl'].map(key => [key, photo[key]]))} : item;
  });
  const byId = Object.fromEntries(ITEMS.map(item => [item.id, item]));
  const realLifeItems = CONTENT.koreanRealLife || [];
  const realLifeById = Object.fromEntries(realLifeItems.map(item => [item.id, item]));
  const KEY = 'korean-signs-interactive-design-v1';
  const app = document.getElementById('app'), overlayRoot = document.getElementById('overlay-root');
  const systemReduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paths = {
    verified: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    profile: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="9" r="3"/><path d="M5.5 18c.8-4.7 12.2-4.7 13 0"/>',
    house: '<path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-7h6v7"/>',
    train: '<rect x="5" y="3" width="14" height="15" rx="5"/><path d="M5 10h14M12 3v7M8 18l-2 3m10-3 2 3"/><circle cx="9" cy="14" r=".8"/><circle cx="15" cy="14" r=".8"/>',
    bag: '<path d="M5 8h14l1 13H4zM8 9V6a4 4 0 0 1 8 0v3"/>',
    deck: '<path d="M5 3h14l3 6H2zM4 13h16M5 17h14M6 21h12"/>',
    review: '<path d="M9 3C5 2 3 6 5 8c-4 1-3 7 0 8-1 4 3 7 7 4V5C12 3 10 2 9 3zm6 0c4-1 6 3 4 5 4 1 3 7 0 8 1 4-3 7-7 4M8 8l-2 3m2 2 1 3m7-8 2 3m-2 2-1 3"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>', left: '<path d="M19 12H5m5-5-5 5 5 5"/>', chevron: '<path d="m9 5 7 7-7 7"/>', down: '<path d="m6 9 6 6 6-6"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 12 4 4L19 6"/>', cards: '<rect x="6" y="4" width="14" height="16" rx="3"/><path d="M3 7v12a3 3 0 0 0 3 3h11M10 9h6m-6 4h4"/>', book: '<path d="M12 6c-3-3-7-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2zm0 0v15"/>', settings: '<path d="m10 2-1 3-3 1-3-1-2 4 2 2v2l-2 2 2 4 3-1 3 1 1 3h4l1-3 3-1 3 1 2-4-2-2v-2l2-2-2-4-3 1-3-1-1-3z"/><circle cx="12" cy="12" r="3"/>', sparkle: '<path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>', star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', sound: '<path d="m11 5-5 4H3v6h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>', undo: '<path d="m8 5-5 5 5 5M3 10h10a7 7 0 0 1 7 7"/>', search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>', leaf: '<path d="M20 3C10 1 3 6 4 13c1 7 10 9 14 2 2-4 2-8 2-12zM5 19 16 8"/>', pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>', food: '<path d="M5 3v6m4-6v6M3 6h8m-4 3v12M18 3c-4 4-4 8 1 8V3h-1zm1 8v10"/>', shop: '<path d="M3 9h18l-2-6H5zM4 9v12h16V9M8 21v-7h8v7M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>', route: '<circle cx="6" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M9 5h7a4 4 0 0 1 0 8H8a4 4 0 0 0 0 6h7"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.5"/>', shield: '<path d="M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6z"/><path d="m8 12 3 3 5-6"/>', download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>', smile: '<circle cx="12" cy="12" r="9"/><path d="M8 9v1m8-1v1M8 15q4 4 8 0"/>', refresh: '<path d="M20 8a9 9 0 0 0-15-3L3 8m0-5v5h5m-4 8a9 9 0 0 0 15 3l2-3m0 5v-5h-5"/>', pause: '<path d="M8 4v16M16 4v16"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18z"/>', collection: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7h8M8 11h5m-5 4h8"/>', arrowUp: '<path d="M6 18 18 6M6 6h12v12"/>'
  };
  const icon = (name, cls = '') => `<span class="icon ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name] || paths.sparkle}</svg></span>`;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const countLabel = n => `${n} ${n === 1 ? 'sign' : 'signs'}`;
  const categoryNames = { all: 'All categories', food: 'Food & Cafés', shops: 'Shopping & Services', everyday: 'Essential Signs', travel: 'Transportation' };
  const categoryIcons = { all: 'cards', food: 'food', shops: 'shop', everyday: 'pin', travel: 'route' };
  const routeInfo = { wordsPhrases:['SC-18', 'Words & Phrases'], realLife:['SC-19', 'Korean in Real Life'], realLifeDetail:['SC-20', 'Expression details'], learnMore: ['SC-15', 'Learn More'], fontCollection: ['SC-16', 'My Font Collection'], fontStory: ['SC-17', 'Font Story'], categoryIntro: ['SC-14', 'Category introduction'], welcome: ['SC-01', 'Onboarding'], practice: ['SC-02', 'Practice swiping'], home: ['SC-03', 'Daily learning'], card: ['SC-04', 'Read & swipe'], summary: ['SC-07', 'Session complete'], list: ['SC-08', 'Your collection'], detail: ['SC-09', 'Sign details'], settings: ['SC-10', 'Make it yours'], how: ['SC-11', 'How it works'], research: ['SC-12', 'Research log'], credits: ['ASSETS', 'Photography credits'], blocked: ['SC-13', 'Local storage recovery'] };
  let state, startupError = null;
  const ui = { realLifeCategory:'sign-culture', featureStack: [], featureOriginScroll: 0, fontObservers: [], categoryId: 'travel', onboardingPage: 0, practiceStep: 0, practiceSuccess: false, practiceReturn: 'home', detailId: null, query: '', listFilter: 'all', listScroll: 0, consent: false, overlay: null, overlayFocus: null, loaded: new Set(), photoErrors: new Set(), pendingRating: null, error: null, audioError: null, playing: null, audio: null, drag: null, observer: null, viewerScale: 1, viewerX: 0, viewerY: 0, studyStart: null, liveTimer: null, celebration: false, loading: false };
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : D.initialState();
      if (!state || state.version !== 1 || !state.settings || !state.progress || !Array.isArray(state.sessions) || !Array.isArray(state.ratings) || !Array.isArray(state.events)) throw new Error('Invalid saved progress');
      state.events = state.events.filter(e => Date.parse(e.occurred_at) >= Date.now() - 30 * D.DAY);
      localStorage.setItem(KEY, JSON.stringify(state));
      startupError = null;
      const s = session();
      if (!state.onboarded) state.route = 'welcome';
      else if (s && s.status === 'completed' && state.route === 'summary') state.route = 'summary';
      else if (!(s && s.status === 'active' && state.route === 'card')) state.route = 'home';
    } catch (err) { startupError = err.message; state = D.initialState(); state.route = 'blocked'; }
  }
  const session = () => D.currentSession(state);
  const entry = () => { const s = session(); return s ? s.entries[s.index] : null; };
  const currentItem = () => byId[entry()?.id];
  const seenItems = () => ITEMS.filter(i => state.progress[i.id]);
  function dueText(due, full = false) {
    if (due <= Date.now()) return 'Due now';
    const date = new Date(due), today = new Date(), tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    if (date.toDateString() === today.toDateString()) return full ? `Today, ${time}` : 'Review later today';
    if (date.toDateString() === tomorrow.toDateString()) return full ? `Tomorrow, ${time}` : 'Review tomorrow';
    return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(date.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}) })}${full ? ', ' + time : ''}`;
  }
  function flushActivity(next) {
    if (ui.studyStart !== null) { const s = D.currentSession(next); if (s && s.status === 'active') s.activeMs += Math.max(0, Date.now() - ui.studyStart); ui.studyStart = Date.now(); }
  }
  function updateActivity() { ui.studyStart = !ui.featureStack.length && state.route === 'card' && session()?.status === 'active' && !document.hidden ? Date.now() : null; }
  function change(mutator, success, failure) {
    const next = D.clone(state);
    const previousReward = session()?.rewardShownAt;
    flushActivity(next);
    try {
      mutator(next);
      next.events = next.events.filter(e => Date.parse(e.occurred_at) >= Date.now() - 30 * D.DAY);
      localStorage.setItem(KEY, JSON.stringify(next));
      state = next; ui.error = null; startupError = null;
      if (session()?.rewardShownAt && session().rewardShownAt !== previousReward) ui.celebration = true;
      if (success) success();
      render(); updateActivity();
      return true;
    } catch (err) { ui.error = failure || 'Your change could not be saved. Please try again.'; render(); return false; }
  }
  function navigate(route) {
    stopAudio(); ui.featureStack = []; ui.error = null; ui.pendingRating = null; ui.audioError = null;
    change(next => { if (next.route === 'summary') D.leaveSummary(next); next.route = route; });
  }
  function brand() { return `<div class="app-brand"><span class="brand-symbol" aria-hidden="true">ㄱ</span><span>Korean signs<span class="brand-label">LITTLE EVERYDAY DISCOVERIES</span></span></div>`; }
  function button(text, action, cls = 'primary', attrs = '', iconName) { return `<button class="btn ${cls}" data-action="${action}" ${attrs}>${iconName ? icon(iconName) : ''}${text}</button>`; }
  function tabbar(active) { return `<nav class="tabbar" aria-label="Main navigation">${[['home', 'cards', 'Learn'], ['list', 'collection', 'My signs'], ['settings', 'settings', 'Settings']].map(([route, name, text]) => `<button class="${active === route ? 'active' : ''}" data-action="nav" data-value="${route}" ${active === route ? 'aria-current="page"' : ''}><span class="tab-icon">${icon(name)}</span>${text}</button>`).join('')}</nav>`; }
  function subheader(title, back = 'back', extra = '') { return `<header class="subheader"><button class="icon-button" data-action="${back}" aria-label="Back">${icon('left')}</button><h2>${title}</h2>${extra}</header>`; }
  function notice(message = ui.error) { return message ? `<div class="notice" role="alert">${esc(message)}</div>` : ''; }
  function categoryButton(value, context = 'home', disabled = false) { return `<button class="category-button" data-action="category" data-value="${context}" ${disabled ? 'disabled' : ''}><span class="category-label">Category</span><span class="category-selected">${esc(categoryNames[value])}${icon('down')}</span></button>`; }
  function photo(item, options = {}) {
    const study = options.fill && studyById[item.id];
    if (study) item = {...item, ...study, id:item.id};
    const failed = ui.photoErrors.has(item.id), loaded = ui.loaded.has(item.id);
    return `<div class="photo-frame" data-photo-frame="${item.id}" ${study ? 'data-photo-fit="real-study"' : options.fill ? 'data-photo-fit="contain-safe"' : ''} style="--sign-photo:url('${item.src}')">${failed ? `<div class="photo-error" role="alert">${icon('cards')}<strong>Photo unavailable</strong><span>Try loading this photo again.</span>${button('Retry photo', 'retry-photo', 'secondary small', `data-value="${item.id}"`)}${options.canSkip ? button('Skip photo', 'skip', 'plain small') : ''}</div>` : `<img src="${item.src}" alt="${esc(item.alt)}" data-primary="${item.id}"><span class="target-outline" aria-hidden="true"></span>${!loaded ? '<span class="photo-loading">Loading photo…</span>' : ''}<button class="expand-button" data-action="expand" data-value="${item.id}" ${study ? 'data-variant="study"' : ''} aria-label="Expand photo">${icon('expand')}</button>`}</div>`;
  }
  // Original vector artwork stays crisp and works offline inside the standalone HTML.
  function onboardingArt(page) {
    const storefront = `<rect x="62" y="111" width="222" height="177" rx="15" fill="#FFFFFF" stroke="#CFDAEE" stroke-width="2"/><rect x="75" y="122" width="196" height="49" rx="8" fill="#3C5EBF"/><text x="173" y="155" text-anchor="middle" fill="#FFFFFF" font-size="27" font-weight="750" lang="ko">동네 커피</text><path d="M68 182h210l-13-15H81z" fill="#DCE6FA"/><path d="M68 182v12q13 18 26 0 13 18 26 0 13 18 26 0 13 18 26 0 13 18 26 0 13 18 26 0 13 18 26 0 13 18 28 0v-12" fill="#EAF0FC" stroke="#CFDAEE" stroke-width="2"/><rect x="83" y="210" width="101" height="60" rx="5" fill="#EAF0FC"/><path d="M133 210v60M83 240h101" stroke="#CFDAEE" stroke-width="3"/><path d="m94 222 19-9m-19 22 34-16" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/><rect x="202" y="210" width="59" height="78" rx="5" fill="#DCE6FA"/><rect x="211" y="219" width="41" height="40" rx="3" fill="#F7F9FC"/><circle cx="249" cy="272" r="3" fill="#3C5EBF"/><path d="M49 289h249" stroke="#B9CAE7" stroke-width="3" stroke-linecap="round"/>`;
    const sparkle = (x,y,color) => `<path d="m${x} ${y-9} 2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z" fill="${color}"/>`;
    let art, label;
    if (page === 0) {
      label = 'Illustrated Korean cafe with a Korean sign and its English meaning.';
      art = `<circle cx="174" cy="173" r="129" fill="#EAF0FC"/><circle cx="280" cy="87" r="18" fill="#FBECEF"/>${storefront}<g transform="rotate(-8 77 99)"><rect x="24" y="64" width="109" height="50" rx="15" fill="#FFFFFF" stroke="#D4DFF2" stroke-width="1.5"/><text x="78" y="96" text-anchor="middle" fill="#3C5EBF" font-size="22" font-weight="750" lang="ko">커피</text></g><g transform="rotate(6 267 239)"><rect x="220" y="216" width="106" height="48" rx="14" fill="#FFFFFF" stroke="#D4DFF2" stroke-width="1.5"/><text x="273" y="246" text-anchor="middle" fill="#1E2D46" font-size="19" font-weight="650">Coffee</text></g><circle cx="41" cy="252" r="7" fill="#3F856F"/>${sparkle(298,133,'#3C5EBF')}${sparkle(47,152,'#CC4557')}`;
    } else if (page === 1) {
      label = 'Illustrated pharmacy card. Swipe left for Not yet and right for I know this.';
      art = `<circle cx="174" cy="172" r="127" fill="#EAF0FC"/><g transform="rotate(-9 169 174)"><rect x="79" y="55" width="185" height="252" rx="23" fill="#D7E2F8"/></g><rect x="84" y="48" width="183" height="255" rx="23" fill="#FFFFFF" stroke="#CFDAEE" stroke-width="2"/><rect x="96" y="60" width="159" height="182" rx="15" fill="#EAF5EF"/><path d="M108 221h136" stroke="#C3DDCF" stroke-width="3" stroke-linecap="round"/><rect x="115" y="113" width="121" height="108" rx="7" fill="#FFFFFF"/><rect x="108" y="94" width="135" height="55" rx="8" fill="#3F856F"/><text x="176" y="131" text-anchor="middle" fill="#FFFFFF" font-size="29" font-weight="750" lang="ko">약국</text><rect x="127" y="164" width="37" height="57" rx="4" fill="#EAF0FC"/><rect x="176" y="164" width="47" height="32" rx="4" fill="#EAF0FC"/><path d="M175 74v-12m-6 6h12" stroke="#3F856F" stroke-width="4" stroke-linecap="round"/><text x="108" y="273" fill="#1E2D46" font-size="21" font-weight="750" lang="ko">약국</text><g transform="rotate(-9 57 170)"><rect x="6" y="145" width="105" height="48" rx="14" fill="#FBECEF" stroke="#EFC7CE"/><text x="58" y="175" text-anchor="middle" fill="#AE3548" font-size="16" font-weight="750">Not yet</text></g><g transform="rotate(9 285 200)"><rect x="236" y="178" width="109" height="48" rx="14" fill="#EAF5EF" stroke="#C6DFD2"/><text x="290" y="207" text-anchor="middle" fill="#2D705D" font-size="14" font-weight="750">I know this</text></g><path d="M64 261H23m12-12-12 12 12 12" stroke="#CC4557" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M285 99h41m-12-12 12 12-12 12" stroke="#3F856F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>${sparkle(284,59,'#3C5EBF')}`;
    } else {
      label = 'Illustrated review cards, a review clock and a saved Korean sign collection.';
      art = `<circle cx="174" cy="170" r="129" fill="#EAF0FC"/><path d="M278 111a111 111 0 0 1-62 173M82 262a111 111 0 0 1 14-174" fill="none" stroke="#B3C6ED" stroke-width="3" stroke-dasharray="5 8" stroke-linecap="round"/><g transform="rotate(-10 113 162)"><rect x="42" y="83" width="142" height="172" rx="18" fill="#FFFFFF" stroke="#CFDAEE" stroke-width="2"/><rect x="54" y="95" width="118" height="99" rx="10" fill="#FBECEF"/><rect x="67" y="120" width="92" height="46" rx="6" fill="#CC4557"/><text x="113" y="151" text-anchor="middle" fill="#FFFFFF" font-size="23" font-weight="750" lang="ko">세탁</text><text x="57" y="222" fill="#AE3548" font-size="13" font-weight="700">Not yet</text></g><g transform="rotate(8 225 215)"><rect x="155" y="135" width="142" height="172" rx="18" fill="#FFFFFF" stroke="#CFDAEE" stroke-width="2"/><rect x="167" y="147" width="118" height="99" rx="10" fill="#EAF5EF"/><rect x="180" y="173" width="92" height="46" rx="6" fill="#3F856F"/><text x="226" y="203" text-anchor="middle" fill="#FFFFFF" font-size="23" font-weight="750" lang="ko">세탁</text><text x="170" y="275" fill="#2D705D" font-size="13" font-weight="700">I know this</text><path d="m263 266 5 5 9-10" fill="none" stroke="#3F856F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="255" cy="86" r="37" fill="#3C5EBF"/><circle cx="255" cy="86" r="26" fill="none" stroke="#FFFFFF" stroke-width="2.5"/><path d="M255 70v17l11 7" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>${sparkle(53,282,'#3F856F')}${sparkle(142,55,'#3C5EBF')}`;
    }
    return `<svg class="onboarding-art" viewBox="0 0 350 340" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${art}</svg>`;
  }
  const onboardingPages = [
    { label: 'MEET KOREAN SIGNS', title: 'A little sign.<br>A little more Korean.', description: 'Turn the signs around you into everyday Korean.<br>Read a sign, discover its meaning, make it yours.', note: 'Read some Hangul? You’re ready.', symbol: 'globe' },
    { label: 'READ. RECALL. SWIPE.', title: 'One sign.<br>Two simple swipes.', description: 'Read the highlighted Korean word.<br>Swipe left for <strong>Not yet</strong>, right for <strong>I know this</strong>.', note: 'After Not yet, read the meaning. Swipe again to continue.', symbol: 'cards' },
    { label: 'A LITTLE REVIEW GOES A LONG WAY', title: 'See it again.<br>Remember it longer.', description: 'Not yet? We’ll bring that sign back sooner.<br>Known signs return at longer review intervals.', note: 'Find your learned signs and review times in My signs.', symbol: 'clock' }
  ];
  function welcome() {
    return `<section class="view onboarding-view" aria-label="Welcome to Korean signs">${notice()}<header class="onboarding-header">${brand()}<span class="onboarding-step" aria-hidden="true">${ui.onboardingPage + 1} / 3</span></header><div class="onboarding-viewport" tabindex="0" role="region" aria-roledescription="carousel" aria-label="App introduction. Swipe left for next or right for previous. Arrow keys also work."><div class="onboarding-track" style="transform:translateX(-${ui.onboardingPage * 100}%)">${onboardingPages.map((page, index) => `<section class="onboarding-slide" role="group" aria-roledescription="slide" aria-label="${index + 1} of 3" ${index !== ui.onboardingPage ? 'inert aria-hidden="true"' : ''}><div class="onboarding-illustration">${onboardingArt(index)}</div><div class="onboarding-copy"><p class="onboarding-eyebrow">${page.label}</p><h1>${page.title}</h1><p class="onboarding-description">${page.description}</p><div class="onboarding-note">${icon(page.symbol)}<span>${page.note}</span></div></div></section>`).join('')}</div></div><footer class="onboarding-footer"><div class="onboarding-pagination" role="group" aria-label="Onboarding pages">${onboardingPages.map((page, index) => `<button class="onboarding-dot ${index === ui.onboardingPage ? 'active' : ''}" data-action="onboarding-page" data-value="${index}" aria-label="Page ${index + 1}: ${['Service introduction', 'How to use', 'Review features'][index]}" ${index === ui.onboardingPage ? 'aria-current="step"' : ''}><span aria-hidden="true">${index === ui.onboardingPage ? '●' : '○'}</span></button>`).join('')}</div>${button(ui.onboardingPage === 2 ? 'Start learning' : 'Next', 'onboarding-next', 'primary onboarding-next', '', 'arrow')}<p class="onboarding-footer-note">Your pace. Your progress. No account needed.</p></footer></section>`;
  }
  function showOnboardingPage(index) {
    if (state.route !== 'welcome' || ui.overlay) return;
    const next = Math.max(0, Math.min(2, Number(index)));
    if (!Number.isInteger(next) || next === ui.onboardingPage) return;
    if (ui.drag) ui.drag();
    ui.onboardingPage = next;
    const track = app.querySelector('.onboarding-track');
    if (!track) { render(); return; }
    track.style.transform = `translateX(-${next * 100}%)`;
    track.querySelectorAll('.onboarding-slide').forEach((slide, i) => { slide.inert = i !== next; if (i === next) slide.removeAttribute('aria-hidden'); else slide.setAttribute('aria-hidden', 'true'); });
    app.querySelectorAll('.onboarding-dot').forEach((dot, i) => { dot.classList.toggle('active', i === next); dot.querySelector('span').textContent = i === next ? '●' : '○'; if (i === next) dot.setAttribute('aria-current', 'step'); else dot.removeAttribute('aria-current'); });
    app.querySelector('.onboarding-step').textContent = `${next + 1} / 3`;
    app.querySelector('.onboarding-next').innerHTML = icon('arrow') + (next === 2 ? 'Start learning' : 'Next');
    announce(`Page ${next + 1} of 3. ${['Service introduction', 'How to use', 'Review features'][next]}`);
  }
  function onboardingNext() {
    if (state.route !== 'welcome') return;
    if (ui.onboardingPage < 2) { showOnboardingPage(ui.onboardingPage + 1); return; }
    stopAudio();
    const saved = change(next => { if (!next.onboarded) D.event(next, 'onboarding_completed', { practice_completed: false, introduction_version: '1.5' }); next.onboarded = true; next.route = 'home'; }, null, 'We couldn’t save this step. Please try again.');
    if (saved) start();
  }
  function bindOnboarding() {
    const viewport = app.querySelector('.onboarding-viewport'), track = app.querySelector('.onboarding-track');
    if (!viewport || !track) return;
    let drag = null;
    const reset = () => { if (!drag) return; const pointer = drag.pointer; drag = null; ui.drag = null; try { viewport.releasePointerCapture(pointer); } catch (_) {} track.classList.remove('is-dragging'); track.style.transform = `translateX(-${ui.onboardingPage * 100}%)`; };
    viewport.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || ui.overlay || e.target.closest('button,a')) return;
      const scale = viewport.getBoundingClientRect().width / viewport.clientWidth || 1;
      drag = { x: e.clientX, y: e.clientY, dx: 0, scale, pointer: e.pointerId, active: false }; ui.drag = reset;
      viewport.setPointerCapture(e.pointerId);
    });
    viewport.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.pointer) return;
      drag.dx = (e.clientX - drag.x) / drag.scale;
      const dy = (e.clientY - drag.y) / drag.scale;
      if (!drag.active && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(drag.dx)) { reset(); return; }
      if (!drag.active && Math.abs(drag.dx) > 12 && Math.abs(drag.dx) > Math.abs(dy) * 1.3) { drag.active = true; track.classList.add('is-dragging'); }
      if (!drag.active) return;
      const edge = ui.onboardingPage === 0 && drag.dx > 0 || ui.onboardingPage === 2 && drag.dx < 0;
      const dx = Math.max(-viewport.clientWidth, Math.min(viewport.clientWidth, drag.dx)) * (edge ? .18 : 1);
      if (!state.settings.reduceMotion && !systemReduced.matches) track.style.transform = `translateX(calc(-${ui.onboardingPage * 100}% + ${dx}px))`;
    });
    viewport.addEventListener('pointerup', e => {
      if (!drag || e.pointerId !== drag.pointer) return;
      const step = drag.active && Math.abs(drag.dx) >= Math.max(48, viewport.clientWidth * .18) ? (drag.dx < 0 ? 1 : -1) : 0;
      reset(); if (step) showOnboardingPage(ui.onboardingPage + step);
    });
    viewport.addEventListener('pointercancel', reset); viewport.addEventListener('lostpointercapture', reset);
  }
  function swipeGuide(continuing = false) {
    return continuing ? '<div class="swipe-guide continue-guide"><span>Saved to your learning</span><span>Swipe to continue →</span></div>' : '<div class="swipe-guide" aria-label="Swipe left: Not yet. Swipe right: I know this."><span class="guide-left">← Not yet</span><span class="guide-right">I know this →</span></div>';
  }
  function practice() {
    const item = ui.practiceStep === 0 ? (byId['pharmacy'] || ITEMS[0]) : (byId['convenience-store'] || ITEMS[1]);
    const explanation = ui.practiceSuccess ? `<div class="meaning-body practice-feedback"><span class="explanation-label">${ui.practiceStep === 0 ? 'NOT YET · REVIEW SOONER' : 'I KNOW THIS · NICELY DONE'}</span><h2>${ui.practiceStep === 0 ? esc(item.en) : "You're ready."}</h2><p>${ui.practiceStep === 0 ? 'Unknown signs come back sooner.' : 'Little moments. A little more Korean.'}</p><p class="swipe-continue">${ui.practiceStep === 0 ? 'Swipe again to try the right swipe' : 'Swipe again to start learning'} ${icon('arrow')}</p></div>` : '';
    return `<section class="view swipe-view swipe-only practice-view">${subheader(`Practice ${ui.practiceStep + 1} of 2`, 'practice-exit', '<button class="text-button right-action" data-action="practice-exit">Skip</button>')}<h1 class="practice-heading">${ui.practiceStep === 0 ? 'Not sure? Swipe left.' : 'Know it? Swipe right.'}</h1><div class="learning-scroll">${swipeGuide(ui.practiceSuccess)}${learningPhoto(item, { practice: true, revealed: ui.practiceSuccess, rated: ui.practiceSuccess, explanation })}</div></section>`;
  }
  const homeCategories = {
    travel: { name: 'Transportation', icon: 'train', short: 'Subways, buses & directions', description: "Learn Korean signs you'll see on subways, buses, and at stations.", examples: '출구 · 입구 · 환승 · 승강장 · 버스정류장 · 매표소', hero: 'station-exit' },
    food: { name: 'Food & Cafés', icon: 'food', short: 'Ordering, cafés & menus', description: "Read the signs you'll find in restaurants and cafés, from ordering to takeout.", examples: '식당 · 카페 · 포장 · 주문 · 계산 · 셀프 · 매진', hero: 'takeout' },
    shops: { name: 'Shopping & Services', icon: 'bag', short: 'Shops & everyday services', description: 'Find your way around shops, pharmacies, and everyday services in Korea.', examples: '할인 · 영업중 · 영업종료 · 편의점 · 약국 · 환전 · 무인', hero: 'convenience-store' },
    everyday: { name: 'Essential Signs', icon: 'shield', short: 'Everyday notices & safety', description: 'Recognize useful everyday notices and signs that help you stay safe.', examples: '화장실 · 금연 · 출입금지 · 비상구 · 주의 · 안내소 · 분실물', hero: 'restroom' }
  };
  function activeLearning(category) {
    const current = session();
    if (current?.status === 'active' && (category === undefined || current.category === category)) return current;
    return [...state.sessions].reverse().find(s => s.status === 'active' && (category === undefined || s.category === category)) || null;
  }
  function categoryQueue(category) {
    const available = ITEMS.filter(item => item.category === category), preferred = D.candidates(state, ITEMS, category, Date.now()).queue;
    const chosen = new Set(preferred.map(item => item.id));
    return [...preferred, ...available.filter(item => !chosen.has(item.id))].slice(0, 10);
  }
  function homeNavigation() {
    return `<nav class="tabbar home-tabbar" aria-label="Main navigation"><button class="active" data-action="nav" data-value="home" aria-current="page"><span class="tab-icon">${icon('house')}</span>Home</button><button data-action="home-learn"><span class="tab-icon">${icon('deck')}</span>Learn</button><button data-action="view-signs"><span class="tab-icon">${icon('book')}</span>My Signs</button></nav>`;
  }
  function homeFeatureCards() {
    const rows = [
      ['words-phrases', 'book', 'Words & Phrases', 'Explore words and everyday Korean'],
      ['font-collection', 'sparkle', 'Font Collection', 'Your saved Hangul sign designs']
    ].map(([action, symbol, title, description]) => `<button class="home-feature-row" data-action="${action}"><span class="home-feature-symbol">${icon(symbol)}</span><span class="review-copy"><strong>${esc(title)}</strong><span>${esc(description)}</span></span>${icon('chevron')}</button>`).join('');
    return `<div class="home-feature-menu">${rows}</div>`;
  }
  function home() {
    const active = activeLearning(), queue = D.candidates(state, ITEMS, 'all', Date.now());
    const today = D.studyDay(Date.now(), state.settings.timezone);
    const completedToday = [...state.sessions].reverse().find(s => s.status === 'completed' && D.studyDay(s.completed, state.settings.timezone) === today);
    const total = active ? D.totals(active) : completedToday ? D.totals(completedToday) : { done: 0, total: queue.queue.length };
    const counts = D.collectionCounts(state, ITEMS), seen = counts.seen, known = counts.known;
    const due = counts.review, hasQueue = !!queue.queue.length;
    const hero = byId[active?.entries[active.index]?.id] || byId['convenience-store'] || ITEMS[0];
    return `<section class="view home-view"><div class="view-content home-content"><header class="home-topbar">${brand()}<button class="home-profile" data-action="nav" data-value="settings" aria-label="Profile and settings">${icon('profile')}</button></header>${notice()}<section class="daily-learning"><div class="daily-card-body" style="--sign-photo:url('${hero.src}')" data-photo-frame="${hero.id}" data-photo-fit="real-home"><img src="${hero.src}" alt="${esc(hero.alt)}" data-primary="${hero.id}"><span class="target-outline" hidden aria-hidden="true"></span><div class="daily-photo-progress"><div class="daily-card-heading"><h2>Today's Learning</h2><span>${total.done} / ${total.total} signs</span></div><div class="daily-progress" role="progressbar" aria-label="Today's learning progress" aria-valuenow="${total.done}" aria-valuemin="0" aria-valuemax="${Math.max(1, total.total)}"><span style="width:${total.total ? total.done / total.total * 100 : 0}%"></span></div></div><div class="sr-only"><h3>${active ? 'Keep it going!' : completedToday ? 'Nicely done today!' : 'Your daily discovery.'}</h3><p>${active ? `${total.total - total.done} more signs to complete your session.` : hasQueue ? `${queue.queue.length} signs to build your everyday Korean.` : 'You’re all caught up. Come back for your next review.'}</p></div>${button(active ? 'Continue Learning' : 'Start Learning', 'home-learn', 'primary daily-start', !active && !hasQueue ? 'disabled' : '', 'arrow')}</div></section><button class="home-review" data-action="review-signs"><span class="review-symbol">${icon('review')}</span><span class="review-copy"><strong>Review Your Signs</strong><span>${due ? `${countLabel(due)} ready for practice` : 'No signs to review'}</span></span>${icon('chevron')}</button>${homeFeatureCards()}<section class="home-category-section" aria-labelledby="home-category-heading"><h2 id="home-category-heading">Explore Categories</h2><div class="home-category-grid">${Object.entries(homeCategories).map(([key, category]) => `<button class="home-category-card" data-action="open-category" data-value="${key}"><span class="category-grid-icon">${icon(category.icon)}</span><strong>${category.name}</strong><span>${category.short}</span></button>`).join('')}</div></section><button class="home-collection" data-action="view-signs"><span class="collection-card-heading"><strong>My sign collection</strong>${icon('arrowUp')}</span><span class="collection-card-stats"><span><b>${seen}</b><small>Seen</small></span><span><b>${known}</b><small><i class="collection-known-dot" aria-hidden="true"></i>Know</small></span><span><b>${due}</b><small><i class="collection-review-dot" aria-hidden="true"></i>To review</small></span></span><span class="collection-card-distribution" role="img" aria-label="${known} known, ${due} to review"><span class="distribution-known" style="width:${seen ? known / seen * 100 : 0}%" ${known ? '' : 'hidden'}></span><span class="distribution-review" style="width:${seen ? due / seen * 100 : 0}%" ${due ? '' : 'hidden'}></span></span></button></div>${homeNavigation()}</section>`;
  }
  function categoryPage() {
    const key = ui.categoryId, category = homeCategories[key];
    if (!category) return home();
    const active = activeLearning(key), signs = active ? active.entries.filter(e => !e.skipped).map(e => byId[e.id]).filter(Boolean) : categoryQueue(key);
    const hero = byId[category.hero] || signs[0];
    const heroSrc = key === 'travel' && CONTENT.categoryPhotos?.travel ? CONTENT.categoryPhotos.travel : hero?.src;
    return `<section class="view category-intro-view">${subheader('Category', 'category-back')}<div class="view-content category-intro-content">${notice()}${heroSrc ? `<img class="category-hero-image" src="${heroSrc}" alt="${key === 'travel' ? 'A Korean subway station and direction signs.' : esc(hero.alt)}">` : ''}<h1>${category.name}</h1><p class="category-intro-description">${category.description}</p><div class="category-facts"><span>${icon('deck')}${countLabel(signs.length)}</span><span>${icon('clock')}About ${Math.max(1, Math.ceil(signs.length * .3))} min</span></div><h2>Signs you'll learn</h2><div class="category-sign-preview">${signs.slice(0, 3).map((item, i) => `<div class="category-preview-row"><span class="category-preview-number">${String(i + 1).padStart(2, '0')}</span><div><h3 lang="ko">${esc(item.ko)}</h3><p>${esc(item.en)}</p></div></div>`).join('')}${signs.length > 3 ? `<p class="category-more">+ ${signs.length - 3} more ${signs.length - 3 === 1 ? 'sign' : 'signs'} to discover</p>` : ''}</div><p class="category-vocabulary"><span>Common signs in this category</span><span lang="ko">${category.examples}</span></p></div><div class="bottom-actions category-intro-actions">${button(active ? 'Continue Learning' : 'Start learning', 'category-learn', 'primary', signs.length ? '' : 'disabled', 'arrow')}</div></section>`;
  }
  function openCategory(category) {
    if (!homeCategories[category]) return;
    ui.categoryId = category; navigate('categoryIntro');
  }
  function startHomeLearning() {
    stopAudio();
    const active = activeLearning();
    if (active) { change(next => { next.current = active.id; next.route = 'card'; }, () => focusCard()); return; }
    const queue = D.candidates(state, ITEMS, 'all', Date.now()).queue;
    if (!queue.length) { navigate('home'); return; }
    change(next => { next.category = 'all'; D.createSession(next, queue.map(item => item.id), 'all', Date.now()); }, () => focusCard(), 'Couldn’t start your learning. Please try again.');
  }
  function startCategoryLearning() {
    const category = ui.categoryId;
    if (!homeCategories[category]) return;
    stopAudio();
    const active = activeLearning(category);
    if (active) { change(next => { next.current = active.id; next.route = 'card'; }, () => focusCard()); return; }
    const queue = categoryQueue(category);
    if (!queue.length) return;
    // Keep unfinished decks in sessions so switching categories never discards work.
    change(next => { next.current = null; next.category = category; D.createSession(next, queue.map(item => item.id), category, Date.now()); }, () => focusCard(), 'Couldn’t start this category. Please try again.');
  }
  function sessionHeader(s, compact = false) { const t = D.totals(s);
    if (compact) return `<div class="study-progress-row"><button class="icon-button" data-action="pause" aria-label="Pause session">${icon('left')}</button><div class="session-progress" role="progressbar" aria-label="Signs reviewed" aria-valuenow="${t.done}" aria-valuemin="0" aria-valuemax="${t.total}"><span style="width:${t.total ? t.done / t.total * 100 : 0}%"></span></div><span class="session-count">${t.done}/${t.total}</span><button class="icon-button" data-action="nav" data-value="list" aria-label="My signs">${icon('collection')}</button></div>`;
    return `<header class="subheader session-header"><button class="icon-button" data-action="pause" aria-label="Pause session">${icon('left')}</button><h2><span class="session-logo" aria-hidden="true">ㄱ</span>${s.kind === 'collection-review' ? 'Review signs' : s.kind === 'extra' ? 'Extra review' : 'Korean signs'}</h2><button class="icon-button" data-action="nav" data-value="list" aria-label="My signs">${icon('collection')}</button></header><div class="deck-meta"><span>${esc(categoryNames[s.category])}</span><span class="session-count">${t.done}/${t.total}</span></div><div class="session-progress" role="progressbar" aria-label="Signs reviewed" aria-valuenow="${t.done}" aria-valuemax="${t.total}"><span style="width:${t.total ? t.done / t.total * 100 : 0}%"></span></div>`; }
  function undoButton(text = 'Undo') { return `<button class="undo-button" data-action="undo" ${session()?.undoIndex === null ? 'disabled aria-description="Undo becomes available after a response."' : ''}>${icon('undo')}${text}</button>`; }
  function listenButton(item, cls = 'secondary') { const label = ui.playing === item.id ? 'Stop audio' : 'Listen'; return button(label, 'listen', cls, `data-value="${item.id}" aria-label="${label}" title="${label}"`, ui.playing === item.id ? 'stop' : 'sound'); }
  function learningPhoto(item, options = {}) {
    const { revealed = false, rated = false, practice = false, explanation = '', overlay = '', fill = false } = options;
    const mode = options.mode || (rated ? (practice ? 'practice-next' : 'continue') : practice ? 'practice' : 'rate');
    return `<div class="sign-card swipe-photo-card ${revealed ? 'swipe-revealed meaning-card' : 'swipe-front'}" data-swipe="${mode}" tabindex="0" role="group" aria-label="${rated ? 'Swipe again to continue, or use an arrow key.' : 'Sign photo. Swipe left for Not yet or right for I know this. You can also use the arrow keys.'}">${photo(item, { canSkip: !practice && !rated, fill })}<div class="photo-shade" aria-hidden="true"></div>${overlay}<div class="word-strip"><div class="card-wordline"><h2 lang="ko" tabindex="-1" ${practice ? '' : 'id="target-word"'}>${esc(item.ko)}</h2>${!practice ? listenButton(item, 'photo-listen') : ''}</div>${!revealed ? '<div class="word-hint">Do you know what this sign means?</div>' : ''}</div>${!rated ? '<span class="drag-label left">Not yet</span><span class="drag-label right">I know this</span>' : ''}${explanation ? `<div class="card-explanation">${explanation}</div>` : ''}</div>`;
  }
  function saveError() { return ui.pendingRating ? `<div class="notice save-error" role="alert"><strong>Your response wasn't saved.</strong><br>Please try again.<div class="error-buttons">${button('Retry save', 'retry-save', 'secondary')}${button('Cancel response', 'cancel-save', 'plain')}</div></div>` : notice(); }
  function card() {
    const s = session(), e = entry(), item = currentItem();
    if (!s || !item) return home();
    if (s.status === 'error') return `<section class="view">${sessionHeader(s)}<div class="view-content"><div class="empty-state"><div class="empty-icon">${icon('cards')}</div><h3>No photos could load.</h3><p>Your saved responses are safe.</p>${button('Back to Learn', 'error-home', 'primary')}</div></div></section>`;
    const revealed = e.meaning, rated = e.outcome === 'unknown';
    const total = D.totals(s);
    const explanation = revealed ? `<div class="meaning-body"><span class="explanation-label">${rated ? 'NOT YET · ADDED TO REVIEW' : 'MEANING'}</span><div class="explanation-word" lang="ko">${esc(item.ko)}</div><h2 tabindex="-1" id="meaning-heading">${esc(item.en)}</h2><p class="meaning-context">${esc(item.context)}</p>${learnMoreButton(item.id)}<p class="swipe-continue">${rated ? (total.done === total.total ? 'Swipe again to finish the session' : 'Swipe again for the next sign') : 'Swipe left if unsure. Right if you know.'} ${icon('arrow')}</p></div>` : '';
    return `<section class="view swipe-view swipe-only fullscreen-study ${revealed ? 'is-revealed' : ''}"><div class="learning-scroll">${saveError()}${ui.audioError ? notice(ui.audioError) : ''}${learningPhoto(item, { revealed, rated, explanation, fill: true, overlay: `<div class="study-photo-overlay">${sessionHeader(s, true)}${swipeGuide(rated)}</div>` })}</div></section>`;
  }
  function summary() {
    const s = session(); if (!s) return home();
    const t = D.totals(s), extra = s.kind === 'extra';
    const specs = [['check', 'Recognized without hints', t.known], ['book', 'Recognized after a hint', t.assisted], ['clock', 'Not yet', t.unknown]];
    return `<section class="view"><div class="view-content summary-content"><div class="reward-wrap ${ui.celebration ? 'celebrating' : ''}"><div class="reward-icon">${icon('check')}</div>${[[-63, -28], [64, -25], [-56, 38], [62, 36], [5, -62], [0, 60]].map(([x, y]) => `<span class="reward-spark" style="--x:${x}px;--y:${y}px" aria-hidden="true"></span>`).join('')}</div><h1>Nice work!</h1><p>${extra ? 'Extra review complete' : 'Session complete'}</p><p class="summary-count">${countLabel(t.done)} reviewed${t.skipped ? ` · ${t.skipped} unavailable` : ''}</p><div class="summary-results">${specs.map(([name, label, num]) => `<div class="summary-result">${icon(name)}<span>${label}</span><strong>${num}</strong></div>`).join('')}</div><p class="summary-prompt">${!extra && t.unknown ? (t.unknown === 1 ? 'Try this sign once more?' : `Try these ${t.unknown} signs once more?`) : "You're ready for your next review."}</p>${notice()}</div><div class="bottom-actions summary-bottom">${!extra && t.unknown ? button(`Review ${countLabel(t.unknown)}`, 'extra', 'primary', '', 'refresh') : ''}${button('Back to Learn', 'summary-home', !extra && t.unknown ? 'secondary' : 'primary')}${button('Go to Home', 'nav', 'secondary', 'data-value="home"', 'house')}${undoButton('Undo last response')}</div></section>`;
  }
  const signStatus = item => D.collectionStatus(state, item.id);
  const reviewItems = () => seenItems().filter(item => signStatus(item) === 'review');
  function filteredSigns(category = state.listCategory) {
    const q = ui.query.trim().toLocaleLowerCase();
    return seenItems().filter(item => (category === 'all' || item.category === category) && (ui.listFilter === 'all' || signStatus(item) === ui.listFilter) && (!q || item.ko.toLocaleLowerCase().includes(q) || item.en.toLocaleLowerCase().includes(q))).sort((a, b) => (state.progress[b.id].updated || 0) - (state.progress[a.id].updated || 0) || a.id.localeCompare(b.id));
  }
  function collectionResults() {
    const seen = seenItems(), filtered = filteredSigns();
    if (!seen.length) return `<div class="empty-state"><div class="empty-icon">${icon('collection')}</div><h3>Your collection starts here.</h3><p>Learn your first sign and it will appear here.</p>${button('Start learning', 'home-learn', 'secondary')}</div>`;
    if (!filtered.length) return `<div class="empty-state"><div class="empty-icon">${icon('search')}</div><h3>No matching signs.</h3><p>Try another word, learning status, or category.</p>${button(ui.query ? 'Clear search' : 'Reset filters', ui.query ? 'clear-search' : 'reset-filters', 'secondary')}</div>`;
    return `<div class="collection-list personal-sign-list">${filtered.map(item => { const known = signStatus(item) === 'known'; return `<button class="sign-row" data-action="detail" data-value="${item.id}"><img class="collection-sign-thumbnail" src="${item.src}" alt=""><div class="sign-row-copy"><h3 lang="ko">${esc(item.ko)}</h3><div class="sign-translation">${esc(item.en)}</div><span class="sign-learning-status ${known ? 'is-known' : 'to-review'}">${icon(known ? 'verified' : 'refresh')}${known ? 'Known' : 'To Review'}</span></div>${icon('chevron')}</button>`; }).join('')}</div>`;
  }
  function collectionNavigation() {
    return `<nav class="tabbar collection-tabbar" aria-label="Main navigation"><button data-action="nav" data-value="home"><span class="tab-icon">${icon('house')}</span>Home</button><button data-action="home-learn"><span class="tab-icon">${icon('deck')}</span>Learn</button><button class="active" data-action="view-signs" aria-current="page"><span class="tab-icon">${icon('book')}</span>My Signs</button></nav>`;
  }
  function collection() {
    const counts = D.collectionCounts(state, ITEMS);
    const stats = [['deck', counts.seen, 'Signs Seen', 'seen'], ['verified', counts.known, 'Known', 'known'], ['refresh', counts.review, 'To Review', 'review']];
    return `<section class="view collection-view"><div class="view-content personal-collection-content" id="collection-scroll"><header class="collection-topbar"><div class="app-brand"><span class="brand-symbol" aria-hidden="true">${icon('book')}</span><span>Korean signs</span></div><button class="icon-button" data-action="nav" data-value="settings" aria-label="Settings">${icon('settings')}</button></header><div class="personal-collection-head"><h1>My Signs</h1><p>Your personal Korean sign collection</p></div>${notice()}<section class="collection-stats" aria-label="Your learning at a glance">${stats.map(([symbol, count, label, style]) => `<div class="collection-stat stat-${style}"><span class="collection-stat-icon">${icon(symbol)}</span><strong>${count}</strong><span class="collection-stat-label">${label}</span></div>`).join('')}</section><section class="collection-review" aria-labelledby="collection-review-heading"><div class="collection-review-heading">${icon(counts.review ? 'refresh' : 'verified')}<div><h2 id="collection-review-heading">${counts.review ? 'Ready to practice?' : 'You’re all caught up!'}</h2><p>${counts.review ? `${countLabel(counts.review)} ${counts.review === 1 ? 'needs' : 'need'} another look` : 'No signs to review. Keep discovering Korean.'}</p></div></div>${button('Review Signs', 'collection-review', 'primary', counts.review ? '' : 'disabled', 'arrow')}</section><section class="collection-library" aria-labelledby="collection-library-heading"><h2 id="collection-library-heading">My collection</h2><div class="collection-status-filters" role="group" aria-label="Filter by learning status">${[['all', 'All'], ['known', 'Known'], ['review', 'To Review']].map(([key, label]) => `<button class="${ui.listFilter === key ? 'active' : ''}" data-action="list-filter" data-value="${key}" aria-pressed="${ui.listFilter === key}">${label}</button>`).join('')}</div><button class="collection-category-filter" data-action="category" data-value="list" aria-label="Filter by category: ${esc(categoryNames[state.listCategory])}" aria-haspopup="dialog"><span>${esc(categoryNames[state.listCategory])}</span>${icon('down')}</button><div class="search-wrap collection-search">${icon('search')}<input type="search" id="sign-search" placeholder="Search Korean or English" aria-label="Search Korean or English" value="${esc(ui.query)}" autocomplete="off"><button class="clear-search" data-action="clear-search" aria-label="Clear search" ${!ui.query ? 'hidden' : ''}>${icon('close')}</button></div><div id="collection-results" aria-live="polite" aria-atomic="true">${collectionResults()}</div></section></div>${collectionNavigation()}</section>`;
  }
  function startCollectionReview() {
    if (state.route !== 'list' || ui.overlay) return;
    const ids = [...new Set(reviewItems().map(item => item.id))];
    if (!ids.length) return;
    stopAudio();
    const saved = [...state.sessions].reverse().find(s => s.kind === 'collection-review' && s.status === 'active');
    const pending = saved?.entries.filter((e, i) => !e.skipped && (!e.outcome || i === saved.index && e.outcome === 'unknown')).map(e => e.id) || [];
    const canResume = saved && pending.length === ids.length && pending.every(id => ids.includes(id));
    change(next => {
      if (canResume) { next.current = saved.id; next.route = 'card'; return; }
      // Replace only an outdated review queue; all responses and other decks stay saved.
      next.sessions.filter(s => s.kind === 'collection-review' && s.status === 'active').forEach(s => { s.status = 'abandoned'; s.undoIndex = null; D.event(next, 'session_abandoned', { session_id: s.id, kind: s.kind, reason: 'review_queue_refreshed', done: D.totals(s).done }); });
      next.current = null;
      D.createSession(next, ids, 'all', Date.now(), 'collection-review');
    }, () => { ui.pendingRating = null; focusCard(); }, 'Couldn’t start your review. Your progress is safe. Please try again.');
  }
  const extendedById = Object.fromEntries((CONTENT.learnMore || []).map(data => [data.signId, data]));
  // Keep learning, lettering crops and design notes tied to the same photograph.
  function learningVisual(item) {
    return item && studyById[item.id] ? {...item, ...studyById[item.id], id:item.id} : item;
  }
  function learningExtension(id) {
    const data = extendedById[id], photo = studyById[id];
    return data && photo?.fontStory ? {...data, fontStory:photo.fontStory, fontStyleTags:photo.fontStyleTags || data.fontStyleTags} : data;
  }
  const savedFontStyles = () => (Array.isArray(state.fontStyles) ? state.fontStyles : []).filter((saved, index, all) => byId[saved.signId] && all.findIndex(record => record.signId === saved.signId) === index);
  const fontIsSaved = id => savedFontStyles().some(saved => saved.signId === id);
  function learnMoreButton(id) { return button('Learn More', 'learn-more', 'primary learn-more-button', `data-value="${esc(id)}"`, 'book'); }
  function rememberFeatureScroll() {
    const top = ui.featureStack[ui.featureStack.length - 1];
    if (top) top.scroll = app.querySelector('.extension-content')?.scrollTop || 0;
  }
  function openFeature(route, id) {
    if (route === 'realLifeDetail' ? !realLifeById[id] : id && !byId[id]) return;
    stopAudio(); rememberFeatureScroll();
    if (!ui.featureStack.length) ui.featureOriginScroll = app.querySelector('.view-content,.learning-scroll')?.scrollTop || 0;
    ui.featureStack.push({ route, id, scroll: 0 }); ui.studyStart = null;
    render();
    const title = {fontCollection:'My Font Collection', wordsPhrases:'Words & Phrases', realLife:'Korean in Real Life'}[route];
    announce(title || (route === 'realLifeDetail' ? `${realLifeById[id].ko}. Korean in Real Life` : `${byId[id].ko}. ${route === 'fontStory' ? 'Font Story' : 'Learn More'}`));
  }
  function featureBack() {
    if (!ui.featureStack.length) return;
    ui.featureStack.pop(); render({ restoreScroll: state.route === 'list' }); updateActivity();
    requestAnimationFrame(() => { const area = app.querySelector(ui.featureStack.length ? '.extension-content' : '.view-content,.learning-scroll'); if (area) area.scrollTop = ui.featureStack.length ? ui.featureStack[ui.featureStack.length - 1].scroll : ui.featureOriginScroll; });
  }
  const realLifeCategories = [
    {id:'sign-culture', title:'Sign Culture', icon:'shop', description:'Understand the words behind everyday signs.'},
    {id:'shortcuts', title:'Korean Shortcuts', icon:'food', description:'Get to know café shorthand and casual chat.'}
  ];
  function languageTabs(active) {
    return `<nav class="language-tabs" aria-label="Words and culture"><button data-action="words-phrases" ${active === 'words' ? 'aria-current="page"' : ''}>Words &amp; Phrases</button><button data-action="real-life" ${active === 'real' ? 'aria-current="page"' : ''}>Korean in Real Life</button></nav>`;
  }
  function showWordsPhrases() {
    const index = ui.featureStack.findIndex(view => view.route === 'wordsPhrases');
    if (index < 0) { openFeature('wordsPhrases'); return; }
    rememberFeatureScroll(); ui.featureStack.splice(index + 1); render();
  }
  function showRealLife() {
    if (ui.featureStack.at(-1)?.route === 'realLife') return;
    if (!ui.featureStack.some(view => view.route === 'wordsPhrases')) openFeature('wordsPhrases');
    openFeature('realLife');
  }
  function chooseRealLifeCategory(id) {
    if (!realLifeCategories.some(category => category.id === id) || ui.featureStack.at(-1)?.route !== 'realLife') return;
    ui.realLifeCategory = id; ui.featureStack.at(-1).scroll = 0; render();
  }
  function wordsPhrasesScreen() {
    return `<section class="view extension-view">${subheader('Words &amp; Phrases', 'feature-back')}<div class="view-content extension-content">${languageTabs('words')}<p class="extension-intro">Words and useful phrases from your signs.</p><div class="real-life-list">${ITEMS.map(item => {
      const phrase = extendedById[item.id]?.travelPhrases?.[0];
      return `<button class="real-life-row words-phrase-row" data-action="learn-more" data-value="${item.id}"><span class="real-life-row-copy"><strong lang="ko">${esc(item.ko)}</strong><span class="real-life-meaning">${esc(item.en)}</span>${phrase ? `<span class="words-phrase-preview" lang="ko">${esc(phrase.ko)}</span>` : ''}</span>${icon('chevron')}</button>`;
    }).join('')}</div></div></section>`;
  }
  function realLifeScreen() {
    const selected = ui.realLifeCategory || 'sign-culture';
    const category = realLifeCategories.find(category => category.id === selected) || realLifeCategories[0];
    const entries = realLifeItems.filter(item => item.category === category.id);
    return `<section class="view extension-view">${subheader('Korean in Real Life', 'feature-back')}<div class="view-content extension-content">${languageTabs('real')}<p class="extension-intro">Small expressions. A little more local understanding.</p><div class="real-life-categories" role="group" aria-label="Learning category">${realLifeCategories.map(group => `<button class="real-life-category ${group.id === category.id ? 'active' : ''}" data-action="real-life-category" data-value="${group.id}" aria-pressed="${group.id === category.id}">${icon(group.icon)}<strong>${group.title}</strong><span>${realLifeItems.filter(item => item.category === group.id).length} expressions</span></button>`).join('')}</div><section class="extension-section" aria-labelledby="real-life-heading"><div class="extension-section-title">${icon(category.icon)}<h2 id="real-life-heading">${category.title}</h2></div><p class="extension-intro">${category.description}</p><div class="real-life-list">${entries.map(item => `<button class="real-life-row" data-action="real-life-detail" data-value="${item.id}"><span class="real-life-row-copy"><strong lang="ko">${esc(item.ko)}</strong><span class="real-life-meaning">${esc(item.en)}</span><span class="real-life-usage">${esc(item.usageLabel)}</span></span>${icon('chevron')}</button>`).join('') || '<p class="extension-empty-copy">More expressions are on the way.</p>'}</div></section></div></section>`;
  }
  function realLifeDetailScreen() {
    const item = realLifeById[ui.featureStack.at(-1)?.id];
    if (!item) return `<section class="view extension-view">${subheader('Korean in Real Life', 'feature-back')}<div class="view-content extension-content"><p class="extension-empty-copy">This expression is not available.</p></div></section>`;
    const shortcut = item.category === 'shortcuts';
    return `<section class="view extension-view">${subheader(shortcut ? 'Korean Shortcuts' : 'Sign Culture', 'feature-back')}<div class="view-content extension-content"><article class="real-life-detail-card"><div class="real-life-detail-word"><h1 lang="ko">${esc(item.ko)}</h1><p class="phrase-pronunciation">${esc(item.romanization)}</p><h2>${esc(item.en)}</h2></div><div class="real-life-badges"><span>${esc(item.expressionType)}</span><span>${esc(item.usageLabel)}</span></div>${shortcut ? `<section class="real-life-detail-section"><h3>Full expression</h3><p lang="ko" class="real-life-original">${esc(item.original)}</p></section>` : ''}<section class="real-life-detail-section"><h3>Where you’ll see or hear it</h3><p>${esc(item.situation)}</p></section><section class="real-life-detail-section"><h3>${shortcut ? 'In conversation' : 'Try saying'}</h3><div class="travel-phrases"><article class="travel-phrase featured-phrase"><h3 lang="ko">${esc(item.example.ko)}</h3><p class="phrase-pronunciation" lang="en" aria-label="Korean pronunciation">${esc(item.example.romanization)}</p><p>${esc(item.example.en)}</p></article></div></section><section class="real-life-detail-section real-life-culture-tip"><div class="extension-section-title">${icon('sparkle')}<h3>Culture Tip</h3></div><p>${esc(item.cultureTip)}</p></section></article></div></section>`;
  }
  function toggleFontStyle(id) {
    if (!byId[id] || !extendedById[id]?.fontStory) return;
    rememberFeatureScroll();
    const saved = fontIsSaved(id);
    change(next => {
      const existing = Array.isArray(next.fontStyles) ? next.fontStyles : [];
      next.fontStyles = saved ? existing.filter(record => record.signId !== id) : [...existing.filter(record => record.signId !== id), { signId: id, savedAt: Date.now() }];
    }, () => announce(saved ? 'Font style removed.' : 'Font style saved.'), 'Couldn’t save your font collection. Your learning progress is unchanged.');
  }
  function fontLetterPreview(item, compact = false, stageClass = 'font-letter-stage') {
    item = learningVisual(item);
    const stage = `<div class="${stageClass}" data-font-crop="${item.id}" data-crop-inset="${compact ? 6 : 12}"><div class="font-letter-window"><img src="${item.src}" alt="Original Korean lettering: ${esc(item.ko)}"></div></div>`;
    return compact ? stage : `<figure class="font-letter-figure">${stage}<figcaption>Lettering from this sign · <span lang="ko">${esc(item.ko)}</span></figcaption></figure>`;
  }
  function fontStoryBody(item, data, compact = false) {
    if (!data?.fontStory) return '<p class="extension-empty-copy">A design story for this sign is not available yet.</p>';
    const story = data.fontStory, saved = fontIsSaved(item.id);
    if (compact) return `<div class="font-story-layout">${fontLetterPreview(item, true)}<div class="font-story-copy"><div class="font-style-tags">${data.fontStyleTags.map(tag => `<span>${esc(tag)}</span>`).join('')}</div><h3 class="font-style-title">${esc(story.styleName)}</h3><p class="extension-body">${esc(story.summary || story.features)}</p></div></div><p class="font-style-disclaimer">Visual style only. Exact typeface unverified.</p>${button(saved ? 'Saved · Remove Font Style' : 'Save Font Style', 'font-save', saved ? 'secondary' : 'primary', `data-value="${item.id}" aria-pressed="${saved}"`, saved ? 'check' : 'plus')}`;
    return `${fontLetterPreview(item)}<h3 class="font-style-title">${esc(story.styleName)}</h3><p class="extension-body">${esc(story.features)}</p><div class="font-style-tags">${data.fontStyleTags.map(tag => `<span>${esc(tag)}</span>`).join('')}</div><p class="extension-body">${esc(story.description)}</p><p class="font-style-disclaimer">Visual description only. The exact typeface has not been verified.</p>${button(saved ? 'Saved · Remove Font Style' : 'Save Font Style', 'font-save', saved ? 'secondary' : 'primary', `data-value="${item.id}" aria-pressed="${saved}"`, saved ? 'check' : 'plus')}`;
  }
  function learnMoreScreen() {
    const id = ui.featureStack[ui.featureStack.length - 1]?.id, item = learningVisual(byId[id]), data = learningExtension(id);
    if (!item) return `<section class="view">${subheader('Learn More', 'feature-back')}<div class="view-content extension-content">${notice('This sign is not available.')}</div></section>`;
    return `<section class="view extension-view">${subheader('Learn More', 'feature-back')}<div class="view-content extension-content">${notice()}<div class="extension-sign-header">${fontLetterPreview(item, true, 'extension-sign-photo')}<div class="extension-sign-copy"><h1 lang="ko">${esc(item.ko)}</h1><h2>${esc(item.en)}</h2><p>${esc(item.context)}</p></div></div>${data ? `<section class="extension-section"><div class="extension-section-title">${icon('globe')}<h2>Travel Korean</h2></div><div class="travel-phrases">${data.travelPhrases.map((phrase, index) => `<article class="travel-phrase ${index === 0 ? 'featured-phrase' : ''}">${index === 0 ? '<span class="extension-kicker">TRY SAYING</span>' : ''}<h3 lang="ko">${esc(phrase.ko)}</h3>${phrase.romanization ? `<p class="phrase-pronunciation" lang="en" aria-label="Korean pronunciation">${esc(phrase.romanization)}</p>` : ''}<p>${esc(phrase.en)}</p></article>`).join('')}</div></section><section class="extension-section"><div class="extension-section-title">${icon('book')}<h2>Related Words</h2></div><div class="related-word-list">${data.relatedWords.map(word => `<div><div class="related-word-label"><strong lang="ko">${esc(word.ko)}</strong>${word.romanization ? ` <small lang="en" aria-label="Korean pronunciation">${esc(word.romanization)}</small>` : ''}</div><span>${esc(word.en)}</span></div>`).join('')}</div></section><section class="extension-section"><div class="extension-section-title">${icon('sparkle')}<h2>Font Story</h2></div><div class="font-story-panel">${fontStoryBody(item, data, true)}</div></section>` : '<div class="empty-state"><div class="empty-icon">' + icon('book') + '</div><h3>More to discover soon.</h3><p>Extended learning for this sign is not available yet. Your saved response and review schedule are unchanged.</p></div>'}</div></section>`;
  }
  function fontCollectionScreen() {
    const saved = savedFontStyles().sort((a, b) => b.savedAt - a.savedAt);
    return `<section class="view extension-view">${subheader('My Font Collection', 'feature-back')}<div class="view-content extension-content">${notice()}<p class="extension-intro">A collection of Hangul sign designs you saved.</p>${saved.length ? `<div class="font-card-list">${saved.map(record => { const item = learningVisual(byId[record.signId]), data = learningExtension(item.id); return `<article class="font-style-card"><button class="font-card-open" data-action="font-story" data-value="${item.id}">${fontLetterPreview(item, true)}<div class="font-card-copy"><span lang="ko">${esc(item.ko)}</span><h2>${esc(data?.fontStory?.styleName || 'Sign lettering')}</h2><div class="font-style-tags">${(data?.fontStyleTags || []).map(tag => `<span>${esc(tag)}</span>`).join('')}</div></div></button><button class="text-button font-remove" data-action="font-save" data-value="${item.id}" aria-label="Remove ${esc(item.ko)} from Font Collection">Remove</button></article>`; }).join('')}</div>` : `<div class="empty-state"><div class="empty-icon">${icon('sparkle')}</div><h3>Your style collection<br>starts here.</h3><p>Open Learn More on a sign and choose Save Font Style to keep its lettering here.</p></div>`}</div></section>`;
  }
  function fontStoryScreen() {
    const id = ui.featureStack[ui.featureStack.length - 1]?.id, item = learningVisual(byId[id]);
    return `<section class="view extension-view">${subheader('Font Story', 'feature-back')}<div class="view-content extension-content">${notice()}${item ? `<div class="extension-word"><h1 lang="ko">${esc(item.ko)}</h1><p>${esc(item.en)}</p></div><section class="extension-section">${fontStoryBody(item, learningExtension(id))}</section>` : '<p>This sign is not available.</p>'}</div></section>`;
  }
  function bindFontPreviews() {
    app.querySelectorAll('[data-font-crop]').forEach(stage => {
      const img = stage.querySelector('img'), item = learningVisual(byId[stage.dataset.fontCrop]);
      const position = () => {
        if (!img?.naturalWidth || !item) return;
        const b = item.bbox, cropW = img.naturalWidth * b.width, cropH = img.naturalHeight * b.height;
        const inset = Number(stage.dataset.cropInset) || 12;
        const scale = Math.min(Math.max(1, stage.clientWidth - inset * 2) / cropW, Math.max(1, stage.clientHeight - inset * 2) / cropH);
        const frame = stage.querySelector('.font-letter-window');
        frame.style.width = `${cropW * scale}px`; frame.style.height = `${cropH * scale}px`;
        img.style.cssText = `width:${img.naturalWidth * scale}px;height:${img.naturalHeight * scale}px;left:${-b.x * img.naturalWidth * scale}px;top:${-b.y * img.naturalHeight * scale}px`;
      };
      img?.addEventListener('load', position); if (img?.complete) position();
      const observer = new ResizeObserver(position); observer.observe(stage); ui.fontObservers.push(observer);
    });
  }
  function detail() {
    const item = byId[ui.detailId], p = item && state.progress[item.id]; if (!item || !p) return collection();
    return `<section class="view">${subheader('Sign details', 'detail-back')}<div class="view-content compact"><div class="detail-photo">${photo(item)}</div><h1 class="detail-word" lang="ko">${esc(item.ko)}</h1><h2 class="detail-meaning">${esc(item.en)}</h2><p class="detail-context">${esc(item.context)}</p>${learnMoreButton(item.id)}<div class="detail-listen">${listenButton(item)}</div>${ui.audioError ? notice(ui.audioError) : ''}<div class="detail-progress"><strong>${p.stage < 2 ? 'Review again' : p.stage < 4 ? 'Getting familiar' : 'Recognized often'}</strong><p>${p.due <= Date.now() ? 'Due now' : `Next review: ${esc(dueText(p.due, true))}`}</p></div><p class="reference-note">Looking at this sign doesn't change<br>your review schedule.</p><button class="photo-credit-link" data-action="photo-credit" data-value="${item.id}">${icon('info', 'inline-icon')}Photo credit</button></div></section>`;
  }
  function switchRow(name, setting, description = '') {
    const effective = setting === 'reduceMotion' ? state.settings.reduceMotion || systemReduced.matches : state.settings[setting];
    return `<button class="settings-row" data-action="toggle" data-value="${setting}" role="switch" aria-checked="${effective}" aria-label="${name}" ${setting === 'reduceMotion' && systemReduced.matches ? 'disabled' : ''}><span><span class="setting-name">${name}</span>${description ? `<span class="setting-description" style="display:block">${description}</span>` : ''}</span><span class="switch ${effective ? 'on' : ''}" aria-hidden="true"></span></button>`;
  }
  function settings() { return `<section class="view"><div class="view-content">${brand()}<div class="settings-header"><h1>Make it yours.</h1><p>Little details. Your own pace.</p></div>${notice()}<section class="settings-group"><h2 class="settings-group-label">Interaction</h2><div class="settings-card">${switchRow('Interaction sounds', 'sound')}${switchRow('Haptics', 'haptics')}${switchRow('Reduce motion', 'reduceMotion', systemReduced.matches ? 'Enabled by your device settings.' : '')}</div></section><section class="settings-group"><h2 class="settings-group-label">Learning</h2><div class="settings-card"><button class="settings-row" data-action="preview" data-value="welcome"><span class="setting-name">App introduction</span><span class="setting-value">${icon('chevron')}</span></button><button class="settings-row" data-action="nav" data-value="how"><span class="setting-name">How it works</span><span class="setting-value">${icon('chevron')}</span></button><div class="settings-row"><span><span class="setting-name">Study time zone</span><span class="setting-description" style="display:block">Study days use the time zone set when you first opened the app.</span></span><span class="setting-value">${esc(state.settings.timezone)}</span></div><div class="settings-row"><span class="setting-name">Explanation language</span><span class="setting-value">English</span></div></div></section><section class="settings-group"><h2 class="settings-group-label">Research</h2><div class="settings-card"><button class="settings-row" data-action="nav" data-value="research"><span class="setting-name">Research log</span><span class="setting-value">${state.settings.research ? 'On' : 'Off'}${icon('chevron')}</span></button></div></section><section class="settings-group"><h2 class="settings-group-label">On this device</h2><p class="data-description">Progress is saved on this device.<br>Moving to another device won't transfer it automatically.</p><div class="settings-card"><button class="settings-row" data-action="credits"><span class="setting-name">Photography credits</span><span class="setting-value">${icon('chevron')}</span></button><button class="settings-row destructive" data-action="reset-dialog"><span class="setting-name">Reset local data</span>${icon('refresh')}</button></div></section><div class="settings-footer"><span>Works offline</span><span>Design v1.5</span></div></div>${tabbar('settings')}</section>`; }
  function how() { const blocks = [['Read the sign.', "Try to recall what the words mean and where you'd use them."], ['Not yet ←', 'Swipe left to see the meaning and review it sooner.'], ['I know this →', 'Swipe right when you understand the meaning. Signs you recognize return less often.'], ['Use help when you need it.', "Listen to the pronunciation when you need it. After a hint, we'll review the sign again within a day."]]; return `<section class="view">${subheader('How it works', 'settings-back')}<div class="view-content compact">${blocks.map(([h, p], index) => `<div class="how-block"><span class="how-num">0${index + 1}</span><div><h3>${h}</h3><p>${p}</p></div></div>`).join('')}<p class="reference-note">After Not yet, read the meaning and swipe again to continue.</p></div><div class="bottom-actions">${button('Practice swiping', 'practice-how', 'primary', '', 'arrow')}</div></section>`; }
  function research() {
    const on = state.settings.research;
    const info = `<div class="research-info"><h3>What the log records</h3><ul><li>Session activity and swipe responses</li><li>Meaning and pronunciation hints</li><li>App error codes</li></ul><p>Stored on this device for up to 30 days.<br>Nothing is sent automatically.</p><p style="margin-top:12px">No name, location, recordings or device advertising ID.</p></div>`;
    return `<section class="view">${subheader('Research log', 'settings-back')}<div class="view-content compact"><div class="research-hero">${icon('shield')}</div><h1 class="research-title">Help us understand<br>how the app is used.</h1><p class="research-subtitle">Optional. Learning works without this log.</p>${notice()}${on ? `<div class="research-state"><span class="pill">${icon('check')}Research log is on</span><div class="count">${state.events.length}</div><p>events stored<br>Recording since ${esc(new Date(state.settings.consentAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))}</p></div><p class="research-info">Export only when you choose. Exported copies stay with the recipient you select.</p><div class="research-actions">${button('Export log', 'export', 'primary', `${state.events.length ? '' : 'disabled'}`, 'download')}${!state.events.length ? '<p class="reference-note">No events to export yet.</p>' : ''}${button('Turn off and delete log', 'research-off-dialog', 'plain')}</div>${info}` : `${info}<label class="consent-label"><input type="checkbox" id="research-consent" ${ui.consent ? 'checked' : ''}><span>I agree to record a research log on this device.</span></label><div class="research-actions">${button('Enable research log', 'research-on', 'primary', `${ui.consent ? '' : 'disabled'}`)}</div>`}</div></section>`;
  }
  function credits() { const originals = ITEMS.filter((item, index, all) => all.findIndex(i => i.image === item.image) === index); const unique = originals.concat(Object.values(studyById).filter(photo => !originals.some(item => item.source === photo.source)).map(photo => ({...photo, ko:byId[photo.signId].ko}))); return `<section class="view">${subheader('Photography credits', 'settings-back')}<div class="view-content compact"><p class="credits-intro">Real signs, photographed in Korea.<br>Thank you to the photographers who made these images available.</p><div class="credits-list">${unique.map(i => `<div class="credit-item"><strong>${esc(i.ko)} · ${esc(i.author)}</strong><span>${esc(i.license)} · photograph, unmodified</span><br><a href="${esc(i.source)}" target="_blank" rel="noopener noreferrer">Original photograph ↗</a>${i.licenseUrl ? ` · <a href="${esc(i.licenseUrl)}" target="_blank" rel="noopener noreferrer">License ↗</a>` : ''}</div>`).join('')}</div><p class="reference-note">Pronunciation in this design is a synthetic Korean voice,<br>embedded for offline playback.</p></div></section>`; }
  function blocked() { return `<section class="view"><div class="view-content"><div class="empty-state"><div class="empty-icon">${icon('shield')}</div><h3>We couldn't open<br>your progress.</h3><p>Your progress hasn't been reset.<br>Try opening it again.</p>${notice()}${button('Try again', 'reload-storage', 'primary')}${button('Reset local data', 'reset-dialog', 'plain')}</div></div></section>`; }
  const views = { wordsPhrases:wordsPhrasesScreen, realLife:realLifeScreen, realLifeDetail:realLifeDetailScreen, learnMore: learnMoreScreen, fontCollection: fontCollectionScreen, fontStory: fontStoryScreen, categoryIntro: categoryPage, welcome, practice, home, card, summary, list: collection, detail, settings, how, research, credits, blocked };
  function render(options = {}) {
    ui.fontObservers.forEach(observer => observer.disconnect()); ui.fontObservers = [];
    if (ui.observer) ui.observer.disconnect();
    if (ui.liveTimer) clearTimeout(ui.liveTimer);
    const route = ui.featureStack[ui.featureStack.length - 1]?.route || state.route;
    const photoScreen = route === 'card' && !!studyById[currentItem()?.id] && session()?.status !== 'error';
    app.closest('.device')?.classList.toggle('study-fullscreen', photoScreen);
    window.KoreanSignsNative?.appearance(photoScreen);
    document.body.classList.toggle('reduce-motion', state.settings.reduceMotion || systemReduced.matches);
    app.innerHTML = (views[route] || home)();
    let [code, description] = routeInfo[route] || routeInfo.home;
    if (route === 'card' && entry()?.meaning) { code = 'SC-05'; description = entry().outcome ? 'Added to review' : 'Meaning shown'; }
    document.getElementById('screen-code').textContent = code;
    document.getElementById('screen-description').textContent = description;
    document.getElementById('asset-count').textContent = ITEMS.length;
    document.querySelectorAll('.screen-links button').forEach(b => b.classList.toggle('active', b.dataset.value === (route === 'summary' ? 'card' : route)));
    bindPhotos(); bindFontPreviews(); bindSwipe(); bindOnboarding(); bindInputs(); renderOverlay();
    if (ui.featureStack.length) { const top = ui.featureStack[ui.featureStack.length - 1]; const body = app.querySelector('.extension-content'); if (body) body.scrollTop = top.scroll; }
    if (route === 'list') document.getElementById('collection-scroll').scrollTop = options.restoreScroll ? ui.listScroll : 0;
    if (options.focus && document.getElementById(options.focus)) document.getElementById(options.focus).focus({ preventScroll: true });
    if (route === 'home' || route === 'list' || route === 'detail') {
      const future = Object.values(state.progress).map(p => p.due).filter(due => due > Date.now()).sort((a, b) => a - b);
      if (future.length) ui.liveTimer = setTimeout(() => render({ restoreScroll: route === 'list' }), Math.min(2147483647, Math.max(500, future[0] - Date.now() + 100)));
    }
    ui.celebration = false;
  }
  function toast(message) { const el = document.getElementById('toast'); el.textContent = message; el.classList.add('visible'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('visible'), 3000); }
  function announce(message) { document.getElementById('announcer').textContent = ''; setTimeout(() => { document.getElementById('announcer').textContent = message; }, 20); }
  function bindPhotos() {
    ui.observer = new ResizeObserver(() => placeOutlines());
    app.querySelectorAll('[data-primary]').forEach(img => {
      const id = img.dataset.primary;
      const loaded = () => { ui.loaded.add(id); ui.photoErrors.delete(id); img.closest('.photo-frame')?.querySelector('.photo-loading')?.remove(); if (state.route === 'card' && currentItem()?.id === id && !ui.pendingRating) app.querySelectorAll('[data-requires-photo]').forEach(b => b.disabled = false); placeOutlines(); };
      img.addEventListener('load', loaded, { once: true });
      img.addEventListener('error', () => { if (!ui.photoErrors.has(id)) { ui.photoErrors.add(id); render(); } }, { once: true });
      if (img.complete && img.naturalWidth) loaded();
      ui.observer.observe(img.parentElement);
    });
    app.querySelectorAll('.study-photo-overlay,.fullscreen-study .word-strip,.fullscreen-study .card-explanation').forEach(el => ui.observer.observe(el));
    placeOutlines();
  }
  function placeOutlines() {
    document.querySelectorAll('[data-photo-frame]').forEach(frame => {
      const item = byId[frame.dataset.photoFrame], img = frame.querySelector('img'), outline = frame.querySelector('.target-outline');
      if (!item?.bbox || !img?.naturalWidth || !outline) return;
      if (['real-study', 'real-home'].includes(frame.dataset.photoFit) && studyById[item.id]) {
        const p = studyById[item.id], b = p.bbox;
        const home = frame.dataset.photoFit === 'real-home';
        // Keep the complete target inside the area between progress and word controls.
        // Wide authentic signs may need a smaller foreground image over the photo backdrop.
        const W = frame.clientWidth, H = frame.clientHeight, inset = 12;
        const safeTop = home ? Math.min(86, H * .4) : Math.min(160, H * .25);
        const safeBottom = H - (home ? Math.min(53, H * .23) : Math.min(130, H * .2));
        const preferred = Math.max(W / img.naturalWidth, H / img.naturalHeight) * (home ? p.homeZoom || p.zoom : p.zoom);
        const scale = Math.min(preferred, (W - inset * 2) / (b.width * img.naturalWidth), (safeBottom - safeTop) / (b.height * img.naturalHeight));
        const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
        const fitPosition = (desired, targetMin, targetMax, coverMin, coverMax) => {
          const low = Math.max(targetMin, coverMin), high = Math.min(targetMax, coverMax);
          return low <= high ? Math.max(low, Math.min(high, desired)) : Math.max(targetMin, Math.min(targetMax, desired));
        };
        const left = fitPosition(W / 2 - (b.x + b.width / 2) * w, inset - b.x * w, W - inset - (b.x + b.width) * w, W - w, 0);
        const imageTop = fitPosition(H * (home ? .5 : p.targetY || .42) - (b.y + b.height / 2) * h, safeTop - b.y * h, safeBottom - (b.y + b.height) * h, H - h, 0);
        Object.assign(img.style, {width:`${w}px`,height:`${h}px`,left:`${left}px`,top:`${imageTop}px`});
        outline.style.cssText = `left:${left + b.x * w}px;top:${imageTop + b.y * h}px;width:${b.width * w}px;height:${b.height * h}px`;
        return;
      }
      let top = 0, bottom = frame.clientHeight;
      const safeFit = frame.dataset.photoFit === 'contain-safe';
      if (safeFit) {
        const card = frame.closest('.swipe-photo-card'), header = card?.querySelector('.study-photo-overlay');
        const expand = frame.querySelector('.expand-button'), words = card?.querySelector('.word-strip'), explanation = card?.querySelector('.card-explanation');
        top = Math.max(header?.offsetHeight || 0, expand ? expand.offsetTop + expand.offsetHeight : 0) + 12;
        if (explanation) {
          bottom = Math.min(bottom, explanation.offsetTop - 12);
          if (words) top = Math.max(top, words.offsetTop + words.offsetHeight + 12);
        } else if (words) bottom = Math.min(bottom, words.offsetTop - 12);
        top = Math.min(top, frame.clientHeight - 1); bottom = Math.max(top + 1, bottom);
      }
      const scale = Math.min(frame.clientWidth / img.naturalWidth, (bottom - top) / img.naturalHeight);
      const w = img.naturalWidth * scale, h = img.naturalHeight * scale, b = item.bbox;
      const left = (frame.clientWidth - w) / 2, imageTop = top + (bottom - top - h) / 2;
      if (safeFit) Object.assign(img.style, {width:`${w}px`,height:`${h}px`,left:`${left}px`,top:`${imageTop}px`});
      outline.style.cssText = `left:${left + b.x * w}px;top:${imageTop + b.y * h}px;width:${b.width * w}px;height:${b.height * h}px`;
    });
  }
  function bindInputs() {
    const search = document.getElementById('sign-search');
    if (search) { search.addEventListener('input', () => { ui.query = search.value; document.getElementById('collection-results').innerHTML = collectionResults(); const clear = app.querySelector('.clear-search'); clear.hidden = !ui.query; }); search.addEventListener('keydown', e => { if (e.key === 'Enter') search.blur(); }); document.getElementById('collection-scroll').addEventListener('scroll', e => ui.listScroll = e.target.scrollTop); }
    const consent = document.getElementById('research-consent'); if (consent) consent.addEventListener('change', () => { ui.consent = consent.checked; app.querySelector('[data-action="research-on"]').disabled = !ui.consent; });
  }
  function bindSwipe() {
    const cardEl = app.querySelector('[data-swipe]');
    if (!cardEl || cardEl.dataset.swipe === 'none') return;
    let drag = null;
    const reset = () => { if (!drag) return; cardEl.classList.remove('dragging'); cardEl.classList.add('returning'); cardEl.style.transform = ''; cardEl.querySelectorAll('.drag-label').forEach(l => l.style.display = 'none'); try { cardEl.releasePointerCapture(drag.pointer); } catch (_) {} drag = null; ui.drag = null; };
    cardEl.addEventListener('pointerdown', e => {
      if (!e.isPrimary) { reset(); return; }
      if (e.button !== 0 || e.target.closest('button') || ui.pendingRating) return;
      const rect = app.getBoundingClientRect(), scale = rect.width / app.clientWidth || 1;
      if (e.clientX - rect.left < 24 * scale || rect.right - e.clientX < 24 * scale) return;
      drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, scale, pointer: e.pointerId, active: false };
      ui.drag = reset;
      cardEl.setPointerCapture(e.pointerId);
    });
    cardEl.addEventListener('pointermove', e => {
      if (!drag || drag.pointer !== e.pointerId) return;
      drag.dx = (e.clientX - drag.x) / drag.scale; drag.dy = (e.clientY - drag.y) / drag.scale;
      if (!drag.active && Math.abs(drag.dy) > 12 && Math.abs(drag.dy) > Math.abs(drag.dx)) { reset(); return; }
      if (!drag.active && Math.abs(drag.dx) >= 12 && Math.abs(drag.dx) > 1.5 * Math.abs(drag.dy)) { drag.active = true; cardEl.classList.add('dragging'); cardEl.classList.remove('returning'); }
      if (!drag.active) return;
      cardEl.style.transform = state.settings.reduceMotion || systemReduced.matches ? '' : `translateX(${drag.dx}px) rotate(${Math.max(-6, Math.min(6, drag.dx / 25))}deg)`;
      const left = cardEl.querySelector('.drag-label.left'), right = cardEl.querySelector('.drag-label.right');
      if (left) left.style.display = drag.dx < -10 ? 'block' : 'none';
      if (right) right.style.display = drag.dx > 10 ? 'block' : 'none';
      const label = drag.dx > 0 ? right : left;
      if (label) label.style.opacity = String(Math.min(1, Math.abs(drag.dx) / (cardEl.offsetWidth * .25)));
    });
    cardEl.addEventListener('pointerup', e => {
      if (!drag || e.pointerId !== drag.pointer) return;
      const direction = drag.dx > 0 ? 'right' : 'left', confirm = drag.active && Math.abs(drag.dx) >= cardEl.offsetWidth * .25;
      const mode = cardEl.dataset.swipe;
      reset(); if (confirm) handleSwipe(mode, direction);
    });
    cardEl.addEventListener('pointercancel', reset); cardEl.addEventListener('lostpointercapture', reset);
  }
  function continuePractice() {
    if (!ui.practiceSuccess) return;
    if (ui.practiceStep === 0) { ui.practiceStep = 1; ui.practiceSuccess = false; render(); }
    else finishPractice();
  }
  function handleSwipe(mode, direction) {
    if (ui.pendingRating || ui.overlay) return;
    if (mode === 'practice') practiceRate(direction);
    else if (mode === 'practice-next') continuePractice();
    else if (mode === 'continue') next();
    else if (mode === 'rate') rate(direction);
  }
  function focusCard() { requestAnimationFrame(() => { const el = document.getElementById(entry()?.meaning ? 'meaning-heading' : 'target-word'); if (el) el.focus({ preventScroll: true }); }); }
  function start() {
    if (session()?.status === 'active') { navigate('card'); return; }
    const preview = D.candidates(state, ITEMS, state.category, Date.now()); if (!preview.queue.length) { render(); return; }
    stopAudio();
    change(next => D.createSession(next, preview.queue.map(i => i.id), next.category, Date.now()), () => { focusCard(); announce('New session. Read the highlighted Korean word.'); }, "Couldn't start a session. Try again.");
  }
  function prepareReward(next) { const s = D.currentSession(next); if (s?.status === 'completed' && !s.rewardShownAt) s.rewardShownAt = Date.now(); }
  function rate(direction) {
    const e = entry(), item = currentItem(); if (!e || e.outcome || !ui.loaded.has(item.id) || ui.photoErrors.has(item.id)) return;
    stopAudio();
    const ok = change(next => { D.rate(next, direction, Date.now()); prepareReward(next); }, () => { ui.pendingRating = null; feedback(); focusCard(); announce(direction === 'left' ? 'Added to review. Meaning shown.' : 'Response saved.'); }, "Your response wasn't saved. Please try again.");
    if (!ok) { ui.pendingRating = { direction, pid: e.pid }; render(); }
  }
  function feedback() {
    if (state.settings.haptics) {
      if (window.KoreanSignsNative) window.KoreanSignsNative.haptic();
      else if (navigator.vibrate) navigator.vibrate(15);
    }
    if (state.settings.sound) { try { const ctx = new (window.AudioContext || window.webkitAudioContext)(), osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = 'sine'; osc.frequency.value = 680; gain.gain.setValueAtTime(.035, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .1); osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + .1); osc.onended = () => ctx.close(); } catch (_) {} }
  }
  function next() { stopAudio(); change(value => { const s = D.currentSession(value); if (!s || !s.entries[s.index].outcome) return; D.advance(value, s, Date.now()); prepareReward(value); }, () => { focusCard(); }, "Couldn't finish this step. Try again."); }
  function undo() { stopAudio(); const changed = change(next => D.undo(next, Date.now()), () => { ui.pendingRating = null; toast('Response undone'); focusCard(); }, "Couldn't undo that response. Try again."); if (changed) announce('Response undone. Previously shown hints are kept.'); }
  function stopAudio() { if (ui.audio) { ui.audio.pause(); ui.audio.currentTime = 0; } ui.audio = null; ui.playing = null; }
  function refreshAudioButtons() { app.querySelectorAll('[data-action="listen"]').forEach(b => { const id = b.dataset.value, label = ui.playing === id ? 'Stop audio' : 'Listen'; b.innerHTML = icon(ui.playing === id ? 'stop' : 'sound') + label; b.setAttribute('aria-label', label); b.title = label; }); }
  async function listen(id) {
    if (ui.playing === id) { stopAudio(); refreshAudioButtons(); return; }
    stopAudio(); ui.audioError = null;
    const item = byId[id];
    if (state.route === 'card' && entry()?.id === id) { const ok = change(next => { const s = D.currentSession(next), e = s.entries[s.index]; if (!e.audio) { e.audio = true; D.event(next, 'hint_used', { session_id: s.id, presentation_id: e.pid, hint_type: 'audio' }); } }); if (!ok) return; }
    try {
      const audio = new Audio(item.audio); ui.audio = audio; ui.playing = id;
      audio.onended = () => { if (ui.audio === audio) { ui.playing = null; ui.audio = null; refreshAudioButtons(); } };
      audio.onerror = () => { if (ui.audio === audio) { stopAudio(); ui.audioError = 'Audio is unavailable. You can keep learning.'; render(); } };
      refreshAudioButtons(); await audio.play();
    } catch (_) { stopAudio(); ui.audioError = 'Audio is unavailable. You can keep learning.'; render(); }
  }
  function practiceRate(direction) { const expected = ui.practiceStep === 0 ? 'left' : 'right'; if (direction !== expected) { toast(`Try the ${expected} swipe.`); return; } ui.practiceSuccess = true; render(); announce(ui.practiceStep === 0 ? "That's it. Unknown signs come back sooner." : "You're ready."); }
  function beginPractice(returnTo) { stopAudio(); ui.practiceStep = 0; ui.practiceSuccess = false; ui.practiceReturn = returnTo; change(next => next.route = 'practice'); }
  function finishPractice() { const route = ui.practiceReturn; change(next => { if (!next.onboarded) D.event(next, 'onboarding_completed', { practice_completed: ui.practiceStep === 1 && ui.practiceSuccess }); next.onboarded = true; next.route = route; }); }
  function openOverlay(type, value) { ui.overlayFocus = document.activeElement; ui.overlay = { type, value }; renderOverlay(); setTimeout(() => overlayRoot.querySelector('[tabindex="-1"]')?.focus(), 0); }
  function closeOverlay() {
    const focus = ui.overlayFocus, action = focus?.dataset?.action;
    ui.overlay = null; ui.overlayFocus = null; renderOverlay(); app.removeAttribute('inert');
    requestAnimationFrame(() => {
      if (ui.overlay) return;
      const target = focus?.isConnected ? focus : action ? app.querySelector(`[data-action="${action}"]`) : null;
      const fallback = app.querySelector('h1,h2');
      if (target && !target.disabled) target.focus();
      else if (fallback) { fallback.tabIndex = -1; fallback.focus({ preventScroll: true }); }
    });
  }
  function refreshViewer(action) {
    renderOverlay();
    const control = overlayRoot.querySelector(`[data-action="${action}"]`);
    (control && !control.disabled ? control : overlayRoot.querySelector('#viewer-title'))?.focus();
  }
  function sheet(title, body, actions) { return `<div class="overlay-backdrop" data-action="dismiss-overlay"><section class="bottom-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="sheet-head"><h2 id="sheet-title" tabindex="-1">${title}</h2><button class="icon-button" data-action="close-overlay" aria-label="Close">${icon('close')}</button></div>${body ? `<div class="sheet-body">${body}</div>` : ''}${actions || ''}${ui.error ? `<div class="notice dialog-error" role="alert">${esc(ui.error)}</div>` : ''}</section></div>`; }
  function renderOverlay() {
    const o = ui.overlay;
    if (!o) { overlayRoot.innerHTML = ''; app.removeAttribute('inert'); return; }
    app.setAttribute('inert', '');
    let html = '';
    if (o.type === 'category') {
      const selected = o.value === 'list' ? state.listCategory : state.category;
      html = sheet('Choose a category', '', `<div class="category-options">${Object.keys(categoryNames).map(key => { const n = o.value === 'list' ? filteredSigns(key).length : D.candidates(state, ITEMS, key, Date.now()).due.length + D.candidates(state, ITEMS, key, Date.now()).fresh.length; return `<button class="${selected === key ? 'selected' : ''}" data-action="choose-category" data-value="${key}" data-context="${o.value}"><span class="cat-symbol">${icon(categoryIcons[key])}</span>${esc(categoryNames[key])}<span class="cat-count">${n}</span>${selected === key ? icon('check', 'selected-check') : '<span style="width:18px"></span>'}</button>`; }).join('')}</div>`);
    } else if (o.type === 'end') {
      const done = D.totals(session()).done;
      html = sheet('End this session?', done ? `Your ${done} saved responses will stay. Signs you haven't reviewed will be available in a new session.` : 'You can start a new session with another category.', `<div class="sheet-actions">${button('Keep session', 'close-overlay', 'secondary')}${button('End session', 'end-confirm', 'primary')}</div>`);
    } else if (o.type === 'reset') html = sheet('Reset all local data?', "This deletes your learning progress, saved session, settings and research log from this device. Your sign photos stay in the app. This can't be undone.", `<div class="sheet-actions">${button('Cancel', 'close-overlay', 'secondary')}${button('Reset data', 'reset-confirm', 'danger')}</div>`);
    else if (o.type === 'research-off') html = sheet('Turn off the research log?', "The log on this device will be deleted. Your learning progress will stay. Copies you've already exported can't be removed by the app.", `<div class="sheet-actions">${button('Cancel', 'close-overlay', 'secondary')}${button('Turn off and delete', 'research-off', 'danger')}</div>`);
    else if (o.type === 'photo-credit') { const item = byId[o.value]; html = sheet('Photo credit', `<strong>${esc(item.author)}</strong><br>${esc(item.license)} · source thumbnail, unmodified<br><a href="${esc(item.source)}" target="_blank" rel="noopener noreferrer">Original photograph ↗</a><br><a href="${esc(item.licenseUrl)}" target="_blank" rel="noopener noreferrer">License ↗</a>`); }
    else if (o.type === 'viewer') {
      const original = byId[o.value], item = ui.viewerVariant === 'study' && studyById[o.value] ? {...original, ...studyById[o.value]} : original;
      html = `<section class="viewer" role="dialog" aria-modal="true" aria-labelledby="viewer-title"><header class="subheader"><button class="icon-button" data-action="close-overlay" aria-label="Close photo">${icon('close')}</button><h2 id="viewer-title" tabindex="-1" lang="ko">${esc(item.ko)}</h2></header><div class="viewer-body"><div class="viewer-image-wrapper" style="transform:translate(${ui.viewerX}px,${ui.viewerY}px) scale(${ui.viewerScale})"><img src="${item.src}" alt="${esc(item.alt)}"></div></div><div class="viewer-controls"><button data-action="zoom-out" aria-label="Zoom out" ${ui.viewerScale <= 1 ? 'disabled' : ''}>${icon('minus')}</button><span class="viewer-scale">${ui.viewerScale}×</span><button data-action="zoom-in" aria-label="Zoom in" ${ui.viewerScale >= 3 ? 'disabled' : ''}>${icon('plus')}</button><button class="viewer-reset" data-action="zoom-reset">Reset</button></div></section>`;
    }
    overlayRoot.innerHTML = html;
    if (o.type === 'viewer') bindViewer();
  }
  function bindViewer() {
    const body = overlayRoot.querySelector('.viewer-body'), wrapper = overlayRoot.querySelector('.viewer-image-wrapper');
    let drag = null;
    body.addEventListener('pointerdown', e => { if (ui.viewerScale <= 1 || !e.isPrimary) return; drag = { x: e.clientX, y: e.clientY, initialX: ui.viewerX, initialY: ui.viewerY, scale: body.getBoundingClientRect().width / body.clientWidth || 1 }; body.setPointerCapture(e.pointerId); });
    body.addEventListener('pointermove', e => { if (!drag) return; const maxX = body.clientWidth * (ui.viewerScale - 1) / 2, maxY = body.clientHeight * (ui.viewerScale - 1) / 2; ui.viewerX = Math.max(-maxX, Math.min(maxX, drag.initialX + (e.clientX - drag.x) / drag.scale)); ui.viewerY = Math.max(-maxY, Math.min(maxY, drag.initialY + (e.clientY - drag.y) / drag.scale)); wrapper.style.transform = `translate(${ui.viewerX}px,${ui.viewerY}px) scale(${ui.viewerScale})`; });
    body.addEventListener('pointerup', () => drag = null); body.addEventListener('pointercancel', () => drag = null);
  }
  async function exportLog() {
    if (ui.exporting || !state.settings.research || !state.events.length) return;
    ui.exporting = true;
    const exportButton = app.querySelector('[data-action="export"]');
    if (exportButton) { exportButton.disabled = true; exportButton.setAttribute('aria-busy', 'true'); exportButton.textContent = 'Preparing log…'; }
    const data = { schema_version: 1, exported_at: new Date().toISOString(), prototype_version: '1.5', learning_timezone: state.settings.timezone, events: state.events };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), filename = 'korean-signs-research-log.json';
    try {
      const file = new File([blob], filename, { type: blob.type });
      if (window.KoreanSignsNative) { await window.KoreanSignsNative.exportFile(filename, JSON.stringify(data, null, 2)); toast('Share sheet opened'); }
      else if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Korean signs research log' }); toast('Share sheet opened'); }
      else { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast('Log prepared for download'); }
    } catch (err) { if (err.name !== 'AbortError') ui.error = "Couldn't prepare the log. Try again."; }
    finally { ui.exporting = false; if (state.route === 'research') render(); }
  }
  function loadDemo() {
    stopAudio(); const next = D.initialState(); next.onboarded = true; next.route = 'home';
    ITEMS.slice(0, Math.min(6, ITEMS.length)).forEach((item, index) => { const at = Date.now() - (index % 4 + 1) * D.DAY, outcome = index === 2 ? 'unknown' : index === 3 ? 'assisted' : 'known'; const p = D.nextProgress(null, outcome, at, next.settings.timezone); p.stage = index < 3 ? 1 : 2; p.due = Date.now() + (index < 3 ? -1000 * (index + 1) : D.DAY * (index - 2)); next.progress[item.id] = p; next.ratings.push({ id: D.uid(), itemId: item.id, outcome, time: at, day: D.studyDay(at, next.settings.timezone), reverted: null }); });
    try { localStorage.setItem(KEY, JSON.stringify(next)); state = next; ui.error = null; ui.overlay = null; render(); toast('Sample returning-learner progress loaded'); updateActivity(); } catch (_) { ui.error = "Couldn't load the sample progress."; render(); }
  }
  function preview(value) { if (value === 'welcome') { ui.onboardingPage = 0; navigate('welcome'); return; } if (value === 'card') { if (session()?.status === 'completed') navigate('summary'); else start(); return; } navigate(value); }
  const actions = {
    'learn-more': b => openFeature('learnMore', b.dataset.value), 'font-collection': () => openFeature('fontCollection'), 'font-story': b => openFeature('fontStory', b.dataset.value), 'font-save': b => toggleFontStyle(b.dataset.value), 'feature-back': featureBack,
    nav: b => navigate(b.dataset.value), preview: b => preview(b.dataset.value), start, resume: () => { navigate('card'); focusCard(); },
    'home-learn': startHomeLearning, 'open-category': b => openCategory(b.dataset.value), 'category-learn': startCategoryLearning, 'category-back': () => navigate('home'),
    'collection-review': startCollectionReview,
    'words-phrases': showWordsPhrases, 'real-life': showRealLife, 'real-life-category': b => chooseRealLifeCategory(b.dataset.value), 'real-life-detail': b => openFeature('realLifeDetail', b.dataset.value),
    'review-signs': () => { ui.listFilter = 'review'; ui.query = ''; change(next => { next.listCategory = 'all'; next.route = 'list'; }); },
    'view-signs': () => { ui.listFilter = 'all'; ui.query = ''; navigate('list'); },
    'practice-start': () => beginPractice('home'), 'practice-how': () => beginPractice('how'), 'practice-exit': finishPractice, 'practice-rate': b => practiceRate(b.dataset.value),
    'practice-next': continuePractice,
    'onboarding-next': onboardingNext, 'onboarding-page': b => showOnboardingPage(b.dataset.value),
    'onboard-skip': () => { ui.practiceReturn = 'home'; finishPractice(); },
    rate: b => rate(b.dataset.value), next, undo,
    meaning: () => { change(next => { const s = D.currentSession(next), e = s.entries[s.index]; e.meaning = true; D.event(next, 'hint_used', { session_id: s.id, presentation_id: e.pid, hint_type: 'meaning' }); }, () => { focusCard(); announce('Meaning shown. No response saved yet.'); }); },
    listen: b => listen(b.dataset.value), pause: () => { if (ui.drag) ui.drag(); navigate('home'); toast('Session saved'); },
    'summary-home': () => navigate('home'),
    extra: () => { stopAudio(); change(next => { const parent = D.currentSession(next); const ids = parent.entries.filter(e => e.outcome === 'unknown' && !e.skipped).map(e => e.id); D.createSession(next, ids, parent.category, Date.now(), 'extra', parent.id); }, () => focusCard()); },
    category: b => openOverlay('category', b.dataset.value),
    'choose-category': b => { const context = b.dataset.context; change(next => { next[context === 'list' ? 'listCategory' : 'category'] = b.dataset.value; }, () => closeOverlay()); },
    'end-dialog': () => openOverlay('end'), 'end-confirm': () => { stopAudio(); change(next => D.abandon(next, Date.now()), () => closeOverlay(), "Couldn't end the session. Try again."); },
    'reset-dialog': () => { ui.error = null; openOverlay('reset'); },
    'reset-confirm': () => { stopAudio(); const fresh = D.initialState(); try { localStorage.setItem(KEY, JSON.stringify(fresh)); state = fresh; startupError = null; ui.error = null; ui.query = ''; ui.listFilter = 'all'; ui.consent = false; ui.pendingRating = null; closeOverlay(); render(); updateActivity(); } catch (_) { ui.error = "Couldn't reset your data. Try again."; renderOverlay(); } },
    'research-off-dialog': () => openOverlay('research-off'),
    'research-on': () => { if (!ui.consent) return; change(next => { next.settings.research = true; next.settings.consentAt = Date.now(); next.settings.consentId = D.uid(); next.events = []; }, () => toast('Research log enabled')); },
    'research-off': () => change(next => { next.settings.research = false; next.settings.consentAt = null; next.settings.consentId = null; next.events = []; }, () => { ui.consent = false; closeOverlay(); toast('Research log deleted'); }, "Couldn't delete the log. Try again."), export: exportLog,
    toggle: b => { const setting = b.dataset.value; if (setting === 'reduceMotion' && systemReduced.matches) return; change(next => next.settings[setting] = !next.settings[setting], null, "Couldn't save this setting. Try again."); },
    'detail': b => { ui.listScroll = document.getElementById('collection-scroll').scrollTop; ui.detailId = b.dataset.value; navigate('detail'); change(next => D.event(next, 'reference_view', { item_id: ui.detailId })); },
    'detail-back': () => { stopAudio(); change(next => next.route = 'list', () => requestAnimationFrame(() => { const scroll = document.getElementById('collection-scroll'); if (scroll) scroll.scrollTop = ui.listScroll; })); },
    'settings-back': () => navigate('settings'), back: () => navigate('home'),
    'list-filter': b => { if (!['all', 'known', 'review'].includes(b.dataset.value)) return; ui.listFilter = b.dataset.value; render(); },
    'clear-search': () => { ui.query = ''; render(); document.getElementById('sign-search')?.focus(); },
    'reset-filters': () => { ui.query = ''; ui.listFilter = 'all'; change(next => next.listCategory = 'all'); },
    expand: b => { ui.viewerVariant = b.dataset.variant; ui.viewerScale = 1; ui.viewerX = 0; ui.viewerY = 0; openOverlay('viewer', b.dataset.value); },
    'zoom-in': () => { const scales = [1, 1.5, 2, 3]; ui.viewerScale = scales[Math.min(3, scales.indexOf(ui.viewerScale) + 1)]; refreshViewer('zoom-in'); },
    'zoom-out': () => { const scales = [1, 1.5, 2, 3]; ui.viewerScale = scales[Math.max(0, scales.indexOf(ui.viewerScale) - 1)]; ui.viewerX = 0; ui.viewerY = 0; refreshViewer('zoom-out'); },
    'zoom-reset': () => { ui.viewerScale = 1; ui.viewerX = 0; ui.viewerY = 0; refreshViewer('zoom-reset'); },
    'close-overlay': closeOverlay, 'dismiss-overlay': (b, event) => { if (event.target === b) closeOverlay(); },
    credits: () => navigate('credits'), 'photo-credit': b => openOverlay('photo-credit', b.dataset.value), demo: loadDemo,
    'reload-storage': () => { load(); render(); },
    'retry-photo': b => { ui.photoErrors.delete(b.dataset.value); ui.loaded.delete(b.dataset.value); render(); },
    skip: () => { stopAudio(); change(next => { D.skip(next, Date.now()); prepareReward(next); }); },
    'error-home': () => { change(next => { D.leaveSummary(next); next.route = 'home'; }); },
    'retry-save': () => { if (ui.pendingRating && ui.pendingRating.pid === entry()?.pid) rate(ui.pendingRating.direction); },
    'cancel-save': () => { ui.pendingRating = null; ui.error = null; render(); }
  };
  document.addEventListener('click', event => { const b = event.target.closest('[data-action]'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return; if (b.tagName === 'A') event.preventDefault(); const action = actions[b.dataset.action]; if (action) action(b, event); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && ui.featureStack.length) { featureBack(); return; }
    if (ui.featureStack.length) return;
    if (event.key === 'Escape') { if (ui.overlay) { closeOverlay(); return; } if (state.route === 'card') actions.pause(); else if (state.route === 'summary') navigate('home'); return; }
    if (ui.overlay && event.key === 'Tab') { const controls = [...overlayRoot.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled)')]; const first = controls[0], last = controls[controls.length - 1]; if (event.shiftKey && document.activeElement === first) { last.focus(); event.preventDefault(); } else if (!event.shiftKey && document.activeElement === last) { first.focus(); event.preventDefault(); } }
    if (event.target.closest('input,textarea,select,button,a,[role="switch"]') || ui.overlay || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.repeat) return;
    const direction = event.key === 'ArrowLeft' ? 'left' : event.key === 'ArrowRight' ? 'right' : null;
    if (state.route === 'welcome' && direction) {
      event.preventDefault(); showOnboardingPage(ui.onboardingPage + (direction === 'right' ? 1 : -1));
    } else if (state.route === 'card') {
      const continuing = entry()?.outcome === 'unknown';
      if (direction || continuing && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); handleSwipe(continuing ? 'continue' : 'rate', direction || 'right'); }
    } else if (state.route === 'practice' && (direction || ui.practiceSuccess && (event.key === 'Enter' || event.key === ' '))) {
      event.preventDefault(); handleSwipe(ui.practiceSuccess ? 'practice-next' : 'practice', direction || 'right');
    }
  });
  window.addEventListener('blur', () => { if (ui.drag) ui.drag(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stopAudio(); if (ui.drag) ui.drag(); if (!startupError) change(() => {}); ui.studyStart = null; } else { if (['home', 'list', 'detail'].includes(state.route)) render({ restoreScroll: state.route === 'list' }); updateActivity(); } });
  systemReduced.addEventListener('change', () => render());
  window.addEventListener('pagehide', () => { if (startupError) return; const next = D.clone(state); flushActivity(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (_) {} });
  load(); render(); updateActivity();
})();
