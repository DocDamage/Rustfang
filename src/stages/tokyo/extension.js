import {fetchPage} from './pages.js';
const root=new URL('../../../assets/stages/tokyo/extension/',import.meta.url);
async function read(file){
  const response=await fetch(new URL(file,root));
  if(!response.ok)throw Error('Missing Tokyo extension '+file);
  return new Uint8Array(await response.arrayBuffer());
}
async function inflate(bytes){
  if(bytes[0]!==31)return bytes;
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
let index;
export async function extension(plan){
  index??=Promise.all(['index.json','tunnels.json.gz','metro.json.gz'].map(async file=>
    JSON.parse(new TextDecoder().decode(await inflate(await read(file)))))).catch(e=>{index=null;throw e;});
  const [catalog,tubes,metro]=await index,region=plan.region,cache=new Map();
  const {bounds:[minX,minZ,maxX,maxZ],pages}=catalog[region];
  if(region!=='tama')Object.assign(plan.colliders.bounds,{minX,minZ,maxX,maxZ});
  if(!plan.island)plan.metro=metro;
  plan.tunnels=tubes[region]??{};
  return async key=>{
    if(!pages[key])return fetchPage(key);
    const [part,start,length]=pages[key];
    if(!cache.has(part)){
      if(cache.size>=5)cache.delete(cache.keys().next().value);
      cache.set(part,read(region+'-'+part+'.bin').catch(e=>{cache.delete(part);throw e;}));
    }
    const bytes=await cache.get(part);
    return inflate(bytes.subarray(start,start+length));
  };
}
