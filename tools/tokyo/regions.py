"""Bounds are page indices. Each island has local metres to retain GPU precision."""
from pathlib import Path
from pyproj import Transformer
from terrain import CRS
regions={
 'tama':(139.745,35.675,-38,-10,-13,10),
 'oshima':(139.4,34.748,-4,4,-5,5),
 'toshima':(139.28,34.529,-2,2,-2,2),
 'niijima':(139.264,34.366,-4,4,-4,5), # includes Shikinejima
 'kozushima':(139.144,34.214,-3,3,-3,3),
 'miyake':(139.524,34.081,-4,4,-4,4),
 'mikura':(139.601,33.875,-3,3,-3,3),
 'hachijo':(139.776,33.11,-6,6,-5,5),
 'aogashima':(139.766,32.458,-2,2,-2,2),
 'chichi':(142.204,27.093,-4,4,-6,4),
 'haha':(142.16,26.65,-4,5,-6,7)
}
def crs(region):
    lon,lat,*_=regions[region]
    return f'+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=GRS80 +units=m'
def bounds(region):
    return tuple(2000*v for v in regions[region][2:])
def transform(region):
    return Transformer.from_crs(4326,crs(region),always_xy=True).transform

# Offshore regions use independent origins just like the inhabited islands.
remote={
 'ioto':(141.31635,24.78372,-4,4,-4,4),
 'kitaioto':(141.28264,25.43325,-2,2,-2,2),
 'minamiioto':(141.4625,24.23493,-2,2,-2,2),
 'nishino':(140.8799,27.24685,-2,2,-2,2),
 'tori':(140.30127,30.48448,-2,2,-2,2),
 'muko':(142.15,27.665,-4,4,-6,6),
 'yome':(142.21,27.495,-2,2,-2,2),
 'udone':(139.2935,34.4729,-1,1,-1,1),
 'onbase':(139.075,34.186,-1,1,-1,1),
 'sanbon':(139.384,34.047,-1,1,-1,1),
 'inamba':(139.299,33.6516,-1,1,-1,1),
 'sumisu':(140.0506,31.43886,-1,1,-1,1),
 'bayonnaise':(139.9188,31.88736,-1,1,-1,1),
 'sofu':(140.342,29.794,-1,1,-1,1),
 'zenisu':(138.816,33.947,-1,2,-2,1),
 'minamitori':(153.98,24.288,-2,2,-2,2),
 'okinotori':(136.078,20.424,-2,2,-1,1),
}
regions.update(remote)
