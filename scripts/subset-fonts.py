"""Cuts the site's fonts down to the letters, weights and widths it uses.

Writes src/assets/fonts/*.woff2. Only needed to change the fonts:
    pip install fonttools brotli
    python scripts/subset-fonts.py
The sources are the variable fonts in github.com/google/fonts (SIL OFL 1.1).
"""

import io
import pathlib
import urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SOURCE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
OUT = pathlib.Path(__file__).parent.parent / "src/assets/fonts"

# Basic Latin, Western European, Romanian, and the punctuation of the notes
LETTERS = [
    *range(0x20, 0x7F),
    *range(0xA0, 0x100),
    *map(ord, "ĂăȘșȚțŞşŢţŒœŠšŽžŁł"),
    *range(0x2010, 0x2027),
    *map(ord, "‹›€™−←↑→↓"),
]
FEATURES = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "tnum"]

FONTS = {
    "BricolageGrotesque": (
        "bricolagegrotesque/BricolageGrotesque%5Bopsz%2Cwdth%2Cwght%5D.ttf",
        {"opsz": 48, "wdth": 92, "wght": (500, 700)},
    ),
    # The name on the home page, whose letters change under the pointer
    "NamePlay": (
        "bricolagegrotesque/BricolageGrotesque%5Bopsz%2Cwdth%2Cwght%5D.ttf",
        {"opsz": 48},
        "Bogdan Mihalca",
    ),
    "Figtree": ("figtree/Figtree%5Bwght%5D.ttf", {"wght": (400, 700)}),
    "MartianMono": (
        "martianmono/MartianMono%5Bwdth%2Cwght%5D.ttf",
        {"wdth": 87.5, "wght": (400, 500)},
    ),
    "Newsreader": (
        "newsreader/Newsreader%5Bopsz%2Cwght%5D.ttf",
        {"opsz": 20, "wght": (400, 700)},
    ),
}

for name, (path, axes, *only) in FONTS.items():
    letters = sorted(map(ord, set(only[0]))) if only else LETTERS
    with urllib.request.urlopen(SOURCE + path) as response:
        font = TTFont(io.BytesIO(response.read()))
    options = subset.Options()
    options.layout_features = FEATURES
    options.hinting = False
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=letters)
    subsetter.subset(font)
    font = instancer.instantiateVariableFont(font, axes)
    font.flavor = "woff2"
    target = OUT / f"{name}.woff2"
    font.save(target)
    missing = [chr(c) for c in letters if c not in font.getBestCmap()]
    print(f"{target.name}  {target.stat().st_size / 1024:.1f} KB  missing: {missing}")
