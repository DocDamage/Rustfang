// Bundle a file:// and GitHub Pages build. The installed game and save data are never copied.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_IDS } from '../src/config/fighters.js';
import { FOLK } from '../src/config/folk.js';
import { crowdOf } from '../src/crowd/crowd.js';
import { PASSENGERS, TOWN } from '../src/showroom/town.js';
import { FORGED } from '../src/vehicles/forged/index.js';

const require = createRequire(import.meta.url);
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const [, , destination, compiler, kit] = process.argv;
if (!destination) throw new Error('Pass an empty output directory');
const out = resolve(destination);
const three = kit ? resolve(kit) : dirname(dirname(require.resolve('three')));
const modulePath = join(three, 'build/three.module.js');
const source = readFileSync(modulePath, 'utf8');
if (!/['"]170['"]/.test(source.slice(0, 500))) throw new Error('Use Three.js r170 for the ink shaders');
if (existsSync(out) && readdirSync(out).length) throw new Error('Output directory must be empty');
const { buildSync } = require(compiler ? resolve(compiler) : 'esbuild');
const { outputFiles } = buildSync({
  absWorkingDir: root,
  entryPoints: ['src/showroom/main.js'],
  alias: { three: modulePath, 'three/addons': join(three, 'examples/jsm') },
  // Shared stage modules initialize URLs even in the showroom. Classic scripts have no import.meta.
  define: { 'import.meta.url': 'document.baseURI' },
  bundle: true, write: false, format: 'iife', minify: true, legalComments: 'inline', target: 'es2022',
});
const html = readFileSync(join(root, 'showroom.html'), 'utf8')
  .replace(/  <script type="importmap">[\s\S]*?<\/script>\s*/, '')
  .replace(/<a id="(?:back|street)"[^>]*>.*?<\/a>/g, '')
  .replace('type="module" src="src/showroom/main.js"', 'src="showroom.js?v=18"');
mkdirSync(join(out, 'assets/covers'), { recursive: true });
mkdirSync(join(out, 'assets/sculpted'), { recursive: true });
for (const file of ['fang.svg', 'LICENSE', 'styles/base.css', 'styles/showroom.css', 'styles/colors.css']) {
  cpSync(join(root, file), join(out, file));
}
for (const id of ALL_IDS) {
  const file = 'assets/covers/' + id + '.webp';
  cpSync(join(root, file), join(out, file));
}
writeFileSync(join(out, 'index.html'), html);
// Classic scripts can load from file:// even where fetch and ES modules cannot.
// A script holds one gzipped model, so opening the page doesn't parse the entire roster.
function modelFiles(names, extension) {
  return Object.fromEntries(names.map(name => {
    const bytes = readFileSync(join(root, 'assets/sculpted', name + extension));
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    const file = 'assets/sculpted/' + name + extension + '.' + version + '.js';
    writeFileSync(join(out, file), 'document.currentScript.model="' + bytes.toString('base64') + '";');
    return [name, file];
  }));
}

// Included in the output verbatim. Concurrent requests for one file share a promise.
function library(files) {
  const models = {};
  for (const [name, file] of Object.entries(files)) {
    let pending;
    Object.defineProperty(models, name, { enumerable: true, get() {
      return pending ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = file;
        script.onload = script.onerror = () => {
          script.remove();
          if (script.model) resolve(script.model);
          else {
            pending = undefined;
            reject(new Error('Cannot load ' + file));
          }
        };
        document.head.append(script);
      });
    } });
  }
  return models;
}

const names = ALL_IDS.flatMap(id => [id, id + '-alt']);
const machineKeys = [...new Set(names.map(name => FORGED[name].file ?? name))];
const sculpts = modelFiles(names, '.rfs');
const machines = modelFiles(machineKeys, '.rfm');
const portraits = Object.fromEntries(names.map(name => [name, 'data:image/webp;base64,' +
  readFileSync(join(root, 'assets/drivers', name + '.webp')).toString('base64')]));
// Everybody who might turn up as a passenger in a demonstration.
const folk=Object.fromEntries(crowdOf(TOWN).slice(0,PASSENGERS).map((who)=>[FOLK[who],
  readFileSync(join(root,'assets/pedestrians',FOLK[who]+'.rfp')).toString('base64')]));
const data = { RUSTFANG_PORTRAITS: portraits, RUSTFANG_FOLK: folk };
const boot = `((library) => {
  Object.assign(globalThis, ${JSON.stringify(data)});
  globalThis.RUSTFANG_SCULPTS = library(${JSON.stringify(sculpts)});
  globalThis.RUSTFANG_MACHINES = library(${JSON.stringify(machines)});
})(${library});`;
writeFileSync(join(out, 'showroom.js'), boot + outputFiles[0].text);
writeFileSync(join(out, '.nojekyll'), '');
const license = join(three, 'LICENSE');
const mit = readFileSync(join(root, 'LICENSE'), 'utf8');
const notice = mit.replace(/^Copyright.*$/m, 'Copyright © 2010-2024 Three.js Authors');
writeFileSync(join(out, 'THREE-LICENSE.txt'), existsSync(license) ? readFileSync(license) : notice);
writeFileSync(join(out, 'README.md'), `# Rustfang Showroom

Open **index.html** in a modern WebGL 2 browser. All ${ALL_IDS.length} drivers and their alternates
(${names.length} appearances), their portraits and both machine forms are included.
Keep the assets folder beside index.html. The showroom loads sculpted models as you select them.
The showroom works offline. It has no account, campaign data, radio downloads or server dependencies.

## Controls

- Select Driver to inspect the driver for each machine. Machine returns to the mechanical forms.
- In Driver view, use Kit or T to cycle six weapon pairs. Share a selection with #sawtooth/driver?alt=1&kit=2.
- Select an original or ALT portrait, or press the left and right arrows to change appearance.
- All alternates are available to preview without a game profile or unlock.
- Choose Factory paint or preview any of the six prize paints. The share link includes the selected finish.
- Press T to transform. Select a move to demonstrate it. Play all runs the filtered list for the current form.
- Drag to orbit. Use the wheel or the + and − controls to zoom. R toggles spin.
- Pause with Space and replay with Enter while the canvas has focus. Cycle speed for slow motion.
- H hides the controls for capture. H or Escape restores them.
- Share a fighter or move using the address in the browser while that preview is active.

The showroom uses the playable versions of each character. Some attacks start with a charged meter,
a practice opponent or a prepared airborne state. Arena interactions and campaign encounters stay in the game.

## Host on GitHub Pages

Put the **contents** of this folder in the root of a repository, with index.html at the top level.
In Settings → Pages, select Deploy from a branch, your branch and /(root), then save.
No build command or external asset host is needed. Keep both license files with the app.

## Acknowledgements

Rustfang is distributed under [MIT](LICENSE). The bundled Three.js r170 renderer and geometry utilities
are covered by [their MIT license](THREE-LICENSE.txt).
`);
console.log('Standalone viewer written to', out);
