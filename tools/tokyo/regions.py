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
 'haha':(142.16,26.65,-4,4,-6,6)
}
def crs(region):
    lon,lat,*_=regions[region]
    return f'+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=GRS80 +units=m'
def bounds(region):
    return tuple(2000*v for v in regions[region][2:])
def transform(region):
    return Transformer.from_crs(4326,crs(region),always_xy=True).transform
