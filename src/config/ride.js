// Riding curved pieces: quarter-pipes, bowls, tunnels and loops, right up to upside down.
export const RIDE = {
  pull: 0.5, // share of gravity felt along a curve; less makes loops easier
  hold: 0.5, // share of gravity that tries to peel a car off when it is upside down
  slack: 4, // m/s^2 of forgiveness before a car falls
  catch: 0.12, // metres from the surface at which wheels or feet touch down
  below: 0.75, // how deep a body may sink before it no longer counts as touching
  nudge: 1.6, // m/s back into the pipe when leaving over a vertical lip
  lipGap: 0.35,
  bumps: 0.85, // on slopes gentler than this, blocks standing on a curve still get in the way
  rail: 0.9, // loops keep the car this far from their edges
  levelAir: 1.5, // how fast a flying car tips back to level, per second
  levelRobot: 6,
  levelGround: 16,
};
