"""Land cover round Monte Carlo: a small window of ESA WorldCover 2021 v200 (10 m, CC BY 4.0), read from the project's public bucket.
  python3 tools/monaco/fetch_wc.py <raw>/worldcover.tif"""
import os, sys
os.environ['GDAL_DISABLE_READDIR_ON_OPEN'] = 'EMPTY_DIR'
import rasterio
from rasterio.windows import from_bounds
URL = '/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N42E006_Map.tif'
with rasterio.open(URL) as r:
    w = from_bounds(7.395, 43.720, 7.450, 43.755, r.transform).round_offsets().round_lengths(); a = r.read(1, window=w)
    with rasterio.open(sys.argv[1], 'w', driver='GTiff', width=a.shape[1], height=a.shape[0], count=1, dtype='uint8', crs=r.crs, transform=r.window_transform(w), compress='deflate') as o: o.write(a, 1)
print('worldcover', a.shape)
