"""Fit a ridge to 2 m CT ECO returns only where the samples support a pitched roof."""
import numpy as np
import shapely as sh

def fit(ring, i, j, base, height, surface):
    if not 3 < height < 14:
        return
    xy = np.array(ring, dtype=float) / 4 - [i * 5000, j * 5000]
    poly = sh.Polygon(xy)
    if not 52 < poly.area < 460:
        return
    a,b,c,d = poly.bounds
    if a < 0 or b < 0 or max(c,d) > 5000:
        return
    z,x = np.mgrid[int(b/2):int(d/2)+1, int(a/2):int(c/2)+1]
    y = surface[z,x] - base
    mask = sh.contains_xy(poly, 2*x, 2*z) & (y > 2) & (y < height + 4)
    if mask.sum() < 10:
        return
    pts = 2 * np.column_stack([x[mask], z[mask]])
    y = y[mask]
    edges = np.roll(xy,-1,axis=0) - xy
    front = int(np.argmax((edges**2).sum(axis=1)))
    angle = np.arctan2(*edges[front][::-1])
    best,result = .5,None
    for theta in (angle, angle + np.pi/2):
        axis = np.array([-np.sin(theta), np.cos(theta)])
        ends = xy @ axis
        width = np.ptp(ends)
        t = 1 - 2*np.abs(pts @ axis - (ends.min() + width/2))/width
        dt = t - t.mean()
        if dt @ dt < .1:
            continue
        rise = (dt @ y)/(dt @ dt)
        eave = y.mean() - rise*t.mean()
        if not (2.25 < eave < 10 and 1.5 < rise < min(5.2, width*.48)):
            continue
        error = np.mean((y-(eave + t*rise))**2)
        score = 1 - error/max(.001, y.var())
        if score > best and error < 1.5:
            best = score
            result = [round(float(theta),4),round(float(eave),1),round(float(rise),1),front]
    return result
