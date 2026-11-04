# One-off: makes the type files the profile's SVGs are built from, so the
# scripts that run in the Action need nothing but Node.
#   atkinson-mono.woff2 + atkinson-mono-metrics.json  the labels, inlined
#   riteblock.json                                     "TIRTH J." as outlines
# Usage: python3 scripts/extract-fonts.py <Atkinson Hyperlegible Mono (variable)> <Riteblock-Regular.woff2>
import json, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.subset import Subsetter, Options
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen

here = Path(__file__).parent
mono_src, rite_src = sys.argv[1], sys.argv[2]

# Atkinson Hyperlegible Mono at the portfolio's weight (400), cut down to
# what the labels and the wall's notes use.
mono = instancer.instantiateVariableFont(TTFont(mono_src), {"wght": 400})
chars = "".join(chr(c) for c in range(32, 127)) + "·×°♥—–’“”…"
opts = Options(); opts.flavor = "woff2"; opts.layout_features = ["*"]; opts.name_IDs = ["*"]
sub = Subsetter(opts); sub.populate(text=chars); sub.subset(mono)
mono.flavor = "woff2"; mono.save(here / "atkinson-mono.woff2")
cmap, hmtx = mono.getBestCmap(), mono["hmtx"]
(here / "atkinson-mono-metrics.json").write_text(json.dumps({
    "unitsPerEm": mono["head"].unitsPerEm,
    "advance": {chr(c): hmtx[g][0] for c, g in cmap.items()},
}))

# Riteblock, the logo's face: each letter of the signature as a path in font
# units (y up, baseline 0), with its advance and ink.
rite = TTFont(rite_src)
gs, rc, rm = rite.getGlyphSet(), rite.getBestCmap(), rite["hmtx"]
glyphs = {}
for ch in set("TIRHJ. "):
    name = rc[ord(ch)]
    pen = SVGPathPen(gs); gs[name].draw(pen)
    b = BoundsPen(gs); gs[name].draw(b)
    glyphs[ch] = {"adv": rm[name][0], "d": pen.getCommands(), "ink": list(b.bounds) if b.bounds else None}
(here / "riteblock.json").write_text(json.dumps({
    "unitsPerEm": rite["head"].unitsPerEm,
    "cap": rite["OS/2"].sCapHeight,
    "glyphs": glyphs,
}))
print("ok", (here / "atkinson-mono.woff2").stat().st_size, "bytes mono;", len(glyphs), "riteblock glyphs; cap", rite["OS/2"].sCapHeight)
