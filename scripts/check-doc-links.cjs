'use strict';

// Treat the Git index as the public file list. Local captures and build
// outputs must not make a broken link pass on the author's machine.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = fs.realpathSync(path.resolve(__dirname, '..'));
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' });
const files = tracked.split('\0').filter(file => file && fs.existsSync(path.join(root, file)));
const targets = new Set(['.']);
for (const file of files) {
  for (let name = file; !targets.has(name); name = path.posix.dirname(name)) targets.add(name);
}

let links = 0, errors = 0;
function check(file, line, href) {
  if (/^(?:https?:|mailto:|tel:|data:|\/\/|#|\?)/i.test(href)) return;
  links++;
  let name;
  try {
    name = decodeURIComponent(href.split(/[?#]/, 1)[0]);
  } catch {
    // Report invalid URL encoding alongside the other broken links.
  }
  if (name && !/^(?:[a-z]+:|\\)/i.test(name)) {
    const dir = name.startsWith('/') ? '.' : path.posix.dirname(file);
    const target = path.posix.join(dir, name).replace(/\/$/, '');
    if (targets.has(target)) return;
  }
  console.error(file + ':' + line + ' — invalid or untracked link: ' + href);
  errors++;
}

// Inline links and images, reference definitions, and quoted HTML attributes.
// Anchors and remote content are outside the scope of this offline check.
const documents = files.filter(file => /\.md$/i.test(file));
for (const file of documents) {
  const source = path.join(root, file);
  if (fs.realpathSync(source) !== source) throw new Error('Refusing to read linked document ' + file);
  const lines = fs.readFileSync(source, 'utf8').split(/\r?\n/);
  let fence = '';
  for (const [index, line] of lines.entries()) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = '';
      continue;
    }
    if (marker) { fence = marker; continue; }
    const text = line.replace(/(`+).*?\1/g, '');
    for (const match of text.matchAll(/(?:\]\(\s*|^ {0,3}\[[^\]]+\]:\s*)(?:<([^>]+)>|((?:[^\s()]|\([^()]*\))+))/g)) {
      check(file, index + 1, match[1] ?? match[2]);
    }
    for (const [, attr, value] of text.matchAll(/\b(href|src|poster|srcset)\s*=\s*["']([^"']+)["']/gi)) {
      if (attr.toLowerCase() === 'srcset') {
        for (const entry of value.split(',')) check(file, index + 1, entry.trim().split(/\s/)[0]);
      } else check(file, index + 1, value);
    }
  }
}

console.log(documents.length + ' Markdown files, ' + links + ' local links, ' + errors + ' errors.');
if (errors) process.exitCode = 1;
