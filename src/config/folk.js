import { MUSICIANS } from './musicians.js';
import { EXPANSION } from './folk-expansion.js';

// Who lives here: street roles built from docs/images/pedestrians/turnarounds, then the
// musicians, and how each role spends the day. `at` is what they face while at it (the road, the wall, along the
// pavement, or the road from a corner), `stay` how many seconds they are at it, `go` how many they walk between, and
// `pace` how fast.
const role = (name, at, stay, go, pace = [1.1, 1.7], count = 4) => ({ name, at, stay, go, pace, count });
const SLOW = [0.8, 1.1];
const BRISK = [1.5, 1.9];
const ROLLING = [2.8, 3.4]; // on wheels
const pair = (n, at, stay) => role(`Pair ${n}`, at, stay, 9, [0.8, 1.2], 2);

export const ROLES = [
  role('Patrol Officer', 'road', 9, 16, [1.1, 1.4]), role('Firefighter', 'wall', 14, 12, [1.5, 2]),
  role('Paramedic', 'along', 11, 14, [1.9, 2.3]), role('Traffic Agent', 'corner', 24, 8),
  role('Sanitation', 'road', 13, 10), role('Road Crew', 'road', 16, 9), role('Parks Gardener', 'wall', 15, 9, [1, 1.4]),
  role('Street Cleaner', 'along', 12, 14, [0.7, 1]), role('Power Lineworker', 'road', 15, 11),
  role('Water Mains', 'road', 14, 10), role('Sewer Tech', 'road', 14, 10), role('Gas Fitter', 'wall', 15, 10),
  role('Bus Driver', 'road', 10, 13), role('Subway Conductor', 'road', 11, 13), role('Track Worker', 'road', 14, 10),
  role('Station Agent', 'road', 12, 12), role('College Student', 'road', 9, 18), role('Office Commuter', 'road', 7, 22,
    [1.7, 2.1]), role('Retired Neighbor', 'road', 15, 11, [0.8, 1.1]), role('Weekend Shopper', 'wall', 9, 16),
  role('City Clerk', 'road', 11, 12), role('Building Inspector', 'wall', 14, 11), role('Social Worker', 'along', 11,
    13),
  role('Court Officer', 'road', 13, 12), role('School Teacher', 'road', 13, 12), role('Librarian', 'road', 11, 13),
  role('Crossing Guard', 'corner', 22, 8), role('Custodian', 'wall', 15, 9), role('ER Nurse', 'along', 9, 14, [1.8,
    2.2]),
  role('Hospital Doctor', 'road', 11, 14, [1.5, 1.9]), role('Public Health Inspector', 'wall', 13, 11),
  role('Animal Control', 'along', 12, 12), role('Mail Carrier', 'wall', 8, 13, [1.4, 1.8]),
  role('Food Courier', 'wall', 7, 18, [2.2, 2.6]), role('Fleet Mechanic', 'road', 14, 10),
  role('Construction Worker', 'wall', 14, 11), role('Street Vendor', 'road', 22, 8), role('Barista', 'road', 14, 10),
  role('Hotel Door Attendant', 'road', 18, 8), role('Grocery Clerk', 'wall', 14, 10),
  role('Morning Runner', 'road', 8, 26, [2.9, 3.4]), role('Tourist', 'road', 11, 12, [0.9, 1.3]),
  role('Skater', 'along', 8, 24, [3, 3.6]), role('Local Parent', 'road', 8, 20), role('Jazz Musician', 'road', 24, 9),
  role('Gallery Visitor', 'wall', 13, 11, [0.9, 1.2]), role('Night Owl', 'road', 14, 12),
  role('Grandparent', 'road', 11, 14, [0.6, 0.8]), role('Park Ranger', 'road', 12, 13), role('Arborist', 'wall', 14,
    11),
  role('Recreation Coach', 'road', 13, 12, [1.5, 1.9]), role('Lifeguard', 'road', 13, 12),
  role('Parking Enforcement', 'road', 11, 12), role('Tow Operator', 'road', 13, 11), role('Snowplow Driver', 'road',
    14, 10),
  role('Signal Technician', 'wall', 15, 10), role('Ferry Deckhand', 'road', 13, 11), role('Harbor Pilot', 'road', 14,
    11),
  role('Dockworker', 'road', 14, 12), role('Water Rescue', 'road', 12, 12, [1.5, 1.9]),
  // Nightlife and the shops that stay up with it.
  role('Stage Dancer', 'road', 18, 9, [1, 1.4], 12), role('Bartender', 'road', 14, 10), role('Club DJ', 'road', 20, 8),
  role('Bouncer', 'road', 20, 7), role('Cocktail Server', 'road', 10, 13), role('Lounge Singer', 'road', 20, 9),
  role('Rock Guitarist', 'road', 20, 9), role('Drag Artist', 'road', 16, 10, [1, 1.4]),
  role('Tattoo Artist', 'wall', 16, 9), role('Hair Stylist', 'wall', 16, 9), role('Runway Model', 'road', 8, 20),
  role('Fashion Designer', 'wall', 14, 10), role('Fine Dining Chef', 'road', 14, 9), role('Baker', 'road', 15, 9),
  role('Florist', 'road', 14, 10), role('Fishmonger', 'road', 15, 9), role('Hotel Housekeeper', 'wall', 13, 11),
  role('Concierge', 'road', 15, 9), role('Casino Dealer', 'road', 16, 9),
  // On the road and in the air.
  role('Cab Driver', 'road', 11, 12), role('Airline Pilot', 'road', 9, 16, BRISK), role('Flight Attendant', 'road',
    12, 14), role('Baggage Handler', 'along', 14, 10), role('Long Haul Trucker', 'road', 14, 10),
  role('Bike Messenger', 'along', 7, 24, ROLLING), role('Private Chauffeur', 'road', 16, 9),
  // Callers, inspectors and trades.
  role('Veterinarian', 'along', 14, 10), role('Dog Walker', 'along', 8, 20), role('News Reporter', 'road', 16, 10),
  role('Photographer', 'road', 14, 11), role('Civil Attorney', 'road', 11, 14, BRISK), role('Real Estate Agent',
    'road', 13, 11), role('Fire Investigator', 'wall', 14, 10), role('Detective', 'along', 13, 12),
  role('Private Security', 'road', 13, 14), role('Funeral Director', 'road', 14, 10, SLOW),
  role('Steel Welder', 'road', 15, 9), role('Roofer', 'wall', 15, 9), role('Locksmith', 'wall', 15, 9),
  role('Pest Control', 'wall', 13, 11),
  // Sun, sport and wheels.
  role('Beach Regular', 'road', 13, 11, SLOW), role('Surfer', 'along', 14, 11), role('Yacht Guest', 'road', 14, 11,
    SLOW), role('Gym Regular', 'road', 14, 10), role('Yoga Instructor', 'road', 18, 9), role('Roller Dancer', 'along',
    12, 20, ROLLING), role('BMX Rider', 'along', 9, 22, ROLLING), role('Streetball Player', 'road', 13, 13, BRISK),
  role('Motorcycle Rider', 'along', 15, 10), role('Car Enthusiast', 'road', 15, 10),
  // Scenes and pastimes.
  role('Goth Clubber', 'road', 15, 11), role('Festival Fan', 'road', 15, 11), role('Mural Painter', 'wall', 18, 8),
  role('Street Magician', 'road', 18, 9), role('Dog Show Handler', 'along', 12, 14, BRISK), role('Urban Angler',
    'road', 18, 9), role('Vintage Collector', 'road', 15, 10), role('Backpacker', 'corner', 11, 16),
  role('Chess Regular', 'road', 20, 8, SLOW), role('Dog Groomer', 'road', 15, 9),
  // In uniform.
  role('Army Soldier', 'along', 13, 12, BRISK), role('Marine', 'road', 14, 11, BRISK), role('Navy Sailor', 'road', 14,
    11), role('Air Force', 'road', 14, 11), role('Coast Guard', 'road', 14, 11), role('Space Force', 'road', 15, 10),
  role('Army Officer', 'road', 13, 12), role('Fighter Pilot', 'road', 13, 12), role('Combat Medic', 'along', 13, 12,
    BRISK), role('Military Police', 'corner', 18, 9), role('Flight Deck Crew', 'along', 15, 10),
  role('Honor Guard', 'road', 20, 9, [0.9, 1]),
  // The law.
  role('FBI Agent', 'road', 11, 14, BRISK), role('CIA Officer', 'road', 15, 12), role('SWAT Officer', 'along', 13, 11),
  role('Federal Marshal', 'road', 13, 12), role('Trial Judge', 'road', 15, 9, SLOW), role('Prosecutor', 'road', 13,
    12), role('Defense Lawyer', 'road', 13, 12), role('Public Defender', 'road', 9, 16, [1.7, 2.1]),
  // Neighbors who live outdoors, two by two.
  pair('01', 'road', 16), pair('02', 'road', 18), pair('03', 'wall', 16), pair('04', 'road', 20), pair('05', 'road',
    18), pair('06', 'road', 20), pair('07', 'road', 20), pair('08', 'along', 16), pair('09', 'road', 16),
  pair('10', 'road', 18),
  // Everybody else, on an ordinary day.
  role('Corner Store Run', 'road', 8, 18), role('Bus Stop', 'road', 18, 10), role('Lunch Break', 'road', 13, 13),
  role('Laundry Day', 'road', 12, 14), role('Park Stroll', 'wall', 11, 16, SLOW), role('Coffee Run', 'road', 8, 20,
    BRISK), role('Rainy Day', 'road', 10, 18), role('Winter Walk', 'road', 10, 18), role('Heat Wave', 'road', 12, 14,
    SLOW), role('Date Night', 'road', 13, 14), role('Movie Night', 'road', 12, 14), role('Weekend Brunch', 'road', 14,
    12), role('Bookshop Visitor', 'wall', 15, 11), role('Sunday Best', 'road', 14, 12), role('Picnic Guest', 'wall',
    18, 9), role('Apartment Neighbor', 'wall', 14, 11), role('Evening Walk', 'road', 9, 20), role('Outdoor Market',
    'wall', 13, 12), role('Game Day Fan', 'road', 14, 12), role('Late Shift Home', 'road', 13, 14, SLOW),
];

// Keep musicians last so firstOf() and the act invitations use the same indices.
const routines = new Map(ROLES.map(r => [r.name, r]));
const assisted = {
  'Wheelchair User': [1.1, 1.7], 'Mobility Scooter User': [1.6, 2.4],
  'Crutch User': [0.65, 1.05], 'Walker User': [0.55, 0.9], 'White Cane User': [0.85, 1.25],
};
for (const [i, [name, routine]] of EXPANSION.entries()) {
  const source = routines.get(routine);
  const aid = assisted[name];
  const quiet = !!aid || ['High School Student', 'Hospital Patient', 'Expectant Parent'].includes(name);
  ROLES.push({ ...source, name, routine, count: 4, quiet, pace: aid ?? (quiet ? SLOW : source.pace),
    rate: .89 + (i * 37 % 211) * .001, stay: source.stay + i % 3, go: source.go + i % 4,
    maxPace: aid && aid[1] * 1.45 });
}

/** How many roles anybody can have. The ones after that belong to one musician each, named after them. */
export const TRADES = ROLES.length;
for (const { id, at, stay, go, pace } of MUSICIANS) ROLES.push({ name: id, at, stay, go, pace, count: 1 });

const LETTERS = [...'abcdefghijkl'];
export const FOLK = ROLES.flatMap(({ name, count }, i) => (i < TRADES
  ? LETTERS.slice(0, count).map((one) => `rf${String(i + 1).padStart(3, '0')}${one}`) : [name]));

// `who` is a number in the list of people, and everybody in a role comes one after the other.
const OWNER = ROLES.flatMap(({ count }, i) => Array(count).fill(i));
const FIRST = ROLES.map((_, i) => OWNER.indexOf(i));
export const roleIndex = (who) => OWNER[who];
export const roleOf = (who) => ROLES[OWNER[who]];
export const firstOf = (role) => FIRST[role];
