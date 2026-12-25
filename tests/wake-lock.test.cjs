'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Session = require('../src/core/session.js');
const PresentationConfig = require('../src/core/presentation-config.js');
const TimeformGallery = require('../showcase/presentation.js');
const source = fs.readFileSync(path.join(__dirname, '../showcase/gallery.js'), 'utf8');
const flush = () => new Promise(resolve => setImmediate(resolve));

function sentinel() {
  return Object.assign(new EventTarget(), {
    released: false, releases: 0,
    async release() { this.releases++; this.released = true; }
  });
}

// Exercise the real gallery listeners and session, substituting only browser
// services and the canvas renderer. A fullscreen request need not become active.
function gallery(request) {
  const elements = new Map();
  function element(selector) {
    if (!elements.has(selector)) elements.set(selector, Object.assign(new EventTarget(), {
      style: { setProperty() {} }, classList: { toggle() {}, add() {}, remove() {} },
      clientWidth: 960, clientHeight: 500, dataset: {}, setAttribute() {}, append() {},
      replaceChildren() {}, focus() {}, querySelector: element, async requestFullscreen() {}
    }));
    return elements.get(selector);
  }
  const document = Object.assign(new EventTarget(), {
    visibilityState: 'visible', fullscreenElement: null, fullscreenEnabled: true,
    documentElement: element('html'), body: element('body'),
    querySelector: element, querySelectorAll: () => [], createElement: () => element(Symbol())
  });
  const renderer = {
    disposed: false, resizes: 0,
    update() {}, showCurrentTime() {}, resize() { this.resizes++; },
    setPaused(value) { this.paused = value; }, dispose() { this.disposed = true; }
  };
  const requested = [];
  const window = Object.assign(new EventTarget(), {
    document, TimeformGallery, Timeform: { Session, PresentationConfig, Renderer: { create: () => renderer } },
    navigator: { wakeLock: request && { request(type) { requested.push(type); return request(); } } },
    location: new URL('https://example.org/clockclock24/'), history: { state: null, replaceState() {} },
    localStorage: { getItem() { return null; }, setItem() {} },
    matchMedia: () => new EventTarget(), ResizeObserver: class { observe() {} disconnect() {} }
  });
  vm.runInNewContext(source, { ...window, window, URL, URLSearchParams, setTimeout, clearTimeout });
  return {
    requested, renderer, element,
    fullscreen(target = element('#artboard')) {
      document.fullscreenElement = target;
      document.dispatchEvent(new Event('fullscreenchange'));
    },
    visible(value) {
      document.visibilityState = value ? 'visible' : 'hidden';
      document.dispatchEvent(new Event('visibilitychange'));
    },
    page(type, persisted) { window.dispatchEvent(Object.assign(new Event(type), { persisted })); }
  };
}

test('only a visible fullscreen artboard holds a screen lock', async () => {
  const locks = [sentinel(), sentinel()];
  const page = gallery(() => locks[page.requested.length - 1]);
  await page.element('#fullscreen-toggle').onclick();
  page.fullscreen(page.element('body'));
  page.visible(false);
  page.fullscreen();
  assert.deepEqual(page.requested, []);
  page.visible(true);
  page.fullscreen();
  await flush();
  page.visible(true);
  assert.deepEqual(page.requested, ['screen']);
  page.visible(false);
  assert.equal(locks[0].releases, 1);
  page.visible(true);
  await flush();
  locks[0].dispatchEvent(new Event('release'));
  page.fullscreen(null);
  assert.equal(locks[1].releases, 1);
  assert.deepEqual(page.requested, ['screen', 'screen']);
});

test('late grants after exiting or hiding cannot replace a newer lock', async () => {
  const grants = [];
  const page = gallery(() => new Promise(resolve => grants.push(resolve)));
  page.fullscreen();
  page.fullscreen(null);
  page.fullscreen();
  page.visible(false);
  page.visible(true);
  const first = sentinel(), second = sentinel(), current = sentinel();
  grants[0](first);
  await flush();
  page.fullscreen();
  assert.equal(grants.length, 3);
  grants[2](current);
  grants[1](second);
  await flush();
  assert.deepEqual([first.releases, second.releases, current.releases], [1, 1, 0]);
  page.page('pagehide', false);
  assert.equal(current.releases, 1);
  assert.equal(page.renderer.disposed, true);
});

test('a grant after pagehide is released even before visibility changes', async () => {
  const lock = sentinel();
  lock.release = async () => { lock.releases++; throw new Error('Already revoked'); };
  const page = gallery(() => Promise.resolve(lock));
  page.fullscreen();
  page.page('pagehide', false);
  await flush();
  assert.equal(lock.releases, 1);
  assert.equal(page.renderer.disposed, true);
});

test('unavailable, denied or revoked wake locks never block the clock or spin on retries', async () => {
  const lock = sentinel();
  const page = gallery(() => {
    if (page.requested.length === 1) return Promise.reject(new Error('Denied'));
    return lock;
  });
  const unsupported = gallery();
  unsupported.fullscreen();
  page.fullscreen();
  await flush();
  assert.equal(page.requested.length, 1);
  page.visible(false);
  page.visible(true);
  await flush();
  lock.released = true;
  lock.dispatchEvent(new Event('release'));
  await flush();
  assert.equal(page.requested.length, 2);
  page.fullscreen(null);
  assert.equal(lock.releases, 0);
  assert.equal(page.renderer.paused, false);
  assert.equal(unsupported.renderer.paused, false);
});

test('back/forward cache restores the live session and respects user pause and current fullscreen state', async () => {
  const locks = [sentinel(), sentinel()];
  const page = gallery(() => locks[page.requested.length - 1]);
  page.fullscreen();
  await flush();
  page.page('pagehide', true);
  assert.equal(locks[0].releases, 1);
  assert.equal(page.renderer.disposed, false);
  assert.equal(page.renderer.paused, true);
  page.visible(true);
  assert.equal(page.requested.length, 1);
  const before = page.renderer.resizes;
  page.page('pageshow', true);
  await flush();
  assert.ok(page.renderer.resizes > before);
  assert.equal(page.renderer.paused, false);
  assert.equal(page.requested.length, 2);
  page.element('#playback').onclick();
  page.page('pagehide', true);
  page.fullscreen(null);
  page.page('pageshow', true);
  assert.equal(page.renderer.paused, true);
  assert.equal(locks[1].releases, 1);
  assert.equal(page.requested.length, 2);
});
