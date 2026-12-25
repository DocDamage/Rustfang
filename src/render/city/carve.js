// Cuts holes out of flat rectangles, all given as { x0, z0, x1, z1 }.
export function carve(rect, holes) {
  let parts = [rect];
  for (const h of holes) {
    parts = parts.flatMap((r) => {
      if (h.x0 >= r.x1 || h.x1 <= r.x0 || h.z0 >= r.z1 || h.z1 <= r.z0) return [r];
      const [z0, z1] = [Math.max(r.z0, h.z0), Math.min(r.z1, h.z1)];
      return [
        { ...r, z1: z0 }, { ...r, z0: z1 },
        { x0: r.x0, x1: h.x0, z0, z1 }, { x0: h.x1, x1: r.x1, z0, z1 },
      ].filter((p) => p.x1 - p.x0 > 0.01 && p.z1 - p.z0 > 0.01);
    });
  }
  return parts;
}
