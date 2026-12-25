'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Spec = require('../src/core/presentation-config.js');
const { editionLinks } = require('../showcase/presentation.js');

const home = 'https://xxxddd.github.io/clockclock24/';
const key = 'timeform.gallery.edition';
function page(search = '', saved = null) {
  const location = new URL(home + search);
  const storage = new Map([[key, saved], ['timeform.gallery.theme', 'dark']]);
  const localStorage = { getItem: k => storage.get(k), setItem: (k, value) => storage.set(k, value) };
  const history = {
    state: { position: 42 },
    replaceState(state, title, href) { this.state = state; location.href = href; }
  };
  return { location, localStorage, history };
}

test('all 30 shared editions override the saved choice for this visit only', () => {
  assert.equal(Spec.models.length, 30);
  for (const model of Spec.models) {
    const browser = page('?edition=' + model.id, 'amt72');
    assert.equal(editionLinks(Spec, browser).initial, model);
    browser.location.href = home;
    assert.equal(editionLinks(Spec, browser).initial.id, 'amt72');
    assert.equal(browser.location.href, home + '?edition=amt72');
  }
});

test('choosing an edition updates the current link and preference without losing other page state', () => {
  const browser = page('?foo=a%20b&edition=clockclockl&foo=c&edition=amt72#clock');
  const links = editionLinks(Spec, browser);
  assert.equal(links.initial.id, 'clockclockl');
  assert.equal(links.initial.group, 'clockclock24');
  assert.deepEqual(browser.location.searchParams.getAll('edition'), ['clockclockl']);
  browser.location.hash = '#updated';
  for (const model of Spec.models) {
    links.select(model);
    assert.equal(browser.localStorage.getItem(key), model.id);
    assert.equal(browser.location.href, home + '?foo=a+b&edition=' + model.id + '&foo=c#updated');
  }
  assert.deepEqual(browser.history.state, { position: 42 });
  assert.equal(browser.localStorage.getItem('timeform.gallery.theme'), 'dark');
});

test('absent or unrecognized IDs fall back to the saved edition, then AMT72 White', () => {
  for (const value of ['', '?edition=', '?edition=missing', '?edition=%FF', '?edition=__proto__']) {
    for (const saved of [null, 'old-name', 'amt72v-black']) {
      const browser = page(value, saved);
      const expected = saved === 'amt72v-black' ? saved : 'amt72-white';
      assert.equal(editionLinks(Spec, browser).initial.id, expected);
      assert.equal(browser.location.href, home + '?edition=' + expected);
    }
  }
});

test('blocked storage or history cannot disable links or the other preference mechanism', () => {
  const denied = () => { throw new Error('Access denied'); };
  const browser = page();
  Object.defineProperty(browser, 'localStorage', { get: denied });
  const links = editionLinks(Spec, browser);
  assert.equal(links.initial.id, 'amt72-white');
  links.select(Spec.get('amt61c'));
  assert.equal(browser.location.href, home + '?edition=amt61c');
  assert.equal(editionLinks(Spec, browser).initial.id, 'amt61c');

  const locked = page('', 'amt144');
  locked.history.replaceState = denied;
  const local = editionLinks(Spec, locked);
  assert.equal(local.initial.id, 'amt144');
  local.select(Spec.get('clockclock9'));
  assert.equal(locked.localStorage.getItem(key), 'clockclock9');
});
