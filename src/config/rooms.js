// The insides of the big buildings, which only exist once somebody has broken in.
export const ROOMS = {
  wall: 0.5, // thickness of an outer wall
  slab: 0.6, // thickness of a floor
  reach: 2.4, // a hole opens this far either side of whatever came through
  floorReach: 2.9, // and this far around whoever goes through a floor
  // Which insides a building has, by the first part of its name.
  kinds: { tower: 'office', office: 'office', slab: 'office', flats: 'flat', shops: 'shop', depot: 'shop',
    market: 'shop', garage: 'shop' },
  carIn: 32, // metres a second at which a boosting car goes through an outside wall
  carOut: 9, // and any car through one from inside
  dashOut: 15, // a dash from inside
  keep: 0.86, // share of its speed a car or a dash keeps
  blast: 20, // power of an explosion that opens a wall
  harm: 9, // what a hole costs the building's own strength
  seen: 95, // rooms further from the camera than this are not drawn
  furniture: 420, // most pieces of one kind across every open room
  spit: [22, 9], // out and up, for anyone inside the tower when it starts to go
};
