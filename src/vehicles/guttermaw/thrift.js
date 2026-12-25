// Spends triangles where they show. He carries more loose parts than anyone, so thin bars, pipes and small rings are
// drawn plainer than their descriptions ask for; the difference is under a pixel at fighting distance.
const THIN = 0.076; // bars no thicker than this lose their bevels

const roundness = (radius) => Math.max(6, Math.min(24, Math.round(7 + radius * 40)));

const PLAINER = {
  box: (piece) => ((piece.cut ?? 0) <= 0.014 && Math.min(...piece.size) <= THIN ? { cut: 0 } : {}),
  tube: ({ radius, sides }) => ({ sides: Math.min(sides, radius < 0.02 ? 4 : radius < 0.035 ? 5 : 8) }),
  ring: ({ size: [radius, thick, axis, sides = 18] }) => (
    { size: [radius, thick, axis, Math.min(sides, roundness(radius) - 1)] }),
  rod: ({ size: [top, bottom, long, axis, sides = 12] }) => (
    { size: [top, bottom, long, axis, Math.min(sides, roundness(Math.max(top, bottom)) + 1)] }),
};

/** The same part with its smallest pieces simplified. */
export const thrifty = (part) => ({
  ...part, shape: part.shape.flat(3).map((piece) => ({ ...piece, ...PLAINER[piece.kind]?.(piece) })),
});
