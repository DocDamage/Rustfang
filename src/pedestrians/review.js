import { catalog, parseKey, recipe, sources } from './catalog.js';

const key='rustfang.pedestrian-review.v1';
const kinds=['saved','rejected','issues'];
export function reviewStore() {
  const data={saved:{},rejected:{},issues:{}};
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    for (const kind of kinds) for (const [k,v] of Object.entries(saved?.[kind]??{})) {
      if (kind==='issues' && sources.includes(k)) data.issues[k]=String(v);
      if (kind!=='issues' && parseKey(k)?.number && v) data[kind][k]=true;
    }
  } catch { /* A blocked store can still use the in-memory review and download it. */ }
  return {
    data,
    update(kind,k,value) {
      if (value) data[kind][k]=value;
      else delete data[kind][k];
      if (kind==='saved') delete data.rejected[k];
      if (kind==='rejected') delete data.saved[k];
      try { localStorage.setItem(key,JSON.stringify(data)); return true; }
      catch { return false; }
    },
    blocked() { return new Set([...Object.keys(data.issues),...Object.keys(data.rejected)]); },
    get count() { return kinds.reduce((n,k)=>n+Object.keys(data[k]).length,0); },
  };
}

function download(name,text,mime) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:mime}));
  a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}

export function reviewDialog(review, open) {
  const el=id=>document.getElementById(id);
  const {data}=review;
  function list() {
    const kind=el('shelf').value;
    const rows=Object.entries(data[kind]).map(([key,reason])=>{
      const look=kind==='issues'?recipe(key,1):parseKey(key);
      const row=document.createElement('button');
      row.textContent=[key.toUpperCase(),look.role,kind==='issues'?reason:look.title].join('  ·  ');
      row.onclick=()=>{
        el('book').close();
        open(look);
      };
      return row;
    });
    el('records').replaceChildren(...(rows.length?rows:['No entries yet.']));
  }
  el('library').onclick=()=>{
    list();
    el('book').showModal();
  };
  el('close').onclick=()=>el('book').close();
  el('shelf').onchange=list;
  el('export').onclick=()=>{
    download('rustfang-review.json',JSON.stringify({version:1,...data},null,2),'application/json');
  };
  el('csv').onclick=()=>{
    const rows=['Key,Source,Role,Name,Style,Pattern,Requested accessory,Potential donor,Requested swap,Review,'+
      'Collection,Requested cut,Requested activity'];
    function* reviewed() {
      yield* catalog();
      for(const k of [...Object.keys(data.saved),...Object.keys(data.rejected)])if(k.includes('~'))yield parseKey(k);
    }
    for (const l of reviewed()) {
      const status=data.issues[l.id]?'Source flagged':data.rejected[l.key]?'Rejected':data.saved[l.key]?'Saved':'';
      const values=[l.key,l.id,l.role,l.name,l.title,l.print,l.gear,l.donor||'',l.swap,status,
        l.collection,l.cut,l.activity];
      rows.push(values.map(v=>'"'+v.replaceAll('"','""')+'"').join(','));
    }
    download('rustfang-street-cast.csv',rows.join('\r\n'),'text/csv;charset=utf-8');
  };
}
