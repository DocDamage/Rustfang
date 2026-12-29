"""Rest pivots for in-game movement review, measured from Tailor meshes in metres."""
import gzip
import struct
import json
import sys
from pathlib import Path
import numpy as np


def measure(path):
    data = np.load(path)
    crotch, belt, shoulder, _, elbow, knee, head, leg, mid = data['joints']*.001
    def panels(*tags):
        return np.vstack([data[k[:-4]+'P'] for k in data.files if k.endswith('|hang') and str(data[k]) in tags])
    def centre(panel, y, band=.022):
        near = panel[(panel[:, 0] > 0) & (np.abs(panel[:, 1]-y)<band)]
        if not len(near):
            near = panel[panel[:, 0]>0]
            near = near[np.argsort(abs(near[:, 1]-y))[:80]]
        x, _, z = (np.percentile(near, 5, axis=0)+np.percentile(near, 95, axis=0))/2
        return [x, y, z]
    def mirror(p): return [-p[0], p[1], p[2]]
    arms, legs, shoes = panels('arms'), panels('legs','trousers','shin'), panels('shin')
    S = centre(arms, shoulder-.055)
    S[0] -= .028
    S[1] = shoulder
    E = centre(arms, elbow)
    H = centre(arms, arms[:,1].min()+.02)
    F = centre(shoes, .06)
    F[2] -= .045
    K = centre(legs, max(knee, crotch*.53))
    T = [leg, crotch+.102, mid]
    hip = [0, belt, mid]
    body = panels('coat','torso','trousers')
    wide = float(np.percentile(abs(body[:,0]),99))
    return dict(joints=[hip,hip,[0,head,mid-.016],S,E,mirror(S),mirror(E),T,K,mirror(T),mirror(K)],
                hands=[H,mirror(H)],feet=[F,mirror(F)],wide=wide,coat=bool(knee<crotch*.4),hem=.14)


def fit_panels(path, crotch, src):
    """Blend the fork into the pelvis across the centre seam of both trouser legs."""
    raw = bytearray(gzip.decompress(path.read_bytes()))
    start = 8 + struct.unpack_from('<I', raw, 4)[0]
    info = json.loads(raw[8:start])
    if not info.get('tailor'): return
    apron = path.stem == 'rf203c' and not info.get('apronFit')
    if info.get('panelFit') == 2 and not apron: return
    part, = info['parts']
    n = part['vertices']
    lo, hi = np.asarray(info['box'])
    pos = np.frombuffer(raw, '<u2', 3*n, start).reshape(n,3)*(hi-lo)/65535+lo
    at = start + 14*n + 2*(n%2)
    skin = np.frombuffer(raw, 'u1', 8*n, at).reshape(n,8)
    finish = np.frombuffer(raw, 'u1', 4*n, at+8*n).reshape(n,4)
    # Preserve the lower legs, independent draped panels, and all upper-body vertices.
    x,y = abs(pos[:,0]),pos[:,1]
    weight = np.clip((.078-x)/.062,0,1)*np.clip((y-crotch+.17)/.14,0,1)
    # The four slots retain IDs even when their weights are zero. Only
    # active thigh influences belong to the fork, never the upper jacket.
    thigh = (np.isin(skin[:,:4], [7,9]) & (skin[:,4:] > 0)).any(1)
    rows = np.where((weight>0) & (finish[:,2]==0) & thigh & (y<crotch+.105))[0]
    if info.get('seatFit'):
        # Repair early exports without rebaking textures. Above the thigh
        # blend the torso recipe in motion_bake uses only chest and hips.
        belt = np.load(src)['joints'][1]*.001
        torso = (skin[:,:4] == [1,0,7,9]).all(1)
        centre = torso & (x < .0781) & (y > crotch+.105) & (skin[:,5] > 0)
        t = np.clip((y[centre]-belt+.015)/.165, 0, 1)
        chest = np.rint(255*t*t*(3-2*t)).astype('u1')
        skin[centre,4] = chest
        skin[centre,5] = 255-chest
    if info.get('seatFit'): rows = []
    for i in rows:
        w = skin[i,4:]
        amount = weight[i]**2*(3-2*weight[i])
        where = np.flatnonzero((skin[i,:4]==0)|(w==0))
        if not len(where): continue
        j = where[0]
        skin[i,j] = 0
        w[:] = np.rint(w*(1-amount))
        w[j] = int(w[j])+255-int(w.sum())
    assert (skin[:,4:].sum(axis=1)==255).all()
    # The bare shoulder insert sits only a few millimetres underneath
    # the bodice. Allow room for simplification and the neck bend.
    data = np.load(src)
    if not info.get('panelFit') and ('Shoulders|P' in data.files or 'Shirt collar|P' in data.files):
        from scipy.spatial import cKDTree
        y0, mid = data['joints'][[2,8]]*.001
        region = np.where((x<.16)&(y>y0-.18)&(y<y0+.115)&(pos[:,2]>mid+.025))[0]
        def dist(tags):
            pieces = [data[k[:-4]+'P'] for k in data.files if k.endswith('hang') and str(data[k]) in tags]
            if not pieces: return np.full(len(region),np.inf)
            return cKDTree(np.vstack(pieces)).query(pos[region])[0]
        inside = region[dist(('throat',))<dist(('coat','torso','arms','chest','head'))]
        amt = np.clip((y0+.095-y[inside])/.055,0,1)*np.clip((.16-x[inside])/.045,0,1)
        amt *= np.clip((pos[inside,2]-mid-.035)/.055,0,1)
        packed = np.frombuffer(raw,'<u2',3*n,start).reshape(n,3)
        packed[inside,2] = np.rint((pos[inside,2]-.016*amt-lo[2])*65535/(hi[2]-lo[2]))
    if apron:
        # RF203C has a wide bib cut from the trouser envelope. Ease the
        # upper outer corners back towards the waist, leaving hem clearance.
        panel = (skin[:,:4] == [1,0,7,9]).all(1) | (finish[:,2] > 0)
        side = np.clip((x-.248)/.040, 0, 1)
        rise = np.clip((y-.62)/.235, 0, 1)
        tip = np.clip((1.005-y)/.10, 0, 1)
        inset = (.008+.012*rise*rise*(3-2*rise))*side*side*(3-2*side)*tip
        edge = panel & (inset>0) & (y>.49) & ((finish[:,2]>0) | (y>.84))
        packed = np.frombuffer(raw,'<u2',3*n,start).reshape(n,3)
        packed[edge,0] = np.rint((pos[edge,0]-np.sign(pos[edge,0])*inset[edge]-lo[0])*65535/(hi[0]-lo[0]))
        info['apronFit'] = True
    info['seatFit'] = True
    info['panelFit'] = 2
    header = json.dumps(info,separators=(',',':')).encode()
    header += b' '*(-len(header)%4)
    payload = b'RFS1'+struct.pack('<I',len(header))+header+raw[start:]
    path.write_bytes(gzip.compress(payload, compresslevel=5, mtime=0))


if __name__ == '__main__':
    folder = Path(__file__).resolve().parents[1]/'review'
    output = folder/'spring'/'preview'
    for name in sys.argv[1:]:
        src = folder/'spring'/'tailorraw'/(name+'.npz')
        if not src.exists(): src = folder/'tailor'/'after'/src.name
        rest = measure(src)
        (output/(name+'.json')).write_text(json.dumps(rest,default=float))
        asset = output/(name+'.rfs')
        if asset.exists(): fit_panels(asset,rest['joints'][7][1]-.102,src)
