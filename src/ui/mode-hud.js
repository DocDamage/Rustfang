import { driverOf } from '../drivers/roster.js';
import { activeCinema } from '../modes/boss-cinema.js';
import { objectiveFor } from '../modes/objectives.js';
import { distance, record } from '../modes/state.js';
import { fill, make, textSetter } from './dom.js';

export function createModeHud() {
  const name = make('b'), info = make('span'), clock = make('span'), note = make('small');
  const title=make('strong','boss-title'), caption=make('small','boss-caption');
  const cinema=fill(make('div','boss-cinema'),title,caption);
  const root = fill(make('div', 'mode-hud'), name, info, clock, note, cinema);
  root.hidden = cinema.hidden = true;
  const setName = textSetter(name), setInfo = textSetter(info);
  const setClock = textSetter(clock), setNote = textSetter(note);
  const setTitle=textSetter(title),setCaption=textSetter(caption);
  return {
    root,
    update(world, f) {
      const m = world.bout?.mode;
      root.hidden = !m;
      if (!m) return;
      const cue=activeCinema(world);cinema.hidden=!cue;
      if(cue) {setTitle(cue.title.toUpperCase());setCaption(cue.caption+' · Jump to skip');}
      const r = m.rules, s = record(world, f), goal = objectiveFor(world, f);
      setName(r.name.toUpperCase());
      const objective = r.objective;
      let value = `SCORE ${Math.floor(s.score)}`;
      if (objective === 'race') {
        const lap = Math.min(r.goal, 1 + Math.floor(s.checkpoint / m.points.length));
        value = `LAP ${lap}/${r.goal} · GATE ${s.checkpoint % m.points.length + 1}/${m.points.length}`;
        if (s.lastLap) value += ` · BEST ${s.bestLap.toFixed(1)}s`;
      }
      else if (objective === 'waves') value = `WAVE ${m.wave}/${r.goal}` + (m.boss
        ? ` · ${m.boss.spec.name} P${m.boss.phase} · ${Math.ceil(100*m.boss.f.armor/m.boss.f.def.armor)}%` : '');
      else if (m.patrol) {
        const p=m.patrol,step=p.stages[p.index];
        value=(p.endless?`#${p.contract} ${p.label} · ${p.completed} DONE / ${p.failed} FAILED · `:'')
          + `MISSION ${Math.min(p.stages.length,p.index+1)}/${p.stages.length} · ${step?.label??'Complete'}`
          + (step?.hold ? ` · ${Math.floor(p.hold)}/${step.hold}s` : '');
      }
      else if (['core', 'ball', 'territory'].includes(objective)) {
        const other = Object.entries(m.scores).filter(([k]) => Number(k) !== s.team).map(([, v]) => v);
        value = `SCORE ${Math.floor(m.scores[s.team] ?? 0)}/${r.goal} · RIVAL ${Math.floor(Math.max(0, ...other))}`;
      }
      else if (objective === 'salvage' || objective === 'extraction') value = `SCRAP ${s.cargo}/${r.goal}`;
      else if (objective === 'convoy') {
        value = `CONVOY ${record(world, m.convoy)?.checkpoint ?? 0}/${m.points.length * r.goal}`;
      }
      else if (objective === 'roam') value = 'FREE ROAM';
      else if (objective === 'elimination' || objective === 'ring') value = `${world.bout.left} FIGHTERS LEFT`;
      setInfo(value);
      const left = Math.max(0, Math.ceil(r.minutes * 60 - m.elapsed));
      setClock(m.patrol?.endless ? Math.ceil(Math.max(0,m.patrol.deadline-m.elapsed))+'s'
        : r.minutes ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '');
      setNote([m.notice?.until>world.time?m.notice.message:'', m.patrol?.stages[m.patrol?.index]?.instruction,
        m.boss?.state==='windup'
        ? m.boss.spec.attack+' — DODGE!' : m.boss?.state==='recover' ? 'VULNERABLE — ATTACK!' : '',
        f.driver ? driverOf(f.def.id,f.variant).name+' · '+f.driver.gunName+' / '+f.driver.melee+
          ' · Transform changes kit' : s.lock
        ? `${s.lock.toUpperCase()} ONLY` : '',
        goal ? `${Math.round(distance(f.body, goal))} m to objective` : '',
        r.id === 'tag' ? 'Hold scores + Transform to tag' : '',
        r.form === 'limited' ? `${Math.max(0, 1 - s.flips)} flip left` : ''].filter(Boolean).join(' · '));
    },
  };
}
