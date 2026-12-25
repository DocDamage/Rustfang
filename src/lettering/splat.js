// Ink thrown at paper: a blob with arms flung out of it and drops that got away.

/** Traces a splat about `r` across its middle, with `arms` flying out as far as `reach` times that. */
export function traceSplat(c, r, rng, { arms = 13, reach = 2.1, drops = 9 } = {}) {
  const points = 64;
  const list = Array.from({ length: arms }, () => {
    const a = rng.range(0, Math.PI * 2);
    return { a, long: r * rng.range(1.15, reach), wide: rng.range(0.05, 0.14) };
  });
  c.beginPath();
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2;
    let out = r * (0.82 + 0.1 * Math.sin(a * 3 + list[0].a) + 0.06 * Math.sin(a * 7 + list[1].a));
    for (const arm of list) {
      const off = Math.abs(Math.atan2(Math.sin(a - arm.a), Math.cos(a - arm.a)));
      out = Math.max(out, r * 0.8 + (arm.long - r * 0.8) * Math.max(0, 1 - off / arm.wide) ** 0.6);
    }
    c.lineTo(Math.cos(a) * out, Math.sin(a) * out);
  }
  c.closePath();
  for (const arm of list) {
    const [x, y] = [Math.cos(arm.a) * arm.long, Math.sin(arm.a) * arm.long];
    const round = r * rng.range(0.06, 0.13);
    c.moveTo(x + round, y);
    c.arc(x, y, round, 0, Math.PI * 2);
  }
  for (let i = 0; i < drops; i++) {
    const { a, long } = rng.pick(list);
    const far = long * rng.range(1.05, 1.35);
    const turn = a + rng.range(-0.2, 0.2);
    const round = r * rng.range(0.025, 0.09);
    c.moveTo(Math.cos(turn) * far + round, Math.sin(turn) * far);
    c.arc(Math.cos(turn) * far, Math.sin(turn) * far, round, 0, Math.PI * 2);
  }
}
