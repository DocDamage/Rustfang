"""Resolve overlapping shoulders and taper connected ramp noses to a common grade."""
import numpy as np
from scipy.spatial import cKDTree

def finish(roads):
 # Sample each span for potential conflicts with a neighbouring road on
 # the same level. Keep vertical separation where a vehicle fits below.
 points=np.concatenate([r[-1] for r in roads])
 ids=np.repeat(np.arange(len(roads)),[len(r[-1]) for r in roads])
 edge=np.flatnonzero(ids[1:]==ids[:-1])
 span=points[edge+1]-points[edge]
 length=np.linalg.norm(span[:,:2],axis=1)
 n=np.ceil(length/2).astype(int)
 start=np.repeat(edge,n)
 t=(np.arange(len(start))-np.repeat(n.cumsum()-n,n))/np.repeat(n,n)
 samples=points[start]+t[:,None]*(points[start+1]-points[start])
 width=np.array([1.83*r[4]+1.1 for r in roads])
 a,b=cKDTree(samples[:,:2]).query_pairs(16,output_type='ndarray').T
 dist=np.linalg.norm(samples[a,:2]-samples[b,:2],axis=1)
 use=(ids[start[a]]!=ids[start[b]])&(dist<np.maximum(width[ids[start[a]]],width[ids[start[b]]])+1.85)
 a,b=a[use],b[use]
 y=points[:,2].copy()

 # Minimise earthworks with linear clearances at shared road edges.
 # Shared XY vertices are a single unknown, so there are no height steps
 # at a tile boundary or where an OSM way changes its lane count.
 from scipy.optimize import linprog
 from scipy.sparse import coo_matrix,vstack
 _,joint=np.unique(points[:,:2],axis=0,return_inverse=True)
 N=joint.max()+1
 floor=np.zeros(N)
 np.maximum.at(floor,joint,y)
 limit=length*np.where(np.array([r[1]=='M' for r in roads])[ids[edge]],.075,.098)
 def matrix(cols,values):
  rows=np.tile(np.arange(len(cols[0])),len(cols))
  return coo_matrix((np.concatenate(values),(rows,np.concatenate(cols))),shape=(len(cols[0]),N)).tocsr()
 ones=np.ones(len(edge))
 slopes=matrix([joint[edge],joint[edge+1]],[ones,-ones])
 delta=matrix([joint[start[a]],joint[start[a]+1],joint[start[b]],joint[start[b]+1]],
              [1-t[a],t[a],t[b]-1,-t[b]])
 active=np.zeros(len(a),bool)
 sol=floor
 for step in range(15):
  diff=np.abs(delta@sol)
  update=(diff>.24)&(diff<3.45)&~active
  if not update.any():break
  active|=update
  section=delta[active]
  A=vstack([slopes,section])
  d=np.r_[limit,np.full(section.shape[0],.20)]
  result=linprog(np.ones(N),A_ub=vstack([A,-A]),b_ub=np.r_[d,d],bounds=np.column_stack((floor,floor+60)))
  if not result.success:raise RuntimeError(result.message)
  sol=result.x
 print('pavement rise',round(np.max(sol-floor),2),'m')
 points[:,2]=np.round(sol[joint],2)
 k=0
 for r in roads:
  n=len(r[-1]);r[-1]=points[k:k+n].tolist();k+=n
