import {FOLK} from '../../src/config/folk.js';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {gasIds,realismIds,reviewAssetKey,reviewOverrideIds,sewerIds} from '../../src/sculpted/realism.js';

const sheets='docs/images/pedestrians/turnarounds/';
const references=new Map(fs.readdirSync(sheets).filter(n=>n.endsWith('.png')).map(n=>[n.split('_')[0].toLowerCase(),n]));
const performers=JSON.parse(fs.readFileSync('tools/sculpted/musicians.json'));
for(const [id,{sheet}] of Object.entries(performers))assert.ok(FOLK.includes(id)&&fs.existsSync(sheet),id);
const rows=[['ID','Turnaround sheet','RFS file','Independent foot joints','Realism review']];
for (const id of FOLK) {
  const sewer=sewerIds.includes(id);
  const gas=gasIds.includes(id);
  const patrol=id==='rf001a';
  const override=reviewOverrideIds.includes(id);
  const assetName=reviewAssetKey(id);
  const asset='assets/sculpted/'+assetName+'.rfs';
  const dir='art/pedestrians/'+id.toUpperCase()+'/game/';
  const exists=fs.existsSync(asset);
  const captured=realismIds.includes(id)&&(!override||fs.existsSync(dir+'review-inputs.json'));
  if(captured) assert.ok(exists,'Missing game model '+id);
  let ankles=false,review='Pending';
  if(exists){
    const bytes=fs.readFileSync(asset),raw=gunzipSync(bytes);
    const info=JSON.parse(raw.toString('utf8',8,8+raw.readUInt32LE(4)));
    ankles=info.rest?.footBones?.join(',')==='43,44';
    if(captured){
      assert.ok(ankles && bytes.equals(fs.readFileSync(dir+id+'.rfs')));
      if (performers[id] || override || /^rf0(0[89]|10)/.test(id)) {
        for (const file of ['concept/live-action.png','pattern/pattern.png','realism/'+id.toUpperCase()+'.blend',
          'realism/front.png','realism/back.png','realism/portrait.png','actions.png','comparison.png']) {
          assert.ok(fs.statSync(dir+'../'+file).size>0,id+' missing '+file);
        }
        assert.match(fs.readFileSync(dir+'../grip.log','utf8'),/^PASS /,id+' grip audit');
        assert.ok(fs.readFileSync(dir+'../weights.log','utf8').includes(assetName+' '+info.parts[0].vertices+' vertices passed'),id+' skin weights');
      }
      const prop=id.startsWith('rf004')?'wand':id.startsWith('rf005')?'sack':id.startsWith('rf006')?'cone':id.startsWith('rf007')?'rake':id.startsWith('rf008')?'broom':id.startsWith('rf009')?'hotstick':id.startsWith('rf010')?'key':null;
      if(prop||override){
        const patternDir=dir+'../pattern/';
        const files=fs.readdirSync(patternDir).filter(f=>f.endsWith('.json'));
        assert.equal(files.length,1,id+' uniform draft');
        const {panels,stitches}=JSON.parse(fs.readFileSync(patternDir+files[0])).pattern;
        assert.ok(Object.keys(panels).length && stitches.length,id+' empty pattern');
        for(const seam of stitches){
          for(const {panel,edge} of seam.slice(0,2)){
            assert.ok(panels[panel]?.edges[edge],id+' invalid seam');
          }
        }
        for(const view of ['front','right','left','back','portrait']){
          assert.ok(fs.statSync(dir+view+'.png').size>0,id+' missing '+view);
        }
      }
      const hash=createHash('sha256').update(bytes).digest('hex');
      if(override){
        assert.equal(info.id,id,id+' internal model ID');
        const stamp=JSON.parse(fs.readFileSync(dir+'review-inputs.json'));
        assert.equal(stamp.asset,hash,id+' stale opt-in capture');
      }
      if (performers[id]) {
        const show=JSON.parse(fs.readFileSync(dir+'performance.json'));
        assert.ok(show.hash===hash && show.gl && show.renderer==='gear-redesign' && show.hdr && show.phase==='playing',id);
        assert.ok(show.frames===show.uniqueFrames && show.frames>=120 && show.tools.length && fs.statSync(dir+'performance.mp4').size>0,id);
      }
      for(const name of ['street','walk-loop','run-capture']){
        const check=JSON.parse(fs.readFileSync(dir+name+'.json'));
        assert.ok(check.renderer==='gear-redesign' && check.hdr && check.exposure>0,id+' '+name);
        assert.ok(check.hash===hash && check.gl && check.phase==='playing');
        if(name!=='street'){
          const run=name==='run-capture';
          if(prop && !run) assert.equal(check[prop+'Frames'],check.frames,id+' dropped '+prop);
          if(override){
            assert.ok(check.independentAnkleFrames>=check.frames/2,id+' independent ankles '+name);
            if(!run&&(sewer||gas)){
              const carry=sewer?'torch':'wrench';
              assert.equal(check[carry+'Frames'],check.frames,id+' dropped '+carry);
              assert.ok(check[carry+'GripMax']<=.006,id+' detached '+carry);
            }
          }
          assert.equal(check.source,run?'M_Neutral_Run_Loop_F.FBX':'M_Neutral_Walk_Loop_F.FBX');
          assert.ok(check.frames===check.uniqueFrames && check.fabFrames===check.frames && check.wraps>1);
          assert.ok(fs.statSync(dir+(run?'run':'walk-loop')+'.mp4').size>0);
        }else{
          for(const action of ['neutral','walk','run','work','flail']){
            assert.ok(check.captures.some(c=>c.action===action),id+' missing '+action);
            if(prop && (action==='walk'||action==='work')){
              assert.ok(check.captures.some(c=>c.action===action&&c.tools.includes(prop==="cone" && action==="work"?"jackhammer":prop)),id+' missing '+prop);
            }
          }
          if(sewer){
            const work=check.captures.find(c=>c.action==='work');
            assert.ok(work.tools.includes('line')&&work.tools.includes('cover'),id+' missing haul props');
            const {sewerHaul:haul}=check;
            assert.ok(haul?.frames===90 && haul.videoFrames===45 && haul.uniqueVideoFrames===45 &&
              haul.oneHandFrames+haul.bothHandsFrames===haul.frames && haul.bothHandsFrames>0 &&
              haul.left.releases>0 && haul.right.releases>0 &&
              haul.video?.avg_frame_rate==='30/1' && +haul.video.duration===1.5 &&
              fs.statSync(dir+'haul.mp4').size>0,id+' incomplete sewer haul');
          }
          if(patrol){
            const {patrolRadio:radio}=check;
            assert.ok(radio?.frames===270 && radio.videoFrames===270 && radio.uniqueVideoFrames===270 &&
              radio.contactFrames>=65 && radio.returnFrames>=100 &&
              radio.video?.avg_frame_rate==='30/1' && +radio.video.duration===9 &&
              fs.statSync(dir+'radio-call.mp4').size>0,id+' incomplete patrol radio cycle');
          }
          if(gas){
            const work=check.captures.find(c=>c.action==='work');
            assert.ok(work.tools.includes('wrench')&&work.tools.includes('riser'),id+' missing valve props');
            const {gasValve:valve}=check;
            assert.ok(valve?.frames===114 && valve.videoFrames===57 && valve.uniqueVideoFrames===57 &&
              valve.jawGapMax<=.005 && valve.wrenchGripMax<=.006 && valve.sweepMax>=.25 &&
              valve.video?.avg_frame_rate==='30/1' && +valve.video.duration===1.9 &&
              fs.statSync(dir+'valve.mp4').size>0,id+' incomplete gas valve cycle');
          }
        }
      }
      review='Opt-in game test captured';
    }
  }
  rows.push([id,references.has(id)?sheets+references.get(id):performers[id]?.sheet??'',exists?asset:'',ankles?'Yes':'',review]);
}
fs.writeFileSync('art/pedestrians/realism-roster.csv',rows.map(row=>row.map(v=>JSON.stringify(v)).join(',')).join('\n')+'\n');
const pending=rows.filter(r=>r[4]==='Pending');
console.log('Roster',FOLK.length,'captured',FOLK.length-pending.length,'pending',pending.length,
  'missing RFS',pending.filter(r=>!r[2]).length,'missing sheet',pending.filter(r=>!r[1]).length,
  'Next missing export',pending.find(r=>!r[2]));

