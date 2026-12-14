# RPC Merch — rebuild

The twelve final assets are 1200 × 1200 PNG + WebP. The app uses WebP.
Blank product photographs were made with the built-in image generation tool;
all branding is composited from the original repository PNGs using Pillow.
The three shirts share one base for consistent framing. No third-party marks.

Install `pillow` and `numpy` in a Python virtual environment, then run:

```sh
MERCH_FONT=/path/to/Gotham-Bold.otf python assets/merch/_build/build.py
```

The script reads the portable, saved bases in `bases/` and the real logos in
`assets/`. Set `MERCH_FONT` to a real Gotham Bold/Black OTF or TTF. The script
checks the font family and never substitutes another typeface. The licensed
font is not bundled. Original generation paths are recorded in
`sources.json` for provenance only; rebuilding does not require those paths.

Generation prompt template: square premium studio product photograph; blank
unprinted product centered at roughly 75% of frame; dark navy #07101D backdrop
with subtle #168BFF glow; top-left softbox; grounded soft shadow; realistic
materials; no people, text, logos, watermarks or third-party brands.

Subjects: black heavyweight front-on T-shirt; black pullover hoodie; black
six-panel cap; chrome keyring and chain with blank disk (disk replaced by exact
official alien silhouette); violet square cotton bandana; cream canvas tote;
black woven wristband with lime stitching; five blank circular vinyl stickers
in a quincunx; blue translucent tumbler; unframed matte black portrait poster.

Lettering follows the explicit task brief, including RPC 30 AÑOS / 1996–2026.
Mandala ornaments are drawn deterministically; Temple lettering is the real logo.
The chrome alien is extracted from RPC.png without redrawing its silhouette.

Typography correction: all added lettering now uses Gotham Bold, rendered from
the local Gotham-Bold.otf font supplied with CapCut. The font is not redistributed.
The tote now uses only the original RPC logo, without a slogan. Rebuild just
that product with `python assets/merch/_build/build.py --only-tote` (no font needed).
