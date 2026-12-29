import { sculptOf } from '../drivers/sculpts.js';
import { colorEditor } from './editor.js';
import { driverPaint } from './driver.js';
import { machinePaint } from './machine.js';
import { decode, encode } from './palettes.js';

export function studio(el,params,share) {
  const designs=new Map();
  const panel=el('colors');
  let first=true,formKey,design,session;
  const sync=colorEditor(el('color-toggle'),el('colors'),next=>{
    if(!session)return;
    design[formKey]=next;
    session.apply(next);
    share();
  });
  function release() {
    session?.release();
    session=null;
    el('color-toggle').disabled=true;
  }
  return {
    release,
    open(view,id,alt,mode){
      release();
      const key=id+(alt?'-alt':'');
      if(!designs.has(key)){
        const entry={};
        if(first)for(const field of ['driver','car','robot'])entry[field]=params.get(field);
        designs.set(key,entry);
      }
      first=false;
      design=designs.get(key);
      formKey=mode;
      session=mode==='driver'?driverPaint(sculptOf({id,alt}),view.driverRig):mode==='guest'?null:machinePaint(view);
      if(!session)return sync(key,null);
      const {labels,random,hint}=session;
      if(typeof design[mode]!=='object'||!design[mode]){
        design[mode]=decode(design[mode],mode==='driver'?{...labels,iris:true}:labels)??{};
      }
      session.apply(design[mode]);
      sync(key+mode,labels,design[mode],random,hint);
    },
    write(options) {
      for(const [mode,entry] of Object.entries(design??{})){
        const text=typeof entry==='string'?entry:encode(entry??{});
        if(text)options.set(mode,text);
      }
    },
    inspect(){
      return formKey==='driver'&&!panel.hidden&&!document.body.classList.contains('clean')&&
        ['eyes','skin','hair'].includes(panel.querySelector('select').value);
    },
    tick(){session?.tick?.();},
  };
}
