// How each of the six building styles is trimmed. Lengths are metres.
// open: window width, height and sill height inside a 3.75 m bay. band: height of the ledge between floors.
export { BAY, LIP, SHOP } from '../../city/storeys.js';

export const STYLES = [
  { open: [2.0, 2.45, 0.7], recess: 0.3, sill: 0.16, hood: 0.12, posts: 1, band: 0, corner: 'pilaster', dentils: 0,
    crown: 0.24 },
  { open: [2.3, 2.0, 0.85], recess: 0.22, sill: 0.2, hood: 0.2, posts: 0, band: 0, corner: 'quoins', dentils: 0.9,
    crown: 0.3 },
  { open: [3.3, 1.7, 1.0], recess: 0.28, sill: 0.1, hood: 0, posts: 0, band: 0.34, corner: 'pilaster', dentils: 0,
    crown: 0.16 },
  { open: [1.7, 2.5, 0.65], recess: 0.34, sill: 0.22, hood: 0.26, posts: 0, band: 0.2, corner: 'quoins', dentils: 0.75,
    crown: 0.34 },
  { open: [2.5, 2.1, 0.8], recess: 0.2, sill: 0.12, hood: 0.08, posts: 1, band: 0, corner: 'pilaster', dentils: 0,
    crown: 0.14 },
  { open: [2.9, 2.5, 0.6], recess: 0.26, sill: 0.18, hood: 0.14, posts: 0, band: 0.24, corner: 'pilaster',
    dentils: 1.2, crown: 0.26 },
];
