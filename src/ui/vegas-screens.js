import { fremont,sphere } from '../render/world/vegas-media.js';
import { horrorClips } from '../render/world/vegas-horror.js';

const modes=[null,'all',...horrorClips.keys()];

// File handles stay local to this tab. Test the first frame before replacing a working show.
const pending=new Map();
function choose(channel,nav){
  const picker=document.createElement('input');
  picker.type='file';
  picker.accept='video/mp4,video/webm,.mp4,.webm';
  picker.onchange=()=>{
    const file=picker.files[0];
    if(!file)return;
    pending.set(channel,file);
    nav.say('');
    const probe=document.createElement('video'),url=URL.createObjectURL(file);
    probe.muted=probe.playsInline=true;
    const timeout=setTimeout(()=>finish(false),12000);
    function finish(ok){
      clearTimeout(timeout);
      probe.onloadeddata=probe.onerror=null;
      probe.removeAttribute('src');
      probe.load();
      URL.revokeObjectURL(url);
      if(pending.get(channel)!==file)return;
      pending.delete(channel);
      if(ok)channel.select(file);
      else nav.say('Cannot play this file. Try a VP9 WebM or H.264 MP4.');
    }
    probe.onloadeddata=()=>finish(probe.videoWidth>0&&probe.videoHeight>0);
    probe.onerror=()=>finish(false);
    probe.src=url;
    probe.load();
  };
  picker.click();
}
export function vegasScreens(nav){
  function setHorror(channel,mode){
    pending.delete(channel);
    nav.say('');
    channel.showHorror(mode);
  }
  function rows(name,channel){
    return [
      {label:name,live:true,value:()=>channel.label.length>26?channel.label.slice(0,22)+'…':channel.label,
        note:'Choose a local WebM or MP4. Videos loop silently for this session.',
        press:()=>choose(channel,nav)},
      {label:name+' horror',value(){
        const mode=channel.horrorMode;
        if(mode===null)return 'Off';
        return mode==='all'?'Play all · '+horrorClips.length:(mode+1)+' · '+horrorClips[mode].title;
      },note:'Play all scenes in order or loop one. Off restores the original film.',
        adjust(step){
          const index=modes.indexOf(channel.horrorMode);
          setHorror(channel,modes[(index+step+modes.length)%modes.length]);
        }},
      {label:name+' layout',value:()=>channel.panorama?'Full wrap':'Auto repeat',
        note:'Repeat ordinary clips to fit, or stretch a panorama over the entire display.',
        adjust:()=>channel.toggle()},
      {label:'Restore '+channel.title,note:'Switch back to the included film and automatic layout.',
        press(){pending.delete(channel);nav.say('');channel.select(null);if(channel.panorama)channel.toggle();}},
    ];
  }
  return {title:'VEGAS SCREENS',rows:[
    {label:'Play horror on both',note:'Start silent horror reels at different scenes on each screen.',
      press(){for(const channel of [fremont,sphere])setHorror(channel,'all');}},
    ...rows('Fremont',fremont),...rows('Sphere',sphere),
    {label:'Back',press:nav.back}]};
}
