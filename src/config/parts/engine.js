// What drives the car and the robot's dash.
export default {
  blownv8: { name: 'Blown V8', good: '10% more top speed', bad: 'Turbo refills 25% slower',
    tune: { top: 1.1, refill: 0.75 } },
  diesel: { name: 'Diesel Brute', good: 'Rams hurt 20% more', bad: '7% less top speed',
    tune: { ram: 1.2, top: 0.93 } },
  turbine: { name: 'Jet Turbine', good: 'Boosts last 30% longer', bad: 'Slow to get going',
    tune: { drain: 0.77, accel: 0.82, kick: 0.75 } },
  boiler: { name: 'Steam Boiler', good: 'Turbo refills 15% faster', bad: 'Boosts and dashes are 15% slower',
    tune: { refill: 1.15, boost: 0.85, dash: 0.85 } },
};
