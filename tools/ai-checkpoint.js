import {filterCommand} from '../src/modes/objectives.js';
// Controlled objective for a practice session. Only the checkpoint and mode
// are supplied here. The actual crew selects all stick and button inputs.
import {createCrew} from '../src/ai/crew.js';
import {rulesFor} from '../src/modes/catalog.js';
import {createCommand} from '../src/core/input/actions.js';
import {stepWorld} from '../src/core/sim.js';
export function checkpoint(w,goal){
  const f=w.hero,crew=createCrew(w,[f],1),brain=crew.brains[0];
  const mode={rules:rulesFor('death-race'),points:[goal],stats:new Map([[f,{checkpoint:0}]])};
  const bout={phase:'fight',rule:'hybrid',mode};
  const commands=w.fighters.map(a=>a===f?crew.commands[0]:createCommand());
  const intents=new Set(),forms=new Set([f.form]);
  return {brain,bout,intents,forms,tick(){
    const old=w.bout;
    try{w.bout=bout;crew.think();commands[w.fighters.indexOf(f)]=filterCommand(w,f,crew.commands[0]);
    }finally{w.bout=old;}
    if(brain.intent)intents.add(brain.intent);
    stepWorld(w,commands);
    forms.add(f.form);
  }};
}
