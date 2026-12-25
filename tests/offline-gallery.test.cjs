'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { models } = require('../src/core/presentation-config.js');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('dist/index.html');
const manifest = JSON.parse(read('dist/manifest.webmanifest'));
const scope = 'https://example.org/clockclock24/';
const url = file => new URL(file, scope).href;

// Use the generated worker with a simulated origin shared by multiple projects.
function worker() {
  const events = {}, stored = new Map(), removed = [];
  const state = { installed: false, active: false };
  const self = {
    registration: { scope },
    addEventListener(name, handler) { events[name] = handler; },
    skipWaiting() { state.installed = true; },
    clients: { claim() { state.active = true; } }
  };
  const caches = {
    async open(name) {
      state.name = name;
      return {
        async addAll(requests) {
          if (state.failInstall) throw new Error('offline');
          for (const request of requests) {
            assert.equal(request.cache, 'reload');
            const file = new URL(request.url).pathname.slice(new URL(scope).pathname.length);
            assert.ok(fs.existsSync(path.join(root, 'dist', file)), file);
            stored.set(request.url, file);
          }
        }
      };
    },
    async keys() { return ['shizhen-gallery:' + scope + ':old', 'shizhen-gallery:https://example.org/other/:old', state.name]; },
    async delete(name) { removed.push(name); },
    async match(request, options) {
      assert.equal(options.cacheName, state.name);
      return stored.get(request.url || request);
    }
  };
  async function fetch() {
    if (!state.network) throw new Error('offline');
    return state.network;
  }
  vm.runInNewContext(read('dist/sw.js'), { self, caches, fetch, URL, Request });
  function trigger(event) {
    let promise;
    events[event]({ waitUntil(value) { promise = value; } });
    return promise;
  }
  function request(file, mode = 'navigate', method = 'GET') {
    let response;
    events.fetch({ request: { url: url(file), mode, method }, respondWith(value) { response = value; } });
    return response;
  }
  return { trigger, request, stored, removed, state };
}

test('the installable gallery uses relative paths and real, correctly sized PNGs', () => {
  assert.equal(manifest.display, 'standalone');
  for (const field of ['id', 'start_url', 'scope']) assert.equal(url(manifest[field]), scope);
  assert.match(html, /rel="manifest" href="manifest.webmanifest"/);
  assert.match(html, /serviceWorker\.register\('\.\/sw\.js'/);
  const touch = html.match(/rel="apple-touch-icon" sizes="180x180" href="([^"?]+)/)[1];
  for (const { src, sizes } of [...manifest.icons, { src: touch, sizes: '180x180' }]) {
    const data = fs.readFileSync(path.join(root, 'assets/brand', path.basename(src)));
    assert.equal(data.toString('ascii', 1, 4), 'PNG');
    assert.equal(data.readUInt32BE(16) + 'x' + data.readUInt32BE(20), sizes);
  }
  for (const size of ['192x192', '512x512']) {
    assert.ok(manifest.icons.some(icon => icon.sizes === size && !icon.purpose));
    assert.ok(manifest.icons.some(icon => icon.sizes === size && icon.purpose === 'maskable'));
  }
});

test('the gallery works offline at the project root, index and all 30 edition links', async () => {
  const { trigger, request, state, removed, stored } = worker();
  await trigger('install');
  await trigger('activate');
  assert.ok(state.installed && state.active);
  assert.deepEqual(removed, ['shizhen-gallery:' + scope + ':old']);
  assert.equal(await request(''), 'index.html');
  assert.equal(await request('index.html?edition=amt72'), 'index.html');
  for (const model of models) assert.equal(await request('?edition=' + model.id), 'index.html');
  const resources = [...html.matchAll(/(?:src|href)="([^":]+)"/g)].map(match => match[1]).filter(file => !file.startsWith('#'));
  for (const file of [...resources, ...manifest.icons.map(icon => icon.src)]) {
    assert.ok(stored.has(url(file)), file);
    assert.equal(await request(file, 'no-cors'), file.split('?')[0]);
  }
  for (const file of ['downloads/TIMEFORM-Lively.zip', 'wallpaper/', 'portrait.html', '../other/', 'https://github.com/']) {
    assert.equal(request(file), undefined);
  }
  assert.equal(request('', 'navigate', 'POST'), undefined);
  assert.equal(request('gallery.js?v=new', 'no-cors'), undefined);
  assert.ok([...stored.keys()].every(file => file.startsWith(scope) && !file.includes('downloads/')));
  state.network = { ok: true };
  assert.equal(await request(''), state.network);
  state.network = { ok: false };
  assert.equal(await request(''), 'index.html');
});

test('failed installations never replace the last working gallery', async () => {
  const { state, trigger, removed } = worker();
  state.failInstall = true;
  await assert.rejects(trigger('install'), /offline/);
  assert.equal(state.installed, false);
  assert.deepEqual(removed, []);
});

test('the share card, catalog and both README links point at the published gallery', () => {
  const { homepage } = require('../package.json');
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(schema.url, homepage);
  assert.ok(html.includes('<link rel="canonical" href="' + homepage + '">'));
  assert.ok(html.includes('property="og:image" content="' + schema.image + '"'));
  assert.equal(schema.image, homepage + 'docs/media/social-preview.jpg');
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  const catalog = read('docs/models.md');
  for (const model of models) assert.ok(catalog.includes('(' + homepage + '?edition=' + model.id + ')'));
  for (const file of ['README.md', 'README.zh-CN.md']) {
    const doc = read(file);
    assert.ok(doc.includes(homepage + '?edition=amt72-white'));
    assert.ok(doc.includes('docs/media/clock-white.svg'));
    assert.doesNotMatch(doc, /clock-black/);
  }
});
