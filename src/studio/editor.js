import { encode, irisDefault, pick, ramps, rgb } from './palettes.js';

// The host owns history. This panel only emits complete, immutable snapshots.
export function colorEditor(button,host,apply) {
  host.classList.add('dyes');
  host.hidden=true;
  host.innerHTML=`
    <div class="dye-row"><strong>Color studio</strong><button data-close>Done</button></div>
    <label>Part<select data-region aria-label="Part"></select></label>
    <div class="dye-row"><input type="color" data-tint aria-label="Custom color">
      <output>Original</output><button data-clear>Reset part</button></div>
    <div class="dye-grid"></div>
    <div class="dye-row"><button data-roll>Random part</button><button data-all>Random all</button></div>
    <details hidden><summary>Adjust eye placement</summary></details>
    <div class="dye-row"><button data-back>Undo</button><button data-reset>Reset colors</button></div>
    <small></small>`;
  const get=s=>host.querySelector(s);
  const part=get('select'), grid=get('.dye-grid'), tint=get('input'), adjust=get('details');
  let current={}, parts={}, key, undo=[], preset, kinds, message='';
  const inputs=['Spacing','Height','Size'].map((name,i)=>{
    const line=document.createElement('label'),range=document.createElement('input');
    range.type='range';
    range.min=i===2?0:1;
    range.max=255;
    range.value=128;
    range.onchange=()=>{
      const iris=inputs.map(b=>(+b.value).toString(16).padStart(2,'0')).join('');
      update({...current,iris});
    };
    line.append(name,range);
    adjust.append(line);
    return range;
  });
  function paint() {
    const field=part.value, value=current[field];
    const list=ramps(field);
    if(list!==kinds){
      kinds=list;
      grid.replaceChildren(...list.map(({name,colors})=>{
        const row=document.createElement('div'), title=document.createElement('button');
        title.textContent=name;
        title.title='Random shade from '+name;
        title.onclick=()=>choose(pick(colors.filter(hex=>hex!==current[part.value])));
        row.append(title);
        for(const hex of colors) {
          const chip=document.createElement('button');
          chip.title=name+' #'+hex;
          chip.dataset.hex=hex;
          chip.setAttribute('aria-label',chip.title);
          chip.style.background='#'+hex;
          chip.onclick=()=>choose(hex);
          row.append(chip);
        }
        return row;
      }));
    }
    adjust.hidden=field!=='eyes'||!parts.skin;
    const offsets=rgb(current.iris??irisDefault);
    inputs.forEach((input,i)=>input.value=offsets[i]);
    for(const b of grid.querySelectorAll('[data-hex]'))b.setAttribute('aria-pressed',String(b.dataset.hex===value));
    for(const option of part.options)option.textContent=(current[option.value]?'●  ':'')+parts[option.value];
    get('output').textContent=value?'#'+value.toUpperCase():'Original';
    tint.value='#'+(value||list[0].colors[5]);
    get('[data-clear]').disabled=!value&&!(field==='eyes'&&current.iris);
    get('[data-reset]').disabled=!Object.keys(current).length;
    get('[data-back]').disabled=!undo.length;
    get('[data-roll]').textContent='Random '+parts[field].split(' / ')[0].toLowerCase();
    get('small').textContent=message;
  }
  function update(next,remember=true) {
    if(encode(current)===encode(next))return;
    if(remember)undo=[...undo.slice(-19),current];
    current=next;
    paint();
    apply(next);
  }
  const choose=value=>update({...current,[part.value]:value});
  tint.onchange=()=>choose(tint.value.slice(1));
  part.onchange=paint;
  get('[data-clear]').onclick=()=>{
    const next={...current};
    delete next[part.value];
    if(part.value==='eyes')delete next.iris;
    update(next);
  };
  get('[data-reset]').onclick=()=>update({});
  get('[data-back]').onclick=()=>{if(undo.length)update(undo.pop(),false);};
  get('[data-roll]').onclick=()=>{
    const list=pick(ramps(part.value)).colors;
    choose(pick(list.filter(hex=>hex!==current[part.value])));
  };
  get('[data-all]').onclick=()=>{
    const next=current.iris?{iris:current.iris}:{};
    const palette=pick(ramps('top')).colors;
    const scheme=preset??Object.keys(parts);
    for(const [i,k] of scheme.entries()){
      const family=ramps(k);
      next[k]=family===ramps('top')?palette[(i*5+1)%12]:pick(pick(family).colors);
    }
    update(next);
  };
  function toggle(on) {
    host.hidden=!on;
    button.setAttribute('aria-pressed',String(on));
    host.parentElement.classList.toggle('color-open',on);
    if(on)paint();
  }
  button.onclick=()=>toggle(host.hidden);
  get('[data-close]').onclick=()=>toggle(false);
  return (id,labels,values={},randomKeys,hint='')=>{
    button.disabled=!labels;
    if(!labels)return toggle(false);
    if(key!==id || encode(values)!==encode(current))undo=[];
    if(key!==id || labels!==parts){
      const last=part.value;
      parts=labels;
      key=id;
      part.replaceChildren(...Object.keys(parts).map(k=>new Option(parts[k],k)));
      if(Object.hasOwn(parts,last))part.value=last;
    }
    current=values;
    preset=randomKeys;
    message=hint;
    if(!host.hidden)paint();
  };
}
