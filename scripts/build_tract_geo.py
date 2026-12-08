"""Build per-state tract outlines for the Overview map (zoom anywhere in the US).

Input : data/raw/boundaries/tracts/cb_2023_<state fips>_tract_500k.zip, one per state, from
        https://www2.census.gov/geo/tiger/GENZ2023/shp/cb_2023_<fips>_tract_500k.zip
        (cb_2022_... from GENZ2022 is used for a state whose 2023 file the Census site refuses)
Output: app/public/data/tracts/<state fips>.geojson, properties = GEOID (11 digits) only,
        coordinates rounded to 5 decimals (same as nyc_tracts.geojson).
Run   : python scripts/build_tract_geo.py [--fetch]   (--fetch downloads missing zips with urllib)
The app treats a missing state file as "no tract layer for that state".
"""
import argparse, glob, os, time, urllib.request, zipfile
import geopandas as gpd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = "https://www2.census.gov/geo/tiger/GENZ{y}/shp/cb_{y}_{f}_tract_500k.zip"
# The Census site sometimes answers with an HTML "Request Rejected" page instead of the zip
# (seen for Iowa, 19). Each download is checked; if 2023 is refused, the 2022 file is used.
YEARS = ("2023", "2022")
ap = argparse.ArgumentParser()
ap.add_argument("--src", default=os.path.join(ROOT, "data/raw/boundaries/tracts"))
ap.add_argument("--out", default=os.path.join(ROOT, "app/public/data/tracts"))
ap.add_argument("--fetch", action="store_true")
ap.add_argument("--states", nargs="*", help="state FIPS codes to fetch (default: all 50 states and DC)")
ALL_STATES = ["01","02","04","05","06","08","09","10","11","12","13","15","16","17","18","19","20","21","22","23","24","25","26","27","28","29","30","31","32","33","34","35","36","37","38","39","40","41","42","44","45","46","47","48","49","50","51","53","54","55","56"]
a = ap.parse_args()
os.makedirs(a.src, exist_ok=True); os.makedirs(a.out, exist_ok=True)

def have(f):
    return [z for z in glob.glob(os.path.join(a.src, f"cb_*_{f}_tract_500k.zip")) if zipfile.is_zipfile(z)]

if a.fetch:
    for f in a.states or ALL_STATES:
        if have(f):
            continue
        for y in YEARS:
            z = os.path.join(a.src, f"cb_{y}_{f}_tract_500k.zip")
            for attempt in range(3):
                try:
                    urllib.request.urlretrieve(URL.format(y=y, f=f), z)
                except OSError as e:
                    print(f, y, "download failed:", e)
                if zipfile.is_zipfile(z):
                    break
                if os.path.exists(z):
                    os.remove(z)
                time.sleep(2)
            if zipfile.is_zipfile(z):
                if y != YEARS[0]:
                    print(f, f"using the {y} file ({YEARS[0]} was refused)")
                break

# One zip per state (prefer the newest year if both are present).
zips = sorted({os.path.basename(z).split("_")[2]: z for z in sorted(glob.glob(os.path.join(a.src, "cb_*_tract_500k.zip"))) if zipfile.is_zipfile(z)}.values())
for z in zips:
    fips = os.path.basename(z).split("_")[2]
    t = gpd.read_file(f"zip://{z}").to_crs(4326)[["GEOID", "geometry"]]
    t.to_file(os.path.join(a.out, f"{fips}.geojson"), driver="GeoJSON", COORDINATE_PRECISION=5)
    print(fips, len(t), "tracts")
# Fail the build rather than deploy a site with no tract outlines.
if len(zips) < 50:
    raise SystemExit(f"only {len(zips)} state tract files found in {a.src}; expected 50 or more")
