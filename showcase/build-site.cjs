'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const source = __dirname, project = path.dirname(source);
const files = ['index.html', 'gallery.css', 'gallery.js', 'presentation.js', 'manifest.webmanifest',
  'assets/lively.webp', 'assets/wallpaper-engine.svg', 'assets/SOURCES.txt'];
const hash = data => createHash('sha256').update(data).digest('hex').slice(0, 12);

function build(destination, check = false) {
  const outputs = {};
  for (const file of files) outputs[file] = file === 'index.html'
    ? Buffer.from(fs.readFileSync(path.join(source, file), 'utf8').replace('src="../runtime/timeform.js"', 'src="runtime/timeform.js"'))
    : fs.readFileSync(path.join(source, file));
  const icons = JSON.parse(outputs['manifest.webmanifest']).icons.map(icon => icon.src);
  for (const file of ['assets/brand/shizhen.svg', 'assets/brand/shizhen-180.png', ...icons]) {
    outputs[file] = fs.readFileSync(path.join(project, file));
  }
  const modules = [...require('../scripts/source-graph.cjs').complete, 'src/hosts/browser-preview.js'];
  outputs['runtime/timeform.js'] = Buffer.from(modules.map(file => fs.readFileSync(path.join(project, file), 'utf8').replace(/\r\n/g, '\n')).join('\n'));
  let html = outputs['index.html'].toString('utf8');
  const shell = Object.keys(outputs).filter(file => file !== 'assets/SOURCES.txt');
  const urls = shell.map(file => {
    if (!html.includes('"' + file + '"') || file === 'manifest.webmanifest') return file;
    const url = file + '?v=' + hash(outputs[file]);
    html = html.replaceAll('"' + file + '"', '"' + url + '"');
    return url;
  });
  outputs['index.html'] = Buffer.from(html);

  // Rebuild the offline cache when the page, icons, runtime or caching logic change.
  const template = fs.readFileSync(path.join(source, 'offline-worker.js'), 'utf8');
  const version = hash([hash(template), ...shell.map(file => file + ':' + hash(outputs[file]))].join('\n'));
  outputs['sw.js'] = Buffer.from(template
    .replace('/* BUILD:FILES */ []', JSON.stringify(urls, null, 2))
    .replace('BUILD:VERSION', version));
  for (const [file, bytes] of Object.entries(outputs)) {
    // Shared downloads are also served at their existing repository paths.
    const shared = destination === path.join(project, 'dist') && /^(assets|runtime)\//.test(file) && !file.startsWith('assets/brand/');
    for (const base of shared ? [destination, project] : [destination]) {
      const target = path.join(base, file);
      if (check) {
        if (!fs.existsSync(target) || !fs.readFileSync(target).equals(bytes)) throw new Error('Showcase output needs updating: ' + target);
      } else { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, bytes); }
    }
  }
}
module.exports = { build };
if (require.main === module) {
  const outputIndex = process.argv.indexOf('--output');
  const destination = path.resolve(outputIndex >= 0 ? process.argv[outputIndex + 1] : path.join(project, 'dist/showcase'));
  build(destination, process.argv.includes('--check'));
  console.log('Built TIMEFORM showcase: ' + destination);
}
