"""Where one drawing hands over to the next round a body. The seams run where both drawings show the same thing, and
keep off cloth that nobody drew because an arm hangs in front of it."""
import numpy as np

N = 60                                      # stations from the front (0) to the back (N) of one half of the body
DEG = 180/N
SWAY, HOLE, STEP = .15/22**2, .006, .012    # what it costs to leave the usual angle, to show a filled hole, to swerve

def _route(front, side, back, holes, turn, sided):
    """Two seams for every row: front to side and side to back, in stations. All inputs are rows by stations."""
    rows = len(front); at = (np.arange(N)+.5)*DEG; far = lambda d: 2*np.maximum(d, 0)*SWAY*DEG
    cost = [np.broadcast_to(far(at-turn), (rows, N)).copy(), np.broadcast_to(far(turn-at)+far(at-180+turn), (rows, N)).copy(), np.broadcast_to(far(180-turn-at), (rows, N)).copy()]
    if not sided: cost[0] = np.broadcast_to(far(at-90), (rows, N)).copy(); cost[2] = cost[0][:, ::-1].copy()
    cost[0][:, at > 93] += 1; cost[2][:, at < 87] += 1
    for c, h in zip(cost, holes): c += h*HOLE*DEG
    total = [np.concatenate([np.zeros((rows, 1)), np.cumsum(c, 1)], 1) for c in cost]
    def meet(a, b):                         # how much two drawings differ at each border between stations
        d = np.abs(a-b).mean(2); d = np.concatenate([d[:, :1], (d[:, 1:]+d[:, :-1])/2, d[:, -1:]], 1); p = np.pad(d, ((1, 1), (0, 0)), mode='edge'); return (p[:-2]+p[1:-1]+p[2:])/3
    fs, sb, fb = meet(front, side), meet(side, back), meet(front, back); i, j = np.meshgrid(np.arange(N+1), np.arange(N+1), indexing='ij')
    bar = np.where(j < i, 1e6, 0) if sided else np.where(i != j, 1e6, 0)
    def row(r):
        c = total[0][r][:, None]+total[1][r][None]-total[1][r][:, None]+total[2][r][-1]-total[2][r][None]+bar
        return c+np.where(i == j, fb[r][:, None], fs[r][:, None]+sb[r][None])
    best = row(0); came = []; moves = [(a, b) for a in range(-2, 3) for b in range(-2, 3) if sided or a == b]
    for r in range(1, rows):
        wide = np.pad(best, 2, constant_values=1e9); opts = np.stack([wide[2+a:N+3+a, 2+b:N+3+b]+STEP*(abs(a)+abs(b)) for a, b in moves]); k = opts.argmin(0)
        came.append(k); best = np.take_along_axis(opts, k[None], 0)[0]+row(r)
    a, b = np.unravel_index(best.argmin(), best.shape); path = [(a, b)]
    for k in came[::-1]: m = moves[k[a, b]]; a, b = a+m[0], b+m[1]; path.append((a, b))
    return np.array(path[::-1], 'f')

def weights(angle, views, holes, turn, side, lit):
    """How much of the front, back and side drawing each texel takes. `views` and `holes` are in that order."""
    h, w = angle.shape; a = np.degrees((angle+np.pi) % (2*np.pi)-np.pi); every = max(1, h//240); rows = np.arange(0, h, every); out = np.zeros((3, h, w), 'f'); at = (np.arange(N)+.5)*DEG
    for q in (-1, 1):
        sided = side is True or (side == 'lit' and q == lit); pick = np.zeros((len(rows), N), int); bare = np.zeros((len(rows), N), bool)
        for n, r in enumerate(rows):
            v = a[r]*q; o = np.argsort(v, kind='stable'); k = np.clip(np.searchsorted(v[o], at), 1, w-1); k = np.where(np.abs(v[o][k]-at) < np.abs(v[o][k-1]-at), k, k-1); pick[n] = o[k]; bare[n] = np.abs(v[o][k]-at) > 5
        take = lambda m: m[rows[:, None], pick]; f, b, s = (np.where(bare[..., None], 0, take(v)) for v in views); hf, hb, hs = (np.where(bare, 0, take(v)) for v in holes)
        path = _route(f, s, b, (hf, hs, hb), turn, sided)
        path = np.stack([np.interp(np.arange(h), rows, path[:, c]) for c in (0, 1)], 1)*DEG
        half = (a*q >= 0) if q > 0 else (a < 0); v = np.abs(a); soft = 1.5; one, two = (np.clip((v-path[:, c:c+1])/soft/2+.5, 0, 1) for c in (0, 1))
        for i, m in enumerate((1-one, two, one-two)): out[i] += np.where(half, np.maximum(m, 0), 0)
    return out/np.maximum(out.sum(0), 1e-6)
