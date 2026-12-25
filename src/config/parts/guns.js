// The guns that never run out. What each of them does is in config/weapons.js.
export default {
  twin: { name: 'Twin Machine Guns', good: 'Good at any distance', bad: 'Best at none', tune: { gun: 'twin' } },
  nailgun: { name: 'Nail Gun', good: 'Dead straight, all the way across', bad: 'Every nail does less',
    tune: { gun: 'nailgun' } },
  shotgun: { name: 'Scrap Shotgun', good: 'Terrible up close', bad: 'Useless from afar', tune: { gun: 'shotgun' } },
  flamer: { name: 'Flamethrower', good: 'Sets people on fire', bad: 'Very short, and soon too hot',
    tune: { gun: 'flamer' } },
};
