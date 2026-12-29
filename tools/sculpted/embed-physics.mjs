import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { basename, extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { validatePhysics } from '../../src/drivers/physics-config.js';

// Only the JSON header changes. Binding indices refer to the final vertex stream.
export function embedPhysics(bytes, physics, name) {
  const raw = gunzipSync(bytes);
  if (!['RF25','RFS1'].includes(raw.toString('ascii',0,4))) throw Error('Expected RF25 or RFS1');
  const offset = 8 + raw.readUInt32LE(4);
  if (offset >= raw.length || offset % 4) throw Error('Invalid model header');
  const info = JSON.parse(raw.toString('utf8',8,offset));
  info.physics = physics;
  if (!validatePhysics(info,info.id ?? name)) throw Error('Missing physics');
  if (physics.bodyHash) {
    if (raw.toString('ascii',0,4) !== 'RFS1') throw Error('Requires RFS1 bindings');
    const box = Buffer.alloc(48);
    info.box.flat().forEach((x,i)=>box.writeDoubleLE(x,8*i));
    let cursor = offset;
    for (const part of info.parts) {
      const n = part.vertices;
      if (part.name === 'body') {
        const stamp = createHash('sha256').update(box).update(raw.subarray(cursor,cursor+n*6)).digest('hex');
        if (stamp !== physics.bodyHash) throw Error('Stale body bindings. Re-export from Blender.');
        break;
      }
      cursor += 26*n + 2*(n%2) + 4*part.indices + part.morphs.reduce((s,[,rows])=>s+8*rows,0);
    }
  }
  const json = Buffer.from(JSON.stringify(info));
  const header = Buffer.alloc(8 + Math.ceil(json.length/4)*4,32);
  raw.copy(header,0,0,4);
  header.writeUInt32LE(header.length-8,4);
  json.copy(header,8);
  return gzipSync(Buffer.concat([header,raw.subarray(offset)]),{level:9});
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [model,source,target=model] = process.argv.slice(2);
  if (!source) throw Error('Usage: node tools/sculpted/embed-physics.mjs model physics.json [output]');
  const bytes = embedPhysics(readFileSync(model),JSON.parse(readFileSync(source,'utf8')),basename(model,extname(model)));
  const tmp = target+'.'+process.pid+'.tmp';
  writeFileSync(tmp,bytes,{flag:'wx'});
  renameSync(tmp,target);
  console.log(target,bytes.length,'bytes');
}
