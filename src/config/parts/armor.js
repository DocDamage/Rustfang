// Plating. The numbers in the plan were for a third of today's armor, so they are three times as large here.
export default {
  boilerplate: { name: 'Boilerplate', good: '60 more armor', bad: '12% slower on the move, blows 8% slower',
    tune: { armor: 60, top: 0.88, run: 0.88, pace: 1.08 } },
  stripped: { name: 'Stripped Frame', good: '14% faster on the move, blows 8% faster', bad: '45 less armor',
    tune: { armor: -45, top: 1.14, run: 1.14, pace: 0.92 } },
  spiked: { name: 'Spiked Shell', good: 'Whoever hits it by hand gets hurt', bad: 'Missiles hurt 45% more',
    tune: { thorns: 0.25, shots: 1.45 } },
  junkplate: { name: 'Junk Plating', good: 'Soaks up one missile, then falls off', bad: '15 less armor',
    tune: { armor: -15, absorbs: 1 } },
};
