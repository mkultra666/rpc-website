# Placas RPC (1080 × 1350)

Generadas con [Satori](https://github.com/vercel/satori) (HTML/CSS → SVG) + resvg (SVG → PNG).
Todo es referencial: la app de RPC todavía no está en las tiendas (por eso la última dice "Muy pronto").

- `instagram/` → carrusel de 10 placas explicando la app de RPC.
- `jefe/` → 5 placas: por qué la app va a levantar las ventas.

## Regenerarlas

```bash
cd placas
npm install
node build.mjs            # todas
node build.mjs instagram  # solo el carrusel
node build.mjs jefe       # solo las 5 para presentar
```

Textos, colores y orden están en `build.mjs` (arrays `IG` y `BOSS`).
Tipografía: Montserrat (reemplazo de Gotham) e IBM Plex Mono, en `fonts/`.
Imágenes: se toman de `/assets` (logo, alien, flyers) y del ícono de la app de la V6.
