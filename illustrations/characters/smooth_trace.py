"""Conservative SVG contour cleanup. Works on the source trace's closed cubic paths, never rasterizes."""
import math
import re


def distance(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def line_distance(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    if not (dx or dy):
        return distance(p, a)
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    return distance(p, (a[0] + t * dx, a[1] + t * dy))


def midpoint(a, b):
    return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)


def flatten(a, b, c, d, output, depth=0):
    if depth >= 12 or max(line_distance(b, a, d), line_distance(c, a, d)) <= .16:
        output.append(d)
        return
    ab, bc, cd = midpoint(a, b), midpoint(b, c), midpoint(c, d)
    abc, bcd = midpoint(ab, bc), midpoint(bc, cd)
    center = midpoint(abc, bcd)
    flatten(a, ab, abc, center, output, depth + 1)
    flatten(center, bcd, cd, d, output, depth + 1)


def simplify(points, tolerance):
    if len(points) <= 2:
        return points
    errors = [line_distance(p, points[0], points[-1]) for p in points[1:-1]]
    largest = max(errors, default=0)
    if largest <= tolerance:
        return [points[0], points[-1]]
    at = errors.index(largest) + 1
    return simplify(points[:at + 1], tolerance)[:-1] + simplify(points[at:], tolerance)


def contours(data):
    tokens = re.findall(r"[MCZ]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?", data)
    at, current, points = 0, None, []
    while at < len(tokens):
        command = tokens[at]
        at += 1
        if command == 'M':
            current = (float(tokens[at]), float(tokens[at + 1]))
            points = [current]
            at += 2
        elif command == 'C':
            while at < len(tokens) and tokens[at] not in ('M', 'C', 'Z'):
                values = [float(n) for n in tokens[at:at + 6]]
                b, c, d = (values[0], values[1]), (values[2], values[3]), (values[4], values[5])
                flatten(current, b, c, d, points)
                current = d
                at += 6
        elif command == 'Z':
            if points and distance(points[0], points[-1]) < .01:
                points.pop()
            yield points
        else:
            raise ValueError(f"Unsupported source path command: {command}")


def rounded_contour(points, tolerance_override=None, soften_small_corners=False):
    if len(points) < 3:
        return ''
    width = max(p[0] for p in points) - min(p[0] for p in points)
    height = max(p[1] for p in points) - min(p[1] for p in points)
    # Small facial details need tighter error bounds than the jacket silhouette.
    tolerance = .75 if max(width, height) > 120 else .45 if max(width, height) > 25 else .18
    if tolerance_override is not None:
        tolerance = tolerance_override
    far = max(range(1, len(points)), key=lambda i: distance(points[i], points[0]))
    nodes = simplify(points[:far + 1], tolerance)[:-1] + simplify(points[far:] + [points[0]], tolerance)[:-1]
    if len(nodes) < 3:
        nodes = points
    tangents = []
    for i, p in enumerate(nodes):
        prev, following = nodes[i - 1], nodes[(i + 1) % len(nodes)]
        incoming, outgoing = distance(prev, p), distance(p, following)
        if incoming < .001 or outgoing < .001:
            tangents.append((0, 0))
            continue
        u = ((p[0] - prev[0]) / incoming, (p[1] - prev[1]) / incoming)
        v = ((following[0] - p[0]) / outgoing, (following[1] - p[1]) / outgoing)
        # Retain intentional corners. Smooth only low-angle joins along the traced contour.
        turn = math.acos(max(-1, min(1, u[0] * v[0] + u[1] * v[1])))
        corner = turn > math.radians(55)
        if soften_small_corners:
            corner = corner and (min(incoming, outgoing) > 12 or turn > math.radians(135))
        if corner:
            tangents.append((0, 0))
        else:
            tx, ty = u[0] + v[0], u[1] + v[1]
            length = math.hypot(tx, ty)
            handle = min(incoming, outgoing) * .23
            tangents.append((tx / length * handle, ty / length * handle))
    pair = lambda p: f'{p[0]:.2f} {p[1]:.2f}'
    output = ['M' + pair(nodes[0])]
    for i, a in enumerate(nodes):
        j = (i + 1) % len(nodes)
        b, ta, tb = nodes[j], tangents[i], tangents[j]
        c1, c2 = (a[0] + ta[0], a[1] + ta[1]), (b[0] - tb[0], b[1] - tb[1])
        output.append('C' + pair(c1) + ' ' + pair(c2) + ' ' + pair(b))
    return ''.join(output) + 'Z'


def smooth_path(data, tolerance=None):
    return ''.join(rounded_contour(points, tolerance_override=tolerance) for points in contours(data))


def refine_presenter_hand(outline):
    """Replace the noisy exposed hand edge with continuous anatomical curves in source coordinates."""
    segments = list(re.finditer(r'C([^CMZ]+)', outline))
    def endpoint(segment):
        values = [float(n) for n in segment.group(1).split()]
        return values[-2:]
    start = min(range(len(segments)), key=lambda i: distance(endpoint(segments[i]), (991.8, 708.8)))
    end = min(range(len(segments)), key=lambda i: distance(endpoint(segments[i]), (1062, 774)))
    assert start < end
    finish = endpoint(segments[end])
    hand = (
        'C1001 701 1008 700 1014 698'
        'C1018 678 1025 659 1044 646'
        'C1067 631 1091 604 1106 579'
        'C1114 566 1124 560 1134 564'
        'C1148 570 1150 583 1147 595'
        'C1144 610 1128 624 1120 638'
        'C1115 646 1119 651 1130 651'
        'C1174 650 1210 627 1248 614'
        'C1260 609 1272 603 1277 611'
        'C1284 622 1272 635 1261 644'
        'C1253 654 1248 663 1234 670'
        'C1228 682 1211 695 1198 708'
        'C1183 721 1168 731 1154 738'
        'C1129 754 1097 766 '
        f'{finish[0]:.2f} {finish[1]:.2f}'
    )
    return outline[:segments[start].end()] + hand + outline[segments[end].end():]


def refine_presenter_crown(outline):
    """Outline starts at the left temple; retain the curls inside a continuous crown boundary."""
    segments = list(re.finditer(r'C([^CMZ]+)', outline))
    endpoints = [[float(n) for n in segment.group(1).split()][-2:] for segment in segments]
    end = min(range(len(segments)), key=lambda i: distance(endpoints[i], (643.6, 153.8)))
    finish = endpoints[end]
    crown = (
        'C411 148 413 126 412 108'
        'C408 99 411 90 418 85'
        'C419 74 421 66 429 62'
        'C433 49 447 40 458 36'
        'C462 29 468 29 474 23'
        'C488 18 504 13 516 12'
        'C536 11 554 13 567 15'
        'C575 15 578 22 584 22'
        'C591 21 596 24 599 30'
        'C606 30 612 32 616 39'
        'C620 44 626 47 631 51'
        'C638 58 641 69 644 81'
        'C651 90 650 99 648 109'
        f'C648 124 646 140 {finish[0]:.2f} {finish[1]:.2f}'
    )
    move = re.match(r'M[^C]+', outline)
    return move.group(0) + crown + outline[segments[end].end():]


def refine_presenter_ear(outline):
    segments = list(re.finditer(r'C([^CMZ]+)', outline))
    endpoints = [[float(n) for n in segment.group(1).split()][-2:] for segment in segments]
    start = min(range(len(segments)), key=lambda i: distance(endpoints[i], (417.9, 257.2)))
    # The left temple is the closed contour's first and final point.
    finish = endpoints[-1]
    ear = (
        'C416 251 411 248 406 246'
        'C397 239 390 226 388 214'
        'C386 206 389 202 388 196'
        'C384 187 389 179 398 174'
        f'C403 170 408 172 {finish[0]:.2f} {finish[1]:.2f}'
    )
    return outline[:segments[start].end()] + ear + 'Z'
