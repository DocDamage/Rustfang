import json,urllib.parse as url,urllib.request as http
from pathlib import Path
base='https://services1.arcgis.com/FCaUeJ5SOVtImake/ArcGIS/rest/services/CTDOT_State_Routes_and_Local_Roads/FeatureServer/0/query'
query=dict(f='json',where="ROUTE_NUMBER = '95' AND ROUTE_PREFIX='I'",outFields='OBJECTID,ROUTE_ID,ROAD_TYPE,TOWN_NAME,YEAR',outSR=6433,geometryPrecision=3,orderByFields='OBJECTID',returnM='false')
r=json.load(http.urlopen(base+'?'+url.urlencode(query),timeout=80))
assert not r.get('exceededTransferLimit') and r.get('features'),str(r)[:400]
print(len(r['features']))
Path('ctdot.json').write_text(json.dumps(r['features']))
