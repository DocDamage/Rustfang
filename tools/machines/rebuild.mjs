// Run on Windows/Linux/macOS: set BLENDER_PATH to Blender 5.3 executable and install three@0.170.0.
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ALL_IDS as EVERYONE, GUESTS } from '../../src/config/fighters.js';
// The midway clowns were only ever forged, so they have no meshes of this kind.
const ALL_IDS = EVERYONE.filter((id) => !GUESTS.includes(id));
const root=fileURLToPath(new URL('../../',import.meta.url)),tmp=mkdtempSync(join(tmpdir(),'rustfang-machines-'));
const blender=process.env.BLENDER_PATH||'blender';
function run(bin,args) {
  const r=spawnSync(bin,args,{cwd:root,stdio:'inherit'});
  if(r.error)throw r.error;if(r.status!==0)throw new Error(bin+' exited '+r.status);
}
const version=spawnSync(blender,['--version'],{encoding:'utf8'});
if(!/^Blender 5\.3\./.test(version.stdout??''))throw new Error('Point BLENDER_PATH at Blender 5.3.x');
run(process.execPath,['tools/machines/extract.mjs',tmp]);
const keys=ALL_IDS.flatMap(id=>[id,id+'-alt']);
for(let i=0;i<keys.length;i+=4)
  run(blender,['-b','--factory-startup','--python-exit-code','1','-t','4','--python',
    'tools/machines/build.py','--',tmp,...keys.slice(i,i+4)]);
const dir=join(root,'src/vehicles/blender-mesh');
const names=keys.sort();
const imports=names.map((k,i)=>{
  const path='./'+k+'.js';
  return `import m${i} from '${path}';`;
});
const entries=names.map((k,i)=>`  '${k}': m${i},`);
const index=[...imports,'','export const MACHINE_MESHES = {',...entries,'};',''].join('\n');
writeFileSync(join(dir,'index.js'),index);
run(process.execPath,['tools/machines/test-meshes.mjs']);
run(process.execPath,['tools/machines/test-moving-shells.mjs']);
run(process.execPath,['tools/machines/test-outline.mjs',tmp,join(root,'docs/MACHINE-OUTLINE-VALIDATION.json')]);
const report=join(root,'docs/MACHINE-BLENDER-VALIDATION.json');
run(blender,['-b','--python-exit-code','1','--python','tools/machines/validate.py','--',tmp,report,...keys]);
console.log('Complete. Temporary native extraction:',tmp);
