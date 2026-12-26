// Geographic asset loader. Does not register this master as a small arena or apply a map scale.
const BASE = new URL('../../../assets/stages/elm-city/', import.meta.url);

async function fetchFile(file) {
  const response = await fetch(new URL(file, BASE));
  if (!response.ok) throw new Error('Elm City asset unavailable: ' + file);
  return response;
}

export async function openElmCity() {
  const manifest = await (await fetchFile('manifest.json')).json();
  if (manifest.crs !== 'EPSG:6433' || manifest.units !== 'm' || manifest.schema !== 1) {
    throw new Error('Unexpected Elm City asset schema');
  }
  return manifest;
}

export async function loadElmBytes(file) {
  const response = await fetchFile(file);
  if (!globalThis.DecompressionStream) throw new Error('This browser does not support gzip assets');
  const bytes = new Uint8Array(await response.arrayBuffer());
  // Some hosts send a Content-Encoding header, in which case fetch already decompresses.
  if (bytes[0] !== 31 || bytes[1] !== 139) return bytes;
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function loadElmFile(file){return JSON.parse(new TextDecoder().decode(await loadElmBytes(file)));}

// Avoid materialising a JS array with one boxed element per pixel of the expanded land-cover atlas.
export function decodeBytes(text){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text);
  const data=atob(text),bytes=new Uint8Array(data.length);
  for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
  return bytes;
}

export function decodeTerrain(terrain) {
  const bytes = decodeBytes(terrain.cmLE);
  if (bytes.length !== terrain.rows * terrain.cols * 2) throw new Error('Corrupt Elm City terrain tile');
  const view = new DataView(bytes.buffer);
  const samples = new Float32Array(terrain.rows * terrain.cols);
  for (let i=0;i<samples.length;i++) samples[i] = view.getInt16(i*2,true)/100;
  return { ...terrain, samples };
}

export function terrainHeight(grid,x,z) {
  const c=Math.min(grid.cols-1,Math.max(0,(x-grid.origin[0])/grid.step));
  const r=Math.min(grid.rows-1,Math.max(0,(z-grid.origin[1])/grid.step));
  const c0=Math.floor(c),r0=Math.floor(r),c1=Math.min(c0+1,grid.cols-1),r1=Math.min(r0+1,grid.rows-1);
  const at=(i,j)=>grid.samples[i*grid.cols+j];
  const a=at(r0,c0)*(1-c+c0)+at(r0,c1)*(c-c0);
  const b=at(r1,c0)*(1-c+c0)+at(r1,c1)*(c-c0);
  return a*(1-r+r0)+b*(r-r0);
}
