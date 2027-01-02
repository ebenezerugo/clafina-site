"""Prepare an animated, entirely vector copy of a flat traced SVG. Original input is never written."""
from pathlib import Path
import argparse
import hashlib
import xml.etree.ElementTree as ET
from smooth_trace import contours, distance, refine_presenter_crown, refine_presenter_ear, refine_presenter_hand, rounded_contour, smooth_path
import re

parser = argparse.ArgumentParser()
parser.add_argument("source", type=Path)
parser.add_argument("--smooth", action="store_true", default=True, help="Smooth traced contours while retaining deliberate corners (default)")
parser.add_argument("--raw", dest="smooth", action="store_false", help="Keep the unprocessed trace for comparison")
parser.add_argument("--output", default="presenter-animated.svg")
args = parser.parse_args()
original = args.source.read_bytes()
root = ET.fromstring(original)
assert all(node.tag.rsplit("}", 1)[-1] == "path" for node in root), "Expected the supplied flat path trace"
edge_defs, edge_finish, edge_mask = '', '', ''
if args.smooth:
    # The first contour is the connected figure; the other contours contain detached tracing specks.
    tx, ty = [float(n) for n in re.findall(r'[-\d.]+', root[0].attrib['transform'])]
    outline_points = [(x + tx, y + ty) for x, y in next(contours(root[0].attrib['d']))]
    temple = min(range(len(outline_points)), key=lambda i: distance(outline_points[i], (410, 168)))
    outline_points = outline_points[temple:] + outline_points[:temple]
    silhouette = refine_presenter_ear(refine_presenter_hand(refine_presenter_crown(rounded_contour(outline_points, tolerance_override=1.8, soften_small_corners=True))))
    transform = ''
    edge_defs = f'''<path id="refined-contour" d="{silhouette}" transform="{transform}"/>
      <mask id="contour-trim" maskUnits="userSpaceOnUse" x="0" y="0" width="1312" height="1199" style="mask-type:luminance">
        <rect width="1312" height="1199" fill="black"/><use href="#refined-contour" fill="white" stroke="black" stroke-width="7" stroke-linejoin="round"/>
      </mask>
      <clipPath id="skin-edge-regions"><path d="M365 170H695V410H365Z M970 540H1312V850H970Z"/></clipPath>'''
    edge_mask = ' mask="url(#contour-trim)"'
    edge_finish = '''<g id="contour-finishing" fill="none" stroke-linejoin="round" stroke-linecap="round">
      <use href="#refined-contour" stroke="#1b1b2d" stroke-width="11"/>
      <use href="#refined-contour" stroke="#743b24" stroke-width="11" clip-path="url(#skin-edge-regions)"/>
      <path id="laptop-rim-finish" d="M266 714Q272 696 290 699L583 746Q614 750 610 778L589 968" stroke="#EFEFF4" stroke-width="5"/>
    </g>'''
    for i, node in enumerate(root):
        node.set('d', smooth_path(node.attrib['d'], tolerance=1.25 if i in (2, 32) else None))
paths = "\n".join(ET.tostring(node, encoding="unicode").replace("ns0:", "").replace(' xmlns:ns0="http://www.w3.org/2000/svg"', "") for node in root)

# Clip at garment joins rather than trying to move individual colour patches of the trace.
# The stationary region overlaps the moving forearm at the elbow to conceal the seam.
head = "M365 0H690V290L638 346 574 403 489 360 425 332 365 300Z"
arm = "M835 816 966 747 997 699 1047 661 1102 550 1165 545 1178 616 1257 590 1312 579V862L1190 878 1015 924 865 965 820 922Z"
clean = "M380 0H700V285L646 342 715 402 790 460 810 610 819 783 967 729 991 687 1047 648 1100 551 1171 540 1190 612 1260 583 1312 570V868L1166 905 1014 952 875 994 870 1060 850 1193H165L190 1150 125 1100 30 980 10 900L61 718 120 548 169 431 280 382 365 341 403 311 375 269 365 179Z"

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1312" height="1199" viewBox="-18 -12 1360 1235" role="img" aria-labelledby="presenter-title presenter-desc">
<title id="presenter-title">Confident professional presenting a laptop</title>
<desc id="presenter-desc">The supplied vector illustration, with subtle breathing, a small head nod, blinking and a gentle presenting gesture. Motion stops when reduced motion is requested.</desc>
<!-- Original source SHA-256: {hashlib.sha256(original).hexdigest()} -->
<style>
  .breathing {{ transform-origin: 580px 1199px; animation: breathe 5.5s ease-in-out infinite; }}
  .head-motion {{ transform-origin: 525px 365px; animation: nod 9s ease-in-out infinite; }}
  .arm-motion {{ transform-origin: 850px 888px; animation: present 6.8s ease-in-out infinite; }}
  .lid-reveal {{ transform-origin: 540px 160px; animation: blink 7.4s linear infinite; }}
  @keyframes breathe {{ 0%,100% {{ transform: translateY(0) scale(1); }} 50% {{ transform: translateY(-1.5px) scale(1.0015,1.002); }} }}
  @keyframes nod {{ 0%,20%,55%,100% {{ transform: rotate(0deg); }} 34% {{ transform: rotate(.65deg); }} 43% {{ transform: rotate(-.2deg); }} }}
  @keyframes present {{ 0%,15%,75%,100% {{ transform: rotate(0deg); }} 40%,52% {{ transform: rotate(-1.4deg); }} 63% {{ transform: rotate(.2deg); }} }}
  @keyframes blink {{ 0%,36%,40%,83%,87%,100% {{ transform: scaleY(0); }} 37.5%,38.5%,84.5%,85.5% {{ transform: scaleY(1); }} }}
  svg[data-paused="true"] * {{ animation-play-state: paused !important; }}
  @media (prefers-reduced-motion: reduce) {{ * {{ animation: none !important; }} .eyelids {{ opacity: 0; }} }}
</style>
<defs>
  {edge_defs}
  <g id="source-artwork"{edge_mask}>{paths}{edge_finish}</g>
  <clipPath id="clean-silhouette"><path clip-rule="evenodd" d="{clean} M862 1028H885V1052H862Z"/></clipPath>
  <clipPath id="head-region"><path d="{head}"/></clipPath>
  <clipPath id="arm-region"><path d="{arm}"/></clipPath>
  <clipPath id="blink-region"><rect id="blink-mask" class="lid-reveal" x="460" y="160" width="164" height="45"/></clipPath>
  <clipPath id="body-region"><path clip-rule="evenodd" d="M-30-30H1370V1240H-30Z M365 0H690V290L638 336 574 393 489 350 425 322 365 300Z M855 832 976 761 1009 706 1061 668 1116 558 1178 549 1190 620 1269 600 1320 589V850L1200 863 1025 912 875 950 840 913Z"/></clipPath>
</defs>
<g id="presenter" class="breathing">
  <g clip-path="url(#clean-silhouette)">
    <g id="body-and-laptop" clip-path="url(#body-region)"><use href="#source-artwork"/></g>
    <g id="presenting-forearm" class="arm-motion"><g clip-path="url(#arm-region)"><use href="#source-artwork"/></g></g>
    <g id="head" class="head-motion"><g clip-path="url(#head-region)"><use href="#source-artwork"/></g>
      <g id="blinking-eyes" class="eyelids" clip-path="url(#blink-region)">
        <path d="M462 177C477 163 501 162 520 177 506 192 478 193 462 177Z" fill="#CE652E"/>
        <path d="M464 179Q490 187 517 178" fill="none" stroke="#702B11" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M566 185C580 172 604 174 620 187 603 201 580 199 566 185Z" fill="#BA5827"/>
        <path d="M569 187Q593 196 617 187" fill="none" stroke="#6A280F" stroke-width="2" stroke-linecap="round"/>
      </g>
    </g>
  </g>
</g>
</svg>'''
out = Path("public/illustrations/characters")
out.mkdir(parents=True, exist_ok=True)
target = out / args.output
ET.fromstring(svg)
target.write_text(svg)
assert args.source.read_bytes() == original
print(f"Wrote {target}: {len(root)} original paths, {len(svg):,} characters. Source unchanged.")
