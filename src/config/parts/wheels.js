// Wheels on the road, and hold on a wall.
export default {
  slicks: { name: 'Slicks', good: 'Corners 20% harder', bad: 'Climbs 20% slower',
    tune: { turn: 1.2, grip: 1.4, climb: 0.8 } },
  spikes: { name: 'Spikes', good: 'Climbs 40% faster', bad: 'Barely drifts',
    tune: { climb: 1.4, drift: 0.75 } },
  monster: { name: 'Monster Tires', good: 'Jumps 20% harder', bad: '7% less top speed',
    tune: { jump: 1.2, top: 0.93 } },
  treads: { name: 'Tank Treads', good: 'Gets thrown 20% less far', bad: 'Leaps 30% shorter',
    tune: { give: 0.8, leap: 0.7 } },
};
