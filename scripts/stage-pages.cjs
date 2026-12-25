'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');

const root = path.resolve(__dirname, '..');
const output = path.resolve(process.argv[2] || '_site');
const tracked = new Set(execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean));
const legacy = {
  'TIMEFORM-30款全集-Lively.zip': '488137b394556b3d747be35ed682bf37a841d460b2f5d19d2e1b7bdd07179e93',
  'TIMEFORM-五型号-Lively.zip': 'fd51cee3afc0c75390bdc496682fc1d27cc562277a2e4241fd8108e1f5509af3'
};

// Mirror public paths from the old branch-based site. Never copy an entire
// working directory: it may include local packages, build caches or signing keys.
const routes = new Map();
function route(url, file) {
  if (routes.has(url)) throw new Error('Duplicate Pages path: ' + url);
  routes.set(url, file);
}
for (const file of tracked) {
  if (file.startsWith('.')) continue;
  if (/^[^/]+\.(html|zip)$/i.test(file)) throw new Error('Move root output to dist/ or downloads/: ' + file);
  if (file.startsWith('dist/') && !['dist/release.json', 'dist/release-notes.md'].includes(file)) {
    route(file.slice('dist/'.length), file);
  } else {
    route(file, file);
  }
}
for (const name of Object.keys(legacy)) route(name, 'downloads/legacy/' + name);
for (const name of ['product.md', 'architect.md']) route(name, 'docs/' + name);

function verify(url, expected) {
  const file = routes.get(url);
  if (!file || !tracked.has(file)) throw new Error('Missing Pages path: ' + url);
  if (expected) {
    const bytes = fs.readFileSync(path.join(root, file));
    if (createHash('sha256').update(bytes).digest('hex') !== expected) throw new Error('Download changed: ' + file);
  }
}
for (const url of [
  'index.html', 'clockclock24.html', 'portrait.html', 'circular.html', 'gallery.js', 'gallery.css',
  'presentation.js', 'runtime/timeform.js', 'assets/brand/shizhen.svg', 'assets/lively.webp',
  'manifest.webmanifest', 'sw.js', 'assets/brand/shizhen-180.png', 'docs/media/social-preview.jpg',
  'assets/wallpaper-engine.svg', 'lively-complete/index.html', 'lively-wallpaper/index.html',
  'wallpaper/index.html', 'wallpaper/configure.html', 'wallpaper-engine/index.html',
  'downloads/TIMEFORM-wallpaper.html', 'dist/release.json', 'dist/release-notes.md'
]) verify(url);
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'dist/manifest.webmanifest'), 'utf8'));
for (const icon of manifest.icons) verify(icon.src);
for (const [name, digest] of Object.entries(legacy)) verify(name, digest);
const { assets } = require('../dist/release.json');
for (const name of ['TIMEFORM-Lively.zip', 'TIMEFORM-WallpaperEngine.zip', 'Shizhen-Android.apk']) {
  const file = 'downloads/' + name;
  const asset = assets.find(entry => entry.file === file);
  if (!asset?.sha256) throw new Error('Missing release digest: ' + file);
  verify(file, asset.sha256);
}

// Require a fresh destination so removed files cannot leak into a later build.
fs.mkdirSync(output);
for (const [url, file] of routes) {
  const source = path.join(root, file), target = path.join(output, url);
  if (!fs.lstatSync(source).isFile()) throw new Error('Expected a regular file: ' + file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
}
console.log('Staged ' + routes.size + ' Pages paths in ' + output);
