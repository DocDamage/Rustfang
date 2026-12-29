import { readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { ALL_IDS, FIGHTERS } from '../../src/config/fighters.js';
import { driverOf } from '../../src/drivers/roster.js';

const root = new URL('../../', import.meta.url);
const review = new URL('./review/', import.meta.url);
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

function card(id, alt) {
  const key = id + (alt ? '-alt' : '');
  const file = new URL('assets/sculpted/' + key + '.rfs', root);
  const data = gunzipSync(readFileSync(file));
  const meta = JSON.parse(data.toString('utf8', 8, 8 + data.readUInt32LE(4)));
  const recipe = readFileSync(new URL('tools/turnaround/cast/' + key.replaceAll('-', '_') + '.py', root), 'utf8');
  const sheet = recipe.match(/^SHEET, GROUND\s*=\s*['"]([^'"]+)/m)[1];
  const folder = sheet.includes('_Drivers') ? 'nightmares/Sheets' : alt ? 'alternate-turnarounds' : 'turnarounds';
  const reference = '../../../docs/images/drivers/' + folder + '/' + sheet;
  if (!existsSync(new URL(reference, review))) throw Error('Missing sheet for ' + key);
  for (const prefix of ['driver-', 'profile-']) {
    if (statSync(new URL(prefix + key + '.png', review)).mtimeMs < statSync(file).mtimeMs) {
      throw Error('Render again — ' + key);
    }
  }
  const name = escape(driverOf(id, alt).name);
  const ref = escape(meta.headSource ? meta.headSource.replaceAll('_', ' ') + ' / ' + meta.bodySource : 'Hand sculpt');
  const blend = existsSync(new URL('blend/' + key + '.blend', review));
  return '[' + JSON.stringify([key, name, ref, blend]) + ',\n' + JSON.stringify(reference) + ']';
}

const entries = ALL_IDS.map(id => '[' + JSON.stringify(escape(FIGHTERS[id].name)) +
  ',\n' + card(id, false) + ',\n' + card(id, true) + ']');
writeFileSync(new URL('drivers.html', review), `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rustfang • Drivers</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:0 4vw 8vh;max-width:1750px;background:#161619;
color:#f3efdf;font:16px system-ui}
header,figcaption{display:flex;align-items:center;gap:12px}
header{position:sticky;top:0;background:#161619;flex-wrap:wrap;padding:18px 0;border-bottom:1px solid #525154}
h1,h2{font:italic 900 clamp(24px,3.6vw,54px)/1 Impact,system-ui;letter-spacing:.02em;margin:0;text-transform:uppercase}
h2{font-size:24px;margin:36px 0 12px}b{color:#ff8052;font:700 14px monospace}
small,input{margin-left:auto;color:#cdc9bf}
input{background:#28282b;border:1px solid #747474;padding:10px 14px;font:inherit;border-radius:5px;max-width:100%}
div{display:grid;grid-template-columns:1fr 1fr;gap:14px}figure{background:#28282b;margin:0}
img{width:100%;height:auto;display:block}figcaption{padding:12px;font-weight:bold}
figcaption{flex-wrap:wrap}figcaption a{color:#ff996f;font:bold 14px monospace}
article{display:grid;grid-template-columns:864fr 512fr;background:#414141}
.faces article{grid-template-columns:1fr 1fr}
.faces article a:first-child img{aspect-ratio:1;object-fit:cover;object-position:right}
button{background:#303033;border:1px solid #777;color:inherit;border-radius:5px;
padding:10px 14px;font:inherit;cursor:pointer}
button[aria-pressed=true]{color:#18181b;background:#ff996f;border-color:#ff996f}
article a:hover{opacity:.9}
@media(max-width:760px){div{grid-template-columns:1fr}input{width:100%}header{gap:8px}body{padding:0 12px}}
</style>
<header><h1>Rustfang / Drivers</h1><b id="total">${ALL_IDS.length} PAIRS</b>
<a href="machines.html" style="color:#ff996f">Machines</a>
<input type="search" aria-label="Filter drivers" placeholder="Driver, machine or head">
<button aria-pressed="true">Faces only</button></header>
<p>Select a view for full size. Open Sheet to compare it with the original turnaround.</p>

<main></main>
<script>
const drivers = [
${entries.join(',\n')}
];
function figure([[key, name, ref, editable], reference], index) {
  const image = 'driver-' + key + '.png', profile = 'profile-' + key + '.png';
  const label = index ? 'ALT' : 'BASE';
  const link = editable ? '<a href="blend/' + key + '.blend" download>.blend</a>' : '';
  return '<figure><article><a href="' + image + '"><img loading="lazy" width="864" height="512" src="' +
    image + '" alt="' + name + ' front"></a><a href="' + profile + '"><img loading="lazy" width="512" height="512" ' +
    'src="' + profile + '" alt="' + name + ' profile"></a></article><figcaption><b>' + label + '</b> ' + name +
    '<small>' + ref + '</small><a href="' + reference + '" target="_blank" rel="noopener">Sheet ↗</a>' +
    link + '</figcaption></figure>';
}
document.querySelector('main').innerHTML = drivers.map(([name, ...cards], i) =>
  '<section><h2><b>' + String(i+1).padStart(2,'0') + '</b> ' + name + '</h2><div>' +
  cards.map(figure).join('') + '</div></section>').join('');

const rows = [...document.querySelectorAll('section')];
document.body.classList.add('faces');
document.querySelector('button').onclick = event => {
  event.currentTarget.setAttribute('aria-pressed', document.body.classList.toggle('faces'));
};
document.querySelector('input').oninput = event => {
  const query = event.target.value.trim().toLowerCase();
  for (const row of rows) row.hidden = !row.textContent.toLowerCase().includes(query);
  document.getElementById('total').textContent = rows.filter(row => !row.hidden).length + ' PAIRS';
};
</script></html>`);
