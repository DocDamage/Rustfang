// One readable contact near the action. A burst shares a total and a guard break owns its follow-up hit.
export function trackContact(world) {
  let last = null;
  const { events } = world;
  const clear = () => { last = null; };
  events.on('bout', clear);
  events.on('fight', clear);
  events.on('boutOver', clear);
  function show(target, label, tone, damage = 0, shot = false) {
    const at = world.time;
    const age = at - last?.at;
    const same = last?.target === target && age >= 0;
    if (same && last.label === 'GUARD BREAK' && age < 0.02 && damage) {
      last.damage = damage;
      return;
    }
    if (shot && last?.tone && age >= 0 && age < 0.25) return;
    if (shot && same && last.shot && age < 0.16) damage += last.damage;
    last = { target, at, label, tone, damage, shot, hero: world.hero, life: tone ? 0.68 : 0.42 };
  }
  events.on('hit', (h) => {
    if (!world.hero || h.attacker !== world.hero || !h.target || !(h.damage > 0)) return;
    const label = h.open ? 'COUNTER' : h.perfect ? 'PERFECT' : '';
    show(h.target, label, label ? 'gold' : h.heavy ? 'hard' : '', h.damage, h.shot);
  });
  function defend({ by, from }, label, tone) {
    if (!world.hero || !by) return;
    if (by === world.hero) show(by, label, tone);
    else if (from === world.hero) show(by, label, 'hard');
  }
  events.on('blocked', (e) => defend(e, 'BLOCK', ''));
  events.on('parry', (e) => defend(e, e.perfect ? 'PERFECT PARRY' : 'PARRY', 'gold'));
  events.on('shattered', (e) => defend(e, 'GUARD BREAK', 'hard'));
  return () => {
    if (!last) return null;
    const age = world.time - last.at;
    if (age < 0 || age > last.life || world.hero !== last.hero) clear();
    return last;
  };
}
