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

function load(file, hash = '', { reducedMotion = false } = {}) {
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

  // back to all work
  d.querySelector('#s-evident .casebar [data-close]').click(); await tick();
  st = state(d);
  t('"Back to all work" closes the panel', !st.open && !d.getElementById('panel').classList.contains('settled'));
  t('hash is cleared on close', w.location.hash === '');
  t('focus returns to the card that was open', d.activeElement === d.querySelector('.piece[data-p="evident"]'));

  // keyboard
  const card = d.querySelector('.piece[data-p="hakeacare"]');
  card.focus(); card.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick();
  t('Enter on a focused card opens it', state(d).on.join() === 's-hakeacare');
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await tick();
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
  t('an unrelated hash (#contact) leaves the open case alone', state(d).on.join() === 's-hakeacare' && errors.length === 0);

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
  t(`fresh load of /#${c} scrolls without animation`, (w.__scrolled || []).some(([id, b]) => id === 's-' + c && b === 'auto'));
  w.close();
}
for (const h of ['#work', '#contact', '#nothing', '#']) {
  const { w, d, errors } = load('index.html', h);
  await tick();
  t(`fresh load of /${h} opens no case and throws nothing`, !state(d).open && errors.length === 0);
  w.close();
}
{
  const { w, d } = load('index.html', '#GovForge'); await tick();
  t('KNOWN: /#GovForge (capitals) opens nothing; deep links are lowercase only', !state(d).open);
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
