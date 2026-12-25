'use strict';
const fs = require('node:fs');
const path = require('node:path');
const model = require('../src/models/amt72/model.js');
const config = require('../src/core/presentation-config.js');

const day = config.resolve({ edition: 'amt72-white' }).settings;
const night = config.resolve({ edition: 'amt72' }).settings;
const width = 746, cx = 480, cy = 243;
const geometry = model.geometry(960, 500, night);
const scale = width / geometry.boardWidth, height = geometry.boardHeight * scale;
const fixed = n => Math.round(n * 10000) / 10000;

// Sample AMT72's radial choreography twice. The second choreography takes the
// motors back to 09:40 so repeating the SVG never needs a backwards seek.
const step = 100, hold = 2500, duration = 24000, period = (hold + duration) / step;
const clock = model.create({ ...night, motion: 'wave', duration: duration / 1000 });
const start = 9 * 60 + 40;
clock.initialize(start, 0);
const tracks = clock.hands.map(() => []);
for (let tick = 0; tick <= 2 * period; tick++) {
  const now = tick * step;
  if (now === hold) clock.animate(start + 1, now);
  if (now === hold + duration + hold) clock.animate(start, now);
  clock.sample(now);
  clock.hands.forEach(({ angle }, i) => {
    // Angles can wrap at the resting poses. Keep the nearest continuous
    // winding, in tenths of a degree, before interpolating the SVG samples.
    const value = Math.round(angle * 1800 / Math.PI);
    const previous = tracks[i].at(-1) ?? value;
    const next = value - 3600 * Math.round((value - previous) / 3600);
    if (Math.abs(next - previous) > 300) throw new Error('Unexpected jump at motor ' + i);
    tracks[i].push(next);
  });
}

function motor(index, id) {
  const track = tracks[index];
  if ((track.at(-1) - track[0]) % 3600) throw new Error('Open loop at motor ' + index);
  // Most digits stay the same. Use half the samples for motors that repeat
  // the exact same path on both passes, including all complete revolutions.
  const turn = track[period] - track[0];
  const repeats = !(turn % 3600) && track.slice(0, period + 1).every((v, i) => track[i + period] - v === turn);
  const frames = repeats ? period : 2 * period;
  const values = track.slice(0, frames + 1).map(v => (v - track[0]) / 10).join(';');
  return `<g transform="rotate(${track[0] / 10})"><g class="motor"><animateTransform attributeName="transform" type="rotate" dur="${frames * step / 1000}s" repeatCount="indefinite" values="${values}"/><use href="#${id}"/></g></g>`;
}

// Match the round base, flat tip and per-dial long-hand assignment of
// src/models/amt72/drawing.js, in its original 53.2-unit coordinate system.
function arm(id, secondary) {
  const length = fixed(model.Drawing.handLength(night, secondary));
  const r = (secondary ? night.shortWidth : night.longWidth) / 2;
  return `<path id="${id}" d="M0 -${r}H${length}V${r}H0A${r} ${r} 0 0 1 0 -${r}Z"/>`;
}
const positions = geometry.points.map(point => {
  const x = cx + scale * (point.x - geometry.boardWidth / 2);
  const y = cy + scale * (point.y - geometry.boardHeight / 2);
  return `translate(${fixed(x)} ${fixed(y)}) scale(${fixed(scale * point.radius / 53.2)})`;
});
const faces = positions.map(transform => `<use href="#face" transform="${transform}"/>`);
const hands = geometry.points.map((point, i) => {
  const lane = model.Drawing.longLane(point);
  const short = motor(point.i + (lane ^ 1), 'short');
  const long = motor(point.i + lane, 'long');
  return `<g transform="${positions[i]}">\n${short}\n${long}\n</g>`;
});

function palette(theme) {
  const dark = theme === 'dark';
  const settings = dark ? night : day;
  return `  #wall { fill: url(#${theme}Wall) }
  #board { fill: url(#${theme}Board) }
  #long { fill: ${settings.long} }
  #short { fill: ${settings.short} }
  .${dark ? 'light' : 'dark'} { display: none }`;
}

// Keep the original adaptive preview available for existing embeds.
const adaptive = `${palette('light')}
  @media (prefers-color-scheme: dark) {
${palette('dark').replace(/^/gm, '  ')}
    .dark { display: inline }
  }`;

function render(colors) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="500" viewBox="0 0 960 500" role="img" aria-labelledby="title">
<title id="title">Shizhen · 72 clocks form 09:40, ripple outward and settle at 09:41</title>
<style>
${colors}
  @media (prefers-reduced-motion: reduce) {
    .motor { transform: none !important }
  }
</style>
<defs>
<linearGradient id="lightWall" x2="100%" y2="100%">
  <stop stop-color="#efeee8"/><stop offset=".57" stop-color="#d6d3c9"/><stop offset="1" stop-color="#c8c5bb"/>
</linearGradient>
<linearGradient id="darkWall" x2="100%" y2="100%">
  <stop stop-color="#383b40"/><stop offset=".57" stop-color="#24292e"/><stop offset="1" stop-color="#15191d"/>
</linearGradient>
<linearGradient id="lightBoard" gradientUnits="userSpaceOnUse" x1="107" y1="38" x2="853" y2="448">
  <stop stop-color="#f2f0eb"/><stop offset=".5" stop-color="#f6f4ef"/><stop offset="1" stop-color="#e7e5df"/>
</linearGradient>
<linearGradient id="darkBoard" gradientUnits="userSpaceOnUse" x1="107" y1="38" x2="853" y2="448">
  <stop stop-color="#262727"/><stop offset=".5" stop-color="#202121"/><stop offset="1" stop-color="#181919"/>
</linearGradient>
<linearGradient id="floor" x2="0" y2="100%">
  <stop stop-color="#e8e5df"/><stop offset=".22" stop-color="#edeae4"/><stop offset=".82" stop-color="#f0ede7"/><stop offset="1" stop-color="#f1eee8"/>
</linearGradient>
<radialGradient id="recess" gradientUnits="userSpaceOnUse" fx="2.8" fy="4" fr="46" cx="0" cy="0" r="53.2">
  <stop stop-opacity="0"/><stop offset=".65" stop-opacity=".008"/><stop offset=".9" stop-opacity=".071"/><stop offset="1" stop-opacity=".196"/>
</radialGradient>
<linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="-20" y1="-53.2" x2="20" y2="53.2">
  <stop stop-color="#b3b0a8"/><stop offset=".4" stop-color="#d7d4cd"/><stop offset=".65" stop-color="#f4f2ec"/><stop offset="1" stop-color="#fff"/>
</linearGradient>
<radialGradient id="darkFace" gradientUnits="userSpaceOnUse" fx="-16" fy="-19" fr="2" cx="6" cy="8" r="69">
  <stop stop-color="#262727"/><stop offset=".66" stop-color="#1d1e1e"/><stop offset="1" stop-color="#0f1010"/>
</radialGradient>
<filter id="shadow" x="-15%" y="-20%" width="130%" height="140%" color-interpolation-filters="sRGB">
  <feDropShadow dy="12" dx="0" stdDeviation="16" flood-color="#272218" flood-opacity=".19"/>
  <feDropShadow dy="4" dx="0" stdDeviation="3" flood-color="#272218" flood-opacity=".1"/>
</filter>
<filter id="depth" color-interpolation-filters="sRGB">
  <feDropShadow dx="0" dy="1.1" stdDeviation=".55" flood-opacity=".196"/>
</filter>
<g id="face">
  <g class="light">
    <circle r="53.2" fill="url(#floor)"/>
    <circle r="53.2" fill="url(#recess)"/>
    <circle r="52.6" fill="none" stroke="url(#rim)" stroke-width="1.2"/>
  </g>
  <g class="dark">
    <circle r="53.2" fill="url(#darkFace)"/>
    <circle r="52.7" fill="none" stroke="#090a0a" stroke-opacity=".533" stroke-width="1.15"/>
  </g>
</g>
${arm('short', true)}
${arm('long', false)}
</defs>
<rect id="wall" width="960" height="500"/>
<rect id="board" x="${cx - width / 2}" y="${fixed(cy - height / 2)}" width="${width}" height="${fixed(height)}" filter="url(#shadow)"/>
${faces.join('\n')}
<g filter="url(#depth)">
${hands.join('\n')}
</g>
</svg>
`;
}

for (const [name, colors] of [['clock.svg', adaptive], ['clock-white.svg', palette('light')], ['clock-black.svg', palette('dark')]]) {
  const target = path.resolve(__dirname, '../docs/media', name);
  const svg = render(colors);
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== svg) {
      throw new Error(name + ' needs updating. Run npm run build:preview');
    }
    console.log(name + ' matches AMT72.');
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, svg);
    console.log(`Built docs/media/${name} (${Buffer.byteLength(svg)} bytes).`);
  }
}
