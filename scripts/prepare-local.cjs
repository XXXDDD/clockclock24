'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

// On a clean checkout the deployed copies are already available. Only fill
// missing local mirrors so a stale build still fails the consistency checks.
function mirror(source, target = 'dist/' + source) {
  const file = path.join(root, target);
  if (fs.existsSync(file)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.copyFileSync(path.join(root, source), file, fs.constants.COPYFILE_EXCL);
}

for (const file of ['index.html', 'gallery.css', 'gallery.js', 'presentation.js',
  'clockclock24.html', 'circular.html', 'portrait.html', 'assets/brand/shizhen.svg']) mirror(file);
for (const directory of ['assets', 'runtime', 'lively-complete', 'lively-wallpaper', 'wallpaper', 'wallpaper-engine']) {
  for (const file of fs.readdirSync(path.join(root, directory), { withFileTypes: true })) {
    if (file.isFile()) mirror(directory + '/' + file.name);
  }
}
for (const name of ['TIMEFORM-Lively.zip', 'TIMEFORM-WallpaperEngine.zip', 'Shizhen-Android.apk']) {
  mirror('downloads/' + name, 'dist/' + name);
}
mirror('downloads/TIMEFORM-Lively.zip', 'TIMEFORM-Lively.zip');
