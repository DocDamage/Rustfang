// A ball game, heard from where it happens.
const CUE = { bounce: 'sportBounce', dribble: 'sportBounce', catch: 'sportCatch', rim: 'sportRim', swish: 'sportSwish',
  whistle: 'sportWhistle', cheer: 'sportCheer', grunt: 'sportGrunt', thump: 'sportThump', crack: 'sportCrack',
  kick: 'sportKick', glove: 'sportGlove' };

export function hearSports(world, cues) {
  world.events.on('sport', ({ name, x, y, z, loud }) => {
    if (loud > 0.04 && CUE[name]) cues.at(CUE[name], x, y, z, loud, name === 'dribble' ? 1.06 : 1);
  });
}
