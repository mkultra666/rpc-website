# Get Out of the City 2027 — hero

Source artwork supplied by RPC: fondo get.jpg (landscape), GET OUT! of the city.png
(event mark), Blazy - Marca-04.png (artist mark), 4.jpg (portrait), 1.png (flyer).

Confirmed information from the supplied flyer: February 20–21, 2027;
Estancia Shibumi, Ruta 6 km 74, San Vicente. Blazy is the first confirmed artist.
The hero links to /#/evento/get-out-of-the-city-2027. All purchase CTAs on that
landing, including the main navigation, link to the real ticket page:
https://centralticket.net/event/getoutofthecityfestival
CentralTicket was checked on 2026-12-15: start Feb 20 at 14:00, end Feb 21 at
08:00 (Argentina), artists Blazy and Javier Bússola, location -35.0780044,
-58.5667244. Its prose says 19 hours but its structured dates span 18 hours;
the landing uses the published start/end times without a duration claim.
Prices/availability are intentionally left to the ticket site. This real event
does not use the simulated inventory, demo clock or local checkout.
The original flyer opens from the landing's experience section.

The hero is responsive HTML/CSS layers, not a flattened recreation of the flyer.
The original flyer remains available in full, with its aspect ratio preserved.
Logo silhouettes are preserved; the Blazy logo's black ink becomes white via
luminance-to-alpha conversion. Assets are optimized by prepare.py using Pillow.

Portrait background extraction used the built-in image generation tool with
transparent_background=true and the original 4.jpg as the reference. Prompt:
"Remove ONLY the gray studio background from this exact photograph of Blazy.
Return a genuine transparent PNG cutout of the same man, same face, hair,
fingers, jewelry, tattoos, shirt, pose and original photographic colors.
Preserve his identity and the original photographed pixels as closely as possible.
Keep the entire visible person, including all arms and shirt down to the original
bottom edge. Fine accurate hair masking. No new lighting, no retouching, no
invented parts, no graphics, no shadow, no background. Crop excess transparent
margin tightly around the subject. This is a precise cutout to composite on a
web event hero."

prepare.py records the local source paths. The optimized deliverables in the
parent folder are self-contained. _build is excluded from the deployed assets.
check.py checks the hero at desktop, tablet and mobile sizes using Playwright.
