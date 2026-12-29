import { fallbackPortrait } from '../drivers/portrait.js';
import { css } from '../core/color.js';

export function rosterButtonsFor(entries,roster,select,isDriver){
  return entries.map(entry=>{
    const button = document.createElement('button');
    if (entry.human) {
      button.className = 'contestant-portrait';
      button.ariaLabel = entry.name;
      button.textContent = entry.human.short;
      button.onclick = () => select(entry);
      roster.append(button);
      return button;
    }
    const image = new Image();
    button.title=button.ariaLabel=entry.name;
    button.dataset.appearance=entry.key;
    image.onerror=()=>{if(isDriver()&&!image.src.startsWith('data:'))image.src=fallbackPortrait(entry.id,entry.alt);};
    image.alt='';image.src='assets/covers/'+entry.id+'.webp';
    button.append(image);
    if(entry.alt){
      button.classList.add('alternate');
      button.style.setProperty('--accent',css(entry.edge));
      const label=document.createElement('small');label.textContent='ALT';
      button.append(label);
    }
    button.onclick=()=>select(entry);
    roster.append(button);
    return button;
  });
}
