// Bundle a file:// and GitHub Pages build. The installed game and save data are never copied.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_IDS } from '../src/config/fighters.js';
import { FOLK } from '../src/config/folk.js';
import { crowdOf } from '../src/crowd/crowd.js';
import { PASSENGERS, TOWN } from '../src/showroom/town.js';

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
  bundle: true, write: false, format: 'iife', minify: true, legalComments: 'inline', target: 'es2022',
});
const html = readFileSync(join(root, 'showroom.html'), 'utf8')
  .replace(/  <script type="importmap">[\s\S]*?<\/script>\s*/, '')
  .replace(/  <a id="back".*<\/a>\s*/, '')
  .replace('type="module" src="src/showroom/main.js"', 'src="showroom.js?v=17"');
mkdirSync(join(out, 'assets/covers'), { recursive: true });
for (const file of ['fang.svg', 'LICENSE', 'styles/base.css', 'styles/showroom.css']) {
  cpSync(join(root, file), join(out, file));
}
for (const id of ALL_IDS) {
  const file = 'assets/covers/' + id + '.webp';
  cpSync(join(root, file), join(out, file));
}
writeFileSync(join(out, 'index.html'), html);
const sculpts={},portraits={};
for(const id of ALL_IDS)for(const suffix of ['','-alt']){
  const name=id+suffix;
  const image=readFileSync(join(root,'assets/drivers',name+'.webp'));
  portraits[name]='data:image/webp;base64,'+image.toString('base64');
  sculpts[name]=readFileSync(join(root,'assets/drivers',name+'.rfm')).toString('base64');
}
const machines = Object.fromEntries(readdirSync(join(root, 'assets/machines')).filter((file) => file.endsWith('.rfm'))
  .map((file) => [file.slice(0, -4), readFileSync(join(root, 'assets/machines', file)).toString('base64')]));
// Everybody who might turn up as a passenger in a demonstration.
const folk=Object.fromEntries(crowdOf(TOWN).slice(0,PASSENGERS).map((who)=>[FOLK[who],
  readFileSync(join(root,'assets/pedestrians',FOLK[who]+'.rfp')).toString('base64')]));
const data={RUSTFANG_SCULPTS:sculpts,RUSTFANG_PORTRAITS:portraits,RUSTFANG_MACHINES:machines,RUSTFANG_FOLK:folk};
writeFileSync(join(out,'showroom.js'),'Object.assign(globalThis,'+JSON.stringify(data)+');'+outputFiles[0].text);
writeFileSync(join(out, '.nojekyll'), '');
const license = join(three, 'LICENSE');
const mit = readFileSync(join(root, 'LICENSE'), 'utf8');
const notice = mit.replace(/^Copyright.*$/m, 'Copyright © 2010-2024 Three.js Authors');
writeFileSync(join(out, 'THREE-LICENSE.txt'), existsSync(license) ? readFileSync(license) : notice);
writeFileSync(join(out, 'README.md'), `# Rustfang Showroom

Open **index.html** in a modern WebGL 2 browser. All 25 machines and 25 alternate chassis
(50 appearances), their portraits and both forms are included.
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
