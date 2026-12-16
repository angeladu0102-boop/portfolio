// Behavior tests for the case-study panel, deep links and navigation, run in jsdom.
// No package.json is added to the site (Vercel would try to build it), so install jsdom without saving:
//   npm i --no-save jsdom@24 && node scripts/behavior-test.mjs
// Browser APIs jsdom lacks (IntersectionObserver, ResizeObserver, matchMedia, scrollIntoView, canvas) are stubbed.
import { readFileSync } from 'node:fs';
let JSDOM, VirtualConsole;
try { ({ JSDOM, VirtualConsole } = await import('jsdom')); }
catch { console.log('jsdom not installed. Run: npm i --no-save jsdom@24'); process.exit(2); }

const CASES = ['govforge', 'hakeacare', 'evident'];
let pass = 0, fail = 0;
const t = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || !extra ? '' : ' — ' + extra}`); };

function load(file, hash = '', { reducedMotion = false, savedState } = {}) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(e.message));
  vc.on('error', (e) => errors.push(String(e)));
  const html = readFileSync(file, 'utf8').replace(/<link[^>]+stylesheet[^>]*>/g, '');
  const dom = new JSDOM(html, {
    url: `https://preview.local/${file === 'index.html' ? '' : file.replace('.html', '')}${hash}`,
    runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.matchMedia = (q) => ({ matches: reducedMotion && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} });
      w.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe() {} unobserve() {} disconnect() {} };
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.HTMLElement.prototype.scrollIntoView = function (o) { w.__scrolled = (w.__scrolled || []).concat([[this.id || this.className, o && o.behavior]]); };
      w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: () => () => {} });
      w.requestAnimationFrame = (f) => setTimeout(() => f(w.performance.now()), 0);
      w.cancelAnimationFrame = (id) => clearTimeout(id);
      w.navigator.clipboard = { writeText: async (v) => { w.__copied = v; } };
      let y = 0;
      Object.defineProperty(w, 'scrollY', { get: () => y, configurable: true });
      Object.defineProperty(w, 'pageYOffset', { get: () => y, configurable: true });
      w.scrollTo = (a, b) => { y = typeof a === 'object' ? (a.top ?? y) : b; w.__jumps = (w.__jumps || []).concat([y]); };
      w.__setY = (v) => { y = v; };
      if (savedState) w.history.replaceState(savedState, '');   // what a reload hands back
    },
  });
  return { dom, w: dom.window, d: dom.window.document, errors };
}
process.on('uncaughtException', (e) => { console.log(`FAIL test run stopped: ${e.message}\n(likely a renamed id, class or data attribute the script depends on; see QA.md)`); process.exit(1); });
process.on('unhandledRejection', (e) => { console.log(`FAIL test run stopped: ${e && e.message}\n(likely a renamed id, class or data attribute the script depends on; see QA.md)`); process.exit(1); });
const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const state = (d) => ({
  open: d.getElementById('panel').classList.contains('open'),
  on: [...d.querySelectorAll('.story.on')].map((s) => s.id),
});

// --- index: initial state
{
  const { w, d, errors } = load('index.html');
  await tick();
  t('index loads with no script errors', errors.length === 0, errors.join(' | '));
  const s = state(d);
  t('no case open on a plain load', !s.open && s.on.length === 0);
  t('3 work cards, 3 stories', d.querySelectorAll('.piece').length === 3 && d.querySelectorAll('.story').length === 3);
  for (const c of CASES) {
    const st = d.getElementById('s-' + c);
    t(`${c}: has a sticky back bar, a focusable h3 and bottom nav`, !!st.querySelector('.casebar [data-close]') && st.querySelector('h3')?.getAttribute('tabindex') === '-1' && !!st.querySelector('.casenav'));
  }

  // click a card
  d.querySelector('.piece[data-p="govforge"]').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  await tick();
  let st = state(d);
  t('clicking the GovForge card opens only GovForge', st.open && st.on.join() === 's-govforge');
  t('URL hash becomes #govforge', w.location.hash === '#govforge');
  t('focus moves to the case heading', d.activeElement === d.querySelector('#s-govforge h3'));
  t('the case is scrolled to', (w.__scrolled || []).some(([id]) => id === 's-govforge'));
  t('aria-expanded is true only on the GovForge "View case" button',
    [...d.querySelectorAll('.more')].every((b) => (b.getAttribute('aria-expanded') === 'true') === (b.dataset.open === 'govforge')));

  // clicking again keeps it open (old behavior toggled it shut)
  d.querySelector('.piece[data-p="govforge"]').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  await tick();
  t('clicking the open card again keeps it open', state(d).open);

  // the open animation's fallback sets "settled" so the sticky bar can work
  await tick(550);
  t('panel gets "settled" after opening (sticky bar works)', d.getElementById('panel').classList.contains('settled'));

  // next / previous wrap around
  d.querySelector('#s-govforge .casebar .pn button:last-child').click(); await tick();
  t('Next from GovForge opens HakeaCare', state(d).on.join() === 's-hakeacare' && w.location.hash === '#hakeacare');
  d.querySelector('#s-hakeacare .casenav button:last-child').click(); await tick();
  t('bottom Next from HakeaCare opens Evident', state(d).on.join() === 's-evident');
  d.querySelector('#s-evident .casebar .pn button:last-child').click(); await tick();
  t('Next from Evident wraps to GovForge', state(d).on.join() === 's-govforge');
  d.querySelector('#s-govforge .casebar .pn button:first-child').click(); await tick();
  t('Previous from GovForge wraps to Evident', state(d).on.join() === 's-evident');

  // back to all work (the bar uses browser history, so wait for Back to land)
  d.querySelector('#s-evident .casebar [data-close]').click(); await tick(60);
  st = state(d);
  t('"Back to all work" closes the panel', !st.open && !d.getElementById('panel').classList.contains('settled'));
  t('hash is cleared on close', w.location.hash === '');
  t('focus returns to the card that was open', d.activeElement === d.querySelector('.piece[data-p="evident"]'));

  // keyboard
  const card = d.querySelector('.piece[data-p="hakeacare"]');
  card.focus(); card.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick();
  t('Enter on a focused card opens it', state(d).on.join() === 's-hakeacare');
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await tick(60);
  t('Escape closes the open case', !state(d).open);
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await tick();
  t('Escape with nothing open does nothing', !state(d).open && errors.length === 0);

  // the "View case" button inside a card fires open once (no double handling)
  let opens = 0; const orig = d.getElementById('panel').classList.add.bind(d.getElementById('panel').classList);
  d.getElementById('panel').classList.add = (...a) => { if (a.includes('open')) opens++; return orig(...a); };
  d.querySelector('.piece[data-p="evident"] .more').click(); await tick();
  t('"View case" inside a card opens once, not twice', opens === 1, `opened ${opens} times`);

  // hashchange while open switches case
  w.location.hash = '#hakeacare'; await tick(50);
  t('changing the hash to #hakeacare switches case', state(d).on.join() === 's-hakeacare');
  w.location.hash = '#contact'; await tick(50);
  t('a page link (#contact) while a case is open closes the case and goes to Contact',
    !state(d).open && (w.__scrolled || []).slice(-1)[0]?.[0] === 'contact' && errors.length === 0);

  // screenshot viewers
  for (const v of d.querySelectorAll('.viewer')) {
    const dots = v.querySelectorAll('.vd button');
    dots[dots.length - 1].click();
    t(`${v.dataset.v} viewer: dots switch screenshots`, v.querySelectorAll('.slide.on').length === 1 && dots[dots.length - 1].classList.contains('on'));
  }

  // copy email
  d.querySelector('[data-copy]').click(); await tick();
  t('email copy button copies and confirms', w.__copied === d.querySelector('[data-copy]').dataset.copy && /Copied/.test(d.getElementById('mailnote').textContent));
  t('no script errors after all interactions', errors.length === 0, errors.join(' | '));
  w.close();
}

// --- deep links on a fresh load
for (const c of CASES) {
  const { w, d, errors } = load('index.html', '#' + c);
  await tick();
  t(`fresh load of /#${c} opens ${c}`, state(d).on.join() === 's-' + c && errors.length === 0);
  t(`fresh load of /#${c} scrolls without animation`, (w.__scrolled || []).some(([id, b]) => id === 's-' + c && b === 'instant'));
  w.close();
}
for (const h of ['#work', '#contact', '#nothing', '#']) {
  const { w, d, errors } = load('index.html', h);
  await tick();
  t(`fresh load of /${h} opens no case and throws nothing`, !state(d).open && errors.length === 0);
  w.close();
}
{
  const { w, d, errors } = load('index.html', '#GovForge'); await tick();
  t('/#GovForge (capitals) opens GovForge and the URL is made lowercase', state(d).on.join() === 's-govforge' && w.location.hash === '#govforge' && errors.length === 0);
  w.close();
}

// --- browser history (Back, Forward, refresh, direct entry)
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
{
  const { w, d, errors } = load('index.html'); await tick();
  const start = w.history.length;
  w.__setY(1234);
  click(w, d.querySelector('.piece[data-p="hakeacare"]')); await tick();
  t('history: opening a case adds one history entry', w.history.length === start + 1 && w.location.hash === '#hakeacare');
  click(w, d.querySelector('.piece[data-p="hakeacare"]')); await tick();
  t('history: opening the same case again adds no entry', w.history.length === start + 1);
  d.querySelector('#s-hakeacare .casebar .pn button:last-child').click(); await tick();
  d.querySelector('#s-evident .casebar .pn button:last-child').click(); await tick();
  t('history: Previous / Next between cases add no entries', w.history.length === start + 1 && w.location.hash === '#govforge');
  w.__setY(9999);
  w.history.back(); await tick(60);
  t('history: Back returns to the overview with the case closed', !state(d).open && w.location.hash === '');
  t('history: Back restores the scroll position the visitor left', w.scrollY === 1234, `scrollY ${w.scrollY}`);
  t('history: focus returns to the card of the case that was open', d.activeElement === d.querySelector('.piece[data-p="govforge"]'));
  w.history.forward(); await tick(60);
  t('history: Forward reopens the case that was showing', state(d).on.join() === 's-govforge' && w.location.hash === '#govforge');
  // the in-page back bar and Escape go back through history, not around it
  d.querySelector('#s-govforge .casebar [data-close]').click(); await tick(60);
  t('history: the back bar returns to the same overview entry (no new entry)', !state(d).open && w.history.length === start + 1 && w.scrollY === 1234);
  click(w, d.querySelector('.piece[data-p="evident"]')); await tick();
  t('history: opening again after Back replaces the forward entry (no growth)', w.history.length === start + 1 && w.location.hash === '#evident');
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await tick(60);
  t('history: a double Escape goes back once, not off the site', !state(d).open && w.location.pathname === '/' && w.location.hash === '');
  // refresh keeps the right view: the pagehide save and the state the reload reads
  w.__setY(777); w.dispatchEvent(new w.Event('pagehide'));
  t('history: leaving the overview saves its scroll position for a refresh', w.history.state && w.history.state.scrollY === 777);
  t('history: no script errors', errors.length === 0, errors.join(' | '));
  w.close();
}
{
  // direct entry on a case: closing stays on the same entry, so Back still leaves the site as usual
  const { w, d, errors } = load('index.html', '#evident'); await tick();
  const start = w.history.length;
  t('direct entry: /#evident opens Evident without adding an entry', state(d).on.join() === 's-evident' && w.history.length === start);
  d.querySelector('#s-evident .casebar [data-close]').click(); await tick(60);
  t('direct entry: the back bar closes the case in place (no history entry, no leaving the page)',
    !state(d).open && w.history.length === start && w.location.pathname === '/' && w.location.hash === '');
  t('direct entry: focus returns to the Evident card', d.activeElement === d.querySelector('.piece[data-p="evident"]'));
  click(w, d.querySelector('.piece[data-p="govforge"]')); await tick();
  w.history.back(); await tick(60);
  t('direct entry: a case opened afterwards still goes Back to the overview', !state(d).open && w.location.pathname === '/');
  t('direct entry: no script errors', errors.length === 0, errors.join(' | '));
  w.close();
}
{
  // refresh: the browser hands the saved state back to the reloaded page
  const { w, d, errors } = load('index.html', '', { savedState: { view: 'overview', scrollY: 640 } }); await tick();
  t('refresh on the overview restores the saved scroll position', !state(d).open && (w.__jumps || []).includes(640) && errors.length === 0, errors.join(' | '));
  w.close();
}
{
  const { w, d, errors } = load('index.html', '#hakeacare', { savedState: { view: 'case', case: 'hakeacare', pushed: true } }); await tick();
  t('refresh on a case reopens that case', state(d).on.join() === 's-hakeacare' && errors.length === 0);
  t('refresh on a case keeps the entry able to go Back to the overview', w.history.state && w.history.state.pushed === true);
  w.close();
}
{
  // the header "Work" link while a case is open closes the case; Back reopens it
  const { w, d, errors } = load('index.html'); await tick();
  click(w, d.querySelector('.piece[data-p="hakeacare"]')); await tick();
  d.querySelector('nav a[href="#work"]').click(); await tick(50);
  t('header "Work" link while a case is open closes the case and shows the cards', !state(d).open && w.location.hash === '#work');
  w.history.back(); await tick(60);
  t('Back from "Work" reopens the case', state(d).on.join() === 's-hakeacare' && errors.length === 0, errors.join(' | '));
  w.close();
}
{
  // In-page hash changes create a browser entry. Canonicalization must replace it.
  const { w, d, errors } = load('index.html'); await tick();
  const start = w.history.length;
  w.location.hash = '#GovForge'; await tick(60);
  t('mixed-case hash from overview opens a canonical case', w.location.hash === '#govforge' && state(d).on.join() === 's-govforge');
  w.location.hash = '#GOVFORGE'; await tick(60);
  t('same case normalizes without a second navigation', w.location.hash === '#govforge' && w.history.length === start + 2);
  w.location.hash = '#HakeaCare'; await tick(60);
  t('mixed-case switch normalizes and opens the new case', w.location.hash === '#hakeacare' && state(d).on.join() === 's-hakeacare' && w.history.length === start + 3);
  w.history.back(); await tick(60);
  t('Back after normalization restores the preceding case', w.location.hash === '#govforge' && state(d).on.join() === 's-govforge');
  w.history.forward(); await tick(60);
  t('Forward restores the normalized case', w.location.hash === '#hakeacare' && state(d).on.join() === 's-hakeacare' && !errors.length);
  w.close();
}
{
  // case-to-case via the hash (e.g. a link elsewhere on the page) then Back
  const { w, d, errors } = load('index.html'); await tick();
  click(w, d.querySelector('.piece[data-p="govforge"]')); await tick();
  w.location.hash = '#evident'; await tick(50);
  t('hash link to another case switches case', state(d).on.join() === 's-evident');
  w.history.back(); await tick(60);
  t('Back from a hash link returns to the previous case', state(d).on.join() === 's-govforge');
  w.history.back(); await tick(60);
  t('Back again returns to the overview', !state(d).open && errors.length === 0, errors.join(' | '));
  w.close();
}
{
  const { w, d, errors } = load('index.html', '#evident', { reducedMotion: true }); await tick();
  t('reduced motion: deep link opens and panel is settled at once', state(d).on.join() === 's-evident' && d.getElementById('panel').classList.contains('settled') && errors.length === 0);
  w.close();
}

// --- about page
{
  const { w, d, errors } = load('about.html'); await tick();
  t('about loads with no script errors', errors.length === 0, errors.join(' | '));
  const links = [...d.querySelectorAll('a[href^="/#"]')].map((a) => a.getAttribute('href'));
  t('about links to case deep links /#govforge, /#hakeacare, /#evident', ['/#govforge', '/#hakeacare', '/#evident'].every((l) => links.includes(l)));
  w.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
