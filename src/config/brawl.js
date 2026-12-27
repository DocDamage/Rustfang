// Two people who bump into each other and will not leave it there.
export const BRAWL = {
  near: 3.2, // metres at which they notice each other
  chance: 0.22, // that it comes to anything
  gap: 1.5, // metres between them once they have squared up
  time: 15, // seconds it goes on for, getting up again included
  rest: [45, 110], // seconds before they are ready for another
  most: 4, // fights at once
};

// And people who have had enough of the machines. A blow is of one of three kinds: `every` is how many seconds it
// takes up, `lands` when in that time it is felt, and `damage` what it costs in armor points.
export const MOB = {
  near: 17, // metres from which they will start on a machine
  far: 24, // and at which they let it go
  slow: 3.5, // metres a second at which a machine is no longer worth trying
  chance: 0.4, // that somebody brave does, each time they think about it
  think: 4, // seconds between thinking about it
  most: 3, // people on one machine
  first: [5, 30], // seconds before anybody is in the mood for it
  rest: [25, 70], // and between one try and the next
  patience: 7, // seconds to get there
  blows: 6, // before they have made their point
  spares: 25, // armor points they leave a machine with: finishing one off is not for them
  apart: 1.3, // metres they keep from each other
};
export const BLOWS = {
  basic: { every: 1.15, lands: 0.5, damage: 1 },
  fancy: { every: 1.9, lands: 0.85, damage: 2 },
  own: { every: 1.95, lands: 0.9, damage: 3 },
  cheer: { every: 1.7, lands: Infinity, damage: 0 },
};

// One in four people is brave enough, and three in four of those who do this for a living.
export const HARDY = ['Patrol Officer', 'Firefighter', 'Road Crew', 'Court Officer', 'Animal Control',
  'Fleet Mechanic', 'Construction Worker', 'Park Ranger', 'Arborist', 'Recreation Coach', 'Tow Operator',
  'Dockworker', 'Water Rescue', 'Bouncer', 'Baggage Handler', 'Long Haul Trucker', 'Private Security', 'Steel Welder',
  'Roofer', 'Gym Regular', 'Streetball Player', 'Motorcycle Rider', 'Army Soldier', 'Marine', 'Combat Medic',
  'Military Police', 'SWAT Officer', 'Federal Marshal'];
