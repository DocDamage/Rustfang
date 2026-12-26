#!/usr/bin/env python3
"""Compile surveyed New Haven source layers to deterministic metre-space stage tiles.
Requires GDAL Python bindings and NumPy. Inputs are documented in the asset README.
No invented coordinates, road widths, roof heights, or geometry.
"""
import argparse
import base64
import collections
import gzip
import hashlib
import json
import math
from pathlib import Path

import numpy as np
from osgeo import gdal, ogr, osr

ORIGIN = (291000, 205200)
BOUNDS = (287600, 202500, 294400, 207900)
FOOT = 1200 / 3937
TILE = 800
STEP = 4
NX, NZ = 9, 7


def write_gzip(path, value):
    raw = json.dumps(value, separators=(",", ":"), ensure_ascii=False, allow_nan=False).encode()
    path.write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
    return hashlib.sha256(path.read_bytes()).hexdigest()


def local(p):
    return [round(p[0] - ORIGIN[0], 3), round(ORIGIN[1] - p[1], 3)]


def tree_local(geometry):
    if isinstance(geometry[0], (int, float)):
        return local(geometry)
    return [tree_local(child) for child in geometry]


def tile_at(x, z):
    return (max(0, min(NX - 1, int((x + 3400) // TILE))),
            max(0, min(NZ - 1, int((z + 2700) // TILE))))


def raster(path, expected_step):
    ds = gdal.Open(str(path))
    if ds is None:
        raise ValueError(f"Cannot read {path}")
    gt = ds.GetGeoTransform()
    if not np.allclose(gt, (BOUNDS[0], expected_step, 0, BOUNDS[3], 0, -expected_step)):
        raise ValueError(f"Wrong extent or sampling for {path}: {gt}")
    sr = osr.SpatialReference(wkt=ds.GetProjection())
    if sr.GetAuthorityCode(None) != "6433":
        raise ValueError("Expected EPSG:6433 Connecticut State Plane metres")
    a = ds.ReadAsArray().astype(np.float64) * FOOT
    if not np.isfinite(a).all() or abs(a).max() > 400:
        raise ValueError("Invalid elevation samples")
    return a


def measured_height(geometry, terrain, surface):
    """Sample pixels strictly inside source polygons; report estimate and sample count.
    A missing/low roof is not extrapolated from neighbouring structures.
    """
    x0, x1, y0, y1 = geometry.GetEnvelope()
    cc0, cc1 = max(0, math.floor((x0 - BOUNDS[0]) / 2)), min(surface.shape[1], math.ceil((x1 - BOUNDS[0]) / 2))
    rr0, rr1 = max(0, math.floor((BOUNDS[3] - y1) / 2)), min(surface.shape[0], math.ceil((BOUNDS[3] - y0) / 2))
    stride = max(1, math.ceil(math.sqrt(max(1, (cc1 - cc0) * (rr1 - rr0)) / 300)))
    values, bases = [], []
    point = ogr.Geometry(ogr.wkbPoint)
    for r in range(rr0, rr1, stride):
        for c in range(cc0, cc1, stride):
            x, y = BOUNDS[0] + 2*c + 1, BOUNDS[3] - 2*r - 1
            point.SetPoint_2D(0, x, y)
            if geometry.Contains(point):
                base = terrain[min(r//2, terrain.shape[0]-1), min(c//2, terrain.shape[1]-1)]
                roof = surface[r, c]
                if roof >= base + 1 and roof - base <= 160:
                    values.append(float(roof))
                    bases.append(float(base))
    if not values:
        return None, None, 0
    return round(float(np.median(bases)), 2), round(float(np.quantile(values, .75)), 2), len(values)


def compile_buildings(source, tiles, terrain, surface):
    seen = set()
    count, measured = 0, 0
    for path in sorted(source.glob("building-*.json")):
        collection = json.loads(path.read_text())
        if collection.get("crs", {}).get("properties", {}).get("name") != "EPSG:6433":
            raise ValueError(f"Wrong footprint CRS: {path}")
        for f in collection["features"]:
            ident = f["id"]
            if ident in seen:
                raise ValueError(f"Duplicate footprint id {ident}")
            seen.add(ident)
            geo = f["geometry"]
            g = ogr.CreateGeometryFromJson(json.dumps(geo))
            if g is None or g.IsEmpty() or geo["type"] not in ("Polygon", "MultiPolygon"):
                raise ValueError(f"Invalid footprint {ident}")
            center = g.PointOnSurface()
            if center is None or center.IsEmpty():
                center = g.Centroid()
            x, z = local((center.GetX(), center.GetY()))
            base, roof, samples = measured_height(g, terrain, surface)
            polygons = geo["coordinates"] if geo["type"] == "MultiPolygon" else [geo["coordinates"]]
            tiles[tile_at(x, z)]["buildings"].append([ident, base, roof, samples, tree_local(polygons)])
            count += 1
            measured += roof is not None
    if count != 17724:
        raise ValueError(f"Source pagination incomplete: expected 17724 footprints, got {count}")
    return count, measured


def compile_roads(source, tiles):
    ds = ogr.Open(str(source / "NewHaven_Roads/NewHaven_Roads_lines_meters.shp"))
    layer = ds.GetLayer()
    if layer.GetSpatialRef().GetAuthorityCode(None) != "6433":
        raise ValueError("Incorrect road CRS")
    layer.SetSpatialFilterRect(*BOUNDS)
    count = 0
    for feature in layer:
        g = feature.GetGeometryRef()
        geometry = json.loads(g.ExportToJson())
        mid = g.Centroid()
        x, z = local((mid.GetX(), mid.GetY()))
        lines = geometry["coordinates"] if geometry["type"] == "MultiLineString" else [geometry["coordinates"]]
        tiles[tile_at(x, z)]["roads"].append([feature.GetFID(), feature.GetField("ROAD_CLASS"), tree_local(lines)])
        count += 1
    return count


def compile_osm(source, out):
    srs = osr.SpatialReference()
    srs.ImportFromEPSG(4326)
    srs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    target = osr.SpatialReference()
    target.ImportFromEPSG(6433)
    target.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    transform = osr.CoordinateTransformation(srs, target)

    def position(p):
        return local(transform.TransformPoint(p["lon"], p["lat"]))

    def convert(e):
        row = {"type": e["type"], "id": e["id"], "tags": e.get("tags", {})}
        if "geometry" in e:
            row["geometry"] = [position(p) if p else None for p in e["geometry"]]
        if "lat" in e:
            row["position"] = position(e)
        if "members" in e:
            row["members"] = [dict(type=m["type"], ref=m["ref"], role=m["role"],
                                   geometry=[position(p) if p else None for p in m.get("geometry", [])])
                              for m in e["members"]]
        return row

    found, sources = {}, []
    for name in ("osm-alt.json", "osm-landmarks.json"):
        data = json.loads((source / name).read_text())
        sources.append(data["osm3s"]["timestamp_osm_base"])
        for e in data["elements"]:
            found[(e["type"], e["id"])] = convert(e)
    result = list(found.values())
    names = sorted(set(e["tags"].get("name", "") for e in result))
    required = ["Whalley Avenue", "Dixwell Avenue", "Grand Avenue", "Tomlinson Bridge",
                "Grand Avenue Bridge", "New Haven Green", "Old Campus", "Cross Campus", "Yale University"]
    if not all(name in names for name in required):
        raise ValueError("Required OSM landmark or corridor missing")
    digest = write_gzip(out / "osm-context.json.gz", {"attribution": "© OpenStreetMap contributors; ODbL 1.0",
                                                     "snapshots": sources, "features": result})
    return {"file": "osm-context.json.gz", "features": len(result), "sha256": digest, "requiredNames": required}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    terrain = raster(args.source / "Statewide2023_CTspNAD83_2011.tif", 4)
    surface = raster(args.source / "surface-2m.tif", 2)
    coarse = raster(args.source / "MaxSurfaceHeight_2023.tif", 4)
    # The server returns extensive zero cells at 2 m. Use its actual 4 m export
    # for those samples; this is a resampled measurement, not a default height.
    surface = np.where(surface == 0, np.repeat(np.repeat(coarse, 2, axis=0), 2, axis=1), surface)
    tiles = {(x, z): {"buildings": [], "roads": []} for x in range(NX) for z in range(NZ)}
    count, measured = compile_buildings(args.source, tiles, terrain, surface)
    roads = compile_roads(args.source, tiles)
    manifest = {"schema": 1, "crs": "EPSG:6433", "units": "m", "originEN": list(ORIGIN),
                "boundsEN": list(BOUNDS), "geographicQuery": [-72.955, 41.285, -72.875, 41.332],
                "axes": "x=easting-originE; z=originN-northing; y=NAVD88 metres",
                "tileSize": TILE, "buildingCount": count, "measuredRoofCount": measured,
                "roadCount": roads, "tiles": [], "osm": compile_osm(args.source, args.out)}
    for (x, z), tile in sorted(tiles.items()):
        c0, r0 = x*TILE//STEP, z*TILE//STEP
        c1, r1 = min(c0+TILE//STEP+1, terrain.shape[1]), min(r0+TILE//STEP+1, terrain.shape[0])
        a = np.rint(terrain[r0:r1,c0:c1]*100).astype("<i2")
        tile["terrain"] = {"origin": [-3400+c0*STEP+STEP/2, -2700+r0*STEP+STEP/2],
                           "rows": int(a.shape[0]), "cols": int(a.shape[1]), "step": STEP,
                           "cmLE": base64.b64encode(a.tobytes()).decode()}
        name = f"tile-{x}-{z}.json.gz"
        digest = write_gzip(args.out/name, tile)
        manifest["tiles"].append({"file": name, "x": x, "z": z, "buildings": len(tile["buildings"]),
                                  "roads": len(tile["roads"]), "sha256": digest})
    (args.out/"manifest.json").write_text(json.dumps(manifest, separators=(",", ":"))+"\n")
    print(f"{count} footprints; {measured} lidar roof estimates; {roads} official road features; {len(tiles)} tiles")


if __name__ == "__main__":
    main()
