// Loopback only. Always re-read the art so a fresh Blender bake is visible on Reload art.
import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { dirname, extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=await realpath(join(dirname(fileURLToPath(import.meta.url)),'..'));
const port=Number(process.argv[2]??8790);
const local=await realpath(join(root,'node_modules/three/build/three.module.min.js')).catch(()=>null);
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml',
  '.webp':'image/webp','.rfp':'application/octet-stream','.rfm':'application/octet-stream',
  '.png':'image/png','.ogg':'audio/ogg'};
const paths=/^(?:src\/|styles\/|assets\/(pedestrians|machines|covers|drivers)\/)/;
const three=/^node_modules\/three\/(build|examples\/jsm)\//;
const entries=['index.html','showroom.html','pedestrians.html','fang.svg'];
createServer(async (req,res)=>{
  try {
    if (req.headers.host!=='127.0.0.1:'+port && req.headers.host!=='localhost:'+port) throw Error();
    if (!['GET','HEAD'].includes(req.method)) throw Error();
    const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1))||'pedestrians.html';
    if (!paths.test(name) && !three.test(name) && !entries.includes(name)) throw Error();
    if (!/^[a-zA-Z0-9._ /-]+$/.test(name) || name.includes('..')) throw Error();
    const path=await realpath(join(root,name));
    const ext=extname(path);
    if (!path.startsWith(root+sep) || !mime[ext]) throw Error();
    let file=await readFile(path);
    if (local && ext==='.html') {
      file=file.toString().replaceAll('https://cdn.jsdelivr.net/npm/three@0.170.0/','./node_modules/three/');
    }
    res.writeHead(200,{'Content-Type':mime[ext],'Cache-Control':'no-store'});
    res.end(file);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port,'127.0.0.1',()=>console.log('Street cast at http://127.0.0.1:'+port+'/pedestrians.html'));
