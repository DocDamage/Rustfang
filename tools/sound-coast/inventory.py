from fetch import *
base='https://services1.arcgis.com/FCaUeJ5SOVtImake/ArcGIS/rest/services/'
def collect(i):
 for off in range(0,20000,2000):
  p=Path(f'layer{i}_{off}')
  if not p.exists():
   url=base+('CTDOT_State_Routes_and_Local_Roads' if not i else 'CTDOT_Roadway_Classification_and_Characteristic_Data')+f'/FeatureServer/{i}/query'
   filt="TOWN_NAME IN ("+','.join("'"+n.upper()+"'" for n in towns)+")"
   if i:filt+=" AND ("+' OR '.join("ROUTE_ID LIKE '"+n+"-%'" for n in (['95','7','15'] if west else ['95','8','25','796','15']))+')'
   b=get(url,f='json',where=filt,outFields='*',outSR=6433,geometryPrecision=3,resultOffset=off,orderByFields='OBJECTID',returnM='false')
   assert 'features'in json.loads(b),b[:150]
   p.write_bytes(b)
  if not json.loads(p.read_bytes()).get('exceededTransferLimit'):break
if __name__=='__main__':
 with ThreadPoolExecutor(3) as ex:list(ex.map(collect,[0,21,25]))
