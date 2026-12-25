// Machines float. In the black water everybody can still move and fight, only slower, and nothing grows back.
export const SWIM = {
  draft: { car: 0.55, robot: 1.7 }, // metres of the machine below the surface
  robot: 11, // metres a second
  car: 13, // wheels make poor paddles
  drag: 3.2, // how fast anything quicker than that slows down
  stroke: 0.62, // seconds from one hand going in to the other
};
