// node tools/sculpted/machine_gallery.mjs — rebuild the offline review after taking machine photos.
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { ALL_IDS, FIGHTERS } from '../../src/config/fighters.js';
import { machineOf, NIGHTMARE_IDS } from '../../src/config/nightmares.js';
import { variantOf } from '../../src/modes/variants.js';
import { MACHINES } from '../../src/sculpted/ready.js';

const review = new URL('./review/', import.meta.url);
const drawings = '../../../docs/images/vehicles/turnarounds/';
const nightmares = '../../../docs/images/drivers/nightmares/Sheets/';
const sheets = readdirSync(new URL(drawings, review));
const number = n => String(n).padStart(2, '0');

function sheetLinks(id) {
  const link = (path, title) => {
    if (!existsSync(new URL(path, review))) throw Error('Missing sheet for ' + id + ' — ' + path);
    return [path, title];
  };
  const index = NIGHTMARE_IDS.indexOf(id);
  if (index === -1) {
    const sheet = sheets.find(file => file.slice(2) === '-' + id + '.webp');
    return [link(drawings + sheet, 'Turnaround')];
  }
  const prefix = nightmares + number(index+1);
  return [link(prefix + '_Vehicles.png', 'Vehicle sheet'), link(prefix + '_Robots.png', 'Robot sheet')];
}

function card(id, key) {
  const alt = id !== key;
  const name = alt ? variantOf(id).name : FIGHTERS[id].name;
  const asset = new URL('../../../assets/sculpted/' + key + '.rfm', review);
  const stamp = statSync(asset).mtimeMs;
  for (const suffix of ['', '-change']) {
    const file = key + suffix + '.jpg';
    const date = statSync(new URL(file, review), { throwIfNoEntry: false })?.mtimeMs;
    if (!date || date < stamp) throw Error('Missing or stale photo. Run node tools/sculpted/sculpt.mjs photo ' + key);
  }
  const blend = 'machines/' + key + '.blend';
  return [key, name, existsSync(new URL(blend, review)) ? blend : ''];
}

const data = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const owners = ALL_IDS.filter(id => machineOf(id) === id);
const entries = owners.flatMap((id, index) => {
  const keys = [id, id + '-alt'].filter(key => MACHINES.includes(key));
  if (!keys.length) return [];
  const shared = ALL_IDS.filter(other => other !== id && machineOf(other) === id);
  const note = shared.map(other => FIGHTERS[other].name).join(', ');
  const title = [id, number(index+1), FIGHTERS[id].name, note];
  const links = sheetLinks(id).map(data).join(',\n');
  const cards = keys.map(key => data(card(id, key))).join(',\n');
  return [`row(${data(title)},\n[${links}],\n[${cards}]);`];
});

writeFileSync(new URL('machines.html', review), `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rustfang • Machines</title>
<style>
*{box-sizing:border-box}
body{margin:auto;padding:0 4vw 8vh;max-width:1750px;background:#161619;color:#f3efdf;font:16px system-ui}
nav,header,figcaption{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
nav{position:sticky;top:0;background:#161619;padding:18px 0;border-bottom:1px solid #525154}
h1,h2{font:italic 900 clamp(24px,3.6vw,54px)/1 Impact,system-ui;margin:0;text-transform:uppercase}
header{margin:38px 0 12px}
h2{font-size:24px}b,a{color:#ff996f;font:bold 14px monospace}
small{color:#cdc9bf}
header a:first-of-type,figcaption a,input{margin-left:auto}
input,select{background:#28282b;color:inherit;border:1px solid #747474;padding:10px;font:inherit;border-radius:5px}
div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
figure{background:#28282b;margin:0}figcaption{padding:12px;font-weight:bold;text-transform:uppercase}
figure>a{display:block}figure>a:hover{opacity:.9}img{display:block;width:100%;height:auto}
body[data-view=sculpt] .comparison img{aspect-ratio:1500/1096;object-fit:cover;object-position:bottom}
body[data-view=heads] main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(510px,100%),1fr));gap:16px}
body[data-view=heads] .comparison{display:block;position:relative;aspect-ratio:1;overflow:hidden}
body[data-view=heads] .comparison img{position:absolute;width:500%;height:auto;left:-12.5%;top:-490%}
body[data-view=heads] figcaption{font-size:12px;flex-wrap:wrap}
body[data-view=change] .comparison,body:not([data-view=change]):not([data-view=all]) .change{display:none}
@media(max-width:780px){div{grid-template-columns:1fr}body{padding:0 12px}input,select{width:100%;margin:0}}
</style>
<body data-view="sculpt">
<nav><h1>Rustfang / Machines</h1><b id="count" aria-live="polite">${entries.length} MACHINES</b>
<a href="drivers.html">Drivers</a>
<input type="search" aria-label="Filter machines" placeholder="Machine or alternate">
<select aria-label="Views">
<option value="sculpt">Sculpted</option><option value="compare">Before and after</option>
<option value="heads">Robot heads</option>
<option value="change">Transformation</option><option value="all">All views</option>
</select></nav>
<p>Open a photo for the full-size view. Sheet links show the original artwork.</p>
<main></main>
<script>
function add(parent, tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}
function link(parent, href, label) {
  return Object.assign(add(parent, 'a', label), { href, target: '_blank', rel: 'noopener' });
}
function row([id, number, title, shared], sheets, cards) {
  const section = add(document.querySelector('main'), 'section');
  section.dataset.name = id;
  const header = add(section, 'header'), heading = add(header, 'h2');
  add(heading, 'b', number);
  heading.append(' ' + title);
  if (shared) add(header, 'small', 'Also used by ' + shared);
  for (const [file, label] of sheets) link(header, file, label + ' ↗');
  const grid = add(section, 'div');
  for (const [key, name, blend] of cards) {
    const figure = add(grid, 'figure'), caption = add(figure, 'figcaption');
    add(caption, 'b', key === id ? 'BASE' : 'ALT');
    caption.append(name);
    if (blend) link(caption, blend, '.blend ↓').download = '';
    const photo = (suffix, height, label) => {
      const src = key + suffix + '.jpg', a = link(figure, src);
      a.className = suffix ? 'change' : 'comparison';
      const img = add(a, 'img');
      Object.assign(img, { width: 1500, height, alt: name + ' ' + label, loading: 'lazy', src });
    };
    photo('', 2192, 'original and sculpted views');
    photo('-change', 818, 'transformation sequence');
  }
}
${entries.join('\n')}
const rows = [...document.querySelectorAll('section')];
document.querySelector('select').onchange = e => { document.body.dataset.view = e.target.value; };
document.querySelector('input').oninput = e => {
  const query = e.target.value.toLowerCase().trim();
  for (const row of rows) row.hidden = !(row.dataset.name + ' ' + row.textContent.toLowerCase()).includes(query);
  const count = rows.filter(row => !row.hidden).length;
  document.getElementById('count').textContent = count + (count === 1 ? ' MACHINE' : ' MACHINES');
};
</script></body></html>`);
console.log(`Wrote tools/sculpted/review/machines.html for ${entries.length} machines`);
