// Small round pieces are drawn with fewer sides than big ones, so detail goes where the eye can see it.
const sidesFor = (radius, most) => Math.min(most, Math.max(7, Math.round(7 + radius * 80)));

const LIGHTER = {
  ring: ({ size: [r, thick, axis, sides = 18] }) => ({ size: [r, thick, axis, sidesFor(r, sides)] }),
  // An open profile is closed too, or its far wall would show through the near one.
  lathe: ({ profile, sides }) => ({
    sides: sidesFor(Math.max(...profile.map(([r]) => r)), sides),
    profile: profile[0][0] * profile.at(-1)[0] > 0 ? [...profile, profile[0]] : profile,
  }),
  rod: ({ size: [top, bottom, long, axis, sides = 12] }) => (
    { size: [top, bottom, long, axis, sidesFor(Math.max(top, bottom), sides)] }),
  tube: ({ radius, sides }) => ({ sides: radius < 0.0125 ? 4 : sides }),
  // A bevel on something this thin would be under half a centimetre wide.
  box: ({ size, cut }) => ({ cut: Math.min(...size) < 0.026 ? 0 : cut }),
  plate: ({ size: [thick, cut, axis] }) => ({ size: [thick, cut < 0.0045 ? 0 : cut, axis] }),
};

export const lighten = (part) => ({
  ...part, shape: part.shape.flat(3).map((piece) => ({ ...piece, ...LIGHTER[piece.kind]?.(piece) })),
});
