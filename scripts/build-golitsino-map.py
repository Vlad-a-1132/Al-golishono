"""Rebuild the local map from the checked-in OpenStreetMap snapshot."""
import json
import math
from html import escape
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
WEST, SOUTH, EAST, NORTH = 36.974, 55.615, 36.991, 55.623
WIDTH = 1800
FACTOR = WIDTH / math.radians(EAST - WEST)


def mercator(latitude):
    return math.log(math.tan(math.pi / 4 + math.radians(latitude) / 2))


def project(longitude, latitude):
    return ((math.radians(longitude - WEST) * FACTOR),
            (mercator(NORTH) - mercator(latitude)) * FACTOR)


HEIGHT = project(WEST, SOUTH)[1]
tree = ET.parse(ROOT / 'scripts/map-data/golitsino.osm').getroot()
nodes = {n.attrib['id']: (float(n.attrib['lon']), float(n.attrib['lat'])) for n in tree.findall('node')}
ways = []
for way in tree.findall('way'):
    tags = {tag.attrib['k']: tag.attrib['v'] for tag in way.findall('tag')}
    points = [project(*nodes[n.attrib['ref']]) for n in way.findall('nd') if n.attrib['ref'] in nodes]
    if len(points) > 1:
        ways.append((way.attrib['id'], tags, points))


def path(points, closed=False):
    return 'M' + 'L'.join(f'{x:.2f},{y:.2f}' for x, y in points) + ('Z' if closed else '')


def contains(point, polygon):
    x, y = point
    result = False
    for (ax, ay), (bx, by) in zip(polygon, polygon[1:] + polygon[:1]):
        if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax:
            result = not result
    return result


clinic = project(36.982261, 55.618709)
buildings = [(wid, tags, points) for wid, tags, points in ways if 'building' in tags]
clinic_buildings = {wid for wid, tags, points in buildings if contains(clinic, points)}
if not clinic_buildings:
    raise RuntimeError('Verified clinic coordinate is not inside an OSM building; review geography before publishing.')

svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT:.2f}" width="{WIDTH}" height="{HEIGHT:.2f}">',
       '<title>Голицыно: район медицинского центра на Советской улице, 58</title>',
       '<metadata>OpenStreetMap contributors, ODbL, https://www.openstreetmap.org/copyright. Snapshot 2026-12-02. Local custom rendering. Organization and entrance coordinates: Yandex organization 1109627586.</metadata>',
       f'<rect width="{WIDTH}" height="{HEIGHT:.2f}" fill="#f5f5f2"/>']
for _, tags, points in ways:
    if tags.get('landuse') in ('forest', 'grass', 'recreation_ground', 'meadow') or tags.get('leisure') in ('park', 'garden', 'playground') or tags.get('natural') in ('wood', 'scrub'):
        svg.append(f'<path d="{path(points, True)}" fill="#d7ebca" stroke="#c9e0b9" stroke-width="1"/>')
    if tags.get('natural') == 'water' or tags.get('waterway') == 'riverbank':
        svg.append(f'<path d="{path(points, True)}" fill="#cce5f1"/>')
for wid, tags, points in buildings:
    fill, stroke = ('#ffe3a1', '#d2ad54') if wid in clinic_buildings else ('#e1e5e9', '#cdd3d9')
    svg.append(f'<path d="{path(points, True)}" fill="{fill}" stroke="{stroke}" stroke-width="1.5" stroke-linejoin="round"/>')
styles = {'trunk': (23, '#e7be50', '#ffe080'), 'primary': (20, '#e7c568', '#ffe8a2'),
          'secondary': (17, '#dfc57d', '#ffe8a2'), 'tertiary': (14, '#d1d7d9', '#fff'),
          'residential': (11, '#d4d9dc', '#fff'), 'living_street': (8, '#d9dfe1', '#fff'), 'service': (6, '#e0e4e5', '#fff')}
streets = {}
nearby_street_labels = {}
for _, tags, points in ways:
    kind = tags.get('highway')
    if kind in styles:
        width, edge, fill = styles[kind]
        if tags.get('name') == 'Советская улица':
            width, edge, fill = 20, '#e3b83d', '#ffda6d'
        for color, size in [(edge, width + 3), (fill, width)]:
            svg.append(f'<path d="{path(points)}" fill="none" stroke="{color}" stroke-width="{size}" stroke-linejoin="round" stroke-linecap="round"/>')
        if tags.get('name') and kind != 'service':
            for a, b in zip(points, points[1:]):
                length = math.dist(a, b)
                if tags['name'] == 'Советская улица' and length > 0:
                    target_x, target_y = clinic[0] + 240, clinic[1] - 140
                    dx, dy = b[0] - a[0], b[1] - a[1]
                    ratio = max(0, min(1, ((target_x - a[0]) * dx + (target_y - a[1]) * dy) / (length * length)))
                    point = (a[0] + ratio * dx, a[1] + ratio * dy)
                    distance = math.dist(point, (target_x, target_y))
                    if distance < nearby_street_labels.get(tags['name'], (float('inf'),))[0]:
                        angle = math.degrees(math.atan2(dy, dx))
                        if angle > 90:
                            angle -= 180
                        if angle < -90:
                            angle += 180
                        nearby_street_labels[tags['name']] = (distance, {'name': tags['name'], 'x': round(point[0], 2), 'y': round(point[1], 2), 'angle': round(angle, 1)})
                middle = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
                if 150 < middle[0] < WIDTH - 150 and 180 < middle[1] < HEIGHT - 180 and length > streets.get(tags['name'], (0,))[0]:
                    streets[tags['name']] = (length, a, b)
    elif kind in ('footway', 'path', 'pedestrian'):
        svg.append(f'<path d="{path(points)}" fill="none" stroke="#bacbb0" stroke-width="2" stroke-dasharray="3 4"/>')
    if tags.get('railway') == 'rail':
        svg.append(f'<path d="{path(points)}" fill="none" stroke="#adb5bd" stroke-width="5"/><path d="{path(points)}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="7 7"/>')
for wid, tags, points in buildings:
    number = tags.get('addr:housenumber')
    if number and wid not in clinic_buildings:
        xs, ys = zip(*points[:-1])
        if max(xs) - min(xs) > 20 and max(ys) - min(ys) > 15:
            svg.append(f'<text x="{sum(xs)/len(xs):.2f}" y="{sum(ys)/len(ys):.2f}" text-anchor="middle" fill="#78828d" font-family="Arial,sans-serif" font-size="13">{escape(number)}</text>')
svg.append('</svg>')
target = ROOT / 'public/images/maps/golitsino-clinic.svg'
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text('\n'.join(svg), encoding='utf-8')
labels = []
for name, (length, a, b) in streets.items():
    if length < 100:
        continue
    angle = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
    if angle > 90:
        angle -= 180
    if angle < -90:
        angle += 180
    labels.append({'name': name, 'x': round((a[0]+b[0])/2, 2), 'y': round((a[1]+b[1])/2, 2), 'angle': round(angle, 1)})
labels = [nearby_street_labels[label['name']][1] if label['name'] in nearby_street_labels else label for label in labels]
report = {'bounds': {'left': 0, 'top': 0, 'right': WIDTH, 'bottom': round(HEIGHT, 2)},
          'clinic': {'x': round(clinic[0], 2), 'y': round(clinic[1], 2)},
          'entrances': [{'longitude': lon, 'latitude': lat, 'x': round(project(lon, lat)[0], 2), 'y': round(project(lon, lat)[1], 2)} for lon, lat in [(36.98200889, 55.61865281), (36.98248696, 55.61870115)]],
          'clinicBuildingIds': sorted(clinic_buildings), 'labels': labels, 'buildings': len(buildings), 'ways': len(ways)}
(ROOT / 'scripts/map-data/golitsino-projection.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
